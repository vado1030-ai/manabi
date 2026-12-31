/* フォニックス・スタジアム：音と つづりから、たんご・文の 読みへ */
(function () {
  'use strict';
  const { ri, pick, shuffle, sample } = K;
  const W = (s) => s.trim().split(/\s+/).map((x) => { const [w, e] = x.split(':'); return { w, e }; });
  const B = {
    a: W('cat:🐱 bat:🦇 hat:🎩 rat:🐀 map:🗺️ cap:🧢 can:🥫 pan:🍳 van:🚐 bag:👜 ham:🍖'),
    i: W('pig:🐷 pin:📌 lip:👄 six:6️⃣ kid:🧒 zip:🤐'), o: W('dog:🐶 fox:🦊 box:📦 pot:🍲 hot:🔥 log:🪵'),
    u: W('bus:🚌 sun:☀️ cup:☕ bug:🐛 nut:🥜 run:🏃 hug:🤗 tub:🛁'), e: W('bed:🛏️ hen:🐔 pen:🖊️ net:🥅 leg:🦵 web:🕸️ ten:🔟 red:🔴 jet:✈️'),
    di: W('ship:🚢 fish:🐟 shop:🏪 shell:🐚 chick:🐥 chips:🍟 duck:🦆 sock:🧦 clock:🕒 rock:🪨 king:👑 ring:💍 bath:🛁 three:3️⃣ thumb:👍 whale:🐳'),
    magic: W('cake:🎂 bike:🚲 bone:🦴 kite:🪁 nose:👃 five:5️⃣ nine:9️⃣ game:🎮 rose:🌹 home:🏠 face:😀 snake:🐍 grapes:🍇 cube:🧊'),
    team: W('bee:🐝 tree:🌳 sheep:🐑 rain:🌧️ train:🚆 snail:🐌 boat:⛵ goat:🐐 soap:🧼 moon:🌙 spoon:🥄 book:📖 sea:🌊 leaf:🍃 meat:🥩 snow:❄️ cow:🐮 owl:🦉 mouse:🐭 cloud:☁️ star:⭐ car:🚗 corn:🌽 bird:🐦 girl:👧'),
  };
  const CVC = [...B.a, ...B.i, ...B.o, ...B.u, ...B.e], ALLW = [...CVC, ...B.di, ...B.magic, ...B.team];
  const en = (w) => `<span class="en">${w}</span>`, emo = (e) => `<span class="emo">${e}</span>`, L = (c) => `<span class="lt">${c}</span>`;
  const hear = (w) => ({ say: w, lang: 'en-US' });
  window.PHX = { ALLW };
  /* よんで えを えらぶ */
  const readQ = (list) => () => { const t = pick(list), o = []; for (const x of shuffle(list)) if (o.length < 3 && x.w !== t.w && x.e !== t.e && !o.some((y) => y.e === x.e)) o.push(x); /* 同じ 絵が 2つ ならばない ように */ return { prompt: en(t.w), say: false, read: t.w, choices: shuffle([t, ...o]).map((x) => ({ html: emo(x.e), ok: x === t })), cols: 2, chCls: 'pics', answerText: `${emo(t.e)} ${en(t.w)}`, hint: '1文字ずつ 音を 出して、つなげて みよう' }; };
  /* きいて つづりを えらぶ */
  const hearQ = (list, near) => () => { const t = pick(list); const o = near ? near(t) : sample(list.filter((x) => x.w !== t.w), 3).map((x) => x.w); return Object.assign({ prompt: `<span class="ear">きこえた たんごは どれ？</span>`, read: t.w, vis: `<div class="bigemo">🔊</div>`, choices: shuffle([t.w, ...o.slice(0, 3)]).map((x) => ({ html: en(x), ok: x === t.w })), cols: 2, chCls: 'ens', answerText: `${en(t.w)} ${emo(t.e || '')}` }, hear(t.w)); };
  /* つづる */
  const spellQ = (list, extra = 2, withSound = true) => () => { const t = pick(list.filter((x) => x.w.length <= 6)), ls = t.w.split(''); const ex = []; while (ex.length < extra) { const c = pick('abcdefghiklmnoprstuw'.split('')); if (!ls.includes(c) && !ex.includes(c)) ex.push(c); } return Object.assign({ prompt: 'つづりを ならべよう', read: t.w, vis: `<div class="bigemo">${t.e}</div>`, type: 'order', order: { tiles: shuffle([...ls, ...ex]), ans: t.w, slots: ls.length, cls: 'abc' }, answerText: en(t.w), hint: `さいしょの 文字は ${t.w[0]}` }, withSound ? hear(t.w) : { say: false }); };
  /* 音の いち */
  const posQ = (pos, withEmo) => () => { const t = pick(CVC), c = t.w[pos], pool = pos === 1 ? 'aeiou' : 'bcdfghjklmnprstvwxz'; const o = sample(pool.split('').filter((x) => x !== c && (pos !== 0 || !['k', 'c'].includes(x) || !['k', 'c'].includes(c))), 3); return Object.assign({ prompt: `<span class="ear">${['はじめ', 'まん中', 'おわり'][pos]}の 音の 文字は？</span>`, read: t.w, vis: `<div class="bigemo">${withEmo ? t.e : '🔊'}</div><div class="slots3">${[0, 1, 2].map((i) => `<i class="${i === pos ? 'on' : ''}">${i === pos ? '?' : ''}</i>`).join('')}</div>`, choices: shuffle([c, ...o]).map((x) => ({ html: L(x), ok: x === c })), cols: 4, chCls: 'lts', answerText: `${en(t.w)} ${emo(t.e)}` }, hear(t.w)); };
  const les = (t, b) => `<h2>${t}</h2>${b}`; const ex = (s) => `<div class="ex">${s}</div>`;
  const after = (ok, i) => { if (ok && i.Q.read && i.Q.lang !== 'en-US') K.say(i.Q.read, { lang: 'en-US' }); window.PHX.hit && window.PHX.hit(ok, i); };
  const room = (o) => K.defRoom(Object.assign({ onAnswer: after, hud: (el) => window.PHX.hud && window.PHX.hud(el) }, o));

  room({ id: 'abc', title: '音の ウォームアップ', ic: 'a', desc: 'たんごを 聞いて、音の 文字を えらぶ。スピーカーの ボタンで 何回でも 聞ける。', levels: [
    { name: 'はじめの 音（絵つき）', lesson: les('文字には「名前」と「音」が ある', ex('b … 名前は ビー、音は「ブッ」') + '<p>英語の 文字は、<b>音</b>を つなげて 読みます。<br><span class="en">b</span>・<span class="en">a</span>・<span class="en">t</span> → 「ブッ」「ア」「トゥ」→ <b>bat</b>。</p><p>まずは、たんごの <b>はじめの 音</b>を 聞きとろう。</p>'), gen: posQ(0, true) },
    { name: 'はじめの 音（音だけ）', gen: posQ(0, false) }, { name: 'おわりの 音', gen: posQ(2, true) },
    { name: 'まん中の 音（a e i o u）', lesson: les('5つの ぼいん', ex('a  e  i  o  u') + '<p>まん中に 入る 音は、たいてい この 5つ。<br><span class="en">a</span> は「ア」と「エ」の あいだ、<span class="en">i</span> は みじかい「イ」、<span class="en">u</span> は みじかい「ア」に 近い 音。</p><p><span class="en">cat / pig / dog / bus / bed</span></p>'), gen: posQ(1, true) },
    { name: 'まん中の 音（音だけ）', gen: posQ(1, false) },
  ] });
  room({ id: 'cvc', title: '3文字の たんご', ic: 'cat', desc: '音を つなげて 読む。読めたら つづる。', parPer: 6, quick: true, levels: [
    { name: 'a の たんごを 読む', lesson: les('音を つなげる', ex('c + a + t → cat') + '<p>「クッ」「ア」「トゥ」を、<b>だんだん 早く</b> つなげると「キャット」。<br>1文字ずつ 声に 出して 読もう。</p>'), gen: readQ(B.a) },
    { name: 'i・o の たんごを 読む', gen: readQ([...B.i, ...B.o]) }, { name: 'u・e の たんごを 読む', gen: readQ([...B.u, ...B.e]) },
    { name: 'ぜんぶ まぜて 読む', gen: readQ(CVC) },
    { name: '聞いて えらぶ', gen: hearQ(CVC, (t) => { const v = 'aeiou'.split('').filter((x) => x !== t.w[1]); return shuffle(v).map((x) => t.w[0] + x + t.w[2]).filter((x) => !['son', 'ton', 'sex', 'fux', 'cun'].includes(x)).slice(0, 2).concat(pick(CVC.filter((x) => x.w !== t.w && x.w[1] === t.w[1])).w); }) },
    { name: '聞いて つづる', gen: spellQ(CVC, 2) }, { name: '絵を 見て つづる', gen: spellQ(CVC, 3, false) },
  ] });
  const FAM = { at: ['cat', 'bat', 'hat', 'rat', 'mat', 'sat'], an: ['can', 'pan', 'van', 'man', 'fan', 'ran'], ig: ['pig', 'big', 'dig', 'wig'], op: ['hop', 'mop', 'top', 'pop'], ug: ['bug', 'hug', 'mug', 'rug'], en: ['hen', 'pen', 'ten', 'men'], et: ['net', 'jet', 'wet', 'pet'], ot: ['pot', 'hot', 'dot', 'not'], in: ['pin', 'win', 'fin', 'bin'], un: ['sun', 'run', 'fun', 'bun'] };
  room({ id: 'fam', title: 'ライムの なかま', ic: 'at', desc: 'おわりの 音が 同じ たんごは、まとめて 読める。', levels: [
    { name: '同じ ひびきは どれ？', lesson: les('ライム（rhyme）', ex('cat ・ hat ・ bat') + '<p>おわりの <b>-at</b> が 同じ。はじめの 1文字を かえるだけで、ちがう たんごに なる。<br>1つ 読めれば、なかまも 読める。</p>'), gen: () => { const ks = Object.keys(FAM), k = pick(ks), [a, b] = sample(FAM[k], 2); const o = sample(ks.filter((x) => x !== k && x[0] !== k[0]), 2).map((x) => pick(FAM[x])); return Object.assign({ prompt: `${en(a)} <span class="ear">と 同じ ひびきは？</span>`, read: `${a}, ${b}`, choices: shuffle([b, ...o]).map((x) => ({ html: en(x), ok: x === b })), cols: 3, chCls: 'ens', hint: `おわりの -${k} を さがそう` }, hear(a)); } },
    { name: '1文字 かえる', gen: () => { const k = pick(Object.keys(FAM)), [a, b] = sample(FAM[k], 2); const o = sample('bcdfghjlmnprstw'.split('').filter((x) => x !== b[0] && !FAM[k].includes(x + k)), 3); return Object.assign({ prompt: `${en(a)} → <span class="ear">聞こえた たんごに するには？</span>`, read: b, vis: `<div class="swap">${L('?')}${en('-' + k)}</div>`, choices: shuffle([b[0], ...o]).map((x) => ({ html: L(x), ok: x === b[0] })), cols: 4, chCls: 'lts', answerText: en(b) }, hear(b)); } },
    { name: 'なかまを 読む', parPer: 5, gen: () => { const k = pick(Object.keys(FAM)), t = pick(FAM[k]); const o = sample(Object.keys(FAM).filter((x) => x !== k).map((x) => pick(FAM[x])), 3); return Object.assign({ prompt: `<span class="ear">聞こえた たんごは？</span>`, read: t, vis: '<div class="bigemo">🔊</div>', choices: shuffle([t, ...o]).map((x) => ({ html: en(x), ok: x === t })), cols: 2, chCls: 'ens' }, hear(t)); } },
  ] });
  const DIP = [['ship', 'chip', 'sip'], ['shop', 'chop', 'stop'], ['thin', 'fin', 'tin'], ['sock', 'sick', 'sack'], ['duck', 'dock', 'deck'], ['king', 'kin', 'kick'], ['bath', 'bat', 'bad'], ['fish', 'fist', 'fit'], ['chin', 'shin', 'thin'], ['wish', 'with', 'win']];
  room({ id: 'di', title: '2文字で 1つの 音', ic: 'sh', desc: 'sh・ch・th・ck・ng は、2文字で 1つの 音。', levels: [
    { name: 'sh・ch・th・ck・ng を 読む', lesson: les('2文字で 1つの 音', ex('sh ・ ch ・ th ・ ck ・ ng') + '<p><span class="en">sh</span> は「シュ」（しずかに の シー）。<span class="en">ch</span> は「チュ」。<br><span class="en">th</span> は したを 歯で かるく はさんで 出す 音。<br><span class="en">ck</span> は「ク」、<span class="en">ng</span> は 鼻に ぬける「ング」。</p><p><span class="en">ship / chick / bath / duck / king</span></p>'), gen: readQ(B.di) },
    { name: '聞きわける', gen: () => { const p = pick(DIP), t = pick(p); return Object.assign({ prompt: '<span class="ear">聞こえた たんごは？</span>', read: t, vis: '<div class="bigemo">🔊</div>', choices: shuffle(p).map((x) => ({ html: en(x), ok: x === t })), cols: 3, chCls: 'ens' }, hear(t)); } },
    { name: 'つづる', gen: spellQ(B.di.filter((x) => x.w.length <= 5), 2) },
  ] });
  const ME = [['cap', 'cape'], ['kit', 'kite'], ['hop', 'hope'], ['cub', 'cube'], ['pin', 'pine'], ['tap', 'tape'], ['rob', 'robe'], ['can', 'cane'], ['not', 'note'], ['hug', 'huge'], ['bit', 'bite'], ['mad', 'made']];
  room({ id: 'magic', title: 'マジック e', ic: 'a_e', desc: 'おわりに e が つくと、まん中の 音が かわる。', levels: [
    { name: 'e が つくと どうなる？', lesson: les('マジック e', ex('cap → cape') + '<p>おわりの <span class="en">e</span> は 読まない。そのかわり、前の ぼいんが <b>文字の 名前</b>で 読まれる。<br><span class="en">a</span> → エイ、<span class="en">i</span> → アイ、<span class="en">o</span> → オウ、<span class="en">u</span> → ユー。</p><p><span class="en">kit</span>（キット）→ <span class="en">kite</span>（カイト）</p>'), gen: () => { const p = pick(ME), t = pick(p); return Object.assign({ prompt: '<span class="ear">聞こえたのは どっち？</span>', read: t, vis: '<div class="bigemo">🔊</div>', choices: p.map((x) => ({ html: en(x), ok: x === t })), cols: 2, chCls: 'ens' }, hear(t)); } },
    { name: 'マジック e を 読む', gen: readQ(B.magic) }, { name: 'つづる', gen: spellQ(B.magic.filter((x) => x.w.length <= 5), 2) },
  ] });
  room({ id: 'team', title: 'ぼいん チーム', ic: 'ee', desc: 'ee・ai・oa・oo・ou・ar… 2つ ならぶと 新しい 音。', levels: [
    { name: 'ee・ea・ai・oa を 読む', lesson: les('ぼいんが 2つ ならぶ', ex('ee ・ ea ・ ai ・ oa') + '<p>ぼいんが 2つ ならぶと、たいてい <b>1つ目の 文字の 名前</b>で 読む。<br><span class="en">ee / ea</span> → イー（<span class="en">bee, sea</span>）<br><span class="en">ai</span> → エイ（<span class="en">rain</span>）　<span class="en">oa</span> → オウ（<span class="en">boat</span>）</p>'), gen: readQ(B.team.filter((x) => /ee|ea|ai|oa/.test(x.w))) },
    { name: 'oo・ow・ou・ar・or・ir を 読む', lesson: les('とくべつな 音', ex('oo ・ ow ・ ou ・ ar ・ or ・ ir') + '<p><span class="en">oo</span> → ウー（<span class="en">moon</span>）か みじかい ウ（<span class="en">book</span>）<br><span class="en">ow / ou</span> → アウ（<span class="en">cow, cloud</span>）　<span class="en">ow</span> は オウ（<span class="en">snow</span>）の ことも。<br><span class="en">ar</span> → アー（<span class="en">car</span>）　<span class="en">or</span> → オー（<span class="en">corn</span>）　<span class="en">ir</span> → アー（<span class="en">bird</span>）</p>'), gen: readQ(B.team.filter((x) => !/ee|ea|ai|oa/.test(x.w))) },
    { name: '聞いて えらぶ', gen: hearQ(B.team) }, { name: 'ぜんぶ まぜて 読む', parPer: 6, gen: readQ(ALLW) },
  ] });
  const SIGHT = ['the', 'is', 'he', 'she', 'we', 'you', 'my', 'to', 'go', 'see', 'and', 'can', 'like', 'play', 'run', 'hit', 'big', 'little', 'good', 'here', 'come', 'look', 'this', 'that', 'are', 'was', 'have', 'said', 'what', 'they'];
  const sightLv = (list, par) => ({ parPer: par, gen: () => { const t = pick(list), o = sample(SIGHT.filter((x) => x !== t && x[0] !== t[0]).concat(SIGHT.filter((x) => x !== t && x[0] === t[0])).slice(-8), 3); return Object.assign({ prompt: '<span class="ear">聞こえた たんごは？</span>', read: t, vis: '<div class="bigemo">🔊</div>', choices: shuffle([t, ...o]).map((x) => ({ html: en(x), ok: x === t })), cols: 2, chCls: 'ens' }, hear(t)); } });
  room({ id: 'sight', title: 'よく 出る たんご', ic: 'the', desc: 'the・is・you… 文に 何回も 出てくる たんごは、見た しゅんかんに 読めるように。', quick: true, levels: [
    Object.assign({ name: 'the・is・he・she…（10こ）', lesson: les('サイトワード', ex('the ・ is ・ you ・ to') + '<p>英語の 文の 半分は、<b>よく 出る 100この たんご</b>で できている。<br>音の きまりに 合わない ものも 多いので、<b>形を まるごと</b> おぼえる。</p>') }, sightLv(SIGHT.slice(0, 10), 6)),
    Object.assign({ name: 'and・can・like・play…（10こ）' }, sightLv(SIGHT.slice(10, 20), 6)), Object.assign({ name: 'come・look・this・that…（10こ）' }, sightLv(SIGHT.slice(20, 30), 6)), Object.assign({ name: '30こ ぜんぶ' }, sightLv(SIGHT, 5)),
  ] });
  const BV = [['ball', 'ボール'], ['bat', 'バット'], ['glove', 'グローブ'], ['cap', 'ぼうし'], ['run', 'はしる'], ['hit', 'うつ'], ['catch', 'とる'], ['throw', 'なげる'], ['base', 'るい（ベース）'], ['team', 'チーム'], ['win', 'かつ'], ['lose', 'まける'], ['game', 'しあい'], ['fast', 'はやい'], ['home run', 'ホームラン'], ['pitcher', 'ピッチャー'], ['strike', 'ストライク'], ['safe', 'セーフ'], ['out', 'アウト'], ['fan', 'ファン']];
  const BS = [['He hits the ball.', 'かれは ボールを うつ。'], ['She runs to first base.', 'かのじょは 一るいへ はしる。'], ['I can catch the ball.', 'わたしは ボールを とれる。'], ['We win the game.', 'わたしたちは しあいに かつ。'], ['The pitcher throws the ball.', 'ピッチャーが ボールを なげる。'], ['It is a home run!', 'ホームランだ！'], ['He is safe.', 'かれは セーフだ。'], ['The ball is fast.', 'ボールは はやい。'], ['I like my team.', 'わたしは じぶんの チームが すきだ。'], ['Look at the big bat.', '大きい バットを 見て。'], ['She has a red cap.', 'かのじょは 赤い ぼうしを もっている。'], ['Go, go, run home!', 'いけ、いけ、ホームへ はしれ！'], ['Strike three! You are out.', 'ストライク スリー！ きみは アウトだ。'], ['Can you hit it?', 'きみは それを うてる？'], ['We play at the park.', 'わたしたちは 公園で プレーする。']];
  const jp = (s) => `<span class="jp">${s}</span>`;
  room({ id: 'ball', title: 'やきゅうの 英語', ic: '⚾', desc: 'きゅうじょうで 聞こえる 英語を、読んで 聞いて わかるように。', levels: [
    { name: 'やきゅうの たんご', gen: () => { const t = pick(BV), o = sample(BV.filter((x) => x !== t), 3); return { prompt: en(t[0]), say: false, read: t[0], choices: shuffle([t, ...o]).map((x) => ({ html: jp(x[1]), ok: x === t })), cols: 2, chCls: 'jps' }; } },
    { name: '日本語から 英語へ', gen: () => { const t = pick(BV), o = sample(BV.filter((x) => x !== t), 3); return { prompt: jp(t[1]) + '<span class="ear">は 英語で？</span>', say: false, read: t[0], choices: shuffle([t, ...o]).map((x) => ({ html: en(x[0]), ok: x === t })), cols: 2, chCls: 'ens' }; } },
    { name: '文を 読む', lesson: les('英語の 文', ex('He hits the ball.') + '<p>英語は <b>だれが → どうする → なにを</b> の じゅん番。<br>「かれは」「うつ」「ボールを」。<br>文の はじめは <b>大文字</b>、おわりは <b>ピリオド（.）</b>。</p>'), gen: () => { const t = pick(BS), o = sample(BS.filter((x) => x !== t), 2); return { prompt: `<span class="en sn">${t[0]}</span>`, say: false, read: t[0], choices: shuffle([t, ...o]).map((x) => ({ html: jp(x[1]), ok: x === t })), cols: 1, chCls: 'jps' }; } },
    { name: 'じっきょうを 聞く', gen: () => { const t = pick(BS), o = sample(BS.filter((x) => x !== t), 2); return Object.assign({ prompt: '<span class="ear">じっきょうは 何と 言った？</span>', read: t[0], vis: '<div class="bigemo">🎙️</div>', choices: shuffle([t, ...o]).map((x) => ({ html: jp(x[1]), ok: x === t })), cols: 1, chCls: 'jps', answerText: `<span class="en sn">${t[0]}</span><br>${t[1]}` }, hear(t[0])); } },
    { name: '文を つくる', gen: () => { const t = pick(BS.filter((x) => x[0].split(' ').length <= 5 && !/,/.test(x[0]))), ws = t[0].replace(/[.!?]/g, '').split(' '); return { prompt: jp(t[1]), say: false, read: t[0], type: 'order', order: { tiles: shuffle(ws), ans: ws.join(' '), sep: ' ', count: ws.length, slots: ws.length, cls: 'words abc' }, answerText: `<span class="en sn">${t[0]}</span>`, hint: `はじめは 大文字の ${ws[0]}` }; } },
  ] });
})();
