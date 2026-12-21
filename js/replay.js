/* replay.js - Bar Replay engine, chart, drawing, symbol labels */

let isReplayActive = false;

let replayChart = null, candleSeries = null;
let rawCandleData = [], currentIndex = 0;
let isPlaying = false, playTimer = null, isCutMode = false;

// Drawing Tools State
let activeTool = 'none'; // 'none', 'trend', 'hline', 'long', 'short'
let pendingLineStart = null; 
let drawnLines = []; 
let drawnPriceLines = []; // For horizontal lines and positions
let positionClicks = []; // To track Entry, SL, TP clicks

function updateReplaySymbolLabels() {
  const displayName = formatSymbol(currentSymbol);
  const watermark = document.getElementById('replay-watermark');
  const badgeSymbol = document.getElementById('replay-badge-symbol');
  const badge = document.getElementById('replay-symbol-badge');
  const overlay = document.getElementById('replay-symbol-overlay');
  if (watermark) watermark.textContent = displayName;
  if (badgeSymbol) badgeSymbol.textContent = displayName;
  if (badge) {
    const info = getSymbolInfo(currentSymbol);
    const source = info ? String(info.source || '').toLowerCase() : '';
    const symbol = String(currentSymbol || '').toUpperCase();
    const isForex = source === 'tv' && /^[A-Z]{6}$/.test(symbol) && !['XAUUSD','XAGUSD','USOIL','UKOIL'].includes(symbol);
    const isCrypto = source === 'binance' || CRYPTO_SYMBOLS.includes(currentSymbol);
    badge.classList.remove('asset-crypto', 'asset-forex', 'asset-other');
    badge.classList.add(isCrypto ? 'asset-crypto' : (isForex ? 'asset-forex' : 'asset-other'));
    badge.style.display = isReplayActive ? 'inline-flex' : 'none';
  }
  if (overlay) overlay.classList.toggle('active', !!isReplayActive);
}

function toggleReplayMode() {
  isReplayActive = !isReplayActive;
  updateReplaySymbolLabels();
  const replayBtn = document.getElementById('btn-replay-mode');
  const controlsBox = document.getElementById('replay-controls');
  const liveChart = document.getElementById('tv_chart_container');
  const replayChartContainer = document.getElementById('replay_chart_container');

  if (isReplayActive) {
    replayBtn.classList.add('active');
    controlsBox.style.display = 'flex';
    liveChart.style.display = 'none';
    replayChartContainer.style.display = 'block';

    if (!replayChart) initReplayChart();

    setTimeout(() => {
      if (replayChart) {
        replayChart.applyOptions({ width: window.innerWidth, height: window.innerHeight });
      }
    }, 50);
    loadReplaySymbolData();
  } else {
    replayBtn.classList.remove('active');
    controlsBox.style.display = 'none';
    liveChart.style.display = 'block';
    replayChartContainer.style.display = 'none';
    pauseReplay();
  }
}

