(function () {
  'use strict';
  let user = UI.requireAuth(); if (!user) return;
  UI.renderNav('profile');
  UI.showFlash();
  UI.bindPasswordToggles();

  const refresh = () => (user = Store.get(user.username));

  function renderHead() {
    const lv = Game.levelInfo(user.xp);
    UI.$('#head').innerHTML = `
      ${UI.avatar(user)}
      <div style="flex:1;min-width:220px">
        <h1 style="font-size:1.6rem">${UI.esc(user.name)}</h1>
        <div class="muted">@${UI.esc(user.username)} · Joined ${new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</div>
        ${user.bio ? `<p class="mt-1">${UI.esc(user.bio)}</p>` : ''}
        <div class="row mt-1"><span class="pill pill-xp">🎖️ Lv ${lv.level} · ${UI.esc(lv.title)}</span><span class="pill">💎 ${user.xp} XP</span><span class="pill">🔥 ${Game.currentStreak(user)} day streak</span><span class="pill">🏆 Rank #${Game.rankOf(user.username)}</span></div>
      </div>
      <div style="min-width:220px;flex:0 1 280px">
        <div class="row small" style="justify-content:space-between"><span>Level ${lv.level}</span><span class="muted">${lv.into}/${lv.needed} XP</span></div>
        <div class="progress mt-1"><span style="width:${lv.pct}%"></span></div>
      </div>`;
  }

  function renderOverview() {
    const solved = Object.values(user.solved);
    const totalTime = solved.reduce((s, x) => s + (x.seconds || 0), 0);
    const fastest = solved.length ? Math.min(...solved.map(s => s.best || s.seconds)) : null;
    const noHint = solved.filter(s => !s.hintsUsed).length;
    const cats = [...new Set(CHALLENGES.map(c => c.category))].map(cat => {
      const all = CHALLENGES.filter(c => c.category === cat);
      return { cat, done: all.filter(c => user.solved[c.id]).length, total: all.length };
    });
    UI.$('#tab-overview').innerHTML = `
      <div class="grid grid-4">
        <div class="card stat"><div class="ico">✅</div><div><div class="val">${solved.length}</div><div class="lbl">Solved</div></div></div>
        <div class="card stat"><div class="ico">⚡</div><div><div class="val">${fastest != null ? UI.fmtTime(fastest) : '—'}</div><div class="lbl">Fastest solve</div></div></div>
        <div class="card stat"><div class="ico">🧠</div><div><div class="val">${noHint}</div><div class="lbl">Solved without hints</div></div></div>
        <div class="card stat"><div class="ico">⏱️</div><div><div class="val">${Math.round(totalTime / 60)}m</div><div class="lbl">Total coding time</div></div></div>
      </div>
      <div class="grid grid-2 mt-2">
        <div class="card"><h3>Skills by category</h3>
          ${cats.map(c => `<div class="mt-2"><div class="row small" style="justify-content:space-between"><span>${UI.esc(c.cat)}</span><span class="muted">${c.done}/${c.total}</span></div>
            <div class="progress mt-1"><span style="width:${Math.round(c.done / c.total * 100)}%"></span></div></div>`).join('')}
        </div>
        <div class="card"><h3>Activity log</h3>
          <ul class="activity">${user.activity.slice(0, 10).map(a => `<li><span class="ai">${a.icon}</span><div>${UI.esc(a.text)}<time>${UI.timeAgo(a.at)}</time></div></li>`).join('')}</ul>
        </div>
      </div>`;
  }

  function renderBadges() {
    const n = Object.keys(user.badges).length;
    UI.$('#tab-badges').innerHTML = `
      <div class="card">
        <div class="card-head"><h3>Badge collection</h3><span class="pill pill-xp">${n} / ${Game.BADGES.length} unlocked</span></div>
        <div class="progress mb-3"><span style="width:${Math.round(n / Game.BADGES.length * 100)}%"></span></div>
        <div class="badge-grid">${Game.BADGES.map(b => {
          const at = user.badges[b.id];
          return `<div class="badge-item ${at ? 'unlocked' : 'locked'}" title="${UI.esc(b.desc)}"><span class="bi">${b.icon}</span><b>${UI.esc(b.name)}</b><small>${UI.esc(b.desc)}</small>${at ? `<small style="color:var(--success)">✓ ${new Date(at).toLocaleDateString()}</small>` : '<small>🔒 Locked</small>'}</div>`;
        }).join('')}</div>
      </div>`;
  }

  function renderHistory() {
    const rows = CHALLENGES.filter(c => user.solved[c.id]).map(c => Object.assign({ c }, user.solved[c.id])).sort((a, b) => b.at - a.at);
    UI.$('#tab-history').innerHTML = `<div class="card">${rows.length ? `
      <div class="table-wrap"><table class="table"><thead><tr><th>Challenge</th><th>Difficulty</th><th>XP</th><th>Best time</th><th>Hints</th><th>Attempts</th><th>Solved</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td><a href="challenge.html?id=${r.c.id}">${UI.esc(r.c.title)}</a></td><td>${UI.diffPill(r.c.difficulty)}</td><td>+${r.xp}</td><td>${UI.fmtTime(r.best || r.seconds)}</td><td>${r.hintsUsed || 0}</td><td>${r.attempts || 1}</td><td class="muted">${UI.timeAgo(r.at)}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="empty"><div class="big">🗺️</div><b>No solved challenges yet.</b><p class="mt-1"><a class="btn btn-primary btn-sm" href="challenges.html">Start your first quest</a></p></div>`}</div>`;
  }

  /* ---------- settings ---------- */
  let chosenColor = user.color;
  function fillSettings() {
    UI.$('#pName').value = user.name;
    UI.$('#pEmail').value = user.email;
    UI.$('#pBio').value = user.bio || '';
    UI.$('#bioCount').textContent = `(${(user.bio || '').length}/160)`;
    UI.$('#swatches').innerHTML = CQUtil.AVATAR_COLORS.map(c => `<button type="button" style="background:${c}" data-c="${c}" class="${c === chosenColor ? 'active' : ''}" aria-label="Colour ${c}"></button>`).join('');
    UI.$('#themeBtn').textContent = UI.theme() === 'dark' ? '🌙 Dark' : '☀️ Light';
  }
  UI.$('#pBio').addEventListener('input', e => UI.$('#bioCount').textContent = `(${e.target.value.length}/160)`);
  UI.$('#swatches').addEventListener('click', e => {
    const b = e.target.closest('button[data-c]'); if (!b) return;
    chosenColor = b.dataset.c;
    UI.$$('#swatches button').forEach(x => x.classList.toggle('active', x === b));
  });

  UI.$('#profileForm').addEventListener('submit', e => {
    e.preventDefault();
    const res = Auth.updateProfile(user.username, { name: UI.$('#pName').value, email: UI.$('#pEmail').value, bio: UI.$('#pBio').value, color: chosenColor });
    if (!res.ok) return UI.toast(res.error, 'error');
    refresh(); renderHead(); UI.renderNav('profile');
    UI.toast('Profile updated ✓', 'success');
  });

  UI.$('#newPw').addEventListener('input', e => {
    const s = Validate.strength(e.target.value);
    UI.$('#strengthBar').style.width = e.target.value ? s.pct + '%' : '0';
    UI.$('#strengthBar').style.background = s.color;
  });

  UI.$('#pwForm').addEventListener('submit', async e => {
    e.preventDefault();
    const cur = UI.$('#curPw').value, np = UI.$('#newPw').value, np2 = UI.$('#newPw2').value;
    if (!cur || !np) return UI.toast('Please fill in all password fields.', 'error');
    if (np !== np2) return UI.toast('New passwords do not match.', 'error');
    const res = await Auth.changePassword(user.username, cur, np);
    if (!res.ok) return UI.toast(res.error, 'error');
    e.target.reset(); UI.$('#strengthBar').style.width = '0';
    refresh(); renderOverview();
    UI.toast('Password updated ✓', 'success');
  });

  UI.$('#themeBtn').addEventListener('click', () => { UI.toggleTheme(); fillSettings(); });
  UI.$('#logoutBtn2').addEventListener('click', UI.logout);

  UI.$('#exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(Game.exportProgress(refresh()), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `codequest-${user.username}-progress.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  UI.$('#resetBtn').addEventListener('click', async () => {
    const ok = await UI.confirm('Reset all progress?', 'This clears your XP, solved challenges, badges, drafts and streak. This cannot be undone.', 'Yes, reset', true);
    if (!ok) return;
    Game.resetProgress(user.username);
    refresh(); renderAll(); UI.renderNav('profile');
    UI.toast('Progress reset. A fresh start! 🌱', 'success');
  });

  UI.$('#deleteBtn').addEventListener('click', async () => {
    const pw = await UI.modal({
      title: 'Delete account?',
      html: `<p class="muted mb-2">This permanently deletes <b>@${UI.esc(user.username)}</b> and all progress. Enter your password to confirm.</p>
        <input class="input" type="password" id="delPw" placeholder="Your password" autocomplete="current-password">`,
      actions: [{ label: 'Cancel', value: null, cls: 'btn-ghost' }, { label: 'Delete forever', value: bd => bd.querySelector('#delPw').value, cls: 'btn-danger' }]
    });
    if (pw == null) return;
    const res = await Auth.deleteAccount(user.username, pw);
    if (!res.ok) return UI.toast(res.error, 'error');
    UI.flash('Your account has been deleted. Goodbye! 👋', 'success');
    location.href = 'index.html';
  });

  /* ---------- tabs ---------- */
  function showTab(name) {
    UI.$$('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    ['overview', 'badges', 'history', 'settings'].forEach(t => UI.$('#tab-' + t).classList.toggle('hidden', t !== name));
  }
  UI.$$('.tabs button').forEach(b => b.addEventListener('click', () => { showTab(b.dataset.tab); history.replaceState(null, '', '#' + b.dataset.tab); }));
  window.addEventListener('hashchange', () => showTab((location.hash.slice(1) || 'overview')));

  function renderAll() { renderHead(); renderOverview(); renderBadges(); renderHistory(); fillSettings(); }
  renderAll();
  const h = location.hash.slice(1);
  showTab(['overview', 'badges', 'history', 'settings'].includes(h) ? h : 'overview');
})();
