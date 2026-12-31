/* きょうだいリーグ：1台を 2人で つかう 思考力パズル（つなひき・玉入れ・ひとりで れんしゅう）
   2人の レベルは べつべつ。正解・不正解で 自動で 上下するので、年の差が あっても 勝負に なる。 */
(function () {
  'use strict';
  const { $, $$, ri, pick, shuffle, sample, range } = K;
  const COL = ['#e5383b', '#2a9d8f', '#ffb703', '#3a86ff', '#9b5de5', '#f77f00'];
  const SH = {
    maru: (c) => `<circle cx="50" cy="50" r="40" fill="${c}"/>`, shikaku: (c) => `<rect x="12" y="12" width="76" height="76" rx="8" fill="${c}"/>`, sankaku: (c) => `<path d="M50 10 92 86H8z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`,
    hoshi: (c) => `<path d="m50 6 12 30 32 3-24 21 8 32-28-17-28 17 8-32L8 39l32-3z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`, heart: (c) => `<path d="M50 88C10 60 6 38 18 24c10-12 26-8 32 4 6-12 22-16 32-4 12 14 8 36-32 64z" fill="${c}"/>`, hishi: (c) => `<path d="M50 6 90 50 50 94 10 50z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`,
  };
  const shp = (k, c) => `<svg viewBox="0 0 100 100" class="shp">${SH[k](c)}</svg>`;
  const N = (n) => `<span class="n">${n}</span>`, E = (e) => `<span class="emo">${e}</span>`;
  const numCh = (ans, cands, n = 3) => K.numChoices(ans, cands, n, N);
  const ANI = ['🐶', '🐱', '🐰', '🐻', '🐼', '🦊', '🐸', '🐵'], FRU = ['🍎', '🍌', '🍓', '🍇', '🍊', '🍑', '🍉'], VEH = ['🚗', '🚌', '🚃', '✈️', '🚲', '⛵'], DOT = ['🍪', '⭐', '🍓', '⚽', '🌸', '🍩'];

  /* ---------- パズル（lv 1〜10） ---------- */
  const G = {};
  G.pattern = (lv) => {
    if (lv >= 6) { const t = lv >= 9 ? ri(2, 4) : lv >= 7 ? ri(0, 3) : ri(0, 1); let seq, nx; const a = ri(1, 9), d = ri(2, lv >= 8 ? 9 : 5);
      if (t === 0) { seq = [a, a + d, a + 2 * d, a + 3 * d]; nx = a + 4 * d; } else if (t === 1) { const s = a + 4 * d + 10; seq = [s, s - d, s - 2 * d, s - 3 * d]; nx = s - 4 * d; } else if (t === 2) { const b = ri(1, 3); seq = [b, b * 2, b * 4, b * 8]; nx = b * 16; } else if (t === 3) { seq = [a, a + 1, a + 3, a + 6]; nx = a + 10; } else { seq = [1, 4, 9, 16].map((x) => x + a - 1); nx = 25 + a - 1; }
      return { p: 'つぎは？', vis: `<div class="seq">${seq.map(N).join('')}<span class="n q">?</span></div>`, choices: numCh(nx, [nx + 1, nx - 1, nx + d, nx - d, nx + 2].filter((x) => x > 0)) }; }
    const ks = sample(Object.keys(SH), 3), cs = sample(COL, 3), unit = lv <= 1 ? [0, 1] : lv === 2 ? [0, 1, 2] : lv === 3 ? [0, 0, 1] : lv === 4 ? [0, 1, 1] : [0, 1, 2, 1]; const len = unit.length * 2 + ri(0, unit.length - 1); const seq = range(0, len - 1).map((i) => unit[i % unit.length]), nx = unit[len % unit.length]; const item = (i) => shp(ks[lv >= 3 ? 0 : i], lv >= 3 ? cs[i] : cs[i]);
    return { p: 'つぎは？', vis: `<div class="prow">${seq.map(item).join('')}<span class="pq">?</span></div>`, choices: shuffle(K.uniq(unit)).map((i) => ({ html: item(i), ok: i === nx })) };
  };
  G.math = (lv) => {
    if (lv <= 2) { const n = ri(1, lv === 1 ? 4 : 10), e = pick(DOT); return { p: 'いくつ？', vis: `<div class="its">${range(1, n).map(() => `<span>${e}</span>`).join('')}</div>`, choices: numCh(n, range(Math.max(1, n - 2), n + 2)) }; }
    let ex, ans; const t = lv;
    if (t === 3) { const a = ri(1, 4), b = ri(1, 5 - a), e = pick(DOT), its = (n) => `<div class="its sm">${range(1, n).map(() => `<span>${e}</span>`).join('')}</div>`; return { p: 'あわせて？', vis: `<div class="eqv">${its(a)}<i>＋</i>${its(b)}</div>`, choices: numCh(a + b, range(1, 7)) }; }
    if (t === 4) { const a = ri(1, 8), b = ri(1, 10 - a); ex = `${a} ＋ ${b}`; ans = a + b; } else if (t === 5) { const a = ri(3, 10), b = ri(1, a - 1); ex = `${a} − ${b}`; ans = a - b; } else if (t === 6) { if (Math.random() < 0.5) { const a = ri(5, 9), b = ri(4, 9); ex = `${a} ＋ ${b}`; ans = a + b; } else { const a = ri(11, 18), b = ri(3, 9); ex = `${a} − ${b}`; ans = a - b; } } else if (t === 7) { const a = ri(2, 9), b = ri(2, 9); ex = `${a} × ${b}`; ans = a * b; } else if (t === 8) { if (Math.random() < 0.5) { const a = ri(12, 68), b = ri(11, 29); ex = `${a} ＋ ${b}`; ans = a + b; } else { const a = ri(41, 99), b = ri(12, 38); ex = `${a} − ${b}`; ans = a - b; } } else if (t === 9) { const b = ri(2, 9), q = ri(2, 9); if (Math.random() < 0.5) { ex = `${b * q} ÷ ${b}`; ans = q; } else { ex = `□ × ${b} ＝ ${b * q}`; ans = q; } } else { const a = ri(2, 9), b = ri(2, 9), c = ri(2, 9); if (Math.random() < 0.5) { ex = `${a} ＋ ${b} × ${c}`; ans = a + b * c; } else { const x = ri(11, 19); ex = `${x} × ${a}`; ans = x * a; } }
    return { p: 'いくつ？', vis: `<div class="eq">${ex}</div>`, choices: numCh(ans, [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10].filter((x) => x >= 0)) };
  };
  G.odd = (lv) => {
    if (lv <= 2) { const [a, b] = sample([...ANI, ...FRU], 2); return { p: 'ちがうのは？', choices: shuffle([{ html: E(b), ok: true }, ...range(1, 3).map((i) => ({ html: E(a) + `<i hidden>${i}</i>`, ok: false }))]), cols: 2 }; }
    if (lv <= 5) { const sets = [ANI, FRU, VEH], a = pick(sets), b = pick(sets.filter((x) => x !== a)); return { p: 'なかまはずれは？', choices: shuffle([{ html: E(pick(b)), ok: true }, ...sample(a, 3).map((x) => ({ html: E(x), ok: false }))]), cols: 2 }; }
    const t = lv >= 8 ? ri(1, 3) : ri(0, 1); let good, bad;
    if (t === 0) { good = sample(range(1, 20).map((x) => x * 2), 3); bad = ri(1, 20) * 2 + 1; } else if (t === 1) { const k = pick([3, 5]); good = sample(range(2, 12).map((x) => x * k), 3); do { bad = ri(7, 50); } while (bad % k === 0); } else if (t === 2) { const k = pick([4, 6, 7, 8, 9]); good = sample(range(2, 9).map((x) => x * k), 3); do { bad = ri(10, 70); } while (bad % k === 0); } else { good = sample([4, 9, 16, 25, 36, 49, 64, 81], 3); do { bad = ri(5, 80); } while (Math.sqrt(bad) % 1 === 0); }
    return { p: 'なかまはずれは？', choices: shuffle([{ html: N(bad), ok: true }, ...good.map((x) => ({ html: N(x), ok: false }))]), cols: 2 };
  };
  const gridSvg = (g, c = '#3a86ff') => { const n = g.length, s = 100 / n; return `<svg viewBox="-3 -3 106 106" class="grd"><rect x="-1" y="-1" width="102" height="102" rx="6" fill="#fff" stroke="#22304a" stroke-width="3"/>${g.map((r, y) => r.map((v, x) => `<rect x="${x * s + 2}" y="${y * s + 2}" width="${s - 4}" height="${s - 4}" rx="4" fill="${v ? c : '#eef1f6'}"/>`).join('')).join('')}</svg>`; };
  const rot = (g) => g[0].map((_, x) => g.map((r) => r[x]).reverse()), mir = (g) => g.map((r) => r.slice().reverse()), key = (g) => g.map((r) => r.join('')).join('|');
  const rndGrid = (n, k) => { const cells = sample(range(0, n * n - 1), k); return range(0, n - 1).map((y) => range(0, n - 1).map((x) => (cells.includes(y * n + x) ? 1 : 0))); };
  G.shape = (lv) => {
    const n = lv >= 7 ? 4 : 3, k = lv <= 1 ? 2 : lv <= 2 ? 3 : lv <= 5 ? 4 : lv <= 7 ? 5 : 6, c = pick(COL); let g, guard = 0;
    for (;;) { g = rndGrid(n, k); const all = [g, rot(g), rot(rot(g)), rot(rot(rot(g)))].map(key); const ms = [mir(g), rot(mir(g)), rot(rot(mir(g))), rot(rot(rot(mir(g))))].map(key); if ((new Set(all).size === 4 && !ms.some((m) => all.includes(m))) || guard++ > 60) break; }
    const rots = [g, rot(g), rot(rot(g)), rot(rot(rot(g)))].map(key);
    const wrong = () => { for (let i = 0; i < 40; i++) { const w = lv >= 4 && Math.random() < 0.6 ? [mir(g), rot(mir(g)), rot(rot(mir(g)))][ri(0, 2)] : rndGrid(n, k); if (!rots.includes(key(w))) return w; } return rndGrid(n, k + 1); };
    const ans = lv <= 3 ? g : [rot(g), rot(rot(g)), rot(rot(rot(g)))][ri(0, 2)]; let w1 = wrong(), w2, t = 0; do { w2 = wrong(); } while (key(w2) === key(w1) && t++ < 30);
    return { p: lv <= 3 ? 'おなじは？' : 'まわすと おなじは？', vis: gridSvg(g, c), choices: shuffle([{ html: gridSvg(ans, c), ok: true }, { html: gridSvg(w1, c), ok: false }, { html: gridSvg(w2, c) + (key(w2) === key(w1) ? '<i hidden>2</i>' : ''), ok: false }]) };
  };
  G.memory = (lv) => { const n = lv >= 6 ? 4 : 3, k = lv <= 1 ? 1 : lv <= 2 ? 2 : lv <= 4 ? 3 : lv <= 6 ? 4 : lv <= 8 ? 5 : 6, c = pick(COL); const g = rndGrid(n, k); const alt = () => { const flat = g.flat(), on = flat.map((v, i) => (v ? i : -1)).filter((i) => i >= 0), off = flat.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); const a = pick(on), b = pick(off); const f = flat.slice(); f[a] = 0; f[b] = 1; return range(0, n - 1).map((y) => f.slice(y * n, y * n + n)); }; let w1 = alt(), w2, t = 0; do { w2 = alt(); } while (key(w2) === key(w1) && t++ < 30);
    return { p: 'おぼえて！', p2: 'どれだった？', memo: (lv <= 1 ? 2000 : 900) + k * 350, vis: gridSvg(g, c), choices: shuffle([{ html: gridSvg(g, c), ok: true }, { html: gridSvg(w1, c), ok: false }, { html: gridSvg(w2, c) + (key(w2) === key(w1) ? '<i hidden>2</i>' : ''), ok: false }]) }; };
  G.cubes = (lv) => { const w = lv >= 7 ? 3 : 2, d = 2, mh = lv <= 4 ? 2 : 3; const h = range(0, d - 1).map(() => range(0, w - 1).map(() => ri(lv <= 3 ? 1 : 0, mh))); if (h.flat().every((x) => x === 0)) h[0][0] = 1; const total = h.flat().reduce((a, b) => a + b, 0); const cx = 22, cy = 11, ch = 22; let s = '';
    for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) for (let z = 0; z < h[y][x]; z++) { const px = 80 + (x - y) * cx, py = 70 + (x + y) * cy - z * ch; s += `<path d="M${px} ${py - cy} l${cx} ${cy} l${-cx} ${cy} l${-cx} ${-cy}z" fill="#ffd166" stroke="#22304a" stroke-width="2" stroke-linejoin="round"/><path d="M${px - cx} ${py} l${cx} ${cy} v${ch} l${-cx} ${-cy}z" fill="#f4a261" stroke="#22304a" stroke-width="2" stroke-linejoin="round"/><path d="M${px + cx} ${py} l${-cx} ${cy} v${ch} l${cx} ${-cy}z" fill="#e76f51" stroke="#22304a" stroke-width="2" stroke-linejoin="round"/>`; }
    return { p: 'つみきは いくつ？', vis: `<svg viewBox="0 0 160 ${150}" class="cub">${s}</svg>`, choices: numCh(total, [total + 1, total - 1, total + 2, total - 2].filter((x) => x > 0)) }; };
  G.arrow = (lv) => { const n = 4, steps = lv <= 3 ? 2 : lv <= 5 ? 3 : lv <= 7 ? 4 : 6; let x, y, path, cmds, g = 0; do { x = ri(0, n - 1); y = ri(0, n - 1); path = [[x, y]]; cmds = []; let cx = x, cy = y; for (let i = 0; i < steps; i++) { const opts = [['→', 1, 0], ['←', -1, 0], ['↓', 0, 1], ['↑', 0, -1]].filter(([, dx, dy]) => cx + dx >= 0 && cx + dx < n && cy + dy >= 0 && cy + dy < n && !path.some((p) => p[0] === cx + dx && p[1] === cy + dy)); if (!opts.length) break; const o = pick(opts); cx += o[1]; cy += o[2]; cmds.push(o[0]); path.push([cx, cy]); } } while (cmds.length < steps && g++ < 50);
    const end = path[path.length - 1]; const free = shuffle(range(0, n * n - 1).map((i) => [i % n, Math.floor(i / n)]).filter((p) => !(p[0] === x && p[1] === y) && !(p[0] === end[0] && p[1] === end[1]))); const near = free.sort((a, b) => Math.abs(a[0] - end[0]) + Math.abs(a[1] - end[1]) - (Math.abs(b[0] - end[0]) + Math.abs(b[1] - end[1]))).slice(0, 2); const fr = sample(FRU, 3); const marks = [[end, fr[0]], [near[0], fr[1]], [near[1], fr[2]]]; const s = 100 / n;
    return { p: 'どこに つく？', vis: `<div class="arw"><svg viewBox="-3 -3 106 106" class="grd"><rect x="-1" y="-1" width="102" height="102" rx="6" fill="#fff" stroke="#22304a" stroke-width="3"/>${range(0, n * n - 1).map((i) => `<rect x="${(i % n) * s + 2}" y="${Math.floor(i / n) * s + 2}" width="${s - 4}" height="${s - 4}" rx="4" fill="#eef1f6"/>`).join('')}<text x="${x * s + s / 2}" y="${y * s + s * 0.72}" font-size="${s * 0.62}" text-anchor="middle">🐭</text>${marks.map(([p, e]) => `<text x="${p[0] * s + s / 2}" y="${p[1] * s + s * 0.72}" font-size="${s * 0.62}" text-anchor="middle">${e}</text>`).join('')}</svg><div class="cmds">${cmds.map((c) => `<b>${c}</b>`).join('')}</div></div>`, choices: shuffle(marks.map(([, e], i) => ({ html: E(e), ok: i === 0 }))) }; };
  G.logic = (lv) => { const [a, b, c] = sample(ANI, 3), big = Math.random() < 0.5; const ask = pick([0, 2]); const order = shuffle([`${E(a)} ＞ ${E(b)}`, `${E(b)} ＞ ${E(c)}`]); return { p: ask === 0 ? 'いちばん 大きいのは？' : 'いちばん 小さいのは？', vis: `<div class="lg">${order.map((x) => `<p>${x}</p>`).join('')}</div>`, choices: shuffle([a, b, c].map((x, i) => ({ html: E(x), ok: i === ask }))) }; };
  G.biggest = (lv) => { let nums; if (lv <= 1) { const m = sample([1, 2, 3, 5, 7], 3), e = pick(DOT), t1 = Math.max(...m); return { p: 'いちばん おおいのは？', choices: m.map((x) => ({ html: `<div class="its sm">${range(1, x).map(() => `<span>${e}</span>`).join('')}</div>`, ok: x === t1 })) }; } if (lv <= 2) nums = sample(range(1, 9), 3); else if (lv <= 4) nums = sample(range(5, 30), 3); else if (lv <= 6) nums = sample(range(100, 999), 3); else if (lv <= 8) { const b = ri(10, 90) * 100; nums = K.uniq([b + ri(1, 99), b + ri(1, 99), b + 100 + ri(0, 9), b - ri(1, 50)]).slice(0, 3); } else nums = sample([0.1, 0.5, 0.9, 1.1, 1.5, 0.3, 2.0, 1.9, 0.7, 1.2], 3); const small = lv >= 3 && Math.random() < 0.4; const t = small ? Math.min(...nums) : Math.max(...nums); return { p: small ? 'いちばん 小さいのは？' : 'いちばん 大きいのは？', choices: nums.map((x) => ({ html: N(lv >= 9 ? x.toFixed(1) : x.toLocaleString()), ok: x === t })) }; };
  const MINLV = { pattern: 1, math: 1, odd: 1, shape: 1, memory: 1, biggest: 1, cubes: 3, arrow: 2, logic: 5 };
  const NAMES = { pattern: 'じゅんばん', math: 'かず', odd: 'なかまはずれ', shape: 'かたち', memory: 'きおく', biggest: '大きさくらべ', cubes: 'つみき', arrow: 'やじるし', logic: 'すいり' };
  function gen(lvf, only) { const lv = Math.max(1, Math.min(10, Math.floor(lvf))); const types = only ? [only] : Object.keys(G).filter((t) => MINLV[t] <= lv); const t = pick(types); const q = G[t](Math.max(lv, MINLV[t])); q.t = t; return q; }
  window.LG = { G, gen };

  /* ---------- 1人ぶんの 回答パネル ---------- */
  function panel(el, pl, onScore, o = {}) {
    let q = null, lock = false, dead = false;
    const next = () => { if (dead) return; q = gen(pl.lv, o.only); lock = false; const cols = q.cols || q.choices.length; el.innerHTML = `<div class="pp">${q.p}</div>${q.vis ? `<div class="pv ${q.memo ? 'memo' : ''}">${q.vis}</div>` : ''}<div class="pc ${q.memo ? 'wait' : ''}" style="--cols:${cols}">${q.choices.map((c, i) => `<button class="pb" data-i="${i}">${c.html}</button>`).join('')}</div>`; el.__q = q;
      if (q.memo) setTimeout(() => { if (dead || el.__q !== q) return; const v = $('.pv', el), c = $('.pc', el), p = $('.pp', el); if (v) v.classList.add('hid'); if (c) c.classList.remove('wait'); if (p) p.textContent = q.p2; }, K.fast ? 0 : q.memo);
      $$('.pb', el).forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(+b.dataset.i, b); })); };
    const tap = (i, b) => { if (lock || dead || (b && b.disabled) || $('.pc', el).classList.contains('wait')) return; const ok = !!q.choices[i].ok; if (ok) { lock = true; b && b.classList.add('ok'); K.sfx('ok'); pl.lv = Math.min(10, pl.lv + 0.25); pl.r++; onScore(1, q); setTimeout(next, K.fast ? 0 : 320); } else { K.sfx('ng'); b && (b.classList.add('ng'), (b.disabled = true)); pl.lv = Math.max(1, pl.lv - 0.4); pl.x++; lock = true; el.classList.add('pen'); onScore(0, q); setTimeout(() => { lock = false; el.classList.remove('pen'); }, K.fast ? 0 : 1100); } };
    next();
    return { stop: () => { dead = true; }, auto: (ok = true) => { if (!q || dead) return; const c = $('.pc', el); if (c) c.classList.remove('wait'); lock = false; const i = q.choices.findIndex((c, k) => !!c.ok === ok && !$$('.pb', el)[k].disabled); if (i >= 0) tap(i, $$('.pb', el)[i]); } };
  }

  /* ---------- つなひき（たいせん）・玉入れ（きょうりょく） ---------- */
  const flags = () => `<svg viewBox="0 0 800 40" preserveAspectRatio="none" class="flags" aria-hidden="true"><path d="M0 4 Q400 30 800 4" fill="none" stroke="#22304a" stroke-width="2"/>${range(0, 19).map((i) => { const x = 20 + i * 40, y = 5 + Math.sin((i / 19) * Math.PI) * 12; return `<path d="M${x - 12} ${y} h24 l-12 20z" fill="${COL[i % COL.length]}"/>`; }).join('')}</svg>`;
  function arena(mode) {
    const S = K.S, P = S.p; const face = S.face; let t = mode === 'tug' ? 90 : 75, pos = 0, balls = 0, over = false; const WIN = 6, GOAL = 24; const sc = [0, 0];
    K.screen(`<div class="arena ${mode} ${face ? 'face' : ''}"><div class="half h0" id="h0"><div class="pname"><b>${K.esc(P[0].name)}</b><span id="s0">0</span></div><div class="pan" id="pan0"></div></div>
      <div class="mid"><span class="mn n0">${K.esc(P[0].name)}</span>${mode === 'tug' ? `<div class="rope"><i class="rk" id="rk"></i><span class="rz l"></span><span class="rz r"></span></div>` : `<div class="basket"><div class="bk">${range(1, GOAL).map(() => '<i></i>').join('')}</div><b id="bn">0</b><small>/ ${GOAL}</small></div>`}<span class="mn n1">${K.esc(P[1].name)}</span><div class="clock" id="clk">${t}</div><button class="ib quit" id="aq" aria-label="やめる">${K.ico('back')}</button></div>
      <div class="half h1" id="h1"><div class="pname"><b>${K.esc(P[1].name)}</b><span id="s1">0</span></div><div class="pan" id="pan1"></div></div></div>`, 'arenav');
    const upd = () => { $('#s0').textContent = sc[0]; $('#s1').textContent = sc[1]; if (mode === 'tug') $('#rk').style.setProperty('--p', pos / WIN); else { $('#bn').textContent = balls; $$('.bk i').forEach((e, i) => e.classList.toggle('on', i < balls)); } };
    const score = (i) => (n) => { if (over || !n) return; sc[i]++; if (mode === 'tug') { pos += i === 0 ? -1 : 1; if (Math.abs(pos) >= WIN) return end(); } else { balls++; if (balls >= GOAL) return end(); } upd(); };
    const pa = [panel($('#pan0'), P[0], score(0)), panel($('#pan1'), P[1], score(1))];
    const tick = K.every(() => { if (over) return; t--; const c = $('#clk'); if (c) { c.textContent = t; c.classList.toggle('hot', t <= 10); } if (t <= 0) end(); }, K.fast ? 30 : 1000);
    function end() {
      if (over) return; over = true; pa.forEach((p) => p.stop()); window.__D = null; upd(); S.games++;
      let title, msg, win = true, coins = 20;
      if (mode === 'tug') { const w = pos < 0 ? 0 : pos > 0 ? 1 : -1; if (w >= 0) { P[w].w++; title = `${P[w].name}の かち！`; const d = Math.abs(sc[0] - sc[1]); if (d >= 4) { P[w].lv = Math.min(10, P[w].lv + 0.5); P[1 - w].lv = Math.max(1, P[1 - w].lv - 0.5); } } else title = 'ひきわけ！'; msg = `<p class="vsr"><span>${K.esc(P[0].name)} <b>${sc[0]}</b></span><i>−</i><span><b>${sc[1]}</b> ${K.esc(P[1].name)}</span></p>`; coins = 15 + sc[0] + sc[1]; }
      else { const st = balls >= GOAL ? 3 : balls >= 16 ? 2 : balls >= 8 ? 1 : 0; S.tossBest = Math.max(S.tossBest, balls); if (balls >= GOAL) S.coop++; title = balls >= GOAL ? 'だいせいこう！' : 'あと すこし！'; win = balls >= GOAL; msg = `<p class="vsr"><span>たま <b>${balls}</b> こ</span></p><p>${K.esc(P[0].name)} ${sc[0]}こ ＋ ${K.esc(P[1].name)} ${sc[1]}こ</p>`; coins = balls * 2; }
      S.coins += coins; S.xp += sc[0] + sc[1]; K.stat(mode, true); const dm = K.dailyTick(); if (dm) S.coins += dm; const nb = K.checkBadges(); K.save();
      K.result({ title, win, coins, msg: msg + (dm ? '<p class="dm">きょうの もくひょう たっせい！</p>' : '') + nb.map((b) => `<p class="newbadge">バッジ「${b.name}」を ゲット！</p>`).join(''), btns: [{ label: 'もう 一回', nav: [mode] }, { label: 'ホームへ', nav: ['home'] }] });
    }
    $('#aq').addEventListener('pointerdown', async () => { const r = await K.modal('<p class="big">やめますか？</p>', [{ label: 'つづける' }, { label: 'やめる', cls: 'sub' }]); if (r === 1) { over = true; pa.forEach((p) => p.stop()); K.nav('home'); } });
    window.__D = { tap: (i, ok) => pa[i].auto(ok), over: () => over }; upd();
  }
  K.routes.tug = () => arena('tug'); K.routes.toss = () => arena('toss');

  /* ---------- ひとりで れんしゅう ---------- */
  K.routes.solo = (arg) => { const [pi, only] = String(arg).split('.'); const pl = K.S.p[+pi]; let right = 0;
    K.quiz({ title: `${pl.name}の れんしゅう${only ? '：' + NAMES[only] : ''}`, n: 10, skill: 'solo' + pi, back: ['home'], cls: 'soloq', speak: false, timer: true,
      gen: () => { const q = gen(pl.lv, only || null); if (q.memo) { const html = q.vis; q.vis = `<div class="memo1" style="animation-duration:${q.memo}ms">${html}</div>`; q.p = 'おぼえて、えらぼう'; q.chCls = 'late'; q.onShow = (root) => { const a = $('.qans', root); a.style.setProperty('--late', q.memo + 'ms'); }; } return { prompt: q.p, say: false, vis: q.vis, choices: q.choices, cols: q.cols || q.choices.length, chCls: 'solo ' + (q.chCls || ''), onShow: q.onShow }; },
      onAnswer: (ok, i) => { if (i.first) { if (ok) { pl.lv = Math.min(10, pl.lv + 0.25); pl.r++; right++; } else { pl.lv = Math.max(1, pl.lv - 0.4); pl.x++; } } },
      onDone: (r) => { let coins = r.right * 3; K.S.xp += r.right; const dm = K.dailyTick(); if (dm) coins += dm; K.S.coins += coins; const nb = K.checkBadges(); K.save(); K.result({ title: r.right >= 9 ? 'すごい！' : 'おつかれさま！', stars: r.right >= 10 ? 3 : r.right >= 8 ? 2 : r.right >= 6 ? 1 : 0, right: r.right, total: 10, coins, msg: `<p>いまの レベル ${Math.floor(pl.lv)}</p>` + (dm ? '<p class="dm">きょうの もくひょう たっせい！</p>' : '') + nb.map((b) => `<p class="newbadge">バッジ「${b.name}」を ゲット！</p>`).join(''), btns: [{ label: 'もう 一回', nav: ['solo', arg] }, { label: 'ホームへ', nav: ['home'] }] }); } });
  };

  /* ---------- ホーム ---------- */
  K.routes.home = () => {
    const S = K.S, P = S.p;
    const pcard = (p, i) => `<div class="pcard c${i}"><div class="pct"><input type="text" id="pn${i}" maxlength="8" value="${K.esc(p.name)}" aria-label="なまえ"><span>${p.w}しょう</span></div><div class="plv"><button class="ib" data-lv="${i}.-1" aria-label="レベルを 下げる">−</button><div><small>レベル</small><b>${Math.floor(p.lv)}</b></div><button class="ib" data-lv="${i}.1" aria-label="レベルを 上げる">＋</button></div><button class="btn sub" data-nav="solo:${i}">ひとりで れんしゅう</button><div class="ptypes">${Object.keys(NAMES).filter((t) => MINLV[t] <= Math.floor(p.lv)).map((t) => `<button data-nav="solo:${i}.${t}">${NAMES[t]}</button>`).join('')}</div></div>`;
    K.screen(`<main class="scr home"><header class="hd">${flags()}<h1>きょうだい リーグ</h1><p>ふたりで ちょうせん！ うんどうかい パズル</p><span class="coin" id="coin">${K.ico('star')}<b>${K.fmt(S.coins)}</b></span></header>
      <section class="modes"><button class="mode tug go" data-nav="tug"><span class="mi">🪢</span><b>つなひき</b><small>たいせん：せいかいで ひっぱる</small></button><button class="mode toss" data-nav="toss"><span class="mi">🧺</span><b>玉入れ</b><small>きょうりょく：ふたりで ${24}こ</small><em>さいこう ${S.tossBest}こ</em></button></section>
      <section class="players">${pcard(P[0], 0)}<div class="vsb">VS</div>${pcard(P[1], 1)}</section>
      <label class="facel"><input type="checkbox" id="face" ${S.face ? 'checked' : ''}> むかいあって すわる（かたほうの がめんを さかさまに する）</label>
      <section class="row2">${K.dailyHtml()}${K.rankHtml()}</section>
      <h2 class="sec">バッジ</h2>${K.badgesHtml()}<footer class="hfoot">${K.parentBtn()}</footer></main>`, 'homev');
    [0, 1].forEach((i) => ($('#pn' + i).onchange = (e) => { const v = e.target.value.trim(); if (v) { P[i].name = v; K.save(); } }));
    $$('[data-lv]').forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.lv.split('.'); P[+i].lv = Math.max(1, Math.min(10, Math.floor(P[+i].lv) + +d)); K.save(); K.sfx('tap'); K.routes.home(); }));
    $('#face').onchange = (e) => { S.face = e.target.checked; K.save(); };
    K.bindParent();
  };

  const med = (t) => `<b class="med">${t}</b>`;
  K.init({
    key: 'league', title: 'きょうだいリーグ', stable: [], dailyGoal: 3, dailyLabel: 'きょうの 3しょうぶ', rankLabel: 'チームの ランク', comboWord: 'れんぞく',
    defaults: { p: [{ name: 'おにいちゃん', lv: 5, w: 0, r: 0, x: 0 }, { name: 'いもうと', lv: 1, w: 0, r: 0, x: 0 }], face: false, games: 0, coop: 0, tossBest: 0 },
    praise: ['ナイス！', 'やった！', 'いいぞ！'], confetti: ['#e5383b', '#fff', '#ffb703', '#3a86ff', '#2a9d8f'],
    ranks: [[0, 'れんしゅうせい'], [40, 'ブロンズ'], [120, 'シルバー'], [300, 'ゴールド'], [600, 'プラチナ'], [1000, 'チャンピオン']],
    badges: [
      { id: 'g1', name: 'はじめての しょうぶ', icon: med('1'), test: (S) => S.games >= 1 }, { id: 'g10', name: '10かい あそんだ', icon: med('10'), test: (S) => S.games >= 10 }, { id: 'g50', name: '50かい あそんだ', icon: med('50'), test: (S) => S.games >= 50 },
      { id: 'c1', name: '玉入れ せいこう', icon: med('玉'), test: (S) => S.coop >= 1 }, { id: 'c10', name: '玉入れ 10かい', icon: med('籠'), test: (S) => S.coop >= 10 }, { id: 'w0', name: 'ひだりの かち 5かい', icon: med('赤'), test: (S) => S.p[0].w >= 5 }, { id: 'w1', name: 'みぎの かち 5かい', icon: med('白'), test: (S) => S.p[1].w >= 5 },
      { id: 'l0', name: 'レベル 7', icon: med('7'), test: (S) => Math.max(S.p[0].lv, S.p[1].lv) >= 7 }, { id: 'l1', name: 'ふたりとも レベル 3', icon: med('3'), test: (S) => Math.min(S.p[0].lv, S.p[1].lv) >= 3 }, { id: 'q200', name: 'あわせて 200もん', icon: med('200'), test: (S) => S.p[0].r + S.p[1].r >= 200 },
      { id: 's3', name: '3日 れんぞく', icon: med('三'), test: () => K.streakDays() >= 3 }, { id: 's7', name: '7日 れんぞく', icon: med('七'), test: () => K.streakDays() >= 7 },
    ],
    parentExtra: () => { const P = K.S.p; return `<section><h2>ふたりの記録</h2><div class="tblw"><table><thead><tr><th>名前</th><td>レベル</td><td>正解</td><td>まちがい</td><td>つなひきの勝ち</td></tr></thead><tbody>${P.map((p) => `<tr><th>${K.esc(p.name)}</th><td>${p.lv.toFixed(1)}</td><td>${p.r}</td><td>${p.x}</td><td>${p.w}</td></tr>`).join('')}</tbody></table></div><p class="pnote">玉入れの最高 ${K.S.tossBest}こ ／ 対戦・協力の回数 ${K.S.games}回</p></section>`; },
    about: `<p>きょうだい2人が1台のiPadで、それぞれのレベルの思考力パズルに同時に答えて勝負・協力するゲームです。</p><ul><li>レベルは1〜10。目安は、1〜3が年中〜年長、4〜6が小学1〜2年、7〜10が小学3〜4年の内容です。ホームの「−」「＋」でいつでも変えられます。</li><li>正解するとレベルが少し上がり、まちがえると少し下がります。大差がついた対戦のあとは、勝った人のレベルが上がり、負けた人は下がります。年の差があっても五分の勝負になるようにするためです。</li><li>パズルは9種類（じゅんばん、かず、なかまはずれ、かたち、きおく、大きさくらべ、つみき、やじるし、すいり）。文字をほとんど読まずに解けます。</li><li>まちがえると約1秒、その人の画面が止まります。あてずっぽうで連打しないためです。</li><li>iPadを横向きに置くと左右に、たて向きだと上下に分かれます。向かい合って座るときは「むかいあって すわる」をオンにしてください。</li></ul>`,
  });
})();
