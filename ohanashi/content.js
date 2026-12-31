/* おはなしのもり：もじ・ことば・おはなしに したしむ（年中さん向け）。ぜんぶ 声で読む。 */
(function () {
  'use strict';
  const { ri, pick, shuffle, sample, range } = K;
  const W = (s) => s.trim().split(/\s+/).map((x) => { const [w, e] = x.split(':'); return { w, e }; });
  const V = {
    base: W('いぬ:🐶 ねこ:🐱 うし:🐮 うま:🐴 さる:🐵 とり:🐦 くま:🐻 かめ:🐢 たこ:🐙 かに:🦀 あり:🐜 はち:🐝 かさ:☂️ くつ:👟 つき:🌙 ほし:⭐ やま:⛰️ はな:🌸 もも:🍑 なし:🍐 くり:🌰 すいか:🍉 みかん:🍊 さかな:🐟 きつね:🦊 とら:🐯 ひつじ:🐑 にわとり:🐔 ふね:⛵ いえ:🏠 はさみ:✂️ たいこ:🥁 にく:🍖 ゆき:⛄ にじ:🌈 くも:☁️ き:🌳 め:👁️ て:✋'),
    daku: W('りんご:🍎 いちご:🍓 ぶどう:🍇 ぞう:🐘 うさぎ:🐰 ぶた:🐷 かぎ:🔑 めがね:👓 でんわ:📞 えんぴつ:✏️ ぺんぎん:🐧 たまご:🥚 かばん:🎒 ねずみ:🐭 ひまわり:🌻 ばら:🌹 えび:🦐 わに:🐊 ごはん:🍚 だんご:🍡 かぜ:🌬️ ほん:📖 てがみ:✉️ くじら:🐳 かえる:🐸 どんぐり:🌰 ぱんだ:🐼 らくだ:🐫 ぼうし:👒'),
    long: W('ひこうき:✈️ ふうせん:🎈 とけい:🕒 おおかみ:🐺 ほうき:🧹 ろうそく:🕯️ たいよう:☀️ がっこう:🏫 らっぱ:🎺 きっぷ:🎫 はっぱ:🍃 せっけん:🧼 にっき:📔 こうえん:🛝 おうさま:🤴 ぶどう:🍇 ゆうびん:📮 おにぎり:🍙 とうもろこし:🌽'),
    yoon: W('でんしゃ:🚃 じてんしゃ:🚲 ちょうちょ:🦋 きゅうり:🥒 ぎゅうにゅう:🥛 しょうぼうしゃ:🚒 きゅうきゅうしゃ:🚑 びょういん:🏥 おもちゃ:🧸 かぼちゃ:🎃 きんぎょ:🐠 しゃしん:📷 おちゃ:🍵 にんぎょ:🧜‍♀️ りょうり:🍳 じゃがいも:🥔 きょうりゅう:🦕 しゅくだい:📝 ちきゅう:🌍 やきゅう:⚾ うちゅう:🌌'),
    kata: W('バナナ:🍌 メロン:🍈 トマト:🍅 ケーキ:🍰 パン:🍞 ピザ:🍕 アイス:🍦 ドーナツ:🍩 クッキー:🍪 ライオン:🦁 パンダ:🐼 コアラ:🐨 ペンギン:🐧 キリン:🦒 ゴリラ:🦍 バス:🚌 タクシー:🚕 トラック:🚚 ロケット:🚀 ボール:⚽ ピアノ:🎹 ギター:🎸 テレビ:📺 カメラ:📷 ベッド:🛏️ ドア:🚪 スプーン:🥄 リボン:🎀 ドレス:👗 プレゼント:🎁 ハート:❤️ ノート:📓 カレー:🍛 レモン:🍋 ハンバーガー:🍔 チョコレート:🍫 ヘリコプター:🚁 サンドイッチ:🥪 クレヨン:🖍️ ジュース:🧃'),
  };
  V.long = V.long.filter((x) => x.w !== 'ぶどう');
  const ALL = [...V.base, ...V.daku, ...V.long, ...V.yoon, ...V.kata];
  const HK = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽぁぃぅぇぉっゃゅょ'; const toKata = (s) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96)); const toHira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
  const morae = (w) => w.match(/.[ゃゅょャュョ]?/g);
  const emo = (e) => `<span class="emo">${e}</span>`; const wd = (w) => `<span class="word">${w}</span>`;
  window.MORI = { ALL, V };
  /* ===== 年中さん向け =====
     読めなくても遊べるように、ことばも文もお話も声で読む。絵で答えて、正解のあとに文字と声でたしかめる。 */
  const told = (ok, i) => (ok && i.Q.read ? Promise.race([K.say(i.Q.read), new Promise((r) => setTimeout(r, 2200))]) : undefined);
  const room = (r) => K.defRoom(Object.assign({ n: 5, onAnswer: told }, r));
  const L2 = W('いぬ:🐶 ねこ:🐱 うし:🐮 うま:🐴 さる:🐵 とり:🐦 くま:🐻 かめ:🐢 たこ:🐙 かに:🦀 はち:🐝 かさ:☂️ くつ:👟 つき:🌙 ほし:⭐ やま:⛰️ はな:🌸 もも:🍑 ゆき:⛄ にく:🍖 ふね:⛵ いえ:🏠');
  const L3 = W('すいか:🍉 みかん:🍊 さかな:🐟 きつね:🦊 たいこ:🥁 りんご:🍎 いちご:🍓 うさぎ:🐰 めがね:👓 たまご:🥚 くじら:🐳 かえる:🐸 とけい:🕒 らっぱ:🎺');
  const DK = W('ぞう:🐘 ぶた:🐷 かぎ:🔑 りんご:🍎 いちご:🍓 うさぎ:🐰 めがね:👓 ばら:🌹 えび:🦐 たまご:🥚 ぱんだ:🐼 でんわ:📞');
  const EASY = [...L2, ...L3];
  const HIRA = 'あいうえおかきくけこさしすせそたちつてとなにのはひふへほまみむもやゆよらりるわ'.split('');
  const three = (list, t, bad = () => true) => shuffle([t, ...sample(list.filter((x) => x !== t && x.e !== t.e && x.w !== t.w && bad(x)), 2)]);
  const pics = (list, t) => list.map((x) => ({ html: emo(x.e), ok: x === t }));
  const kana = (list, c) => shuffle([c, ...sample(list.filter((x) => x !== c), 2)]).map((x) => ({ html: x, ok: x === c }));

  /* もじと ことば */
  const readQ = (list) => () => { const t = pick(list), o = three(list, t); return { prompt: wd(t.w), say: `「${t.w}」は、どれかな？`, read: t.w, choices: pics(o, t), cols: 3, chCls: 'pics', hint: wd(t.w), hintSay: t.w, answerText: emo(t.e) + ' ' + t.w }; };
  room({ id: 'read', title: 'もじと ことば', emo: '🍄', desc: 'もじを さがして、えを えらぼう。', levels: [
    { name: 'もじを さがす', gen: () => { const t = pick(EASY.filter((x) => HIRA.includes(x.w[0]))), c = t.w[0]; return { prompt: `<span class="ask">「${c}」は どれ？</span>`, vis: `<div class="bigemo">${t.e}</div>`, say: `${t.w}の「${c}」は、どれかな？`, read: `${c}。${t.w}の ${c}`, choices: kana(HIRA, c), cols: 3, chCls: 'kana1', hint: `<span class="word">${c}</span>`, hintSay: c }; } },
    { name: 'はじめの もじ', gen: () => { const t = pick(L2.filter((x) => HIRA.includes(x.w[0]))), c = t.w[0]; return { prompt: 'なにから はじまる？', say: `${t.w}。はじめの もじは、どれかな？`, read: `${t.w}の ${c}`, vis: `<div class="bigemo">${t.e}</div>`, choices: kana(HIRA.filter((x) => !t.w.includes(x) || x === c), c), cols: 3, chCls: 'kana1', hint: `<span class="word"><b class="hd">${c}</b>${t.w.slice(1)}</span>`, hintSay: `${c}、${t.w.slice(1)}` }; } },
    { name: '2もじの ことば', gen: readQ(L2) },
    { name: '3もじの ことば', gen: readQ(L3) },
    { name: 'てんてんの ことば', lesson: '<h2>てんてん と まる</h2><p class="lx"><span>か</span>→<b>が</b>　<span>は</span>→<b>ば</b></p><p>「゛」が つくと、おとが かわるよ。</p>', lessonSay: 'てんてんが つくと、おとが かわるよ。か、が。は、ば。', gen: readQ(DK) },
  ] });

  /* ことばを つくる：おてほんを みながら → きいて */
  const buildQ = (list, extra, show) => () => { const t = pick(list), ms = morae(t.w), ex = sample(HIRA.filter((c) => !ms.includes(c)), extra); return { prompt: show ? `<span class="word mdl">${t.w}</span>` : 'もじを ならべよう', say: `${t.w}。もじを ならべて、${t.w}を つくろう`, read: t.w, vis: `<div class="bigemo">${t.e}</div>`, type: 'order', order: { tiles: shuffle([...ms, ...ex]), ans: t.w, slots: ms.length, cls: 'kana', onTap: (c) => K.say(c) }, hint: `<span class="word">${t.w}</span>`, hintSay: `はじめは、${ms[0]}`, answerText: t.w }; };
  room({ id: 'build', title: 'ことばを つくる', emo: '🌰', desc: 'もじを ならべて、ことばを つくろう。', levels: [
    { name: 'おてほんと おなじに（2もじ）', gen: buildQ(L2, 0, true) },
    { name: 'きいて つくる（2もじ）', gen: buildQ(L2, 0, false) },
    { name: 'おてほんと おなじに（3もじ）', gen: buildQ(L3.filter((x) => x.w !== 'らっぱ'), 0, true) },
    { name: 'いらない もじが ひとつ', gen: buildQ(L2, 1, true) },
    { name: 'きいて つくる（3もじ）', gen: buildQ(L3.filter((x) => x.w !== 'らっぱ'), 0, false) },
  ] });

  /* おとあそび：音の数・はじめの音・おわりの音 */
  const beats = (n) => `<span class="beat">${'👏'.repeat(n)}</span>`;
  const beatQ = (list, lo, hi) => () => { const t = pick(list), n = morae(t.w).length; return { prompt: 'てを いくつ たたく？', say: `${morae(t.w).join('、')}。てを、いくつ たたいたかな？`, read: `${t.w}。${n}つ`, vis: `<div class="bigemo">${t.e}</div>`, choices: range(lo, hi).map((x) => ({ html: beats(x), ok: x === n })), cols: hi - lo + 1, chCls: 'beats', hint: `<span class="word">${morae(t.w).join('・')}</span>`, hintSay: morae(t.w).join('、') }; };
  const EA = [...L2, ...L3], KT = W('パン:🍞 バス:🚌 ピザ:🍕 ドア:🚪 バナナ:🍌 トマト:🍅 アイス:🍦 メロン:🍈 パンダ:🐼 キリン:🦒 ピアノ:🎹 テレビ:📺');
  const same = (at) => () => { let t, a, g = 0; do { t = pick(EA); a = EA.filter((x) => x !== t && at(x.w) === at(t.w)); } while (!a.length && g++ < 200); const ans = pick(a), o = sample(EA.filter((x) => at(x.w) !== at(t.w)), 2); const first = at('いぬ') === 'い'; return { vis: `<div class="bigemo">${t.e}</div>`, prompt: `<span class="ask">「${at(t.w)}」で ${first ? 'はじまる' : 'おわる'}のは？</span>`, say: `${t.w}の「${at(t.w)}」。「${at(t.w)}」で ${first ? 'はじまる' : 'おわる'}のは、どれかな？ ${shuffle([ans, ...o]).map((x) => x.w).join('、')}`, read: `${t.w}、${ans.w}`, choices: shuffle([ans, ...o]).map((x) => ({ html: emo(x.e), ok: x === ans })), cols: 3, chCls: 'pics', hintSay: `「${at(t.w)}」で ${first ? 'はじまる' : 'おわる'} ことばだよ`, hint: `「${at(t.w)}」で ${first ? 'はじまる' : 'おわる'} ことば`, answerText: `${emo(ans.e)} ${ans.w}` }; };
  room({ id: 'kata', title: 'おとあそび', emo: '👏', desc: 'てを たたいたり、おなじ おとを さがしたり。', levels: [
    { name: 'てを たたこう（2つ・3つ）', lesson: '<h2>てを たたこう</h2><p class="lx">く・ま　👏👏</p><p>ことばに あわせて <b>てを たたいて</b> みよう。</p>', lessonSay: 'ことばに あわせて、てを たたいて みよう。く、ま。ふたつ。', gen: beatQ(EASY.filter((x) => x.w !== 'らっぱ'), 2, 3) },
    { name: 'てを たたこう（4つまで）', gen: beatQ([...EASY.filter((x) => x.w !== 'らっぱ'), ...W('えんぴつ:✏️ ひまわり:🌻 にわとり:🐔 おにぎり:🍙')], 2, 4) },
    { name: 'おなじ おとで はじまる', gen: same((w) => w[0]) },
    { name: 'おなじ おとで おわる', gen: same((w) => w[w.length - 1]) },
    { name: 'カタカナを みてみよう', gen: readQ(KT) },
  ] });

  /* ぶんを きこう */
  const S = W('いぬ:🐶 ねこ:🐱 うさぎ:🐰 くま:🐻 さる:🐵 ぞう:🐘'), O = W('りんご:🍎 バナナ:🍌 さかな:🐟 ケーキ:🍰 パン:🍞 いちご:🍓'), R = W('バス:🚌 でんしゃ:🚃 ふね:⛵ じてんしゃ:🚲'), DO = W('ねる:😴 わらう:😄 なく:😭 はしる:💨 うたう:🎵');
  const sent = (t) => `<span class="sent">${t}</span>`;
  const pairQ = (B, mk) => () => { const s = pick(S), o = pick(B), text = mk(s.w, o.w), s2 = pick(S.filter((x) => x !== s)), o2 = pick(B.filter((x) => x !== o)); return { prompt: sent(text), say: `${text} どの えかな？`, read: text, choices: shuffle([[s, o, true], [s2, o, false], [s, o2, false]]).map(([a, b, ok]) => ({ html: `<span class="pair">${a.e}${b.e}</span>`, ok })), cols: 3, chCls: 'pics', hint: sent(text), hintSay: text }; };
  const cntQ = () => { const o = pick(O), n = ri(1, 4), text = `${o.w}が ${n}こ あります。`; const m = pick(range(1, 5).filter((x) => x !== n)), o2 = pick(O.filter((x) => x !== o)); return { prompt: sent(text), say: `${text} どの えかな？`, read: text, choices: shuffle([[o, n, true], [o, m, false], [o2, n, false]]).map(([a, k, ok]) => ({ html: `<span class="many">${a.e.repeat(k)}</span>`, ok })), cols: 3, chCls: 'pics', hint: sent(text), hintSay: text }; };
  const two = () => { const s = pick(S), d = pick(DO), A = `${s.w}が`; return { prompt: 'ことばを ならべよう', say: `${A} ${d.w}。おなじように、ならべてね`, read: `${A} ${d.w}`, vis: `<div class="bigemo">${s.e}${d.e}</div>`, type: 'order', order: { tiles: shuffle([A, d.w]), ans: `${A} ${d.w}`, sep: ' ', count: 2, slots: 2, cls: 'words', onTap: (c) => K.say(c) }, hint: `はじめは「${A}」`, hintSay: `はじめは、${A}`, answerText: sent(`${A} ${d.w}。`) }; };
  room({ id: 'sent', title: 'ぶんを きこう', emo: '🦉', desc: 'おはなしを よく きいて、えを えらぼう。', levels: [
    { name: 'なにを しているかな', gen: pairQ(DO, (a, b) => `${a}が ${b}。`) },
    { name: 'なにを たべているかな', gen: pairQ(O, (a, b) => `${a}が ${b}を たべる。`) },
    { name: 'なにに のっているかな', gen: pairQ(R, (a, b) => `${a}が ${b}に のる。`) },
    { name: 'いくつ あるかな', gen: cntQ },
    { name: 'ことばを ならべる', gen: two },
  ] });

  /* おはなし：みじかい 2〜3ぶん。ぜんぶ 声で読む。こたえは えと もじ */
  const ST = (id, title, art, text, qs) => ({ id, title, art, text, qs });
  const STORIES = [
    ST('mike', 'ねこの みけ', '🐱🦋', ['みけは しろい ねこです。', 'ちょうちょを おいかけました。'], [['みけは なに？', '🐱 ねこ', '🐶 いぬ', '🐦 とり'], ['なにを おいかけた？', '🦋 ちょうちょ', '🐭 ねずみ', '⚽ ボール'], ['みけの いろは？', '⬜ しろ', '⬛ くろ', '🟫 ちゃいろ']]),
    ST('ame', 'あめの ひ', '☔🐸', ['きょうは あめです。', 'きいろい かさを さしました。', 'かえるが いました。'], [['おてんきは？', '☔ あめ', '☀️ はれ', '⛄ ゆき'], ['かさの いろは？', '🟨 きいろ', '🟥 あか', '🟦 あお'], ['だれが いた？', '🐸 かえる', '🐟 さかな', '🐢 かめ']]),
    ST('bento', 'えんそく', '🍙⛰️', ['きょうは えんそくです。', 'やまで おにぎりを たべました。'], [['どこへ いった？', '⛰️ やま', '🌊 うみ', '🏠 おうち'], ['なにを たべた？', '🍙 おにぎり', '🍞 パン', '🍰 ケーキ'], ['きょうは なにの ひ？', '🎒 えんそく', '🎂 おたんじょうび', '😴 おやすみ']]),
    ST('pan', 'くまの パンやさん', '🐻🍞', ['もりに パンやさんが あります。', 'くまさんが パンを やきます。', 'はちみつの パンが おいしいよ。'], [['パンを やくのは だれ？', '🐻 くま', '🐰 うさぎ', '🦊 きつね'], ['なにの おみせ？', '🍞 パンやさん', '🌸 はなやさん', '🐟 さかなやさん'], ['なにの パンが おいしい？', '🍯 はちみつ', '🍓 いちご', '🍫 チョコ']]),
    ST('tane', 'たねを まいたよ', '🌱🌺', ['つちに たねを まきました。', 'まいにち みずを あげました。', 'あかい はなが さきました。'], [['なにを まいた？', '🌱 たね', '🪨 いし', '🍬 あめ'], ['まいにち なにを あげた？', '💧 みず', '🥛 ぎゅうにゅう', '🍵 おちゃ'], ['はなの いろは？', '🟥 あか', '🟦 あお', '🟨 きいろ']]),
    ST('yuki', 'ゆきだるま', '⛄🥕', ['ゆきが たくさん ふりました。', 'ゆきだるまを つくりました。', 'はなは にんじんです。'], [['なにが ふった？', '❄️ ゆき', '☔ あめ', '🍂 はっぱ'], ['なにを つくった？', '⛄ ゆきだるま', '🏰 おしろ', '🍰 ケーキ'], ['はなは なに？', '🥕 にんじん', '🍊 みかん', '🍌 バナナ']]),
    ST('tosho', 'としょかん', '📚🐰', ['おかあさんと としょかんへ いきました。', 'うさぎの えほんを かりました。'], [['だれと いった？', '👩 おかあさん', '👴 おじいちゃん', '🐶 いぬ'], ['なにの えほん？', '🐰 うさぎ', '🐻 くま', '🐱 ねこ'], ['なにを かりた？', '📕 えほん', '⚽ ボール', '👒 ぼうし']]),
    ST('rocket', 'ロケットの ゆめ', '🚀🌙', ['ロケットに のって、つきへ いきました。', 'つきには うさぎが いました。'], [['なにに のった？', '🚀 ロケット', '🚌 バス', '⛵ ふね'], ['どこへ いった？', '🌙 つき', '🌊 うみ', '⛰️ やま'], ['だれが いた？', '🐰 うさぎ', '🐱 ねこ', '🐻 くま']]),
    ST('otsukai', 'おつかい', '🥛🍌', ['おつかいに いきました。', 'バナナと ぎゅうにゅうを かいました。', 'おかあさんが よろこびました。'], [['かった くだものは？', '🍌 バナナ', '🍎 りんご', '🍇 ぶどう'], ['もう ひとつ かったのは？', '🥛 ぎゅうにゅう', '🍞 パン', '🥚 たまご'], ['おかあさんは どうした？', '😊 よろこんだ', '😭 ないた', '😴 ねた']]),
    ST('kaze', 'かぜの いたずら', '🌬️👒', ['つよい かぜが ふきました。', 'ぼうしが とんで いきました。', 'おにいさんが とって くれました。'], [['なにが とんだ？', '👒 ぼうし', '☂️ かさ', '✉️ てがみ'], ['なにが ふいた？', '🌬️ かぜ', '🎺 らっぱ', '🎈 ふうせん'], ['だれが とって くれた？', '👦 おにいさん', '👵 おばあちゃん', '🐱 ねこ']]),
    ST('zoo', 'どうぶつえん', '🦒🐼', ['どうぶつえんへ いきました。', 'キリンを みました。', 'パンダも みました。'], [['どこへ いった？', '🦁 どうぶつえん', '🏥 びょういん', '🌊 うみ'], ['くびの ながい どうぶつは？', '🦒 キリン', '🐼 パンダ', '🐘 ゾウ'], ['キリンの つぎに みたのは？', '🐼 パンダ', '🐵 サル', '🐧 ペンギン']]),
    ST('tegami', 'てがみ', '✉️👵', ['おばあちゃんから てがみが きました。', '「あそびに きてね」と かいて ありました。'], [['だれから きた？', '👵 おばあちゃん', '👨 おとうさん', '🐻 くま'], ['なにが きた？', '✉️ てがみ', '🎁 プレゼント', '🍰 ケーキ'], ['なんて かいて あった？', '🏠 あそびに きてね', '😴 おやすみ', '👋 さようなら']]),
  ];
  window.MORI.STORIES = STORIES;
  const storyHtml = (s) => `<div class="story"><h3>${s.title} <span>${s.art}</span></h3>${s.text.map((t) => `<p>${t}</p>`).join('')}</div>`;
  MORI.storyHtml = storyHtml;
  const cho = (x) => { const k = x.indexOf(' '); return `<span class="ce">${x.slice(0, k)}</span>${x.slice(k + 1)}`; };
  const storyLv = (a, b) => ({ name: `${a.title}・${b.title}`, n: 6, gen: (i) => { const s = i < 3 ? a : b, q = s.qs[i % 3], full = s.text.join(' ') + '　' + q[0]; if (i % 3 === 2) K.later(() => { K.S.books[s.id] = 1; }, 0); return { prompt: `<span class="ask">${q[0]}</span>`, say: i % 3 === 0 ? `${s.title}。${full}` : q[0], onSpeak: () => K.say(full), vis: storyHtml(s), read: q[1].slice(q[1].indexOf(' ') + 1), choices: shuffle([{ html: cho(q[1]), ok: true }, { html: cho(q[2]), ok: false }, { html: cho(q[3]), ok: false }]), cols: 1, chCls: 'words1 st', hint: 'もういちど おはなしを きいて みよう', hintSay: full, tries: 2 }; } });
  room({ id: 'story', title: 'おはなし', emo: '📖', desc: 'みじかい おはなしを きいて、しつもんに こたえよう。さいごまで できた おはなしは、えほんの たなに ならぶよ。', levels: range(0, 5).map((k) => storyLv(STORIES[k * 2], STORIES[k * 2 + 1])) });

  /* ことばの なかま */
  const CAT = { 'どうぶつ': W('いぬ:🐶 ねこ:🐱 うさぎ:🐰 くま:🐻 ぞう:🐘 さる:🐵'), 'くだもの': W('りんご:🍎 みかん:🍊 もも:🍑 ぶどう:🍇 いちご:🍓 バナナ:🍌'), 'のりもの': W('バス:🚌 でんしゃ:🚃 ふね:⛵ ひこうき:✈️ じてんしゃ:🚲'), 'たべもの': W('おにぎり:🍙 パン:🍞 ピザ:🍕 ケーキ:🍰') };
  const OPP = [['おおきい', '🐘', 'ちいさい', '🐜'], ['あつい', '☀️', 'さむい', '⛄'], ['うえ', '⬆️', 'した', '⬇️'], ['あさ', '🌅', 'よる', '🌙'], ['わらう', '😄', 'なく', '😭'], ['はやい', '🐇', 'おそい', '🐢']];
  const ACT = W('はしる:🏃 ねる:😴 たべる:🍽️ およぐ:🏊 うたう:🎤 わらう:😄 なく:😭 おどる:💃');
  const groups = () => { const [a, b, c] = sample(Object.keys(CAT).filter((x) => x !== 'たべもの'), 3); return [a, b, c]; };
  room({ id: 'word', title: 'ことばの なかま', emo: '🦊', desc: 'なかまの ことば、しりとり、はんたいの ことば。', levels: [
    { name: 'おなじ なかま', gen: () => { const [a, b, c] = groups(), [t, ans] = sample(CAT[a], 2), o = [pick(CAT[b]), pick(CAT[c])]; return { vis: `<div class="bigemo">${t.e}</div>`, prompt: `<span class="ask">${a}の なかまは？</span>`, say: `${t.w}は、${a}。おなじ なかまは、どれかな？`, read: `${ans.w}も ${a}`, choices: shuffle([ans, ...o]).map((x) => ({ html: emo(x.e), ok: x === ans })), cols: 3, chCls: 'pics' }; } },
    { name: 'なかまはずれ', gen: () => { const [a, b] = groups(), two2 = sample(CAT[a], 2), odd = pick(CAT[b]); return { prompt: '<span class="ask">ちがう なかまは どれ？</span>', say: `${shuffle([...two2, odd]).map((x) => x.w).join('、')}。ひとつだけ、ちがう なかまは どれかな？`, read: `${odd.w}は ${b}`, choices: shuffle([odd, ...two2]).map((x) => ({ html: emo(x.e), ok: x === odd })), cols: 3, chCls: 'pics', explain: `${odd.w}は ${b}。ほかは ${a}。` }; } },
    { name: 'うごきの ことば', gen: readQ(ACT) },
    { name: 'しりとり', lesson: '<h2>しりとり</h2><p class="lx">ね<b>こ</b> → <b>こ</b>ま</p><p>ことばの <b>さいごの おと</b>から はじめるよ。</p>', lessonSay: 'ねこ。さいごは、こ。こから はじまる ことばは、こま。', gen: () => { let t, nx, c, g = 0; do { t = pick(EA); c = t.w[t.w.length - 1]; nx = EA.filter((x) => x.w[0] === c && x !== t); } while ((!nx.length || c === 'ん') && g++ < 300); const ans = pick(nx), o = sample(EA.filter((x) => x.w[0] !== c && x !== t), 2), all = shuffle([ans, ...o]); return { vis: `<div class="bigemo">${t.e}</div>`, prompt: `<span class="ask">${t.w} → 「${c}」</span>`, say: `しりとり。${t.w}の「${c}」。つぎは、どれかな？ ${all.map((x) => x.w).join('、')}`, read: `${t.w}、${ans.w}`, choices: all.map((x) => ({ html: `<span class="ce">${x.e}</span>${x.w}`, ok: x === ans })), cols: 3, chCls: 'words1 st', hint: `「${c}」から はじまる ことば`, hintSay: `「${c}」から はじまる ことばだよ` }; } },
    { name: 'はんたいの ことば', gen: () => { const p = pick(OPP), f = ri(0, 1) * 2, r = 2 - f, q = pick(OPP.filter((x) => x !== p)), z = ri(0, 1) * 2; const cs = shuffle([[p[r], p[r + 1], true], [q[z], q[z + 1], false]]); return { vis: `<div class="bigemo">${p[f + 1]}</div>`, prompt: `<span class="ask">${p[f]}の はんたいは？</span>`, say: `${p[f]}の はんたいは、どっちかな？ ${cs.map((x) => x[0]).join('、')}`, read: `${p[f]}、${p[r]}`, choices: cs.map((x) => ({ html: `<span class="ce">${x[1]}</span>${x[0]}`, ok: x[2] })), cols: 2, chCls: 'words1 st' }; } },
  ] });
})();
