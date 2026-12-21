/* login.js - Login page auth + clock */

feather.replace();

// Clock updates
const timeDisplay = document.getElementById('live-time');
function updateTime() {
  const now = new Date();
  timeDisplay.innerText = `SERVER TIME (UTC): ${now.toUTCString().split(' ')[4]}`;
}
setInterval(updateTime, 1000);
updateTime();

window.addEventListener('load', function () {
    // ===== SUPABASE SETUP =====
    if (typeof supabase === 'undefined') {
        console.error('Supabase SDK failed to load.');
        return;
    }
    const SUPABASE_URL = "https://itkrdklkindthphqdipi.supabase.co";
    const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0a3Jka2xraW5kdGhwaHFkaXBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5Nzc4OTgsImV4cCI6MjEwNTU1Mzg5OH0.nIdeAWf4_IhpZcruhshrh9zY9FIjeAVew2OD9UUyt44";

    const { createClient } = supabase;
    const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY,{
      auth:{
        detectSesssionInUrl: true,
        persistSession: true,
        autoRefreshToken: true,
        flowType: 'pkce'
      }
    });

    // ===== REVERSE AUTH GUARD =====
    supabaseClient.auth.getSession().then(({ data: { session } }) => {
        if (session) {
            window.location.replace('landing.html');
        }
    });

    // ===== GOOGLE SIGN IN =====
    document.getElementById('googleSignInBtn').addEventListener('click', async function () {
        this.disabled = true;
        const { error } = await supabaseClient.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: 'https://nisargraval-16.github.io/TRADEXA/html/landing.html' }
        });
        if (error) {
            console.error('Google sign-in error:', error.message);
            this.disabled = false;
            alert('Sign-in failed: ' + error.message);
        }
    });
});

document.getElementById('loginForm').addEventListener('submit', function(e) {
  e.preventDefault();

  const email = document.getElementById('email').value;
  
  sessionStorage.setItem('tradexa_authenticated', 'true');
  sessionStorage.setItem('tradexa_user', email);

  window.location.href = 'landing.html';
});