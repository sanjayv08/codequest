/* =========================================================
   CodeQuest — code runner
   Executes user JavaScript inside a Web Worker (sandboxed,
   with a time limit so infinite loops can't freeze the page).
   Falls back to the main thread if Workers are unavailable.
   ========================================================= */
(function (global) {
  'use strict';

  const WORKER_SRC = `
    function fmt(v) {
      if (typeof v === 'string') return v;
      try { return JSON.stringify(v); } catch (e) { return String(v); }
    }
    function deepEqual(a, b) {
      if (Object.is(a, b)) return true;
      if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
      if (Array.isArray(a) !== Array.isArray(b)) return false;
      const ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      return ka.every(k => deepEqual(a[k], b[k]));
    }
    function clone(v) { return v === undefined ? v : JSON.parse(JSON.stringify(v)); }
    function execute(data) {
      const logs = [];
      const sandboxConsole = {
        log: (...a) => { if (logs.length < 200) logs.push(a.map(fmt).join(' ')); },
        error: (...a) => { if (logs.length < 200) logs.push('⚠ ' + a.map(fmt).join(' ')); },
        warn: (...a) => { if (logs.length < 200) logs.push('⚠ ' + a.map(fmt).join(' ')); }
      };
      sandboxConsole.info = sandboxConsole.log;
      let fn;
      try {
        fn = new Function('console', '"use strict";\\n' + data.code + '\\n;return (typeof ' + data.fn + ' === "function") ? ' + data.fn + ' : undefined;')(sandboxConsole);
      } catch (err) {
        return { error: (err && err.name ? err.name + ': ' : '') + (err && err.message || String(err)), logs };
      }
      if (typeof fn !== 'function') return { error: 'Function "' + data.fn + '" was not found. Keep the function name exactly as given.', logs };
      const results = data.tests.map(t => {
        const start = Date.now();
        try {
          const out = fn.apply(null, clone(t.input));
          return { pass: deepEqual(out, t.expected), output: out === undefined ? '__undefined__' : clone(out), ms: Date.now() - start };
        } catch (err) {
          return { pass: false, error: (err && err.name ? err.name + ': ' : '') + (err && err.message || String(err)), ms: Date.now() - start };
        }
      });
      return { results, logs };
    }
  `;

  let workerUrl = null;
  function getWorkerUrl() {
    if (!workerUrl) {
      const blob = new Blob([WORKER_SRC + '\nself.onmessage = e => self.postMessage(execute(e.data));'], { type: 'application/javascript' });
      workerUrl = URL.createObjectURL(blob);
    }
    return workerUrl;
  }

  // Main-thread fallback (no infinite-loop protection)
  const fallback = new Function(WORKER_SRC + '\nreturn execute;')();

  function run(code, fnName, tests, timeoutMs) {
    timeoutMs = timeoutMs || 3000;
    const payload = { code, fn: fnName, tests: tests.map(t => ({ input: t.input, expected: t.expected })) };
    return new Promise(resolve => {
      let worker;
      try { worker = new Worker(getWorkerUrl()); }
      catch (e) { resolve(Object.assign(fallback(payload), { mode: 'main' })); return; }

      let done = false;
      const timer = setTimeout(() => {
        if (done) return; done = true; worker.terminate();
        resolve({ error: `Time limit exceeded (${timeoutMs / 1000}s). Check for infinite loops or slow algorithms.`, timedOut: true, logs: [] });
      }, timeoutMs);

      worker.onmessage = e => {
        if (done) return; done = true; clearTimeout(timer); worker.terminate();
        resolve(Object.assign(e.data, { mode: 'worker' }));
      };
      worker.onerror = e => {
        if (done) return; done = true; clearTimeout(timer); worker.terminate();
        if (e && e.preventDefault) e.preventDefault();
        // Worker could not start (e.g. browser restriction) – run on main thread instead
        resolve(Object.assign(fallback(payload), { mode: 'main' }));
      };
      worker.postMessage(payload);
    });
  }

  global.Runner = { run };
})(window);
