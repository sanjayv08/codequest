(function () {
  'use strict';
  const user = UI.requireAuth(); if (!user) return;
  UI.renderNav('challenges');
  UI.showFlash();

  const state = { q: '', diff: 'all', cat: 'all', status: 'all' };
  try { Object.assign(state, JSON.parse(sessionStorage.getItem('cq_filters')) || {}); } catch (e) { }

  const solvedN = Object.keys(user.solved).length;
  UI.$('#subtitle').textContent = `${solvedN} of ${CHALLENGES.length} solved · ${CHALLENGES.reduce((s, c) => s + (user.solved[c.id] ? 0 : c.xp), 0)} XP still up for grabs`;

  const cats = [...new Set(CHALLENGES.map(c => c.category))].sort();
  UI.$('#catFilter').innerHTML += cats.map(c => `<option>${UI.esc(c)}</option>`).join('');

  const dailyId = Game.dailyId();

  function render() {
    sessionStorage.setItem('cq_filters', JSON.stringify(state));
    const q = state.q.toLowerCase();
    const list = CHALLENGES.filter(c =>
      (state.diff === 'all' || c.difficulty === state.diff) &&
      (state.cat === 'all' || c.category === state.cat) &&
      (state.status === 'all' || (state.status === 'solved') === !!user.solved[c.id]) &&
      (!q || (c.title + ' ' + c.summary + ' ' + c.category).toLowerCase().includes(q))
    );
    UI.$('#grid').innerHTML = list.length ? list.map(c => {
      const s = user.solved[c.id];
      return `<a class="card ch-card ${s ? 'solved' : ''}" href="challenge.html?id=${c.id}">
        <div class="row">${UI.diffPill(c.difficulty)}<span class="pill">${UI.esc(c.category)}</span>${c.id === dailyId ? '<span class="pill" title="Daily challenge">📅 Daily</span>' : ''}<span class="spacer"></span>${s ? '<span class="pill pill-solved">✓ Solved</span>' : ''}</div>
        <h4>${UI.esc(c.title)}</h4>
        <p>${UI.esc(c.summary)}</p>
        <div class="row small muted"><span class="pill pill-xp">💎 ${s ? s.xp + ' XP earned' : c.xp + ' XP'}</span><span class="spacer"></span><span>${s ? '⏱ ' + UI.fmtTime(s.best || s.seconds) : c.tests.length + ' tests'}</span></div>
      </a>`;
    }).join('') : `<div class="card empty" style="grid-column:1/-1"><div class="big">🔍</div><b>No challenges match your filters.</b><p class="mt-1"><button class="btn btn-sm" id="clearF">Clear filters</button></p></div>`;
    const clr = UI.$('#clearF');
    if (clr) clr.onclick = () => { Object.assign(state, { q: '', diff: 'all', cat: 'all', status: 'all' }); syncControls(); render(); };
  }

  function syncControls() {
    UI.$('#search').value = state.q;
    UI.$('#catFilter').value = state.cat;
    UI.$('#statusFilter').value = state.status;
    UI.$$('#diffFilter button').forEach(b => b.classList.toggle('active', b.dataset.v === state.diff));
  }

  UI.$('#search').addEventListener('input', e => { state.q = e.target.value; render(); });
  UI.$('#catFilter').addEventListener('change', e => { state.cat = e.target.value; render(); });
  UI.$('#statusFilter').addEventListener('change', e => { state.status = e.target.value; render(); });
  UI.$$('#diffFilter button').forEach(b => b.addEventListener('click', () => { state.diff = b.dataset.v; syncControls(); render(); }));
  UI.$('#randomBtn').addEventListener('click', () => {
    const todo = CHALLENGES.filter(c => !user.solved[c.id]);
    if (!todo.length) return UI.toast('You have solved every challenge! 🏆', 'success');
    location.href = 'challenge.html?id=' + todo[Math.floor(Math.random() * todo.length)].id;
  });

  syncControls();
  render();
})();
