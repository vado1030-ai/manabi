// Game rules, screens, saving.
import { Stage, loadAssets, UNI, BATS, RIVAL } from './stage.js';
import { chant, choices, key, level, weakest, pickRandom, mixed, shuffle } from './kuku.js';
import { Snd } from './audio.js';

const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const STAR = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.300-5 7.200-.9z"/></svg>`;
// pitch speeds: seconds until the ball arrives, longest possible hit, score multiplier
const SPD = [{ n: 'スローボール', lim: 12, M: 140, x: 1, km: 70 }, { n: 'ゆっくり', lim: 8, M: 150, x: 2, km: 95 }, { n: 'はやい', lim: 5, M: 165, x: 3, km: 125 }, { n: 'ごうそっきゅう', lim: 3, M: 185, x: 4, km: 160 }];
// the one rule: the sooner the answer, the farther the ball
const distance = (left, s) => Math.max(20, Math.round(20 + (s.M - 20) * Math.pow(Math.max(0, left), .8)));
const hrLine = s => Math.pow(80 / (s.M - 20), 1.25);
const RANK = [[0, 'ルーキー'], [1500, 'ベンチいり'], [5000, 'レギュラー'], [12000, 'クリーンナップ'], [25000, '4ばん バッター'], [45000, 'オールスター'], [75000, 'MVP'], [120000, 'ホームランおう'], [200000, 'レジェンド']];
const MIS = [['hr5', 'ホームランを 5ほん うつ', 5, 60], ['ok20', '20もん せいかい する', 20, 60], ['c5', '5れんぞく せいかい する', 1, 50], ['tt', 'タイムトライアルを 1かい する', 1, 50], ['wk', 'にがてノックを 1かい する', 1, 60], ['d120', '120m いじょう とばす', 1, 60], ['d7', '7の だんで あそぶ', 1, 50], ['d8', '8の だんで あそぶ', 1, 50], ['g2', '2しあい する', 2, 50]];

