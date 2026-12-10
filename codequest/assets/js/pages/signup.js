(function () {
  'use strict';
  if (!UI.guestOnly()) return;
  UI.bindPasswordToggles();

  const $ = id => document.getElementById(id);
  const msg = (field, text, ok) => {
    const el = UI.$(`.field-msg[data-for="${field}"]`);
    if (el) { el.textContent = text || ''; el.className = 'field-msg ' + (text ? (ok ? 'ok' : 'error') : ''); }
    const input = $(field);
    if (input && input.classList.contains('input')) {
      input.classList.toggle('invalid', !!text && !ok);
      input.classList.toggle('valid', !!ok);
    }
  };

  const touched = {};
  const checks = {
    name: () => Validate.name($('name').value),
    username: () => {
      const v = $('username').value;
      return Validate.username(v) || (Store.get(v) ? 'That username is already taken.' : '');
    },
    email: () => Validate.email($('email').value) || (Store.findByIdentifier($('email').value) ? 'An account with this email already exists.' : ''),
    password: () => Validate.password($('password').value),
    confirm: () => !$('confirm').value ? 'Please confirm your password.' : ($('confirm').value !== $('password').value ? 'Passwords do not match.' : ''),
    question: () => $('question').value ? '' : 'Choose a security question.',
    answer: () => $('answer').value.trim().length >= 2 ? '' : 'Answer must be at least 2 characters.',
    terms: () => $('terms').checked ? '' : 'Please accept to continue.'
  };
  const okText = { username: '✓ Username is available', email: '✓ Looks good', confirm: '✓ Passwords match' };

  function validateField(f) {
    const err = checks[f]();
    if (err) msg(f, err, false);
    else msg(f, okText[f] || '', true);
    return !err;
  }

  Object.keys(checks).forEach(f => {
    const el = $(f);
    const evt = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener('blur', () => { touched[f] = true; validateField(f); });
    el.addEventListener(evt, () => { if (touched[f] || f === 'username') validateField(f); if (f === 'password' && touched.confirm) validateField('confirm'); });
  });

  // Password strength meter
  $('password').addEventListener('input', () => {
    const pw = $('password').value;
    const s = Validate.strength(pw);
    $('strengthBar').style.width = pw ? s.pct + '%' : '0';
    $('strengthBar').style.background = s.color;
    $('strengthLabel').textContent = pw ? s.label : '—';
    $('strengthLabel').style.color = pw ? s.color : '';
    const rules = Validate.passwordRules(pw);
    UI.$$('#reqList li').forEach(li => li.classList.toggle('met', rules[li.dataset.r]));
  });

  UI.$('#signupForm').addEventListener('submit', async e => {
    e.preventDefault();
    const fields = Object.keys(checks);
    fields.forEach(f => touched[f] = true);
    const allOk = fields.map(validateField).every(Boolean);
    const alertBox = UI.$('#formAlert');
    if (!allOk) {
      alertBox.textContent = 'Please fix the highlighted fields.';
      alertBox.className = 'alert alert-error';
      const firstBad = UI.$('.input.invalid'); if (firstBad) firstBad.focus();
      return;
    }
    const btn = $('submitBtn');
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Creating account…';
    const res = await Auth.signup({
      name: $('name').value, username: $('username').value, email: $('email').value,
      password: $('password').value, confirm: $('confirm').value,
      question: $('question').value, answer: $('answer').value
    });
    if (res.ok) {
      UI.flash(`🎉 Welcome to CodeQuest, ${$('name').value.trim().split(' ')[0]}! Your quest begins now.`, 'success');
      location.href = 'dashboard.html';
    } else {
      Object.entries(res.errors || {}).forEach(([f, m]) => msg(f, m, false));
      alertBox.textContent = 'Please fix the highlighted fields.';
      alertBox.className = 'alert alert-error';
      btn.disabled = false; btn.textContent = 'Create account';
    }
  });
})();
