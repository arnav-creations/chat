// ================= SETUP =================
const SUPABASE_URL = 'https://gdxgrwbodjoxnehbfcgx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ylYu3h9rHlCLt-gmz9cgdQ_LvSoL1JP';

// 1. FIXED: Renamed to novaDb to prevent the "Identifier already declared" error
let novaDb;
try {
    novaDb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} catch (e) {
    console.error("Supabase failed to initialize:", e);
}

// ================= STATE & DOM ELEMENTS =================
let currentUser = null;
let activeChatRecipientId = null;
let realtimeChannel = null;

// Screen Containers
const authContainer = document.getElementById('auth-container');
const homeContainer = document.getElementById('home-container');
const chatContainer = document.getElementById('chat-container');

// Auth Elements
const emailInput = document.getElementById('email-input');
const passwordInput = document.getElementById('password-input');
const usernameInput = document.getElementById('username-input');
const signInBtn = document.getElementById('signin-btn');
const signUpBtn = document.getElementById('signup-btn');
const authError = document.getElementById('auth-error');

// UI Elements
const currentUsername = document.getElementById('current-username');
const currentUserAvatar = document.getElementById('current-user-avatar');
const chatListCascade = document.getElementById('chat-list-cascade');
const messageFeed = document.getElementById('message-feed');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const thockSound = document.getElementById('thock-sound');

// ================= NAVIGATION =================
function showScreen(screenName) {
    // Hide everything
    [authContainer, homeContainer, chatContainer].forEach(c => {
        if(c) {
            c.classList.remove('active-screen');
            c.classList.add('hidden-screen');
        }
    });

    // Show selected
    const target = document.getElementById(`${screenName}-container`);
    if(target) {
        target.classList.remove('hidden-screen');
        target.classList.add('active-screen');
    }
}

// ================= AUTH LOGIC =================

async function handleSignUp() {
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const username = usernameInput.value.trim();

    if (!email || !password || !username) {
        authError.textContent = "All fields are required.";
        return;
    }

    authError.textContent = "Creating account...";
    const { data, error } = await novaDb.auth.signUp({
        email,
        password,
        options: { data: { full_name: username, avatar_url: `https://api.dicebear.com/9.x/glass/svg?seed=${username}` } }
    });

    if (error) authError.textContent = error.message;
    else authError.textContent = "Check your email or try signing in!";
}

async function handleSignIn() {
    const { error } = await novaDb.auth.signInWithPassword({
        email: emailInput.value.trim(),
        password: passwordInput.value.trim()
    });
    if (error) authError.textContent = error.message;
}

// ================= INITIALIZATION =================

// Safety: If the DB connection fails, at least show the Auth screen so it's not blank
if (!novaDb) {
    showScreen('auth');
    authError.textContent = "Configuration Error: Check API Keys.";
} else {
    // Listen for Login/Logout
    novaDb.auth.onAuthStateChange((event, session) => {
        if (session) {
            currentUser = session.user;
            showScreen('home');
            // update UI logic here...
        } else {
            showScreen('auth');
        }
    });
}

// Attach listeners
if(signInBtn) signInBtn.onclick = handleSignIn;
if(signUpBtn) signUpBtn.onclick = handleSignUp;