// ---------- saving: this device at once, and the signed-in person's private record when available ----------
const day = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const fresh = () => ({ v: 1, name: 'ヒーロー', num: 9, coins: 0, xp: 0, bat: 'b0', uni: 'u0', own: { b0: 1, u0: 1 }, best: {}, tt: {}, Q: {}, hr: 0, far: 0, day: '', mis: {}, dan: 2, sp: 0, ord: 0, rset: [1, 2, 3, 4, 5, 6, 7, 8, 9], set: { sfx: true, bgm: true, voice: true } });
let S = fresh(); try { const j = JSON.parse(localStorage.getItem('kukuhr') || 'null'); if (j && j.v === 1) S = { ...S, ...j, set: { ...S.set, ...j.set } }; } catch (e) { }
let doc = null, dirty = 0;
const merge = (a, b) => { const ra = a.rs || 0, rb = b.rs || 0; if (ra !== rb) return ra > rb ? a : { ...fresh(), ...b }; /* the latest reset wins, so wiped records stay wiped */ const m = b.xp > a.xp ? { ...a, ...b } : { ...b, ...a }; m.own = { ...a.own, ...b.own }; m.Q = { ...a.Q }; for (const k in b.Q || {}) if (!m.Q[k] || b.Q[k].n > m.Q[k].n) m.Q[k] = b.Q[k]; for (const f of ['best', 'tt']) { m[f] = { ...a[f] }; for (const k in b[f] || {}) if (!m[f][k] || b[f][k].s > m[f][k].s) m[f][k] = b[f][k]; } m.hr = Math.max(a.hr, b.hr || 0); m.far = Math.max(a.far, b.far || 0); return m; };
function save() { try { localStorage.setItem('kukuhr', JSON.stringify(S)); } catch (e) { } clearTimeout(dirty); dirty = setTimeout(push, 1500); }
let busy = false; async function push() { if (!doc || busy) return; busy = true; try { await doc.set(JSON.parse(JSON.stringify(S))); } catch (e) { } busy = false; }
async function cloud() {
  if (window.__kiroku && window.__kiroku.owns) return; // アカウントへの保存は kiroku.js が受けもつ
  try {
    const c = window.claude; if (!c || !c.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    const d = db.doc('data/users/' + id + '/kukuhomerun'), s = await d.get(); if (!s.exists && s.metadata && s.metadata.fromCache) return;
    if (s.exists) { const j = JSON.parse(JSON.stringify(s.data())); if (j.v === 1) { S = merge(S, j); try { localStorage.setItem('kukuhr', JSON.stringify(S)); } catch (e) { } applySet(); if (!$('home').hidden) { dress(); home(); } } }
    doc = d; push();
  } catch (e) { }
}

// ---------- screens ----------
let G = null, st; const SCR = ['home', 'pick', 'zu', 'lock', 'set', 'res', 'pau', 'rst', 'qr'];
const show = id => { for (const s of SCR) $(s).hidden = s !== id; $('hud').hidden = !(G && !id); if (id) $(id).scrollTop = 0; };
const rank = x => { let i = 0; while (RANK[i + 1] && x >= RANK[i + 1][0]) i++; const n = RANK[i + 1]; return { i, n: RANK[i][1], p: n ? (x - RANK[i][0]) / (n[0] - RANK[i][0]) : 1 }; };
const dress = () => { st.num = S.num; st.boards = ''; st.gear({ name: S.name, num: S.num, uni: UNI.find(u => u.id === S.uni) || UNI[0], bat: BATS.find(b => b.id === S.bat) || BATS[0] }); };
const applySet = () => { for (const k in S.set) if (Snd.on[k] !== S.set[k]) Snd.set(k, S.set[k]); };
let toastT; function toast(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 2600); }
function missions() { if (S.day !== day()) { S.day = day(); S.mis = {}; let h = 0; for (const c of S.day) h = (h * 31 + c.charCodeAt(0)) >>> 0; const P = MIS.slice(); for (let i = 0; i < 3; i++) { h = (h * 1103515245 + 12345) >>> 0; S.mis[P.splice(h % P.length, 1)[0][0]] = 0; } } return MIS.filter(m => m[0] in S.mis); }
function did(k, n = 1) { missions(); const m = MIS.find(m => m[0] === k); if (!m || !(k in S.mis) || S.mis[k] >= m[2]) return; S.mis[k] += n; if (S.mis[k] >= m[2]) { S.coins += m[3]; Snd.coin(); toast('ミッション クリア！ コイン ＋' + m[3]); } }
function home() {
  G = null; show('home'); st.view('title'); st.board('logo'); st.cheerTo = .15; Snd.crowd(.26); Snd.band(false); st.bs = 'off'; st.sw = -1; $('call').innerHTML = ''; $('learn').hidden = true;
  const r = rank(S.xp); $('hn').textContent = `${r.n}  ${S.name}`; $('hx').style.width = r.p * 100 + '%'; $('hc').textContent = S.coins;
  const top = (o) => Math.max(0, ...Object.values(o).map(v => v.s)); const b = top(S.best), t = top(S.tt); $('hbest').textContent = b ? `さいこう ${b.toLocaleString()} てん` : 'はやく こたえて とおくへ とばせ'; const rb = Math.max(0, ...Object.entries(S.best).filter(([k]) => /^[0r]/.test(k)).map(([, v]) => v.s)); $('rbest').textContent = rb ? `さいこう ${rb.toLocaleString()} てん` : 'どの だんが でる？'; $('tbest').textContent = t ? `さいこう ${t.toLocaleString()} てん` : '60びょうで なんぼん？';
  let g = 0; for (const k in S.Q) if (level(S.Q[k]) === 3) g++; $('zcount').textContent = `ゴールド ${g}/81`;
  $('mis').innerHTML = '<b>きょうの ミッション</b>' + missions().map(m => { const d = S.mis[m[0]] >= m[2]; return `<div class="${d ? 'd' : ''}"><span>${m[1]}</span><span>${d ? 'クリア' : m[2] > 1 ? S.mis[m[0]] + '/' + m[2] : 'コイン' + m[3]}</span></div>`; }).join('');
}
let pickMode = 'dan'; const danName = d => d ? d + 'の だん' : 'ランダム';
// random mode: which tables may come up; all nine share one record, any other selection has its own
const rkey = set => set.length === 9 ? '0' : 'r' + set.join(''), rname = set => set.length === 9 ? '1〜9の だん ぜんぶ' : set.join('・') + 'の だん';
function pick(mode) {
  const rnd = mode === 'rand'; if (mode === 'dan' && !S.dan) S.dan = 2; pickMode = mode; show('pick'); $('pickT').textContent = mode === 'time' ? '60びょう タイムトライアル' : rnd ? 'ランダム しょうぶ' : '10きゅう しょうぶ'; $('ordW').hidden = mode !== 'dan'; $('danL').textContent = rnd ? 'どの だんから だす？ タップで えらべるよ' : 'どの だんと しょうぶ する？';
  const B = mode === 'time' ? S.tt : S.best;
  $('danG').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => { const m = B[d + '-' + S.sp], on = rnd ? (d ? S.rset.includes(d) : S.rset.length === 9) : S.dan === d; return `<button data-d="${d}" class="${on ? 'on' : rnd ? 'no' : ''}" aria-pressed="${on}" style="--c:${RIVAL[d][0]}" aria-label="${danName(d)}">${d || `<span>${rnd ? 'ぜんぶ' : 'ランダム'}</span>`}${rnd ? '' : `<div class="stars">${[1, 2, 3].map(i => STAR(m && m.st >= i)).join('')}</div>`}</button>`; }).join('');
  $('spdG').innerHTML = SPD.map((s, i) => `<button data-i="${i}" class="${S.sp === i ? 'on' : ''}">${s.n}<small>${s.lim}びょうで とどく</small><small>${s.x > 1 ? 'てんすう ' + s.x + 'ばい' : 'はじめての ひとに'}</small></button>`).join('');
  for (const b of document.querySelectorAll('.ord button')) b.classList.toggle('on', +b.dataset.o === S.ord);
  const m = B[(rnd ? rkey(S.rset) : S.dan) + '-' + S.sp], nm = rnd ? rname(S.rset) : danName(S.dan); $('pickB').textContent = m ? `${nm}　じこベスト ${m.s.toLocaleString()} てん` : `${nm}　まだ きろくが ないよ`;
}
$('danG').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = +b.dataset.d; Snd.tap();
  if (pickMode === 'rand') { if (!d) S.rset = [1, 2, 3, 4, 5, 6, 7, 8, 9]; else if (S.rset.length === 9) S.rset = [d]; else if (!S.rset.includes(d)) S.rset = [...S.rset, d].sort(); else if (S.rset.length > 1) S.rset = S.rset.filter(v => v !== d); else toast('ひとつは えらんでね'); pick('rand'); }
  else if (pickMode === 'dan' && !d) { S.rset = [1, 2, 3, 4, 5, 6, 7, 8, 9]; pick('rand'); } else { S.dan = d; pick(pickMode); } };