function initReplayChart() {
  const container = document.getElementById('replay_chart_container');
  container.style.background = '#0a0b0e';

  replayChart = LightweightCharts.createChart(container, {
    width: window.innerWidth,
    height: window.innerHeight,
    layout: { backgroundColor: '#0a0b0e', textColor: '#626875' },
    grid: { vertLines: { color: 'rgba(255, 255, 255, 0.03)' }, horzLines: { color: 'rgba(255, 255, 255, 0.03)' } },
    crosshair: { mode: LightweightCharts.CrosshairMode.Normal },
    timeScale: { timeVisible: true }
  });

  candleSeries = replayChart.addSeries(LightweightCharts.CandlestickSeries, {
    upColor: '#00f090', downColor: '#ff2a5f',
    borderDownColor: '#ff2a5f', borderUpColor: '#00f090',
    wickDownColor: '#ff2a5f', wickUpColor: '#00f090'
  });

  window.addEventListener('resize', () => {
    if(replayChart) replayChart.applyOptions({ width: window.innerWidth, height: window.innerHeight });
  });

  replayChart.subscribeClick((param) => {
    if (!param.time || !param.point) return;

    // 1. CUT MODE
    if (isCutMode) {
      const clickedIndex = rawCandleData.findIndex(c => c.time === param.time);
      if (clickedIndex !== -1) {
        currentIndex = clickedIndex;
        renderReplayToCurrentIndex();
        toggleCutMode();
      }
      return;
    }

    const price = candleSeries.coordinateToPrice(param.point.y);
    if (price === null || price === undefined) return;

    // 2. DRAWING TOOLS
    if (activeTool === 'trend') {
      if (!pendingLineStart) {
        pendingLineStart = { time: param.time, price: price };
        return;
      }
      if (pendingLineStart.time === param.time) return;

      const endPoint = { time: param.time, price: price };
      const lineSeries = replayChart.addSeries(LightweightCharts.LineSeries, {
        color: '#00d8ff', lineWidth: 2, crosshairMarkerVisible: false, lastValueVisible: false, priceLineVisible: false
      });
      
      const lineData = [
        { time: pendingLineStart.time, value: pendingLineStart.price },
        { time: endPoint.time, value: endPoint.price }
      ].sort((a, b) => a.time - b.time);
      
      lineSeries.setData(lineData);
      drawnLines.push(lineSeries);
      pendingLineStart = null;
      document.getElementById('btn-clear-lines').style.display = 'inline-block';
      
    } else if (activeTool === 'hline') {
      const pl = candleSeries.createPriceLine({
        price: price, color: '#ffb700', lineWidth: 2, lineStyle: LightweightCharts.LineStyle.Dashed, axisLabelVisible: true, title: 'S/R'
      });
      drawnPriceLines.push(pl);
      document.getElementById('btn-clear-lines').style.display = 'inline-block';
      setDrawTool('none'); // Turn off after placing
      
    } else if (activeTool === 'long' || activeTool === 'short') {
      positionClicks.push(price);
      
      if (positionClicks.length === 1) {
        // Click 1: Entry
        const isLong = activeTool === 'long';
        const pl = candleSeries.createPriceLine({
          price: price, color: isLong ? '#00d8ff' : '#00d8ff', lineWidth: 2, axisLabelVisible: true, title: 'Entry'
        });
        drawnPriceLines.push(pl);
      } 
      else if (positionClicks.length === 2) {
        // Click 2: Stop Loss
        const isLong = activeTool === 'long';
        const pl = candleSeries.createPriceLine({
          price: price, color: '#ff2a5f', lineWidth: 2, lineStyle: LightweightCharts.LineStyle.Dotted, axisLabelVisible: true, title: 'SL'
        });
        drawnPriceLines.push(pl);
      } 
      else if (positionClicks.length === 3) {
        // Click 3: Take Profit
        const isLong = activeTool === 'long';
        const pl = candleSeries.createPriceLine({
          price: price, color: '#00f090', lineWidth: 2, lineStyle: LightweightCharts.LineStyle.Dotted, axisLabelVisible: true, title: 'TP'
        });
        drawnPriceLines.push(pl);
        
        // Reset for next position
        positionClicks = [];
        document.getElementById('btn-clear-lines').style.display = 'inline-block';
        setDrawTool('none');
      }
    }
  });
}

