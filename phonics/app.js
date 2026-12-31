/* フォニックス・スタジアム：ホーム・ホームランダービー */
(function () {
  'use strict';
  const { $, $$, range } = K;
  /* 正解するたびに 打球が とぶ。はやく 答えるほど 遠くへ */
  let hudEl = null;
  PHX.hud = (el) => { hudEl = el; el.innerHTML = `<div class="derby"><div class="dsky"><i class="dball" id="dball"></i><span class="dfence"></span><b class="dcall" id="dcall"></b></div><div class="dnum"><span>ホームラン <b id="dhr">0</b>本</span><span>さいちょう <b id="dmax">0</b>m</span></div></div>`; hudEl.hr = 0; hudEl.max = 0; };
  PHX.hit = (ok, info) => { if (!hudEl || !$('#dball')) return; const b = $('#dball'), c = $('#dcall'); if (!(ok && info.first)) { c.textContent = ok ? 'ファウル' : 'ストライク！'; c.className = 'dcall show bad'; return; } const d = Math.round(Math.min(150, 78 + Math.max(0, 9000 - info.ms) / 150 + Math.min(info.combo, 6) * 3)); const hr = d >= 110; hudEl.max = Math.max(hudEl.max, d); if (hr) { hudEl.hr++; K.S.hr++; } K.S.longest = Math.max(K.S.longest, d); b.style.setProperty('--dx', Math.min(96, (d / 150) * 100) + '%'); b.classList.remove('fly'); void b.offsetWidth; b.classList.add('fly'); c.textContent = hr ? `ホームラン！ ${d}m` : `ヒット ${d}m`; c.className = 'dcall show ' + (hr ? 'hr' : ''); $('#dhr').textContent = hudEl.hr; $('#dmax').textContent = hudEl.max; if (hr) K.sfx('hit'); };
  const park = () => `<svg viewBox="0 0 800 340" preserveAspectRatio="xMidYMax slice" class="park" aria-hidden="true"><defs><linearGradient id="psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa3e6"/><stop offset="1" stop-color="#bfe3fb"/></linearGradient></defs><rect width="800" height="340" fill="url(#psky)"/>${[[120, 60, 1], [520, 40, 1.3], [700, 90, 0.8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9"><ellipse rx="46" ry="16"/><ellipse cx="-18" cy="-12" rx="22" ry="14"/><ellipse cx="16" cy="-16" rx="26" ry="18"/></g>`).join('')}<path d="M0 190h800v60H0z" fill="#1b2a49"/>${range(0, 39).map((i) => `<rect x="${i * 20 + 3}" y="${172 + (i % 3) * 3}" width="14" height="20" rx="6" fill="${['#d7263d', '#f2b134', '#fff', '#5fb0e6'][i % 4]}"/>`).join('')}<path d="M0 214h800v40H0z" fill="#2f7d49"/><path d="M0 214h800" stroke="#f2b134" stroke-width="6"/>${[['HIT', 80], ['RUN', 250], ['CATCH', 470], ['THROW', 660]].map(([t, x]) => `<text x="${x}" y="242" font-family="Bowlby One,sans-serif" font-size="22" fill="#fff" opacity=".85">${t}</text>`).join('')}<path d="M0 254h800v86H0z" fill="#3f9b5b"/>${range(0, 9).map((i) => `<path d="M${i * 90 - 20} 340 L${330 + i * 16} 254 h16 L${i * 90 + 50} 340z" fill="#fff" opacity=".05"/>`).join('')}<path d="M400 268 L520 312 L400 340 L280 312z" fill="#c98a52"/><path d="M400 282 L486 312 L400 334 L314 312z" fill="#3f9b5b"/><ellipse cx="400" cy="312" rx="14" ry="6" fill="#c98a52"/></svg>`;
  const order = () => K.roomList.map((r) => r.id);
  const nextUp = () => { for (const id of order()) { const L = K.lad(id), R = K.rooms[id]; if (L.cur < R.levels.length) return [id, L.cur]; } return [order()[0], 0]; };
  K.routes.home = () => {
    const S = K.S, [nid, nk] = nextUp(), NR = K.rooms[nid];
    const card = (R, i) => { const L = K.lad(R.id), d = Math.min(L.cur, R.levels.length), lock = i > 0 && K.lad(order()[i - 1]).cur < 2; return `<button class="rc ${lock ? 'lock' : ''}" data-nav="room:${R.id}" ${lock ? 'disabled' : ''}><span class="rci">${R.ic}</span><b>${R.title}</b><span class="rcp"><i style="width:${(d / R.levels.length) * 100}%"></i></span><small>${lock ? 'まえの ステージを 2つ クリア' : d + ' / ' + R.levels.length}</small></button>`; };
    K.screen(`<main class="scr home"><section class="hero">${park()}<div class="mq"><small>PHONICS</small><b>STADIUM</b><span>フォニックス・スタジアム</span></div><div class="sbd"><span><small>HOME RUNS</small><b>${S.hr}</b></span><span><small>LONGEST</small><b>${S.longest}m</b></span><span class="coin" id="coin">${K.ico('star')}<b>${K.fmt(S.coins)}</b></span></div></section>
      <section class="row2">${K.dailyHtml()}${K.rankHtml()}</section>
      <section class="today"><button class="tcta go" id="today"><span class="tci">${NR.ic}</span><span class="tct"><small>きょうの バッティング</small><b>${NR.title}</b><em>${nk + 1}. ${NR.levels[nk].name}</em></span><span class="tgo">PLAY BALL</span></button></section>
      <h2 class="sec">ステージ</h2><section class="rooms">${K.roomList.map(card).join('')}</section>
      <h2 class="sec">バッジ</h2>${K.badgesHtml()}<footer class="hfoot">${K.parentBtn()}</footer></main>`, 'homev');
    $('#today').onclick = () => { K.sfx('tap'); K.cur = ['room', nid]; K.playLevel(nid, nk); };
    K.bindParent();
  };
  const med = (t) => `<b class="med">${t}</b>`, lv = (id) => (K.S.lad[id] ? K.S.lad[id].cur : 0);
  K.init({
    key: 'phonics', title: 'フォニックス・スタジアム', n: 8, unlockAt: 2, coinPer: 5, dailyGoal: 3, dailyLabel: 'きょうの 3だせき', lessonTitle: 'コーチの ミーティング', comboWord: 'れんぞく',
    defaults: { hr: 0, longest: 0 }, praise: ['Nice!', 'Great!', 'Good job!', 'Perfect!', 'Home run!'], confetti: ['#d7263d', '#f2b134', '#fff', '#5fb0e6', '#3f9b5b'], txtOpen: 'つぎの メニューが ひらいた！', txtPerfect: 'PERFECT！', sayClear: 'ナイス バッティング！', voiceTest: 'Play ball!',
    ranks: [[0, 'ルーキー'], [40, 'シングルA'], [120, 'ダブルA'], [280, 'トリプルA'], [500, 'メジャー'], [800, 'オールスター'], [1200, 'MVP']],
    badges: [
      { id: 'b1', name: 'はじめての ヒット', icon: med('H'), test: (S) => Object.values(S.days).reduce((a, b) => a + b, 0) >= 8 }, { id: 'b2', name: '音が 聞きとれた', icon: med('a'), test: () => lv('abc') >= 3 }, { id: 'b3', name: '3文字が 読めた', icon: med('cat'), test: () => lv('cvc') >= 4 }, { id: 'b4', name: 'つづれた', icon: med('abc'), test: () => lv('cvc') >= 7 },
      { id: 'b5', name: 'ライム マスター', icon: med('at'), test: () => lv('fam') >= 3 }, { id: 'b6', name: 'sh ch th', icon: med('sh'), test: () => lv('di') >= 3 }, { id: 'b7', name: 'マジック e', icon: med('e'), test: () => lv('magic') >= 3 }, { id: 'b8', name: 'ぼいん チーム', icon: med('ee'), test: () => lv('team') >= 4 },
      { id: 'b9', name: 'サイトワード 30', icon: med('the'), test: () => lv('sight') >= 4 }, { id: 'b10', name: '文が 読めた', icon: med('I'), test: () => lv('ball') >= 3 }, { id: 'b11', name: 'じっきょう OK', icon: med('🎙'), test: () => lv('ball') >= 5 },
      { id: 'h10', name: 'ホームラン 10本', icon: med('10'), test: (S) => S.hr >= 10 }, { id: 'h100', name: 'ホームラン 100本', icon: med('100'), test: (S) => S.hr >= 100 }, { id: 'l150', name: '150m だん', icon: med('150'), test: (S) => S.longest >= 150 },
      { id: 's3', name: '3日 れんぞく', icon: med('3'), test: () => K.streakDays() >= 3 }, { id: 's7', name: '7日 れんぞく', icon: med('7'), test: () => K.streakDays() >= 7 }, { id: 's30', name: '30日 れんぞく', icon: med('30'), test: () => K.streakDays() >= 30 },
    ],
    about: `<p>アルファベットを覚えた小学2年生が、音とつづりの関係（フォニックス）から、単語、短い文の読みまで進めるように作っています。</p><ul><li>英語の音声は端末の読み上げ機能を使います。音が出ないときは、下の設定で「声の種類」を変えてみてください。b や t などの音を1つだけ取り出して鳴らすことはできないため、単語の音声で聞き分ける作りにしています。</li><li>正解するたびに打球が飛びます。速く正確に答えるほど飛距離がのび、110m以上でホームランです。</li><li>各ステージは小さなステップに分かれ、7問以上の正解で次へ進みます。読む問題には目安時間があります。</li><li>カタカナの読み方は目安です。実際の音は音声で確かめてください。</li><li>絵は絵文字のため、端末によって見た目が変わります。</li></ul>`,
  });
})();
