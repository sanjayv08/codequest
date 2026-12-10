# CodeQuest — Gamified Coding Challenge Platform

A complete, front-end-only coding challenge platform built with **HTML, CSS and vanilla JavaScript**. No frameworks, no build step, no server needed.

## ▶ How to run

**Option 1 – just open it:** unzip and double-click `index.html`.

**Option 2 – local server (recommended):**
```bash
# Python
python -m http.server 8000
# or Node
npx serve .
```
Then open http://localhost:8000

> Quick start: click **"Try the demo account"** on the home or login page (username `demo`, password `Demo1234`).

## ✨ Features

### Authentication
- Sign up with full name, username, email, password and a security question
- Live validation: username availability, email format, password rules checklist and strength meter
- Passwords and security answers are **salted and hashed (SHA-256 with 1,000 rounds)**, never stored as plain text
- Log in with **username or email**, a "Remember me" option (30-day vs 12-hour session) and a Caps Lock warning
- **Brute-force protection:** a 60-second lockout after 5 failed attempts
- **Forgot password** flow using the security question
- Protected pages redirect to login, then return you to the page you wanted (`?next=`)
- Change password, edit profile, delete account (password required), and log out with confirmation
- Logging out in one tab logs out all tabs

### Gamification
- **16 JavaScript challenges** (Easy / Medium / Hard) across Basics, Strings, Arrays, Math, Algorithms and Data Structures
- **XP and levels:** Easy 50, Medium 100, Hard 200 XP, with 9 titles from *Novice* to *Legend*
- **Bonuses:** ⚡ +20% for solving within 2 minutes, 🎯 +10% for passing on the first submit, 📅 +25 for the Daily Challenge
- **Hints** that cost 15% of the XP each (capped at 50%)
- **15 badges** (First Blood, Speed Demon, Giant Slayer, Night Owl, …)
- **Daily streaks**, with your current and best streak
- **Leaderboard** with a podium, sorting by XP, solved or streak, and search
- Confetti and a reward screen when you solve a challenge

### Coding workspace
- An editor with line numbers, auto-indent, bracket and quote auto-closing, and Tab/Shift+Tab indentation
- **Run** checks the sample tests; **Submit** checks the hidden tests too and awards XP
- Code runs in a **sandboxed Web Worker with a 3-second time limit**, so infinite loops can't freeze the page
- Shows `console.log` output, test inputs, expected and actual values, and error messages
- Your code is auto-saved as a draft for each challenge
- A timer, previous/next navigation, and keyboard shortcuts (`Ctrl+Enter` to run, `Ctrl+Shift+Enter` to submit)

### UX
- Dark and light themes, saved per browser
- Fully responsive (desktop, tablet, mobile)
- Toast notifications, modals and empty states
- Export your progress as JSON, or reset it

## 📁 Project structure
```
codequest/
├── index.html          Landing page
├── signup.html         Registration
├── login.html          Login
├── forgot.html         Password reset
├── dashboard.html      Home after login
├── challenges.html     Challenge browser with filters
├── challenge.html      Coding workspace (?id=challenge-id)
├── leaderboard.html    Rankings
├── profile.html        Profile, badges, history, settings
└── assets/
    ├── css/style.css   All styles (themes, components, responsive)
    └── js/
        ├── challenges.js   Challenge bank (add your own here)
        ├── store.js        Storage, Auth, Validation, Game (XP/levels/badges)
        ├── runner.js       Sandboxed code runner (Web Worker)
        ├── ui.js           Navbar, guards, toasts, modals, confetti, theme
        └── pages/          One script per page
```

## ➕ Adding a challenge
Add an object to `assets/js/challenges.js`:
```js
{
  id: 'my-challenge', title: 'My Challenge', difficulty: 'easy', category: 'Strings', xp: 50,
  summary: 'One-line summary', description: '<p>HTML description</p>',
  examples: [{ input: 'fn(1)', output: '2' }],
  starter: 'function fn(x) {\n  \n}\n', fn: 'fn',
  tests: [{ input: [1], expected: 2 }, { input: [5], expected: 6, hidden: true }],
  hints: ['First hint', 'Second hint']
}
```

## 🔐 Security note
This project stores data in the browser's `localStorage` so it can run without a backend. That is fine for a demo, portfolio or college project, but **it is not secure for real users**. Anyone with access to the browser can read or change the stored data. For production, move authentication and storage to a server (for example Node.js/Express with bcrypt and JWT sessions, or Firebase/Supabase Auth) and run submitted code in a server-side sandbox.

## 🛠 Tech
HTML5 · CSS3 (custom properties, grid, flexbox) · Vanilla JavaScript (ES2017+) · Web Workers · Web Crypto API · localStorage
