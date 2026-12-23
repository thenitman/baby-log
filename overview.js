/* Overview: trends, day rhythm, feeding mix and visit summary. Thresholds come from NYU Langone's breastfeeding guide and class slides. */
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
.lead{font-size:13px;color:#5b626b;line-height:1.45;margin:8px 0}
.wk{display:grid;grid-template-columns:52px repeat(4,1fr) 56px;gap:3px;align-items:center;width:100%;border:0;background:none;padding:0;margin-bottom:3px;font:inherit;color:#1f2328;cursor:pointer;font-variant-numeric:tabular-nums}
.wk .when{font-size:12px;font-weight:600;text-align:left}.wk .cell{height:50px;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:18px;font-weight:700}.wk .cell small{font-size:10.5px;font-weight:500;color:#4a5058}.wk .na{background:#f0eee8}.wk .end{font-size:12px;text-align:center}.wk .low{color:#96440f;font-weight:700}
.wk.head{cursor:default;font-size:11px;font-weight:600;text-align:center;align-items:end}.wk.head small{display:block;font-weight:400;color:#5b626b;font-size:11px}
.back{display:flex;align-items:center;gap:2px;border:0;background:none;font:inherit;font-size:14px;font-weight:600;color:#1f2328;padding:6px 0;cursor:pointer}
.days{display:flex;gap:4px;margin:4px 0 12px}.days button{flex:1;border:0;background:none;border-radius:12px;padding:6px 0;font:inherit;font-size:12px;color:#5b626b;cursor:pointer}.days b{display:block;font-size:17px;color:#1f2328}.days .on{background:#1f2328;color:#fff}.days .on b{color:#fff}
.daysum{font-size:14px;color:#5b626b;margin:4px 0 8px}.daysum b{color:#1f2328;font-size:17px}
.ev{display:flex;align-items:center;gap:12px;padding:6px 0;font-size:15px}.ev i{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff}.ev i.feed{background:#a85a28}.ev i.diaper{background:#277567}.ev i.sleep{background:#4c5aa8}.ev svg{width:18px;height:18px}.ev span{flex:1}.ev time{color:#5b626b;font-size:13px}
.gap{margin-left:15px;border-left:1px solid #cfcabd;padding:5px 0 5px 29px;font-size:12px;color:#5b626b}.gap.late{color:#96440f;font-weight:700}
.key{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;margin:6px 4px}.key i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}
.facts.three{grid-template-columns:1fr 1fr 1fr;margin:6px 4px}
.ask{display:flex;align-items:center;gap:6px;padding:8px 4px;border-top:1px solid #e3e0d6;font-size:14px}.ask span{flex:1}.ask button{border:1px solid #d3cfc4;background:#fff;border-radius:99px;min-width:48px;padding:7px 10px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}.ask button.on{background:#1f2328;border-color:#1f2328;color:#fff}
.sum{width:100%;border-collapse:collapse;font-size:13px}.sum th{font-size:11px;color:#5b626b;font-weight:600;text-align:right;padding:4px}.sum td{text-align:right;padding:8px 4px;border-top:1px solid #e3e0d6}.sum th:first-child,.sum td:first-child{text-align:left}
.nav{position:absolute;left:0;right:0;bottom:0;height:var(--nav);box-sizing:border-box;display:flex;border-top:1px solid #e3e0d6;background:#fbfaf7;z-index:9;padding-bottom:env(safe-area-inset-bottom)}.nav button{flex:1;border:0;background:none;font:inherit;font-size:14px;font-weight:600;color:#666d76;cursor:pointer}.nav button.on{color:#1f2328;box-shadow:inset 0 2px #1f2328}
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
  let tab = 'trends', example = true, view = 'feed', day = null;
  const check = {};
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
      const starts = Array.from({ length: n }, (_, i) => .4 + i * gap + [0, .12, -.1, .08][(i * 3 + d) % 4]);
      starts.forEach((h, i) => {
        const t = day + h * H, min = 16 + ((i + d) % 4) * 3;
        log.push({ k: 'feed', txt: i % 4 === 3 ? 'Bottle ' + (20 + d * 6) + ' mL, ' + (d >= 2 && d <= 3 && i === 7 ? 'formula' : 'breast milk') : (i % 2 ? 'Right' : 'Left') + ' side ' + min + ' min', t: i % 4 === 3 ? t : t + min * 6e4 });
        const next = starts[i + 1] === undefined ? 24 : starts[i + 1];
        const len = Math.max(.4, next - h - .7 - ((i + d) % 3) * .2);
        log.push({ k: 'sleep', txt: (h < 6 || h > 19 ? 'Night ' : 'Nap ') + Math.floor(len) + 'h ' + Math.round(len % 1 * 60) + 'm', t: day + (h + .5 + len) * H });
      });
      if (d >= 3) log.push({ k: 'feed', txt: 'Pumped ' + (65 + d * 6) + ' mL', t: day + 7.8 * H });
      if (d >= 6) log.push({ k: 'feed', txt: 'Pumped ' + (30 + d * 4) + ' mL', t: day + 10.4 * H });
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
  const mlOf = (txt) => { const m = /([\d.]+) (mL|oz)/.exec(txt); return m ? (m[2] === 'oz' ? m[1] * OZ : +m[1]) : 0; };
  function mix(log, from, to) { /* a top-up after nursing counts once for each */
    const inDay = log.filter((e) => e.k === 'feed' && e.t >= from && e.t < to), pick = (re) => inDay.filter((e) => re.test(e.txt)), sum = (a) => a.reduce((n, e) => n + mlOf(e.txt), 0);
    const bm = pick(/^Bottle.*breast milk/), fm = pick(/^Bottle.*formula/), pu = pick(/^Pumped/), un = pick(/^Bottle(?!.*(breast milk|formula))/);
    return { breast: sessions(log.filter((e) => /side \d+ min/.test(e.txt))).filter((x) => x.t >= from && x.t < to).length, bm: bm.length, fm: fm.length, un: un.length, pumps: pu.length, pumpMl: sum(pu), bmMl: sum(bm), fmMl: sum(fm) };
  }
  const sleeps = (log) => log.filter((e) => e.k === 'sleep').map((e) => ({ a: e.t - durH(e.txt) * H, b: e.t }));
  function measure(data, from, to) {
    const all = sessions(data.log), f = all.filter((x) => x.t >= from && x.t < to), d = data.log.filter((e) => e.k === 'diaper' && e.t >= from && e.t < to);
    let gap = 0; f.forEach((x) => { const i = all.indexOf(x); if (i > 0) gap = Math.max(gap, (x.t - all[i - 1].t) / H); });
    const sl = sleeps(data.log).filter((s) => s.b > from && s.a < to);
    return {
      feeds: f.length, gap, ml: f.reduce((a, x) => a + x.ml, 0), mix: mix(data.log, from, to),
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
    let s = band ? `<rect x="0" y="${y(12)}" width="${W}" height="${y(8) - y(12)}" fill="#277567" opacity=".12"/>` : '';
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
      let s = `<rect x="${X(10)}" y="6" width="${X(14) - X(10)}" height="92" fill="#277567" opacity=".1"/><line x1="8" x2="290" y1="${Y(0)}" y2="${Y(0)}" stroke="#5b626b"/><line x1="8" x2="290" y1="${Y(-7)}" y2="${Y(-7)}" stroke="#b4531a" stroke-dasharray="4 3"/>` + tx(306, Y(0) + 4, 'birth') + tx(306, Y(-7) + 4, '-7%', '#8a3f0c');
      s += `<path d="M${pts.map((p) => X(p.n) + ' ' + Y(p.p)).join('L')}" fill="none" stroke="#277567" stroke-width="2.5"/>` + pts.map((p) => `<circle cx="${X(p.n)}" cy="${Y(p.p)}" r="4" fill="#277567"/>` + tx(X(p.n), 112, 'd' + Math.floor(p.n))).join('') + tx(X(12), 16, 'back by here', '#2f6f62', 10);
      inner = `<p>${lbOz(last.oz)}, ${Math.abs(pc).toFixed(1)}% ${pc < 0 ? 'below' : 'above'} birth weight</p><svg viewBox="0 0 325 116" role="img" aria-label="Weight compared with birth weight">${s}</svg>`;
    }
    return `<div class="card"><h3>Weight</h3>${inner}${example ? '' : '<button type="button" class="add" id="wt-add">Add weight</button>'}</div>`;
  }
  function trends(d) {
    const a = alerts(d), list = days(d);
    let h = a.act.map(([t, s]) => `<div class="al act"><b>${t}</b>${s}</div>`).join('') + a.note.map(([t, s]) => `<div class="al note"><b>${t}</b>${s}</div>`).join('');
    if (!a.act.length) h += a.has ? '<div class="al ok"><b>Nothing to act on</b>Last full day met the targets.</div>' : '<div class="al note"><b>No full day yet</b>Daily checks start after her first logged day.</div>';
    if (!list.length) return h + '<div class="al note"><b>Birth date needed</b>Add it on the Log screen to see trends by day of life.</div>';
    return h + bars('Feeds per day', 'Shaded band: 8 to 12', list, 'feeds', '#a85a28', null, true)
      + bars('Wet diapers', 'Dashed line: daily minimum, days 1 to 14', list, 'wet', '#277567', 'wet')
      + bars('Dirty diapers', 'Dashed line: daily minimum, days 1 to 6', list, 'dirty', '#8a6a3a', 'dirty')
      + (list.some((x) => x.yellow) ? bars('Yellow stools', 'At least 4 a day, days 7 to 14', list, 'yellow', '#c99a1e', 'yellow') : '') + weight(d);
  }

  /* ---------- day rhythm: a week grid, then one day as a list ---------- */
  const ICON = {
    feed: '<path d="M10 2h4v3h-4z"/><path d="M8.5 8.5A3 3 0 0 1 11 5h2a3 3 0 0 1 2.5 3.5L16 20a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z"/><path d="M8.5 12h7"/>',
    diaper: '<path d="M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.2 12 3 12 3z"/>',
    sleep: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'
  };
  const hm = (h) => { const m = Math.round(h * 60); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm'; };
  const week = () => { const t0 = midnight(Date.now()); return [6, 5, 4, 3, 2, 1, 0].map((i) => addDays(t0, -i)); };
  const dayNo = (d, c) => d.born ? Math.round((c - midnight(d.born)) / D) + 1 : 0;
  const starts = (d) => sessions(d.log).map((x) => x.t);
  function longestWait(all, from, to) { let g = 0; all.forEach((t, i) => { if (i && t >= from && t < to) g = Math.max(g, (t - all[i - 1]) / H); }); return g; }
  const slept = (sl, a, b) => sl.reduce((n, p) => n + Math.max(0, Math.min(p.b, b) - Math.max(p.a, a)) / H, 0);
  const flagWait = (d, c) => !d.born || dayNo(d, c) <= 14;
  const chips = () => `<div class="chips">${[['feed', 'Feeds'], ['diaper', 'Diapers'], ['sleep', 'Sleep'], ['all', 'All']].filter(([k]) => sleepOn || k !== 'sleep').map(([k, n]) => `<button type="button" data-view="${k}" class="${k === view ? 'on' : ''}" aria-pressed="${k === view}">${n}</button>`).join('')}</div>`;

  function grid(d) {
    const all = starts(d), feeds = sessions(d.log), sl = sleeps(d.log), t0 = midnight(Date.now());
    const color = { feed: '168,90,40', all: '168,90,40', diaper: '39,117,103', sleep: '76,90,168' }[view];
    const full = { feed: 4, all: 4, diaper: 4, sleep: 6 }[view];
    const rows = week().map((c) => {
      const end = addDays(c, 1), date = new Date(c), dia = d.log.filter((e) => e.k === 'diaper' && e.t >= c && e.t < end);
      const logged = d.log.some((e) => e.t >= c && e.t < end);
      const cells = [0, 6, 12, 18].map((h) => {
        const a = c + h * H, b = a + 6 * H;
        if (!logged || a > Date.now()) return '<span class="cell na"></span>';
        const n = view === 'diaper' ? dia.filter((e) => e.t >= a && e.t < b).length : view === 'sleep' ? slept(sl, a, b) : feeds.filter((f) => f.t >= a && f.t < b).length;
        const sub = view === 'all' ? `<small>${dia.filter((e) => e.t >= a && e.t < b).length} diaper${dia.filter((e) => e.t >= a && e.t < b).length === 1 ? '' : 's'}</small>` : '';
        return `<span class="cell" style="background:rgba(${color},${n ? (.1 + Math.min(1, n / full) * .34).toFixed(2) : .04})">${view === 'sleep' ? n.toFixed(1) : n}${sub}</span>`;
      }).join('');
      let right = '', low = false;
      if (view === 'diaper') {
        const wet = dia.filter((e) => /^(Wet|Both)/.test(e.txt)).length, dirty = dia.filter((e) => /^(Dirty|Both)/.test(e.txt)).length, need = targets(dayNo(d, c)), n = dayNo(d, c);
        low = c < t0 && logged && n > 0 && ((need.wet && wet < need.wet) || (need.dirty && dirty < need.dirty)); right = logged ? wet + ' / ' + dirty : '';
      } else if (view === 'sleep') right = logged ? hm(slept(sl, c, end)) : '';
      else { const g = longestWait(all, c, end); low = g > 3 && flagWait(d, c); right = g ? hm(g) : ''; }
      return `<button type="button" class="wk" data-day="${c}"><span class="when">${c === t0 ? 'Today' : date.toLocaleDateString([], { weekday: 'short' }) + ' ' + date.getDate()}</span>${cells}<span class="end${low ? ' low' : ''}">${right}</span></button>`;
    }).join('');
    const unit = { feed: 'Feeds in each 6 hours', all: 'Feeds, with diapers underneath', diaper: 'Diaper changes in each 6 hours', sleep: 'Hours of sleep logged in each 6 hours' }[view];
    const last = { feed: 'Longest<br>wait', all: 'Longest<br>wait', diaper: 'Wet /<br>dirty', sleep: 'Total' }[view];
    const hint = { feed: 'Orange marks a wait over 3 hours in the first 2 weeks.', all: 'Orange marks a wait over 3 hours in the first 2 weeks.', diaper: 'Orange marks a full day under the minimum.', sleep: 'Sleep has no target at this age.' }[view];
    return `${chips()}<p class="lead">${unit}. Tap a day to see every entry.</p><div class="wk head"><span></span><span>Night<small>12\u20136a</small></span><span>Morning<small>6a\u201312p</small></span><span>Afternoon<small>12\u20136p</small></span><span>Evening<small>6p\u201312a</small></span><span>${last}</span></div>${rows}<p class="lead">${hint}</p>`;
  }

  function list(d) {
    const end = addDays(day, 1), all = starts(d), rows = [];
    d.log.forEach((e) => {
      const side = /side (\d+) min/.exec(e.txt), t = e.k === 'sleep' ? e.t - durH(e.txt) * H : side ? e.t - side[1] * 6e4 : e.t;
      if (t >= day && t < end && (view === 'all' || view === e.k) && (sleepOn || e.k !== 'sleep')) rows.push({ t, e });
    });
    rows.sort((a, b) => a.t - b.t);
    const m = measure(d, day, end), wait = longestWait(all, day, end);
    const sum = { feed: `<b>${m.feeds}</b> feeds. Longest wait <b>${wait ? hm(wait) : 'none'}</b>`, diaper: `<b>${m.wet}</b> wet, <b>${m.dirty}</b> dirty`, sleep: `<b>${hm(slept(sleeps(d.log), day, end))}</b> of sleep logged`, all: `<b>${m.feeds}</b> feeds, <b>${m.wet}</b> wet, <b>${m.dirty}</b> dirty` }[view];
    const items = rows.map(({ t, e }) => {
      let gap = '';
      const i = all.indexOf(t);
      if (e.k === 'feed' && i > 0 && (view === 'feed' || view === 'all')) { const g = (t - all[i - 1]) / H, late = g > 3 && flagWait(d, day); gap = `<div class="gap${late ? ' late' : ''}">${hm(g)} since the last feed${late ? ', over 3 hours' : ''}</div>`; }
      return `${gap}<div class="ev"><i class="${e.k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[e.k]}</svg></i><span>${e.txt}</span><time>${new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time></div>`;
    }).join('');
    const strip = week().map((c) => { const x = new Date(c); return `<button type="button" data-day="${c}" class="${c === day ? 'on' : ''}" aria-pressed="${c === day}">${x.toLocaleDateString([], { weekday: 'short' })}<b>${x.getDate()}</b></button>`; }).join('');
    return `<button type="button" class="back" id="back"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Week</button><div class="days">${strip}</div>${chips()}<p class="daysum">${sum}</p>${items || '<p class="lead">Nothing logged for this day.</p>'}`;
  }
  const rhythm = (d) => (day === null || !week().includes(day) ? grid(d) : list(d));

  /* ---------- feeding mix: nursing, pumped milk, formula ---------- */
  const MIX = [['breast', 'At breast', '#a85a28'], ['bm', 'Pumped milk bottle', '#e8b48c'], ['fm', 'Formula', '#4c5aa8'], ['un', 'Bottle not marked', '#b9b4a8']];
  const ASK = [['enjoy', 'Is she enjoying breastfeeding?'], ['comfort', 'Are her breasts and nipples comfortable?'], ['rest', 'Can she rest or nap when the baby sleeps?']];
  function feeding(d) {
    const list_ = days(d), n = d.born && d.born <= Date.now() ? Math.floor((Date.now() - d.born) / D) + 1 : 0;
    const last = list_.filter((x) => x.done && x.m.any).pop();
    const stage = !n ? ['Add her birth date', 'The stage guidance follows her age.']
      : n < 21 ? ['Now: build supply at the breast', 'NYU suggests nursing directly, including at night, and holding off on bottle nipples for the first few weeks. Skipped feeds tell the body to make less.']
      : n < 28 ? ['Now: you can start a small stash', 'If nursing is going well, nurse first, then pump 5 to 10 minutes, once or twice a day, ideally in the morning.']
      : ['Now: bottles of pumped milk can give her a rest', 'NYU suggests starting around 4 weeks, then a reminder bottle every few days. Pump when a bottle replaces nursing.'];
    let h = `<div class="al note"><b>${stage[0]}</b>${stage[1]}</div>`;
    if (!list_.length) return h;
    if (last) {
      const x = last.m.mix, bottles = x.bm + x.fm + x.un;
      if (bottles > x.pumps) h += `<div class="al act"><b>Day ${last.n}: ${bottles} bottle${bottles > 1 ? 's' : ''}, ${x.pumps} pumping session${x.pumps === 1 ? '' : 's'}</b>If a bottle replaced nursing, pumping then helps protect supply.</div>`;
    }
    const tot = list_.reduce((a, x) => { MIX.forEach(([k]) => { a[k] = (a[k] || 0) + x.m.mix[k]; }); ['pumpMl', 'bmMl', 'fmMl'].forEach((k) => { a[k] = (a[k] || 0) + x.m.mix[k]; }); return a; }, {});
    const all = MIX.reduce((a, [k]) => a + tot[k], 0), used = MIX.filter(([k]) => tot[k]);
    const max = Math.max(1, ...list_.map((x) => MIX.reduce((a, [k]) => a + x.m.mix[k], 0)));
    let s = '';
    list_.forEach((x, i) => { const cx = 320 / 7 * i + 320 / 14; let y = 96; MIX.forEach(([k, , c]) => { const v = x.m.mix[k], ht = v / max * 78; if (v) { y -= ht; s += `<rect x="${cx - 13}" y="${y}" width="26" height="${Math.max(0, ht - 1.5)}" rx="3" fill="${c}"/>`; } }); s += tx(cx, 112, x.done ? x.lbl : 'today'); });
    h += `<div class="card"><h3>How she was fed</h3><p>${all ? used.map(([k, name]) => name + ' ' + Math.round(tot[k] / all * 100) + '%').join(', ') + ', by number of feeds this week' : 'No feeds logged yet'}</p><svg viewBox="0 0 320 116" role="img" aria-label="Feeds by type each day">${s}</svg><div class="key">${used.map(([, name, c]) => `<span><i style="background:${c}"></i>${name}</span>`).join('')}</div></div>`;
    h += `<div class="card"><h3>Pumped and used</h3><p>This week, in mL. Nursing amounts cannot be measured.</p><div class="facts three"><div><b>${Math.round(tot.pumpMl)}</b>pumped</div><div><b>${Math.round(tot.bmMl)}</b>fed by bottle</div><div><b>${Math.abs(Math.round(tot.pumpMl - tot.bmMl))}</b>${tot.pumpMl >= tot.bmMl ? 'left over' : 'used from stash'}</div></div>${tot.fmMl ? `<p>Formula given: ${Math.round(tot.fmMl)} mL</p>` : ''}</div>`;
    const sore = check.comfort === 'no' || check.enjoy === 'no';
    h += `<div class="card"><h3>How is it going for her?</h3><p>Questions from NYU\u2019s one-week checklist.</p>${ASK.map(([k, q]) => `<div class="ask"><span>${q}</span>${['yes', 'no'].map((v) => `<button type="button" data-ask="${k}" data-val="${v}" class="${check[k] === v ? 'on' : ''}" aria-pressed="${check[k] === v}">${v === 'yes' ? 'Yes' : 'No'}</button>`).join('')}</div>`).join('')}</div>`;
    if (sore || check.rest === 'no') h += `<div class="al act"><b>${sore ? 'Get her support early' : 'She needs rest'}</b>${sore ? CALL : 'Ask your partner or night nurse to cover diapers, burping and settling. Talk to lactation before swapping night feeds for bottles.'}</div>`;
    return h + '<div class="al note"><b>Before adding formula</b>NYU advises talking with a lactation consultant first. If her doctor advises it for a medical reason, follow the doctor. <a href="tel:+12122632229">(212) 263-2229</a></div>';
  }

  const rows = (d) => days(d).map((x) => [x.done ? 'Day ' + x.n : 'Today', x.m.feeds, x.m.wet, x.m.dirty, x.m.gap ? x.m.gap.toFixed(1) + 'h' : '-', x.m.mix.bmMl ? Math.round(x.m.mix.bmMl) : '-', x.m.mix.fmMl ? Math.round(x.m.mix.fmMl) : '-']);
  const HEAD = ['Day', 'Feeds', 'Wet', 'Dirty', 'Longest gap', 'Milk mL', 'Formula mL'];
  function visit(d) {
    if (!days(d).length) return '<div class="al note"><b>Birth date needed</b>Add it on the Log screen.</div>';
    const w = d.weights.slice().sort((a, b) => a.t - b.t).pop();
    return `<div class="card"><h3>For her next visit</h3><p>${w && d.birthOz ? 'Birth ' + lbOz(d.birthOz) + '. Latest ' + lbOz(w.oz) + '.' : 'No weights added yet.'}</p><table class="sum"><tr>${HEAD.map((x) => '<th>' + x + '</th>').join('')}</tr>${rows(d).map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('')}</table><button type="button" class="add" id="copy">Copy summary</button></div>`;
  }

  const TABS = [['trends', 'Trends'], ['rhythm', 'Rhythm'], ['feeding', 'Feeding'], ['visit', 'Doctor']];
  function render() {
    const d = data(), y = body.scrollTop;
    ov.querySelector('#ov-tabs').innerHTML = TABS.map(([k, n]) => `<button type="button" data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('');
    body.innerHTML = `<div class="ex"><span>${example ? '<b>Example week.</b> Not her records.' : 'Entries from this session. Nothing is saved.'}</span><button type="button" id="ex">${example ? 'Show my entries' : 'Show example'}</button></div>` + (tab === 'trends' ? trends(d) : tab === 'rhythm' ? rhythm(d) : tab === 'feeding' ? feeding(d) : visit(d)) + sleepOption();
    body.scrollTop = y;
  }
  ov.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; day = null; body.scrollTop = 0; render(); }
    else if (t.dataset.view) { view = t.dataset.view; render(); }
    else if (t.dataset.day) { day = +t.dataset.day; body.scrollTop = 0; render(); }
    else if (t.id === 'back') { day = null; body.scrollTop = 0; render(); }
    else if (t.dataset.ask) { check[t.dataset.ask] = t.dataset.val; render(); }
    else if (t.id === 'sleep-opt') { sleepOn = !sleepOn; try { localStorage.setItem('sleep', sleepOn ? 'on' : 'off'); } catch (er) {} if (view === 'sleep') view = 'feed'; applySleep(); render(); }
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
