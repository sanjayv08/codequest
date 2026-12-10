(function () {
  'use strict';
  UI.$('#yr').textContent = new Date().getFullYear();
  UI.$$('.theme-btn').forEach(b => b.textContent = UI.theme() === 'dark' ? '🌙' : '☀️');
  UI.showFlash();

  const u = Auth.current();
  if (u) {
    UI.$('#navCta').innerHTML = `<a href="dashboard.html" class="btn btn-primary">Go to dashboard →</a>`;
    UI.$('#heroCta').innerHTML = `<a href="dashboard.html" class="btn btn-primary btn-lg">Continue as ${UI.esc(u.name.split(' ')[0])} →</a>`;
    return;
  }

  UI.$('#demoBtn').addEventListener('click', async e => {
    e.target.disabled = true; e.target.textContent = 'Loading demo…';
    const res = await Auth.ensureDemo();
    if (res.ok) { UI.flash('Welcome! You are using the demo account.', 'success'); location.href = 'dashboard.html'; }
    else { UI.toast(res.error, 'error'); e.target.disabled = false; e.target.textContent = 'Try the demo account'; }
  });
})();
