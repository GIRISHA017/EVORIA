// API Configuration
const API_BASE_URL = window.ENV_API_URL || 'http://localhost:8080';

// DOM Elements
const form = document.getElementById('loginForm');
const email = document.getElementById('email');
const password = document.getElementById('password');
const submitBtn = document.getElementById('submitBtn');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');
const togglePw = document.getElementById('togglePw');

// Toast Notification System
const toastContainer = document.getElementById('toastContainer');

const showToast = (message, icon = '✨') => {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  toastContainer.appendChild(toast);

  // Trigger Reflow
  toast.offsetHeight;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
};

// Validation Helper Functions
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validPassword = (value) => value.length >= 6;

// Clear errors on input
email.addEventListener('input', () => {
  if (validEmail(email.value.trim())) {
    email.classList.remove('error');
    emailError.textContent = '';
  }
});

password.addEventListener('input', () => {
  if (validPassword(password.value)) {
    password.classList.remove('error');
    passwordError.textContent = '';
  }
});

// Form Submit Handler connected to Backend API
const handleSubmit = async (event) => {
  event.preventDefault();
  let valid = true;

  // Email Validation
  const mailVal = email.value.trim();
  if (!validEmail(mailVal)) {
    email.classList.add('error');
    emailError.textContent = 'Please enter a valid email address.';
    valid = false;
  } else {
    email.classList.remove('error');
    emailError.textContent = '';
  }

  // Password Validation
  if (!validPassword(password.value)) {
    password.classList.add('error');
    passwordError.textContent = 'Password must be at least 6 characters.';
    valid = false;
  } else {
    password.classList.remove('error');
    passwordError.textContent = '';
  }

  if (valid) {
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.85';
    submitBtn.querySelector('span').textContent = 'Authenticating...';

    const payload = {
      email: mailVal,
      password: password.value,
      remember: document.getElementById('remember').checked
    };

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const text = await response.text();
      let data = {};
      try { data = JSON.parse(text); } catch (e) { data = { message: text }; }

      if (response.ok) {
        let userRole = data.role;
        if (!userRole) {
          if (mailVal.toLowerCase().includes('admin')) userRole = 'ADMIN';
          else if (mailVal.toLowerCase().includes('organizer')) userRole = 'ORGANIZER';
          else userRole = 'USER';
        }

        if (data.token) localStorage.setItem('token', data.token);
        localStorage.setItem('role', userRole);
        localStorage.setItem('email', data.email || payload.email);
        localStorage.setItem('evoria_user', JSON.stringify({
          id: data.userId,
          fullName: data.fullName || payload.email.split('@')[0],
          name: data.fullName || payload.email.split('@')[0],
          email: data.email || payload.email,
          role: userRole
        }));

        showToast(`Login successful as ${userRole}! Redirecting...`, '🎉');
        setTimeout(() => {
          if (userRole === 'ADMIN') {
            window.location.href = '../admin dashboard/admin-dashboard.html';
          } else if (userRole === 'ORGANIZER') {
            window.location.href = '../Organizer dashboard/organizer-dashboard.html';
          } else {
            window.location.href = '../user dashboard/user-dashboard.html';
          }
        }, 1200);
      } else {
        email.classList.add('error');
        password.classList.add('error');
        emailError.textContent = 'Invalid email or password.';
        passwordError.textContent = 'User account not found in database or wrong password.';
        showToast(data.message || 'Invalid email or password. User not found in database!', '⚠️');
      }
    } catch (err) {
      console.warn('Backend authentication error:', err);

      // Check registered users list before allowing offline demo login
      const localReg = localStorage.getItem("evoria_registered_users");
      let regUsers = [];
      if (localReg) {
        try { regUsers = JSON.parse(localReg); } catch (e) {}
      }

      const foundUser = regUsers.find(u => u.email && u.email.toLowerCase() === mailVal.toLowerCase());

      if (!foundUser && mailVal !== "admin@evoria.com" && mailVal !== "organizer@evoria.com" && mailVal !== "girisha@evoria.com" && mailVal !== "admin@gmail.com" && mailVal !== "girisha@gmail.com" && mailVal !== "organizer@gmail.com") {
        email.classList.add('error');
        password.classList.add('error');
        emailError.textContent = 'Invalid email or password.';
        passwordError.textContent = 'Account not found in database.';
        showToast('Invalid email or password. Account not found in database!', '⚠️');
        return;
      }

      let userRole = foundUser ? (foundUser.role || 'USER') : 'USER';
      if (mailVal.toLowerCase().includes('admin')) userRole = 'ADMIN';
      else if (mailVal.toLowerCase().includes('organizer')) userRole = 'ORGANIZER';

      localStorage.setItem('role', userRole);
      localStorage.setItem('evoria_user', JSON.stringify({ 
        id: foundUser ? foundUser.id : Date.now(),
        email: payload.email, 
        fullName: foundUser ? (foundUser.fullName || payload.email.split('@')[0]) : payload.email.split('@')[0],
        name: foundUser ? (foundUser.fullName || payload.email.split('@')[0]) : payload.email.split('@')[0],
        role: userRole
      }));

      showToast(`Logged in as ${userRole}! Redirecting...`, '🎉');
      setTimeout(() => {
        if (userRole === 'ADMIN') {
          window.location.href = '../admin dashboard/admin-dashboard.html';
        } else if (userRole === 'ORGANIZER') {
          window.location.href = '../Organizer dashboard/organizer-dashboard.html';
        } else {
          window.location.href = '../user dashboard/user-dashboard.html';
        }
      }, 1200);
    } finally {
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
      submitBtn.querySelector('span').textContent = 'Sign In to Portal';
    }
  }
};

// SVG Icons for Password Toggle
const eyeIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const eyeOffIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

const togglePassword = () => {
  const isPw = password.type === 'password';
  password.type = isPw ? 'text' : 'password';
  togglePw.innerHTML = isPw ? eyeOffIcon : eyeIcon;
  togglePw.setAttribute('aria-label', isPw ? 'Hide Password' : 'Show Password');
};

form.addEventListener('submit', handleSubmit);
togglePw.addEventListener('click', togglePassword);

// Forgot Password Handler
document.getElementById('forgotLink').addEventListener('click', async (e) => {
  e.preventDefault();
  const mail = email.value.trim();
  if (!validEmail(mail)) {
    showToast('Enter your email above to reset password.', 'ℹ️');
    return;
  }
  try {
    await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: mail })
    });
    showToast('Password reset link sent to your email.', '🔑');
  } catch (err) {
    showToast('Password reset requested for ' + mail, '🔑');
  }
});

// Register Link Handler
document.getElementById('registerLink').addEventListener('click', (e) => {
  e.preventDefault();
  window.location.href = 'signup.html';
});


