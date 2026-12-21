/* insight.js - News + sentiment feature */

/* ===== INSIGHT (News + Sentiment) ===== */
const BULLISH_WORDS = [
  'surge','surges','rally','rallies','soar','soars','approval','approves',
  'record','inflow','inflows','upgrade','upgrades','breakout','partnership',
  'milestone','adoption','bullish','gains','gain','jumps','jump','rises',
  'rise','pumps','pump','all-time high','ath','accumulate','accumulation',
  'buy','buying','support','institutional','etf','launch','expands',
  'growth','positive','optimism','wins','win','green light','boost','boosts',
  'allocation','allocations'
];

const BEARISH_WORDS = [
  'crash','crashes','plunge','plunges','drop','drops','decline','declines',
  'lawsuit','sue','sued','hack','hacked','exploit','exploited','ban','bans',
  'sell-off','selloff','bearish','losses','loss','falls','fall','dumps',
  'dump','downgrade','downgrades','outflow','outflows','fear','panic',
  'warning','warns','investigation','probe','fraud','scam','delist',
  'delisting','slump','slumps','tumbles','tumble','weak','negative','risk'
];

function scoreHeadline(text) {
  if (!text) return { score: 0, label: 'neutral' };
  const lower = ' ' + text.toLowerCase() + ' ';
  let bull = 0, bear = 0;
  BULLISH_WORDS.forEach(w => { if (lower.includes(' ' + w + ' ') || lower.includes(w)) bull++; });
  BEARISH_WORDS.forEach(w => { if (lower.includes(' ' + w + ' ') || lower.includes(w)) bear++; });
  const total = bull + bear;
  if (total === 0) return { score: 0, label: 'neutral' };
  const raw = (bull - bear) / Math.max(total, 3);
  const score = Math.max(-1, Math.min(1, raw));
  const label = score >= 0.15 ? 'bullish' : score <= -0.15 ? 'bearish' : 'neutral';
  return { score, label };
}

const DEMO_NEWS = {
  btc: [
    'Bitcoin Surges Past $65K as Institutional Inflows Hit Record High',
    'SEC Approves New Bitcoin ETF Options, Sparking Market Optimism',
    'Analysts Predict BTC Bull Run as Halving Supply Shock Looms',
    'Bitcoin Breaks Key Resistance Level, Bulls Eye All-Time High',
    'Major Pension Fund Announces Bitcoin Allocation',
    'Bitcoin Mining Difficulty Hits Record as Hash Rate Rises'
  ],
  eth: [
    'Ethereum Layer 2 Networks See Massive Growth in Daily Active Users',
    'ETH Staking Yields Increase Ahead of Network Upgrade',
    'Vitalik Buterin Outlines Next Phase of Ethereum Scaling',
    'Ethereum ETF Inflows Hit Weekly Record',
    'ETH Breaks Above Key Moving Average as Sentiment Improves',
    'Ethereum Developers Ship Major Testnet Milestone'
  ],
  sol: [
    'Solana Hits New Milestone in Transactions Per Second',
    'SOL Price Jumps as DeFi TVL Reaches Yearly High',
    'Solana Mobile Announces Next-Gen Web3 Smartphone',
    'Solana Network Upgrade Cuts Fees, Boosts Throughput',
    'SOL Rallies as Institutional Interest Grows',
    'Major DEX Launches on Solana, Driving On-Chain Volume'
  ],
  bnb: [
    'Binance Announces New Token Burn Event',
    'BNB Chain Expands Ecosystem with New DeFi Protocols',
    'Binance CEO Highlights Regulatory Progress in Key Markets',
    'BNB Chain Gas Fees Drop After Network Optimization',
    'BNB Hits New Quarterly High as Exchange Volume Surges',
    'Major NFT Marketplace Integrates BNB Chain'
  ],
  xrp: [
    'XRP Ledger Sees Surge in Cross-Border Payment Volume',
    'Ripple Wins Another Court Battle Against SEC',
    'XRP Price Consolidates as Investors Await Clarity',
    'Major Bank Adopts XRP for Settlement Pilot',
    'XRP Ledger Upgrade Improves Smart Contract Support',
    'Analysts Flag Bullish Setup for XRP After Breakout'
  ],
  ada: [
    'Cardano Launches Major Smart Contract Upgrade',
    'ADA Whales Accumulate Amidst Market Recovery',
    'Cardano Partners with African Nations for Blockchain ID',
    'Cardano DeFi TVL Climbs as New Protocols Launch',
    'ADA Breaks Out of Multi-Week Range',
    'Cardano Foundation Announces Developer Grants'
  ],
  doge: [
    'Dogecoin Community Celebrates Major Adoption Announcement',
    'Elon Musk Tweets Again, DOGE Reacts',
    'Dogecoin Foundation Announces New Development Roadmap',
    'Major Retailer Begins Accepting DOGE Payments',
    'DOGE Volume Spikes as Memecoin Sector Rallies',
    'Dogecoin Network Upgrade Improves Transaction Speed'
  ],
  avax: [
    'Avalanche Network Sees Record Subnet Deployments',
    'AVAX Gains Traction in Institutional Tokenization',
    'Avalanche Partners with Top Gaming Studios',
    'AVAX Rallies as Subnet Activity Hits New High',
    'Avalanche Bridge Volume Surges After Upgrade',
    'Major RWA Platform Launches on Avalanche'
  ]
};

