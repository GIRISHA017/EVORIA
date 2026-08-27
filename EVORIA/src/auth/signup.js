// API Configuration
const API_BASE_URL = window.ENV_API_URL || 'http://localhost:8080';

// Elements
const form = document.getElementById('signupForm');
const fullName = document.getElementById('fullName');
const email = document.getElementById('email');
const phone = document.getElementById('phone');
const role = document.getElementById('role');
const password = document.getElementById('password');
const confirmPassword = document.getElementById('confirmPassword');
const terms = document.getElementById('terms');
const submitBtn = document.getElementById('submitBtn');

// Error Elements
const fullNameError = document.getElementById('fullNameError');
const emailError = document.getElementById('emailError');
const phoneError = document.getElementById('phoneError');
const roleError = document.getElementById('roleError');
const passwordError = document.getElementById('passwordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');
const termsError = document.getElementById('termsError');

// Password Requirement Badges
const reqMinLen = document.getElementById('reqMinLen');
const reqUpper = document.getElementById('reqUpper');
const reqLower = document.getElementById('reqLower');
const reqNumSpecial = document.getElementById('reqNumSpecial');

// Password Toggle Buttons
const togglePw = document.getElementById('togglePw');
const toggleConfirmPw = document.getElementById('toggleConfirmPw');

// Toast Notification System
const toastContainer = document.getElementById('toastContainer');

const showToast = (message, icon = '✨') => {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  toastContainer.appendChild(toast);

  // Trigger reflow
  toast.offsetHeight;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
};

