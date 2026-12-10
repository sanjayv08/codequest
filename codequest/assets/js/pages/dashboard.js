(function () {
  'use strict';
  const user = UI.requireAuth(); if (!user) return;
  UI.renderNav('dashboard');
  UI.showFlash();

  const lv = Game.levelInfo(user.xp);
  const solvedIds = Object.keys(user.solved);
  const total = CHALLENGES.length;
  const streak = Game.currentStreak(user);
  const rank = Game.rankOf(user.username);
  const daily = CHALLENGES.find(c => c.id === Game.dailyId());
  const dailyDone = daily && user.solved[daily.id];
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // Recommend: unsolved, easiest first, keeping list order
  const order = { easy: 0, medium: 1, hard: 2 };
  const next = CHALLENGES.filter(c => !user.solved[c.id]).sort((a, b) => order[a.difficulty] - order[b.difficulty]).slice(0, 4);

  const diffStats = ['easy', 'medium', 'hard'].map(d => {
    const all = CHALLENGES.filter(c => c.difficulty === d);
    const done = all.filter(c => user.solved[c.id]).length;
    return { d, done, total: all.length, pct: all.length ? Math.round(done / all.length * 100) : 0 };
  });

  const earned = Game.BADGES.filter(b => user.badges[b.id]);

  UI.$('#root').innerHTML = `
    <div class="page-head">
      <div><p class="muted">${greet},</p><h1>${UI.esc(user.name.split(' ')[0])} 👋</h1></div>
      <a href="challenges.html" class="btn btn-primary">Browse challenges →</a>
    </div>

    <section class="card level-card">
      <div class="ring" style="--p:${lv.pct}"><div><div><b>${lv.level}</b><span>Level</span></div></div></div>
      <div style="flex:1;min-width:220px">
        <span class="pill pill-xp">🎖️ ${UI.esc(lv.title)}</span>
        <h2 class="mt-1">${lv.xp.toLocaleString()} XP</h2>
        <p class="muted small mb-1">${(lv.next - lv.xp).toLocaleString()} XP to reach level ${lv.level + 1}</p>
        <div class="progress"><span style="width:${lv.pct}%"></span></div>
        <div class="row small muted mt-1" style="justify-content:space-between"><span>Lv ${lv.level} · ${lv.floor} XP</span><span>Lv ${lv.level + 1} · ${lv.next} XP</span></div>
      </div>
    </section>

    <section class="grid grid-4 mt-2">
      <div class="card stat"><div class="ico">✅</div><div><div class="val">${solvedIds.length}<span class="muted small"> / ${total}</span></div><div class="lbl">Challenges solved</div></div></div>
      <div class="card stat"><div class="ico">🔥</div><div><div class="val">${streak}</div><div class="lbl">Day streak · best ${user.streak.best || 0}</div></div></div>
      <div class="card stat"><div class="ico">🏆</div><div><div class="val">#${rank}</div><div class="lbl">Leaderboard rank</div></div></div>
      <div class="card stat"><div class="ico">🏅</div><div><div class="val">${earned.length}<span class="muted small"> / ${Game.BADGES.length}</span></div><div class="lbl">Badges earned</div></div></div>
    </section>

    <div class="dash-grid">
      <div class="grid">
        ${daily ? `
        <section class="card daily">
          <div class="card-head"><h3>📅 Daily Challenge</h3><span class="pill">${dailyDone ? '✅ Completed' : '+25 bonus XP'}</span></div>
          <h2 style="font-size:1.3rem">${UI.esc(daily.title)}</h2>
          <p class="muted mt-1 mb-2">${UI.esc(daily.summary)}</p>
          <div class="row">${UI.diffPill(daily.difficulty)}<span class="pill pill-xp">💎 ${daily.xp} XP</span><span class="pill">${UI.esc(daily.category)}</span><span class="spacer"></span>
            <a class="btn ${dailyDone ? '' : 'btn-primary'}" href="challenge.html?id=${daily.id}">${dailyDone ? 'Review solution' : 'Accept challenge ⚔️'}</a></div>
        </section>` : ''}

        <section class="card">
          <div class="card-head"><h3>🎯 Recommended for you</h3><a href="challenges.html" class="small">View all</a></div>
          ${next.length ? next.map(c => `
            <a class="ch-list-item" href="challenge.html?id=${c.id}">
              ${UI.diffPill(c.difficulty)}<span class="t">${UI.esc(c.title)}</span><span class="muted small hide-sm">${UI.esc(c.category)}</span><span class="pill pill-xp">+${c.xp} XP</span>
            </a>`).join('') : `<div class="empty"><div class="big">🏆</div><b>You solved everything!</b><p>Legendary. Try improving your best times.</p></div>`}
        </section>

        <section class="card">
          <h3>📊 Progress by difficulty</h3>
          ${diffStats.map(s => `
            <div class="mt-2">
              <div class="row small" style="justify-content:space-between"><span>${UI.diffPill(s.d)}</span><span class="muted">${s.done} / ${s.total}</span></div>
              <div class="progress mt-1"><span style="width:${s.pct}%;background:var(--${s.d})"></span></div>
            </div>`).join('')}
        </section>
      </div>

      <div class="grid" style="align-content:start">
        <section class="card">
          <div class="card-head"><h3>🏅 Recent badges</h3><a href="profile.html#badges" class="small">All badges</a></div>
          ${earned.length ? `<div class="badge-mini">${earned.slice(-8).map(b => `<span title="${UI.esc(b.name)} — ${UI.esc(b.desc)}">${b.icon}</span>`).join('')}</div>`
            : `<p class="muted small">No badges yet. Solve your first challenge to earn <b>🩸 First Blood</b>!</p>`}
        </section>
        <section class="card">
          <h3>🕒 Recent activity</h3>
          <ul class="activity">${user.activity.slice(0, 7).map(a => `<li><span class="ai">${a.icon}</span><div>${UI.esc(a.text)}<time>${UI.timeAgo(a.at)}</time></div></li>`).join('')}</ul>
        </section>
        <section class="card">
          <h3>💡 How to earn XP</h3>
          <ul class="activity small">
            <li><span class="ai">💎</span><div>Easy 50 · Medium 100 · Hard 200 XP</div></li>
            <li><span class="ai">⚡</span><div>Solve within 2 minutes for +20%</div></li>
            <li><span class="ai">🎯</span><div>Pass on your first submit for +10%</div></li>
            <li><span class="ai">💡</span><div>Each hint costs 15% (max 50%)</div></li>
          </ul>
        </section>
      </div>
    </div>`;
})();