let insightArticles = [];

function toggleInsightPage() {
  const page = document.getElementById('insight-page');
  const isOpen = page.style.display === 'flex';
  page.style.display = isOpen ? 'none' : 'flex';
  if (!isOpen) {
    refreshInsight(true);
  }
}

function setInsightStatus(text, cls) {
  const el = document.getElementById('insight-status');
  if (!el) return;
  el.textContent = text;
  el.className = 'insight-status' + (cls ? ' ' + cls : '');
}

function consensusLabel(score, label) {
  if (score >= 0.5)  return { text: 'STRONGLY BULLISH', cls: 'strongly-bullish' };
  if (score >= 0.15) return { text: 'MILDLY BULLISH',    cls: 'mildly-bullish' };
  if (score <= -0.5)  return { text: 'STRONGLY BEARISH', cls: 'strongly-bearish' };
  if (score <= -0.15) return { text: 'MILDLY BEARISH',    cls: 'mildly-bearish' };
  return { text: 'NEUTRAL', cls: 'neutral' };
}

function loadInsightCache() {
  try { return JSON.parse(sessionStorage.getItem('tradexa_insight_cache_v1')) || {}; } catch(e) { return {}; }
}
function saveInsightCache(c) {
  try { sessionStorage.setItem('tradexa_insight_cache_v1', JSON.stringify(c)); } catch(e) {}
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function renderProLock() {
  const container = document.getElementById('insight-news-container');
  if (!container) return;
  setInsightStatus('Locked (Pro Feature)', '');
  const contextEl = document.getElementById('insight-context');
  if (contextEl) contextEl.textContent = 'News for: ' + formatSymbol(currentSymbol);

  const aggEl = document.getElementById('insight-aggregate-value');
  if (aggEl) {
    aggEl.textContent = '--';
    aggEl.style.color = '#fff';
  }
  const bullEl = document.getElementById('insight-bullish-count');
  const bearEl = document.getElementById('insight-bearish-count');
  const neutEl = document.getElementById('insight-neutral-count');
  if (bullEl) bullEl.textContent = '0';
  if (bearEl) bearEl.textContent = '0';
  if (neutEl) neutEl.textContent = '0';

  container.innerHTML = `
    <div class="insight-loading" style="color: var(--accent-gold); padding: 60px 20px; line-height: 1.8;">
      <div style="font-size: 32px; margin-bottom: 12px;">🔒</div>
      <b>PRO FEATURE</b><br>
      Live news & sentiment for <b>${formatSymbol(currentSymbol)}</b> will be available in the paid tier.<br>
      Try INSIGHT on any crypto pair (BTC, ETH, SOL, BNB, XRP, ADA, DOGE, AVAX).
    </div>
  `;
}

async function refreshInsight(forceRefresh = false) {
  const container = document.getElementById('insight-news-container');
  if (!container) return;

  const isCrypto = CRYPTO_SYMBOLS.includes(currentSymbol);
  if (!isCrypto) {
    renderProLock();
    return;
  }

  const cache = loadInsightCache();
  if (!forceRefresh && cache[currentSymbol] && (Date.now() - cache[currentSymbol].cachedAt < 5 * 60 * 1000)) {
    insightArticles = cache[currentSymbol].articles;
    renderInsightArticles(cache[currentSymbol].articles, cache[currentSymbol].aggregate);
    const contextEl = document.getElementById('insight-context');
    if (contextEl) contextEl.textContent = 'News for: ' + formatSymbol(currentSymbol);
    setInsightStatus('Ready ✅ (' + cache[currentSymbol].articles.length + ' articles)', 'ready');
    return;
  }

  container.innerHTML = '<div class="insight-loading">Fetching news...</div>';
  setInsightStatus('Fetching news...', 'loading');

  const refreshBtn = document.getElementById('btn-refresh-insight');
  if (refreshBtn) { refreshBtn.disabled = true; refreshBtn.style.opacity = '0.5'; }

  const contextEl = document.getElementById('insight-context');
  if (contextEl) contextEl.textContent = 'News for: ' + formatSymbol(currentSymbol);

  const baseCoin = currentSymbol.replace('USDT', '').toLowerCase();
  const rawHeadlines = DEMO_NEWS[baseCoin] || DEMO_NEWS['btc'];
  const shuffled = shuffle(rawHeadlines).slice(0, 3);

  const now = Date.now();
  const articles = shuffled.map((title, idx) => {
    const res = scoreHeadline(title);
    const minsAgo = Math.floor(Math.random() * 179) + 2;
    const publishedAt = new Date(now - minsAgo * 60 * 1000).toISOString();
    return {
      title,
      url: '#',
      source: 'Tradexa News',
      publishedAt,
      sentimentScore: res.score,
      sentimentLabel: res.label
    };
  });

  let bullish = 0, bearish = 0, neutral = 0, sumScore = 0;
  articles.forEach(a => {
    if (a.sentimentLabel === 'bullish') bullish++;
    else if (a.sentimentLabel === 'bearish') bearish++;
    else neutral++;
    sumScore += a.sentimentScore;
  });
  const avgScore = articles.length ? sumScore / articles.length : 0;
  const aggregate = { avgScore, bullish, bearish, neutral };

  cache[currentSymbol] = {
    articles,
    aggregate,
    cachedAt: Date.now()
  };
  saveInsightCache(cache);

  insightArticles = articles;
  renderInsightArticles(articles, aggregate);
  setInsightStatus('Ready ✅ (' + articles.length + ' articles)', 'ready');

  if (refreshBtn) { refreshBtn.disabled = false; refreshBtn.style.opacity = '1'; }
}

function renderInsightArticles(articles, aggregate) {
  const container = document.getElementById('insight-news-container');
  if (!container) return;

  const avg = aggregate ? aggregate.avgScore : (articles.reduce((acc, a) => acc + a.sentimentScore, 0) / (articles.length || 1));
  const bullish = aggregate ? aggregate.bullish : articles.filter(a => a.sentimentLabel === 'bullish').length;
  const bearish = aggregate ? aggregate.bearish : articles.filter(a => a.sentimentLabel === 'bearish').length;
  const neutral = aggregate ? aggregate.neutral : articles.filter(a => a.sentimentLabel === 'neutral').length;

  const aggEl = document.getElementById('insight-aggregate-value');
  if (aggEl) {
    const lbl = consensusLabel(avg, '');
    aggEl.textContent = lbl.text + ' (' + (avg >= 0 ? '+' : '') + avg.toFixed(2) + ')';
    aggEl.style.color = lbl.cls.includes('bear') ? 'var(--accent-red)' :
                        lbl.cls.includes('bull') ? 'var(--accent-green)' : '#fff';
  }
  const bullEl = document.getElementById('insight-bullish-count');
  const bearEl = document.getElementById('insight-bearish-count');
  const neutEl = document.getElementById('insight-neutral-count');
  if (bullEl) bullEl.textContent = bullish;
  if (bearEl) bearEl.textContent = bearish;
  if (neutEl) neutEl.textContent = neutral;

  container.innerHTML = '';
  articles.forEach(a => {
    const card = document.createElement('div');
    card.className = 'insight-news-card ' + (a.sentimentLabel || 'neutral');

    const score = a.sentimentScore || 0;
    const label = a.sentimentLabel || 'neutral';
    const consLbl = consensusLabel(score, label);
    const sentCls = label === 'bullish' ? 'bullish' : label === 'bearish' ? 'bearish' : 'neutral';

    let timeAgo = '';
    if (a.publishedAt) {
      const dt = new Date(a.publishedAt);
      const diffMin = Math.floor((Date.now() - dt.getTime()) / 60000);
      if (diffMin < 60) timeAgo = diffMin + 'm ago';
      else if (diffMin < 1440) timeAgo = Math.floor(diffMin / 60) + 'h ago';
      else timeAgo = Math.floor(diffMin / 1440) + 'd ago';
    }

    card.innerHTML = `
      <a href="${a.url}" target="_blank" rel="noopener" class="insight-news-title">${a.title}</a>
      <div class="insight-news-meta">
        <span class="insight-news-source">${a.source}</span>
        <span>${timeAgo}</span>
      </div>
      <div class="insight-sentiment-row">
        <span class="insight-sentiment-badge ${sentCls}">Sentiment: ${score >= 0 ? '+' : ''}${score.toFixed(2)}</span>
        <span class="insight-consensus-badge ${consLbl.cls}">${consLbl.text}</span>
      </div>
    `;
    container.appendChild(card);
  });
}