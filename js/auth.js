/* =============================================
   ROYAL HOTEL — AUTH SCRIPT (login + register)
   ============================================= */

'use strict';

// ─── SIMULATED USER STORE ─────────────────────
// In a real system this would be server-side.
// We use localStorage to simulate persistence.
const USERS_KEY = 'rh_users';
const SESSION_KEY = 'rh_session';

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); } catch { return []; }
}
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
function getSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch { return null; }
}
function saveSession(user) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

// ─── DOM READY ────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Redirect if already logged in
  if (getSession()) {
window.location.href =
"customer-dashboard.html";   return;
  }

  initTabs();
  initLoginForm();
  initRegisterForm();
  initPasswordToggles();
  initSocialBtns();
});

// ─── TABS ─────────────────────────────────────
function initTabs() {
  const loginTab    = document.getElementById('tabLogin');
  const registerTab = document.getElementById('tabRegister');
  const loginPanel  = document.getElementById('loginPanel');
  const regPanel    = document.getElementById('registerPanel');

  const switchTo = (tab) => {
    const isLogin = tab === 'login';
    loginTab?.classList.toggle('active', isLogin);
    registerTab?.classList.toggle('active', !isLogin);
    loginPanel?.classList.toggle('hidden', !isLogin);
    regPanel?.classList.toggle('hidden',  isLogin);
  };

  loginTab?.addEventListener('click',    () => switchTo('login'));
  registerTab?.addEventListener('click', () => switchTo('register'));

  // URL param ?tab=register
  if (new URLSearchParams(location.search).get('tab') === 'register') {
    switchTo('register');
  }
}

// ─── LOGIN FORM ───────────────────────────────
function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email    = form.querySelector('#loginEmail').value.trim().toLowerCase();
    const password = form.querySelector('#loginPassword').value;
    const remember = form.querySelector('#rememberMe')?.checked;

    clearErrors(form);
    let valid = true;

    if (!validateEmail(email)) {
      setError('loginEmailError', 'Enter a valid email address.');
      valid = false;
    }
    if (!password) {
      setError('loginPasswordError', 'Password is required.');
      valid = false;
    }

    if (!valid) return;

    const users = getUsers();
    const user  = users.find(u => u.email === email);

    if (!user || user.password !== hashSimple(password)) {
      setError('loginEmailError', 'Incorrect email or password.');
      return;
    }

    saveSession({ name: user.name, email: user.email, phone: user.phone });
    if (remember) localStorage.setItem('rh_remember', email);

    showToast(
  'Welcome back, ' + user.name.split(' ')[0] + '!',
  'success'
);

setTimeout(() => {
  window.location.href = 'customer-dashboard.html';
}, 1000);

  });

  // Pre-fill remembered email
  const remembered = localStorage.getItem('rh_remember');
  if (remembered) {
    const emailField = form.querySelector('#loginEmail');
    if (emailField) emailField.value = remembered;
    const rememberChk = form.querySelector('#rememberMe');
    if (rememberChk) rememberChk.checked = true;
  }
}

// ─── REGISTER FORM ────────────────────────────
function initRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  const passwordInput = form.querySelector('#regPassword');
  passwordInput?.addEventListener('input', () => updatePasswordStrength(passwordInput.value));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors(form);

    const name     = form.querySelector('#regName').value.trim();
    const email    = form.querySelector('#regEmail').value.trim().toLowerCase();
    const phone    = form.querySelector('#regPhone').value.trim();
    const password = form.querySelector('#regPassword').value;
    const confirm  = form.querySelector('#regConfirm').value;
    const terms    = form.querySelector('#agreeTerms')?.checked;

    let valid = true;

    if (!name || name.length < 3) {
      setError('regNameError', 'Full name must be at least 3 characters.'); valid = false;
    }
    if (!validateEmail(email)) {
      setError('regEmailError', 'Enter a valid email address.'); valid = false;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError('regPhoneError', 'Enter a valid 10-digit Indian mobile number.'); valid = false;
    }
    if (password.length < 8) {
      setError('regPasswordError', 'Password must be at least 8 characters.'); valid = false;
    }
    if (password !== confirm) {
      setError('regConfirmError', 'Passwords do not match.'); valid = false;
    }
    if (!terms) {
      setError('termsError', 'You must accept the terms & conditions.'); valid = false;
    }
    if (!valid) return;

    const users = getUsers();
    if (users.some(u => u.email === email)) {
      setError('regEmailError', 'An account with this email already exists.');
      return;
    }

    const newUser = { name, email, phone, password: hashSimple(password), joined: new Date().toISOString() };
    users.push(newUser);
    saveUsers(users);
    saveSession({ name, email, phone });

    showToast('Account created! Welcome to Royal Hotel 🎉', 'success');
    setTimeout(() => { window.location.href = 'customer-dashboard.html'; }, 1200);
  });
}

// ─── PASSWORD STRENGTH ────────────────────────
function updatePasswordStrength(password) {
  const fill  = document.getElementById('strengthFill');
  const label = document.getElementById('strengthLabel');
  if (!fill || !label) return;

  let score = 0;
  if (password.length >= 8)            score++;
  if (/[A-Z]/.test(password))          score++;
  if (/[0-9]/.test(password))          score++;
  if (/[^A-Za-z0-9]/.test(password))   score++;

  const levels = [
    { w: '0%',   c: 'transparent', t: '' },
    { w: '25%',  c: '#e25757',     t: 'Weak' },
    { w: '50%',  c: '#f0a500',     t: 'Fair' },
    { w: '75%',  c: '#4caf7d',     t: 'Good' },
    { w: '100%', c: '#c9a227',     t: 'Strong ✓' },
  ];
  const lvl = levels[score] || levels[0];
  fill.style.width      = password ? lvl.w : '0%';
  fill.style.background = lvl.c;
  label.textContent     = password ? lvl.t : '';
  label.style.color     = lvl.c;
}

// ─── PASSWORD TOGGLES ─────────────────────────
function initPasswordToggles() {
  document.querySelectorAll('.toggle-password').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (!input) return;
      const isText = input.type === 'text';
      input.type = isText ? 'password' : 'text';
      btn.textContent = isText ? '👁' : '🙈';
    });
  });
}


// ─── HELPERS ──────────────────────────────────
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function hashSimple(str) {
  // NOTE: This is NOT cryptographically secure.
  // In production, use bcrypt on the server side.
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return 'h' + Math.abs(hash).toString(36);
}

function setError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

function clearErrors(form) {
  form.querySelectorAll('[id$="Error"]').forEach(el => el.textContent = '');
}

function showToast(msg, type = 'success') {
  let toast = document.getElementById('authToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'authToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = (type === 'success' ? '✓ ' : '✕ ') + msg;
  toast.className   = `toast ${type}`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}
function handleCredentialResponse(response) {

    const user = parseJwt(response.credential);

    const sessionUser = {
        name: user.name,
        email: user.email,
        picture: user.picture
    };

    sessionStorage.setItem(
        "rh_session",
        JSON.stringify(sessionUser)
    );

    showToast("Welcome " + user.name, "success");

   window.location.href = "customer-dashboard.html";
}

function parseJwt(token) {

    const base64Url = token.split('.')[1];

    const base64 = base64Url
        .replace(/-/g, '+')
        .replace(/_/g, '/');

    return JSON.parse(
        decodeURIComponent(
            atob(base64)
                .split('')
                .map(c =>
                    '%' +
                    ('00' + c.charCodeAt(0).toString(16))
                        .slice(-2)
                )
                .join('')
        )
    );
}

