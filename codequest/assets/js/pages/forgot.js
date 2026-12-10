(function () {
  'use strict';
  if (!UI.guestOnly()) return;
  UI.bindPasswordToggles();

  const alertBox = UI.$('#formAlert');
  const err = m => { alertBox.textContent = m; alertBox.className = 'alert alert-error'; };
  const clear = () => alertBox.className = 'alert hidden';
  let identifier = '';

  UI.$('#step1').addEventListener('submit', e => {
    e.preventDefault(); clear();
    identifier = UI.$('#identifier').value.trim();
    if (!identifier) return err('Enter your username or email.');
    const q = Auth.getQuestion(identifier);
    if (!q) return err('We could not find an account with that username or email.');
    UI.$('#whoLabel').textContent = '@' + q.username;
    UI.$('#questionLabel').textContent = q.question;
    UI.$('#step1').classList.add('hidden');
    UI.$('#step2').classList.remove('hidden');
    UI.$('#answer').focus();
  });

  UI.$('#backBtn').addEventListener('click', () => {
    clear(); UI.$('#step2').classList.add('hidden'); UI.$('#step1').classList.remove('hidden');
  });

  UI.$('#newPw').addEventListener('input', e => {
    const s = Validate.strength(e.target.value);
    UI.$('#strengthBar').style.width = e.target.value ? s.pct + '%' : '0';
    UI.$('#strengthBar').style.background = s.color;
  });

  UI.$('#step2').addEventListener('submit', async e => {
    e.preventDefault(); clear();
    const answer = UI.$('#answer').value, pw = UI.$('#newPw').value, pw2 = UI.$('#newPw2').value;
    if (!answer.trim()) return err('Please answer your security question.');
    const pwErr = Validate.password(pw); if (pwErr) return err(pwErr);
    if (pw !== pw2) return err('Passwords do not match.');
    const btn = UI.$('#resetBtn');
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Resetting…';
    const res = await Auth.resetPassword(identifier, answer, pw);
    if (res.ok) {
      UI.flash('✅ Password reset! Log in with your new password.', 'success');
      location.href = 'login.html';
    } else {
      err(res.error);
      btn.disabled = false; btn.textContent = 'Reset password';
    }
  });
})();
