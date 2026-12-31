/* 漢字甲子園 全国遠征：47都道府県を回りながら 2〜4年の漢字を読み書きする */
(function () {
  'use strict';
  const { $, $$, ri, pick, shuffle, range, sample } = K;

  /* ---------- データ ---------- */
  const KAN = []; const KIDX = {};
  window.KANJI_SRC.forEach((blk, gi) => blk.trim().split(/\s+/).forEach((e) => { const [k, rest] = e.split(':'); const words = rest.split(',').map((w) => { const [word, yomi] = w.split('='); return { word, yomi }; }); KIDX[k] = KAN.length; KAN.push({ k, g: gi + 2, words }); }));
  const P = (name, yomi, suf, cap, capY, reg, m1, m2, emo) => ({ name, yomi, full: name + suf, cap, capY, reg, mei: [m1, m2], emo });
  const PREF = [
    P('群馬', 'ぐんま', '県', '前橋', 'まえばし', '関東', 'こんにゃく', 'だるま', '🎎'), P('栃木', 'とちぎ', '県', '宇都宮', 'うつのみや', '関東', 'いちご', 'ぎょうざ', '🍓'), P('茨城', 'いばらき', '県', '水戸', 'みと', '関東', 'なっとう', 'メロン', '🍈'), P('埼玉', 'さいたま', '県', 'さいたま', 'さいたま', '関東', '草加せんべい', '深谷ねぎ', '🍘'), P('千葉', 'ちば', '県', '千葉', 'ちば', '関東', 'らっかせい', 'しょうゆ', '🥜'), P('東京', 'とうきょう', '都', '新宿区', 'しんじゅくく', '関東', 'スカイツリー', 'もんじゃやき', '🗼'), P('神奈川', 'かながわ', '県', '横浜', 'よこはま', '関東', 'しゅうまい', '中華街', '🚢'),
    P('山梨', 'やまなし', '県', '甲府', 'こうふ', '中部', 'ぶどう', 'ほうとう', '🍇'), P('長野', 'ながの', '県', '長野', 'ながの', '中部', '信州そば', 'レタス', '🏔️'), P('新潟', 'にいがた', '県', '新潟', 'にいがた', '中部', 'コシヒカリ（お米）', 'ささだんご', '🍚'),
    P('福島', 'ふくしま', '県', '福島', 'ふくしま', '東北', '赤べこ', '喜多方ラーメン', '🐄'), P('宮城', 'みやぎ', '県', '仙台', 'せんだい', '東北', '牛タン', '七夕まつり', '🎋'), P('山形', 'やまがた', '県', '山形', 'やまがた', '東北', 'さくらんぼ', 'しょうぎの こま', '🍒'), P('岩手', 'いわて', '県', '盛岡', 'もりおか', '東北', 'わんこそば', '南部鉄器', '🍜'), P('秋田', 'あきた', '県', '秋田', 'あきた', '東北', 'きりたんぽ', 'なまはげ', '👹'), P('青森', 'あおもり', '県', '青森', 'あおもり', '東北', 'りんご', 'ねぶたまつり', '🍎'), P('北海道', 'ほっかいどう', '', '札幌', 'さっぽろ', '北海道', 'じゃがいも', '雪まつり', '⛄'),
    P('静岡', 'しずおか', '県', '静岡', 'しずおか', '中部', 'お茶', 'うなぎ', '🍵'), P('愛知', 'あいち', '県', '名古屋', 'なごや', '中部', '自動車', 'みそカツ', '🚗'), P('岐阜', 'ぎふ', '県', '岐阜', 'ぎふ', '中部', '白川郷', 'うかい', '🏠'), P('富山', 'とやま', '県', '富山', 'とやま', '中部', 'ホタルイカ', 'チューリップ', '🌷'), P('石川', 'いしかわ', '県', '金沢', 'かなざわ', '中部', '金ぱく', '兼六園', '✨'), P('福井', 'ふくい', '県', '福井', 'ふくい', '中部', 'きょうりゅうの 化石', 'めがね', '🦕'),
    P('三重', 'みえ', '県', '津', 'つ', '近畿', '伊勢えび', '真珠', '🦐'), P('滋賀', 'しが', '県', '大津', 'おおつ', '近畿', '琵琶湖', '信楽焼の たぬき', '🌊'), P('京都', 'きょうと', '府', '京都', 'きょうと', '近畿', '金閣寺', 'やつはし', '⛩️'), P('奈良', 'なら', '県', '奈良', 'なら', '近畿', '大仏', '奈良公園の 鹿', '🦌'), P('和歌山', 'わかやま', '県', '和歌山', 'わかやま', '近畿', '梅ぼし', 'パンダ', '🐼'), P('大阪', 'おおさか', '府', '大阪', 'おおさか', '近畿', 'たこやき', 'お好みやき', '🐙'), P('兵庫', 'ひょうご', '県', '神戸', 'こうべ', '近畿', '姫路城', '甲子園球場', '🏯'),
    P('鳥取', 'とっとり', '県', '鳥取', 'とっとり', '中国', '鳥取砂丘', '二十世紀なし', '🏜️'), P('岡山', 'おかやま', '県', '岡山', 'おかやま', '中国', 'きびだんご', 'マスカット', '🍑'), P('島根', 'しまね', '県', '松江', 'まつえ', '中国', '出雲大社', 'しじみ', '🐚'), P('広島', 'ひろしま', '県', '広島', 'ひろしま', '中国', 'かき', 'もみじまんじゅう', '🍁'), P('山口', 'やまぐち', '県', '山口', 'やまぐち', '中国', 'ふぐ', '秋吉台', '🐡'),
    P('香川', 'かがわ', '県', '高松', 'たかまつ', '四国', 'さぬきうどん', 'オリーブ', '🫒'), P('徳島', 'とくしま', '県', '徳島', 'とくしま', '四国', '阿波おどり', 'すだち', '💃'), P('高知', 'こうち', '県', '高知', 'こうち', '四国', 'かつおの たたき', 'よさこい', '🐟'), P('愛媛', 'えひめ', '県', '松山', 'まつやま', '四国', 'みかん', '道後温泉', '🍊'),
    P('福岡', 'ふくおか', '県', '福岡', 'ふくおか', '九州', 'めんたいこ', 'とんこつラーメン', '🍥'), P('佐賀', 'さが', '県', '佐賀', 'さが', '九州', '有田焼', 'バルーンフェスタ', '🎈'), P('長崎', 'ながさき', '県', '長崎', 'ながさき', '九州', 'カステラ', 'ちゃんぽん', '🍰'), P('大分', 'おおいた', '県', '大分', 'おおいた', '九州', '別府温泉', 'かぼす', '♨️'), P('熊本', 'くまもと', '県', '熊本', 'くまもと', '九州', '阿蘇山', '熊本城', '🌋'), P('宮崎', 'みやざき', '県', '宮崎', 'みやざき', '九州', 'マンゴー', 'チキン南蛮', '🥭'), P('鹿児島', 'かごしま', '県', '鹿児島', 'かごしま', '九州', '桜島', 'さつまいも', '🍠'), P('沖縄', 'おきなわ', '県', '那覇', 'なは', '九州', 'シーサー', 'さとうきび', '🌺'),
  ];
  const PER = 12; PREF.forEach((p, i) => { p.i = i; p.id = 'p' + i; p.ks = KAN.slice(i * PER, (i + 1) * PER).map((x) => x.k); });
  const rb = (t, y) => `<ruby>${t}<rt>${y}</rt></ruby>`; const pn = (p) => rb(p.name, p.yomi);
  const cleared = (i) => K.lad('p' + i).cur >= 5; const openP = (i) => i === 0 || cleared(i - 1);
  const frontier = () => { let i = 0; while (i < PREF.length - 1 && cleared(i)) i++; return i; };

  /* ---------- 書き順の判定 ---------- */
  let probe = null;
  function pathPts(d, n = 20) { if (!probe) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden'; probe = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.appendChild(probe); document.body.appendChild(s); } probe.setAttribute('d', d); const L = probe.getTotalLength(); const out = []; for (let i = 0; i < n; i++) { const p = probe.getPointAtLength((L * i) / (n - 1)); out.push([p.x, p.y]); } out.len = L; return out; }
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function resample(pts, n = 20) { let L = 0; for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]); const out = [pts[0]]; if (L === 0) { while (out.length < n) out.push(pts[0]); out.len = 0; return out; } const step = L / (n - 1); let acc = 0, j = 1, prev = pts[0]; while (out.length < n - 1 && j < pts.length) { const d = dist(prev, pts[j]); if (acc + d >= step && d > 0) { const t = (step - acc) / d; prev = [prev[0] + (pts[j][0] - prev[0]) * t, prev[1] + (pts[j][1] - prev[1]) * t]; out.push(prev); acc = 0; } else { acc += d; prev = pts[j]; j++; } } while (out.length < n) out.push(pts[pts.length - 1]); out.len = L; return out; }
  function judgeStroke(user, d, tol) { const t = pathPts(d), u = resample(user); if (u.len < 5 && t.len > 14) return 'short'; const fw = dist(u[0], t[0]) + dist(u[19], t[19]), bw = dist(u[0], t[19]) + dist(u[19], t[0]); if (bw < fw - 12 && t.len > 16) return 'rev'; let s = 0; for (let i = 0; i < 20; i++) s += dist(u[i], t[i]); const avg = s / 20, r = u.len / Math.max(6, t.len); return avg < tol && dist(u[0], t[0]) < tol * 1.7 && dist(u[19], t[19]) < tol * 1.9 && r > 0.35 && r < 2.6 ? 'ok' : 'ng'; }

  /* お手本つきの漢字（アニメーションもできる） */
  function kanjiSvg(k, o = {}) { const st = window.KVG[k] || []; return `<svg viewBox="0 0 109 109" class="ksvg ${o.cls || ''}"><rect x="1" y="1" width="107" height="107" rx="6" class="kbg"/><path d="M54.500 3V106M3 54.500H106" class="kgrid"/>${st.map((d, i) => `<path d="${d}" class="kst" data-i="${i}"/>`).join('')}</svg>`.replace(/54\.500/g, '54.5'); }
  function animate(svg) { const ps = $$('.kst', svg); ps.forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.style.transition = 'none'; }); ps.forEach((p, i) => K.later(() => { p.style.transition = 'stroke-dashoffset .45s ease'; p.style.strokeDashoffset = 0; }, 150 + i * 520)); }
  function kanjiCard(k) { const e = KAN[KIDX[k]]; K.modal(`<div class="kcard"><div class="kcl" id="kanim">${kanjiSvg(k)}</div><div class="kcr"><p class="kmeta">${e.g}年生の 漢字　${(window.KVG[k] || []).length}画</p>${e.words.map((w) => `<p class="kw">${rb(w.word, w.yomi)}</p>`).join('')}<button class="btn sub" id="kagain">もう 一ど 見る</button></div></div>`, [{ label: 'とじる' }]); const sv = $('#kanim svg'); animate(sv); $('#kagain').onclick = () => animate(sv); }

  /* 書く問題の本体 */
  function writer(box, k, guide, done) {
    const st = window.KVG[k]; let cur = 0, miss = 0, help = 0, missHere = 0, pts = null, fin = false; const tol = guide ? 15 : 21;
    box.innerHTML = `<div class="wr"><div class="wpad"><svg viewBox="0 0 109 109" class="ksvg wsvg" id="wsvg"><rect x="1" y="1" width="107" height="107" rx="6" class="kbg"/><path d="M54.5 3V106M3 54.5H106" class="kgrid"/><g id="wghost"></g><g id="wdone"></g><polyline id="wlive" class="klive" points=""/></svg><div class="wmsg" id="wmsg"></div></div><div class="wside"><div class="wcount"><b id="wn">1</b> / ${st.length} 画目</div><button class="btn sub" id="whint">${guide ? '書きじゅんを 見る' : 'ヒント'}</button><button class="btn sub" id="wclr">はじめから</button></div></div>`;
    const svg = $('#wsvg', box), ghost = $('#wghost', box), doneG = $('#wdone', box), live = $('#wlive', box), msg = $('#wmsg', box);
    const draw = () => { ghost.innerHTML = guide ? st.map((d, i) => (i >= cur ? `<path d="${d}" class="kghost ${i === cur ? 'now' : ''}"/>` : '')).join('') + (cur < st.length ? (() => { const p = pathPts(st[cur], 2)[0]; return `<circle cx="${p[0]}" cy="${p[1]}" r="4" class="kstart"/>`; })() : '') : ''; doneG.innerHTML = st.slice(0, cur).map((d) => `<path d="${d}" class="kst on"/>`).join(''); $('#wn', box).textContent = Math.min(cur + 1, st.length); };
    const say = (t, cls) => { msg.textContent = t; msg.className = 'wmsg show ' + (cls || ''); };
    const xy = (e) => { const r = svg.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 109, ((e.clientY - r.top) / r.height) * 109]; };
    const finish = () => { fin = true; draw(); say('できた！', 'ok'); const ok = guide ? miss <= st.length : help === 0 && miss <= Math.ceil(st.length * 0.5); K.later(() => done(ok), 550); };
    const accept = () => { cur++; missHere = 0; K.sfx('pop'); draw(); if (cur >= st.length) finish(); };
    svg.onpointerdown = (e) => { if (fin) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} pts = [xy(e)]; msg.className = 'wmsg'; };
    svg.onpointermove = (e) => { if (!pts) return; pts.push(xy(e)); live.setAttribute('points', pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')); };
    svg.onpointerup = svg.onpointercancel = () => { if (!pts) return; const u = pts; pts = null; live.setAttribute('points', ''); if (u.length < 2 && pathPts(st[cur]).len > 14) return; const r = judgeStroke(u, st[cur], tol); if (r === 'ok') accept(); else { miss++; missHere++; K.sfx('ng'); say(r === 'rev' ? 'むきが ぎゃくだよ' : r === 'short' ? 'もう少し 長く' : guide ? '赤い 線を なぞろう' : 'ちがうよ。もう 一ど', 'ng'); if (!guide && missHere >= 2) { help++; ghost.innerHTML = `<path d="${st[cur]}" class="kghost now"/>`; } } };
    $('#whint', box).onclick = () => { if (fin) return; help++; if (guide) { const t = document.createElement('div'); t.innerHTML = kanjiSvg(k, { cls: 'wanim' }); const a = t.firstChild; $('.wpad', box).appendChild(a); animate(a); K.later(() => a.remove(), 600 + st.length * 520 + 700); } else ghost.innerHTML = `<path d="${st[cur]}" class="kghost now"/>`; };
    $('#wclr', box).onclick = () => { if (fin) return; cur = 0; missHere = 0; draw(); };
    box.__auto = () => { cur = st.length; finish(); };
    draw();
  }

  /* ---------- 問題 ---------- */
  const YOMI = KAN.flatMap((e) => e.words.map((w) => w.yomi));
  /* 同じ 読みで ほかの 漢字も 正しく なる ことば（会う・合う など）は、書く・えらぶ 問題に 出さない */
  const SAME = new Set('会う 合う 切る 着る 鳴く 泣く 話す 放す 歯 葉 羽 暑い 熱い 代わる 変わる 詩 指名 速い 登る 鼻 皮 元 実 物 血 芽 役 点 線 礼 県 巣 根 付ける 返す 帰る 直す 治る 買う 固い 周り 回る 器械 以外 辞典 協会 二階 初めて 始める 努める 船 倉 橋 息 丸 門 旗 位 席 炭 沖 置く 氏'.split(' '));
  const pickW = (e) => { const w = e.words.filter((x) => !SAME.has(x.word)); return pick(w.length ? w : e.words); };
  const hi = (w, k) => w.word.replace(k, `<em>${k}</em>`);
  function qYomi(k) { const e = KAN[KIDX[k]], w = pick(e.words); const near = shuffle(YOMI.filter((y) => y !== w.yomi && Math.abs(y.length - w.yomi.length) <= 1 && !e.words.some((x) => x.yomi === y))); return { id: k, srs: ['k', k], prompt: `<span class="kq">${hi(w, k)}</span><small class="qsub">の 読み方は？</small>`, say: false, choices: K.textChoices(w.yomi, near.slice(0, 12).concat(near.length < 3 ? shuffle(YOMI.filter((y) => y !== w.yomi && !e.words.some((x) => x.yomi === y))).slice(0, 6) : []), 4), cols: 2, chCls: 'yomis', explain: `${rb(w.word, w.yomi)}` }; }
  function qPick(k) { const e = KAN[KIDX[k]], w = pickW(e); const pool = shuffle(KAN.filter((x) => x.g === e.g && x.k !== k && !w.word.includes(x.k)).map((x) => x.k)).slice(0, 3); return { id: k, srs: ['k', k], prompt: `<span class="kq">${rb(w.word.replace(k, '<em class="bx">□</em>'), w.yomi)}</span><small class="qsub">□に 入る 漢字は？</small>`, say: false, choices: shuffle([{ html: k, ok: true }, ...pool.map((x) => ({ html: x, ok: false }))]), cols: 4, chCls: 'kans', explain: rb(w.word, w.yomi) }; }
  function qWrite(k, guide) { const e = KAN[KIDX[k]], w = guide ? pick(e.words) : pickW(e); return { id: k, srs: ['k', k], type: 'custom', tries: guide ? 3 : 2, prompt: `<span class="kq sm">${rb(w.word.replace(k, '<em class="bx">□</em>'), w.yomi)}</span><small class="qsub">□の 漢字を ${guide ? 'なぞろう' : '書こう'}</small>`, say: false, answerText: `<span class="ansk">${k}</span>`, hint: guide ? '赤い 線を、点の ところから なぞろう' : `${kanjiSvg(k, { cls: 'hintk' })}`, render: (box, done) => writer(box, k, guide, done), auto: (box) => box.__auto() }; }
  function qFact(p) {
    const t = ri(0, 3), others = (f) => shuffle(PREF.filter((x) => x !== p && f(x)));
    if (t === 0 && p.name !== '東京') { const o = others((x) => x.cap !== p.cap && x.name !== '東京').slice(0, 3); return { skill: 'geo', prompt: `${pn(p)}${p.full.slice(p.name.length)}の ${{ 県: '県庁', 府: '府庁', '': '道庁' }[p.full.slice(p.name.length)]}が ある 市は？`, choices: shuffle([p, ...o].map((x) => ({ html: rb(x.cap, x.capY) + '市', ok: x === p }))), cols: 2, explain: `${rb(p.cap, p.capY)}市` }; }
    if (t === 1) { const m = pick(p.mei); const o = others((x) => !x.mei.includes(m)).slice(0, 3); return { skill: 'geo', prompt: `「${m}」で 有名なのは どこ？`, choices: shuffle([p, ...o].map((x) => ({ html: pn(x), ok: x === p }))), cols: 2 }; }
    if (t === 2) { const o = others((x) => x.reg === p.reg).slice(0, 3); const list = o.length >= 3 ? o : others(() => true).slice(0, 3); return { skill: 'geo', prompt: '赤い ところは 何県？', vis: mapSvg({ hl: p.i, mini: 1 }), choices: shuffle([p, ...list].map((x) => ({ html: pn(x), ok: x === p }))), cols: 2 }; }
    const regs = ['北海道', '東北', '関東', '中部', '近畿', '中国', '四国', '九州']; return { skill: 'geo', prompt: `${pn(p)}は 何地方？`, choices: K.textChoices(p.reg === '北海道' ? '北海道地方' : p.reg + '地方', regs.filter((r) => r !== p.reg).map((r) => (r === '北海道' ? '北海道地方' : r + '地方')), 4), cols: 2 };
  }

  /* ---------- 地図 ---------- */
  function mapSvg(o = {}) {
    const fr = frontier();
    return `<svg viewBox="-5 15 1030 975" class="jmap ${o.mini ? 'mini' : ''}">${PREF.map((p) => { const m = window.JPMAP[p.full]; if (!m) return ''; let cls = 'pf'; if (o.hl != null) cls += p.i === o.hl ? ' hl' : ' dim'; else { const L = K.lad(p.id); cls += cleared(p.i) ? ((L.stars[4] || 0) >= 3 ? ' gold' : ' done') : openP(p.i) ? (p.i === fr ? ' now' : ' open') : ' lock'; } return `<path d="${m.d}" class="${cls}" data-p="${p.i}"/>`; }).join('')}${o.hl == null ? PREF.filter((p) => cleared(p.i)).map((p) => { const m = window.JPMAP[p.full]; return `<text x="${m.c[0]}" y="${m.c[1] + 7}" class="stamp">${p.emo}</text>`; }).join('') + '<rect x="12" y="40" width="190" height="130" rx="10" class="inset"/><text x="24" y="62" class="insl">おきなわ</text>' : ''}</svg>`;
  }

  /* ---------- 県ごとのメニュー ---------- */
  const draft = (p, n) => { const ids = K.srsPick('k', p.ks, n); if (p.i > 0 && n >= 8) { const old = PREF.slice(0, p.i).flatMap((x) => x.ks); const due = K.srsPick('k', old, 2); ids.splice(n - 2, 2, ...due); } return shuffle(ids); };
  PREF.forEach((p) => {
    let q = [];
    const seq = (n, f) => (i) => { if (i === 0) q = draft(p, n); return f(q[i % q.length], i); };
    K.defRoom({ id: p.id, title: `${p.name}${p.full.slice(p.name.length)}`, cls: 'kq-room', n: 10, speak: false,
      levels: [
        { name: 'よみ ノック', sub: '読み方を えらぶ', n: 10, par: 60, gen: seq(10, (k) => qYomi(k)) },
        { name: 'えらぶ ノック', sub: '□に 入る 漢字を えらぶ', n: 10, par: 70, gen: seq(10, (k) => qPick(k)) },
        { name: 'なぞり れんしゅう', sub: '書きじゅんの とおりに なぞる', n: 6, gen: seq(6, (k) => qWrite(k, true)), lesson: `<h2>書きじゅんを まもって</h2><p>うすい 線の 上を、<b>赤い 点から</b> なぞります。<br>1画ずつ、じゅん番どおりに 書くと 字が きれいに なります。</p><p>わからないときは「書きじゅんを 見る」を おそう。</p>` },
        { name: 'かき ノック', sub: 'お手本なしで 書く', n: 6, gen: seq(6, (k) => qWrite(k, false)) },
        { name: `${p.name}代表せん`, sub: '読み・書き・ご当地クイズ　8点で 勝ち', n: 10, gen: seq(8, (k, i) => (i === 3 || i === 7 ? qFact(p) : i % 3 === 2 ? qWrite(k, false) : i % 2 ? qPick(k) : qYomi(k))) },
      ],
      hud: (el, root, o) => { if (!/代表せん/.test(o.title)) return; el.innerHTML = `<div class="vs"><span class="vme">きみ <b id="vsu">0</b></span><i>−</i><span class="vop"><b id="vst">0</b> ${p.name}代表</span></div>`; },
      onAnswer: (ok, info) => { const e = $(ok && info.first ? '#vsu' : !ok ? '#vst' : '#none'); if (e) { e.textContent = +e.textContent + 1; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } },
    });
  });
  const roomBase = K.routes.room;
  K.routes.room = (id) => {
    roomBase(id); const p = PREF[+id.slice(1)], head = $('.rhead');
    head.innerHTML = `<div class="phead"><div class="pmap">${mapSvg({ hl: p.i, mini: 1 })}</div><div class="pinfo"><p class="preg">${p.reg}${p.reg === '北海道' ? '' : '地方'}</p><h2>${pn(p)}<small>${p.full.slice(p.name.length)}</small> <span class="pemo">${p.emo}</span></h2><p>県庁所在地：${p.name === '東京' ? '都庁は ' + rb(p.cap, p.capY) : rb(p.cap, p.capY) + '市'}</p><p>有名な もの：${p.mei.join('、')}</p></div></div><div class="pks"><small>この県で おぼえる 漢字（おすと 書きじゅんが 見られる）</small><div>${p.ks.map((k) => { const s = K.srs('k')[k]; return `<button class="kchip b${s ? s.b : 0}" data-k="${k}">${k}</button>`; }).join('')}</div></div>`;
    $$('.kchip').forEach((b) => (b.onclick = () => kanjiCard(b.dataset.k)));
    if (cleared(p.i) && p.i < PREF.length - 1) { const n = PREF[p.i + 1]; const c = document.createElement('div'); c.className = 'cta'; c.innerHTML = `<button class="btn pri big go" data-nav="room:${n.id}">つぎは ${n.name}へ</button>`; $('.scr').appendChild(c); }
  };

  /* ---------- ふくしゅう ---------- */
  K.routes.review = () => {
    const known = PREF.filter((p) => K.lad(p.id).cur > 0 || p.i === 0).flatMap((p) => p.ks); const ids = shuffle(K.srsPick('k', known, 10));
    K.quiz({ title: 'ふくしゅう ノック', n: 10, skill: 'review', back: ['home'], cls: 'kq-room', speak: false, timer: true, gen: (i) => { const k = ids[i % ids.length]; return i % 4 === 3 ? qWrite(k, false) : i % 2 ? qPick(k) : qYomi(k); },
      onDone: (r) => { let coins = r.right * 5; const dm = K.dailyTick(); if (dm) coins += dm; K.S.coins += coins; K.S.xp += r.right; K.S.reviews++; const nb = K.checkBadges(); K.save(); K.result({ title: r.right >= 9 ? 'ナイス ふくしゅう！' : 'ふくしゅう おわり', stars: r.right >= 10 ? 3 : r.right >= 8 ? 2 : r.right >= 6 ? 1 : 0, right: r.right, total: 10, coins, msg: (dm ? '<p class="dm">きょうの もくひょう たっせい！</p>' : '') + nb.map((b) => `<p class="newbadge">バッジ「${b.name}」を ゲット！</p>`).join(''), btns: [{ label: 'もう 一回', nav: ['review'] }, { label: 'ホームへ', nav: ['home'] }] }); } });
  };

  /* ---------- ホーム ---------- */
  const mastered = () => Object.values(K.srs('k')).filter((x) => x.b >= 3).length;
  K.routes.home = () => {
    const fr = frontier(), p = PREF[fr], L = K.lad(p.id), lv = Math.min(L.cur, 4), nClr = PREF.filter((x) => cleared(x.i)).length, all = nClr >= PREF.length;
    const regs = ['関東', '中部', '東北', '北海道', '近畿', '中国', '四国', '九州'];
    K.screen(`<main class="scr home"><header class="hd"><div class="hdt"><small>全国 47都道府県 遠征</small><h1>漢字甲子園</h1></div><div class="hstats"><span><b>${nClr}</b><small>/ 47 県</small></span><span><b>${mastered()}</b><small>/ ${KAN.length} 字</small></span><span class="coin" id="coin">${K.ico('star')}<b>${K.fmt(K.S.coins)}</b></span></div></header>
      <section class="top"><div class="mapw" id="mapw">${mapSvg()}</div><div class="side"><button class="tcta go" id="next"><small>${all ? '全国せいは！ もう 一ど' : 'つぎの しあい'}</small><b>${p.emo} ${p.name}${p.full.slice(p.name.length)}</b><em>${lv + 1}. ${K.rooms[p.id].levels[lv].name.replace(/<[^>]+>/g, '')}</em><span class="tgo">プレイボール</span></button><button class="tcta alt" data-nav="review"><small>わすれかけた 漢字から 出る</small><b>ふくしゅう ノック</b><span class="tgo">10もん</span></button>${K.dailyHtml()}${K.rankHtml()}</div></section>
      <h2 class="sec">遠征の きろく</h2>${regs.map((r) => `<div class="reg"><h3>${r}</h3><div class="pchips">${PREF.filter((x) => x.reg === r).map((x) => { const st = cleared(x.i) ? 'done' : openP(x.i) ? 'open' : 'lock'; return `<button class="pchip ${st}" ${st === 'lock' ? 'disabled' : ''} data-nav="room:${x.id}"><span>${st === 'done' ? x.emo : st === 'lock' ? K.ico('lock') : '⚾'}</span>${x.name}</button>`; }).join('')}</div></div>`).join('')}
      <h2 class="sec">バッジ</h2>${K.badgesHtml()}<footer class="hfoot">${K.parentBtn()}</footer></main>`, 'homev');
    $('#next').onclick = () => { K.sfx('tap'); K.nav('room', p.id); };
    $$('#mapw .pf').forEach((e) => (e.onclick = () => { const i = +e.dataset.p; if (openP(i)) { K.sfx('tap'); K.nav('room', PREF[i].id); } else { K.sfx('ng'); K.toast(`${PREF[i - 1].name}に 勝つと 行けるよ`, 1300, 'ng'); } }));
    K.bindParent();
  };

  /* ---------- 起動 ---------- */
  const med = (t) => `<b class="med">${t}</b>`; const regDone = (r) => PREF.filter((x) => x.reg === r).every((x) => cleared(x.i)); const nC = () => PREF.filter((x) => cleared(x.i)).length;
  K.init({
    key: 'kanji', title: '漢字甲子園', n: 10, unlockAt: 2, coinPer: 5, dailyGoal: 3, dailyLabel: 'きょうの 3まい', lessonTitle: 'かんとくの 話', comboWord: 'れんぞく',
    defaults: { reviews: 0 }, praise: ['ナイス！', 'ストライク！', 'いいぞ！', 'ヒット！'], confetti: ['#c8341f', '#1f6b4a', '#d9a521', '#fff', '#4aa3d8'], txtOpen: 'つぎの メニューが ひらいた！', txtPerfect: 'かんぺき！',
    ranks: [[0, 'ほけつ'], [50, 'ベンチ入り'], [150, 'レギュラー'], [350, 'クリーンナップ'], [700, 'エース'], [1200, 'キャプテン'], [2000, '甲子園の 星']],
    parentExtra: () => `<section><h2>遠征と漢字</h2><p class="pnote">勝った県 ${nC()} / 47　　しっかり覚えた漢字 ${mastered()} / ${KAN.length}（2年 160字・3年 200字・4年 202字）</p><p class="pnote">下の表は県ごとの記録です。レベル5（代表せん）で8問以上正解すると次の県へ進めます。</p></section>`,
    badges: [
      { id: 'k1', name: 'はじめての 1勝', icon: med('一'), test: () => nC() >= 1 }, { id: 'kanto', name: '関東 せいは', icon: med('東'), test: () => regDone('関東') }, { id: 'tohoku', name: '東北 せいは', icon: med('北'), test: () => regDone('東北') },
      { id: 'chubu', name: '中部 せいは', icon: med('中'), test: () => regDone('中部') }, { id: 'kinki', name: '近畿 せいは', icon: med('近'), test: () => regDone('近畿') }, { id: 'chugoku', name: '中国 せいは', icon: med('国'), test: () => regDone('中国') }, { id: 'shikoku', name: '四国 せいは', icon: med('四'), test: () => regDone('四国') }, { id: 'kyushu', name: '九州 せいは', icon: med('九'), test: () => regDone('九州') },
      { id: 'all', name: '全国 せいは', icon: med('全'), test: () => nC() >= 47 }, { id: 'g2', name: '2年の 漢字 しゅうりょう', icon: med('二'), test: () => nC() >= 14 }, { id: 'g3', name: '3年の 漢字 しゅうりょう', icon: med('三'), test: () => nC() >= 30 },
      { id: 'm50', name: '漢字 50字', icon: med('字'), test: () => mastered() >= 50 }, { id: 'm200', name: '漢字 200字', icon: med('博'), test: () => mastered() >= 200 }, { id: 'rv', name: 'ふくしゅう 10回', icon: med('復'), test: (S) => S.reviews >= 10 },
      { id: 's3', name: '3日 れんぞく', icon: med('続'), test: () => K.streakDays() >= 3 }, { id: 's7', name: '7日 れんぞく', icon: med('週'), test: () => K.streakDays() >= 7 }, { id: 's30', name: '30日 れんぞく', icon: med('月'), test: () => K.streakDays() >= 30 },
    ],
    about: `<p>小学2年生が、2年の復習から3・4年の漢字（合わせて562字）までを、群馬県から全国47都道府県を回りながら学べるように作っています。</p><ul><li>1つの県で12字。「読む→選ぶ→なぞる→書く→代表戦」の5ステップです。公文式のように、短い枚数をくり返し、時間を計り、ほぼ満点で次へ進みます。</li><li>書く問題は書き順と向きを見て判定します。お手本なしの「かき ノック」は、ヒントを使うか書き直しが多いと不正解になります。</li><li>まちがえた漢字は間隔をあけてくり返し出ます（ふくしゅう ノック、各県の問題にも2問まざります）。</li><li>代表戦には県庁所在地・名物・位置のクイズが入ります。4年で習う都道府県名の漢字の準備になります。</li><li>書き順データは KanjiVG（© Ulrich Apel、CC BY-SA 3.0）、地図は「地球地図日本」（国土地理院）をもとにしています。沖縄県は左上に拡大して置き、一部の離島は省いています。</li><li>ことばの読みは代表的なもの2つにしぼっています。学校で習う読みとちがうものがあれば直します。</li></ul>`,
  });
})();
