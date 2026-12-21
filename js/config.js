/* config.js - Supabase config, symbol catalog, constants, helpers */

/* ===== SUPABASE CREDENTIALS ===== */
const SUPABASE_URL = "https://itkrdklkindthphqdipi.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0a3Jka2xraW5kdGhwaHFkaXBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5Nzc4OTgsImV4cCI6MjEwNTU1Mzg5OH0.nIdeAWf4_IhpZcruhshrh9zY9FIjeAVew2OD9UUyt44";
/* ========================================= */

/* ===== SYMBOL CATALOG ===== */
const SYMBOL_CATALOG = [
  // ---- CRYPTO ----
  { symbol: 'BTCUSDT',  display: 'BTC / USDT',  tvTicker: 'BINANCE:BTCUSDT',  source: 'binance', marketauxSymbol: 'Bitcoin', basePrice: 80000 },
  { symbol: 'ETHUSDT',  display: 'ETH / USDT',  tvTicker: 'BINANCE:ETHUSDT',  source: 'binance', marketauxSymbol: 'ETHUSD', basePrice: 3900 },
  { symbol: 'SOLUSDT',  display: 'SOL / USDT',  tvTicker: 'BINANCE:SOLUSDT',  source: 'binance', marketauxSymbol: 'SOLUSD', basePrice: 210 },
  { symbol: 'BNBUSDT',  display: 'BNB / USDT',  tvTicker: 'BINANCE:BNBUSDT',  source: 'binance', marketauxSymbol: 'BNBUSD', basePrice: 620 },
  { symbol: 'XRPUSDT',  display: 'XRP / USDT',  tvTicker: 'BINANCE:XRPUSDT',  source: 'binance', marketauxSymbol: 'XRPUSD', basePrice: 2.40 },
  { symbol: 'ADAUSDT',  display: 'ADA / USDT',  tvTicker: 'BINANCE:ADAUSDT',  source: 'binance', marketauxSymbol: 'ADAUSD', basePrice: 0.85 },
  { symbol: 'DOGEUSDT', display: 'DOGE / USDT', tvTicker: 'BINANCE:DOGEUSDT', source: 'binance', marketauxSymbol: 'DOGEUSD', basePrice: 0.32 },
  { symbol: 'AVAXUSDT', display: 'AVAX / USDT', tvTicker: 'BINANCE:AVAXUSDT', source: 'binance', marketauxSymbol: 'AVAXUSD', basePrice: 40 },

  // ---- FOREX ----
  { symbol: 'EURUSD', display: 'EUR / USD', tvTicker: 'FX:EURUSD', source: 'tv', marketauxSymbol: 'EURUSD', basePrice: 1.09 },
  { symbol: 'GBPUSD', display: 'GBP / USD', tvTicker: 'FX:GBPUSD', source: 'tv', marketauxSymbol: 'GBPUSD', basePrice: 1.33 },
  { symbol: 'USDJPY', display: 'USD / JPY', tvTicker: 'FX:USDJPY', source: 'tv', marketauxSymbol: 'USDJPY', basePrice: 152.5 },
  { symbol: 'GBPJPY', display: 'GBP / JPY', tvTicker: 'FX:GBPJPY', source: 'tv', marketauxSymbol: 'GBPJPY', basePrice: 203.0 },
  { symbol: 'AUDUSD', display: 'AUD / USD', tvTicker: 'FX:AUDUSD', source: 'tv', marketauxSymbol: 'AUDUSD', basePrice: 0.66 },
  { symbol: 'USDCAD', display: 'USD / CAD', tvTicker: 'FX:USDCAD', source: 'tv', marketauxSymbol: 'USDCAD', basePrice: 1.40 },
  { symbol: 'USDCHF', display: 'USD / CHF', tvTicker: 'FX:USDCHF', source: 'tv', marketauxSymbol: 'USDCHF', basePrice: 0.87 },
  { symbol: 'NZDUSD', display: 'NZD / USD', tvTicker: 'FX:NZDUSD', source: 'tv', marketauxSymbol: 'NZDUSD', basePrice: 0.60 },
  { symbol: 'EURGBP', display: 'EUR / GBP', tvTicker: 'FX:EURGBP', source: 'tv', marketauxSymbol: 'EURGBP', basePrice: 0.82 },
  { symbol: 'EURJPY', display: 'EUR / JPY', tvTicker: 'FX:EURJPY', source: 'tv', marketauxSymbol: 'EURJPY', basePrice: 166.0 },

  // ---- METALS ----
  { symbol: 'XAUUSD', display: 'XAU / USD', tvTicker: 'OANDA:XAUUSD', source: 'tv', marketauxSymbol: 'XAUUSD', basePrice: 4100 },
  { symbol: 'XAGUSD', display: 'XAG / USD', tvTicker: 'OANDA:XAGUSD', source: 'tv', marketauxSymbol: 'XAGUSD', basePrice: 48 },
  { symbol: 'XCUUSD', display: 'XCU / USD', tvTicker: 'OANDA:XCUUSD', source: 'tv', marketauxSymbol: 'XCUUSD', basePrice: 4.3 },
  { symbol: 'XPTUSD', display: 'XPT / USD', tvTicker: 'OANDA:XPTUSD', source: 'tv', marketauxSymbol: 'XPTUSD', basePrice: 1000 },

  // ---- COMMODITIES ----
  { symbol: 'USOIL',  display: 'WTI CRUDE',  tvTicker: 'TVC:USOIL',  source: 'tv', marketauxSymbol: 'USO', basePrice: 68 },
  { symbol: 'UKOIL',  display: 'BRENT CRUDE',tvTicker: 'TVC:UKOIL',  source: 'tv', marketauxSymbol: 'BNO', basePrice: 72 },
  { symbol: 'NATGAS', display: 'NATURAL GAS',tvTicker: 'TVC:NATGAS', source: 'tv', marketauxSymbol: 'UNG', basePrice: 3.5 },
  { symbol: 'COCOA',  display: 'COCOA',      tvTicker: 'TVC:COCOA',  source: 'tv', marketauxSymbol: 'NIB', basePrice: 7500 },

  // ---- INDICES ----
  { symbol: 'US500', display: 'S&P 500',  tvTicker: 'SP:SPX',         source: 'tv', marketauxSymbol: 'SPY', basePrice: 5800 },
  { symbol: 'NAS100',display: 'NASDAQ 100',tvTicker: 'NASDAQ:NDX',     source: 'tv', marketauxSymbol: 'QQQ', basePrice: 20500 },
  { symbol: 'US30',  display: 'DOW 30',   tvTicker: 'DJ:DJI',          source: 'tv', marketauxSymbol: 'DIA', basePrice: 42500 },
  { symbol: 'DE40',  display: 'DAX 40',   tvTicker: 'XETR:DAX',        source: 'tv', marketauxSymbol: 'EWG', basePrice: 19800 },
  { symbol: 'UK100', display: 'FTSE 100', tvTicker: 'SP:UK100',        source: 'tv', marketauxSymbol: 'EWU', basePrice: 8400 },
  { symbol: 'JP225', display: 'NIKKEI 225',tvTicker: 'TVC:NI225',      source: 'tv', marketauxSymbol: 'EWJ', basePrice: 39500 },

  // ---- STOCKS ----
  { symbol: 'AAPL',  display: 'APPLE',     tvTicker: 'NASDAQ:AAPL',  source: 'tv', marketauxSymbol: 'AAPL', basePrice: 230 },
  { symbol: 'TSLA',  display: 'TESLA',     tvTicker: 'NASDAQ:TSLA',  source: 'tv', marketauxSymbol: 'TSLA', basePrice: 340 },
  { symbol: 'NVDA',  display: 'NVIDIA',    tvTicker: 'NASDAQ:NVDA',  source: 'tv', marketauxSymbol: 'NVDA', basePrice: 140 },
  { symbol: 'MSFT',  display: 'MICROSOFT', tvTicker: 'NASDAQ:MSFT',  source: 'tv', marketauxSymbol: 'MSFT', basePrice: 430 },
  { symbol: 'AMZN',  display: 'AMAZON',    tvTicker: 'NASDAQ:AMZN',  source: 'tv', marketauxSymbol: 'AMAZON', basePrice: 200 },
  { symbol: 'GOOGL', display: 'GOOGLE',    tvTicker: 'NASDAQ:GOOGL', source: 'tv', marketauxSymbol: 'GOOGL', basePrice: 170 },
  { symbol: 'META',  display: 'META',      tvTicker: 'NASDAQ:META',  source: 'tv', marketauxSymbol: 'META', basePrice: 580 },
  { symbol: 'NFLX',  display: 'NETFLIX',   tvTicker: 'NASDAQ:NFLX',  source: 'tv', marketauxSymbol: 'NFLX', basePrice: 850 },
  { symbol: 'AMD',   display: 'AMD',       tvTicker: 'NASDAQ:AMD',   source: 'tv', marketauxSymbol: 'AMD', basePrice: 155 },
  { symbol: 'INTC',  display: 'INTEL',     tvTicker: 'NASDAQ:INTC',  source: 'tv', marketauxSymbol: 'INTC', basePrice: 24 },
  { symbol: 'BABA',  display: 'ALIBABA',   tvTicker: 'NYSE:BABA',    source: 'tv', marketauxSymbol: 'BABA', basePrice: 100 },
  { symbol: 'JPM',   display: 'JPMORGAN',  tvTicker: 'NYSE:JPM',     source: 'tv', marketauxSymbol: 'JPM', basePrice: 240 }
];

