{
/* ───── 選手の絵 ───── */
// [名前, 毛の色, 口まわりの色, 耳, 特ちょう]
const AN = [['クマの ドスン', '#8a5a35', '#e8c79c', 'round'], ['ウサギの ピョン', '#f4f0ee', '#ffffff', 'long'], ['ゾウの ノッシ', '#8fa3b8', '#8fa3b8', 'big', 'trunk'], ['ネコの シュッ', '#f0a44b', '#fff1d8', 'tri', 'whisk'], ['フクロウの ホウ', '#9a7650', '#f1dcb8', 'tuft', 'beak'], ['イヌの タタタ', '#d9b07a', '#fff4e0', 'flop'],
['サルの ヒョイ', '#a8693c', '#f3cfa6', 'side'], ['ウシの ドッカ', '#f7f5f1', '#f3b9b0', 'horn', 'patch'], ['ペンギンの ツルン', '#2d4270', '#ffffff', 'none', 'beak'], ['カエルの ケロ', '#5cb648', '#d6f0a8', 'none', 'frog'], ['キツネの コン', '#e47a32', '#ffffff', 'tri'], ['リスの カリ', '#b4683a', '#ffe6c4', 'round', 'cheek'],
['ブタの ブン', '#f5a9b0', '#ee8794', 'flop', 'snout'], ['トラの ガオ', '#f5a623', '#fff', 'round', 'stripe'], ['ゴリラの ドン', '#4b4f5c', '#a7a9b3', 'side'], ['ヒツジの フワ', '#fbf6ea', '#e9c9a4', 'flop', 'wool'], ['パンダの ゴロ', '#fbfbfb', '#fff', 'panda', 'mask'], ['カバの ズシン', '#9b86ab', '#c6b3d1', 'round', 'nose'],
['タヌキの ポン', '#8f7257', '#f0e0c6', 'round', 'mask'], ['コアラの ムギュ', '#9aa7b5', '#dfe6ec', 'big', 'nose'], ['シカの スラリ', '#c08a54', '#f7e3c6', 'antler'], ['オオカミの ビュン', '#7787a3', '#e9eef6', 'tri'], ['ライオンの ドーン', '#eeb64b', '#fff0cf', 'round', 'mane'], ['リュウの キラリ', '#35a79c', '#c9f3e2', 'antler', 'spike']];
const HX = { round: (c, m) => `<g fill="${c}"><circle cx="21" cy="36" r="13"/><circle cx="79" cy="36" r="13"/></g><g fill="${m}"><circle cx="21" cy="37" r="6"/><circle cx="79" cy="37" r="6"/></g>`,
  panda: () => HX.round('#2b2f3d', '#2b2f3d'), long: (c, m) => `<g fill="${c}" stroke="#b9b2c4" stroke-width="1.5"><ellipse cx="27" cy="24" rx="9" ry="24" transform="rotate(-14 27 24)"/><ellipse cx="73" cy="24" rx="9" ry="24" transform="rotate(14 73 24)"/></g><g fill="#f6b4bd"><ellipse cx="27" cy="25" rx="4" ry="16" transform="rotate(-14 27 24)"/><ellipse cx="73" cy="25" rx="4" ry="16" transform="rotate(14 73 24)"/></g>`,
  big: (c, m) => `<g fill="${c}"><ellipse cx="13" cy="54" rx="15" ry="21"/><ellipse cx="87" cy="54" rx="15" ry="21"/></g><g fill="#f3c3c8"><ellipse cx="13" cy="55" rx="8" ry="13"/><ellipse cx="87" cy="55" rx="8" ry="13"/></g>`,
  tri: c => `<path d="M14 48L16 16L42 34ZM86 48L84 16L58 34Z" fill="${c}"/><path d="M20 38L20 25L31 33ZM80 38L80 25L69 33Z" fill="#f3b3a3"/>`, tuft: c => `<path d="M18 44L14 18L40 32ZM82 44L86 18L60 32Z" fill="${c}"/>`,
  flop: c => `<g fill="${c}" stroke="rgb(0 0 0/.18)" stroke-width="2"><ellipse cx="14" cy="56" rx="9" ry="20" transform="rotate(12 14 56)"/><ellipse cx="86" cy="56" rx="9" ry="20" transform="rotate(-12 86 56)"/></g>`,
  side: (c, m) => `<g fill="${c}"><circle cx="14" cy="58" r="12"/><circle cx="86" cy="58" r="12"/></g><g fill="${m}"><circle cx="14" cy="58" r="6"/><circle cx="86" cy="58" r="6"/></g>`,
  horn: c => `<path d="M20 38Q4 34 8 14Q18 26 32 28ZM80 38Q96 34 92 14Q82 26 68 28Z" fill="#e6d3a5"/><g fill="#3a3d49"><ellipse cx="12" cy="52" rx="13" ry="7"/><ellipse cx="88" cy="52" rx="13" ry="7"/></g>`,
  antler: c => `<g fill="none" stroke="#8a6238" stroke-width="5" stroke-linecap="round"><path d="M28 34Q12 26 14 6M17 22L6 16M72 34Q88 26 86 6M83 22L94 16"/></g><g fill="${c}"><ellipse cx="13" cy="50" rx="11" ry="7"/><ellipse cx="87" cy="50" rx="11" ry="7"/></g>`, none: () => '' };
const head = (i, cap = '#d3202c', sad) => {
  const [, c, m, e, x] = AN[i], spk = x === 'mane' ? rp(12, k => `<circle cx="${(50 + 37 * Math.cos(k * Math.PI / 6)).toFixed(1)}" cy="${(58 + 34 * Math.sin(k * Math.PI / 6)).toFixed(1)}" r="12" fill="#a8582a"/>`) : x === 'wool' ? rp(12, k => `<circle cx="${(50 + 33 * Math.cos(k * Math.PI / 6)).toFixed(1)}" cy="${(57 + 29 * Math.sin(k * Math.PI / 6)).toFixed(1)}" r="11" fill="${c}"/>`) : '';
  const eye = x === 'frog' ? [30, 70, 44] : [35, 65, 58];
  return `${spk}${HX[e](c, m)}<ellipse cx="50" cy="60" rx="36" ry="32" fill="${x === 'wool' ? m : c}"/>
  ${x === 'patch' ? '<path d="M62 32Q88 38 84 64Q68 72 60 56Z" fill="#3a3d49"/>' : ''}${x === 'stripe' ? '<path d="M15 56L28 60L15 65ZM17 70L29 71L21 78ZM85 56L72 60L85 65ZM83 70L71 71L79 78Z" fill="#3b2b20"/>' : ''}
  ${x === 'mask' ? `<g fill="${e === 'panda' ? '#2b2f3d' : '#4d3a2c'}"><ellipse cx="34" cy="60" rx="11" ry="9" transform="rotate(-24 34 60)"/><ellipse cx="66" cy="60" rx="11" ry="9" transform="rotate(24 66 60)"/></g>` : ''}
  <ellipse cx="50" cy="74" rx="${x === 'nose' && i === 17 ? 28 : 19}" ry="14" fill="${m}"/>
  ${x === 'frog' ? '<g fill="#5cb648"><circle cx="30" cy="42" r="13"/><circle cx="70" cy="42" r="13"/></g>' : ''}
  <g><circle cx="${eye[0]}" cy="${eye[2]}" r="7" fill="#fff"/><circle cx="${eye[1]}" cy="${eye[2]}" r="7" fill="#fff"/><circle cx="${eye[0] + 1.5}" cy="${eye[2]}" r="4.4" fill="#17224a"/><circle cx="${eye[1] - 1.5}" cy="${eye[2]}" r="4.4" fill="#17224a"/><circle cx="${eye[0] + 3}" cy="${eye[2] - 2}" r="1.5" fill="#fff"/><circle cx="${eye[1]}" cy="${eye[2] - 2}" r="1.5" fill="#fff"/></g>
  <g fill="#f08a7e" opacity=".55"><circle cx="24" cy="71" r="${x === 'cheek' ? 8 : 5}"/><circle cx="76" cy="71" r="${x === 'cheek' ? 8 : 5}"/></g>
  ${x === 'beak' ? '<path d="M41 65H59L50 78Z" fill="#f7a823"/>' : x === 'trunk' ? `<path d="M43 64H57V84Q57 94 68 91" fill="none" stroke="#7c91a8" stroke-width="13" stroke-linecap="round"/>` : x === 'snout' ? '<ellipse cx="50" cy="70" rx="13" ry="9" fill="#ee8794"/><circle cx="45" cy="70" r="2.6" fill="#8a3a47"/><circle cx="55" cy="70" r="2.6" fill="#8a3a47"/><path d="M44 83Q50 87 56 83" fill="none" stroke="#17224a" stroke-width="2.5" stroke-linecap="round"/>' : `<ellipse cx="50" cy="67" rx="${x === 'nose' ? 8 : 5}" ry="${x === 'nose' ? 8 : 3.8}" fill="#33283a"/><path d="M42 77Q50 ${sad ? 72 : 85} 58 77" fill="none" stroke="#33283a" stroke-width="2.8" stroke-linecap="round"/>`}
  ${x === 'whisk' ? '<path d="M8 68L24 70M8 78L25 76M92 68L76 70M92 78L75 76" stroke="#8a5a2a" stroke-width="2"/>' : ''}
  <path d="M${x === 'frog' ? '24 30Q28 10 50 10Q72 10 76 30' : '18 44Q18 18 50 18Q82 18 82 44'}Q50 ${x === 'frog' ? 24 : 34} ${x === 'frog' ? '24 30' : '18 44'}Z" fill="${cap}"/><path d="M${x === 'frog' ? '34 28Q56 18 88 32Q62 34 34 28' : '32 38Q58 28 96 45Q64 48 32 38'}Z" fill="${cap}"/><path d="M${x === 'frog' ? '34 28Q56 18 88 32Q62 34 34 28' : '32 38Q58 28 96 45Q64 48 32 38'}Z" fill="#000" opacity=".22"/><circle cx="50" cy="${x === 'frog' ? 17 : 26}" r="4.5" fill="#fff"/>`;
};
const face = (i, cap) => `<svg viewBox="0 0 100 100" width="52" height="52" aria-hidden="true">${head(i, cap)}</svg>`;
const body = (i, cap, o = {}) => `<svg viewBox="-14 0 ${o.bat ? 138 : 128} 158" aria-hidden="true"${o.flip ? ' style="transform:scaleX(-1)"' : ''}><ellipse cx="50" cy="153" rx="38" ry="5" fill="#000" opacity=".2"/>
<path d="M36 122L30 148H45L50 128L55 148H70L64 122Z" fill="#eef1f8"/><path d="M27 146H46V154H24ZM54 146H73L76 154H54Z" fill="#17224a"/><path d="M30 92Q50 84 70 92L68 128H32Z" fill="#fff"/><path d="M58 90L70 92L68 128H58Z" fill="#dfe5f2"/><path d="M48 90H53V128H48Z" fill="${cap}"/><path d="M32 121H68V127H32Z" fill="#17224a"/>
${o.bat ? `<g class="swing" style="transform-origin:78px 104px"><path d="M80 106L104 34Q110 22 117 30Q120 34 116 40L86 108Z" fill="#e2b06b"/><path d="M80 106L86 108L90 98L84 95Z" fill="#7a4a2a"/><path d="M31 95Q46 118 78 106M68 94Q80 98 82 104" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><circle cx="81" cy="105" r="8" fill="${AN[i][1]}"/></g>` : `<path d="M32 96Q14 104 16 118M68 96Q86 92 90 78" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><circle cx="16" cy="121" r="9" fill="#8a4a24"/><circle cx="91" cy="75" r="7" fill="${AN[i][1]}"/>`}
${head(i, cap, o.sad)}</svg>`;
const dia = (b, size = 46) => { const on = k => b >= k ? 'var(--sun)' : 'var(--key)'; const p = [[38, 22], [22, 6], [6, 22], [22, 38]]; return `<svg viewBox="0 0 44 44" width="${size}" height="${size}" role="img" aria-label="${b === 4 ? 'ホームイン' : b ? b + 'るい' : 'まだ'}"><path d="M22 38L38 22L22 6L6 22Z" fill="none" stroke="var(--clay)" stroke-width="3"/>${p.map(([x, y], i) => `<path d="M${x} ${y - 6}l6 6l-6 6l-6-6Z" fill="${on(i + 1)}" stroke="var(--ink)" stroke-width="1.6"/>`).join('')}</svg>`; };
const bases = b => { const c = k => k ? '#ffd02e' : '#0c2821'; return `<svg viewBox="0 0 44 36" width="48" height="40" role="img" aria-label="ランナー"><g stroke="#f6f7ee" stroke-width="2"><path d="M22 3l8 8l-8 8l-8-8Z" fill="${c(b[1])}"/><path d="M10 15l8 8l-8 8l-8-8Z" fill="${c(b[2])}"/><path d="M34 15l8 8l-8 8l-8-8Z" fill="${c(b[0])}"/></g></svg>`; };
const field = (home) => `<svg class="bg" viewBox="0 0 640 400" preserveAspectRatio="xMidY${home ? 'Mid' : 'Max'} slice" aria-hidden="true"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient></defs><rect width="640" height="400" fill="url(#sk)"/>
<g class="cl"><path d="M-20 150Q-10 112 34 118Q52 84 98 100Q140 92 146 130Q176 134 170 156H-20ZM478 128Q486 98 520 106Q540 74 584 92Q628 88 634 122Q664 126 660 148H478Z"/></g>
<g><path d="M96 230V96M544 230V96" stroke="var(--c5)" stroke-width="7"/><path d="M66 70H126V104H66ZM514 70H574V104H514Z" fill="var(--c6)"/>${rp(12, i => `<circle cx="${(i < 6 ? 76 : 524) + i % 3 * 20}" cy="${79 + (Math.floor(i / 3) % 2) * 16}" r="6.5" fill="var(--c7)"/>`)}</g>
<path d="M0 176Q320 128 640 176V262H0Z" fill="var(--c8)"/><path d="M0 206Q320 160 640 206V262H0Z" fill="var(--c9)"/>
${rp(96, i => { const x = (i * 6.7) % 640, r = i % 3, y = 188 + r * 17 - 46 * Math.sin(Math.PI * x / 640) + (i % 2) * 3; return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="5.5" fill="${['#ffd02e', '#fff', '#ff8a70', '#9fd4ff', '#ffc9a0'][i % 5]}"/>`; })}
<path d="M0 232Q320 188 640 232V262H0Z" fill="#12382e"/><path d="M0 236Q320 192 640 236" fill="none" stroke="#ffd02e" stroke-width="4"/>
<path d="M0 252Q320 212 640 252V400H0Z" fill="var(--grass)"/><g fill="var(--grass2)"><path d="M0 268Q320 230 640 268V286Q320 250 0 286ZM0 310Q320 276 640 310V336Q320 304 0 336ZM0 366Q320 338 640 366V400H0Z"/></g>
${home ? '<path d="M320 262L560 344L320 440L80 344Z" fill="var(--clay)"/><path d="M320 286L484 344L320 412L156 344Z" fill="var(--grass)"/><path d="M320 254l16 8l-16 8l-16-8ZM548 336l18 9l-18 9l-18-9ZM92 336l18 9l-18 9l-18-9Z" fill="#fff"/><ellipse cx="320" cy="340" rx="34" ry="11" fill="var(--clay)"/>' : '<path d="M0 350Q170 318 280 352Q320 366 330 400H0Z" fill="var(--clay)"/><path d="M0 362Q150 336 306 366" fill="none" stroke="#fff" stroke-width="4"/><ellipse cx="500" cy="336" rx="92" ry="17" fill="var(--clay)"/>'}</svg><style>.cl{fill:var(--c10)}</style>`;

/* ───── ほぞん ───── */
const KEY = 'sansu-stadium-1', IV = [1, 3, 7, 14, 30], app = document.getElementById('app');
const day = (d = new Date()) => Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5);
const TEAMS = [['カミナリーズ', '#d3202c'], ['ホシゾラーズ', '#1f5fc4'], ['ドングリーズ', '#9a5a22'], ['ナミノリーズ', '#12858c'], ['ヒマワリーズ', '#d98a00'], ['オニギリーズ', '#7a3fa0']];
const RIV = [['どろんこモグモグ', 17], ['ぴょんぴょこだん', 1], ['はらぺこブーブー', 12], ['すいすいペンペン', 8], ['ゆうやけコンコン', 10], ['ジャングルドン', 14], ['もふもふメーメー', 15], ['まんげつウルフ', 21], ['ごろごろパンパン', 16], ['ガオガオたいそう', 13], ['たてがみキングス', 22], ['にじいろリュウ', 23]];
const fresh = () => ({ ep: 1, t: 0, team: -1, sk: {}, days: {}, win: 0, lose: 0, tie: 0, hc: 0, best: 0, fx: {}, act: { d: 0, l: [] }, snd: 1, all: 0 });
let S = fresh(), G = null, V = 'home', timers = [];
const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const save = () => { S.t = Date.now(); ls.set(KEY, S); };
const keepG = () => { if (G && ['game', 'train'].includes(G.m)) ls.set(KEY + '-g', G.ph !== 'end' ? { G, t: Date.now() } : null); };

/* ───── 学習のしくみ ───── */
const st = id => S.sk[id] || (S.sk[id] = { b: 0, st: 0, iv: 0, due: 0, n: 0, ok: 0, d3: 0, h: [], t: 0 });
const bb = id => S.sk[id] ? S.sk[id].b : 0;
const open = i => S.all || i < SK.filter(k => bb(k.id) >= 2).length + 3 || bb(SK[i].id) > 0;
const due = id => bb(id) > 0 && st(id).due <= day();
const today = () => S.days[day()] || (S.days[day()] = { q: 0, ok: 0, s: 0 });
let last = Date.now();
const tick = ok => { const d = today(), n = Date.now(); d.q++; if (ok) d.ok++; d.s += Math.min(90, (n - last) / 1000 | 0); last = n; };
// 結果: 2=1回で自力, 1=ヒントや2回目で, 0=アウト。塁が動いたら動きを返す
const rec = (id, lv, r) => {
  const s = st(id), D = day(), b0 = s.b; s.n++; if (r === 2) s.ok++; s.h = [...s.h, r].slice(-10); s.t = Date.now(); tick(r === 2);
  if (r === 2) { s.st = Math.max(0, s.st) + 1; const isDue = s.due <= D;
    if (s.b < 3 && s.st >= 2 && lv >= s.b) { s.b++; s.st = 0; if (s.b === 3) { s.d3 = D; s.iv = 1; s.due = D + 2; } else s.due = D + 1; }
    else if (s.b === 3 && isDue && D - s.d3 >= 2 && lv >= 2) { s.b = 4; s.iv = 2; s.due = D + IV[2]; }
    else if (isDue) { if (s.b >= 3) s.iv = Math.min(4, s.iv + 1); s.due = D + (s.b >= 3 ? IV[s.iv] : 1); } }
  else if (r === 1) { s.st = 0; s.due = Math.min(s.due > D ? s.due : D + 1, D + 1); }
  else { s.st = Math.min(0, s.st) - 1; s.iv = Math.max(0, s.iv - 1); s.due = D + 1; if (s.st <= -2 && s.b > 1 && s.b < 4) { s.b--; s.st = 0; } }
  save(); return s.b - b0;
};
// 計算の事実(九九など)は1つずつ強さを覚え、弱いものほど多く出す
const facts = () => {
  const f = []; for (let a = 2; a <= 9; a++) for (let b = 2; b <= 9; b++) { if (a + b > 10) f.push([`${a} + ${b}`, a + b, `${a}+${b}`], [`${a + b} − ${a}`, b, `${a + b}-${a}`]); }
  if (bb('kuk') > 0) for (let a = 2; a <= 9; a++) for (let b = 2; b <= 9; b++) if (a <= 5 || bb('kuk') > 1) f.push([`${a} × ${b}`, a * b, `${a}x${b}`], [`${a} × ${b}`, a * b, `${a}x${b}`]);
  if (bb('div') > 0) for (let a = 2; a <= 9; a++) for (let b = 2; b <= 9; b++) f.push([`${a * b} ÷ ${a}`, b, `${a * b}/${a}`]);
  return f; };
const pickF = no => { const f = facts().filter(x => x[2] !== no), w = f.map(x => { const s = S.fx[x[2]]; return s ? .4 + s.w * 2 : 1; }); let r = Math.random() * w.reduce((a, b) => a + b); return f[Math.max(0, w.findIndex(v => (r -= v) < 0))]; };
const recF = (k, ok, ms) => { const s = S.fx[k] || (S.fx[k] = { n: 0, w: 1 }); s.n++; s.w = ok ? Math.max(0, +(s.w * .6 - (ms < 4000 ? .1 : -.25)).toFixed(2)) : Math.min(4, +(s.w + 1.5).toFixed(2)); tick(ok); save(); };
const mark = m => { const d = day(); if (S.act.d !== d) S.act = { d, l: [] }; S.act.l.push(m); save(); };
const acts = () => S.act.d === day() ? S.act.l : [];
// つぎに やること を 1つに しぼる
const next = () => {
  const tr = SK.filter(k => bb(k.id) > 0), fr = SK.filter((k, i) => open(i) && !bb(k.id)), l = acts(), z = l[l.length - 1], d = tr.filter(k => due(k.id)).length, weak = tr.filter(k => bb(k.id) === 1).length;
  if (fr.length && (tr.length < 2 || (z === 'game' || z === 'knock') && (weak < 5 || SK.indexOf(fr[0]) < tr.length))) return { m: 'train', id: fr[0].id, t: 'とっくんで なかまを ふやす', w: `あたらしい わざ「${fr[0].n}」` };
  if (z === 'game' && l.length % 3 === 2) return { m: 'knock', t: '60びょう ノック', w: '計算を はやく 正しく' };
  return { m: 'game', t: 'しあいを はじめる', w: d ? `ふくしゅうの 日が 来た わざが ${d}つ` : 'いろいろな わざを まぜて うつ' };
};
const run = n => n.m === 'train' ? train(n.id) : n.m === 'knock' ? knock() : game();

/* ───── 音 ───── */
let ac; const snd = k => { if (!S.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime;
  const tone = (f, a, d, y = 'triangle', v = .16) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = y; o.frequency.value = f; g.gain.setValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.001, t + a + d); o.connect(g).connect(ac.destination); o.start(t + a); o.stop(t + a + d); };
  const noise = (a, d, f, v) => { const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / q.length); n.buffer = b; const l = ac.createBiquadFilter(), g = ac.createGain(); l.type = 'bandpass'; l.frequency.value = f; g.gain.value = v; n.connect(l).connect(g).connect(ac.destination); n.start(t + a); };
  if (k === 'hit') { noise(0, .05, 2400, 1.2); tone(900, 0, .07, 'square', .1); noise(.15, .8, 900, .16); } if (k === 'hr') { noise(0, .05, 2400, 1.2); noise(.1, 1.8, 900, .3); [523, 659, 784, 1047].forEach((f, i) => tone(f, .15 + i * .13, .3)); }
  if (k === 'ok') { tone(784, 0, .1); tone(1047, .08, .16); } if (k === 'no') tone(220, 0, .22, 'sine', .2); if (k === 'win') [523, 523, 523, 698, 880, 784, 1047].forEach((f, i) => tone(f, i * .15, .3)); } catch {} };

/* ───── 画面の部品 ───── */
const H = {}; let hid = 0; const on = f => { const k = 'h' + hid++; H[k] = f; return `data-h="${k}"`; };
const draw = (html, cls = '') => { app.className = cls; app.innerHTML = html; const u = new Set([...app.querySelectorAll('[data-h]')].map(e => e.dataset.h)); for (const k in H) if (!u.has(k)) delete H[k]; };
app.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b && !b.disabled && H[b.dataset.h]) H[b.dataset.h](b); });
const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
const clear = () => { timers.forEach(clearTimeout); timers = []; };
const nav = () => { const I = [['home', 'グラウンド', home], ['train', 'とっくん', map], ['cards', 'なかま', cards], ['parent', 'おうちの人', parent]]; return `<nav><div>${I.map(([k, n, f]) => `<button ${on(f)}${V === k ? ' aria-current="page"' : ''}>${n}</button>`).join('')}</div></nav>`; };
const cap = () => TEAMS[Math.max(0, S.team)][1];
const page = (v, t, p, h) => { clear(); G = null; V = v; draw(`<div class="top"><div class="wrap"><h2>${t}</h2><p>${p}</p></div></div><div class="wrap page">${h}</div>${nav()}`); scrollTo(0, 0); };

/* ───── グラウンド(ホーム) ───── */
function home() {
  clear(); G = null; V = 'home';
  if (S.team < 0) return hello();
  const tr = SK.map((k, i) => [k, i]).filter(([k]) => bb(k.id) > 0), mates = (tr.length ? tr.slice(-3) : [[0, 0]]).map(x => x[1]), n = next(), l = acts(), sv = ls.get(KEY + '-g'), re = sv && Date.now() - sv.t < 36e5 * 20 ? sv.G : null;
  draw(`<div class="sta">${field(1)}<div class="sign"><h1>さんすうスタジアム</h1><p>${TEAMS[S.team][0]}　${S.win}しょう ${S.lose}はい ${S.tie}ひきわけ</p></div><div class="mates">${mates.map(i => body(i, cap(), { bat: i === mates[1] || mates.length < 2 })).join('')}</div></div>
  <div class="wrap home">
  ${re ? `<button class="go" ${on(() => { G = re; V = 'play'; last = Date.now(); resume(); })}>つづきから<small>${re.m === 'game' ? 'しあいの とちゅう' : 'とっくんの とちゅう'}</small></button>` : `<button class="go" ${on(() => run(n))}>${n.t}<small>${n.w}</small></button>`}
  <div class="menu"><button class="sub" ${on(game)}${tr.length ? '' : ' disabled'}><b>しあい</b><span>まぜて うつ</span></button><button class="sub" ${on(map)}><b>とっくん</b><span>わざを おぼえる</span></button><button class="sub" ${on(knock)}><b>ノック</b><span>さい高 ${S.best}本</span></button></div>
  <div class="panel today"><div><b>今日の れんしゅう</b><br><span style="font-size:14px;color:var(--soft)">${l.length >= 3 ? 'たっせい！ つづきは 明日が いちばん みにつくよ' : `あと ${3 - l.length}つで たっせい`}</span></div><div class="lamps" role="img" aria-label="3つのうち${Math.min(3, l.length)}つ">${rp(3, i => `<i class="${i < l.length ? 'on' : ''}"></i>`)}</div></div>
  </div>${nav()}`); scrollTo(0, 0);
}
function hello() {
  let pick = 0; const show = () => { draw(`<div class="sta" style="height:clamp(250px,40vh,360px)">${field(1)}<div class="sign"><h1>さんすうスタジアム</h1><p>計算して うつ、野きゅうの さんすう</p></div><div class="mates">${[0, 3, 1].map((i, k) => body(i, TEAMS[pick][1], { bat: k === 1 })).join('')}</div></div>
  <div class="wrap home"><h2 style="color:#fff;font-size:22px">チームを えらぼう</h2><div class="tl">${TEAMS.map((t, i) => `<button aria-pressed="${i === pick}" ${on(() => { pick = i; show(); })}><svg viewBox="8 8 92 48" aria-hidden="true"><path d="M18 44Q18 18 50 18Q82 18 82 44Q50 34 18 44Z" fill="${t[1]}"/><path d="M32 38Q58 28 96 45Q64 48 32 38Z" fill="${t[1]}"/><path d="M32 38Q58 28 96 45Q64 48 32 38Z" opacity=".25"/><circle cx="50" cy="26" r="4.5" fill="#fff"/></svg>${t[0]}</button>`).join('')}</div>
  <button class="go" ${on(() => { S.team = pick; save(); test(); })}>入だんテストを うける<small>とける ところまで。どこから はじめるか きまるよ</small></button>
  <button class="sub" ${on(() => { S.team = pick; save(); home(); })}>テストを しないで はじめから</button></div>`); }; show();
}

/* ───── もんだい画面(しあい・とっくん・テスト共通) ───── */
const board = () => { const r = (n, a, me) => `<tr><td>${n}</td>${[0, 1, 2].map(i => `<td class="${G.inn === i && (G.half === 'a') === me ? 'now' : ''}">${a[i] ?? ''}</td>`).join('')}<td>${a.reduce((x, y) => x + (y || 0), 0)}</td></tr>`; return `<table><tr><td></td><td>1</td><td>2</td><td>3</td><td>計</td></tr>${r(RIV[G.rv][0], G.op, false)}${r(TEAMS[S.team][0], G.me, true)}</table>`; };
const headr = () => G.m === 'knock' ? '<div style="font-size:18px">60びょう ノック</div><span></span>' : G.m === 'game' ? `${board()}${bases(G.bs)}` : `<div style="font-size:16px;line-height:1.35">${G.m === 'test' ? '入だんテスト' : SK.find(k => k.id === G.sk).n}<br><span style="font-size:14px">${G.m === 'test' ? `${Math.min(G.i + 1, 8)}もん目` : G.ph === 'q' ? `${G.i + 1} / 5もん` : 'コーチの お手本'}</span></div><span></span>`;
const shell = (scene, mid, pad, c = '') => { draw(`<div class="bd"><div class="wrap">${headr()}<button class="x" ${on(quit)}>やめる</button></div></div><div class="sc">${field()}${scene}<div class="bl" id="bl"></div><div class="cry" id="cry" aria-live="polite"></div></div><div class="qa ${c}" id="qa"><div class="wrap">${mid}</div></div>${pad ? `<div class="pad"><div class="wrap">${pad}</div></div>` : ''}`, 'play'); };
const wide = (t, f) => `<button class="w" ${on(f)}>${t}</button>`;
const digits = (hit) => `${[1, 2, 3, 4, 5].map(n => `<button ${on(() => key(n))}>${n}</button>`).join('')}<button class="del" ${on(() => key('del'))}>けす</button>${[6, 7, 8, 9, 0].map(n => `<button ${on(() => key(n))}>${n}</button>`).join('')}${hit ? `<button class="hit" ${on(() => key('ok'))}>うつ!</button>` : '<span></span>'}`;
function quit() { const g = G; clear(); if (g.m === 'test') return finTest(); keepG(); G = null; home(); }
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cry = (t, c) => { const e = document.getElementById('cry'); if (e) { e.innerHTML = t; e.style.color = c || '#fff'; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); } };
const fly = (dx, dy, ms, from = 0) => { const b = document.getElementById('bl'); if (!b || still) return; b.animate(from ? [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: `translate(${dx}px,${dy}px)` }] : [{ opacity: 1, transform: `translate(${-innerWidth * .45}px,10px)` }, { opacity: 1, transform: `translate(${dx * .4}px,${dy}px) scale(1.5)`, offset: .5 }, { opacity: 0, transform: `translate(${dx}px,${dy * .6}px) scale(.4)` }], { duration: ms, easing: 'ease-out' }); };
const swing = () => { const s = document.querySelector('.swing'); if (s && !still) s.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(110deg)' }, { transform: 'rotate(120deg)' }], { duration: 320, fill: 'forwards', easing: 'ease-in' }); };
const LV = ['', 'まっすぐ', 'カーブ', 'まきゅう'], HN = ['', 'ヒット！', 'ツーベース！', '', 'ホームラン！'];

function ask(id, lv) { G.p = make(id, lv); G.in = G.p.a.map(() => ''); G.cur = 0; G.k = 0; G.hn = 0; G.msg = ''; G.done = 0; keepG(); ques(); fly(-Math.min(innerWidth, 560) * .42, 22, 450, 1); }
function ques() {
  const p = G.p, i = SK.findIndex(k => k.id === p.sk), t = G.m === 'test';
  const sc = `<div class="bat">${body(i, cap(), { bat: 1 })}</div><div class="pit">${body(G.m === 'game' ? RIV[G.rv][1] : 4, G.m === 'game' ? '#2b2f3d' : cap(), { flip: 1 })}</div>`;
  const an = p.c ? '' : `<div class="an">${p.f.map((f, j) => `${f.p ? `<span>${f.p}</span>` : ''}<button aria-label="答えの らん ${j + 1}" class="${j === G.cur && !G.done ? 'cur' : ''}" ${on(() => { G.cur = j; ques(); })}>${G.in[j] || (p.f.length < 2 || j === G.cur ? '' : '')}</button>${f.u ? `<span>${f.u}</span>` : ''}`).join('')}</div>`;
  const hint = (G.hn ? `<div class="hint"><b class="d">${G.msg ? 'コーチの ひとこと' : 'ヒント'}</b>${G.msg ? `<p>${G.msg}</p>` : ''}<p>${p.h[0]}</p>${p.hf ? `<div class="fig">${p.hf}</div>` : ''}${G.hn > 1 ? `<p>${p.h[1]}</p>` : ''}</div>` : '');
  const out = G.done === 'out' ? `<div class="hint"><b class="d">答えは ${p.c ? p.c[p.a[0]] : p.a.map((a, j) => (p.f[j].p || '') + a + (p.f[j].u || '')).join(' ')}</b><p>${p.ex}</p>${p.hf ? `<div class="fig">${p.hf}</div>` : ''}<p>後で もう一ど チャンスが 来るよ。</p></div>` : '';
  const pad = G.done === 'out' ? wide('わかった。つぎへ', step) : G.done ? wide('つぎへ', step) : p.c ? p.c.map((c, j) => `<button class="${p.c.length > 4 ? 'c3' : 'c2'}" ${on(() => judge([j]))}>${c}</button>`).join('') : digits(1);
  const y = document.getElementById('qa')?.scrollTop || 0;
  shell(sc, `<div class="meta"><span>${G.m === 'game' ? `${G.outs}アウト　${LV[p.lv]}` : t ? 'わからなかったら「パス」' : LV[p.lv]}</span><span class="st" role="img" aria-label="ストライク${G.k}">${t ? '' : 'S ' + rp(3, j => `<i class="${j < G.k ? 'on' : ''}"></i>`)}</span>${G.done ? '' : t ? `<button class="sub" style="padding:6px 14px;background:var(--key)" ${on(() => judge(null))}>パス</button>` : G.hn < 2 ? `<button class="sub" style="padding:6px 14px;background:var(--key)" ${on(() => { G.hn++; G.msg = ''; keepG(); ques(); })}>${G.hn ? 'もっと ヒント' : 'ヒント'}</button>` : ''}</div>
  <div class="q${p.x ? ' x1' : ''}">${p.q}</div>${p.fig ? `<div class="fig">${p.fig}</div>` : ''}${an}${out || hint}`, pad);
  const q = document.getElementById('qa'); q.scrollTop = y;
  if (G.show) { G.show = 0; const h = q.querySelector('.hint'); h && h.scrollIntoView({ block: 'nearest' }); }
}
function key(k) {
  if (!G) return; if (G.fact) return keyF(k); if (!G.p || G.done || G.p.c) return;
  if (k === 'del') { if (!G.in[G.cur] && G.cur) G.cur--; G.in[G.cur] = G.in[G.cur].slice(0, -1); return ques(); }
  if (k === 'ok') { const e = G.in.findIndex(v => v === ''); if (e >= 0) { G.cur = e; return ques(); } return judge(G.in.map(Number)); }
  if (G.in[G.cur].length < 5) G.in[G.cur] = G.in[G.cur] === '0' ? '' + k : G.in[G.cur] + k; ques();
}
addEventListener('keydown', e => { if (!G || e.metaKey || e.ctrlKey) return; if (/^\d$/.test(e.key)) key(+e.key); else if (e.key === 'Backspace') key('del'); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { if (G.done) step(); else key('ok'); } });
function judge(v) {
  const p = G.p, ok = v && v.every((x, i) => x === p.a[i]);
  if (G.m === 'test') { tick(ok); snd(ok ? 'ok' : 'no'); G.r.push([p.sk, ok]); G.miss += ok ? 0 : 1; G.done = 1; ques(); cry(ok ? 'ナイス！' : 'ドンマイ！', ok ? '#ffd02e' : '#fff'); if (ok) swing(); return later(step, 900); }
  if (ok) {
    const first = !G.k && !G.hn, b = G.m === 'game' ? (first ? [0, 1, 2, 4][p.lv] : 1) : 0, up = rec(p.sk, p.lv, first ? 2 : 1); G.done = 1; G.res.push([p.sk, first ? 2 : 1, up]);
    if (G.m === 'game') { const run = adv(b); G.me[G.inn] = (G.me[G.inn] || 0) + run; ques(); cry(`${HN[b]}${run ? `<br>${run}点 入った！` : ''}`, b > 1 ? '#ffd02e' : '#fff'); snd(b === 4 ? 'hr' : 'hit'); }
    else { if (first) { G.good++; G.up++; } else G.up = 0; G.ok++; ques(); cry(first ? 'ナイスバッティング！' : 'ねばって うった！', '#ffd02e'); snd('hit'); }
    swing(); fly(b > 1 || !b ? 90 : 20, b === 4 ? -170 : -80, 900); return later(step, b === 4 ? 1900 : 1400);
  }
  const m = p.m.find(x => x[0] === v[0]); G.k++; G.msg = m ? m[1] : ''; snd('no');
  if (G.k >= 3) { const up = rec(p.sk, p.lv, 0); G.res.push([p.sk, 0, up]); G.done = 'out'; G.up = 0; if (G.m === 'game') { G.outs++; G.retry.push([p.sk, G.tot + 2]); } keepG(); ques(); document.getElementById('qa').querySelector('.hint').scrollIntoView({ block: 'nearest' }); return cry('アウト'); }
  G.hn = Math.max(G.hn, G.k); if (p.c) G.in = ['']; else { G.in = p.a.map((a, i) => p.a.length > 1 && v[i] === a ? '' + a : ''); G.cur = G.in.indexOf(''); } G.show = 1; keepG(); ques(); cry(G.k === 1 ? 'ファウル！<br>もう一回' : 'ツーストライク<br>ヒントを 見よう');
}
const adv = b => { let r = 0, n = [0, 0, 0]; if (b === 4) { r = 1 + G.bs.reduce((x, y) => x + y); } else { G.bs.forEach((o, i) => { if (o) { const t = i + 2; t >= 3 ? r++ : n[t] = 1; } }); n[b - 1] = 1; } G.bs = n; return r; };
function step() { clear(); if (!G) return; if (G.m === 'game') { G.tot++; G.ab++; if (G.ab >= 4 || G.outs >= 3) return endHalf(); return bat(); } if (G.m === 'train') return stepT(); G.i++; askT(); }

/* ───── しあい ───── */
function game() {
  clear(); V = 'play'; last = Date.now(); if (!SK.some(k => bb(k.id) > 0)) return train(SK[0].id);
  G = { m: 'game', rv: (S.win + S.lose + S.tie) % 12, inn: 0, half: 'd', op: [S.hc || null], me: [], bs: [0, 0, 0], outs: 0, ab: 0, tot: 0, used: {}, retry: [], res: [], str: 0, ph: 'intro', fq: [], df: 0 };
  const r = RIV[G.rv]; shell(`<div class="bat">${body(SK.findIndex(k => bb(k.id) > 0), cap(), { bat: 1 })}</div><div class="pit">${body(r[1], '#2b2f3d', { flip: 1 })}</div>`,
    `<h2 class="big">あいては<br>${r[0]}！</h2><p class="ct" style="margin-top:10px;font-size:18px">${S.hc ? `つよい！ ${S.hc}点 リードされて スタート。ぎゃくてん しよう。` : '3回まで。先に まもって、後から うつよ。'}</p>`, wide('プレイボール！', () => { G.df = 0; G.ph = 'q'; defend(); }), 'mid');
}
function defend() { G.half = 'd'; G.bs = [0, 0, 0]; G.op[G.inn] = G.op[G.inn] || 0; nextF(); }
function nextF() { const q = G.df > 0 && G.fq.length && G.fq[0] !== G.fact ? G.fq.shift() : pickF(G.fact && G.fact[2]); G.fact = q; G.in = ['']; G.lock = 0; G.t0 = Date.now(); keepG(); viewF(); }
function viewF(msg) {
  const k = G.m === 'knock'; shell(`<div class="bat">${body(RIV[G.rv][1], '#2b2f3d', { bat: 1 })}</div><div class="pit">${body(SK.findIndex(x => bb(x.id) > 0) < 0 ? 0 : SK.findIndex(x => bb(x.id) > 0), cap(), { flip: 1 })}</div>`,
    `<div class="meta"><span>${k ? `とった 数 ${G.n}` : `まもり　あと ${3 - G.df}人`}</span><span>${k ? '' : '正しく 答えて アウトに しよう'}</span></div>${k ? `<div class="bar"><i id="tb"></i></div>` : ''}<div class="q x1">${G.fact[0]}</div><div class="an"><button class="cur" aria-label="答え">${G.in[0]}</button></div>${msg ? `<p class="ct" style="margin-top:8px;font-size:19px">${msg}</p>` : ''}`, digits(0), 'mid');
  if (k) bar();
}
function keyF(k) {
  if (G.lock || k === 'ok') return; if (k === 'del') G.in[0] = G.in[0].slice(0, -1); else G.in[0] += k; const [q, a, id] = G.fact;
  if (G.in[0].length < ('' + a).length) return viewF(); const ok = +G.in[0] === a, kn = G.m === 'knock'; G.lock = 1; recF(id, ok, Date.now() - G.t0);
  snd(ok ? 'ok' : 'no'); if (!ok) G.fq.push(G.fact);
  if (kn) { if (ok) G.n++; else G.ng.push(`${q} = ${a}`); viewF(ok ? '' : `${q} = <b>${a}</b>`); return later(() => { if (Date.now() < G.end) nextF(); else endK(); }, ok ? 120 : 1300); }
  G.df++; if (!ok) G.op[G.inn]++; viewF(ok ? '' : `${q} = <b>${a}</b>`); cry(ok ? 'アウト！' : 'うたれた…<br>1点', ok ? '#ffd02e' : '#fff');
  later(() => { if (G.df >= 3) { G.fact = null; G.half = 'a'; G.ab = 0; G.outs = 0; G.me[G.inn] = 0; plan(); } else nextF(); }, ok ? 750 : 1900);
}
function plan() {
  G.ph = 'plan'; keepG(); const go = s => () => { G.str = s; G.ph = 'q'; bat(); }, me = G.me.reduce((a, b) => a + (b || 0), 0), op = G.op.reduce((a, b) => a + (b || 0), 0);
  shell(`<div class="bat">${body(SK.findIndex(k => bb(k.id) > 0), cap(), { bat: 1 })}</div>`, `<h2 style="font-size:23px">${G.inn + 1}回の こうげき。${me > op ? `${me - op}点 かっている！` : me < op ? `${op - me}点 おいかけよう！` : '同点！'}</h2><div class="pick"><button ${on(go(-1))}><b>こつこつ</b><span>やさしめの たま。ヒットで つなぐ</span></button><button class="rec" ${on(go(0))}><b>いつもどおり</b><span>今の 力に ぴったりの たま</span></button><button ${on(go(1))}><b>フルスイング</b><span>むずかしい たま。ホームランを ねらう</span></button></div>`, '', 'mid');
}
function bat() {
  const c = SK.filter(k => bb(k.id) > 0), ls1 = G.p && G.p.sk; let id; const q = G.retry.findIndex(r => r[1] <= G.tot && (r[0] !== ls1 || c.length < 2));
  if (q >= 0) id = G.retry.splice(q, 1)[0][0]; else {
    const o = c.filter(k => k.id !== ls1 || c.length < 2), w = o.map(k => (due(k.id) ? 5 : [0, 3, 3, 1.5, .7][bb(k.id)]) / (1 + 3 * (G.used[k.id] || 0))); let r = Math.random() * w.reduce((a, b) => a + b); id = o[Math.max(0, w.findIndex(v => (r -= v) < 0))].id; }
  G.used[id] = (G.used[id] || 0) + 1; ask(id, Math.max(1, Math.min(3, Math.min(3, bb(id)) + G.str)));
}
function endHalf() { if (G.inn < 2) { G.inn++; G.df = 0; G.p = null; cry('チェンジ'); return defend(); } endG(); }
function gains() { const u = {}; G.res.forEach(r => { u[r[0]] = (u[r[0]] || 0) + r[2]; }); return SK.map((k, i) => u[k.id] > 0 ? `<div>${face(i, cap())}<span><b>${AN[i][0]}</b><br>${bb(k.id) === 4 ? 'ホームイン！ 金の カードに なった' : `${bb(k.id)}るいに すすんだ`}</span></div>` : '').join(''); }
function endG() {
  const me = G.me.reduce((a, b) => a + (b || 0), 0), op = G.op.reduce((a, b) => a + (b || 0), 0), w = me > op ? 1 : me < op ? -1 : 0; G.ph = 'end';
  if (w > 0) { S.win++; S.hc = Math.min(5, S.hc + 1); } else if (w < 0) { S.lose++; S.hc = Math.max(0, S.hc - 1); } else S.tie++; mark('game'); keepG();
  const g = gains(), miss = [...new Set(G.res.filter(r => r[1] < 1).map(r => r[0]))], hint = G.res.filter(r => r[1] === 1).length, n = next();
  shell(`<div class="bat">${body(SK.findIndex(k => bb(k.id) > 0), cap(), { bat: 1 })}</div>`, `<h2 class="big">${w > 0 ? 'しょうり！' : w < 0 ? 'おしい！ つぎこそ' : 'ひきわけ！'}</h2><div class="score d">${op} − ${me}</div><p class="ct">${hint ? `ねばって 答えを 出した もんだいが ${hint}つ。それが 力に なるよ。` : G.res.every(r => r[1] === 2) ? 'ぜんぶ 自分の 力で うった！ つぎは フルスイングも ためそう。' : 'さいごまで よく 考えた！'}</p>
  ${g ? `<div class="gain">${g}</div>` : ''}${miss.length ? `<p style="margin-top:14px">明日 もう一ど うつ たま：${miss.map(m => SK.find(k => k.id === m).n).join('、')}</p>` : ''}`, `<button class="c2 hit" style="background:#fff" ${on(() => home())}>グラウンドへ</button><button class="c2 hit" ${on(() => acts().length >= 3 && acts().length % 3 === 0 ? home() : run(n))}>${acts().length % 3 === 0 ? '今日は ここまで' : 'つぎへ'}</button>`); if (w > 0) { cry('しょうり！', '#ffd02e'); snd('win'); }
}

/* ───── とっくん: お手本 → 5もん ───── */
function train(id) { clear(); V = 'play'; last = Date.now(); G = { m: 'train', sk: id, ph: 'demo', d: 0, i: 0, lv: Math.max(1, Math.min(3, bb(id))), good: 0, ok: 0, up: 0, mx: 1, res: [], p: null, b0: bb(id) }; G.lv0 = G.lv; G.dm = make(id, G.lv); demo(); }
function demo() {
  keepG(); const i = SK.findIndex(k => k.id === G.sk), p = G.dm, a = p.c ? p.c[p.a[0]] : p.a.map((v, j) => (p.f[j].p || '') + v + (p.f[j].u || '')).join(' ');
  shell(`<div class="bat">${body(i, cap(), { bat: 1 })}</div><div class="pit">${body(4, cap(), { flip: 1 })}</div>`, `<div class="hint" style="margin:0 0 12px"><b class="d">ひけつ</b><p>${SK[i].tip}</p></div><div class="q${p.x ? ' x1' : ''}">${p.q}</div>${p.fig ? `<div class="fig">${p.fig}</div>` : ''}
  ${G.d > 0 ? `<div class="hint"><p>${p.h[0]}</p>${p.hf ? `<div class="fig">${p.hf}</div>` : ''}</div>` : ''}${G.d > 1 ? `<div class="hint"><p>${p.h[1]}</p></div>` : ''}${G.d > 2 ? `<div class="hint" id="ed"><b class="d">答えは ${a}</b><p>${p.ex}</p></div>` : ''}`,
    wide(['どう 考える？', 'つぎは？', '答えを 見る', 'わかった。やってみる'][G.d], () => { if (++G.d > 3) { G.ph = 'q'; return stepT(1); } demo(); const q = document.getElementById('qa'); q.scrollTop = q.scrollHeight; }));
}
function stepT(first) {
  if (!first) { G.i++; if (G.done === 'out') G.lv = Math.max(1, G.lv - 1); else if (G.up >= 2 && G.lv < 3) { G.lv++; G.up = 0; } }
  if (G.i >= 5) return endT(); G.mx = Math.max(G.mx, G.lv); ask(G.sk, G.lv);
}
function endT() {
  const s = st(G.sk), i = SK.findIndex(k => k.id === G.sk); G.ph = 'end';
  const isNew = !G.b0; if (isNew) { s.b = Math.min(3, Math.max(s.b, G.good >= 4 && G.mx > 1 ? 2 : G.ok >= 3 ? 1 : 0)); if (!s.b) s.due = 0; else { s.due = Math.min(s.due, day() + (s.b === 3 ? 2 : 1)); } s.t = Date.now(); } mark('train'); keepG(); const n = s.b ? next() : { m: 'train', id: G.sk };
  shell(`<div class="bat">${body(i, cap(), { bat: 1 })}</div>`, `<h2 class="big">${!s.b ? 'もう少し！' : isNew ? `${AN[i][0]}が<br>なかまに なった！` : 'とっくん かんりょう！'}</h2><div class="ct" style="margin:12px 0">${dia(s.b, 92)}</div><p class="ct">${!s.b ? 'お手本を もう一ど 見てから、ゆっくり やってみよう。' : `5もん中 ${G.good}もんを 自分の 力で うった。${s.b < 4 ? 'つぎの るいへは、しあいで すすもう。' : ''}`}</p>`, `<button class="c2 hit" style="background:#fff" ${on(() => home())}>グラウンドへ</button><button class="c2 hit" ${on(() => run(n))}>${s.b ? 'つぎへ' : 'もう一ど'}</button>`); if (s.b) { snd('win'); if (isNew) cry('なかま ついか！', '#ffd02e'); }
}

/* ───── 入だんテスト ───── */
const TS = ['add', 'sub', 'wrd', 'kuk', 'vol', 'div', 'ml2', 'uek'];
function test() { clear(); V = 'play'; last = Date.now(); G = { m: 'test', i: 0, miss: 0, r: [], p: null, ph: 'q' }; askT(); }
function askT() { if (G.i >= TS.length || G.miss >= 2) return finTest(); ask(TS[G.i], 2); }
function finTest() {
  const good = G.r.filter(r => r[1]).map(r => r[0]), hi = Math.max(-1, ...good.map(g => SK.findIndex(k => k.id === g))), bad = G.r.filter(r => !r[1]).map(r => r[0]);
  SK.forEach((k, i) => { const s = st(k.id); if (good.includes(k.id)) s.b = 2; else if (i < hi && !bad.includes(k.id)) s.b = 1; s.t = Date.now(); }); save(); G.ph = 'end'; const c = SK.map((k, i) => [k, i]).filter(([k]) => bb(k.id) > 0), n = next();
  draw(`<div class="bd"><div class="wrap"><div>入だんテスト おわり</div></div></div><div class="qa mid"><div class="wrap"><h2 class="big">入だん おめでとう！</h2><p class="ct" style="margin:10px 0 14px">${c.length ? `${c.length}ひきの なかまと いっしょに スタート。` : 'さいしょの なかまを とっくんで むかえに 行こう。'}</p><div class="cards">${c.map(([k, i]) => `<div class="pc" style="background:var(--key);border-color:var(--key)">${face(i, cap())}<b>${AN[i][0]}</b></div>`).join('')}</div></div></div><div class="pad"><div class="wrap">${wide(n.t, () => run(n))}</div></div>`, 'play');
}

/* ───── 60びょうノック ───── */
function knock() { clear(); V = 'play'; last = Date.now(); G = { m: 'knock', n: 0, ng: [], fq: [], df: 1, rv: 1, ph: 'intro' }; const S0 = S.best;
  G.m = 'knock'; draw('');
  draw(`<div class="bd"><div class="wrap"><div style="font-size:18px">60びょう ノック</div><span></span><button class="x" ${on(() => { clear(); G = null; home(); })}>やめる</button></div></div><div class="qa mid"><div class="wrap"><h2 class="big">じこベスト ${S0}本</h2><p class="ct" style="margin-top:12px;font-size:18px">計算を どんどん 答えよう。まちがえた 計算は、後で もう一ど 出るよ。はやさより 正しさ！</p></div></div><div class="pad"><div class="wrap">${wide('よーい スタート', () => { G.end = Date.now() + 6e4; nextF(); beat(); })}</div></div>`, 'play'); }
const bar = () => { const t = document.getElementById('tb'); if (t && G.end) t.style.width = Math.max(0, (G.end - Date.now()) / 600) + '%'; };
function beat() { if (!G || G.m !== 'knock' || G.ph === 'end') return; bar(); if (Date.now() >= G.end && !G.lock) return endK(); later(beat, 250); }
function endK() { if (G.ph === 'end') return; clear(); G.ph = 'end'; G.fact = null; const nb = G.n > S.best; if (nb) S.best = G.n; mark('knock'); const n = next(), ng = [...new Set(G.ng)];
  draw(`<div class="bd"><div class="wrap"><div style="font-size:18px">60びょう ノック おわり</div></div></div><div class="qa mid"><div class="wrap"><h2 class="big">${nb ? 'じこベスト こうしん！' : 'おつかれさま！'}</h2><div class="score d">${G.n}本</div><p class="ct">じこベスト ${S.best}本</p>${ng.length ? `<div class="hint"><b class="d">声に 出して 読もう</b><p>${ng.join('<br>')}</p></div>` : ''}</div></div><div class="pad"><div class="wrap"><button class="c2 hit" style="background:#fff" ${on(() => home())}>グラウンドへ</button><button class="c2 hit" ${on(() => run(n))}>つぎへ</button></div></div>`, 'play'); snd(nb ? 'win' : 'ok'); }

/* ───── とっくんの地図・なかま ───── */
function map() { page('train', 'とっくん', '1るい → 2るい → 3るい。日を あけて もう一ど うてたら ホームイン。', LG.map(([n, s], g) => { const k = SK.map((x, i) => [x, i]).filter(([x]) => x.st === g); return `<section class="lg"><h3>${n}<span>${s}　${k.filter(([x]) => bb(x.id) === 4).length}/6</span></h3>${k.map(([x, i]) => `<button class="sk" ${open(i) ? on(() => train(x.id)) : 'disabled'}>${face(i, cap())}<span style="color:inherit"><b>${x.n}</b><span class="${due(x.id) ? 'due' : ''}">${!open(i) ? '前の わざが 2るいまで すすむと 開くよ' : !bb(x.id) ? 'はじめての わざ' : due(x.id) ? '今日 ふくしゅうの 日' : AN[i][0]}</span></span>${dia(bb(x.id), 42)}</button>`).join('')}</section>`; }).join('')); }
function cards() { const c = SK.filter(k => bb(k.id) > 0).length, g = SK.filter(k => bb(k.id) === 4).length; page('cards', 'なかま', `${c} / 24ひき。ホームインで 金の カードに なる。今 ${g}まい。`, `<div class="cards">${SK.map((k, i) => { const b = bb(k.id); return `<div class="pc ${b === 4 ? 'gold' : b ? '' : 'no'}">${face(i, cap())}<b>${b ? AN[i][0] : '？？？'}</b>${b ? dia(b, 34) : k.n}</div>`; }).join('')}</div>`); }

/* ───── おうちの人 ───── */
function parent(ask1) {
  const D = day(), wk = Array.from({ length: 7 }, (_, i) => S.days[D - 6 + i] || { q: 0, ok: 0, s: 0 }), mx = Math.max(10, ...wk.map(d => d.q)), q = wk.reduce((a, d) => a + d.q, 0), ok = wk.reduce((a, d) => a + d.ok, 0), min = Math.round(wk.reduce((a, d) => a + d.s, 0) / 60);
  const tr = SK.filter(k => bb(k.id) > 0 && st(k.id).n), rate = k => { const h = st(k.id).h; return h.length ? Math.round(h.reduce((a, b) => a + (b === 2), 0) / h.length * 100) : 0; }, weak = tr.filter(k => st(k.id).n > 1 && rate(k) < 80).sort((a, b) => rate(a) - rate(b)).slice(0, 3);
  const nx = SK.filter((k, i) => open(i) && !bb(k.id))[0], tips = weak.length ? weak : nx ? [nx] : [];
  page('parent', 'おうちの人へ', '学習のようすと、声のかけ方。', `<div class="pa" style="display:grid;gap:16px">
  <section class="panel"><h3>この7日間</h3><div class="kpi"><div><b>${q}</b>解いた問題</div><div><b>${q ? Math.round(ok / q * 100) + '%' : '–'}</b>自力で正解</div><div><b>${min}</b>分</div></div><div class="wk">${wk.map((d, i) => { const w = new Date(); w.setDate(w.getDate() - 6 + i); return `<div>${d.q || ''}<i style="height:${d.q / mx * 64}px"></i>${YB[w.getDay()]}</div>`; }).join('')}</div>${q ? '<p style="margin-top:10px">自力正解率は75〜90%を目安に、難しさを自動で調整しています。高すぎるときは「フルスイング」、低いときは「こつこつ」をすすめてください。</p>' : '<p style="margin-top:10px">まだ記録がありません。1試合が終わると、ここに学習量が出ます。</p>'}</section>
  <section class="panel"><h3>${weak.length ? 'つまずきと声かけ' : 'つぎの単元の声かけ'}</h3><dl>${tips.map(k => `<div><dt>${k.n}${weak.length ? `（自力正解 ${rate(k)}%）` : ''}</dt><dd>${k.pa}</dd></div>`).join('') || '<div><dd>大きなつまずきはありません。</dd></div>'}</dl></section>
  <section class="panel"><h3>単元ごとの定着</h3>${tr.length ? tr.map(k => `<div class="sr"><span>${k.n}</span><div class="bar"><i style="width:${rate(k)}%"></i></div><span>${rate(k)}%</span></div>`).join('') + '<p style="margin-top:8px;font-size:14px;color:var(--soft)">直近10問のうち、ヒントなし・1回で正解した割合</p>' : '<p>練習した単元から順に表示します。</p>'}</section>
  <section class="panel"><h3>九九マップ</h3><div class="ku">${rp(81, i => { const a = Math.floor(i / 9) + 1, b = i % 9 + 1, s = S.fx[`${a}x${b}`]; return `<span class="${s ? s.w < .8 ? 'g' : s.w < 1.6 ? 'm' : 'r' : ''}">${a * b}</span>`; })}</div><p style="font-size:14px;color:var(--soft)">縦がかけられる数、横がかける数。緑は速く正確、黄はもう少し、赤はまちがいが多い九九です。ノックと試合の守りで記録します。</p></section>
  <section class="panel"><h3>続くしくみ</h3><dl>
  <div><dt>忘れたころに出す（分散学習）</dt><dd>3塁まで進んだ単元は、2日、7日、14日、30日と間をあけて出題。日をおいて解けたときだけ「ホームイン」になります。</dd></div>
  <div><dt>まぜて出す（交互練習）</dt><dd>試合では単元をまぜて出します。「どの考え方を使うか」を選ぶ力がつき、初見の問題に強くなります。</dd></div>
  <div><dt>お手本から自力へ（足場かけ）</dt><dd>新しい単元は解き方のお手本から。ヒントは図、式の順に出し、慣れるにつれて減ります。</dd></div>
  <div><dt>ちょうどよい難しさ（習熟と適応）</dt><dd>続けて正解すると難しく、つまずくと戻ります。まちがえた単元は同じ試合の中で、数字を変えてもう一度出ます。</dd></div>
  <div><dt>やる気を守る</dt><dd>作戦は自分で選べます。ごほうびは運ではなく習得で決まり、休んでも減りません。1日の目安は3つ（15〜20分）です。</dd></div></dl></section>
  <section class="panel"><h3>範囲について</h3><p>小2の内容から、小3の先取り、植木算・周期算・つるかめ算などの入り口までの24単元です。図形の作図や、長い文章を読んで書く問題は、紙の問題集で補ってください。</p></section>
  <section class="panel"><h3>記録の保存</h3><p>記録はこのiPadの中の2か所に自動で保存されます。ログインは不要です。</p></section>
  <section class="panel"><h3>設定</h3><div class="set"><button ${on(() => { S.snd = S.snd ? 0 : 1; save(); parent(); })}>音：${S.snd ? 'オン' : 'オフ'}</button><button ${on(() => { S.all = S.all ? 0 : 1; save(); parent(); })}>全単元を開放：${S.all ? 'オン' : 'オフ'}</button><button ${on(() => test())}>入団テストをやり直す</button>${ask1 === 1 ? `<p>記録とカードがすべて消えます。元に戻せません。</p><button style="background:var(--red);color:var(--c11)" ${on(() => { S = fresh(); S.ep = S.t = Date.now(); ls.set(KEY, S); ls.set(KEY + '-g', null); G = null; home(); })}>消して最初から始める</button><button ${on(() => parent())}>やめる</button>` : `<button ${on(() => { const y = scrollY; parent(1); scrollTo(0, y); })}>記録を消して最初から</button>`}</div></section></div>`);
}

function resume() { if (G.m === 'train' && G.ph === 'demo') return demo(); if (G.m === 'game') { if (G.fact) { G.t0 = Date.now(); if (G.lock) { if (G.df >= 3) { G.fact = null; G.half = 'a'; G.ab = 0; G.outs = 0; G.me[G.inn] = 0; return plan(); } return nextF(); } return viewF(); } if (G.ph === 'plan') return plan(); if (!G.p) return game(); } if (G.done) return step(); ques(); }
S = { ...fresh(), ...(ls.get(KEY) || {}) };
let up = 0; const boot = d => { if (up) return; up = 1; try { if (d && d.S && d.S.t > S.t) S = d.S; } catch {} if (d && d.G && ['game', 'train'].includes(d.G.m) && d.G.ph !== 'end' && d.G.ph !== 'intro') { G = d.G; V = 'play'; resume(); } else home(); };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ S, G })); if (hot && hot.ready) { hot.ready(boot); setTimeout(boot, 1500); } else boot(hot && hot.data);
// 動作確認用
window.__t = { get S() { return S; }, set S(v) { S = v; }, get G() { return G; }, rec, next, home, game, train, knock, parent, map, cards, test, AN };
}