// Validation Helper Functions
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const validPhone = (value) => /^[0-9]{10}$/.test(value.replace(/[\s\-\(\)]/g, ''));
const hasMinLen = (value) => value.length >= 8;
const hasUpper = (value) => /[A-Z]/.test(value);
const hasLower = (value) => /[a-z]/.test(value);
const hasNumAndSpecial = (value) => /\d/.test(value) && /[@$!%*?&#^()_\-+=\[\]{}|;:,.?/~`]/.test(value);

const validPassword = (value) => 
  hasMinLen(value) && hasUpper(value) && hasLower(value) && hasNumAndSpecial(value);

// Real-time Password Strength Indicator
password.addEventListener('input', () => {
  const val = password.value;

  reqMinLen.classList.toggle('valid', hasMinLen(val));
  reqUpper.classList.toggle('valid', hasUpper(val));
  reqLower.classList.toggle('valid', hasLower(val));
  reqNumSpecial.classList.toggle('valid', hasNumAndSpecial(val));

  if (validPassword(val)) {
    password.classList.remove('error');
    passwordError.textContent = '';
  }

  if (confirmPassword.value && confirmPassword.value === val) {
    confirmPassword.classList.remove('error');
    confirmPasswordError.textContent = '';
  }
});

confirmPassword.addEventListener('input', () => {
  if (confirmPassword.value === password.value) {
    confirmPassword.classList.remove('error');
    confirmPasswordError.textContent = '';
  }
});

// Live Input Error Clear
fullName.addEventListener('input', () => {
  const nameVal = fullName.value.trim();
  if (nameVal.length >= 3 && nameVal.length <= 50) {
    fullName.classList.remove('error');
    fullNameError.textContent = '';
  }
});

email.addEventListener('input', () => {
  if (validEmail(email.value.trim())) {
    email.classList.remove('error');
    emailError.textContent = '';
  }
});

phone.addEventListener('input', () => {
  if (validPhone(phone.value.trim())) {
    phone.classList.remove('error');
    phoneError.textContent = '';
  }
});

role.addEventListener('change', () => {
  if (role.value === 'USER' || role.value === 'ORGANIZER') {
    role.classList.remove('error');
    roleError.textContent = '';
  }
});

terms.addEventListener('change', () => {
  if (terms.checked) {
    termsError.textContent = '';
  }
});

// Form Submit Handler connected to Backend API
const handleSubmit = async (event) => {
  event.preventDefault();
  let valid = true;

  // 1. Full Name Validation (3-50 chars)
  const nameVal = fullName.value.trim();
  if (nameVal.length < 3 || nameVal.length > 50) {
    fullName.classList.add('error');
    fullNameError.textContent = 'Full Name must be between 3 and 50 characters.';
    valid = false;
  } else {
    fullName.classList.remove('error');
    fullNameError.textContent = '';
  }

  // 2. Email Validation
  const emailVal = email.value.trim();
  if (!validEmail(emailVal)) {
    email.classList.add('error');
    emailError.textContent = 'Please enter a valid email address.';
    valid = false;
  } else {
    email.classList.remove('error');
    emailError.textContent = '';
  }

  // 3. Phone Number Validation (10 digits)
  const phoneVal = phone.value.trim();
  if (!validPhone(phoneVal)) {
    phone.classList.add('error');
    phoneError.textContent = 'Please enter a valid 10-digit mobile number.';
    valid = false;
  } else {
    phone.classList.remove('error');
    phoneError.textContent = '';
  }

  // 4. Role Selection Validation
  if (!role.value || (role.value !== 'USER' && role.value !== 'ORGANIZER')) {
    role.classList.add('error');
    roleError.textContent = 'Please select a valid role (User or Organizer).';
    valid = false;
  } else {
    role.classList.remove('error');
    roleError.textContent = '';
  }

  // 5. Password Complexity Validation
  const pwVal = password.value;
  if (!validPassword(pwVal)) {
    password.classList.add('error');
    passwordError.textContent = 'Password must be 8+ chars with uppercase, lowercase, number & special char.';
    valid = false;
  } else {
    password.classList.remove('error');
    passwordError.textContent = '';
  }

  // 6. Confirm Password Validation
  if (confirmPassword.value !== pwVal || !confirmPassword.value) {
    confirmPassword.classList.add('error');
    confirmPasswordError.textContent = 'Confirm password must match password.';
    valid = false;
  } else {
    confirmPassword.classList.remove('error');
    confirmPasswordError.textContent = '';
  }

  // 7. Terms & Conditions Checkbox
  if (!terms.checked) {
    termsError.textContent = 'You must accept the Terms & Conditions.';
    valid = false;
  } else {
    termsError.textContent = '';
  }

  if (valid) {
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.85';
    submitBtn.querySelector('span').textContent = 'Creating Account...';

    const payload = {
      fullName: nameVal,
      email: emailVal,
      phone: phoneVal,
      role: role.value,
      password: pwVal
    };

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok) {
        // Save to local registered users list for instant cross-dashboard sync
        const raw = localStorage.getItem("evoria_registered_users");
        let regUsers = raw ? JSON.parse(raw) : [];
        regUsers.unshift({
          id: data.id || Date.now(),
          fullName: nameVal,
          email: emailVal,
          phone: phoneVal,
          role: role.value
        });
        localStorage.setItem("evoria_registered_users", JSON.stringify(regUsers));

        showToast(`Account created for ${nameVal}! Redirecting to login...`, '🎉');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 1500);
      } else {
        showToast(data.message || 'Registration failed.', '⚠️');
      }
    } catch (err) {
      console.warn('Backend API connection unavailable, saving user locally:', err);

      const raw = localStorage.getItem("evoria_registered_users");
      let regUsers = raw ? JSON.parse(raw) : [];
      regUsers.unshift({
        id: Date.now(),
        fullName: nameVal,
        email: emailVal,
        phone: phoneVal,
        role: role.value
      });
      localStorage.setItem("evoria_registered_users", JSON.stringify(regUsers));

      showToast(`Account created for ${nameVal}! Redirecting to login...`, '🎉');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1500);
    } finally {
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
      submitBtn.querySelector('span').textContent = 'Register Account';
    }
  }
};

// SVG Password Eye Icons
const eyeIcon = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const eyeOffIcon = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

// Toggle Password Visibility
togglePw.addEventListener('click', () => {
  const isPw = password.type === 'password';
  password.type = isPw ? 'text' : 'password';
  togglePw.innerHTML = isPw ? eyeOffIcon : eyeIcon;
  togglePw.setAttribute('aria-label', isPw ? 'Hide Password' : 'Show Password');
});

// Toggle Confirm Password Visibility
toggleConfirmPw.addEventListener('click', () => {
  const isPw = confirmPassword.type === 'password';
  confirmPassword.type = isPw ? 'text' : 'password';
  toggleConfirmPw.innerHTML = isPw ? eyeOffIcon : eyeIcon;
  toggleConfirmPw.setAttribute('aria-label', isPw ? 'Hide Confirm Password' : 'Show Confirm Password');
});

form.addEventListener('submit', handleSubmit);