async function loadReplaySymbolData() {
  updateReplaySymbolLabels();
  pauseReplay();
  clearDrawings();
  setDrawTool('none'); 
  
  if (!CRYPTO_SYMBOLS.includes(currentSymbol)) {
    currentSymbol = 'BTCUSDT';
    document.querySelectorAll('.watchlist-row').forEach(r => r.classList.toggle('active', r.dataset.symbol === 'BTCUSDT'));
    const activeLabel = document.getElementById('active-symbol-label');
    if (activeLabel) activeLabel.innerText = formatSymbol('BTCUSDT');
    updateReplaySymbolLabels();
  }

  const startInput = document.getElementById('replay-start-date');
  const endInput = document.getElementById('replay-end-date');
  const loadingSpinner = document.getElementById('replay-loading');
  const timeframeSelect = document.getElementById('replay-timeframe');
  
  const interval = timeframeSelect ? timeframeSelect.value : '15m';
  
  const now = Date.now();
  let startDate = startInput && startInput.value ? new Date(startInput.value + 'T00:00:00Z') : new Date(now - (3 * 24 * 60 * 60 * 1000));
  let endDate = endInput && endInput.value ? new Date(endInput.value + 'T23:59:59Z') : new Date(now);

  let startTime = startDate.getTime();
  let endTime = endDate.getTime();

  if (startTime >= endTime) {
    startTime = now - (3 * 24 * 60 * 60 * 1000);
    endTime = now;
  }

  const intervalMsMap = { '1m': 60000, '5m': 300000, '15m': 900000, '1h': 3600000, '4h': 14400000, '1d': 86400000 };
  const maxRangeMs = 1000 * (intervalMsMap[interval] || 900000);

  if (endTime - startTime > maxRangeMs) startTime = endTime - maxRangeMs;

  if (loadingSpinner) loadingSpinner.style.display = 'inline';
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    
    const url = `https://data-api.binance.vision/api/v3/klines?symbol=${currentSymbol}&interval=${interval}&limit=1000&startTime=${startTime}&endTime=${endTime}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 20) {
        rawCandleData = data.map(d => ({
          time: Math.floor(d[0] / 1000), open: parseFloat(d[1]), high: parseFloat(d[2]), low: parseFloat(d[3]), close: parseFloat(d[4])
        }));
      } else {
        rawCandleData = [];
        alert('No data returned from Binance for this date range.');
      }
    } else {
      rawCandleData = [];
      alert('Failed to fetch data (Rate limit or API error).');
    }
  } catch (e) {
    rawCandleData = [];
    alert('Network timeout. Could not reach Binance API.');
  }
  
  if (loadingSpinner) loadingSpinner.style.display = 'none';
  updateReplaySymbolLabels();

  if (rawCandleData.length === 0) {
    candleSeries.setData([]); 
    return;
  }

  currentIndex = Math.floor(rawCandleData.length * 0.5);
  renderReplayToCurrentIndex();
}

function renderReplayToCurrentIndex() {
  candleSeries.setData(rawCandleData.slice(0, currentIndex + 1));
  replayChart.timeScale().fitContent();
  updatePositionPnL();
}

function togglePlay() { isPlaying ? pauseReplay() : startReplay(); }
function startReplay() {
  isPlaying = true;
  const btn = document.getElementById('btn-play');
  btn.innerText = "⏸ PAUSE";
  btn.classList.add('active');
  const speed = parseInt(document.getElementById('speed-select').value);
  playTimer = setInterval(stepForward, speed);
}
function pauseReplay() {
  isPlaying = false;
  const btn = document.getElementById('btn-play');
  btn.innerText = "▶ PLAY";
  btn.classList.remove('active');
  if (playTimer) clearInterval(playTimer);
}
function stepForward() {
  if (currentIndex < rawCandleData.length - 1) {
    currentIndex++;
    candleSeries.update(rawCandleData[currentIndex]);
    updatePositionPnL();
  } else { pauseReplay(); }
}
function changeSpeed() { if (isPlaying) { pauseReplay(); startReplay(); } }

function toggleCutMode() {
  isCutMode = !isCutMode;
  setDrawTool('none'); // Turn off drawing if cut mode is on
  const cutBtn = document.getElementById('btn-cut');
  cutBtn.classList.toggle('active');
  cutBtn.innerText = isCutMode ? "📍 CLICK CANDLE" : "✂️ CUT";
}

function setDrawTool(toolName) {
  activeTool = toolName;
  pendingLineStart = null;
  positionClicks = [];
  
  // Reset cut mode if drawing
  if (toolName !== 'none' && isCutMode) {
    isCutMode = false;
    document.getElementById('btn-cut').classList.remove('active');
    document.getElementById('btn-cut').innerText = "✂️ CUT";
  }

  // Reset all buttons visually
  ['trend', 'hline', 'long', 'short'].forEach(t => {
    const btn = document.getElementById(`btn-tool-${t}`);
    if(btn) {
      btn.classList.remove('active');
      if (t === 'trend') btn.innerText = "📏 TREND";
      if (t === 'hline') btn.innerText = "➖ H-LINE";
      if (t === 'long') btn.innerText = "🟢 LONG";
      if (t === 'short') btn.innerText = "🔴 SHORT";
    }
  });

  // Highlight the selected tool
  if (toolName !== 'none') {
    const activeBtn = document.getElementById(`btn-tool-${toolName}`);
    if (activeBtn) {
      activeBtn.classList.add('active');
      if (toolName === 'trend') activeBtn.innerText = "📍 CLICK CHART";
      if (toolName === 'hline') activeBtn.innerText = "📍 CLICK CHART";
      if (toolName === 'long') activeBtn.innerText = "📍 ENTRY...";
      if (toolName === 'short') activeBtn.innerText = "📍 ENTRY...";
    }
    document.getElementById('replay_chart_container').style.cursor = 'crosshair';
  } else {
    document.getElementById('replay_chart_container').style.cursor = 'default';
  }
}

function clearDrawings() {
  // Clear trendlines
  drawnLines.forEach(line => {
    if (replayChart) replayChart.removeSeries(line);
  });
  drawnLines = [];
  
  // Clear PriceLines (Horizontal & Positions)
  drawnPriceLines.forEach(pl => {
    if (candleSeries) candleSeries.removePriceLine(pl);
  });
  drawnPriceLines = [];
  
  pendingLineStart = null;
  positionClicks = [];
  document.getElementById('btn-clear-lines').style.display = 'none';
}