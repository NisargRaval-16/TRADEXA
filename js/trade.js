/* trade.js - Live chart, order execution, PnL, trade history, audio */

let tradeHistory = [];
let activePosition = null, sessionRealizedPnL = 0, tradesCount = 0;
let accountBalance = 10000; // Default fallback

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSynthSound(freq, type = 'sine', duration = 0.15) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// Fetch balance from Supabase (creates profile if it doesn't exist)
async function loadAccountBalance() {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return;

    let { data, error } = await supabaseClient.from('profiles').select('current_balance').eq('id', user.id).single();
    
    if (error && error.code === 'PGRST116') {
      const { data: newProfile, error: insertError } = await supabaseClient.from('profiles').insert([{ 
        id: user.id, 
        initial_balance: 10000, 
        current_balance: 10000 
      }]).select().single();
      
      if (!insertError && newProfile) {
        accountBalance = Number(newProfile.current_balance);
      }
    } else if (data) {
      accountBalance = Number(data.current_balance);
    }

    const balanceEl = document.getElementById('account-balance');
    if (balanceEl) balanceEl.innerText = `$${accountBalance.toFixed(2)}`;
    
  } catch (err) {
    console.error("Error loading balance:", err);
  }
}

// Update balance in DB when a trade closes
async function updateAccountBalance(pnl) {
  accountBalance += pnl;
  
  const balanceEl = document.getElementById('account-balance');
  if (balanceEl) {
    balanceEl.innerText = `$${accountBalance.toFixed(2)}`;
    balanceEl.style.color = accountBalance >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';
  }

  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (user) {
      await supabaseClient.from('profiles').update({ current_balance: accountBalance }).eq('id', user.id);
    }
  } catch (err) {
    console.error("Error updating balance:", err);
  }
}

/* 1. LIVE TRADINGVIEW ENGINE */
function loadLiveChart() {
  document.getElementById('tv_chart_container').innerHTML = '';
  document.getElementById('active-symbol-label').innerText = formatSymbol(currentSymbol);

  new TradingView.widget({
    "width": window.innerWidth,
    "height": window.innerHeight,
    "symbol": getTvTicker(currentSymbol),
    "interval": "15",
    "timezone": "Asia/Kolkata",
    "theme": "dark",
    "style": "1",
    "locale": "en",
    "allow_symbol_change": false,
    "container_id": "tv_chart_container",
    "backgroundColor": "#0a0b0e",
    "hide_side_toolbar": false,
    "withdateranges": true,
    "save_image": true,
    "enable_publishing": false
  });
}

// Add this to make sure the chart resizes correctly
window.addEventListener('resize', () => {
  const tvContainer = document.getElementById('tv_chart_container');
  if (tvContainer && tvContainer.children.length > 0) {
      // Force a reload of the chart on resize to fix layout glitches
      loadLiveChart();
  }
});

/* TRADING & PnL LOGIC */
function getCurrentPrice(symbolToCheck = currentSymbol) {
  if (isReplayActive && rawCandleData[currentIndex] && currentSymbol === symbolToCheck) {
    return rawCandleData[currentIndex].close;
  }
  if (livePriceCache[symbolToCheck]) {
    return livePriceCache[symbolToCheck];
  }
  return getBasePrice(symbolToCheck);
}

function placeOrder(type) {
  const size = parseFloat(document.getElementById('trade-size').value);
  const lev = parseFloat(document.getElementById('leverage-input').value);
  
  // 1. Get the latest known price instantly (from the 3-second background poller)
  const price = getCurrentPrice(); 
  if (!size || !price) return;

  playSynthSound(type === 'LONG' ? 600 : 300, type === 'LONG' ? 'sine' : 'sawtooth', 0.2);

  // 2. Lock in the trade immediately
  activePosition = {
    type: type,
    entryPrice: price,
    sizeUSD: size * lev,
    sizeQty: (size * lev) / price,
    currentPnL: 0,
    symbol: currentSymbol // Lock the asset
  };

  tradesCount++;
  document.getElementById('total-trades').innerText = tradesCount;
  document.getElementById('pos-type').innerText = `${type} (${lev}x)`;
  document.getElementById('pos-type').style.color = type === 'LONG' ? 'var(--accent-green)' : 'var(--accent-red)';
  document.getElementById('pos-size').innerText = `${(size * lev).toFixed(2)} USD`;
  document.getElementById('btn-close-pos').style.display = 'block';

  updatePositionPnL();
  
  // 3. Trigger a fresh price fetch silently in the background for the NEXT tick
  fetchLivePrice(currentSymbol);
}
function updatePositionPnL() {
  if (!activePosition) return;
  
  // Get price for the locked symbol, NOT the current chart
  const curPrice = getCurrentPrice(activePosition.symbol);
  const entryPrice = activePosition.entryPrice;
  const sizeQty = activePosition.sizeQty;

  let pnl;
  if (activePosition.type === 'LONG') {
    pnl = (curPrice - entryPrice) * sizeQty;
  } else {
    pnl = (entryPrice - curPrice) * sizeQty;
  }

  activePosition.currentPnL = pnl;
  activePosition.currentPrice = curPrice;

  const pnlEl = document.getElementById('live-pnl');
  if (pnlEl) {
    pnlEl.innerText = `${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)}`;
    pnlEl.style.color = pnl >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';
  }
  
  // Update UI to show the locked asset and entry price
  const assetEl = document.getElementById('pos-asset');
  const entryEl = document.getElementById('pos-entry');
  if (assetEl) assetEl.innerText = formatSymbol(activePosition.symbol);
  if (entryEl) entryEl.innerText = `Entry: ${entryPrice.toFixed(2)}`;
}

