(function () {
  const emailForm = document.getElementById('email-form');
  const emailInput = document.getElementById('email');
  const emailError = document.getElementById('email-error');
  const nextBtn = document.getElementById('next-btn');

  const passwordForm = document.getElementById('password-form');
  const userInfo = document.getElementById('user-info');
  const passwordInput = document.getElementById('password');
  const passwordError = document.getElementById('password-error');
  const signinBtn = document.getElementById('signin-btn');
  const backBtn = document.getElementById('back-btn');
  const togglePassword = document.getElementById('toggle-password');
  const rememberCheckbox = document.getElementById('remember');
  const globalError = document.getElementById('global-error');

  function validateEmailFormat(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email));
  }

  function showEmailError(msg) {
    emailError.textContent = msg;
  }

  function showPasswordError(msg) {
    passwordError.textContent = msg;
  }

  function showGlobalError(msg) {
    globalError.textContent = msg;
  }

  function showPasswordStep(email) {
    emailForm.hidden = true;
    passwordForm.hidden = false;
    userInfo.textContent = email;
    passwordInput.focus();
  }

  function showEmailStep() {
    passwordForm.hidden = true;
    emailForm.hidden = false;
    emailInput.focus();
  }

  const remembered = localStorage.getItem('rememberedEmail');
  if (remembered) {
    emailInput.value = remembered;
  }

  nextBtn.addEventListener('click', async () => {
    emailError.textContent = '';
    globalError.textContent = '';
    const email = emailInput.value.trim();
    if (!email) {
      return showEmailError('Enter an email');
    }
    if (!validateEmailFormat(email)) {
      return showEmailError('Enter a valid email address');
    }

    try {
      const res = await fetch('/api/check-account', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (!res.ok) {
        const body = await res.json().catch(()=>({}));
        return showEmailError(body.message || 'Account not found');
      }
      showPasswordStep(email);
    } catch (err) {
      showGlobalError('Network error. Try again.');
    }
  });

  backBtn.addEventListener('click', () => {
    showEmailStep();
  });

  signinBtn.addEventListener('click', async () => {
    passwordError.textContent = '';
    globalError.textContent = '';
    const email = userInfo.textContent;
    const password = passwordInput.value;
    const remember = rememberCheckbox.checked;

    if (!password) {
      return showPasswordError('Enter your password');
    }

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password, remember })
      });
      const body = await res.json().catch(()=>({}));
      if (!res.ok) {
        // show inline error, clear the password for security, and return focus to the password input
        showPasswordError(body.message || 'Login failed');
        passwordInput.value = '';        // optional: clear entered password
        passwordInput.focus();          // ensure focus is back on the password field
        return;
      }

      if (remember) {
        localStorage.setItem('rememberedEmail', email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }
      location.href = `/inbox?email=${encodeURIComponent(email)}`;
    } catch (err) {
      showGlobalError('Network error. Try again.');
    }
  });

  togglePassword.addEventListener('click', () => {
    const isHidden = passwordInput.type === 'password';
    // newType is 'text' when we are revealing the password
    const newType = isHidden ? 'text' : 'password';
    passwordInput.type = newType;

    // Update the button label to indicate the action (Hide when visible)
    togglePassword.textContent = isHidden ? 'Hide' : 'Show';

    // aria-pressed should be true when password is shown (i.e. isHidden was true)
    togglePassword.setAttribute('aria-pressed', String(isHidden));
  });

  emailInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      nextBtn.click();
    }
  });
  passwordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      signinBtn.click();
    }
  });
})();
