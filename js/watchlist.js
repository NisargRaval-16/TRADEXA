/* watchlist.js - Watchlist, add symbol modal, draggable panels, sessions, init */

/* ===== SESSION ACTIONS ===== */
function goToHome() {
    window.location.href = 'landing.html';
}
/* =========================== */

/* ===== WATCHLIST ===== */
function buildWatchlistRows() {
  const body = document.getElementById('watchlist-body');
  if (!body) return;
  body.innerHTML = '';
  WATCHLIST_SYMBOLS.forEach(sym => {
    const info = getSymbolInfo(sym);
    if (!info) return;
    const row = document.createElement('div');
    row.className = 'watchlist-row' + (sym === currentSymbol ? ' active' : '');
    row.dataset.symbol = sym;
    row.onclick = () => selectSymbol(sym);
    row.innerHTML = `
      <div class="watchlist-row-top">
        <span class="watchlist-symbol">${info.display}</span>
        <button class="watchlist-remove" title="Remove" data-symbol="${sym}">✕</button>
      </div>
    `;
    const removeBtn = row.querySelector('.watchlist-remove');
    removeBtn.onclick = (ev) => {
      ev.stopPropagation();
      removeWatchlistSymbol(sym);
    };
    body.appendChild(row);
  });
  if (typeof feather !== 'undefined') feather.replace();
}

function removeWatchlistSymbol(sym) {
  if (WATCHLIST_SYMBOLS.length <= 1) return;
  WATCHLIST_SYMBOLS = WATCHLIST_SYMBOLS.filter(s => s !== sym);
  saveWatchlist();
  if (currentSymbol === sym) {
    currentSymbol = WATCHLIST_SYMBOLS[0];
    if (isReplayActive) loadReplaySymbolData();
    else loadLiveChart();
  }
  buildWatchlistRows();
  refreshWatchlistPrices();
}

function addSymbolToWatchlist(sym) {
  if (!sym || WATCHLIST_SYMBOLS.includes(sym)) {
    closeAddSymbolModal();
    return;
  }
  WATCHLIST_SYMBOLS.push(sym);
  saveWatchlist();
  buildWatchlistRows();
  refreshWatchlistPrices();
  closeAddSymbolModal();
}

function openAddSymbolModal() {
  const modal = document.getElementById('add-symbol-modal');
  if (!modal) return;
  modal.classList.add('active');
  const input = document.getElementById('add-symbol-search');
  input.value = '';
  filterSymbolList();
  setTimeout(() => input.focus(), 50);
}

function closeAddSymbolModal() {
  const modal = document.getElementById('add-symbol-modal');
  if (modal) modal.classList.remove('active');
}

function filterSymbolList() {
  const input = document.getElementById('add-symbol-search');
  const list = document.getElementById('add-symbol-list');
  if (!input || !list) return;
  const q = input.value.trim().toUpperCase();
  const matches = SYMBOL_CATALOG.filter(item => {
    if (WATCHLIST_SYMBOLS.includes(item.symbol)) return false;
    if (!q) return true;
    return item.symbol.includes(q) || item.display.toUpperCase().includes(q);
  });
  list.innerHTML = '';
  if (matches.length === 0) {
    list.innerHTML = '<div class="add-symbol-empty">No matches</div>';
    return;
  }
  matches.forEach(item => {
    const el = document.createElement('div');
    el.className = 'add-symbol-item';
    el.textContent = item.display;
    el.onclick = () => addSymbolToWatchlist(item.symbol);
    list.appendChild(el);
  });
}

async function refreshWatchlistPrices() {
  const cryptoInWatchlist = WATCHLIST_SYMBOLS.filter(sym => CRYPTO_SYMBOLS.includes(sym));
  if (cryptoInWatchlist.length === 0) return;
  try {
    const url = 'https://api.binance.com/api/v3/ticker/24hr?symbols=' + encodeURIComponent(JSON.stringify(cryptoInWatchlist));
    const res = await fetch(url);
    const data = await res.json();
    if (!Array.isArray(data)) return;
  } catch (e) { /* silent */ }
}

