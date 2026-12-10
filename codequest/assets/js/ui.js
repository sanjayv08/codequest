/* =========================================================
   CodeQuest — shared UI helpers
   Navbar, route guards, toasts, modals, confetti, theme.
   ========================================================= */
(function (global) {
  'use strict';

  const UI = {};

  UI.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  UI.$ = (sel, root) => (root || document).querySelector(sel);
  UI.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  UI.param = name => new URLSearchParams(location.search).get(name);
  UI.initials = name => (name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  UI.avatar = (u, cls) => `<div class="avatar ${cls || ''}" style="background:${UI.esc(u.color || '#7c5cff')}">${UI.esc(UI.initials(u.name))}</div>`;
  UI.fmtTime = s => { s = Math.max(0, Math.floor(s)); const m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; };
  UI.timeAgo = ts => {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return 'just now';
    const m = Math.floor(s / 60); if (m < 60) return m + ' min ago';
    const h = Math.floor(m / 60); if (h < 24) return h + ' hr ago';
    const d = Math.floor(h / 24); if (d < 30) return d + ' day' + (d > 1 ? 's' : '') + ' ago';
    return new Date(ts).toLocaleDateString();
  };
  UI.diffPill = d => `<span class="pill pill-${d}">${d[0].toUpperCase() + d.slice(1)}</span>`;

  /* ---------- theme ---------- */
  UI.theme = () => document.documentElement.getAttribute('data-theme') || 'dark';
  UI.setTheme = t => { document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem('cq_theme', t); } catch (e) { } };
  UI.toggleTheme = () => { UI.setTheme(UI.theme() === 'dark' ? 'light' : 'dark'); UI.$$('.theme-btn').forEach(b => b.textContent = UI.theme() === 'dark' ? '🌙' : '☀️'); };

  /* ---------- flash messages (survive a redirect) ---------- */
  UI.flash = (msg, type) => sessionStorage.setItem('cq_flash', JSON.stringify({ msg, type }));
  UI.showFlash = () => {
    try { const f = JSON.parse(sessionStorage.getItem('cq_flash')); if (f) { sessionStorage.removeItem('cq_flash'); setTimeout(() => UI.toast(f.msg, f.type), 250); } } catch (e) { }
  };

  /* ---------- toasts ---------- */
  UI.toast = (msg, type, ms) => {
    let wrap = document.getElementById('toasts');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toasts'; wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = 'toast toast-' + (type || 'info');
    t.textContent = msg;
    wrap.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, ms || 3500);
  };

  /* ---------- modal ---------- */
  UI.modal = ({ title, html, actions, dismissable = true }) => new Promise(resolve => {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${title ? `<h2>${title}</h2>` : ''}<div class="modal-body">${html || ''}</div>
      <div class="actions">${(actions || [{ label: 'OK', value: true, cls: 'btn-primary' }]).map((a, i) => `<button class="btn ${a.cls || ''}" data-i="${i}">${a.label}</button>`).join('')}</div></div>`;
    const close = v => { bd.remove(); document.removeEventListener('keydown', onKey); resolve(v); };
    const onKey = e => { if (e.key === 'Escape' && dismissable) close(null); };
    bd.addEventListener('click', e => {
      if (e.target === bd && dismissable) return close(null);
      const b = e.target.closest('button[data-i]');
      if (b) { const a = (actions || [{ value: true }])[+b.dataset.i]; close(typeof a.value === 'function' ? a.value(bd) : a.value); }
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(bd);
    const first = bd.querySelector('input, .btn-primary, .btn-danger'); if (first) first.focus();
  });
  UI.confirm = (title, msg, okLabel, danger) => UI.modal({
    title, html: `<p class="muted">${msg}</p>`,
    actions: [{ label: 'Cancel', value: false, cls: 'btn-ghost' }, { label: okLabel || 'Confirm', value: true, cls: danger ? 'btn-danger' : 'btn-primary' }]
  });

  /* ---------- confetti ---------- */
  UI.confetti = () => {
    const c = document.createElement('canvas'); c.id = 'confetti'; document.body.appendChild(c);
    const ctx = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
    const colors = ['#7c5cff', '#22d3ee', '#22c55e', '#f59e0b', '#ef4444', '#ec4899'];
    const parts = Array.from({ length: 160 }, () => ({
      x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -14 - 4,
      s: Math.random() * 7 + 4, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: colors[Math.floor(Math.random() * colors.length)]
    }));
    let frame = 0;
    (function tick() {
      ctx.clearRect(0, 0, c.width, c.height);
      parts.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
      if (++frame < 160) requestAnimationFrame(tick); else c.remove();
    })();
  };

  /* ---------- password field helpers ---------- */
  UI.bindPasswordToggles = root => UI.$$('.pw-toggle', root).forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  /* ---------- route guards ---------- */
  UI.safeNext = n => (n && /^[a-z-]+\.html(\?[\w=&%.-]*)?$/i.test(n)) ? n : 'dashboard.html';
  UI.requireAuth = () => {
    const u = Auth.current();
    if (!u) {
      const here = location.pathname.split('/').pop() + location.search;
      location.replace('login.html?next=' + encodeURIComponent(here));
      return null;
    }
    return u;
  };
  UI.guestOnly = () => { if (Auth.current()) { location.replace('dashboard.html'); return false; } return true; };

  UI.logout = async () => {
    const ok = await UI.confirm('Log out?', 'You can log back in any time — your progress is saved.', 'Log out');
    if (!ok) return;
    Auth.logout();
    UI.flash('You have been logged out. See you soon! 👋', 'success');
    location.href = 'login.html';
  };

  /* ---------- navbar ---------- */
  UI.renderNav = active => {
    const u = Auth.current(); if (!u) return;
    const lv = Game.levelInfo(u.xp);
    const streak = Game.currentStreak(u);
    const header = document.getElementById('app-nav');
    const links = [['dashboard', 'Dashboard'], ['challenges', 'Challenges'], ['leaderboard', 'Leaderboard'], ['profile', 'Profile']];
    header.className = 'navbar';
    header.innerHTML = `<div class="container">
      <a class="logo" href="dashboard.html"><span class="logo-mark">&lt;/&gt;</span><span>Code<span class="grad-text">Quest</span></span></a>
      <nav class="nav-links">${links.map(([k, l]) => `<a href="${k}.html" class="${active === k ? 'active' : ''}">${l}</a>`).join('')}</nav>
      <div class="nav-right">
        <span class="nav-stat hide-sm" title="Current streak">🔥 ${streak}</span>
        <span class="nav-stat hide-sm" title="Total XP">💎 ${u.xp} XP</span>
        <span class="nav-stat" title="${UI.esc(lv.title)}">Lv ${lv.level}</span>
        <button class="icon-btn theme-btn" title="Toggle theme" aria-label="Toggle theme">${UI.theme() === 'dark' ? '🌙' : '☀️'}</button>
        <div class="dropdown" id="userMenu">
          <button class="avatar-btn" aria-label="Account menu">${UI.avatar(u)}</button>
          <div class="dropdown-menu">
            <div class="dm-head"><b>${UI.esc(u.name)}</b><div class="muted small">@${UI.esc(u.username)} · ${UI.esc(lv.title)}</div></div>
            <a href="profile.html">👤 My profile</a>
            <a href="profile.html#badges">🏅 Badges</a>
            <a href="profile.html#settings">⚙️ Settings</a>
            <button class="danger" id="logoutBtn">🚪 Log out</button>
          </div>
        </div>
        <button class="icon-btn hamburger" aria-label="Menu">☰</button>
      </div></div>`;
    UI.$('.theme-btn', header).onclick = UI.toggleTheme;
    const dd = UI.$('#userMenu', header);
    UI.$('.avatar-btn', dd).onclick = e => { e.stopPropagation(); dd.classList.toggle('open'); };
    document.addEventListener('click', () => dd.classList.remove('open'));
    UI.$('#logoutBtn', header).onclick = UI.logout;
    UI.$('.hamburger', header).onclick = () => header.classList.toggle('open');
  };

  // Keep tabs in sync: if the user logs out in another tab, leave protected pages
  window.addEventListener('storage', e => {
    if (e.key === 'cq_session_v1' && document.body.dataset.protected === 'true' && !Auth.current()) location.replace('login.html');
  });

  global.UI = UI;
})(window);
