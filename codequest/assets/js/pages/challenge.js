(function () {
  'use strict';
  let user = UI.requireAuth(); if (!user) return;
  UI.renderNav('challenges');

  const id = UI.param('id');
  const idx = CHALLENGES.findIndex(c => c.id === id);
  if (idx < 0) { UI.flash('Challenge not found.', 'error'); location.replace('challenges.html'); return; }
  const ch = CHALLENGES[idx];
  document.title = ch.title + ' — CodeQuest';

  const refreshUser = () => (user = Store.get(user.username));
  const isSolved = () => !!refreshUser().solved[ch.id];
  const hintsUsed = () => refreshUser().hints[ch.id] || 0;

  /* ---------- prev / next ---------- */
  const prev = CHALLENGES[idx - 1], next = CHALLENGES[idx + 1];
  const prevBtn = UI.$('#prevBtn'), nextBtn = UI.$('#nextBtn');
  if (prev) prevBtn.href = 'challenge.html?id=' + prev.id; else prevBtn.style.visibility = 'hidden';
  if (next) nextBtn.href = 'challenge.html?id=' + next.id; else nextBtn.style.visibility = 'hidden';

  /* ---------- description ---------- */
  function renderDescription() {
    const s = refreshUser().solved[ch.id];
    const visible = ch.tests.filter(t => !t.hidden).length;
    UI.$('#descTab').innerHTML = `
      <div class="row mb-1">${UI.diffPill(ch.difficulty)}<span class="pill">${UI.esc(ch.category)}</span><span class="pill pill-xp">💎 ${ch.xp} XP</span>
        ${ch.id === Game.dailyId() ? '<span class="pill">📅 Daily +25</span>' : ''}</div>
      <h1>${idx + 1}. ${UI.esc(ch.title)}</h1>
      ${s ? `<div class="alert alert-success">✅ Solved ${UI.timeAgo(s.at)} · earned ${s.xp} XP · best time ${UI.fmtTime(s.best || s.seconds)}</div>` : ''}
      <div class="desc">${ch.description}</div>
      <h3 class="mt-2 mb-1" style="font-size:1rem">Examples</h3>
      ${ch.examples.map(e => `<div class="example"><b>Input:</b>  ${UI.esc(e.input)}\n<b>Output:</b> ${UI.esc(e.output)}</div>`).join('')}
      <p class="muted small mt-2">🧪 ${visible} sample test${visible > 1 ? 's' : ''} + ${ch.tests.length - visible} hidden test${ch.tests.length - visible !== 1 ? 's' : ''} · ⏱ 3 s time limit</p>
      ${!s ? `<div class="card mt-2" style="padding:14px 16px"><b class="small">Rewards</b>
        <p class="muted small mt-1">Base ${ch.xp} XP · ⚡ +20% if solved within 2:00 · 🎯 +10% on first submission${ch.id === Game.dailyId() ? ' · 📅 +25 daily bonus' : ''}</p></div>` : ''}`;
  }

  /* ---------- hints ---------- */
  function renderHints() {
    const used = hintsUsed();
    const solved = isSolved();
    UI.$('#hintCount').textContent = `(${Math.min(used, ch.hints.length)}/${ch.hints.length})`;
    UI.$('#hintsTab').innerHTML = `
      <p class="muted small mb-2">${solved ? 'You solved this one — hints are free now.' : `Each hint reduces the XP for this challenge by 15% (max 50%). Current reward: <b>${Game.potentialXp(ch, used)} XP</b>.`}</p>
      ${ch.hints.map((h, i) => i < used || solved
        ? `<div class="hint"><b class="small">Hint ${i + 1}</b><p class="mt-1">${UI.esc(h)}</p></div>`
        : `<div class="hint locked"><span>🔒 Hint ${i + 1}</span>${i === used ? `<button class="btn btn-sm" id="revealBtn">Reveal (−15% XP)</button>` : '<span class="small">Unlock previous hint first</span>'}</div>`
      ).join('')}`;
    const rb = UI.$('#revealBtn');
    if (rb) rb.onclick = async () => {
      const ok = await UI.confirm('Reveal hint?', `This lowers your reward for “${UI.esc(ch.title)}” from <b>${Game.potentialXp(ch, used)}</b> to <b>${Game.potentialXp(ch, used + 1)}</b> XP.`, 'Reveal hint');
      if (!ok) return;
      Game.useHint(user.username, ch.id);
      renderHints();
    };
  }

  UI.$$('.panel-tabs button').forEach(b => b.addEventListener('click', () => {
    UI.$$('.panel-tabs button').forEach(x => x.classList.toggle('active', x === b));
    UI.$('#descTab').classList.toggle('hidden', b.dataset.tab !== 'desc');
    UI.$('#hintsTab').classList.toggle('hidden', b.dataset.tab !== 'hints');
  }));

  /* ---------- editor ---------- */
  const ta = UI.$('#code'), gutter = UI.$('#gutter');
  ta.value = user.drafts[ch.id] != null ? user.drafts[ch.id] : ch.starter;
  const updateGutter = () => {
    const n = ta.value.split('\n').length;
    gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
    gutter.scrollTop = ta.scrollTop;
  };
  let saveTimer;
  ta.addEventListener('input', () => {
    updateGutter();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => Game.saveDraft(user.username, ch.id, ta.value), 400);
  });
  ta.addEventListener('scroll', () => { gutter.scrollTop = ta.scrollTop; });

  const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
  ta.addEventListener('keydown', e => {
    const { selectionStart: s, selectionEnd: en, value: v } = ta;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); e.shiftKey ? submit() : run(); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        const lineStart = v.lastIndexOf('\n', s - 1) + 1;
        if (v.substr(lineStart, 2) === '  ') { ta.setRangeText('', lineStart, lineStart + 2, 'end'); ta.selectionStart = ta.selectionEnd = Math.max(lineStart, s - 2); }
      } else ta.setRangeText('  ', s, en, 'end');
      ta.dispatchEvent(new Event('input'));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const lineStart = v.lastIndexOf('\n', s - 1) + 1;
      const indent = (v.slice(lineStart, s).match(/^\s*/) || [''])[0];
      const before = v[s - 1], after = v[s];
      if ((before === '{' && after === '}') || (before === '[' && after === ']') || (before === '(' && after === ')')) {
        ta.setRangeText('\n' + indent + '  ' + '\n' + indent, s, en, 'start');
        ta.selectionStart = ta.selectionEnd = s + 1 + indent.length + 2;
      } else {
        const extra = /[{[(]\s*$/.test(v.slice(lineStart, s)) ? '  ' : '';
        ta.setRangeText('\n' + indent + extra, s, en, 'end');
      }
      ta.dispatchEvent(new Event('input'));
    } else if (PAIRS[e.key] && s === en && !e.ctrlKey && !e.metaKey) {
      // auto-close brackets/quotes (skip if next char is a word char)
      if (/\w/.test(v[s] || '')) return;
      if ((e.key === '"' || e.key === "'" || e.key === '`') && v[s] === e.key) { e.preventDefault(); ta.selectionStart = ta.selectionEnd = s + 1; return; }
      e.preventDefault();
      ta.setRangeText(e.key + PAIRS[e.key], s, en, 'start');
      ta.selectionStart = ta.selectionEnd = s + 1;
      ta.dispatchEvent(new Event('input'));
    } else if ([')', ']', '}'].includes(e.key) && v[s] === e.key && s === en) {
      e.preventDefault(); ta.selectionStart = ta.selectionEnd = s + 1;
    } else if (e.key === 'Backspace' && s === en && PAIRS[v[s - 1]] === v[s] && v[s]) {
      e.preventDefault(); ta.setRangeText('', s - 1, s + 1, 'end'); ta.dispatchEvent(new Event('input'));
    }
  });
  updateGutter();

  UI.$('#resetBtn').addEventListener('click', async () => {
    if (!(await UI.confirm('Reset code?', 'Your current code will be replaced with the starter template.', 'Reset', true))) return;
    ta.value = ch.starter; ta.dispatchEvent(new Event('input')); ta.focus();
  });

  /* ---------- timer ---------- */
  const TKEY = 'cq_timer_' + user.username + '_' + ch.id;
  let start = +sessionStorage.getItem(TKEY) || Date.now();
  sessionStorage.setItem(TKEY, start);
  const elapsed = () => Math.floor((Date.now() - start) / 1000);
  let timerInt = null;
  function tickTimer() { UI.$('#timer').textContent = '⏱ ' + UI.fmtTime(elapsed()); }
  function setStatus() {
    const solved = isSolved();
    UI.$('#statusPill').className = 'pill ' + (solved ? 'pill-solved' : '');
    UI.$('#statusPill').textContent = solved ? '✓ Solved' : 'In progress';
    if (solved) { clearInterval(timerInt); const s = user.solved[ch.id]; UI.$('#timer').textContent = '🏁 ' + UI.fmtTime(s.best || s.seconds); }
    else if (!timerInt) { tickTimer(); timerInt = setInterval(tickTimer, 1000); }
  }

  /* ---------- running ---------- */
  const out = UI.$('#output');
  const runBtn = UI.$('#runBtn'), submitBtn = UI.$('#submitBtn');
  const show = v => v === '__undefined__' ? 'undefined' : JSON.stringify(v);
  const argList = input => input.map(a => JSON.stringify(a)).join(', ');

  function renderResults(res, tests, isSubmit) {
    let html = '';
    if (res.logs && res.logs.length) html += `<div class="logs"><b class="small">console output</b>\n${res.logs.map(UI.esc).join('\n')}</div>`;
    if (res.error) {
      out.innerHTML = `<div class="summary fail">❌ ${res.timedOut ? 'Time limit exceeded' : 'Error'}</div>${html}<div class="test-row fail"><div>${UI.esc(res.error)}</div></div>`;
      return false;
    }
    const passed = res.results.filter(r => r.pass).length;
    const all = passed === res.results.length;
    html = `<div class="summary ${all ? 'pass' : 'fail'}">${all ? '✅' : '❌'} ${passed} / ${res.results.length} tests passed${isSubmit ? '' : ' (sample tests)'}</div>` + html;
    let hiddenN = 0;
    res.results.forEach((r, i) => {
      const t = tests[i];
      if (t.hidden) {
        hiddenN++;
        html += `<div class="test-row ${r.pass ? 'pass' : 'fail'}"><div class="th ${r.pass ? 'pass-t' : 'fail-t'}">${r.pass ? '✓' : '✗'} Hidden test ${hiddenN}</div>${r.pass ? '' : `<div class="muted">${r.error ? UI.esc(r.error) : 'Wrong answer on a hidden case — think about edge cases (empty input, negatives, large values).'}</div>`}</div>`;
      } else {
        html += `<div class="test-row ${r.pass ? 'pass' : 'fail'}"><div class="th ${r.pass ? 'pass-t' : 'fail-t'}">${r.pass ? '✓' : '✗'} Test ${i + 1 - hiddenN}</div>
          <div><span class="muted">Input:    </span>${UI.esc(ch.fn + '(' + argList(t.input) + ')')}</div>
          <div><span class="muted">Expected: </span>${UI.esc(JSON.stringify(t.expected))}</div>
          <div><span class="muted">Got:      </span>${r.error ? UI.esc(r.error) : UI.esc(show(r.output))}</div></div>`;
      }
    });
    out.innerHTML = html;
    return all;
  }

  function busy(on, which) {
    runBtn.disabled = submitBtn.disabled = on;
    runBtn.innerHTML = on && which === 'run' ? '<span class="spinner" style="border-top-color:var(--text)"></span> Running…' : '▶ Run tests';
    submitBtn.innerHTML = on && which === 'submit' ? '<span class="spinner"></span> Judging…' : '🚀 Submit';
  }

  async function run() {
    if (runBtn.disabled) return;
    busy(true, 'run');
    Game.saveDraft(user.username, ch.id, ta.value);
    const tests = ch.tests.filter(t => !t.hidden);
    const res = await Runner.run(ta.value, ch.fn, tests);
    renderResults(res, tests, false);
    busy(false);
  }

  async function submit() {
    if (submitBtn.disabled) return;
    busy(true, 'submit');
    Game.saveDraft(user.username, ch.id, ta.value);
    const wasSolved = isSolved();
    if (!wasSolved) Game.recordAttempt(user.username, ch.id);
    const res = await Runner.run(ta.value, ch.fn, ch.tests);
    const ok = renderResults(res, ch.tests, true);
    busy(false);
    if (!ok) { UI.toast('Not quite — check the failing tests and try again.', 'error'); return; }
    UI.$$('.toast-error').forEach(t => t.remove());

    const secs = elapsed();
    const reward = Game.recordSolve(user.username, ch, secs);
    refreshUser();
    UI.renderNav('challenges');
    renderDescription(); renderHints(); setStatus();
    if (reward.already) { UI.toast(`All tests passed again in ${UI.fmtTime(secs)}! (No extra XP for repeat solves.)`, 'success'); return; }
    sessionStorage.removeItem(TKEY);

    UI.confetti();
    const lv = Game.levelInfo(user.xp);
    const nextUnsolved = CHALLENGES.find((c, i) => i > idx && !user.solved[c.id]) || CHALLENGES.find(c => !user.solved[c.id]);
    const goNext = await UI.modal({
      html: `<div class="reward">
        <div class="big">${reward.leveledUp ? '⬆️' : '🎉'}</div>
        <h2>${reward.leveledUp ? `Level up! You're now level ${reward.level}` : 'Challenge complete!'}</h2>
        <div class="xp grad-text">+${reward.xpGained} XP</div>
        <p class="muted small">Solved in ${UI.fmtTime(secs)} · ${lv.title} · ${user.xp} XP total</p>
        <ul>${reward.bonuses.map(b => `<li>${UI.esc(b)}</li>`).join('')}</ul>
        <div class="progress mt-1"><span style="width:${lv.pct}%"></span></div>
        <p class="muted small mt-1">${lv.next - user.xp} XP to level ${lv.level + 1}</p>
        ${reward.newBadges.length ? `<h3 class="mt-2">🏅 New badge${reward.newBadges.length > 1 ? 's' : ''} unlocked!</h3>
          <div class="badge-grid mt-1">${reward.newBadges.map(b => `<div class="badge-item unlocked"><span class="bi">${b.icon}</span><b>${UI.esc(b.name)}</b><small>${UI.esc(b.desc)}</small></div>`).join('')}</div>` : ''}
      </div>`,
      actions: [{ label: 'Stay here', value: false, cls: 'btn-ghost' }].concat(nextUnsolved ? [{ label: 'Next challenge →', value: true, cls: 'btn-primary' }] : [{ label: 'View profile', value: 'profile', cls: 'btn-primary' }])
    });
    if (goNext === true && nextUnsolved) location.href = 'challenge.html?id=' + nextUnsolved.id;
    else if (goNext === 'profile') location.href = 'profile.html';
  }

  runBtn.addEventListener('click', run);
  submitBtn.addEventListener('click', submit);

  renderDescription();
  renderHints();
  setStatus();
  UI.showFlash();
})();
