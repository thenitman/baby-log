/* Overview: trends, day rhythm and visit summary. Thresholds come from NYU Langone's breastfeeding guide and class slides. */
(function () {
  const T = window.TRACK, H = 36e5, D = 864e5, OZ = 29.5735;
  const css = document.createElement('style');
  css.textContent = `
.ov{position:absolute;left:0;right:0;top:0;bottom:var(--nav);background:#fbfaf7;z-index:8;display:none;flex-direction:column}.ov.on{display:flex}
.ov-top{padding:calc(env(safe-area-inset-top) + 14px) 16px 8px}.ov h2{margin:0 0 10px;font-size:22px}
.seg{display:flex;background:#eeebe3;border-radius:12px;padding:3px;gap:3px}.seg button{flex:1;border:0;background:none;border-radius:9px;padding:8px 4px;font:inherit;font-size:13px;font-weight:600;color:#5b626b;cursor:pointer}.seg button.on{background:#fff;color:#1f2328}
.ov-body{flex:1;overflow-y:auto;touch-action:pan-y;padding:4px 16px 20px}
.ex{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;color:#5b626b;margin:6px 0 10px}.ex button{border:1px solid #d3cfc4;background:#fff;border-radius:99px;padding:6px 12px;font:inherit;font-size:12px;font-weight:600;color:#1f2328;cursor:pointer}
.al{border-radius:14px;padding:11px 13px;margin-bottom:8px;font-size:14px;line-height:1.4;border:1px solid}.al b{display:block}.al.act{background:#fdf0e6;border-color:#e2a878}.al.act b{color:#8a3f0c}.al.note{background:#f0eee8;border-color:#e3e0d6}.al.ok{background:#e8f3ec;border-color:#bcdcc9}.al a{color:inherit;font-weight:600}
.card{background:#fff;border:1px solid #e3e0d6;border-radius:16px;padding:12px 10px 8px;margin-bottom:10px}.card h3{margin:0 4px;font-size:15px}.card p{margin:2px 4px 6px;font-size:12px;color:#5b626b}.card svg{display:block;width:100%;height:auto}
.card .add{margin:4px;border:1px solid #d3cfc4;background:#fbfaf7;border-radius:99px;padding:7px 14px;font:inherit;font-size:13px;font-weight:600;color:#1f2328;cursor:pointer}
.chips{display:flex;gap:6px;margin-bottom:10px}.chips button{border:1px solid #d3cfc4;background:#fff;border-radius:99px;padding:7px 13px;font:inherit;font-size:13px;font-weight:600;color:#1f2328;cursor:pointer}.chips button.on{background:#1f2328;border-color:#1f2328;color:#fff}
.facts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.facts div{background:#f0eee8;border-radius:12px;padding:8px 10px;font-size:12px;color:#5b626b}.facts b{display:block;font-size:17px;color:#1f2328}
.sum{width:100%;border-collapse:collapse;font-size:13px}.sum th{font-size:11px;color:#5b626b;font-weight:600;text-align:right;padding:4px}.sum td{text-align:right;padding:8px 4px;border-top:1px solid #e3e0d6}.sum th:first-child,.sum td:first-child{text-align:left}
.nav{position:absolute;left:0;right:0;bottom:0;height:var(--nav);box-sizing:border-box;display:flex;border-top:1px solid #e3e0d6;background:#fbfaf7;z-index:9;padding-bottom:env(safe-area-inset-bottom)}.nav button{flex:1;border:0;background:none;font:inherit;font-size:14px;font-weight:600;color:#8a919a;cursor:pointer}.nav button.on{color:#1f2328;box-shadow:inset 0 2px #1f2328}
.ph{--nav:calc(54px + env(safe-area-inset-bottom))}.toast{bottom:calc(var(--nav) + 10px)}.tl{max-height:none;height:auto;overflow:hidden;position:absolute;left:0;right:0}
#wt{z-index:12}.wtrow{display:flex;gap:8px}`;
  document.head.appendChild(css);

  const ph = document.getElementById('ph');
  const add = (html) => { const t = document.createElement('div'); t.innerHTML = html; const n = t.firstChild; ph.appendChild(n); return n; };
  const ov = add('<div class="ov"><div class="ov-top"><h2>Overview</h2><div class="seg" id="ov-tabs"></div></div><div class="ov-body" id="ov-body"></div></div>');
  const nav = add('<nav class="nav"><button type="button" class="on">Log</button><button type="button">Overview</button></nav>');
  const wt = add('<div class="sheet" id="wt"><h3>Weight from a doctor visit</h3><label>Birth weight (lb and oz)</label><div class="wtrow"><input id="bw-lb" type="number" inputmode="numeric" placeholder="lb" aria-label="Birth weight pounds"><input id="bw-oz" type="number" inputmode="decimal" placeholder="oz" aria-label="Birth weight ounces"></div><label>Weight today (lb and oz)</label><div class="wtrow"><input id="w-lb" type="number" inputmode="numeric" placeholder="lb" aria-label="Weight today pounds"><input id="w-oz" type="number" inputmode="decimal" placeholder="oz" aria-label="Weight today ounces"></div><div class="go"><button type="button" id="wt-x">Cancel</button><button type="button" id="wt-ok">Add</button></div></div>');
  const body = ov.querySelector('#ov-body');

  const midnight = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
  let tab = 'trends', example = true, layer = 'all', picked = null;
  const mine = { birthOz: 0, weights: [] };
  let sleepOn = true; try { sleepOn = localStorage.getItem('sleep') !== 'off'; } catch (e) {}
  css.textContent += `.nosleep #tile-sleep,.nosleep .since div:nth-child(2){display:none}.nosleep .tiles{grid-template-columns:1fr 1fr}
.opt{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:13px;color:#5b626b;background:#f0eee8;border-radius:14px;padding:10px 12px;margin-top:4px}.opt b{display:block;color:#1f2328;font-size:14px}.opt button{flex:none;border:1px solid #d3cfc4;background:#fff;border-radius:99px;padding:8px 14px;font:inherit;font-size:13px;font-weight:600;color:#1f2328;cursor:pointer}`;
  const applySleep = () => ph.classList.toggle('nosleep', !sleepOn);
  applySleep();
  const sleepOption = () => `<div class="opt"><span><b>Sleep tracking is ${sleepOn ? 'on' : 'off'}</b>${sleepOn ? 'Too much to keep up? Turn it off. Feeds, diapers and weight work without it.' : 'Turn it back on any time.'}</span><button type="button" id="sleep-opt">${sleepOn ? 'Turn off' : 'Turn on'}</button></div>`;

  /* Example week: she is on day 9. Day 8 is short on wet diapers so an alert shows. */
  function sample() {
    const born = addDays(midnight(Date.now()), -8), log = [];
    const feeds = [9, 9, 9, 11, 10, 10, 9, 9, 9], wet = [1, 2, 3, 4, 5, 6, 7, 4, 6], dirty = [1, 2, 3, 4, 4, 5, 5, 4, 4];
    const colors = ['black', 'dark green', 'brown', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow'];
    feeds.forEach((n, d) => {
      const day = addDays(born, d), gap = 24 / n;
      const starts = Array.from({ length: n }, (_, i) => .4 + i * gap + [0, .25, -.2, .15][(i * 3 + d) % 4]);
      starts.forEach((h, i) => {
        const t = day + h * H, min = 16 + ((i + d) % 4) * 3;
        log.push({ k: 'feed', txt: i % 4 === 3 ? 'Bottle ' + (20 + d * 6) + ' mL' : (i % 2 ? 'Right' : 'Left') + ' side ' + min + ' min', t: i % 4 === 3 ? t : t + min * 6e4 });
        const next = starts[i + 1] === undefined ? 24 : starts[i + 1];
        const len = Math.max(.4, next - h - .7 - ((i + d) % 3) * .2);
        log.push({ k: 'sleep', txt: (h < 6 || h > 19 ? 'Night ' : 'Nap ') + Math.floor(len) + 'h ' + Math.round(len % 1 * 60) + 'm', t: day + (h + .5 + len) * H });
      });
      const total = Math.max(wet[d], dirty[d]);
      for (let i = 0; i < total; i++) {
        const w = i < wet[d], s = i < dirty[d];
        log.push({ k: 'diaper', txt: (w && s ? 'Both' : w ? 'Wet' : 'Dirty') + (s ? ', ' + colors[d] : ''), t: day + (1 + i * (22 / total)) * H });
      }
    });
    const b = 120; /* 7 lb 8 oz */
    return { born, log: log.filter((e) => e.t <= Date.now()), birthOz: b, weights: [[3, .935], [5, .94], [8, .98]].map(([n, f]) => ({ t: addDays(born, n - 1) + 11 * H, oz: b * f })) };
  }
  const data = () => (example ? sample() : { born: T.born(), log: T.log(), birthOz: mine.birthOz, weights: mine.weights });

  /* ---------- measures ---------- */
  const durH = (txt) => { const h = /(\d+)h/.exec(txt), m = /(\d+)m\b/.exec(txt); return (h ? +h[1] : 0) + (m ? +m[1] / 60 : 0); };
  function sessions(log) { /* pumping is not a feed; left and right within 30 min are one feed */
    const out = [];
    log.filter((e) => e.k === 'feed' && !/^Pumped/.test(e.txt)).map((e) => {
      const m = /side (\d+) min/.exec(e.txt), b = /^Bottle ([\d.]+) (mL|oz)/.exec(e.txt);
      return { t: m ? e.t - m[1] * 6e4 : e.t, min: m ? +m[1] : 0, ml: b ? (b[2] === 'oz' ? b[1] * OZ : +b[1]) : 0 };
    }).sort((a, b) => a.t - b.t).forEach((f) => { const p = out[out.length - 1]; if (p && f.t - p.t <= 30 * 6e4) { p.min += f.min; p.ml += f.ml; } else out.push(f); });
    return out;
  }
  const sleeps = (log) => log.filter((e) => e.k === 'sleep').map((e) => ({ a: e.t - durH(e.txt) * H, b: e.t }));
  function measure(data, from, to) {
    const all = sessions(data.log), f = all.filter((x) => x.t >= from && x.t < to), d = data.log.filter((e) => e.k === 'diaper' && e.t >= from && e.t < to);
    let gap = 0; f.forEach((x) => { const i = all.indexOf(x); if (i > 0) gap = Math.max(gap, (x.t - all[i - 1].t) / H); });
    const sl = sleeps(data.log).filter((s) => s.b > from && s.a < to);
    return {
      feeds: f.length, gap, ml: f.reduce((a, x) => a + x.ml, 0),
      breast: f.filter((x) => x.min).length, long: f.filter((x) => x.min > 30).length,
      wet: d.filter((e) => /^(Wet|Both)/.test(e.txt)).length, dirty: d.filter((e) => /^(Dirty|Both)/.test(e.txt)).length,
      yellow: d.filter((e) => /, yellow/.test(e.txt)).length, any: f.length + d.length + sl.length,
      sleep: sl.reduce((a, s) => a + (Math.min(s.b, to) - Math.max(s.a, from)) / H, 0),
      longSleep: sl.filter((s) => s.a >= from && s.a < to).reduce((a, s) => Math.max(a, (s.b - s.a) / H), 0)
    };
  }
  const targets = (n) => ({ wet: n <= 5 ? n : n <= 14 ? 6 : 0, dirty: n <= 3 ? n : n <= 5 ? 4 : n === 6 ? 3 : 0, yellow: n >= 7 && n <= 14 ? 4 : 0 });
  function days(d) { /* up to 7 days of life, oldest first */
    if (!d.born || d.born > Date.now()) return [];
    const today = Math.floor((Date.now() - d.born) / D) + 1, out = [];
    for (let n = Math.max(1, today - 6); n <= today; n++) out.push(Object.assign({ n, done: n < today, lbl: 'd' + n }, targets(n), { m: measure(d, d.born + (n - 1) * D, d.born + n * D) }));
    return out;
  }

  /* ---------- alerts ---------- */
  const CALL = 'Call her doctor or the <a href="tel:+12122632229">lactation warmline, (212) 263-2229</a>.';
  function alerts(d) {
    const act = [], note = [], list = days(d), done = list.filter((x) => x.done && x.m.any), last = done[done.length - 1];
    const today = d.born && d.born <= Date.now() ? Math.floor((Date.now() - d.born) / D) + 1 : 0;
    const lf = sessions(d.log).pop();
    if (lf && today && today <= 14 && Date.now() - lf.t >= 3 * H) act.push(['3 hours since the last feed started', 'Wake her and offer a feed.']);
    if (last) {
      const m = last.m, day = 'Day ' + last.n;
      if (last.wet && m.wet < last.wet) act.push([day + ': ' + m.wet + ' wet diapers, minimum ' + last.wet, 'Check nothing went unlogged. ' + CALL]);
      if (last.dirty && m.dirty < last.dirty) act.push([day + ': ' + m.dirty + ' dirty diapers, minimum ' + last.dirty, 'Check nothing went unlogged. ' + CALL]);
      if (last.yellow && m.yellow < last.yellow) act.push([day + ': ' + m.yellow + ' yellow stools, minimum ' + last.yellow, 'Check colors were marked. ' + CALL]);
      if (m.feeds < 8) act.push([day + ': ' + m.feeds + ' feeds, expected 8 to 12', 'Offer at early cues and wake at 3 hours. ' + CALL]);
      if (m.feeds > 12) act.push([day + ': ' + m.feeds + ' feeds, more than 12', CALL]);
      if (m.breast && m.long > m.breast / 2) act.push([day + ': most breastfeeds ran over 30 minutes', 'Watch for swallowing. ' + CALL]);
      if (sleepOn && last.n <= 14 && done.slice(-3).filter((x) => x.m.longSleep > 4).length >= 2) act.push(['Sleeping more than 4 hours at a stretch', 'Wake to feed. ' + CALL]);
      const prior = done.slice(-4, -1);
      if (prior.length === 3) {
        const avg = prior.reduce((a, x) => a + x.m.feeds, 0) / 3;
        if (Math.abs(m.feeds - avg) >= 3) note.push(['Feeding pattern changed', day + ' had ' + m.feeds + ' feeds against a recent ' + Math.round(avg) + '. Growth spurts often come at 7 to 10 days, 2 to 3 weeks and 4 to 6 weeks.']);
      }
    }
    const firstDays = d.born ? d.log.filter((e) => e.k === 'diaper' && e.t < d.born + 5 * D) : [];
    if (today > 5 && today <= 14 && firstDays.length && !firstDays.some((e) => /, yellow/.test(e.txt)) && d.born >= Math.min(...d.log.map((e) => e.t)) - D) act.push(['No yellow stool logged by day 5', CALL]);
    const w = d.weights.slice().sort((a, b) => a.t - b.t).pop();
    if (w && d.birthOz) {
      const pc = (w.oz / d.birthOz - 1) * 100, n = d.born ? Math.floor((w.t - d.born) / D) + 1 : 0;
      if (n && n < 14 && pc < -7) act.push(['Weight is ' + (-pc).toFixed(1) + '% below birth', 'NYU describes a loss of about 7%. ' + CALL]);
      if (n >= 14 && pc < 0) act.push(['Not back to birth weight by day ' + n, 'Expected by 10 to 14 days. ' + CALL]);
      const before = d.weights.filter((x) => w.t - x.t >= 7 * D).pop();
      if (before && n > 21) { const rate = (w.oz - before.oz) / ((w.t - before.t) / (7 * D)); if (rate < 4) act.push(['Gaining ' + rate.toFixed(1) + ' oz a week', 'Expected 4 to 7 oz. ' + CALL]); }
    }
    return { act, note, has: !!last };
  }

  /* ---------- drawing ---------- */
  const tx = (x, y, s, fill, size) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size || 11}" fill="${fill || '#5b626b'}">${s}</text>`;
  function bars(title, sub, list, key, color, min, band) {
    const W = 320, base = 96, max = Math.max(band ? 13 : 7, ...list.map((x) => x.m[key])), y = (v) => base - v / max * 76, step = W / 7;
    let s = band ? `<rect x="0" y="${y(12)}" width="${W}" height="${y(8) - y(12)}" fill="#2f8a7a" opacity=".12"/>` : '';
    list.forEach((x, i) => {
      const cx = step * i + step / 2, v = x.m[key], need = min ? x[min] : band ? 8 : 0, low = x.done && x.m.any && need && v < need;
      s += `<rect x="${cx - 12}" y="${y(v)}" width="24" height="${base - y(v)}" rx="5" fill="${low ? '#b4531a' : color}" opacity="${x.done ? 1 : .4}"/>` + tx(cx, y(v) - 4, v, low ? '#8a3f0c' : '#1f2328', 12) + tx(cx, 112, x.done ? x.lbl : 'today');
      if (min && need) s += `<line x1="${cx - 18}" x2="${cx + 18}" y1="${y(need)}" y2="${y(need)}" stroke="#1f2328" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    });
    return `<div class="card"><h3>${title}</h3><p>${sub}</p><svg viewBox="0 0 ${W} 116" role="img" aria-label="${title} by day: ${list.map((x) => x.lbl + ' ' + x.m[key]).join(', ')}">${s}</svg></div>`;
  }
  const lbOz = (o) => Math.floor(o / 16) + ' lb ' + (o % 16).toFixed(1).replace('.0', '') + ' oz';
  function weight(d) {
    let inner = '<p>Add birth weight and each visit weight to see the curve.</p>';
    const w = d.weights.slice().sort((a, b) => a.t - b.t);
    if (d.birthOz && w.length) {
      const last = w[w.length - 1], pc = (last.oz / d.birthOz - 1) * 100;
      const pts = [{ n: 1, p: 0 }].concat(w.map((x) => ({ n: d.born ? Math.max(1, (x.t - d.born) / D + 1) : 1, p: (x.oz / d.birthOz - 1) * 100 })));
      const span = Math.max(14, ...pts.map((p) => p.n)), hi = Math.max(3, ...pts.map((p) => p.p)), lo = Math.min(-10, ...pts.map((p) => p.p));
      const X = (n) => 14 + (n - 1) / (span - 1) * 270, Y = (p) => 12 + (hi - p) / (hi - lo) * 80;
      let s = `<rect x="${X(10)}" y="6" width="${X(14) - X(10)}" height="92" fill="#2f8a7a" opacity=".1"/><line x1="8" x2="290" y1="${Y(0)}" y2="${Y(0)}" stroke="#5b626b"/><line x1="8" x2="290" y1="${Y(-7)}" y2="${Y(-7)}" stroke="#b4531a" stroke-dasharray="4 3"/>` + tx(306, Y(0) + 4, 'birth') + tx(306, Y(-7) + 4, '-7%', '#8a3f0c');
      s += `<path d="M${pts.map((p) => X(p.n) + ' ' + Y(p.p)).join('L')}" fill="none" stroke="#2f8a7a" stroke-width="2.5"/>` + pts.map((p) => `<circle cx="${X(p.n)}" cy="${Y(p.p)}" r="4" fill="#2f8a7a"/>` + tx(X(p.n), 112, 'd' + Math.floor(p.n))).join('') + tx(X(12), 16, 'back by here', '#2f6f62', 10);
      inner = `<p>${lbOz(last.oz)}, ${Math.abs(pc).toFixed(1)}% ${pc < 0 ? 'below' : 'above'} birth weight</p><svg viewBox="0 0 325 116" role="img" aria-label="Weight compared with birth weight">${s}</svg>`;
    }
    return `<div class="card"><h3>Weight</h3>${inner}${example ? '' : '<button type="button" class="add" id="wt-add">Add weight</button>'}</div>`;
  }
  function trends(d) {
    const a = alerts(d), list = days(d);
    let h = a.act.map(([t, s]) => `<div class="al act"><b>${t}</b>${s}</div>`).join('') + a.note.map(([t, s]) => `<div class="al note"><b>${t}</b>${s}</div>`).join('');
    if (!a.act.length) h += a.has ? '<div class="al ok"><b>Nothing to act on</b>Last full day met the targets.</div>' : '<div class="al note"><b>No full day yet</b>Daily checks start after her first logged day.</div>';
    if (!list.length) return h + '<div class="al note"><b>Birth date needed</b>Add it on the Log screen to see trends by day of life.</div>';
    return h + bars('Feeds per day', 'Shaded band: 8 to 12', list, 'feeds', '#c2703a', null, true)
      + bars('Wet diapers', 'Dashed line: daily minimum, days 1 to 14', list, 'wet', '#2f8a7a', 'wet')
      + bars('Dirty diapers', 'Dashed line: daily minimum, days 1 to 6', list, 'dirty', '#8a6a3a', 'dirty')
      + (list.some((x) => x.yellow) ? bars('Yellow stools', 'At least 4 a day, days 7 to 14', list, 'yellow', '#c99a1e', 'yellow') : '') + weight(d);
  }

  function rhythm(d) {
    const t0 = midnight(Date.now()), cols = []; for (let i = 6; i >= 0; i--) cols.push(addDays(t0, -i));
    if (picked === null || !cols.includes(picked)) picked = cols[5];
    const L = 30, W = 44, TOP = 34, HT = 384, y = (h) => TOP + h / 24 * HT;
    let s = `<rect x="${L}" y="${y(0)}" width="${W * 7}" height="${y(7) - y(0)}" fill="#e9e7f1"/><rect x="${L}" y="${y(19)}" width="${W * 7}" height="${y(24) - y(19)}" fill="#e9e7f1"/>`;
    [0, 6, 12, 18, 24].forEach((h, i) => { s += `<line x1="${L}" x2="${L + W * 7}" y1="${y(h)}" y2="${y(h)}" stroke="#d3cfc4" stroke-width=".7"/>` + tx(14, y(h) + 4, ['12a', '6a', '12p', '6p', '12a'][i]); });
    const fs = sessions(d.log), sl = sleepOn ? sleeps(d.log) : [];
    cols.forEach((c, i) => {
      const x = L + i * W, end = addDays(c, 1), date = new Date(c), at = (t) => y((t - c) / H);
      if (c === picked) s += `<rect x="${x + 1}" y="2" width="${W - 2}" height="${TOP + HT}" rx="8" fill="none" stroke="#1f2328" stroke-width="1.5"/>`;
      s += tx(x + W / 2, 15, date.toLocaleDateString([], { weekday: 'short' }), '#1f2328', 11) + tx(x + W / 2, 28, date.getDate());
      if (layer === 'all' || layer === 'sleep') sl.filter((p) => p.b > c && p.a < end).forEach((p) => { const a = at(Math.max(p.a, c)), b = at(Math.min(p.b, end)); s += `<rect x="${x + 8}" y="${a}" width="${W - 16}" height="${Math.max(2, b - a)}" rx="5" fill="#4c5aa8" opacity="${layer === 'sleep' ? .85 : .3}"/>`; });
      if (layer === 'all' || layer === 'feed') fs.filter((f) => f.t >= c && f.t < end).forEach((f) => { s += `<rect x="${x + 8}" y="${at(f.t) - 2.5}" width="${W - 16}" height="5" rx="2.5" fill="#c2703a"/>`; });
      if (layer === 'all' || layer === 'diaper') d.log.filter((e) => e.k === 'diaper' && e.t >= c && e.t < end).forEach((e) => {
        const dirty = /^(Dirty|Both)/.test(e.txt), big = layer === 'diaper';
        s += `<circle cx="${big ? x + W / 2 : x + W - 4}" cy="${at(e.t)}" r="${big ? 6 : 2.6}" fill="${dirty ? '#8a6a3a' : '#2f8a7a'}"/>`;
      });
      s += `<rect data-day="${c}" x="${x}" y="0" width="${W}" height="${TOP + HT}" fill="transparent" style="cursor:pointer"/>`;
    });
    const m = measure(d, picked, addDays(picked, 1)), hm = (h) => h ? Math.floor(h) + 'h ' + String(Math.round(h % 1 * 60) % 60).padStart(2, '0') + 'm' : 'none';
    const chips = [['all', 'All'], ['feed', 'Feeds'], ['sleep', 'Sleep'], ['diaper', 'Diapers']].filter(([k]) => sleepOn || k !== 'sleep').map(([k, n]) => `<button type="button" data-layer="${k}" class="${k === layer ? 'on' : ''}">${n}</button>`).join('');
    const key = { all: sleepOn ? 'Orange: feed. Blue: sleep. Dots: diapers. Shaded: 7pm to 7am.' : 'Orange: feed. Dots: diapers. Shaded: 7pm to 7am.', feed: 'Each line is the start of a feed. Wide blank space is a long gap.', sleep: 'Blue blocks are sleep. Shaded: 7pm to 7am.', diaper: 'Green: wet only. Brown: dirty or both.' }[layer];
    return `<div class="chips">${chips}</div><div class="card"><p>${key} Tap a day.</p><svg id="rh" viewBox="0 0 ${L + W * 7 + 2} ${TOP + HT + 8}" role="img" aria-label="Feeds, sleep and diapers across each of the last seven days">${s}</svg></div>`
      + `<div class="card"><h3>${new Date(picked).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}</h3><p>${picked === t0 ? 'So far today' : 'Full day'}</p><div class="facts"><div><b>${m.feeds}</b>feeds</div><div><b>${hm(m.gap)}</b>longest gap between feeds</div>${sleepOn ? `<div><b>${hm(m.sleep)}</b>sleep logged</div>` : ''}<div><b>${m.wet} wet, ${m.dirty} dirty</b>diapers</div></div></div>`;
  }

  const rows = (d) => days(d).map((x) => [x.done ? 'Day ' + x.n : 'Today', x.m.feeds, x.m.wet, x.m.dirty, x.m.gap ? x.m.gap.toFixed(1) + 'h' : '-', x.m.ml ? Math.round(x.m.ml) : '-']);
  const HEAD = ['Day', 'Feeds', 'Wet', 'Dirty', 'Longest gap', 'Bottle mL'];
  function visit(d) {
    if (!days(d).length) return '<div class="al note"><b>Birth date needed</b>Add it on the Log screen.</div>';
    const w = d.weights.slice().sort((a, b) => a.t - b.t).pop();
    return `<div class="card"><h3>For her next visit</h3><p>${w && d.birthOz ? 'Birth ' + lbOz(d.birthOz) + '. Latest ' + lbOz(w.oz) + '.' : 'No weights added yet.'}</p><table class="sum"><tr>${HEAD.map((x) => '<th>' + x + '</th>').join('')}</tr>${rows(d).map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('')}</table><button type="button" class="add" id="copy">Copy summary</button></div>`;
  }

  const TABS = [['trends', 'Trends'], ['rhythm', 'Day rhythm'], ['visit', 'Doctor visit']];
  function render() {
    const d = data(), y = body.scrollTop;
    ov.querySelector('#ov-tabs').innerHTML = TABS.map(([k, n]) => `<button type="button" data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('');
    body.innerHTML = `<div class="ex"><span>${example ? '<b>Example week.</b> Not her records.' : 'Entries from this session. Nothing is saved.'}</span><button type="button" id="ex">${example ? 'Show my entries' : 'Show example'}</button></div>` + (tab === 'trends' ? trends(d) : tab === 'rhythm' ? rhythm(d) : visit(d)) + sleepOption();
    body.scrollTop = y;
  }
  ov.addEventListener('click', (e) => {
    const t = e.target;
    if (t.dataset.tab) { tab = t.dataset.tab; body.scrollTop = 0; render(); }
    else if (t.dataset.layer) { layer = t.dataset.layer; render(); }
    else if (t.dataset.day) { picked = +t.dataset.day; render(); }
    else if (t.id === 'sleep-opt') { sleepOn = !sleepOn; try { localStorage.setItem('sleep', sleepOn ? 'on' : 'off'); } catch (er) {} if (layer === 'sleep') layer = 'all'; applySleep(); render(); }
    else if (t.id === 'ex') { example = !example; body.scrollTop = 0; render(); }
    else if (t.id === 'wt-add') { wt.classList.add('on'); }
    else if (t.id === 'copy') {
      const text = (example ? 'EXAMPLE DATA\n' : '') + [HEAD].concat(rows(data())).map((r) => r.join('\t')).join('\n');
      const done = (s) => { t.textContent = s; };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => done('Copied'), () => done('Could not copy')); else done('Could not copy');
    }
  });
  const val = (id) => +wt.querySelector(id).value || 0;
  wt.querySelector('#wt-x').addEventListener('click', () => wt.classList.remove('on'));
  wt.querySelector('#wt-ok').addEventListener('click', () => {
    const b = val('#bw-lb') * 16 + val('#bw-oz'), w = val('#w-lb') * 16 + val('#w-oz');
    if (b) mine.birthOz = b; if (w) mine.weights.push({ t: Date.now(), oz: w });
    wt.querySelector('#w-lb').value = wt.querySelector('#w-oz').value = ''; wt.classList.remove('on'); render();
  });
  const [bLog, bOv] = nav.children;
  const go = (on) => { ov.classList.toggle('on', on); wt.classList.remove('on'); bOv.classList.toggle('on', on); bLog.classList.toggle('on', !on); if (on) render(); };
  bLog.addEventListener('click', () => go(false)); bOv.addEventListener('click', () => go(true));
})();
