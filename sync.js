/* Saving: only on phones opened with a private link. The plain address stays an example. */
(function () {
  const T = window.TRACK;
  if (!T.live) return;
  const { s, k } = T.live, URL_ = T.api || 'https://script.google.com/macros/s/' + s + '/exec';
  const get = (key, d) => { try { return JSON.parse(localStorage.getItem(key)) || d; } catch (e) { return d; } };
  const put = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} };
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const sig = (e) => [e.t, e.txt, e.who].join('|');
  let outbox = get('bt-out-' + k, []), known = {}, busy = false, again = false;

  /* what this phone last agreed on, so later differences can be sent */
  function remember() {
    const x = T.state();
    known = { e: {}, w: {}, born: x.born, birthOz: x.birthOz, sleeping: JSON.stringify(x.sleeping) };
    x.entries.forEach((e) => { known.e[e.id] = sig(e); });
    x.weights.forEach((w) => { known.w[w.id] = true; });
  }
  function collect() {
    if (T.board) return 0; /* view only */
    const x = T.state(), have = {}, ops = [];
    x.entries.forEach((e) => {
      if (!e.id) e.id = id();
      have[e.id] = true;
      if (known.e[e.id] !== sig(e)) ops.push({ op: 'put', e: { id: e.id, k: e.k, txt: e.txt, t: e.t, who: e.who } });
    });
    Object.keys(known.e).forEach((i) => { if (!have[i]) ops.push({ op: 'del', id: i }); });
    x.weights.forEach((w) => { if (!w.id) w.id = id(); if (!known.w[w.id]) ops.push({ op: 'put', e: { id: w.id, k: 'weight', txt: String(w.oz), t: w.t, who: T.who() } }); });
    if (x.born !== known.born) ops.push({ op: 'set', key: 'born', value: x.born });
    if (x.birthOz !== known.birthOz) ops.push({ op: 'set', key: 'birthOz', value: x.birthOz });
    if (JSON.stringify(x.sleeping) !== known.sleeping) ops.push({ op: 'set', key: 'sleeping', value: x.sleeping });
    if (ops.length) { outbox = outbox.concat(ops); put('bt-out-' + k, outbox); remember(); put('bt-cache-' + k, T.state()); }
    return ops.length;
  }
  function status(kind) {
    const n = outbox.length;
    T.status({ ok: n ? 'Saving\u2026' : 'Saved and shared', off: n ? 'Offline: ' + n + ' waiting to save' : 'Offline: showing last copy', denied: 'Link not recognized. Not saving.' }[kind], kind !== 'ok');
  }
  async function send() {
    if (busy) { again = true; return; }
    busy = true; collect();
    const batch = outbox.slice(0, 200);
    if (batch.length) status('ok');
    try {
      /* plain text body keeps the browser from sending a preflight the script cannot answer */
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 25000);
      const res = await fetch(URL_, { method: 'POST', body: JSON.stringify({ k, ops: batch }), signal: stop.signal });
      clearTimeout(timer);
      const data = await res.json();
      if (data.error) { status(data.error === 'denied' ? 'denied' : 'off'); return; }
      collect(); /* anything done while waiting */
      outbox = outbox.slice(batch.length); put('bt-out-' + k, outbox);
      if (!outbox.length) { T.apply(data); remember(); put('bt-cache-' + k, T.state()); }
      else again = true;
      status('ok');
    } catch (e) { status('off'); again = false; }
    finally { busy = false; if (again) { again = false; setTimeout(send, 50); } }
  }
  const cache = get('bt-cache-' + k, null);
  if (cache) T.apply(Object.assign({}, cache, { you: null }));
  remember();
  T.changed = () => { if (collect()) send(); };
  addEventListener('online', send);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) send(); });
  setInterval(() => { if (!document.hidden) send(); }, 20000);
  status('ok'); send();
})();
