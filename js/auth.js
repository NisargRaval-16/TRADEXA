/* auth.js - Supabase client + auth guard */

if (typeof supabase === 'undefined') {
    console.error('Supabase SDK failed to load.');
    window.location.replace('landing.html');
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

// Initial session check — with a small delay to let the SDK hydrate
setTimeout(() => {
  supabaseClient.auth.getSession().then(({ data: { session } }) => {
    if (!session || !session.user) {
        window.location.replace('landing.html');
    }
  });
}, 300);

// Live session listener — ONLY redirect on explicit SIGNED_OUT
supabaseClient.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_OUT') {
    window.location.replace('landing.html');
  }
});
/* ========================================= */