
console.log('Script loaded!');
const authContainer = document.getElementById('auth-container');
const authTitle = document.getElementById('auth-title');
const authForm = document.getElementById('auth-form');
const authMessage = document.getElementById('auth-message');
const toggleAuthBtn = document.getElementById('toggle-auth');
const authSubmitBtn = document.getElementById('auth-submit-btn');

const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const logoutBtn = document.getElementById('logout-btn');
const authButtons = document.getElementById('auth-buttons');
const logoutContainer = document.getElementById('logout-container');
const welcomeMsg = document.getElementById('welcome-msg');

let isLoginMode = true;

// Helpers
function getUsers() {
  const users = localStorage.getItem('users');
  return users ? JSON.parse(users) : [];
}

function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

function setSession(user) {
  localStorage.setItem('session', JSON.stringify(user));
}

function getSession() {
  const session = localStorage.getItem('session');
  return session ? JSON.parse(session) : null;
}

function clearSession() {
  localStorage.removeItem('session');
}

// Register user
function registerUser(username, email, password) {
  const users = getUsers();
  const emailLower = email.toLowerCase();
  const userExists = users.some(u => u.email.toLowerCase() === emailLower);
  if (userExists) {
    return { success: false, message: 'Email already registered.' };
  }
  users.push({ username, email: emailLower, password });
  saveUsers(users);
  return { success: true, message: 'Registration successful! Please login.' };
}

// Login user
function loginUser(email, password) {
  const users = getUsers();
  const emailLower = email.toLowerCase();
  const user = users.find(u => u.email === emailLower && u.password === password);
  if (!user) {
    return { success: false, message: 'Invalid email or password.' };
  }
  setSession(user);
  return { success: true, message: 'Login successful.', user };
}

// Show login/register form
function showAuthForm() {
  authContainer.classList.remove('hidden');
  authMessage.textContent = '';
  authMessage.className = '';
  authForm.reset();
  if (isLoginMode) {
    authTitle.textContent = 'Login';
    authSubmitBtn.textContent = 'Login';
    toggleAuthBtn.textContent = "Don't have an account? Register";
  } else {
    authTitle.textContent = 'Register';
    authSubmitBtn.textContent = 'Register';
    toggleAuthBtn.textContent = "Already have an account? Login";
  }
}

// Hide auth forms
function hideAuthForm() {
  authContainer.classList.add('hidden');
}

// Show logged in UI
function showLoggedIn(user) {
  authButtons.classList.add('hidden');
  logoutContainer.classList.remove('hidden');
  welcomeMsg.textContent = `Welcome, ${user.username || user.email}`;
  hideAuthForm();
}

// Show logged out UI
function showLoggedOut() {
  authButtons.classList.remove('hidden');
  logoutContainer.classList.add('hidden');
  welcomeMsg.textContent = '';
}

// Initialize UI based on session
function init() {
  const sessionUser = getSession();
  if (sessionUser) {
    showLoggedIn(sessionUser);
  } else {
    showLoggedOut();
  }
}

// Event listeners

// Show login form when Login button clicked
loginBtn.addEventListener('click', () => {
  isLoginMode = true;
  showAuthForm();
});

// Show register form when Register button clicked
registerBtn.addEventListener('click', () => {
  isLoginMode = false;
  showAuthForm();
});

// Toggle between login and register forms
toggleAuthBtn.addEventListener('click', () => {
  isLoginMode = !isLoginMode;
  showAuthForm();
});

// Handle form submit for login or registration
authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  if (isLoginMode) {
    const result = loginUser(email, password);
    if (result.success) {
      authMessage.textContent = result.message;
      authMessage.className = 'success';
      showLoggedIn(result.user);
    } else {
      authMessage.textContent = result.message;
      authMessage.className = 'error';
    }
  } else {
    const result = registerUser(username, email, password);
    if (result.success) {
      authMessage.textContent = result.message;
      authMessage.className = 'success';
      isLoginMode = true;
      showAuthForm();
    } else {
      authMessage.textContent = result.message;
      authMessage.className = 'error';
    }
  }
});

// Initialize on page load
init();


