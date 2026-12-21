/* landing.js - Landing page auth + mockup animation */

(function() {
    // ===== SUPABASE SETUP =====
    const SUPABASE_URL = "https://itkrdklkindthphqdipi.supabase.co";
    const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0a3Jka2xraW5kdGhwaHFkaXBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5Nzc4OTgsImV4cCI6MjEwNTU1Mzg5OH0.nIdeAWf4_IhpZcruhshrh9zY9FIjeAVew2OD9UUyt44";

    if (typeof supabase === 'undefined') {
        console.error('Supabase SDK failed to load.');
        document.getElementById('navAuthLoggedOut').classList.remove('hidden');
        document.getElementById('navAuthLoggedOut').classList.add('flex');
        document.getElementById('heroCtaLoggedOut').classList.remove('hidden');
        document.getElementById('heroCtaLoggedOut').classList.add('flex');
        return;
    }

    const { createClient } = supabase;
    const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
            detectSessionInUrl: true,
            persistSession: true,
            autoRefreshToken: true,
            flowType: 'pkce'
        }
    });

    // DOM elements
    const navLoggedOut   = document.getElementById('navAuthLoggedOut');
    const navLoggedIn    = document.getElementById('navAuthLoggedIn');
    const heroLoggedOut  = document.getElementById('heroCtaLoggedOut');
    const heroLoggedIn   = document.getElementById('heroCtaLoggedIn');
    const navUserName    = document.getElementById('navUserName');
    const navUserAvatar  = document.getElementById('navUserAvatar');
    const logoutBtn      = document.getElementById('navLogoutBtn');

    function showLoggedOutState() {
        navLoggedOut.classList.remove('hidden');
        navLoggedOut.classList.add('flex');
        navLoggedIn.classList.add('hidden');
        navLoggedIn.classList.remove('flex');
        heroLoggedOut.classList.remove('hidden');
        heroLoggedOut.classList.add('flex');
        heroLoggedIn.classList.add('hidden');
        heroLoggedIn.classList.remove('flex');
    }

    function showLoggedInState(user) {
        navLoggedOut.classList.add('hidden');
        navLoggedOut.classList.remove('flex');
        navLoggedIn.classList.remove('hidden');
        navLoggedIn.classList.add('flex');

        heroLoggedOut.classList.add('hidden');
        heroLoggedOut.classList.remove('flex');
        heroLoggedIn.classList.remove('hidden');
        heroLoggedIn.classList.add('flex');

        const meta = user.user_metadata || {};
        const email = user.email || '';

        let displayName = 'Trader';
        if (meta.name) {
            displayName = String(meta.name).split(' ')[0];
        } else if (meta.full_name) {
            displayName = String(meta.full_name).split(' ')[0];
        } else if (email) {
            displayName = email.split('@')[0];
        }
        navUserName.textContent = displayName;

        const avatarUrl = meta.avatar_url || meta.picture || '';
        if (avatarUrl) {
            navUserAvatar.innerHTML =
                '<img src="' + avatarUrl + '" alt="User avatar" class="w-full h-full object-cover" referrerpolicy="no-referrer">';
        }
    }

    // ===== INITIAL SESSION CHECK (wrapped in setTimeout) =====
    setTimeout(() => {
        supabaseClient.auth.getSession().then(({ data: { session } }) => {
            if (session && session.user) {
                showLoggedInState(session.user);
            } else {
                showLoggedOutState();
            }

            // Clean up the URL fragment/query after processing
            if (window.location.search.includes('code=') || window.location.hash.includes('access_token=')) {
                window.history.replaceState({}, document.title, window.location.pathname);
            }
        });
    }, 800);

    // ===== LIVE AUTH STATE CHANGES =====
    supabaseClient.auth.onAuthStateChange((event, session) => {
        if (session && session.user) {
            showLoggedInState(session.user);
        } else {
            showLoggedOutState();
        }
    });

    // ===== LOGOUT =====
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function () {
            await supabaseClient.auth.signOut();
            window.location.reload();
        });
    }

    /* ===== MOCKUP ANIMATION ===== */
    const mockup = document.getElementById('heroMockup');
    const mockChart = document.getElementById('mockCandleChart');
    const mockBuyBtn = document.getElementById('mockBuyBtn');
    const mockSellBtn = document.getElementById('mockSellBtn');

    if (mockup && mockChart) {

        const candles = [];
        let price = 50;
        const CANDLE_COUNT = 18;
        const step = 300 / CANDLE_COUNT;
        for (let i = 0; i < CANDLE_COUNT; i++) {
            const open = price;
            const drift = (Math.sin(i * 0.7) * 4) + (Math.random() * 3 - 1);
            const close = Math.max(8, Math.min(92, open + drift * 0.9));
            const high = Math.max(open, close) + Math.random() * 3;
            const low  = Math.min(open, close) - Math.random() * 3;
            candles.push({ open, close, high, low });
            price = close;
        }

        const svgNS = 'http://www.w3.org/2000/svg';
        candles.forEach((c, i) => {
            const x = i * step + step / 2;
            const up = c.close >= c.open;
            const color = up ? '#10b981' : '#f43f5e';
            const yHigh = 100 - c.high;
            const yLow  = 100 - c.low;
            const yOpen = 100 - c.open;
            const yClose = 100 - c.close;
            const bodyTop = Math.min(yOpen, yClose);
            const bodyH = Math.max(3, Math.abs(yClose - yOpen));

            const wick = document.createElementNS(svgNS, 'line');
            wick.setAttribute('x1', x); wick.setAttribute('x2', x);
            wick.setAttribute('y1', yHigh); wick.setAttribute('y2', yLow);
            wick.setAttribute('stroke', color);
            wick.setAttribute('stroke-width', '2');
            wick.setAttribute('class', 'candle');
            wick.style.transitionDelay = (i * 0.04) + 's';
            mockChart.appendChild(wick);

            const body = document.createElementNS(svgNS, 'rect');
            body.setAttribute('x', x - 6);
            body.setAttribute('y', bodyTop);
            body.setAttribute('width', '12');
            body.setAttribute('height', bodyH);
            body.setAttribute('fill', color);
            body.setAttribute('rx', '2');
            body.setAttribute('class', 'candle');
            body.style.transitionDelay = (i * 0.04) + 's';
            mockChart.appendChild(body);
        });

        function animateStat(el, duration = 1200) {
            const target = parseFloat(el.getAttribute('data-mock-stat'));
            const suffix = el.getAttribute('data-mock-suffix') || '';
            const isFloat = target % 1 !== 0;
            const start = performance.now();
            function frame(now) {
                const t = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - t, 3);
                const val = target * eased;
                el.textContent = (isFloat ? val.toFixed(2) : Math.round(val)) + suffix;
                if (t < 1) requestAnimationFrame(frame);
            }
            requestAnimationFrame(frame);
        }

        let played = false;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !played) {
                    played = true;
                    setTimeout(() => mockChart.classList.add('playing'), 200);
                    document.querySelectorAll('[data-mock-stat]').forEach(el => animateStat(el));
                    observer.disconnect();
                }
            });
        }, { threshold: 0.35 });
        observer.observe(mockup);

        function showMockToast(message, options = {}) {
            const existing = document.querySelector('.mock-toast');
            if (existing) existing.remove();

            const toast = document.createElement('div');
            toast.className = 'mock-toast';

            const iconClass = options.cta ? 'fa-arrow-right' : 'fa-circle-info';
            const iconWrapperClass = options.cta
                ? 'mock-toast-icon mock-toast-icon-cta'
                : 'mock-toast-icon';

            let ctaHtml = '';
            if (options.cta) {
                ctaHtml = `
                    <a href="${options.cta.href}"
                       class="ml-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold transition-colors whitespace-nowrap">
                        ${options.cta.label}
                        <i class="fa-solid fa-arrow-right text-[10px]"></i>
                    </a>
                `;
            }

            toast.innerHTML = `
                <div class="${iconWrapperClass}"><i class="fa-solid ${iconClass}"></i></div>
                <div class="flex-grow">${message}</div>
                ${ctaHtml}
            `;

            document.body.appendChild(toast);
            requestAnimationFrame(() => toast.classList.add('show'));

            const duration = options.cta ? 5000 : 3200;
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 300);
            }, duration);
        }

        function handleMockTradeClick() {
            const hasSession = navLoggedIn && !navLoggedIn.classList.contains('hidden');
            if (hasSession) {
                showMockToast('Open the terminal to place real trades.', {
                    cta: { href: 'index.html', label: 'Open Terminal' }
                });
            } else {
                showMockToast('Sign in to start trading.');
            }
        }

        if (mockBuyBtn)  mockBuyBtn.addEventListener('click', handleMockTradeClick);
        if (mockSellBtn) mockSellBtn.addEventListener('click', handleMockTradeClick);
    }
})();