function selectSymbol(sym) {
  if (!sym || sym === currentSymbol) return;
  currentSymbol = sym;
  fetchLivePrice(sym);
  document.querySelectorAll('.watchlist-row').forEach(r => r.classList.toggle('active', r.dataset.symbol === sym));
  const activeLabel = document.getElementById('active-symbol-label');
  if (activeLabel) activeLabel.innerText = formatSymbol(sym);
  updateReplaySymbolLabels();
  if (isReplayActive) loadReplaySymbolData();
  else loadLiveChart();

  const insightPage = document.getElementById('insight-page');
  if (insightPage && getComputedStyle(insightPage).display !== 'none') {
    refreshInsight(true);
  }
}

function toggleWatchlist() {
  const panel = document.getElementById('panel-watchlist');
  if (panel) panel.classList.toggle('collapsed');
}

function toggleTradePanel() {
  const panel = document.getElementById('panel-trade');
  const btn = document.getElementById('btn-toggle-order');
  if (!panel || !btn) return;
  panel.classList.toggle('hidden-panel');
  btn.classList.toggle('active');
}

/* DRAGGABLE PANELS */
function makeDraggable(panelEl, headerEl) {
  let p1 = 0, p2 = 0, p3 = 0, p4 = 0;
  headerEl.onmousedown = (e) => {
    if (['INPUT', 'BUTTON', 'SELECT'].includes(e.target.tagName)) return;
    e.preventDefault();
    p3 = e.clientX; p4 = e.clientY;
    document.onmouseup = () => { document.onmouseup = null; document.onmousemove = null; };
    document.onmousemove = (e) => {
      p1 = p3 - e.clientX; p2 = p4 - e.clientY;
      p3 = e.clientX; p4 = e.clientY;

      let newTop  = panelEl.offsetTop  - p2;
      let newLeft = panelEl.offsetLeft - p1;

      const headerW = headerEl.offsetWidth || 100;
      const headerH = headerEl.offsetHeight || 30;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const MIN_VISIBLE = 80;

      if (newTop < 0) newTop = 0;
      if (newTop > vh - MIN_VISIBLE) newTop = vh - MIN_VISIBLE;

      if (newLeft < -(headerW - MIN_VISIBLE)) newLeft = -(headerW - MIN_VISIBLE);
      if (newLeft > vw - MIN_VISIBLE) newLeft = vw - MIN_VISIBLE;

      panelEl.style.top  = newTop  + "px";
      panelEl.style.left = newLeft + "px";
    };
  };
}

makeDraggable(document.getElementById("top-banner"), document.getElementById("top-banner-handle"));
makeDraggable(document.getElementById("panel-watchlist"), document.getElementById("panel-watchlist-header"));

/* SESSIONS UPDATER */
function updateSessions() {
  const h = new Date().getUTCHours();
  document.getElementById('sess-tyo').className = `sess-pill ${h >= 0 && h < 9 ? 'active' : ''}`;
  document.getElementById('sess-ldn').className = `sess-pill ${h >= 8 && h < 17 ? 'active' : ''}`;
  document.getElementById('sess-ny').className = `sess-pill ${h >= 13 && h < 22 ? 'active' : ''}`;
}
setInterval(updateSessions, 5000);
updateSessions();

// INITIAL LOAD
window.onload = async () => {
  buildWatchlistRows();
  refreshWatchlistPrices();
  setInterval(refreshWatchlistPrices, 10000);
  await fetchLivePrice(currentSymbol);
  loadLiveChart();
  
  // Load saved trades from Supabase
  if (typeof loadTradeHistoryFromDB === 'function') {
      await loadTradeHistoryFromDB();
  }
};

if (typeof feather !== 'undefined') {
    feather.replace();
}

// INITIAL LOAD
window.onload = async () => {
  buildWatchlistRows();
  refreshWatchlistPrices();
  setInterval(refreshWatchlistPrices, 10000);
  await fetchLivePrice(currentSymbol);
  loadLiveChart();
  
  // Load saved trades from Supabase
  if (typeof loadTradeHistoryFromDB === 'function') {
      await loadTradeHistoryFromDB();
  }
  
  // 👇 ADD THIS LINE TO LOAD BALANCE
  if (typeof loadAccountBalance === 'function') {
      await loadAccountBalance();
  }
};