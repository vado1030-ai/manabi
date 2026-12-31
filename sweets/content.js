/* きらきらスイーツ＆ステージ：問題（年中さん向け。すべて声で読み上げる） */
(function () {
  'use strict';
  const { ri, pick, shuffle, numChoices, range } = K;
  const SW = ['🍰', '🍩', '🍪', '🧁', '🍓', '🍬', '🍭', '🍫', '🍮', '🍡', '🍒', '🍦'];
  const sw = () => pick(SW);
  const N = (n) => `<span class="n">${n}</span>`;

  /* ---------- 絵 ---------- */
  const items = (e, n, o = {}) => `<div class="its ${o.cls || ''}">${range(1, n).map((i) => `<span class="${o.gone && i > n - o.gone ? 'gone' : ''} ${o.alt && i > o.alt ? 'alt' : ''}">${o.alt && i > o.alt ? o.e2 || e : e}</span>`).join('')}</div>`;
  const frame = (e, n, size = 10) => `<div class="tf tf${size}">${range(1, size).map((i) => `<span>${i <= n ? e : ''}</span>`).join('')}</div>`;
  const frames = (e, n) => `<div class="tfs">${frame(e, Math.min(n, 10))}${n > 10 ? frame(e, n - 10) : ''}</div>`;
  const plates = (e, per, k) => `<div class="plates">${range(1, k).map(() => `<div class="plate">${range(1, per).map(() => `<span>${e}</span>`).join('')}</div>`).join('')}</div>`;
  function clock(h, m) {
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6; let s = `<svg viewBox="0 0 240 240" class="clk"><circle cx="120" cy="120" r="112" fill="#fff" stroke="#ff8fb3" stroke-width="10"/><circle cx="120" cy="120" r="100" fill="#fffafc" stroke="#ffd3e0" stroke-width="3"/>`;
    for (let i = 0; i < 60; i++) { const a = (i * 6 * Math.PI) / 180, big = i % 5 === 0; s += `<line x1="${120 + Math.sin(a) * (big ? 86 : 92)}" y1="${120 - Math.cos(a) * (big ? 86 : 92)}" x2="${120 + Math.sin(a) * 98}" y2="${120 - Math.cos(a) * 98}" stroke="#c9a3b3" stroke-width="${big ? 4 : 1.5}" stroke-linecap="round"/>`; }
    for (let i = 1; i <= 12; i++) { const a = (i * 30 * Math.PI) / 180; s += `<text x="${120 + Math.sin(a) * 70}" y="${120 - Math.cos(a) * 70 + 10}" text-anchor="middle" class="clkn">${i}</text>`; }
    s += `<line x1="120" y1="120" x2="${120 + Math.sin((ha * Math.PI) / 180) * 46}" y2="${120 - Math.cos((ha * Math.PI) / 180) * 46}" stroke="#ff6f9c" stroke-width="12" stroke-linecap="round"/><line x1="120" y1="120" x2="${120 + Math.sin((ma * Math.PI) / 180) * 80}" y2="${120 - Math.cos((ma * Math.PI) / 180) * 80}" stroke="#5aaee0" stroke-width="8" stroke-linecap="round"/><circle cx="120" cy="120" r="9" fill="#5b3a4a"/>`;
    return s + '</svg>';
  }
  const COIN = { 1: ['#eef1f4', '#b9c2cc', 0], 5: ['#f6d77a', '#c9a23a', 1], 10: ['#e3a36b', '#a8672f', 0], 50: ['#e6eaee', '#aab4bf', 1], 100: ['#dfe5ea', '#9aa6b2', 0] };
  const coin = (v) => `<svg viewBox="0 0 60 60" class="coin${v}"><circle cx="30" cy="30" r="27" fill="${COIN[v][0]}" stroke="${COIN[v][1]}" stroke-width="4"/>${COIN[v][2] ? `<circle cx="30" cy="30" r="6" fill="#fff0f3" stroke="${COIN[v][1]}" stroke-width="3"/><text x="30" y="${v === 5 ? 22 : 23}" text-anchor="middle" class="coint s">${v}</text>` : `<text x="30" y="${v === 100 ? 38 : 40}" text-anchor="middle" class="coint ${v === 100 ? 'm' : ''}">${v}</text>`}</svg>`;
  const coins = (list) => `<div class="coinrow">${list.map(coin).join('')}</div>`;
  const shape = (t, c = '#ff8fb3') => ({ maru: `<svg viewBox="0 0 100 100" class="shp"><circle cx="50" cy="50" r="42" fill="${c}"/></svg>`, sankaku: `<svg viewBox="0 0 100 100" class="shp"><path d="M50 8 94 90H6z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/></svg>`, shikaku: `<svg viewBox="0 0 100 100" class="shp"><rect x="10" y="10" width="80" height="80" rx="6" fill="${c}"/></svg>`, nagashikaku: `<svg viewBox="0 0 100 100" class="shp"><rect x="4" y="26" width="92" height="48" rx="6" fill="${c}"/></svg>`, hoshi: `<svg viewBox="0 0 100 100" class="shp"><path d="m50 6 12 30 32 3-24 21 8 32-28-17-28 17 8-32L8 39l32-3z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/></svg>`, heart: `<svg viewBox="0 0 100 100" class="shp"><path d="M50 88C10 60 6 38 18 24c10-12 26-8 32 4 6-12 22-16 32-4 12 14 8 36-32 64z" fill="${c}"/></svg>` }[t]);
  const cake = (parts, on) => { let s = '<svg viewBox="0 0 200 200" class="cake"><circle cx="100" cy="100" r="92" fill="#fff5d6" stroke="#e8b76a" stroke-width="6"/>'; for (let i = 0; i < parts; i++) { const a0 = (i / parts) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / parts) * 2 * Math.PI - Math.PI / 2; s += `<path d="M100 100 L${100 + 88 * Math.cos(a0)} ${100 + 88 * Math.sin(a0)} A88 88 0 ${parts === 1 ? 1 : 0} 1 ${100 + 88 * Math.cos(a1)} ${100 + 88 * Math.sin(a1)}z" fill="${i < on ? '#ff8fb3' : '#fffaf0'}" stroke="#e8b76a" stroke-width="4" stroke-linejoin="round"/>`; const am = (a0 + a1) / 2; s += `<circle cx="${100 + 56 * Math.cos(am)}" cy="${100 + 56 * Math.sin(am)}" r="10" fill="#e8455f"/>`; } return s + '</svg>'; };
  window.SWV = { items, frame, clock, coin, shape };

  /* 年中さん向け：数字の下に同じ数の点をつけ、選択肢は 2〜3こ。正解したら声でたしかめる */
  const ND = (n) => `<span class="n">${n}</span><span class="dts">${n ? '●'.repeat(n) : '○'}</span>`;
  const num = (say, vis, ans, lo = 0, hi = 6, o = {}) => Object.assign({ prompt: o.prompt || say, say, vis, read: o.read || `${ans}`, choices: numChoices(ans, range(Math.max(lo, ans - 2), Math.min(hi, ans + 2)).filter((x) => x !== ans), o.n || 3, ND), cols: o.n || 3, chCls: 'nums nd', hint: 'ひとつずつ ゆびで さして かぞえて みよう', hintSay: 'ひとつずつ、ゆびで さして かぞえて みよう' }, o.x || {});
  const les = (t, b) => `<h2>${t}</h2>${b}`;
  const sw2 = () => { const e = sw(); let f; do { f = sw(); } while (f === e); return [e, f]; };
  const told = (ok, i) => (ok && i.Q.read ? Promise.race([K.say(i.Q.read), new Promise((r) => setTimeout(r, 1800))]) : undefined);
  const room = (r) => K.defRoom(Object.assign({ n: 5, onAnswer: told }, r));

  /* ---------- かぞえよう（5まで → 10まで） ---------- */
  room({ id: 'count', title: 'かぞえよう', emo: '🍪', desc: 'おかしは いくつ あるかな？', levels: [
    { name: '3までの かず', gen: () => { const n = ri(1, 3); return num('いくつ あるかな？', items(sw(), n), n, 1, 4, { read: `${n}こ` }); } },
    { name: '5までの かず', gen: () => { const n = ri(2, 5); return num('いくつ あるかな？', items(sw(), n), n, 1, 5, { read: `${n}こ` }); } },
    { name: 'おなじ かずは どれ？', gen: () => { const n = ri(1, 4), [e, f] = sw2(); const o = shuffle(range(1, 5).filter((x) => x !== n)).slice(0, 2); return { prompt: 'おなじ かずは どれ？', say: 'おなじ かずは どれかな？', read: `おなじ ${n}こ`, vis: items(e, n), choices: shuffle([n, ...o]).map((x) => ({ html: items(f, x, { cls: 'sm' }), ok: x === n })), cols: 3, hint: 'うえの おかしを かぞえて みよう', hintSay: 'うえの おかしを かぞえて みよう' }; } },
    { name: 'どっちが おおい？', gen: () => { const a = ri(1, 3), b = a + ri(2, 3), [e, f] = sw2(); return { prompt: 'おおいのは どっち？', say: 'おおいのは、どっちかな？', read: 'こっちが おおいね', choices: shuffle([{ html: items(e, b, { cls: 'sm' }), ok: true }, { html: items(f, a, { cls: 'sm' }), ok: false }]), cols: 2, hint: 'たくさん あるのは どっちかな', hintSay: 'たくさん あるのは、どっちかな' }; } },
    { name: '8までの かず', gen: () => { const n = ri(5, 8); return num('いくつ あるかな？', items(sw(), n), n, 4, 9, { read: `${n}こ` }); } },
    { name: '10までの かず', gen: () => { const n = ri(6, 10); return num('いくつ あるかな？', frame(sw(), n), n, 5, 10, { read: `${n}こ` }); } },
  ] });

  /* ---------- はこに いれよう（5の まとまり） ---------- */
  room({ id: 'ten', title: 'はこに いれよう', emo: '🧁', desc: 'はこを ぴったり いっぱいに しよう。', levels: [
    { name: '3こ いれる はこ', gen: () => { const n = ri(1, 2); return num('あと いくつで いっぱい？', frame(sw(), n, 3), 3 - n, 1, 3, { read: `あと ${3 - n}こ`, x: { hint: 'あいている ところを かぞえよう', hintSay: 'あいている ところを、かぞえよう' } }); } },
    { name: '4こ いれる はこ', gen: () => { const n = ri(1, 3); return num('あと いくつで いっぱい？', frame(sw(), n, 4), 4 - n, 1, 4, { read: `あと ${4 - n}こ`, x: { hint: 'あいている ところを かぞえよう', hintSay: 'あいている ところを、かぞえよう' } }); } },
    { name: '5こ いれる はこ', lesson: les('5この はこ', frame('🧁', 4, 5) + '<p>この はこには <b>5こ</b> はいるよ。<br>あいている ところは <b>1こ</b>。</p>'), lessonSay: 'この はこには、5こ はいるよ。あいている ところは、1こ。', gen: () => { const n = ri(1, 4); return num('あと いくつで いっぱい？', frame(sw(), n, 5), 5 - n, 1, 5, { read: `あと ${5 - n}こ`, x: { hint: 'あいている ところを かぞえよう', hintSay: 'あいている ところを、かぞえよう' } }); } },
    { name: 'はこの なかは いくつ？', gen: () => { const n = ri(1, 5); return num('はこの なかは いくつ？', frame(sw(), n, 5), n, 1, 5, { read: `${n}こ` }); } },
    { name: '5こと あと いくつ', gen: () => { const n = ri(6, 8); return num('ぜんぶで いくつ？', frame(sw(), n), n, 5, 9, { read: `${n}こ`, x: { hint: 'うえの だんは 5こ。つづけて かぞえよう', hintSay: 'うえの だんは 5こ。つづけて、かぞえよう' } }); } },
  ] });

  /* ---------- あわせて いくつ（しきは つかわない） ---------- */
  const addVis = (a, b, e) => `<div class="eqv">${items(e, a, { cls: 'sm' })}<i>と</i>${items(e, b, { cls: 'sm' })}</div>`;
  const addQ = (lo, hi) => () => { const t = ri(lo, hi), a = ri(1, t - 1), b = t - a; return num(`${a}こと ${b}こ。あわせて いくつ？`, addVis(a, b, sw()), t, 1, hi + 1, { read: `あわせて ${t}こ`, x: { hint: 'ぜんぶ つづけて かぞえよう', hintSay: 'ぜんぶ つづけて、かぞえよう' } }); };
  room({ id: 'add', title: 'あわせて いくつ', emo: '🍰', desc: 'おかしを あわせると いくつに なるかな？', levels: [
    { name: 'あわせて 3まで', lesson: les('あわせると', addVis(1, 1, '🍰') + '<p>1こ と 1こ。<br>あわせて <b>2こ</b>。</p>'), lessonSay: '1こと、1こ。あわせて、2こ。', gen: addQ(2, 3) },
    { name: 'あわせて 4まで', gen: addQ(2, 4) },
    { name: 'ひとつ ふえると？', gen: () => { const a = ri(1, 4); return num(`${a}こ あるよ。1こ もらったら いくつ？`, addVis(a, 1, sw()), a + 1, 1, 6, { read: `${a + 1}こに なった` }); } },
    { name: 'あわせて 5まで', gen: addQ(3, 5) },
    { name: 'えを えらぶ', gen: () => { const t = ri(3, 5), a = ri(1, t - 1), e = sw(); const o = shuffle([t - 1, t + 1, t - 2].filter((x) => x > 0)).slice(0, 2); return { prompt: 'あわせると どれ？', say: `${a}こと ${t - a}こ。あわせると、どれかな？`, read: `あわせて ${t}こ`, vis: addVis(a, t - a, e), choices: shuffle([t, ...o]).map((x) => ({ html: items(e, x, { cls: 'sm' }), ok: x === t })), cols: 3, hint: 'ぜんぶ つづけて かぞえよう' }; } },
    { name: 'あわせて 7まで', gen: addQ(4, 7) },
  ] });

  /* ---------- のこりは いくつ ---------- */
  const subVis = (a, b, e) => items(e, a, { gone: b });
  const subQ = (lo, hi, mb) => () => { const a = ri(lo, hi), b = ri(1, Math.min(mb, a - 1)); return num(`${a}こ あって、${b}こ たべたよ。のこりは？`, subVis(a, b, sw()), a - b, 1, hi, { read: `のこりは ${a - b}こ`, x: { hint: 'いろの こい おかしだけ かぞえよう', hintSay: 'のこっている おかしだけ、かぞえよう' } }); };
  room({ id: 'sub', title: 'のこりは いくつ', emo: '🍩', desc: 'たべたら のこりは いくつ？', levels: [
    { name: 'ひとつ たべたら（3まで）', lesson: les('のこりは いくつ', subVis(3, 1, '🍩') + '<p>3こ あって、1こ たべたよ。<br>のこりは <b>2こ</b>。</p>'), lessonSay: '3こ あって、1こ たべたよ。のこりは、2こ。', gen: subQ(2, 3, 1) },
    { name: 'ひとつ たべたら（5まで）', gen: subQ(3, 5, 1) },
    { name: '4この おかし', gen: subQ(3, 4, 2) },
    { name: 'のこりの えを えらぶ', gen: () => { const a = ri(3, 5), b = ri(1, 2), r = a - b, e = sw(); const o = shuffle([r - 1, r + 1, r + 2].filter((x) => x > 0)).slice(0, 2); return { prompt: 'のこりは どれ？', say: `${a}こ あって、${b}こ たべたよ。のこりは、どれかな？`, read: `のこりは ${r}こ`, vis: subVis(a, b, e), choices: shuffle([r, ...o]).map((x) => ({ html: items(e, x, { cls: 'sm' }), ok: x === r })), cols: 3, hint: 'いろの こい おかしだけ かぞえよう' }; } },
    { name: '5この おかし', gen: subQ(4, 5, 3) },
    { name: '6この おかし', gen: subQ(5, 6, 3) },
  ] });

  /* ---------- とけい（すうじ → あさひるよる → ちょうど なんじ） ---------- */
  const DAY = [['あさ', '🌅', ['おきる', 'はを みがく', 'あさごはんを たべる']], ['ひる', '☀️', ['おひるごはんを たべる', 'こうえんで あそぶ']], ['よる', '🌙', ['おふろに はいる', 'パジャマを きる', 'おふとんで ねる']]];
  const nq = (lo, hi) => () => { const v = ri(lo, hi); const o = shuffle(range(lo, hi).filter((x) => x !== v)).slice(0, 2); return { prompt: `「${v}」は どれ？`, say: `とけいの すうじ。${v}は、どれかな？`, read: `${v}`, choices: shuffle([v, ...o]).map((x) => ({ html: N(x), ok: x === v })), cols: 3, chCls: 'nums' }; };
  const hq = (hi, n) => () => { const h = ri(1, hi); const o = shuffle(range(1, hi).filter((x) => x !== h)).slice(0, n - 1); return { prompt: 'なんじ かな？', say: 'なんじ かな？', read: `${h}じ`, vis: clock(h, 0), choices: shuffle([h, ...o]).map((x) => ({ html: `${x}じ`, ok: x === h })), cols: n, hint: 'みじかい ピンクの はりは どの すうじ？', hintSay: 'みじかい ピンクの はりは、どの すうじを さしているかな' }; };
  room({ id: 'clock', title: 'とけい', emo: '🕒', desc: 'すうじを さがして、とけいを よもう。', levels: [
    { name: 'すうじ さがし（6まで）', gen: nq(1, 6) },
    { name: 'あさ・ひる・よる', gen: () => { const d = pick(DAY), w = pick(d[2]); return { prompt: `${w}`, say: `${w}のは、いつかな？ あさ、ひる、よる`, read: `${w}のは ${d[0]}`, choices: DAY.map((x) => ({ html: `<span class="dayc">${x[1]}</span>${x[0]}`, ok: x === d })), cols: 3 }; } },
    { name: 'すうじ さがし（12まで）', gen: nq(5, 12) },
    { name: 'なんじ？（6じまで）', lesson: les('みじかい はりを みよう', clock(3, 0) + '<p><b style="color:#ff6f9c">みじかい ピンクの はり</b>が<br>さしている すうじを みてね。これは <b>3じ</b>。</p>'), lessonSay: 'みじかい ピンクの はりが、さしている すうじを みてね。これは、3じ。', gen: hq(6, 2) },
    { name: 'なんじ？（12じまで）', gen: hq(12, 3) },
    { name: 'とけいを えらぶ', gen: () => { const h = ri(1, 12); const o = shuffle(range(1, 12).filter((x) => Math.min((x - h + 12) % 12, (h - x + 12) % 12) >= 3)).slice(0, 1); return { prompt: `${h}じは どっち？`, say: `${h}じの とけいは、どっちかな？`, read: `${h}じ`, choices: shuffle([h, ...o]).map((x) => ({ html: clock(x, 0), ok: x === h })), cols: 2, chCls: 'pics', hint: 'みじかい ピンクの はりを みてね', hintSay: 'みじかい ピンクの はりを みてね' }; } },
  ] });

  /* ---------- おかいもの（1えんだまを かぞえて はらう） ---------- */
  const pay = (price, kinds) => ({ type: 'custom', prompt: `${N(price)}えん はらってね`, say: `${price}えん、はらってね`, read: `${price}えん。ありがとう`, hint: 'おかねを おして、かずを あわせよう', hintSay: `${price}えんに なるように、おかねを おしてね`, answerText: (() => { let r = price; const out = []; kinds.forEach((k) => { while (r >= k) { out.push(k); r -= k; } }); return coins(out); })(),
    render: (box, done) => { let tray = []; box.innerHTML = `<div class="pay"><div class="tray" id="tray"></div><div class="paysum"><span id="psum">0</span>えん</div><div class="purse">${kinds.map((k) => `<button class="cbtn" data-v="${k}">${coin(k)}</button>`).join('')}</div><div class="payb"><button class="btn sub" id="pclr">やりなおす</button><button class="btn pri" id="pok">これで はらう</button></div></div>`;
      const sum = () => tray.reduce((a, b) => a + b, 0); const draw = () => { K.$('#tray', box).innerHTML = tray.map(coin).join(''); K.$('#psum', box).textContent = sum(); };
      K.$$('.cbtn', box).forEach((b) => (b.onclick = () => { if (tray.length < 10) { tray.push(+b.dataset.v); K.sfx('coin'); draw(); K.say(sum() + 'えん'); } }));
      K.$('#pclr', box).onclick = () => { tray = []; draw(); }; K.$('#pok', box).onclick = () => done(sum() === price); },
    auto: (box) => { let r = price; kinds.forEach((k) => { while (r >= k) { K.$(`.cbtn[data-v="${k}"]`, box).click(); r -= k; } }); K.$('#pok', box).click(); } });
  room({ id: 'money', title: 'おかいもの', emo: '👛', desc: 'おかねを かぞえて、おかしを かおう。', levels: [
    { name: 'おなじ おかねは どれ？', gen: () => { const [v, a, b] = shuffle([1, 5, 10, 100]); return { prompt: 'おなじ おかねは どれ？', say: 'おなじ おかねは、どれかな？', read: `${v}えんだま`, vis: coins([v]), choices: shuffle([v, a, b]).map((x) => ({ html: coin(x), ok: x === v })), cols: 3, chCls: 'pics' }; } },
    { name: '1えんだまを かぞえる', gen: () => { const n = ri(1, 5); return num('なんえん かな？', coins(range(1, n).map(() => 1)), n, 1, 6, { read: `${n}えん` }); } },
    { name: 'おかねの なまえ', gen: () => { const [v, a, b] = shuffle([1, 5, 10, 100]); return { prompt: `${N(v)}えんだまは どれ？`, say: `${v}えんだまは、どれかな？`, read: `${v}えんだま`, choices: shuffle([v, a, b]).map((x) => ({ html: coin(x), ok: x === v })), cols: 3, chCls: 'pics' }; } },
    { name: '3えんまで はらう', gen: () => pay(ri(1, 3), [1]) },
    { name: '5えんまで はらう', gen: () => pay(ri(2, 5), [1]) },
    { name: '5えんだまも つかう', lesson: les('5えんだま', coins([5]) + '<p>5えんだま 1こは、1えんだま <b>5こ</b>ぶん。</p>' + coins([1, 1, 1, 1, 1])), lessonSay: '5えんだま 1こは、1えんだま 5こぶん。', gen: () => pay(ri(5, 7), [5, 1]) },
  ] });

  /* ---------- かたち・わける ---------- */
  const SH = [['maru', 'まる'], ['sankaku', 'さんかく'], ['shikaku', 'しかく'], ['hoshi', 'ほし'], ['heart', 'ハート']];
  const COL = ['#ff8fb3', '#7ccfc0', '#ffc94d', '#b49cf0', '#7bbcf0'];
  const three = () => shuffle(SH).slice(0, 3);
  room({ id: 'shape', title: 'かたち・わける', emo: '🍮', desc: 'かたちを さがしたり、なかよく わけたり。', levels: [
    { name: 'おなじ かたち', gen: () => { const o = three(), t = o[0], [c, d] = shuffle(COL); return { prompt: 'おなじ かたちは どれ？', say: 'おなじ かたちは、どれかな？', read: t[1], vis: `<div class="row shp1">${shape(t[0], c)}</div>`, choices: shuffle(o).map((x) => ({ html: shape(x[0], d), ok: x === t })), cols: 3, chCls: 'pics' }; } },
    { name: 'かたちの なまえ', gen: () => { const o = three(), t = o[0]; return { prompt: `「${t[1]}」は どれ？`, say: `${t[1]}は、どれかな？`, read: t[1], choices: shuffle(o).map((x) => ({ html: shape(x[0], pick(COL)), ok: x === t })), cols: 3, chCls: 'pics' }; } },
    { name: 'つぎは どっち？', gen: () => { const [a, b] = three(), [c, d] = shuffle(COL), A = shape(a[0], c), B = shape(b[0], d); const n = ri(4, 5), nx = n % 2 === 0; return { prompt: 'つぎは どっち？', say: 'じゅんばんに ならんでいるよ。つぎは、どっちかな？', read: (nx ? a : b)[1], vis: `<div class="row patr">${range(0, n - 1).map((i) => (i % 2 ? B : A)).join('')}<span class="pq">?</span></div>`, choices: shuffle([{ html: A, ok: nx }, { html: B, ok: !nx }]), cols: 2, chCls: 'pics', hint: `${a[1]}、${b[1]}、${a[1]}、${b[1]}…`, hintSay: `${a[1]}、${b[1]}、${a[1]}、${b[1]}。つぎは？` }; } },
    { name: 'ふたりで わけっこ', lesson: les('なかよく わけっこ', plates('🍪', 2, 2) + '<p>ふたりで <b>おなじ かず</b>に わけると、けんかに ならないね。</p>'), lessonSay: 'ふたりで おなじ かずに わけると、けんかに ならないね。', gen: () => { const p = ri(1, 3), e = sw(); const pl = (x, y) => `<div class="plates">${[x, y].map((k) => `<div class="plate">${range(1, k).map(() => `<span>${e}</span>`).join('')}</div>`).join('')}</div>`; const bad = p === 1 ? [1, 3] : [p - 1, p + 1]; return { prompt: 'おなじ かずに わけたのは どっち？', say: 'ふたりで、おなじ かずに わけたのは、どっちかな？', read: `${p}こずつ。おなじだね`, choices: shuffle([{ html: pl(p, p), ok: true }, { html: pl(...shuffle(bad)), ok: false }]), cols: 2, chCls: 'pl2', hint: 'みぎと ひだりの おさらを くらべて みよう', hintSay: 'みぎと ひだりの おさらを、くらべて みよう' }; } },
  ] });
})();
