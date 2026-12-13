/* ==========================================================================
   CycleCare — Authentication Form Handling (Login & Registration)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  // Redirect to dashboard if already logged in (silent check, no 401 console error)
  const existingUser = await checkAuth(false);
  if (existingUser) {
    window.location.href = '/dashboard';
    return;
  }

  // Show registration success message on /login when redirected after signup
  const params = new URLSearchParams(window.location.search);
  const successBanner = document.getElementById('auth-success');
  if (params.get('registered') === '1' && successBanner) {
    successBanner.textContent = 'Registration successful! Please sign in with your email and password.';
    successBanner.classList.remove('hidden');
    const prefillEmail = params.get('email');
    const emailInput = document.getElementById('email');
    if (prefillEmail && emailInput) {
      emailInput.value = prefillEmail;
    }
  }

  // Password visibility toggles
  document.querySelectorAll('.password-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      btn.innerHTML = isHidden
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
    });
  });

  // Login Form
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorBox = document.getElementById('auth-error');
      const submitBtn = document.getElementById('login-submit');
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      errorBox.classList.add('hidden');
      if (successBanner) successBanner.classList.add('hidden');

      if (!email) {
        errorBox.textContent = 'Please enter your email address.';
        errorBox.classList.remove('hidden');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errorBox.textContent = 'Please enter a valid email address.';
        errorBox.classList.remove('hidden');
        return;
      }
      if (!password) {
        errorBox.textContent = 'Please enter your password.';
        errorBox.classList.remove('hidden');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing in...';

      try {
        await apiRequest('/auth/login', {
          method: 'POST',
          skipAuthRedirect: true,
          body: { email, password }
        });
        window.location.href = '/dashboard';
      } catch (err) {
        errorBox.textContent = err.message || 'Unable to sign in. Please check your details.';
        errorBox.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In';
      }
    });
  }

  // Register Form
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errorBox = document.getElementById('auth-error');
      const submitBtn = document.getElementById('register-submit');

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      const dateOfBirth = document.getElementById('dateOfBirth').value;
      const cycleLength = document.getElementById('cycleLength').value;
      const periodLength = document.getElementById('periodLength').value;
      const agreeTerms = document.getElementById('agreeTerms').checked;

      errorBox.classList.add('hidden');
      errorBox.innerHTML = '';
      if (successBanner) successBanner.classList.add('hidden');

      if (!name) {
        errorBox.textContent = 'Name is required.';
        errorBox.classList.remove('hidden');
        return;
      }
      if (name.length < 2) {
        errorBox.textContent = 'Name must be at least 2 characters.';
        errorBox.classList.remove('hidden');
        return;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errorBox.textContent = 'Please enter a valid email address.';
        errorBox.classList.remove('hidden');
        return;
      }
      if (!password || password.length < 6) {
        errorBox.textContent = 'Password must be at least 6 characters long.';
        errorBox.classList.remove('hidden');
        return;
      }
      if (password !== confirmPassword) {
        errorBox.textContent = 'Passwords do not match.';
        errorBox.classList.remove('hidden');
        return;
      }
      if (!agreeTerms) {
        errorBox.textContent = 'Please review and accept the privacy terms to continue.';
        errorBox.classList.remove('hidden');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating account...';

      try {
        await apiRequest('/auth/register', {
          method: 'POST',
          skipAuthRedirect: true,
          body: {
            name,
            email: email.toLowerCase(),
            password,
            confirmPassword,
            dateOfBirth: dateOfBirth || undefined,
            cycleLength: parseInt(cycleLength, 10) || 28,
            periodLength: parseInt(periodLength, 10) || 5
          }
        });
        if (successBanner) {
          successBanner.textContent = 'Registration successful! Redirecting to login...';
          successBanner.classList.remove('hidden');
        }
        window.location.href = `/login?registered=1&email=${encodeURIComponent(email.toLowerCase())}`;
      } catch (err) {
        const isExisting = err.status === 409 || (err.data && err.data.code === 'USER_EXISTS') || /already exists/i.test(err.message || '');
        if (isExisting) {
          errorBox.style.flexDirection = 'column';
          errorBox.style.alignItems = 'flex-start';
          errorBox.innerHTML = `
            <span>${escapeHtml(err.message || 'An account with this email already exists.')}</span>
            <a href="/login?email=${encodeURIComponent(email.toLowerCase())}" class="btn btn-secondary btn-sm mt-1">Go to Login</a>
          `;
        } else {
          errorBox.style.flexDirection = '';
          errorBox.style.alignItems = '';
          errorBox.textContent = err.message || 'Registration failed. Please try again.';
        }
        errorBox.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create My Account';
      }
    });
  }
});
