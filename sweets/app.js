/* きらきらスイーツ＆ステージ：おみせ・おきがえ・ステージ・ショーケース */
(function () {
  'use strict';
  const { $, $$, pick, range } = K;
  const DRESS = [
    { id: 'ichigo', name: 'いちご', a: '#ff7fa8', b: '#fff', p: 0 }, { id: 'mint', name: 'ミント', a: '#7ccfc0', b: '#eafff9', p: 40 }, { id: 'lemon', name: 'レモン', a: '#ffd35c', b: '#fffbe0', p: 40 },
    { id: 'lav', name: 'ラベンダー', a: '#b49cf0', b: '#f3edff', p: 60 }, { id: 'sora', name: 'そらいろ', a: '#7bbcf0', b: '#eef8ff', p: 60 }, { id: 'choco', name: 'チョコ', a: '#8a5a44', b: '#ffd9c2', p: 80 },
    { id: 'niji', name: 'にじ', a: 'url(#gniji)', b: '#fff', p: 150 }, { id: 'hoshi', name: 'ほしぞら', a: '#3b3f8f', b: '#ffe08a', p: 200, stars: 1 },
  ];
  const HAIR = [{ id: 'twin', name: 'ツインテール', p: 0 }, { id: 'long', name: 'ロング', p: 30 }, { id: 'bob', name: 'ボブ', p: 30 }, { id: 'odango', name: 'おだんご', p: 50 }];
  const HCOL = [{ id: 'brown', c: '#7a4b34' }, { id: 'pink', c: '#ff9ec0' }, { id: 'black', c: '#3a2a3a' }, { id: 'gold', c: '#f2c25a' }, { id: 'mint', c: '#7fd6c4' }];
  const ACC = [{ id: 'none', name: 'なし', p: 0 }, { id: 'ribbon', name: 'リボン', p: 20 }, { id: 'flower', name: 'おはな', p: 40 }, { id: 'star', name: 'ほし', p: 60 }, { id: 'tiara', name: 'ティアラ', p: 80 }, { id: 'neko', name: 'ねこみみ', p: 100 }];
  const ITEM = [{ id: 'none', name: 'なし', p: 0 }, { id: 'mic', name: 'マイク', p: 30 }, { id: 'light', name: 'ペンライト', p: 50 }, { id: 'wand', name: 'ステッキ', p: 70 }];
  const STAGE = [{ id: 'ichigo', name: 'いちご ステージ', p: 0, bg: ['#ffd6e4', '#ff9ec0'] }, { id: 'oshiro', name: 'ゆめの おしろ', p: 120, bg: ['#e9dcff', '#b49cf0'] }, { id: 'hoshi', name: 'ほしぞら ステージ', p: 160, bg: ['#2a2d6e', '#6a5acd'] }, { id: 'niji', name: 'にじの くも', p: 200, bg: ['#d4f1ff', '#ffe6f0'] }];
  const CATS = [['dress', 'ドレス', DRESS], ['hair', 'かみがた', HAIR], ['acc', 'かざり', ACC], ['item', 'もちもの', ITEM], ['stage', 'ステージ', STAGE]];
  const by = (list, id) => list.find((x) => x.id === id) || list[0];

  /* ---------- アイドル（オリジナル）の絵 ---------- */
  function doll(L, o = {}) {
    const d = by(DRESS, L.dress), hc = by(HCOL, L.hcol).c, sk = '#ffe3d0', ol = '#5b3a4a';
    const hairBack = { twin: `<path d="M48 78c-30 6-40 50-26 86 12-6 20-26 22-50zM152 78c30 6 40 50 26 86-12-6-20-26-22-50z" fill="${hc}"/><circle cx="50" cy="74" r="9" fill="${d.a}"/><circle cx="150" cy="74" r="9" fill="${d.a}"/>`, long: `<path d="M50 70c-14 40-12 90-4 120h108c8-30 10-80-4-120z" fill="${hc}"/>`, bob: `<path d="M48 72c-10 26-6 52 2 66h100c8-14 12-40 2-66z" fill="${hc}"/>`, odango: `<circle cx="58" cy="40" r="20" fill="${hc}"/><circle cx="142" cy="40" r="20" fill="${hc}"/>` }[L.hair] || '';
    const acc = { none: '', ribbon: `<path d="M100 34 76 22v24zM100 34l24-12v24z" fill="${d.a}" stroke="${ol}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="100" cy="34" r="6" fill="#fff" stroke="${ol}" stroke-width="2.5"/>`, flower: `<g transform="translate(134 44)">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${9 * Math.cos((a * Math.PI) / 180)}" cy="${9 * Math.sin((a * Math.PI) / 180)}" r="7" fill="#fff" stroke="${ol}" stroke-width="2"/>`).join('')}<circle r="5" fill="#ffd35c"/></g>`, star: `<path d="m136 26 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd35c" stroke="${ol}" stroke-width="2.5" stroke-linejoin="round"/>`, tiara: `<path d="M74 40l8-20 9 12 9-18 9 18 9-12 8 20z" fill="#ffd35c" stroke="${ol}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="100" cy="24" r="4" fill="#ff7fa8"/>`, neko: `<path d="M62 46 58 16l26 14zM138 46l4-30-26 14z" fill="${hc}" stroke="${ol}" stroke-width="2.5" stroke-linejoin="round"/><path d="M66 38 64 24l12 7zM134 38l2-14-12 7z" fill="#ffc2d6"/>` }[L.acc] || '';
    const item = { none: '', mic: `<g transform="translate(150 150) rotate(20)"><rect x="-4" y="0" width="8" height="26" rx="3" fill="${ol}"/><circle cy="-4" r="9" fill="#d9dee6" stroke="${ol}" stroke-width="2.5"/></g>`, light: `<g transform="translate(152 140) rotate(25)"><rect x="-3" y="4" width="6" height="18" rx="3" fill="${ol}"/><rect x="-5" y="-30" width="10" height="36" rx="5" fill="#fff38a" stroke="${ol}" stroke-width="2.5"/></g>`, wand: `<g transform="translate(152 142) rotate(25)"><rect x="-2.5" y="-6" width="5" height="34" rx="2.5" fill="#ffb3cd" stroke="${ol}" stroke-width="2"/><path d="m0-30 5 10 11 1-8 8 2 11-10-6-10 6 2-11-8-8 11-1z" fill="#ffd35c" stroke="${ol}" stroke-width="2.5" stroke-linejoin="round"/></g>` }[L.item] || '';
    const stars = d.stars ? [[78, 208], [112, 222], [96, 196], [130, 204], [66, 226]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#ffe08a"/>`).join('') : '';
    return `<svg viewBox="0 0 200 300" class="doll ${o.cls || ''}" aria-hidden="true"><defs><linearGradient id="gniji" x1="0" x2="1"><stop offset="0" stop-color="#ff9ec0"/><stop offset=".33" stop-color="#ffd35c"/><stop offset=".66" stop-color="#7ccfc0"/><stop offset="1" stop-color="#b49cf0"/></linearGradient></defs>
      <g class="dbody">${hairBack}
      <path d="M82 232v36M118 232v36" stroke="${sk}" stroke-width="13" stroke-linecap="round"/><path d="M72 274h20v8H70zM108 274h20l2 8h-22z" fill="${d.a}" stroke="${ol}" stroke-width="2.5" stroke-linejoin="round"/>
      <g class="armL"><path d="M72 150 46 176" stroke="${sk}" stroke-width="12" stroke-linecap="round"/></g>
      <g class="armR"><path d="M128 150 152 152" stroke="${sk}" stroke-width="12" stroke-linecap="round"/>${item}</g>
      <path d="M100 168 C60 170 44 214 40 240 Q100 262 160 240 C156 214 140 170 100 168z" fill="${d.a}" stroke="${ol}" stroke-width="3" stroke-linejoin="round"/>${stars}
      <path d="M42 236q10 10 19 0 10 10 20 0 10 10 19 0 10 10 20 0 10 10 19 0 10 10 19 0" fill="none" stroke="${d.b}" stroke-width="7" stroke-linecap="round"/>
      <path d="M74 138h52l6 36q-32 10-64 0z" fill="${d.a}" stroke="${ol}" stroke-width="3" stroke-linejoin="round"/><path d="M84 140q16 14 32 0" fill="none" stroke="${d.b}" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="158" r="4" fill="${d.b}"/>
      <rect x="92" y="122" width="16" height="20" fill="${sk}"/>
      <g class="dhead"><circle cx="100" cy="86" r="46" fill="${sk}" stroke="${ol}" stroke-width="3"/>
      <path d="M54 86c-4-40 24-54 46-54s50 14 46 54c-8-22-22-30-36-32-6 10-20 16-34 14-10 2-18 8-22 18z" fill="${hc}" stroke="${ol}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="82" cy="94" rx="7" ry="9" fill="${ol}"/><ellipse cx="118" cy="94" rx="7" ry="9" fill="${ol}"/><circle cx="84.500" cy="90" r="3" fill="#fff"/><circle cx="120.500" cy="90" r="3" fill="#fff"/><circle cx="80" cy="98" r="1.500" fill="#fff"/><circle cx="116" cy="98" r="1.500" fill="#fff"/>
      <ellipse cx="70" cy="106" rx="8" ry="5" fill="#ffb3c6" opacity=".8"/><ellipse cx="130" cy="106" rx="8" ry="5" fill="#ffb3c6" opacity=".8"/>
      <path d="M92 110q8 8 16 0" fill="${o.sing ? '#ff7fa8' : 'none'}" stroke="${ol}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${acc}</g></g></svg>`.replace(/(\d)\.500/g, '$1.5');
  }
  const bunny = () => `<svg viewBox="0 0 120 130" class="bun" aria-hidden="true"><path d="M40 52C30 20 34 4 44 4s14 20 10 46zM80 52c10-32 6-48-4-48S62 24 66 50z" fill="#fff" stroke="#5b3a4a" stroke-width="3.500" stroke-linejoin="round"/><path d="M43 40c-3-14-2-24 1-26s6 12 5 24zM77 40c3-14 2-24-1-26s-6 12-5 24z" fill="#ffc2d6"/><ellipse cx="60" cy="82" rx="42" ry="38" fill="#fff" stroke="#5b3a4a" stroke-width="3.500"/><path d="M30 50q30-18 60 0l-4 12H34z" fill="#fff" stroke="#5b3a4a" stroke-width="3.500" stroke-linejoin="round"/><path d="M34 46c-8-22 12-30 26-22 14-8 34 0 26 22z" fill="#fff" stroke="#5b3a4a" stroke-width="3.500" stroke-linejoin="round"/><circle cx="46" cy="80" r="5" fill="#5b3a4a"/><circle cx="74" cy="80" r="5" fill="#5b3a4a"/><circle cx="47.500" cy="78" r="1.800" fill="#fff"/><circle cx="75.500" cy="78" r="1.800" fill="#fff"/><ellipse cx="36" cy="92" rx="7" ry="4.500" fill="#ffb3c6"/><ellipse cx="84" cy="92" rx="7" ry="4.500" fill="#ffb3c6"/><path d="M56 90h8l-4 5z" fill="#ff7fa8"/><path d="M52 98q8 8 16 0" fill="none" stroke="#5b3a4a" stroke-width="3" stroke-linecap="round"/></svg>`.replace(/(\d)\.(\d)00/g, '$1.$2');
  const shopFront = () => `<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" class="shop" aria-hidden="true"><rect width="800" height="300" fill="#fff6f8"/><rect y="230" width="800" height="70" fill="#ffe3ec"/>${range(0, 15).map((i) => `<path d="M${i * 54 - 10} 0h54v70q-27 26-54 0z" fill="${i % 2 ? '#fff' : '#ff9ec0'}" stroke="#f48fb1" stroke-width="2"/>`).join('')}<rect x="40" y="120" width="250" height="140" rx="18" fill="#eafff9" stroke="#7ccfc0" stroke-width="6"/><rect x="510" y="120" width="250" height="140" rx="18" fill="#eafff9" stroke="#7ccfc0" stroke-width="6"/><path d="M40 200h250M510 200h250" stroke="#7ccfc0" stroke-width="5"/>${[[80, 185], [140, 185], [200, 185], [250, 185], [560, 185], [620, 185], [680, 185], [730, 185], [100, 248], [170, 248], [240, 248], [570, 248], [640, 248], [710, 248]].map(([x, y], i) => `<text x="${x}" y="${y}" font-size="40" text-anchor="middle">${['🍰', '🧁', '🍩', '🍮', '🍪', '🍓', '🍭', '🍫', '🍬', '🍡', '🍒', '🍦', '🧁', '🍰'][i]}</text>`).join('')}</svg>`;

  /* ---------- ホーム ---------- */
  K.routes.home = () => {
    const S = K.S;
    const card = (R) => { const L = K.lad(R.id), done = Math.min(L.cur, R.levels.length); return `<button class="rc" data-nav="room:${R.id}"><span class="emo">${R.emo}</span><b>${R.title}</b><span class="hearts">${R.levels.map((_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</span></button>`; };
    K.screen(`<main class="scr home"><section class="hero">${shopFront()}<div class="sign"><small>パティスリー</small><b>きらきら スイーツ</b></div><div class="hb">${bunny()}</div><div class="hd">${doll(S.look)}</div><div class="hcoin"><span class="coin" id="coin">${K.cfg.coinIcon}<b>${K.fmt(S.coins)}</b></span></div></section>
      <section class="row2">${K.dailyHtml()}<button class="live" data-nav="stage"><span>🎤</span><b>ステージ</b><small>ファン ${K.fmt(S.fans)}にん</small></button></section>
      <h2 class="sec">きょうの おしごと</h2><section class="rooms">${K.roomList.map(card).join('')}</section>
      <h2 class="sec">おたのしみ</h2><section class="fun"><button class="fc" data-nav="dress"><span>👗</span><b>おきがえ</b></button><button class="fc" data-nav="stage"><span>🎤</span><b>ステージ</b></button><button class="fc" data-nav="case"><span>🍰</span><b>ショーケース</b><small>${Object.keys(S.case).length} / ${total()}</small></button></section>
      <footer class="hfoot">${K.parentBtn()}</footer></main>`, 'homev');
    K.bindParent();
    if (!S.seen.hello) { S.seen.hello = 1; K.save(); }
  };
  const total = () => K.roomList.reduce((a, r) => a + r.levels.length, 0);

  /* ---------- おきがえ ---------- */
  K.routes.dress = (cat = 'dress') => {
    const S = K.S, [, , list] = CATS.find((c) => c[0] === cat); const key = cat;
    const cur = cat === 'stage' ? S.stage : S.look[key];
    const sw = (it) => cat === 'dress' ? `<i class="sw" style="background:${it.id === 'niji' ? 'linear-gradient(90deg,#ff9ec0,#ffd35c,#7ccfc0,#b49cf0)' : it.a}"></i>` : cat === 'stage' ? `<i class="sw" style="background:linear-gradient(${it.bg[0]},${it.bg[1]})"></i>` : `<i class="mini">${doll(Object.assign({}, S.look, { [key]: it.id }), { cls: 'mini' })}</i>`;
    K.screen(`${K.bar('おきがえ', 'home')}<main class="scr dressv"><div class="dprev" style="background:linear-gradient(${by(STAGE, S.stage).bg.join(',')})">${doll(S.look, { cls: 'sway' })}</div><div class="dside"><div class="tabs">${CATS.map(([id, n]) => `<button class="tab ${id === cat ? 'on' : ''}" data-nav="dress:${id}">${n}</button>`).join('')}</div>
      ${cat === 'hair' ? `<div class="hcols">${HCOL.map((h) => `<button class="hc ${S.look.hcol === h.id ? 'on' : ''}" data-h="${h.id}" style="background:${h.c}" aria-label="かみの いろ"></button>`).join('')}</div>` : ''}
      <div class="shopg">${list.map((it) => { const own = it.p === 0 || S.own[cat + '.' + it.id]; return `<button class="si ${cur === it.id ? 'on' : ''} ${own ? '' : 'lock'}" data-id="${it.id}">${sw(it)}<b>${it.name}</b>${own ? '' : `<small>${K.cfg.coinIcon} ${it.p}</small>`}</button>`; }).join('')}</div></div></main>`, 'dress');
    $$('.hc').forEach((b) => (b.onclick = () => { S.look.hcol = b.dataset.h; K.save(); K.sfx('tap'); K.routes.dress(cat); }));
    $$('.si').forEach((b) => (b.onclick = async () => {
      const it = by(list, b.dataset.id), own = it.p === 0 || S.own[cat + '.' + it.id];
      if (!own) { if (S.coins < it.p) { K.sfx('ng'); K.say(`きらきらが たりないよ。あと ${it.p - S.coins}こ あつめよう`); K.toast(`あと ${it.p - S.coins}`, 1100, 'ng'); return; } S.coins -= it.p; S.own[cat + '.' + it.id] = 1; K.sfx('win'); K.confetti(40); K.say(`${it.name}を かったよ！`); } else K.sfx('pop');
      if (cat === 'stage') S.stage = it.id; else S.look[key] = it.id; K.checkBadges(); K.save(); K.routes.dress(cat);
    }));
  };

  /* ---------- ステージ ---------- */
  const SONGS = [
    { name: 'いちごの うた', bpm: 0.24, n: [[72, 1], [76, 1], [79, 1], [76, 1], [81, 2], [79, 2], [77, 1], [76, 1], [74, 1], [76, 1], [72, 4], [74, 1], [77, 1], [81, 1], [77, 1], [79, 2], [76, 2], [74, 1], [72, 1], [74, 1], [76, 1], [72, 4]] },
    { name: 'きらきら ダンス', bpm: 0.2, n: [[79, 1], [79, 1], [81, 1], [79, 1], [84, 2], [83, 2], [79, 1], [79, 1], [81, 1], [79, 1], [86, 2], [84, 2], [81, 1], [84, 1], [88, 2], [86, 1], [84, 1], [81, 2], [84, 1], [83, 1], [81, 1], [79, 1], [84, 4]] },
    { name: 'ゆめの ワルツ', bpm: 0.3, n: [[76, 2], [79, 1], [84, 2], [83, 1], [81, 2], [79, 1], [76, 3], [77, 2], [81, 1], [86, 2], [84, 1], [83, 2], [81, 1], [79, 3], [76, 2], [79, 1], [84, 3]] },
  ];
  K.routes.stage = () => {
    const S = K.S, st = by(STAGE, S.stage), fans = Math.min(60, 6 + Math.floor(S.fans / 20));
    K.screen(`${K.bar('ステージ', 'home')}<main class="scr stagev"><div class="stg" style="background:linear-gradient(${st.bg.join(',')})"><div class="curt l"></div><div class="curt r"></div><div class="spot"></div>${st.id === 'hoshi' ? range(0, 30).map((i) => `<i class="tw" style="left:${(i * 37) % 100}%;top:${(i * 23) % 60}%;animation-delay:${(i % 7) * 0.3}s"></i>`).join('') : ''}<div class="idol" id="idol">${doll(S.look, { cls: 'idle' })}</div><div class="floor"></div><div class="crowd">${range(1, fans).map((i) => `<i style="left:${(i * 61) % 100}%;--c:${['#ff7fa8', '#ffd35c', '#7ccfc0', '#b49cf0', '#7bbcf0'][i % 5]};animation-delay:${(i % 5) * 0.12}s"></i>`).join('')}</div></div>
      <div class="songs">${SONGS.map((s, i) => { const need = [0, 15, 40][i], ok = K.totalStars() >= need; return `<button class="btn ${i === 0 ? 'pri go' : 'sub'} big sg" data-i="${i}" ${ok ? '' : 'disabled'}>♪ ${s.name}${ok ? '' : `<small>ほし ${need}こで ひらく</small>`}</button>`; }).join('')}</div><p class="fansl">ファン ${K.fmt(S.fans)}にん</p></main>`, 'stage');
    $$('.sg').forEach((b) => (b.onclick = () => {
      const s = SONGS[b.dataset.i]; $$('.sg').forEach((x) => (x.disabled = true)); $('#idol').innerHTML = doll(S.look, { cls: 'dance', sing: 1 }); $('.stg').classList.add('on');
      const dur = K.melody(s.n, s.bpm, 'triangle', 0.12) || 4; K.melody(s.n.filter((_, i) => i % 2 === 0).map(([n, l]) => [n - 12, l * 2]), s.bpm, 'sine', 0.06);
      K.later(() => { const g = 3 + Math.floor(K.totalStars() / 3); S.fans += g; S.lives++; K.checkBadges(); K.save(); K.sfx('cheer'); K.confetti(90); K.say('ライブ だいせいこう！'); K.toast(`ファン +${g}`, 1400, 'ok'); K.later(() => K.routes.stage(), 1600); }, dur * 1000 + 300);
    }));
  };

  /* ---------- ショーケース（クリアの記念） ---------- */
  const CASE = ['🍪', '🍩', '🧁', '🍰', '🍮', '🍓', '🍬', '🍭', '🍫', '🍡', '🍒', '🍦', '🥞', '🍯', '🍎', '🍑', '🍇', '🍈', '🍌', '🍊', '🍋', '🥝', '🍐', '🥧', '🎂', '🍨', '🍧', '🥐', '🍞', '🧇', '🍘', '🥮', '🍙', '🥛', '🍵', '🧃', '🍹', '🥤', '🍼', '🫖', '🍏', '🥥'];
  K.routes.case = () => {
    const S = K.S; let idx = 0;
    K.screen(`${K.bar('ショーケース', 'home')}<main class="scr casev"><p class="cnote">レベルを クリアすると、おかしが ふえるよ</p>${K.roomList.map((R) => `<div class="shelf"><h3>${R.emo} ${R.title}</h3><div class="shrow">${R.levels.map((_, k) => { const e = CASE[idx++ % CASE.length]; const st = K.lad(R.id).stars[k] || 0; return `<span class="${st ? 'on' : ''} ${st === 3 ? 'gold' : ''}">${st ? e : '?'}</span>`; }).join('')}</div></div>`).join('')}<h2 class="sec">バッジ</h2>${K.badgesHtml()}</main>`, 'case');
  };

  /* ---------- 起動 ---------- */
  const emo = (e) => `<span class="be">${e}</span>`; const lv = (id) => (K.S.lad[id] ? K.S.lad[id].cur : 0);
  K.init({
    key: 'sweets', title: 'きらきらスイーツ＆ステージ', stable: ['dress', 'stage', 'case'], n: 6, unlockAt: 1, coinPer: 4, coinBonus: 6, coinFirst: 10, dailyGoal: 3, dailyLabel: 'きょうの おやくそく', streakLabel: 'にち つづいたよ', comboWord: 'れんぞく',
    coinIcon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500c1.200 6 4.500 9.300 10.500 10.500-6 1.200-9.300 4.500-10.500 10.500C10.800 16.500 7.500 13.200 1.500 12 7.500 10.800 10.800 7.500 12 1.500z" fill="currentColor"/></svg>'.replace(/(\d)\.(\d)00/g, '$1.$2'),
    defaults: { look: { dress: 'ichigo', hair: 'twin', hcol: 'brown', acc: 'ribbon', item: 'none' }, stage: 'ichigo', own: {}, fans: 0, lives: 0, case: {} },
    praise: ['すごい！', 'やったね！', 'ぴんぽーん！', 'かわいい！', 'じょうず！'], lessonTitle: 'うさぎ せんせい', lessonGo: 'わかった！', confetti: ['#ff7fa8', '#ffd35c', '#7ccfc0', '#b49cf0', '#fff'],
    txtOpen: 'あたらしい レベルが ひらいたよ！', txtClear: 'クリア！', txtPerfect: 'ぜんぶ せいかい！', txtRetry: 'もう いっかい やってみよう', txtNeed: 'あと すこし！ もう いっかい やってみよう', sayClear: 'やったね！すごい！', sayRetry: 'おしい！もう いっかい やってみよう', dailyDone: 'きょうの おやくそく できたね！', rankLabel: 'パティシエ', voiceTest: 'こんにちは。きこえるかな？',
    ranks: [[0, 'みならい'], [30, 'クッキーやさん'], [90, 'ケーキやさん'], [200, 'パティシエ'], [400, 'スター パティシエ'], [700, 'きらきら アイドル']],
    onLevelDone: (id, k, stars) => { if (stars > 0) K.S.case[id + '.' + k] = 1; },
    badges: [
      { id: 'b1', name: 'はじめての クリア', icon: emo('🌸'), test: (S) => Object.keys(S.case).length >= 1 }, { id: 'b2', name: 'はこに いれられた', icon: emo('🧁'), test: () => lv('ten') >= 2 },
      { id: 'b3', name: 'あわせて できた', icon: emo('➕'), test: () => lv('add') >= 1 }, { id: 'b4', name: 'のこり わかった', icon: emo('➖'), test: () => lv('sub') >= 1 },
      { id: 'b5', name: 'あわせて 7まで できた', icon: emo('🎀'), test: () => lv('add') >= 6 }, { id: 'b6', name: 'とけい よめた', icon: emo('🕒'), test: () => lv('clock') >= 3 },
      { id: 'b7', name: 'おかいもの じょうず', icon: emo('👛'), test: () => lv('money') >= 4 }, { id: 'b8', name: 'はじめての ライブ', icon: emo('🎤'), test: (S) => S.lives >= 1 },
      { id: 'b9', name: 'ライブ 10かい', icon: emo('🎶'), test: (S) => S.lives >= 10 }, { id: 'b10', name: 'おしゃれさん', icon: emo('👗'), test: (S) => Object.keys(S.own).length >= 5 },
      { id: 'b11', name: '3にち つづいた', icon: emo('🌟'), test: () => K.streakDays() >= 3 }, { id: 'b12', name: '7にち つづいた', icon: emo('👑'), test: () => K.streakDays() >= 7 },
      { id: 'b13', name: 'おかし 20こ', icon: emo('🍰'), test: (S) => Object.keys(S.case).length >= 20 }, { id: 'b14', name: 'ぜんぶ クリア', icon: emo('🏆'), test: (S) => Object.keys(S.case).length >= total() },
    ],
    about: `<p>年中さんが、3までの数から始めて、10までの数え方、合わせた数、残りの数、時計の数字、お金、形へと、絵と声だけで進められるように作っています。</p><ul><li>問題はすべて声で読み上げます。もう一度聞きたいときはスピーカーのボタンを押します。</li><li>1回5問です。3問正解で次のレベルが開きます。</li><li>答えは2つか3つから選びます。数字の下に、同じ数の点がついています。</li><li>まちがえたときは、声のヒントを聞いてもう一度答えられます。</li><li>たし算・ひき算の式は出てきません。</li><li>集めた「きらきら」で衣装やステージを買い、ステージでライブができます。レベルをクリアするとショーケースにお菓子が増えます。</li><li>絵文字のお菓子は端末によって見た目が変わります。登場するキャラクターはすべてオリジナルです。</li></ul>`,
  });
})();
