/* =========================================================
   CodeQuest — data layer
   Users, sessions, authentication and gamification.
   Everything is stored in the browser (localStorage), so the
   project runs with no server. See README for production notes.
   ========================================================= */
(function (global) {
  'use strict';

  const USERS_KEY = 'cq_users_v1';
  const SESSION_KEY = 'cq_session_v1';
  const ATTEMPTS_KEY = 'cq_login_attempts_v1';
  const MAX_ATTEMPTS = 5;
  const LOCK_MS = 60 * 1000;
  const TTL_REMEMBER = 30 * 24 * 3600 * 1000; // 30 days
  const TTL_SESSION = 12 * 3600 * 1000;       // 12 hours

  const AVATAR_COLORS = ['#7c5cff', '#22d3ee', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#6366f1'];

  /* ---------- storage helpers ---------- */
  function read(key, fallback, storage) {
    try { const v = (storage || localStorage).getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function write(key, val, storage) {
    (storage || localStorage).setItem(key, JSON.stringify(val));
  }

  /* ---------- crypto helpers ---------- */
  function randomHex(bytes) {
    const arr = new Uint8Array(bytes);
    (global.crypto || global.msCrypto).getRandomValues(arr);
    return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
  }

  // Pure-JS SHA-256 fallback (used if SubtleCrypto is unavailable)
  function sha256Fallback(str) {
    const rr = (v, a) => (v >>> a) | (v << (32 - a));
    const K = [], H = []; let n = 0; const comp = {};
    for (let c = 2; n < 64; c++) {
      if (!comp[c]) {
        for (let i = 0; i < 313; i += c) comp[i] = c;
        if (n < 8) H[n] = (Math.pow(c, 0.5) * 4294967296) | 0;
        K[n++] = (Math.pow(c, 1 / 3) * 4294967296) | 0;
      }
    }
    const bytes = Array.from(new TextEncoder().encode(str));
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    bytes.push(0, 0, 0, 0, (bitLen >>> 24) & 255, (bitLen >>> 16) & 255, (bitLen >>> 8) & 255, bitLen & 255);
    let hash = H.slice();
    for (let i = 0; i < bytes.length; i += 64) {
      const w = [];
      for (let j = 0; j < 16; j++) {
        w[j] = (bytes[i + j * 4] << 24) | (bytes[i + j * 4 + 1] << 16) | (bytes[i + j * 4 + 2] << 8) | bytes[i + j * 4 + 3];
      }
      for (let j = 16; j < 64; j++) {
        const s0 = rr(w[j - 15], 7) ^ rr(w[j - 15], 18) ^ (w[j - 15] >>> 3);
        const s1 = rr(w[j - 2], 17) ^ rr(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = hash;
      for (let j = 0; j < 64; j++) {
        const S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[j] + w[j]) | 0;
        const S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      hash = [a, b, c, d, e, f, g, h].map((v, k) => (hash[k] + v) | 0);
    }
    return hash.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  async function sha256(text) {
    try {
      if (global.crypto && global.crypto.subtle) {
        const buf = await global.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
        return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) { /* fall through */ }
    return sha256Fallback(text);
  }

  // Key stretching: 1000 rounds of salted SHA-256
  async function hashSecret(secret, salt) {
    let h = await sha256(salt + ':' + secret);
    for (let i = 0; i < 1000; i++) h = await sha256(h + salt);
    return h;
  }

  /* ---------- date helpers ---------- */
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function yesterdayKey() { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); }

  /* =========================================================
     Store: raw user records
     ========================================================= */
  const Store = {
    all() { return read(USERS_KEY, {}); },
    saveAll(users) { write(USERS_KEY, users); },
    get(username) { return username ? this.all()[username.toLowerCase()] || null : null; },
    findByIdentifier(identifier) {
      if (!identifier) return null;
      const id = identifier.trim().toLowerCase();
      const users = this.all();
      if (users[id]) return users[id];
      return Object.values(users).find(u => u.email.toLowerCase() === id) || null;
    },
    update(username, mutator) {
      const users = this.all();
      const key = username.toLowerCase();
      if (!users[key]) return null;
      mutator(users[key]);
      this.saveAll(users);
      return users[key];
    },
    remove(username) {
      const users = this.all();
      delete users[username.toLowerCase()];
      this.saveAll(users);
    }
  };

  /* =========================================================
     Validation
     ========================================================= */
  const Validate = {
    name: v => (v || '').trim().length >= 2 ? '' : 'Please enter your full name (min 2 characters).',
    username: v => /^[a-zA-Z0-9_]{3,20}$/.test(v || '') ? '' : '3–20 characters: letters, numbers or underscore.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || '').trim()) ? '' : 'Please enter a valid email address.',
    passwordRules(pw) {
      pw = pw || '';
      return {
        length: pw.length >= 8,
        upper: /[A-Z]/.test(pw),
        lower: /[a-z]/.test(pw),
        number: /\d/.test(pw),
        symbol: /[^A-Za-z0-9]/.test(pw)
      };
    },
    password(pw) {
      const r = this.passwordRules(pw);
      if (!r.length) return 'Password must be at least 8 characters.';
      if (!(r.upper && r.lower)) return 'Use both uppercase and lowercase letters.';
      if (!r.number) return 'Include at least one number.';
      return '';
    },
    strength(pw) {
      const r = this.passwordRules(pw);
      let score = Object.values(r).filter(Boolean).length;
      if ((pw || '').length >= 12) score++;
      const levels = [
        { label: 'Too weak', color: '#ef4444' }, { label: 'Too weak', color: '#ef4444' },
        { label: 'Weak', color: '#f97316' }, { label: 'Fair', color: '#f59e0b' },
        { label: 'Good', color: '#84cc16' }, { label: 'Strong', color: '#22c55e' }, { label: 'Very strong', color: '#10b981' }
      ];
      return Object.assign({ score, pct: Math.min(100, Math.round(score / 6 * 100)) }, levels[score]);
    }
  };

  /* =========================================================
     Auth
     ========================================================= */
  function newUserRecord(data) {
    return {
      id: randomHex(8),
      name: data.name.trim(),
      username: data.username.trim(),
      email: data.email.trim().toLowerCase(),
      bio: '',
      color: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      createdAt: Date.now(),
      lastLogin: Date.now(),
      salt: data.salt,
      hash: data.hash,
      question: data.question,
      answerHash: data.answerHash,
      xp: 0,
      solved: {},
      hints: {},
      drafts: {},
      attempts: {},
      badges: {},
      streak: { count: 0, best: 0, last: null },
      activity: [{ icon: '🎉', text: 'Joined CodeQuest', at: Date.now() }]
    };
  }

  function attemptsState(identifier) {
    const all = read(ATTEMPTS_KEY, {});
    return all[identifier] || { count: 0, until: 0 };
  }
  function setAttempts(identifier, state) {
    const all = read(ATTEMPTS_KEY, {});
    if (state) all[identifier] = state; else delete all[identifier];
    write(ATTEMPTS_KEY, all);
  }

  function startSession(username, remember) {
    const session = {
      username: username.toLowerCase(),
      token: randomHex(24),
      remember: !!remember,
      expires: Date.now() + (remember ? TTL_REMEMBER : TTL_SESSION)
    };
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    write(SESSION_KEY, session, remember ? localStorage : sessionStorage);
    Store.update(username, u => { u.lastLogin = Date.now(); u.sessionToken = session.token; });
  }

  const Auth = {
    async signup(data) {
      const errors = {};
      ['name', 'username', 'email'].forEach(f => { const e = Validate[f](data[f]); if (e) errors[f] = e; });
      const pwErr = Validate.password(data.password); if (pwErr) errors.password = pwErr;
      if (data.password !== data.confirm) errors.confirm = 'Passwords do not match.';
      if (!data.question) errors.question = 'Choose a security question.';
      if (!data.answer || data.answer.trim().length < 2) errors.answer = 'Answer must be at least 2 characters.';
      if (!errors.username && Store.get(data.username)) errors.username = 'That username is already taken.';
      if (!errors.email && Store.findByIdentifier(data.email)) errors.email = 'An account with this email already exists.';
      if (Object.keys(errors).length) return { ok: false, errors };

      const salt = randomHex(16);
      const hash = await hashSecret(data.password, salt);
      const answerHash = await hashSecret(data.answer.trim().toLowerCase(), salt);
      const users = Store.all();
      users[data.username.toLowerCase()] = newUserRecord(Object.assign({}, data, { salt, hash, answerHash }));
      Store.saveAll(users);
      startSession(data.username, true);
      return { ok: true };
    },

    async login(identifier, password, remember) {
      identifier = (identifier || '').trim().toLowerCase();
      if (!identifier || !password) return { ok: false, error: 'Please enter your username/email and password.' };
      const st = attemptsState(identifier);
      if (st.until > Date.now()) {
        const s = Math.ceil((st.until - Date.now()) / 1000);
        return { ok: false, error: `Too many failed attempts. Try again in ${s}s.`, locked: true };
      }
      const user = Store.findByIdentifier(identifier);
      const valid = user && (await hashSecret(password, user.salt)) === user.hash;
      if (!valid) {
        const count = (st.until && st.until <= Date.now() ? 0 : st.count) + 1;
        if (count >= MAX_ATTEMPTS) {
          setAttempts(identifier, { count: 0, until: Date.now() + LOCK_MS });
          return { ok: false, error: 'Too many failed attempts. Your login is locked for 60 seconds.', locked: true };
        }
        setAttempts(identifier, { count, until: 0 });
        return { ok: false, error: `Invalid credentials. ${MAX_ATTEMPTS - count} attempt(s) left.` };
      }
      setAttempts(identifier, null);
      startSession(user.username, remember);
      return { ok: true, user };
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    },

    session() {
      const s = read(SESSION_KEY, null, sessionStorage) || read(SESSION_KEY, null, localStorage);
      if (!s) return null;
      if (s.expires < Date.now()) { this.logout(); return null; }
      return s;
    },

    current() {
      const s = this.session();
      if (!s) return null;
      const user = Store.get(s.username);
      if (!user || user.sessionToken !== s.token) { this.logout(); return null; }
      return user;
    },

    getQuestion(identifier) {
      const u = Store.findByIdentifier(identifier);
      return u ? { username: u.username, question: u.question } : null;
    },

    async resetPassword(identifier, answer, newPassword) {
      const u = Store.findByIdentifier(identifier);
      if (!u) return { ok: false, error: 'Account not found.' };
      const st = attemptsState('reset:' + u.username);
      if (st.until > Date.now()) return { ok: false, error: 'Too many wrong answers. Try again in a minute.' };
      const ah = await hashSecret((answer || '').trim().toLowerCase(), u.salt);
      if (ah !== u.answerHash) {
        const count = st.count + 1;
        setAttempts('reset:' + u.username, count >= MAX_ATTEMPTS ? { count: 0, until: Date.now() + LOCK_MS } : { count, until: 0 });
        return { ok: false, error: 'Security answer is incorrect.' };
      }
      const pwErr = Validate.password(newPassword);
      if (pwErr) return { ok: false, error: pwErr };
      const salt = randomHex(16);
      const hash = await hashSecret(newPassword, salt);
      const newAnswerHash = await hashSecret((answer || '').trim().toLowerCase(), salt);
      Store.update(u.username, x => {
        x.salt = salt; x.hash = hash; x.answerHash = newAnswerHash; x.sessionToken = null;
        x.activity.unshift({ icon: '🔑', text: 'Password reset via security question', at: Date.now() });
      });
      setAttempts('reset:' + u.username, null);
      setAttempts(u.username.toLowerCase(), null);
      return { ok: true };
    },

    async changePassword(username, oldPw, newPw) {
      const u = Store.get(username);
      if (!u) return { ok: false, error: 'Not signed in.' };
      if ((await hashSecret(oldPw, u.salt)) !== u.hash) return { ok: false, error: 'Current password is incorrect.' };
      const err = Validate.password(newPw); if (err) return { ok: false, error: err };
      if (oldPw === newPw) return { ok: false, error: 'New password must be different.' };
      const hash = await hashSecret(newPw, u.salt);
      Store.update(username, x => {
        x.hash = hash;
        x.activity.unshift({ icon: '🔒', text: 'Changed password', at: Date.now() });
      });
      return { ok: true };
    },

    async verifyPassword(username, pw) {
      const u = Store.get(username);
      return !!u && (await hashSecret(pw, u.salt)) === u.hash;
    },

    async deleteAccount(username, pw) {
      if (!(await this.verifyPassword(username, pw))) return { ok: false, error: 'Password is incorrect.' };
      Store.remove(username);
      this.logout();
      return { ok: true };
    },

    updateProfile(username, { name, email, bio, color }) {
      const e1 = Validate.name(name); if (e1) return { ok: false, error: e1 };
      const e2 = Validate.email(email); if (e2) return { ok: false, error: e2 };
      const other = Store.findByIdentifier(email);
      if (other && other.username.toLowerCase() !== username.toLowerCase()) return { ok: false, error: 'Email already used by another account.' };
      Store.update(username, u => {
        u.name = name.trim(); u.email = email.trim().toLowerCase(); u.bio = (bio || '').slice(0, 160);
        if (color) u.color = color;
      });
      return { ok: true };
    },

    async ensureDemo() {
      if (!Store.get('demo')) {
        await this.signup({
          name: 'Demo Coder', username: 'demo', email: 'demo@codequest.dev',
          password: 'Demo1234', confirm: 'Demo1234', question: 'What was the name of your first pet?', answer: 'demo'
        });
        this.logout();
      }
      return this.login('demo', 'Demo1234', false);
    }
  };

  /* =========================================================
     Gamification
     ========================================================= */
  const TITLES = ['Novice', 'Apprentice', 'Code Cadet', 'Bug Hunter', 'Hacker', 'Architect', 'Code Wizard', 'Grandmaster', 'Legend'];

  const BADGES = [
    { id: 'first', icon: '🩸', name: 'First Blood', desc: 'Solve your first challenge', check: u => solvedCount(u) >= 1 },
    { id: 'five', icon: '✋', name: 'High Five', desc: 'Solve 5 challenges', check: u => solvedCount(u) >= 5 },
    { id: 'ten', icon: '🔟', name: 'Perfect Ten', desc: 'Solve 10 challenges', check: u => solvedCount(u) >= 10 },
    { id: 'warmup', icon: '🌱', name: 'Warmed Up', desc: 'Solve every Easy challenge', check: u => byDiff(u, 'easy') },
    { id: 'medium', icon: '🛠️', name: 'Toolsmith', desc: 'Solve every Medium challenge', check: u => byDiff(u, 'medium') },
    { id: 'giant', icon: '⚔️', name: 'Giant Slayer', desc: 'Solve a Hard challenge', check: u => solvedOf(u, 'hard') >= 1 },
    { id: 'complete', icon: '🏆', name: 'Completionist', desc: 'Solve every challenge', check: u => solvedCount(u) >= challenges().length },
    { id: 'speed', icon: '⚡', name: 'Speed Demon', desc: 'Solve a challenge in under 60 seconds', check: (u, c) => c && c.seconds <= 60 },
    { id: 'pure', icon: '🧠', name: 'Pure Logic', desc: 'Solve 5 challenges without hints', check: u => Object.values(u.solved).filter(s => !s.hintsUsed).length >= 5 },
    { id: 'firsttry', icon: '🎯', name: 'Sharpshooter', desc: 'Pass on your first submission', check: (u, c) => c && c.attempts === 1 },
    { id: 'streak3', icon: '🔥', name: 'On Fire', desc: 'Reach a 3-day streak', check: u => u.streak.best >= 3 },
    { id: 'streak7', icon: '🚀', name: 'Unstoppable', desc: 'Reach a 7-day streak', check: u => u.streak.best >= 7 },
    { id: 'daily', icon: '📅', name: 'Daily Driver', desc: 'Solve the Daily Challenge', check: (u, c) => c && c.isDaily },
    { id: 'night', icon: '🦉', name: 'Night Owl', desc: 'Solve a challenge between midnight and 5 AM', check: (u, c) => c && new Date().getHours() < 5 },
    { id: 'level5', icon: '⭐', name: 'Rising Star', desc: 'Reach level 5', check: u => Game.levelInfo(u.xp).level >= 5 }
  ];

  function challenges() { return global.CHALLENGES || []; }
  function solvedCount(u) { return Object.keys(u.solved || {}).length; }
  function solvedOf(u, diff) { return challenges().filter(c => c.difficulty === diff && u.solved[c.id]).length; }
  function byDiff(u, diff) { const list = challenges().filter(c => c.difficulty === diff); return list.length > 0 && list.every(c => u.solved[c.id]); }

  // Demo players so the leaderboard isn't empty on a fresh install
  const DEMO_PLAYERS = [
    { name: 'Ada Lovelace', username: 'ada', xp: 2150, solved: 15, streak: 18, color: '#ec4899' },
    { name: 'Alan Turing', username: 'turing', xp: 1720, solved: 13, streak: 9, color: '#6366f1' },
    { name: 'Grace Hopper', username: 'grace', xp: 1280, solved: 11, streak: 12, color: '#14b8a6' },
    { name: 'Linus T.', username: 'linus', xp: 860, solved: 9, streak: 4, color: '#f59e0b' },
    { name: 'Margaret H.', username: 'margaret', xp: 540, solved: 7, streak: 3, color: '#22d3ee' },
    { name: 'Dennis R.', username: 'dennis', xp: 300, solved: 5, streak: 1, color: '#ef4444' },
    { name: 'Guido V.', username: 'guido', xp: 150, solved: 3, streak: 2, color: '#22c55e' }
  ];

  const Game = {
    TITLES, BADGES,
    xpForLevel(level) { return 100 * (level - 1) * (level - 1); }, // L1:0, L2:100, L3:400, L4:900...
    levelInfo(xp) {
      xp = xp || 0;
      const level = Math.floor(Math.sqrt(xp / 100)) + 1;
      const floor = this.xpForLevel(level), next = this.xpForLevel(level + 1);
      return {
        level, xp, floor, next,
        into: xp - floor, needed: next - floor,
        pct: Math.round(((xp - floor) / (next - floor)) * 100),
        title: TITLES[Math.min(level - 1, TITLES.length - 1)]
      };
    },
    currentStreak(u) {
      if (!u.streak || !u.streak.last) return 0;
      return (u.streak.last === dayKey() || u.streak.last === yesterdayKey()) ? u.streak.count : 0;
    },
    dailyId(date) {
      const list = challenges(); if (!list.length) return null;
      const key = dayKey(date);
      let h = 0; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      return list[h % list.length].id;
    },
    hintPenalty(n) { return Math.min(0.5, n * 0.15); },
    potentialXp(ch, hintsUsed) { return Math.round(ch.xp * (1 - this.hintPenalty(hintsUsed))); },

    recordAttempt(username, chId) {
      let n = 0;
      Store.update(username, u => { u.attempts = u.attempts || {}; u.attempts[chId] = (u.attempts[chId] || 0) + 1; n = u.attempts[chId]; });
      return n;
    },

    recordSolve(username, ch, seconds) {
      let result = null;
      Store.update(username, u => {
        if (u.solved[ch.id]) {
          u.solved[ch.id].best = Math.min(u.solved[ch.id].best || Infinity, seconds);
          result = { already: true, xpGained: 0, bonuses: [], newBadges: [], leveledUp: false };
          return;
        }
        const before = Game.levelInfo(u.xp).level;
        const hintsUsed = (u.hints[ch.id] || 0);
        const attempts = (u.attempts && u.attempts[ch.id]) || 1;
        const bonuses = [];
        let xp = Game.potentialXp(ch, hintsUsed);
        bonuses.push(`Base XP: +${ch.xp}` + (hintsUsed ? ` (−${Math.round(Game.hintPenalty(hintsUsed) * 100)}% for ${hintsUsed} hint${hintsUsed > 1 ? 's' : ''})` : ''));
        if (seconds <= 120) { const b = Math.round(ch.xp * 0.2); xp += b; bonuses.push(`⚡ Speed bonus: +${b}`); }
        if (attempts === 1) { const b = Math.round(ch.xp * 0.1); xp += b; bonuses.push(`🎯 First-try bonus: +${b}`); }
        const isDaily = ch.id === Game.dailyId();
        if (isDaily) { xp += 25; bonuses.push('📅 Daily challenge: +25'); }

        u.xp += xp;
        u.solved[ch.id] = { at: Date.now(), seconds, best: seconds, hintsUsed, attempts, xp };

        // streak
        const today = dayKey();
        if (u.streak.last !== today) {
          u.streak.count = u.streak.last === yesterdayKey() ? u.streak.count + 1 : 1;
          u.streak.last = today;
          u.streak.best = Math.max(u.streak.best || 0, u.streak.count);
        }

        u.activity.unshift({ icon: '✅', text: `Solved “${ch.title}” (+${xp} XP)`, at: Date.now() });

        const ctx = { seconds, hintsUsed, attempts, isDaily, ch };
        const newBadges = [];
        BADGES.forEach(b => {
          if (!u.badges[b.id] && b.check(u, ctx)) {
            u.badges[b.id] = Date.now();
            newBadges.push(b);
            u.activity.unshift({ icon: b.icon, text: `Unlocked badge “${b.name}”`, at: Date.now() });
          }
        });
        const after = Game.levelInfo(u.xp).level;
        if (after > before) u.activity.unshift({ icon: '⬆️', text: `Reached level ${after}`, at: Date.now() });
        u.activity = u.activity.slice(0, 40);
        result = { already: false, xpGained: xp, bonuses, newBadges, leveledUp: after > before, level: after, totalXp: u.xp };
      });
      return result;
    },

    useHint(username, chId) {
      let n = 0;
      Store.update(username, u => { u.hints[chId] = (u.hints[chId] || 0) + 1; n = u.hints[chId]; });
      return n;
    },
    saveDraft(username, chId, code) { Store.update(username, u => { u.drafts[chId] = code; }); },
    resetProgress(username) {
      Store.update(username, u => {
        u.xp = 0; u.solved = {}; u.hints = {}; u.drafts = {}; u.attempts = {}; u.badges = {};
        u.streak = { count: 0, best: 0, last: null };
        u.activity = [{ icon: '♻️', text: 'Reset all progress', at: Date.now() }];
      });
    },

    leaderboard() {
      const real = Object.values(Store.all()).map(u => ({
        name: u.name, username: u.username, xp: u.xp, solved: solvedCount(u),
        streak: Game.currentStreak(u), color: u.color, badges: Object.keys(u.badges).length, demo: false
      }));
      const demo = DEMO_PLAYERS.map(d => Object.assign({ badges: Math.min(BADGES.length, Math.floor(d.xp / 200)), demo: true }, d));
      return real.concat(demo).sort((a, b) => b.xp - a.xp || b.solved - a.solved || a.name.localeCompare(b.name));
    },
    rankOf(username) {
      const i = this.leaderboard().findIndex(r => !r.demo && r.username.toLowerCase() === username.toLowerCase());
      return i + 1;
    },
    exportProgress(u) {
      const { salt, hash, answerHash, sessionToken, ...safe } = u;
      return safe;
    }
  };

  global.Store = Store;
  global.Auth = Auth;
  global.Validate = Validate;
  global.Game = Game;
  global.CQUtil = { dayKey, sha256, sha256Fallback, AVATAR_COLORS };
})(window);
