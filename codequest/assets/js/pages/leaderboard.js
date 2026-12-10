(function () {
  'use strict';
  const user = UI.requireAuth(); if (!user) return;
  UI.renderNav('leaderboard');

  let sortKey = 'xp', q = '';
  const isMe = r => !r.demo && r.username.toLowerCase() === user.username.toLowerCase();

  function sorted() {
    return Game.leaderboard().sort((a, b) => (b[sortKey] - a[sortKey]) || (b.xp - a.xp) || a.name.localeCompare(b.name));
  }

  function render() {
    const list = sorted();
    const top = list.slice(0, 3);
    const order = [top[1], top[0], top[2]];
    const medals = ['🥈', '🥇', '🥉'], cls = ['p2', 'p1', 'p3'];
    const label = { xp: 'XP', solved: 'solved', streak: 'day streak' };
    UI.$('#podium').innerHTML = order.map((r, i) => r ? `
      <div class="card ${cls[i]}">
        <div class="medal">${medals[i]}</div>
        ${UI.avatar(r)}
        <b>${UI.esc(r.name)}</b> ${isMe(r) ? '<span class="pill pill-xp pill-demo">you</span>' : ''}
        <div class="muted small">@${UI.esc(r.username)}</div>
        <div class="mt-1" style="font-weight:800;font-size:1.2rem">${r[sortKey].toLocaleString()} <span class="muted small">${label[sortKey]}</span></div>
      </div>` : '<div></div>').join('');

    const filtered = list.map((r, i) => Object.assign({ rank: i + 1 }, r))
      .filter(r => !q || (r.name + ' ' + r.username).toLowerCase().includes(q));
    UI.$('#rows').innerHTML = filtered.length ? filtered.map(r => `
      <tr class="${isMe(r) ? 'me' : ''}">
        <td><b>${r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : '#' + r.rank}</b></td>
        <td><div class="user-cell">${UI.avatar(r)}<div><b>${UI.esc(r.name)}</b> ${isMe(r) ? '<span class="pill pill-xp pill-demo">you</span>' : ''}${r.demo ? '<span class="pill pill-demo">demo</span>' : ''}<div class="muted small">@${UI.esc(r.username)}</div></div></div></td>
        <td>Lv ${Game.levelInfo(r.xp).level}</td>
        <td><b>${r.xp.toLocaleString()}</b></td>
        <td>${r.solved}</td>
        <td>🔥 ${r.streak}</td>
        <td>🏅 ${r.badges}</td>
      </tr>`).join('') : `<tr><td colspan="7" class="center muted">No players found.</td></tr>`;
  }

  UI.$$('#sortBy button').forEach(b => b.addEventListener('click', () => {
    sortKey = b.dataset.v;
    UI.$$('#sortBy button').forEach(x => x.classList.toggle('active', x === b));
    render();
  }));
  UI.$('#search').addEventListener('input', e => { q = e.target.value.toLowerCase().trim(); render(); });
  render();
})();