const CRYPTO_SYMBOLS = SYMBOL_CATALOG.filter(s => s.source === 'binance').map(s => s.symbol);
const DEFAULT_WATCHLIST = ['BTCUSDT','ETHUSDT','DOGEUSDT','EURUSD','GBPUSD','XAUUSD','USOIL'];
const WATCHLIST_STORAGE_KEY = 'tradexa_watchlist_v2';

let currentSymbol = 'BTCUSDT';
let livePriceCache = {};

function getSymbolInfo(sym) {
  return SYMBOL_CATALOG.find(s => s.symbol === sym) || null;
}

function formatSymbol(sym) {
  const info = getSymbolInfo(sym);
  return info ? info.display : sym;
}

function getBasePrice(sym) {
  const info = getSymbolInfo(sym);
  return info && info.basePrice ? info.basePrice : 100;
}

function getTvTicker(sym) {
  const info = getSymbolInfo(sym);
  return info ? info.tvTicker : 'BINANCE:' + sym;
}

async function fetchLivePrice(symbol) {
  const info = getSymbolInfo(symbol);
  if (!info) return null;
  const basePrice = info.basePrice || 100;

  if (info.source === 'binance') {
    try {
      const res = await fetch(`https://data-api.binance.vision/api/v3/ticker/price?symbol=${symbol}`);
      if (res.ok) {
        const data = await res.json();
        const price = parseFloat(data.price);
        if (price > 0) {
          livePriceCache[symbol] = price;
          return price;
        }
      }
    } catch (e) { /* fall through */ }
  }

  // For forex/metals/indices/stocks OR if API failed:
  const last = livePriceCache[symbol] || basePrice;
  
  // Make non-crypto assets move much slower (like the real market)
  const volatility = info.source === 'binance' ? 0.001 : 0.00005; 
  
  const drift = 1 + (Math.random() - 0.5) * volatility;
  const next = last * drift;
  livePriceCache[symbol] = next;
  return next;
}

function loadWatchlist() {
  try {
    const raw = localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const valid = parsed.filter(s => getSymbolInfo(s));
        if (valid.length > 0) return valid;
      }
    }
  } catch (e) {}
  return [...DEFAULT_WATCHLIST];
}

function saveWatchlist() {
  try {
    localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(WATCHLIST_SYMBOLS));
  } catch (e) {}
}

let WATCHLIST_SYMBOLS = loadWatchlist();