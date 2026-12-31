/* おはなしのもり：もりの ホーム・えほんの たな・もりの なかま */
(function () {
  'use strict';
  const { $, $$, range } = K;
  const FRIENDS = ['🐿️', '🐰', '🦊', '🦉', '🐻', '🦌', '🐦', '🦔', '🐸', '🐢', '🦋', '🐝', '🐞', '🐭', '🐱', '🐶', '🦝', '🐥', '🦆', '🐌', '🐹', '🐨', '🐼', '🦜', '🕊️', '🐇', '🐑', '🐴', '🦢', '🦚', '🦄'];
  const total = () => K.roomList.reduce((a, r) => a + r.levels.length, 0);
  const cleared = () => K.roomList.reduce((a, r) => a + (K.lad(r.id).stars || []).filter((s) => s > 0).length, 0);
  function forest(n) {
    const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="0" width="14" height="46" rx="4" fill="#8a5a36"/><circle cx="0" cy="-22" r="38" fill="${c}"/><circle cx="-26" cy="-2" r="26" fill="${c}"/><circle cx="26" cy="-2" r="26" fill="${c}"/><circle cx="-12" cy="-30" r="7" fill="#fff" opacity=".18"/></g>`;
    const spots = [[90, 250], [200, 290], [310, 255], [430, 295], [540, 250], [650, 290], [740, 255], [140, 320], [260, 335], [380, 325], [500, 335], [620, 325], [710, 335], [60, 300], [470, 262], [585, 300], [230, 255], [350, 300], [680, 252], [25, 335], [770, 310], [160, 268], [405, 258], [525, 305], [290, 310], [610, 262], [100, 338], [450, 338], [560, 338], [330, 345], [200, 345]];
    return `<svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMax slice" class="forest" aria-hidden="true"><defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6f2"/><stop offset="1" stop-color="#f6f3d8"/></linearGradient></defs><rect width="800" height="360" fill="url(#fsky)"/><circle cx="680" cy="70" r="38" fill="#ffe08a"/><circle cx="680" cy="70" r="54" fill="#ffe08a" opacity=".3"/><path d="M0 200 Q200 120 400 190 T800 170 V360 H0z" fill="#b9dc9a"/>${tree(90, 150, 1.2, '#5fa05a')}${tree(250, 130, 0.9, '#7ab86f')}${tree(520, 140, 1.1, '#5fa05a')}${tree(720, 160, 1.3, '#4f8a4c')}${tree(390, 120, 0.8, '#8cc47f')}<path d="M0 250 Q250 200 500 240 T800 230 V360 H0z" fill="#8cc47f"/><path d="M0 310 Q300 270 800 300 V360 H0z" fill="#6fae63"/>${[[150, 300], [360, 286], [600, 300], [460, 320], [250, 322]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/><circle cx="${x + 12}" cy="${y + 6}" r="4" fill="#ffd3e0"/>`).join('')}${spots.slice(0, n).map(([x, y], i) => `<text x="${x}" y="${y}" font-size="34" text-anchor="middle">${FRIENDS[i % FRIENDS.length]}</text>`).join('')}</svg>`;
  }
  K.routes.home = () => {
    const S = K.S, n = cleared(), nb = Object.keys(S.books).length;
    const card = (R) => { const L = K.lad(R.id), d = Math.min(L.cur, R.levels.length); return `<button class="rc" data-nav="room:${R.id}"><span class="emo">${R.emo}</span><b>${R.title}</b><span class="leafs">${R.levels.map((_, i) => `<i class="${i < d ? 'on' : ''}"></i>`).join('')}</span></button>`; };
    K.screen(`<main class="scr home"><section class="hero">${forest(n)}<div class="sign"><b>おはなしの もり</b></div><div class="hcoin"><span class="coin" id="coin">${K.cfg.coinIcon}<b>${K.fmt(S.coins)}</b></span></div><p class="hnote">もりの なかま ${n}ひき</p></section>
      <section class="row2">${K.dailyHtml()}<button class="shelfb" data-nav="books"><span>📚</span><b>えほんの たな</b><small>${nb} / ${MORI.STORIES.length} さつ</small></button></section>
      <h2 class="sec">きょうは どこへ いく？</h2><section class="rooms">${K.roomList.map(card).join('')}</section>
      <h2 class="sec">バッジ</h2>${K.badgesHtml()}<footer class="hfoot">${K.parentBtn()}</footer></main>`, 'homev');
    K.bindParent();
  };
  K.routes.books = (id) => {
    const S = K.S; const s = id && MORI.STORIES.find((x) => x.id === id);
    if (s) { K.screen(`${K.bar('えほん', 'books')}<main class="scr bookv"><article class="page"><div class="part">${s.art}</div>${MORI.storyHtml(s)}<div class="cta"><button class="btn pri big" id="rd">${K.ico('spk')} よんで もらう</button></div></article></main>`, 'books'); $('#rd').onclick = () => K.say(s.title + '。' + s.text.join(' '), { rate: 0.85 }); return; }
    K.screen(`${K.bar('えほんの たな', 'home')}<main class="scr"><p class="cnote">おはなしを さいごまで よむと、えほんが ふえるよ</p><div class="bshelf">${MORI.STORIES.map((x, i) => S.books[x.id] ? `<button class="book c${i % 5}" data-nav="books:${x.id}"><span>${x.art}</span><b>${x.title}</b></button>` : `<div class="book lock"><span>?</span></div>`).join('')}</div></main>`, 'books');
  };
  const emo = (e) => `<span class="be">${e}</span>`; const lv = (id) => (K.S.lad[id] ? K.S.lad[id].cur : 0);
  K.init({
    key: 'mori', title: 'おはなしのもり', stable: ['books'], n: 6, unlockAt: 1, coinPer: 4, coinBonus: 6, dailyGoal: 3, dailyLabel: 'きょうの おやくそく', streakLabel: 'にち つづいたよ',
    coinIcon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9c0-4 14-4 14 0v2H5z" fill="#8a5a36"/><path d="M6 11h12c0 6-3 11-6 11s-6-5-6-11z" fill="currentColor"/><rect x="11" y="2" width="2" height="5" rx="1" fill="#8a5a36"/></svg>',
    defaults: { books: {} }, praise: ['できたね！', 'すごい！', 'ぴんぽーん！', 'じょうず！'], lessonTitle: 'ふくろう せんせい 🦉', lessonGo: 'わかった！', confetti: ['#6fae63', '#f0b429', '#d6475a', '#fff', '#bfe6f2'],
    txtOpen: 'もりの おくへ すすめるよ！', txtPerfect: 'ぜんぶ できたね！', txtRetry: 'もう いっかい やって みよう', txtNeed: 'あと すこし！ もう いっかい やって みよう', sayClear: 'すごい！できたね！', sayRetry: 'おしい！もう いっかい やって みよう', dailyDone: 'きょうの おやくそく できたね！', rankLabel: 'もりの よみて', voiceTest: 'こんにちは。きこえるかな？',
    ranks: [[0, 'どんぐり'], [30, 'ふたば'], [90, 'わかば'], [200, 'ちいさな き'], [400, 'おおきな き'], [700, 'もりの ものしり']],
    badges: [
      { id: 'b1', name: 'はじめの いっぽ', icon: emo('🌱'), test: () => cleared() >= 1 }, { id: 'b2', name: 'もじ みつけた', icon: emo('🔎'), test: () => lv('read') >= 2 }, { id: 'b3', name: 'ことば わかった', icon: emo('🍎'), test: () => lv('read') >= 4 },
      { id: 'b4', name: 'ことば つくれた', icon: emo('🌰'), test: () => lv('build') >= 3 }, { id: 'b5', name: 'おとあそび できた', icon: emo('👏'), test: () => lv('kata') >= 3 }, { id: 'b6', name: 'ぶんが わかった', icon: emo('🦉'), test: () => lv('sent') >= 2 },
      { id: 'b7', name: 'えほん 1さつ', icon: emo('📕'), test: (S) => Object.keys(S.books).length >= 1 }, { id: 'b8', name: 'えほん 6さつ', icon: emo('📚'), test: (S) => Object.keys(S.books).length >= 6 }, { id: 'b9', name: 'えほん ぜんぶ', icon: emo('👑'), test: (S) => Object.keys(S.books).length >= 12 },
      { id: 'b10', name: 'しりとり めいじん', icon: emo('🦊'), test: () => lv('word') >= 4 }, { id: 'b11', name: '3にち つづいた', icon: emo('🌟'), test: () => K.streakDays() >= 3 }, { id: 'b12', name: '7にち つづいた', icon: emo('🌈'), test: () => K.streakDays() >= 7 }, { id: 'b13', name: 'もりの なかま 20ぴき', icon: emo('🐿️'), test: () => cleared() >= 20 }, { id: 'b14', name: 'もりを ぜんぶ たんけん', icon: emo('🏆'), test: () => cleared() >= total() },
    ],
    about: `<p>まだ字をすらすら読めない年中さんが、文字さがし、音あそび、短いお話へと、耳と絵で楽しめるように作っています。</p><ul><li>ことばも文もお話も、すべて声で読み上げます。もう一度聞きたいときはスピーカーのボタンを押します。</li><li>答えは絵で選びます。正解すると、ことばを声で確かめます。</li><li>「おとあそび」では、ことばに合わせて手をたたいたり、同じ音で始まることばをさがしたりします。文字を読む力の土台になります。</li><li>1回5問（お話は6問）で、3〜4問できると次のレベルが開きます。</li><li>レベルをクリアすると森の仲間が1ぴき増えます。最後まで聞いたお話は「えほんのたな」でいつでも聞き返せます。</li><li>絵は絵文字を使っているため、端末によって見た目が変わります。お話はすべてオリジナルです。</li></ul>`,
  });
})();