$('spdG').onclick = e => { const b = e.target.closest('button'); if (b) { S.sp = +b.dataset.i; Snd.tap(); pick(pickMode); } };
document.querySelector('.ord').onclick = e => { const b = e.target.closest('button'); if (b) { S.ord = +b.dataset.o; Snd.tap(); pick(pickMode); } };
function zukan() {
  show('zu'); let h = '<b></b>' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<b>${i}</b>`).join(''); for (let a = 1; a < 10; a++) { h += `<b>${a}</b>`; for (let b = 1; b < 10; b++) h += `<button data-a="${a}" data-b="${b}" class="l${level(S.Q[key(a, b)])}" aria-label="${a}かける${b}">${a * b}</button>`; } $('zg').innerHTML = h; $('zi').innerHTML = '<strong>すうじを タップ</strong><span>九九の よみかたが きけるよ</span>';
}
$('zg').onclick = e => { const t = e.target.closest('button'); if (!t) return; $('zg').querySelector('.sel')?.classList.remove('sel'); t.classList.add('sel'); const a = +t.dataset.a, b = +t.dataset.b, q = S.Q[key(a, b)]; $('zi').innerHTML = `<strong>${a}×${b}=${a * b}</strong><span>${chant(a, b)}</span><small>${q && q.n ? `${q.n}かい ちょうせん・${q.ok}かい せいかい・へいきん ${q.t.toFixed(1)}びょう` : 'まだ ちょうせん していないよ'}</small>`; Snd.say(chant(a, b), { rate: .95 }); };
function locker() {
  show('lock'); $('lc').textContent = S.coins; $('nmI').value = S.name; $('nuI').value = S.num;
  const row = (o, on, sw) => `<button data-id="${o.id}" class="${on ? 'on' : ''}"><i class="sw" style="background:${sw}"></i><span>${o.n}</span>${on ? '<em class="w">つかっている</em>' : S.own[o.id] ? '<em class="w">つかう</em>' : `<em><i class="dot"></i>${o.cost}</em>`}</button>`;
  $('bL').innerHTML = BATS.map(b => row(b, S.bat === b.id, `linear-gradient(90deg,${b.c2} 30%,${b.c1} 34%)`)).join(''); $('uL').innerHTML = UNI.map(u => row(u, S.uni === u.id, `linear-gradient(90deg,${u.sw[0]} 60%,${u.sw[1]} 62%)`)).join('');
}
for (const [el, list, f] of [['bL', BATS, 'bat'], ['uL', UNI, 'uni']]) $(el).onclick = e => { const b = e.target.closest('button'); if (!b) return; const o = list.find(o => o.id === b.dataset.id); if (!S.own[o.id]) { if (S.coins < o.cost) { Snd.tap(); toast(`あと コイン ${o.cost - S.coins} まいで もらえるよ`); return; } S.coins -= o.cost; S.own[o.id] = 1; Snd.coin(); toast(o.n + 'を ゲット！'); } else Snd.tap(); S[f] = o.id; save(); dress(); const y = $('lock').scrollTop; locker(); $('lock').scrollTop = y; };
$('nmI').onchange = e => { S.name = e.target.value.trim().slice(0, 8) || 'ヒーロー'; save(); dress(); }; $('nuI').onchange = e => { const n = parseInt(e.target.value.normalize('NFKC'), 10); S.num = n >= 0 && n < 100 ? n : 9; e.target.value = S.num; save(); dress(); };
function settings() { show('set'); for (const b of document.querySelectorAll('#set [data-s]')) { const v = S.set[b.dataset.s]; b.classList.toggle('on', v); b.querySelector('b').textContent = v ? 'オン' : 'オフ'; } $('svN').textContent = doc ? 'きろくは アカウントに ほぞん されています。' : 'きろくは この きかいに ほぞん されています。'; }
$('set').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { const k = b.dataset.s; S.set[k] = !S.set[k]; Snd.set(k, S.set[k]); Snd.tap(); save(); settings(); } };
$('toQr').onclick = () => { Snd.tap(); show('qr'); }; $('qrB').onclick = () => { Snd.tap(); settings(); };
// only the owner can open the game to others, so only the owner sees how
(async () => { try { const u = window.claude && window.claude.use ? await window.claude.use('user') : null; if (u && await u.isOwner()) $('own').hidden = false; } catch (e) { } })();
$('toRst').onclick = () => { Snd.tap(); show('rst'); }; $('rstNo').onclick = () => { Snd.tap(); settings(); };
$('rstYes').onclick = () => { Snd.tap(); S = { ...S, best: {}, tt: {}, Q: {}, hr: 0, far: 0, xp: 0, rs: Date.now() }; save(); home(); toast('きろくを リセット したよ'); };
for (const b of document.querySelectorAll('.back')) b.onclick = () => { Snd.tap(); save(); home(); };
$('toPick').onclick = () => { Snd.tap(); pick('dan'); }; $('toRand').onclick = () => { Snd.tap(); pick('rand'); }; $('toTime').onclick = () => { Snd.tap(); pick('time'); }; $('toZu').onclick = () => { Snd.tap(); zukan(); }; $('toLock').onclick = () => { Snd.tap(); locker(); }; $('toSet').onclick = () => { Snd.tap(); settings(); };
$('toWeak').onclick = () => play('weak', 0, Math.min(S.sp, 1)); $('go').onclick = () => pickMode === 'rand' ? play('rand', 0, S.sp, S.rset.slice()) : play(pickMode, S.dan, S.sp); $('again').onclick = () => { play(...lastGame); }; $('rhome').onclick = () => { Snd.tap(); home(); };

// ---------- playing ----------
let lastGame = ['dan', 2, 1], pick3 = null, paused = false, nextTap = null;
const call = (t, sub, c, em) => { $('call').innerHTML = ''; $('call').className = /ホームラン/.test(t || '') ? 'hr' : ''; if (!t) return; const b = document.createElement('b'); b.textContent = t; if (c) b.style.setProperty('--c', c); $('call').append(b); if (sub != null) { const s = document.createElement('span'); s.textContent = sub; $('call').append(s); } if (em) { const e = document.createElement('em'); e.textContent = em; $('call').append(e); } };
function hudTop() { const g = G; $('score').textContent = g.shown.toLocaleString(); if (g.mode === 'time') { $('cntL').textContent = 'のこり'; $('cntV').textContent = Math.ceil(g.clock); } else { $('cntL').textContent = 'たま'; $('cntV').textContent = Math.min(g.i + 1, g.n) + '/' + g.n; $('dots').innerHTML = Array.from({ length: g.n }, (_, i) => `<i class="${g.log[i] || ''}${i === g.i ? ' now' : ''}"></i>`).join(''); } const m = mult(g.combo); $('combo').innerHTML = g.combo > 1 ? `${g.combo} れんぞく${m > 1 ? `<small>てんすう ${m}ばい！</small>` : ''}` : ''; }
const mult = c => c >= 6 ? 3 : c >= 3 ? 2 : 1;
async function play(mode, dan, sp, set) {
  $('toast').hidden = true; Snd.start(); applySet(); lastGame = [mode, dan, sp, set]; const s = SPD[sp], g = G = { mode, dan, sp, set, s, i: 0, n: 10, score: 0, shown: 0, dist: 0, hr: 0, ok: 0, far: 0, combo: 0, max: 0, log: [], miss: [], clock: 60, tries: 0 }; const live = () => G === g;
  if (mode === 'dan') { const f = [1, 2, 3, 4, 5, 6, 7, 8, 9]; g.Q = (S.ord ? f : shuffle(f)).map(b => [dan, b]); const w = f.slice(1).sort((x, y) => (S.Q[key(dan, x)]?.st ?? -1) - (S.Q[key(dan, y)]?.st ?? -1))[0]; g.Q.push([dan, w === g.Q[8][1] ? (w % 9) + 1 : w]); } else if (mode === 'rand') g.Q = mixed(set, 10); else if (mode === 'weak') g.Q = weakest(S.Q, 10);
  $('dots').hidden = mode === 'time'; $('dots').innerHTML = ''; show(null); hudTop(); ask('off'); $('ans').className = 'off'; $('learn').hidden = true;
  st.km = s.km; st.rival(dan); st.view('pitch'); st.bs = 'off'; st.sw = -1; st.cheerTo = .55; Snd.crowd(.42); st.board('msg', mode === 'time' ? '60びょう' : mode === 'weak' ? 'にがてノック' : danName(dan), s.n);
  Snd.siren(); call('プレイボール！', null, null, `${mode === 'time' ? '60びょう タイムトライアル' : mode === 'weak' ? 'にがて ノック' : (mode === 'rand' ? 'ランダム しょうぶ　' + rname(set) : danName(dan) + ' 10きゅう しょうぶ')}`); Snd.say(`4ばん、バッター、${S.name}。せばんごう、${S.num}。`, { rate: .92, pitch: 1.15 });
  await st.wait(2.5); if (!live()) return; call(); Snd.band(true);
  while (live() && (mode === 'time' ? g.clock > 0 : g.i < g.n)) { const q = mode === 'time' ? (dan ? nextIn(g, dan) : pickRandom(S.Q, g.lq)) : g.Q[g.i]; g.lq = q; await pitch(g, q[0], q[1]); if (!live()) return; g.i++; }
  if (live()) finish(g);
}
function nextIn(g, d) { if (!g.bag || !g.bag.length) { g.bag = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]); if (g.lq && g.bag[g.bag.length - 1] === g.lq[1]) g.bag.reverse(); } return [d, g.bag.pop()]; }
async function pitch(g, a, b) {
  const live = () => G === g, s = g.s, ans = a * b, C = choices(a, b), quick = g.mode === 'time', gold = g.i > 0 && Math.random() < .16; hudTop();
  for (let i = 0; i < 3; i++) { const e = $('a' + i); e.textContent = C[i]; e.className = ''; }
  ask('wait'); $('qt').textContent = ''; $('zone').setAttribute('aria-label', a + 'かける' + b); $('hrl').style.left = hrLine(s) * 100 + '%'; st.board(gold ? 'msg' : 'dim', 'ゴールド', 'ボール 2ばい'); st.cheerTo = g.combo >= 3 ? .8 : .5; Snd.hot = g.combo >= 3 ? 1 : 0;
  st.windup(); if (quick) st.pt = .42; await st.released(); if (!live()) return;
  st.throwBall(s.lim, gold); st.board('dim'); $('qt').textContent = a + '×' + b; ask('pop' + (gold ? ' gold' : '')); $('ans').className = ''; g.open = true;
  const got = await new Promise(r => { pick3 = i => { if (g.open && !paused) { g.open = false; r(i); } }; st.onArrive = () => { if (g.open) { g.open = false; r(-1); } }; }); pick3 = null; if (!live()) return;
  const left = 1 - st.pf, time = st.pf * s.lim, hit = got >= 0 && C[got] === ans; g.tries++;
  const k = key(a, b), q = S.Q[k] ||= { n: 0, ok: 0, st: 0, t: 0 }; q.n++; if (hit) { q.ok++; q.st++; q.t = q.ok > 1 ? q.t * .6 + time * .4 : time; } else q.st = 0;
  if (got >= 0) $('a' + got).className = hit ? 'ok' : 'ng'; if (!hit) $('a' + C.indexOf(ans)).className = 'ok';
  if (hit) {
    const D = distance(left, s), hr = D >= 100; await st.bring(true); if (!live()) return; g.combo++; g.max = Math.max(g.max, g.combo); g.ok++; did('ok20'); if (g.combo === 5) did('c5');
    const m = mult(g.combo) * (gold ? 2 : 1) * s.x, pts = D * m; const land = st.hit(D, g.combo >= 3, quick); ask('off'); $('ans').className = 'off';
    Snd.say(chant(a, b), { rate: 1.25 }); st.wait(.12).then(() => { st.cheerTo = hr ? 1 : .8; Snd.play(hr ? 'ooh' : 'yay', { v: .55, r: 1.05 }); Snd.crowd(hr ? .8 : .6, .2); });
    if (hr) st.wait(.75).then(() => Snd.play('roar', { v: 1, wet: .25 }));
    const [t, c] = D >= 140 ? ['じょうがい\nホームラン！', '#b3000f'] : hr ? ['ホームラン！', '#d8122b'] : D >= 80 ? ['スリーベース！', '#d35a00'] : D >= 50 ? ['ツーベース！', '#0f6fc0'] : ['ヒット！', '#177a45'];
    call('', 0); const n = document.createElement('span'); $('call').append(n); g.count = () => { n.textContent = Math.round(D * (1 - Math.pow(1 - st.fl.u, 1.35))) + 'm'; };
    await land; g.count = null; if (!live()) return; n.textContent = D + 'm';
    call(t, D + 'm', c, m > 1 ? `×${m} ＝ ${pts.toLocaleString()} てん` : ''); g.score += pts; g.dist += D; if (D > g.far) g.far = D; g.log[g.i] = hr ? 'h' : 'o'; if (D >= 120) did('d120');
    if (hr) { g.hr++; S.hr++; did('hr5'); st.board('hr', D + 'm'); Snd.fanfare(); st.fireworks(quick ? 3 : D >= 140 ? 9 : 6, D >= 140); Snd.play('clap', { v: .6 }); } else { st.board('msg', t.replace('！', ''), D + 'm'); Snd.play('yay', { v: .8 }); Snd.play('clap', { v: .5, at: .15 }); }
    hudTop(); save(); await st.wait(quick ? (hr ? 1.05 : .6) : hr ? 2.3 : 1.15);
  } else {
    if (got >= 0) { await st.bring(true); if (!live()) return; st.miss(); } else { await st.bring(false); if (!live()) return; st.miss(); }
    g.combo = 0; g.log[g.i] = 'x'; if (!g.miss.some(m => m[0] === a && m[1] === b)) g.miss.push([a, b]); st.cheerTo = .1; Snd.crowd(.22, .2); Snd.play('ooh', { v: .75, r: .82, at: .1 }); ask('off'); hudTop(); save();
    call(got >= 0 ? 'からぶり！' : 'みのがし！', null, '#28405f'); await st.wait(.75); if (!live()) return; $('ans').className = 'off'; teach(a, b); Snd.say(chant(a, b), { rate: .92 });
    if (quick) await Promise.race([st.wait(2.4), new Promise(r => nextTap = r)]); else await new Promise(r => nextTap = r); nextTap = null; $('learn').hidden = true; if (!live()) return;
    if (g.mode !== 'time' && !g.again?.[k] && g.i < 6 && (g.mode !== 'dan' || !S.ord)) { (g.again ||= {})[k] = 1; const at = Math.min(g.n - 1, g.i + 3); if (g.Q[at][0] !== a || g.Q[at][1] !== b) { const j = g.Q.findIndex((v, i) => i > g.i && v[0] === a && v[1] === b); if (j < 0) g.Q[9] = [a, b]; } }
  }
  call(); st.bs = 'off'; st.view('pitch'); if (st.sw >= 0) { st.sw = -1; } st.cheerTo = .5; Snd.crowd(.42);
}
function teach(a, b) { $('lq').innerHTML = `${a}×${b}=<em>${a * b}</em>`; $('lr').textContent = chant(a, b); $('dotsA').style.gridTemplateColumns = `repeat(${a},12px)`; $('dotsA').innerHTML = '<i></i>'.repeat(a * b); $('dotsA').setAttribute('aria-label', `${a}こ ずつ ${b}れつ`); $('learn').hidden = false; }
function finish(g) {
  G = null; Snd.band(false); const T = g.mode === 'time', B = T ? S.tt : S.best, id = (g.mode === 'rand' ? rkey(g.set) : g.dan) + '-' + g.sp, avg = g.ok ? g.dist / g.ok : 0, old = B[id];
  const stars = T ? (g.hr >= 12 ? 3 : g.hr >= 6 ? 2 : g.ok >= 4 ? 1 : 0) : (g.ok >= g.n && avg >= 100 ? 3 : g.ok >= 8 ? 2 : g.ok >= 5 ? 1 : 0); let rec = false;
  if (g.mode !== 'weak') { rec = !old || g.score > old.s; B[id] = { s: Math.max(g.score, old?.s || 0), st: Math.max(stars, old?.st || 0) }; }
  const c0 = rank(S.xp).i, gain = Math.min(250, Math.round(g.score / (T ? 160 : 40))) + stars * 15 + g.ok * 2; S.coins += gain; S.xp += Math.round(g.score / (T ? 4 : 1)); S.far = Math.max(S.far, g.far); did('g2'); if (T) did('tt'); if (g.mode === 'weak') did('wk'); if (g.dan === 7) did('d7'); if (g.dan === 8) did('d8'); save(); const c1 = rank(S.xp);
  st.cheerTo = 1; st.bs = 'off'; st.view('title'); st.board('msg', 'ゲームセット', g.score.toLocaleString()); Snd.crowd(.6); Snd.play('roar', { v: .8 }); Snd.fanfare(); st.fireworks(stars * 3 + 2, stars > 2); show('res');
  $('rh').textContent = stars === 3 ? 'かんぺき！' : stars === 2 ? 'ナイス バッティング！' : stars ? 'いいぞ、そのちょうし！' : 'つぎは うてる！'; $('rs').innerHTML = [0, 1, 2].map(() => STAR(0)).join(''); $('r1').textContent = g.hr + 'ほん'; $('r2').textContent = g.far + 'm'; $('r3').textContent = `${g.ok}/${g.tries}`; $('rc').textContent = `コイン ＋${gain}`;
  $('rw').innerHTML = g.miss.length ? 'もういちど おぼえよう<br>' + g.miss.slice(0, 5).map(([a, b]) => `<b>${a}×${b}=${a * b}</b>`).join('') : `とばした きょり ぜんぶで ${g.dist.toLocaleString()}m`;
  $('rn').textContent = ''; (async () => { for (let i = 1; i <= 24; i++) { $('rt').textContent = Math.round(g.score * i / 24).toLocaleString(); await sleep(calm ? 0 : 32); } for (let i = 0; i < stars; i++) { $('rs').children[i].classList.add('on'); Snd.star(i); await sleep(260); } if (c1.i > c0) { $('rn').textContent = `ランクアップ！ ${c1.n}`; Snd.coin(); } else if (rec && old) $('rn').textContent = 'じこベスト こうしん！'; else if (old && !rec) $('rn').textContent = `じこベストまで あと ${(old.s - g.score).toLocaleString()}`; })();
  played += 1; if (Date.now() - began > 20 * 6e4 && !rested) { rested = true; setTimeout(() => toast('20ぷん たったよ。とおくを みて めを やすめよう'), 2500); }
}
let played = 0, rested = false; const began = Date.now();
[0, 1, 2].forEach(i => { $('a' + i).onpointerdown = e => { e.preventDefault(); pick3 && pick3(i); }; $('a' + i).onclick = () => pick3 && pick3(i); });
$('next').onclick = () => { Snd.tap(); nextTap && nextTap(); };
$('quit').onclick = () => { paused = true; $('pau').hidden = false; Snd.hush(true); }; $('res1').onclick = () => { paused = false; $('pau').hidden = true; Snd.hush(false); if (G) Snd.band(true); }; $('res2').onclick = () => { paused = false; Snd.hush(false); save(); home(); };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if ('123'.includes(e.key) && e.key) pick3 && pick3(+e.key - 1); if ((e.key === 'Enter' || e.key === ' ') && nextTap) { e.preventDefault(); nextTap(); } });
addEventListener('pointerdown', () => Snd.start(), true); addEventListener('pointerup', () => Snd.start(), true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G && !paused) $('quit').onclick(); else Snd.hush(true); save(); push(); } else if (!paused) Snd.hush(false); });

// ---------- loop ----------
let prev = 0, slow = 0, fast = 0, stop = false;
// the question sits in the strike zone: the box over home plate is projected from the 3-D scene
const ask = c => { $('zone').className = c; $('ques').className = c === 'off' || c === 'wait' ? 'off' : ''; };
let zk = ''; function placeZone() { const r = st.zone(), h = $('hud').getBoundingClientRect(), low = innerHeight < 480, w = Math.max(r.w, low ? 104 : Math.min(128, innerWidth * .34)), hh = Math.max(r.h, w * (low ? .86 : 1.1)), top = $('ans').offsetTop + h.top - 8, y0 = Math.min(r.y, top - hh / 2), k = [r.x - w / 2 - h.left, y0 - hh / 2 - h.top, w, hh].map(v => v.toFixed(1)).join(); if (k === zk) return; zk = k; const [x, y, W, H] = k.split(','), s = $('zone').style; s.transform = `translate(${x}px,${y}px)`; s.width = W + 'px'; s.height = H + 'px'; $('qt').style.fontSize = Math.min(W * .425, H * .5) + 'px'; }
export function tick(dt) {
  if (paused) return; st.step(dt); const g = G; if (!g) return; if (st.cam === 'pitch') placeZone();
  if (st.bs === 'pitch') { const l = 1 - st.pf, d = distance(l, g.s); $('bar').style.transform = `scaleX(${l})`; $('canv').textContent = d; if (g.mode === 'time' && g.open) { g.clock = Math.max(0, g.clock - Math.min(dt, .05)); const c = String(Math.ceil(g.clock)); if ($('cntV').textContent !== c) { $('cntV').textContent = c; if (g.clock < 6) Snd.tone(880, .08, { v: .15 }); } if (g.clock <= 0 && st.onArrive) { const f = st.onArrive; st.onArrive = null; f(); } } }
  if (g.count) g.count(); if (g.shown < g.score) { g.shown = Math.min(g.score, g.shown + Math.max(1, Math.ceil((g.score - g.shown) * .14))); $('score').textContent = g.shown.toLocaleString(); }
}
function loop(now) {
  if (stop) return; requestAnimationFrame(loop); const raw = (now - prev) / 1000; prev = now; if (paused) return; tick(Math.min(raw, .05)); st.draw();
  if (raw > 1) return; if (raw > .036) { if ((slow += raw > .1 ? 6 : 1) > 75 && st.q > 0) { st.quality(st.q - 1); qSave(st.q); slow = 0; } } else if (slow > 0) slow -= .5;
}
// what this device managed today, so the next start goes straight there
const qKey = 'kukuhr-q', qCap = () => { try { const [d, q] = (localStorage.getItem(qKey) || '').split(':'); return d === day() ? Math.max(0, +q) : 3; } catch (e) { return 3; } }, qSave = q => { try { localStorage.setItem(qKey, day() + ':' + q); } catch (e) { } };
$('gl').addEventListener('webglcontextlost', e => { e.preventDefault(); stop = true; save(); let n = 0; try { n = +(sessionStorage.getItem('kukuhr-r') || 0) + 1; sessionStorage.setItem('kukuhr-r', n); } catch (e) { n = 9; } qSave(Math.max(0, (st ? st.q : 1) - 1)); if (n < 4) setTimeout(() => location.reload(), 500); else { $('load').hidden = false; $('load').classList.remove('off'); $('loadT').textContent = 'がめんが とまって しまいました。いちど とじて ひらきなおしてね。'; } });
async function boot() {
  const bar = document.querySelector('#load i'), p = (v, t) => { bar.style.setProperty('--p', v + '%'); if (t) $('loadT').textContent = t; return sleep(30); };
  try {
    const fonts = Promise.race([Promise.all(['40px "Dela Gothic One"', '900 40px "M PLUS 1p"', '900 40px "Barlow Condensed"'].map(f => document.fonts.load(f, '九九ホームラン0123456789くスタジアム'))), sleep(6000)]).catch(() => { });
    const A = await loadAssets(f => p(4 + f * 80, f < .5 ? 'せんしゅが ウォーミングアップ中' : f < .95 ? 'おきゃくさんが はいってきました' : 'ナイターの あかりを つけています')); await fonts; await p(88, 'ナイターの あかりを つけています'); await document.fonts.ready;
    st = new Stage($('gl'), calm, A, qCap()); await p(94); dress(); home(); st.step(.016); window.__v = st.verify(); await p(97); if (!window.__test) { st.tune(); qSave(st.q); } await p(100);
  } catch (e) { console.error(e); window.__err = String(e && e.stack || e); $('loadT').textContent = 'この きかいでは 3Dが うごかないみたい。べつの ブラウザで ためしてね。'; return; }
  $('load').classList.add('off'); setTimeout(() => $('load').hidden = true, 600); prev = performance.now(); if (!window.__test) requestAnimationFrame(loop); cloud();
}
window.__g = { get st() { return st; }, get G() { return G; }, tick, play, S: () => S, pick: i => pick3 && pick3(i), next: () => nextTap && nextTap(), distance, SPD, finish, Snd };
boot();
