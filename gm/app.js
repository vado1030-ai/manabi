/* 球団GMスタジアム：画面・しあい・スカウト・シーズン */
(function () {
  'use strict';
  const { $, $$, ri, pick, shuffle, range, fmt } = K;
  const GM = (window.GM = {});
  const OPP = [
    { id: 'kamome', name: 'みなと カモメーズ', c: '#2f7fd1', s: 0.25 },
    { id: 'bears', name: 'やまびこ ベアーズ', c: '#8a5a2b', s: 0.4 },
    { id: 'owls', name: 'もりの オウルズ', c: '#3d8f5a', s: 0.5 },
    { id: 'rockets', name: 'ほしぞら ロケッツ', c: '#7a4fd0', s: 0.65 },
    { id: 'phoenix', name: 'あさひ フェニックス', c: '#e0602a', s: 0.8 },
  ];
  const TIERS = [[0, 'くさやきゅう場'], [3000, 'しみん球場'], [12000, 'ナイター球場'], [40000, 'ドーム球場'], [100000, 'ゆめの スタジアム']];
  const tier = () => { let t = 0; TIERS.forEach(([f], i) => { if (K.S.fans >= f) t = i; }); return t; };

  /* ---------- 絵 ---------- */
  function stadium(t) {
    let s = `<svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMax slice" class="stad" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081526"/><stop offset=".6" stop-color="#16395c"/><stop offset="1" stop-color="#e8703a"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#fff7d6" stop-opacity=".9"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient><linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f9a5c"/><stop offset="1" stop-color="#176b3c"/></linearGradient></defs><rect width="800" height="360" fill="url(#sky)"/>`;
    for (let i = 0; i < 40; i++) s += `<circle cx="${(i * 197) % 800}" cy="${(i * 71) % 150}" r="${1 + (i % 3) * 0.5}" fill="#fff" opacity="${0.3 + (i % 5) * 0.14}"/>`;
    if (t >= 4) [[150, 60, '#ffd23f'], [650, 80, '#ff7a7a'], [400, 40, '#8fe3ff']].forEach(([x, y, c]) => { for (let a = 0; a < 12; a++) s += `<line x1="${x}" y1="${y}" x2="${x + Math.cos((a * Math.PI) / 6) * 34}" y2="${y + Math.sin((a * Math.PI) / 6) * 34}" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 9"/>`; });
    if (t >= 3) s += `<path d="M40 230 Q400 40 760 230" fill="#1b2e44" stroke="#9fb8d1" stroke-width="4"/><path d="M120 196 Q400 70 680 196M220 160 Q400 96 580 160" fill="none" stroke="#9fb8d1" stroke-width="2" opacity=".6"/>`;
    const rows = [1, 2, 3, 4, 4][t];
    for (let r = rows; r >= 1; r--) { const y = 236 - r * 22; s += `<path d="M${40 - r * 4} ${y + 22} Q400 ${y - 50 - r * 6} ${760 + r * 4} ${y + 22} V250 H${40 - r * 4}z" fill="${['#24405e', '#2c4d70', '#355a82', '#3f6895'][r - 1]}"/>`; for (let i = 0; i < 46; i++) { const x = 60 + i * 15 + (r % 2) * 7, yy = y + 16 - Math.sin((i / 45) * Math.PI) * (34 + r * 4); s += `<circle cx="${x}" cy="${yy}" r="3" fill="${['#ffd23f', '#ff8a5b', '#fff', '#7fd3ff', '#ff9ac1'][(i * 7 + r * 3) % 5]}" opacity="${t >= r - 1 ? 0.9 : 0.25}"/>`; } }
    if (t >= 2) [70, 730].forEach((x) => { s += `<circle cx="${x}" cy="70" r="70" fill="url(#glow)"/><rect x="${x - 4}" y="76" width="8" height="170" fill="#52677d"/><rect x="${x - 34}" y="52" width="68" height="30" rx="4" fill="#3b4c5e"/>`; for (let i = 0; i < 8; i++) s += `<circle cx="${x - 24 + (i % 4) * 16}" cy="${61 + Math.floor(i / 4) * 12}" r="5" fill="#fffbe0"/>`; });
    s += `<path d="M0 250 H800 V360 H0z" fill="url(#grass)"/><path d="M0 250 Q400 215 800 250" fill="#2f9a5c"/>`;
    for (let i = 0; i < 8; i++) s += `<path d="M${i * 110 - 40} 360 L${250 + i * 40} 240 L${290 + i * 40} 240 L${i * 110 + 30} 360z" fill="#fff" opacity=".045"/>`;
    s += `<path d="M400 268 L500 310 L400 352 L300 310z" fill="#c98a52"/><path d="M400 280 L472 310 L400 340 L328 310z" fill="#2a8a52"/><ellipse cx="400" cy="311" rx="13" ry="6" fill="#c98a52"/>`;
    [[400, 268], [500, 310], [300, 310]].forEach(([x, y]) => (s += `<rect x="${x - 6}" y="${y - 4}" width="12" height="8" fill="#fff" transform="rotate(45 ${x} ${y})"/>`));
    s += `<path d="M392 348 h16 v6 l-8 6 l-8 -6z" fill="#fff"/>`;
    return s + '</svg>';
  }
  const mascot = (mood = 0) => `<svg viewBox="0 0 120 120" class="masc" aria-hidden="true"><path d="M28 78a22 22 0 0 1 4-43 26 26 0 0 1 50-4 22 22 0 0 1 8 43z" fill="#fff" stroke="#14212b" stroke-width="4"/><path d="M30 40c6-22 52-26 62-2-18-8-44-8-62 2z" fill="#e8452c" stroke="#14212b" stroke-width="4" stroke-linejoin="round"/><path d="M84 36c10-2 20 2 24 8-10 0-18 0-26-2z" fill="#e8452c" stroke="#14212b" stroke-width="4" stroke-linejoin="round"/><circle cx="48" cy="56" r="5" fill="#14212b"/><circle cx="72" cy="56" r="5" fill="#14212b"/>${mood ? '<path d="M50 66q10 12 20 0z" fill="#e8452c" stroke="#14212b" stroke-width="3" stroke-linejoin="round"/>' : '<path d="M52 67q8 6 16 0" fill="none" stroke="#14212b" stroke-width="3.5" stroke-linecap="round"/>'}<path d="M64 80 52 98h10l-6 18 20-24H65l7-12z" fill="#f2b632" stroke="#14212b" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
  const IC = {
    dojo: '<svg viewBox="0 0 64 64"><rect x="10" y="8" width="44" height="50" rx="4" fill="#fff" stroke="#14212b" stroke-width="3"/><path d="M18 20h28M18 30h28M18 40h18" stroke="#14212b" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="46" r="11" fill="#e8452c" stroke="#14212b" stroke-width="3"/><path d="m41 46 4 4 7-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    match: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#fff" stroke="#14212b" stroke-width="3"/><path d="M14 18c8 8 8 20 0 28M50 18c-8 8-8 20 0 28" fill="none" stroke="#e8452c" stroke-width="3" stroke-dasharray="3 4"/></svg>',
    scout: '<svg viewBox="0 0 64 64"><rect x="8" y="12" width="30" height="42" rx="4" fill="#f2b632" stroke="#14212b" stroke-width="3" transform="rotate(-8 23 33)"/><rect x="24" y="10" width="30" height="42" rx="4" fill="#fff" stroke="#14212b" stroke-width="3" transform="rotate(8 39 31)"/><circle cx="40" cy="26" r="7" fill="#1f7a4d" transform="rotate(8 39 31)"/></svg>',
    season: '<svg viewBox="0 0 64 64"><path d="M20 8h24v18a12 12 0 0 1-24 0z" fill="#f2b632" stroke="#14212b" stroke-width="3"/><path d="M20 12H8c0 12 6 16 12 16M44 12h12c0 12-6 16-12 16" fill="none" stroke="#14212b" stroke-width="3"/><path d="M32 38v10M20 56h24l-4-8H24z" fill="#f2b632" stroke="#14212b" stroke-width="3" stroke-linejoin="round"/></svg>',
    big: '<svg viewBox="0 0 64 64"><rect x="6" y="18" width="52" height="28" rx="4" fill="#fff" stroke="#14212b" stroke-width="3"/><path d="M22 18v28" stroke="#14212b" stroke-width="3" stroke-dasharray="3 4"/><text x="40" y="38" text-anchor="middle" font-size="14" font-family="Bebas Neue" fill="#14212b">10000</text></svg>',
    dec: '<svg viewBox="0 0 64 64"><rect x="6" y="14" width="52" height="36" rx="6" fill="#14212b"/><text x="32" y="40" text-anchor="middle" font-size="20" font-family="Bebas Neue" fill="#f2b632">138.6</text></svg>',
    frac: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#fff" stroke="#14212b" stroke-width="3"/><path d="M32 32V8a24 24 0 0 1 24 24z" fill="#1f7a4d" stroke="#14212b" stroke-width="3" stroke-linejoin="round"/><path d="M8 32h48M32 8v48" stroke="#14212b" stroke-width="3"/></svg>',
    avg: '<svg viewBox="0 0 64 64"><path d="M12 52 44 14l8 6-28 38z" fill="#c98a52" stroke="#14212b" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="20" r="9" fill="#fff" stroke="#14212b" stroke-width="3"/></svg>',
    unit: '<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="22" fill="#fff" stroke="#14212b" stroke-width="3"/><path d="M32 20v14l9 6" fill="none" stroke="#e8452c" stroke-width="4" stroke-linecap="round"/><rect x="27" y="4" width="10" height="8" rx="2" fill="#14212b"/></svg>',
    graph: '<svg viewBox="0 0 64 64"><path d="M10 8v46h46" fill="none" stroke="#14212b" stroke-width="3" stroke-linecap="round"/><rect x="18" y="32" width="8" height="20" fill="#1f7a4d"/><rect x="31" y="20" width="8" height="32" fill="#e8452c"/><rect x="44" y="38" width="8" height="14" fill="#f2b632"/></svg>',
  };

  /* ---------- 道場：めやすランナーと きょうそう ---------- */
  let gh = null;
  GM.ghostHud = (el, root, o) => {
    el.innerHTML = `<div class="ghost"><div class="gtrk"><span class="gbase" style="left:25%"></span><span class="gbase" style="left:50%"></span><span class="gbase" style="left:75%"></span><span class="ghome"></span><i class="gme" id="gme"><b>きみ</b></i><i class="ggh" id="ggh"><b>めやす</b></i></div></div>`;
    gh = { n: o.n, par: o.par, t0: performance.now() };
    if (o.par) K.every(() => { const g = $('#ggh'); if (g) g.style.left = Math.min(100, ((performance.now() - gh.t0) / 1000 / gh.par) * 100) + '%'; }, 300); else $('#ggh').hidden = true;
  };
  GM.ghostAns = (ok, info) => { const m = $('#gme'); if (m && ok && gh) m.style.left = Math.min(100, ((info.i + 1) / gh.n) * 100) + '%'; };
  K.rooms.dojo.onAnswer = GM.ghostAns;

  /* ---------- ホーム ---------- */
  const rec = (id) => K.S.season.rec[id] || (K.S.season.rec[id] = [0, 0, 0]);
  function standings() { const all = [{ id: 'me', name: K.S.team, c: '#e8452c' }, ...OPP]; return all.map((t) => ({ ...t, r: rec(t.id) })).sort((a, b) => b.r[0] - a.r[0] || a.r[1] - b.r[1]); }
  const power = () => Object.keys(K.S.cards).map((i) => GM.CARDS[i].pw).sort((a, b) => b - a).slice(0, 9).reduce((a, b) => a + b, 0);
  K.routes.home = () => {
    const S = K.S, t = tier(), st = standings(), pos = st.findIndex((x) => x.id === 'me') + 1, me = rec('me');
    const dojoL = K.lad('dojo'), dk = Math.min(dojoL.cur, K.rooms.dojo.levels.length - 1), dl = K.rooms.dojo.levels[dk];
    const nextTier = TIERS[t + 1];
    const roomCard = (id) => { const R = K.rooms[id], L = K.lad(id), done = Math.min(L.cur, R.levels.length); return `<button class="rc" data-nav="room:${id}"><span class="rci">${IC[id]}</span><b>${R.title}</b><span class="rcp"><i style="width:${(done / R.levels.length) * 100}%"></i></span><small>${done} / ${R.levels.length}</small></button>`; };
    K.screen(`<main class="scr home">
      <section class="hero">${stadium(t)}<div class="sb"><div class="sbt">${K.esc(S.team)}</div><div class="sbr"><span><small>${S.season.year}年目</small><b>${me[0]}勝 ${me[1]}敗${me[2] ? ' ' + me[2] + '分' : ''}</b></span><span><small>じゅんい</small><b>${pos}い</b></span><span><small>ファン</small><b>${fmt(S.fans)}</b></span></div></div>
        <div class="hname"><b>${TIERS[t][1]}</b>${nextTier ? `<small>ファン ${fmt(nextTier[0])}人で「${nextTier[1]}」に</small>` : ''}</div><div class="hcoin"><span class="coin" id="coin">${K.ico('star')}<b>${fmt(S.coins)}</b></span></div></section>
      <section class="row2">${K.dailyHtml()}${K.rankHtml()}</section>
      <section class="today"><button class="tcta go" id="today"><span class="tci">${IC.dojo}</span><span class="tct"><small>きょうの プリント</small><b>${dk + 1}. ${dl.name}</b><em>10もん ／ めやす ${K.mmss(dl.par)}</em></span><span class="tgo">スタート</span></button>
        <button class="tcta alt" data-nav="match"><span class="tci">${IC.match}</span><span class="tct"><small>リーグせん だい${S.season.g + 1}せん</small><b>しあいを する</b><em>あいて：${nextOpp().name}</em></span><span class="tgo">プレイボール</span></button></section>
      <h2 class="sec">トレーニング ルーム</h2>
      <section class="rooms"><button class="rc wide" data-nav="room:dojo"><span class="rci">${IC.dojo}</span><b>けいさん道場</b><span class="rcp"><i style="width:${(Math.min(dojoL.cur, K.rooms.dojo.levels.length) / K.rooms.dojo.levels.length) * 100}%"></i></span><small>${Math.min(dojoL.cur, K.rooms.dojo.levels.length)} / ${K.rooms.dojo.levels.length} まい</small></button>${['big', 'dec', 'frac', 'avg', 'unit', 'graph'].map(roomCard).join('')}</section>
      <h2 class="sec">球団</h2>
      <section class="rooms"><button class="rc" data-nav="scout"><span class="rci">${IC.scout}</span><b>スカウト</b><small>カード ${Object.keys(S.cards).length} / ${GM.CARDS.length}　チーム力 ${power()}</small></button><button class="rc" data-nav="season"><span class="rci">${IC.season}</span><b>じゅんい表</b><small>${S.season.g} / 20 しあい　ゆうしょう ${S.titles}回</small></button></section>
      <h2 class="sec">バッジ</h2><section class="bwrap">${K.badgesHtml()}</section>
      <footer class="hfoot">${K.parentBtn()}</footer></main>`, 'homev');
    $('#today').onclick = () => { K.sfx('tap'); K.cur = ['room', 'dojo']; K.playLevel('dojo', dk); };
    K.bindParent();
  };

  /* ---------- しあい ---------- */
  function nextOpp() { const S = K.S.season; return OPP[S.g % OPP.length]; }
  function diamond(b) { return `<svg viewBox="0 0 120 100" class="dia"><path d="M60 8 104 50 60 92 16 50z" fill="#2a8a52" stroke="#c98a52" stroke-width="8" stroke-linejoin="round"/>${[[104, 50], [60, 8], [16, 50]].map(([x, y], i) => `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" transform="rotate(45 ${x} ${y})" fill="${b[i] ? '#f2b632' : '#fff'}" stroke="#14212b" stroke-width="3"/>`).join('')}<path d="M52 86h16v6l-8 6-8-6z" fill="#fff" stroke="#14212b" stroke-width="3"/></svg>`; }
  K.routes.match = () => {
    const opp = nextOpp(), S = K.S, INN = 3; const M = { inn: 1, us: [], them: [], outs: 0, b: [0, 0, 0], hits: 0, hr: 0 };
    const strength = Math.min(0.95, opp.s + (S.season.year - 1) * 0.08);
    const hud = (el) => { el.innerHTML = `<div class="mhud"><table class="board"><tr><th></th>${range(1, INN).map((i) => `<td>${i}</td>`).join('')}<td class="rt">計</td></tr><tr><th style="--tc:${opp.c}">${opp.name.split(' ')[1]}</th>${range(0, INN - 1).map((i) => `<td id="t${i}"></td>`).join('')}<td class="rt" id="tt">0</td></tr><tr><th style="--tc:#e8452c">${K.esc(S.team.split(' ').pop())}</th>${range(0, INN - 1).map((i) => `<td id="u${i}"></td>`).join('')}<td class="rt" id="ut">0</td></tr></table><div class="mfield" id="mf"></div><div class="mcall" id="mcall"></div></div>`; draw(); };
    const sum = (a) => a.reduce((x, y) => x + (y || 0), 0);
    function draw(half) { range(0, INN - 1).forEach((i) => { const t = $('#t' + i), u = $('#u' + i); if (t) t.textContent = M.them[i] == null ? '' : M.them[i]; if (u) u.textContent = M.us[i] == null ? '' : M.us[i]; }); const tt = $('#tt'); if (!tt) return; tt.textContent = sum(M.them); $('#ut').textContent = sum(M.us); $('#mf').innerHTML = `${diamond(M.b)}<div class="outs"><small>アウト</small>${[0, 1, 2].map((i) => `<i class="${i < M.outs ? 'on' : ''}"></i>`).join('')}</div>`; }
    const call = (t, cls = '') => { const c = $('#mcall'); if (c) { c.textContent = t; c.className = 'mcall show ' + cls; } };
    function advance(n) { let runs = 0; for (let k = 0; k < n; k++) { if (M.b[2]) runs++; M.b[2] = M.b[1]; M.b[1] = M.b[0]; M.b[0] = k === 0 ? 1 : 0; } return runs; }
    function top() {
      const i = M.inn - 1; M.them[i] = 0; M.outs = 0; M.b = [0, 0, 0]; const nq = strength > 0.6 ? 3 : 2;
      K.quiz({ title: `${M.inn}回表　まもり`, n: nq, back: ['home'], cls: 'matchq def', hud, gen: () => K.mixGen(null, 2),
        onAnswer: async (ok, info) => { if (ok && info.first) { M.outs++; call(pick(['ナイスキャッチ！アウト', 'さんしん！', 'ダブルプレー！']), 'good'); K.sfx('hit'); } else if (!ok) { const r = 1 + (Math.random() < strength ? 1 : 0); M.them[i] += r; call(`うたれた… ${r}点`, 'bad'); } draw(); await K.wait(500); },
        onDone: () => { draw(); K.later(bottom, 300); } });
      call(`${opp.name.split(' ')[1]}の こうげき。せいかいで アウトを とろう`);
    }
    function bottom() {
      const i = M.inn - 1; M.us[i] = 0; M.outs = 0; M.b = [0, 0, 0];
      K.quiz({ title: `${M.inn}回うら　こうげき`, n: 12, until: () => M.outs >= 3, back: ['home'], cls: 'matchq off', hud, gen: () => K.mixGen(null, 2),
        onAnswer: async (ok, info) => {
          if (ok && info.first) { M.hits++; let n = 1, name = 'ヒット！'; if (info.combo >= 3 && info.combo % 3 === 0) { n = 4; name = 'ホームラン！！'; M.hr++; } else if (info.ms < 7000) { n = 2; name = 'ツーベース！'; } const r = advance(n); M.us[i] += r; K.sfx('hit'); if (n === 4) { K.sfx('cheer'); K.confetti(40); } call(name + (r ? ` ${r}点！` : ''), 'good'); }
          else if (!ok) { M.outs++; call('アウト…', 'bad'); }
          draw(); await K.wait(550);
        },
        onDone: () => { draw(); if (M.inn < INN) { M.inn++; K.later(top, 300); } else finish(); } });
      call('こうげき！ せいかいで ヒット。はやいと ツーベース、3れんぞくで ホームラン');
    }
    function finish() {
      const u = sum(M.us), t = sum(M.them), res = u > t ? 0 : u < t ? 1 : 2; const pw = power();
      rec('me')[res]++; rec(opp.id)[res === 0 ? 1 : res === 1 ? 0 : 2]++;
      const others = shuffle(OPP.filter((o) => o.id !== opp.id)); for (let k = 0; k < 4; k += 2) { const a = others[k], b = others[k + 1]; const aw = Math.random() < 0.5 + (a.s - b.s) * 0.5; rec(a.id)[aw ? 0 : 1]++; rec(b.id)[aw ? 1 : 0]++; }
      S.season.g++; S.matches++; if (res === 0) S.wins++; S.hr += M.hr;
      const coins = Math.round(([60, 15, 30][res] + M.hits * 3) * (1 + pw * 0.02)); const fans = [1500, 400, 800][res] + M.hr * 300 + pw * 20; S.fans += fans; S.coins += coins; S.xp += 5 + (res === 0 ? 5 : 0);
      let champ = '';
      if (S.season.g >= 20) { const st = standings(); if (st[0].id === 'me') { S.titles++; champ = '<p class="dm">リーグ ゆうしょう！！</p>'; S.coins += 300; S.fans += 10000; } else champ = `<p>シーズン しゅうりょう。${st.findIndex((x) => x.id === 'me') + 1}い でした</p>`; S.season = { year: S.season.year + 1, g: 0, rec: {} }; }
      const dm = K.dailyTick(); if (dm) S.coins += dm; const nb = K.checkBadges(); K.save();
      K.result({ title: ['かった！', 'まけ…', 'ひきわけ'][res], win: res === 0, art: `<div class="fscore"><span>${opp.name.split(' ')[1]}<b>${t}</b></span><i>−</i><span>${K.esc(S.team.split(' ').pop())}<b>${u}</b></span></div>`, coins, msg: `<p>ヒット ${M.hits}本${M.hr ? '・ホームラン ' + M.hr + '本' : ''}　ファン +${fmt(fans)}人</p>${champ}${dm ? '<p class="dm">きょうの もくひょう たっせい！</p>' : ''}${nb.map((b) => `<p class="newbadge">バッジ「${b.name}」を ゲット！</p>`).join('')}`, say: res === 0 ? 'ナイスゲーム！' : 'つぎは かとう！', btns: [{ label: 'つぎの しあい', nav: ['match'] }, { label: 'ホームへ', nav: ['home'] }] });
    }
    top();
  };

  /* ---------- シーズン ---------- */
  K.routes.season = () => {
    const st = standings(), S = K.S;
    K.screen(`${K.bar('じゅんい表', 'home')}<main class="scr"><div class="paper"><h2>${S.season.year}年目 リーグせん <small>${S.season.g} / 20 しあい</small></h2><table class="stand"><thead><tr><th>じゅんい</th><th>チーム</th><td>勝</td><td>敗</td><td>分</td><td>勝率</td></tr></thead><tbody>${st.map((t, i) => { const g = t.r[0] + t.r[1]; return `<tr class="${t.id === 'me' ? 'me' : ''}"><th>${i + 1}</th><th><i style="background:${t.c}"></i>${K.esc(t.name)}</th><td>${t.r[0]}</td><td>${t.r[1]}</td><td>${t.r[2]}</td><td>${g ? (t.r[0] / g).toFixed(3).replace(/^0/, '') : '.000'}</td></tr>`; }).join('')}</tbody></table><p class="note">勝率 ＝ 勝ち ÷（勝ち ＋ 負け）。20しあい おわって 1い なら ゆうしょう！</p></div><div class="cta"><button class="btn pri big go" data-nav="match">しあいを する</button></div></main>`, 'seasonv');
  };

  /* ---------- スカウト（選手カード） ---------- */
  const A = ['いなずま', 'つむじ', 'ほのお', 'はやぶさ', 'おおぞら', 'あかつき', 'たつまき', 'こがらし', 'ひだまり', 'いわはだ'], B = ['けん', 'たろう', 'じろう', 'まる', 'のすけ', 'へい', 'ごろう', 'ぞう', 'きち', 'すけ'];
  const POS = ['ピッチャー', 'キャッチャー', 'ファースト', 'セカンド', 'サード', 'ショート', 'レフト', 'センター', 'ライト'];
  const rnd = (seed) => { let x = Math.sin(seed * 9973.13) * 43758.5453; return x - Math.floor(x); };
  GM.CARDS = range(0, 59).map((i) => { const rar = i < 30 ? 0 : i < 48 ? 1 : i < 57 ? 2 : 3; const pos = POS[i % 9], pit = pos === 'ピッチャー'; const q = rar * 0.2 + rnd(i + 1) * 0.4;
    return { i, name: A[i % 10] + ' ' + B[(i * 7 + Math.floor(i / 10)) % 10], pos, rar, pw: rar + 1, no: 1 + ((i * 37) % 99), skin: ['#f6d2b0', '#eec39a', '#d9a577'][i % 3], col: ['#e8452c', '#1f7a4d', '#2f7fd1', '#7a4fd0', '#f2b632', '#14212b'][i % 6],
      st: pit ? [['球速', (128 + q * 30).toFixed(1) + 'km/h'], ['防御率', (4.6 - q * 3.4).toFixed(2)], ['勝ち', Math.round(4 + q * 14)]] : [['打率', (0.22 + q * 0.14).toFixed(3).replace(/^0/, '')], ['本塁打', Math.round(2 + q * 38 * rnd(i + 50))], ['盗塁', Math.round(rnd(i + 99) * 30)]] }; });
  const RN = ['ノーマル', 'レア', 'スーパーレア', 'レジェンド'];
  const cardHtml = (c, owned = true) => owned ? `<div class="pc r${c.rar}"><div class="pcr">${RN[c.rar]}</div><svg viewBox="0 0 100 90" class="pcf"><rect width="100" height="90" fill="${c.col}" opacity=".18"/><path d="M14 90c0-22 16-30 36-30s36 8 36 30z" fill="#fff" stroke="#14212b" stroke-width="3"/><path d="M40 60v12l10 6 10-6V60" fill="${c.col}" stroke="#14212b" stroke-width="3"/><circle cx="50" cy="38" r="20" fill="${c.skin}" stroke="#14212b" stroke-width="3"/><path d="M30 34c2-20 38-20 40 0-12-5-28-5-40 0z" fill="${c.col}" stroke="#14212b" stroke-width="3" stroke-linejoin="round"/><path d="M68 32c8-1 14 2 16 6-8 0-12 0-18-2z" fill="${c.col}" stroke="#14212b" stroke-width="3" stroke-linejoin="round"/><circle cx="43" cy="42" r="2.5" fill="#14212b"/><circle cx="57" cy="42" r="2.5" fill="#14212b"/><path d="M44 49q6 5 12 0" fill="none" stroke="#14212b" stroke-width="2.5" stroke-linecap="round"/><text x="50" y="86" text-anchor="middle" font-size="12" font-family="Bebas Neue" fill="#14212b">${c.no}</text></svg><b class="pcn">${c.name}</b><small class="pcp">${c.pos}</small><dl>${c.st.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>` : `<div class="pc back"><span>?</span></div>`;
  K.routes.scout = () => {
    const S = K.S, own = S.cards, cost = 100;
    K.screen(`${K.bar('スカウト', 'home')}<main class="scr scout"><section class="pack"><div><h2>せんしゅを スカウト</h2><p>カード ${Object.keys(own).length} / ${GM.CARDS.length}　チーム力 ${power()}</p><p class="note">チーム力が 高いと、しあいで もらえる ${'コイン'}と ファンが ふえる</p></div><button class="btn pri big go" id="draw" ${S.coins < cost ? 'disabled' : ''}>${K.ico('star')} ${cost} で 1まい ひく</button></section><div id="reveal"></div><section class="cards">${GM.CARDS.map((c) => cardHtml(c, !!own[c.i])).join('')}</section></main>`, 'scoutv');
    $('#draw').onclick = () => {
      if (S.coins < cost) return; const w = [60, 28, 10, 2]; let r = Math.random() * 100, rar = 0; while (r > w[rar]) { r -= w[rar]; rar++; }
      const c = pick(GM.CARDS.filter((x) => x.rar === rar)); const dup = !!own[c.i]; S.coins -= cost; if (dup) S.coins += 30; else own[c.i] = K.today(); const nb = K.checkBadges(); K.save(); K.sfx(rar >= 2 ? 'win' : 'up'); if (rar >= 2) K.confetti(50);
      K.modal(`<div class="rev">${cardHtml(c)}<p class="big">${dup ? 'もう もっている せんしゅ（30 かえってきた）' : 'あたらしい せんしゅが なかまに なった！'}</p>${nb.map((b) => `<p class="newbadge">バッジ「${b.name}」を ゲット！</p>`).join('')}</div>`, [{ label: 'OK' }]).then(() => K.nav('scout'));
    };
  };

  /* ---------- 起動 ---------- */
  const lv = (id) => K.S.lad[id] ? K.S.lad[id].cur : 0; const total = (S) => Object.values(S.days).reduce((a, b) => a + b, 0);
  const med = (t) => `<b class="med">${t}</b>`;
  K.init({
    key: 'gm', title: '球団GMスタジアム', stable: ['scout', 'season'], n: 8, unlockAt: 2, coinPer: 5, dailyGoal: 3, dailyLabel: 'きょうの 3まい', comboWord: 'れんぞく',
    defaults: { team: 'わかば サンダーズ', fans: 500, cards: {}, season: { year: 1, g: 0, rec: {} }, titles: 0, matches: 0, wins: 0, hr: 0 },
    praise: ['ナイス！', 'ストライク！', 'いいぞ！', 'ばっちり！', 'ナイスプレー！'], lessonTitle: 'コーチの れいだい', confetti: ['#f2b632', '#e8452c', '#fff', '#2aa866', '#7fd3ff'],
    txtOpen: 'つぎの プリントへ すすめる！', txtPerfect: 'かんぺき！ 金の星 3つ', sayClear: 'ナイス！', voiceTest: 'プレイボール！きこえますか？',
    ranks: [[0, 'スカウト みならい'], [40, 'コーチ'], [120, 'ヘッドコーチ'], [300, 'かんとく'], [600, 'GM'], [1000, 'めいGM'], [1600, 'でんせつの GM']],
    onLevelDone: (id, k, stars) => { K.S.fans += stars * 100 + (id === 'dojo' ? 50 : 0); },
    badges: [
      { id: 'first', name: 'はじめの 1まい', icon: med('初'), test: (S) => total(S) >= 8 },
      { id: 'd10', name: '道場 10まい', icon: med('十'), test: () => lv('dojo') >= 10 },
      { id: 'd20', name: '道場 20まい', icon: med('廿'), test: () => lv('dojo') >= 20 },
      { id: 'dall', name: '道場 めんきょかいでん', icon: med('免'), test: () => lv('dojo') >= K.rooms.dojo.levels.length },
      { id: 'kuku', name: '九九マスター', icon: med('九'), test: (S) => (K.lad('dojo').stars[10] || 0) >= 3 },
      { id: 'div', name: 'わり算 デビュー', icon: med('÷'), test: () => lv('dojo') >= 17 },
      { id: 'dec', name: '小数 はかせ', icon: med('.'), test: () => lv('dec') >= 5 },
      { id: 'frac', name: '分数 はかせ', icon: med('分'), test: () => lv('frac') >= 6 },
      { id: 'avg', name: '打率 はかせ', icon: med('割'), test: () => lv('avg') >= 6 },
      { id: 'win1', name: 'はつしょうり', icon: med('勝'), test: (S) => S.wins >= 1 },
      { id: 'win10', name: '10しょう', icon: med('将'), test: (S) => S.wins >= 10 },
      { id: 'hr', name: 'ホームラン 10本', icon: med('本'), test: (S) => S.hr >= 10 },
      { id: 'champ', name: 'リーグ ゆうしょう', icon: med('優'), test: (S) => S.titles >= 1 },
      { id: 's3', name: '3日 れんぞく', icon: med('三'), test: () => K.streakDays() >= 3 },
      { id: 's7', name: '7日 れんぞく', icon: med('七'), test: () => K.streakDays() >= 7 },
      { id: 's30', name: '30日 れんぞく', icon: med('月'), test: () => K.streakDays() >= 30 },
      { id: 'q100', name: '100もん', icon: med('百'), test: (S) => total(S) >= 100 },
      { id: 'q1000', name: '1000もん', icon: med('千'), test: (S) => total(S) >= 1000 },
      { id: 'c10', name: 'カード 10まい', icon: med('札'), test: (S) => Object.keys(S.cards).length >= 10 },
      { id: 'fan', name: 'ドーム球場', icon: med('球'), test: (S) => S.fans >= 40000 },
    ],
    settingsExtra: () => `<div class="setr"><label>チームの 名前 <input type="text" id="set-team" maxlength="14" value="${K.esc(K.S.team)}"></label></div>`,
    parentBind: () => { $('#set-team').onchange = (e) => { const v = e.target.value.trim(); if (v) { K.S.team = v; K.save(); } }; },
    about: `<p>小学2年生が、3〜4年生の算数まで自分のペースで先取りできるように作っています。</p><ul><li><b>けいさん道場</b>は公文式の考え方を取り入れています。1枚10問の小さなステップ、例題を見て自分で解く、時間を計る、全問正解と目安時間で次へ進む、毎日3枚、同じ枚数のくり返しです。</li><li>目安時間は、すらすら解ける速さの目標です。間に合わなくても、あと1問まで正解すれば次に進めます。金の星3つは全問正解かつ目安時間内です。</li><li>トレーニングルームでは、大きな数・小数・分数・割合（打率）・単位・グラフを図と説明つきで学びます。</li><li>しあいでは、これまでに開いたレベルの問題がまざって出ます。</li><li>チーム名・選手名はすべて架空です。</li></ul>`,
  });
})();
