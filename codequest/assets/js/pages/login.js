(function () {
  'use strict';
  if (!UI.guestOnly()) return;
  UI.showFlash();
  UI.bindPasswordToggles();

  const form = UI.$('#loginForm');
  const alertBox = UI.$('#formAlert');
  const btn = UI.$('#submitBtn');
  const next = UI.safeNext(UI.param('next'));

  if (UI.param('next')) {
    alertBox.className = 'alert alert-error';
    alertBox.textContent = 'Please log in to continue.';
  }

  const showError = msg => { alertBox.textContent = msg; alertBox.className = 'alert alert-error'; };

  // Caps-lock warning
  UI.$('#password').addEventListener('keyup', e => {
    UI.$('#capsMsg').textContent = e.getModifierState && e.getModifierState('CapsLock') ? '⚠ Caps Lock is on' : '';
    UI.$('#capsMsg').className = 'field-msg error';
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const identifier = UI.$('#identifier').value;
    const password = UI.$('#password').value;
    UI.$('#identifier').classList.toggle('invalid', !identifier.trim());
    UI.$('#password').classList.toggle('invalid', !password);
    if (!identifier.trim() || !password) return showError('Please fill in both fields.');

    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Logging in…';
    const res = await Auth.login(identifier, password, UI.$('#remember').checked);
    if (res.ok) {
      UI.flash(`Welcome back, ${res.user.name.split(' ')[0]}! 👋`, 'success');
      location.href = next;
    } else {
      showError(res.error);
      UI.$('#password').value = '';
      UI.$('#password').focus();
      btn.disabled = false; btn.textContent = 'Log in';
    }
  });

  UI.$('#demoBtn').addEventListener('click', async e => {
    e.target.disabled = true; e.target.textContent = 'Loading demo…';
    const res = await Auth.ensureDemo();
    if (res.ok) { UI.flash('Welcome! You are using the demo account.', 'success'); location.href = next; }
    else { showError(res.error); e.target.disabled = false; e.target.textContent = '🎮 Continue with demo account'; }
  });
})();