// Poll live price for current symbol every 3 seconds
setInterval(async () => {
  if (isReplayActive) return;
  await fetchLivePrice(currentSymbol);
  
  if (activePosition && activePosition.symbol !== currentSymbol) {
    await fetchLivePrice(activePosition.symbol);
  }
  updatePositionPnL();
}, 3000);

// Update PnL every 1 second using cached price
setInterval(() => {
  if (!isReplayActive) updatePositionPnL();
}, 1000);

async function closePosition() {
  if (!activePosition) return;
  
  const exitPrice = getCurrentPrice(activePosition.symbol);
  const pnl = activePosition.currentPnL || 0;
  
  sessionRealizedPnL += pnl;
  const realizedEl = document.getElementById('realized-pnl');
  realizedEl.innerText = `${sessionRealizedPnL >= 0 ? '+' : ''}$${sessionRealizedPnL.toFixed(2)}`;
  realizedEl.style.color = sessionRealizedPnL >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';

  playSynthSound(500, 'triangle', 0.15);

  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (user) {
      const { error } = await supabaseClient.from('trades').insert([{
        user_id: user.id,
        symbol: activePosition.symbol, // Locked symbol
        side: activePosition.type,
        entry_price: activePosition.entryPrice,
        exit_price: exitPrice,
        size_usd: activePosition.sizeUSD,
        pnl: pnl
      }]);
      
      if (error) {
        console.error("Error saving trade:", error);
      } else {
        await loadTradeHistoryFromDB(); 
      }
    }
  } catch (err) {
    console.error("Database connection error:", err);
  }

  await updateAccountBalance(pnl);

  activePosition = null;
  document.getElementById('pos-type').innerText = 'NO ENTRY';
  document.getElementById('pos-type').style.color = 'var(--text-dim)';
  document.getElementById('pos-size').innerText = '0.00 USD';
  document.getElementById('live-pnl').innerText = '$0.00';
  document.getElementById('btn-close-pos').style.display = 'none';
  
  const assetEl = document.getElementById('pos-asset');
  const entryEl = document.getElementById('pos-entry');
  if (assetEl) assetEl.innerText = '';
  if (entryEl) entryEl.innerText = '';
}

async function loadTradeHistoryFromDB() {
  try {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return;

    const { data, error } = await supabaseClient
      .from('trades')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      console.error("Error loading trades:", error);
      return;
    }

    if (data) {
      tradeHistory = data;
      renderTradeHistory();
    }
  } catch (err) {
    console.error("Database load error:", err);
  }
}

function renderTradeHistory() {
  const body = document.getElementById('history-body');
  const statsEl = document.getElementById('history-stats');
  if (!body) return;

  if (tradeHistory.length === 0) {
    body.innerHTML = '<div style="text-align: center; color: var(--text-dim); font-size: 11px; padding: 20px;">No closed trades yet</div>';
    if (statsEl) statsEl.textContent = '0 trades';
    return;
  }

  const wins = tradeHistory.filter(t => t.pnl >= 0).length;
  const winRate = Math.round((wins / tradeHistory.length) * 100);
  if (statsEl) statsEl.textContent = `${tradeHistory.length} trades · ${winRate}% WR`;

  body.innerHTML = '';
  tradeHistory.forEach(t => {
    const timeStr = new Date(t.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const row = document.createElement('div');
    row.className = 'history-row ' + (t.pnl >= 0 ? 'win' : 'loss');
    const side = t.side === 'LONG' ? 'BUY' : 'SELL';
    const sideClass = t.side === 'LONG' ? 'history-side-buy' : 'history-side-sell';
    const pnlClass = t.pnl >= 0 ? 'history-pnl-pos' : 'history-pnl-neg';
    row.innerHTML = `
      <div class="history-row-top">
        <span class="${sideClass}">${side} ${formatSymbol(t.symbol)}</span>
        <span class="${pnlClass}">${t.pnl >= 0 ? '+' : ''}$${Number(t.pnl).toFixed(2)}</span>
      </div>
      <div class="history-detail">
        <span>Entry: ${Number(t.entry_price).toPrecision(6)} → Exit: ${Number(t.exit_price).toPrecision(6)}</span>
        <span>${timeStr}</span>
      </div>
    `;
    body.appendChild(row);
  });
}