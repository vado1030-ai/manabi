/* きろくの ほぞん（共通）
   アプリ本体より先に動き、アカウントの記録を端末へもどしてからアプリを始める。
   アプリは今までどおり localStorage に書くだけでよい。書きこみを見つけて、アカウントへ写す。
   窓口：window.KIROKU = {id, keys:[localStorage のキー]}。本体の <script> は type="text/kiroku" にしておく。 */
(() => {
'use strict';
const C = window.KIROKU, SITE = !!C.site, META = 'kiroku:' + C.id, KEYS = C.keys;
/* 端末の保存が使えない開き方でも、アカウント保存だけは動くようにする */
let L; try { L = window.localStorage; L.setItem('kiroku:t', '1'); L.removeItem('kiroku:t'); } catch (e) {
  L = null; const m = new Map(), f = { getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem: (k, v) => { f.w(String(k), String(v)); }, removeItem: k => { f.w(String(k), null); }, w: (k, v) => { v == null ? m.delete(k) : m.set(k, v); }, raw: m };
  try { Object.defineProperty(window, 'localStorage', { value: f, configurable: true }); L = f; } catch (x) {}
}
const shim = L && L.raw, P = shim ? null : Storage.prototype, oSet = shim ? (k, v) => L.w(k, v) : (k, v) => P0.set.call(L, k, v), oDel = shim ? k => L.w(k, null) : k => P0.del.call(L, k), P0 = P ? { set: P.setItem, del: P.removeItem } : null;
const get = k => { try { return L ? L.getItem(k) : null; } catch (e) { return null; } };
const put = (k, v) => { try { v == null ? oDel(k) : oSet(k, v); } catch (e) {} };
const snap = () => { const o = {}; for (const k of KEYS) { const v = get(k); if (v != null) o[k] = v; } return o; };
const same = (a, b) => KEYS.every(k => (a[k] == null ? null : a[k]) === (b[k] == null ? null : b[k]));
const has = o => KEYS.some(k => o[k] != null);
let meta = {}; try { meta = JSON.parse(get(META) || '{}') || {}; } catch (e) {}
const keepMeta = () => put(META, JSON.stringify(meta));

let ref = null, note = '', db = null, uid = null, state = 'wait', started = false, frozen = false, asking = false, timer = 0, busy = false, again = false, fails = 0;

/* 書きこみの見はり */
function changed() { meta.dirty = 1; meta.t = Date.now(); keepMeta(); later(2000); }
if (P) {
  P.setItem = function (k, v) { if (this === L && KEYS.includes(String(k))) { if (frozen) return; const b = get(k); P0.set.call(this, k, v); if (b !== String(v)) changed(); return; } return P0.set.call(this, k, v); };
  P.removeItem = function (k) { if (this === L && KEYS.includes(String(k))) { if (frozen) return; const b = get(k); P0.del.call(this, k); if (b != null) changed(); return; } return P0.del.call(this, k); };
} else if (shim) { L.setItem = (k, v) => { k = String(k); if (frozen && KEYS.includes(k)) return; const b = L.getItem(k); L.w(k, String(v)); if (KEYS.includes(k) && b !== String(v)) changed(); }; L.removeItem = k => { k = String(k); if (frozen && KEYS.includes(k)) return; L.w(k, null); if (KEYS.includes(k)) changed(); }; }

/* アカウントへ写す */
let lastPush = 0;
const later = ms => { if (state !== 'on' || frozen) return; if (timer) return; ms = Math.max(ms, Math.min(15000, lastPush + 12000 - Date.now())); timer = setTimeout(() => { timer = 0; push(); }, ms); };
async function read() { const s = await ref.get(); if (!s.exists) return s.metadata && s.metadata.fromCache ? undefined : null; return JSON.parse(JSON.stringify(s.data())); }
async function push() {
  if (state !== 'on' || frozen || asking) return; if (busy) { again = true; return; } busy = true;
  try {
    const now = await read(); if (now === undefined) throw new Error('offline');
    const mine = snap();
    if (now && now.rev !== meta.base) {
      if (same(now.keys || {}, mine)) { meta.base = now.rev; meta.dirty = 0; keepMeta(); }
      else { busy = false; return choose(now); }
    } else if (!now || !same(now.keys || {}, mine)) {
      if (!now && !has(mine)) { busy = false; return; }
      try { await keepDay(now, mine); } catch (e) {}
      const rev = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), stamp = meta.t || Date.now();
      await ref.set({ v: 1, rev, t: stamp, keys: mine, leg: 1 }); lastPush = Date.now();
      meta.base = rev; if (same(mine, snap())) meta.dirty = 0; else again = true; keepMeta();
    } else { meta.dirty = 0; keepMeta(); }
    fails = 0; paint();
  } catch (e) { fails++; if (fails === 3) paint(); if (fails < 30) { busy = false; return later(Math.min(60000, 4000 * fails)); } }
  busy = false; if (again) { again = false; later(1500); }
}
/* 進み具合の目安。日時や設定は数えない */
const SKIP = new Set(['v', 'ts', 't', 'rs', 'e', 'epoch', 'rev', 'last', 'updatedAt', 'days', 'day', 'daily', 'lastDay', 'proDay', 'set', 'look', 'eq', 'num', 'col', 'skin', 'sound', 'voice', 'due', 'd']);
function weigh(v, k) {
  if (SKIP.has(k)) return 0;
  if (k === 'ink') return v && typeof v === 'object' ? Object.keys(v).length : 0;
  if (typeof v === 'number') return v > 0 ? (v > 1e9 ? 1 : Math.log2(1 + v)) : 0;
  if (v === true) return 1;
  if (typeof v === 'string') return k === 'name' && v ? 1 : 0;
  let n = 0; if (v && typeof v === 'object') for (const q in v) n += weigh(v[q], Array.isArray(v) ? '' : q); return n;
}
function score(o) { let n = 0; for (const k of KEYS) if (o && o[k] != null) { try { n += weigh(JSON.parse(o[k]), ''); } catch (e) {} } return n; }
const NEWER = C.id === 'wood' || C.id === 'pai';               // 盤面だけのパズルは、新しいほうを使う
function ahead(a, ta, b, tb) { const d = NEWER ? 0 : score(a) - score(b); return Math.abs(d) > 1 ? d > 0 : (ta || 0) >= (tb || 0); }

/* 控え：アカウント（外のサイト版では端末の別の保存場所）に、日ごとと、減ったときの記録を残す */
const root0 = () => 'data/users/' + uid, ymd = t => { const d = new Date(t || Date.now()); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
async function backup(keys, t, from) { if (!db || !uid || !has(keys)) return; await db.doc(root0() + '/kiroku-old-' + Date.now().toString(36)).set({ v: 1, t: t || 0, from, keys }); }
let dayDone = '';
async function keepDay(now, mine) {
  if (!now || !has(now.keys || {})) return;
  const d = ymd(), lost = !NEWER && score(now.keys) > 6 && score(mine) < score(now.keys) * 0.7;
  if (lost) await backup(now.keys, now.t, 'before');
  if (dayDone === d || ymd(now.t) === d) return;               // その日の最初の保存の前に、前の日までの記録を控える
  await db.doc(root0() + '/kiroku-day-' + ymd(now.t)).set({ v: 1, t: now.t || 0, from: 'day', keys: now.keys }); dayDone = d; prune().catch(() => {});
}
async function history() { const q = await db.collection(root0()).get(); return q.docs.filter(x => /^kiroku-(day|old)-/.test(x.id)).map(x => ({ id: x.id, ...JSON.parse(JSON.stringify(x.data())) })).filter(x => x.keys && has(x.keys)).sort((a, b) => (b.t || 0) - (a.t || 0)); }
async function prune() { const l = await history(), day = l.filter(x => x.id.startsWith('kiroku-day-')).slice(21), old = l.filter(x => x.id.startsWith('kiroku-old-')).sort((a, b) => a.id < b.id ? 1 : -1).slice(20); for (const x of [...day, ...old]) await db.doc(root0() + '/' + x.id).delete(); }
function restore(c) { for (const k of KEYS) put(k, c.keys && c.keys[k] != null ? c.keys[k] : null); meta = { base: c.rev, dirty: 0, t: c.t || Date.now() }; keepMeta(); }
function reopen() { frozen = true; cover('きろくを よみこみました。じどうで ひらかないときは、いちど とじて もういちど ひらいてください。'); setTimeout(() => { try { location.reload(); } catch (e) {} }, 300); }

/* 両方にちがう記録があるとき。子どもには選ばせず、進んでいるほうを使う。もう一方は控えに残す */
async function choose(c) {
  if (asking) return; asking = true;
  try {
    const mine = snap();
    if (ahead(mine, meta.t, c.keys || {}, c.t)) { await backup(c.keys || {}, c.t, 'account'); meta.base = c.rev; meta.dirty = 1; keepMeta(); asking = false; later(10); }
    else { await backup(mine, meta.t, 'device'); restore(c); asking = false; if (started) reopen(); }
    note = '記録が2つに分かれていたので、進んでいるほうを使っています。もう一方は控えに残しました（くわしく）';
  } catch (e) { asking = false; fails++; later(8000); }        // 控えが取れないうちは、どちらも書きかえない
}
/* アプリごとの古い保存場所から、一度だけ引きつぐ */
const LEG = { gm: 'gm', kanji: 'kanji', phonics: 'phonics', sweets: 'sweets', ohanashi: 'mori', kyodai: 'league', saku: 'save', kuku: 'kukuhomerun', abc: 'abc' };
async function legacy(c) {
  const n = LEG[C.id]; if (SITE || !n || (c && c.leg)) return c;
  const s = await db.doc(root0() + '/' + n).get(); if (!s.exists) return c;
  const d = JSON.parse(JSON.stringify(s.data())), j = typeof d.json === 'string' ? d.json : JSON.stringify(d), o = { [KEYS[0]]: j };
  try { JSON.parse(j); } catch (e) { return c; }
  if (c && (same(c.keys || {}, o) || score(o) <= score(c.keys || {}) + 1)) return c;
  if (c) await backup(c.keys || {}, c.t, 'account');
  const rev = Date.now().toString(36) + 'L', v = { v: 1, rev, t: d.ts || d.updatedAt || (c && c.t) || Date.now(), keys: o, leg: 1 };
  if (c && meta.base === c.rev && !meta.dirty) meta.base = rev + '?';   // 端末側も入れかえの対象にする
  await ref.set(v); return v;
}
/* はじめに アカウントと くらべる */
async function settle(c) {
  const mine = snap();
  if (!c) { if (has(mine)) later(10); return; }
  if (same(c.keys || {}, mine)) { meta.base = c.rev; meta.dirty = 0; keepMeta(); return; }
  if (meta.base === c.rev) return void later(10);              // 端末のほうが先に進んでいる
  if (!has(mine) || (meta.base && !meta.dirty)) { restore(c); if (started) reopen(); return; }
  await choose(c);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
/* 外のサイト版：アカウントのかわりに、端末の中の別の保存場所（IndexedDB）を使う */
function device() {
  const open = new Promise((ok, ng) => { const r = indexedDB.open('manabi-kiroku', 1); r.onupgradeneeded = () => r.result.createObjectStore('r'); r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error); });
  const run = async (m, f) => { const d = await open; return new Promise((ok, ng) => { const t = d.transaction('r', m), q = f(t.objectStore('r')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => ng(t.error); }); };
  const one = (id, v) => ({ id, exists: v !== undefined, data: () => v, metadata: { fromCache: false } });
  return { doc: p => ({ get: async () => one(p.split('/').pop(), await run('readonly', s => s.get(p))), set: v => run('readwrite', s => s.put(v, p)), delete: () => run('readwrite', s => s.delete(p)) }),
    collection: p => ({ get: async () => { const g = IDBKeyRange.bound(p + '/', p + '/\uffff'), ks = await run('readonly', s => s.getAllKeys(g)), vs = await run('readonly', s => s.getAll(g)); return { docs: ks.map((k, i) => one(k.split('/').pop(), vs[i])) }; } }) };
}
async function connect() {
  if (SITE) { try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {} db = device(); uid = 'ipad-' + C.id; ref = db.doc(root0() + '/kiroku'); const c = await read(); state = 'on'; await settle(c); return 'on'; }
  const u = window.claude && window.claude.use; if (!u) return 'off';
  const use = n => { try { return Promise.resolve(window.claude.use(n)).catch(() => null); } catch (e) { return Promise.resolve(null); } };
  const [d, user] = await Promise.all([use('db'), use('user')]); if (!d || !user) return 'off';
  try { uid = await user.id(); } catch (e) {} if (!uid) return 'off';
  db = d; ref = db.doc('data/users/' + uid + '/kiroku');
  for (let i = 0; ; i++) { try { const c = await read(); if (c !== undefined) { const c2 = await legacy(c); state = 'on'; await settle(c2); return 'on'; } } catch (e) {} if (i > 8) return 'err'; await wait(1500 * (i + 1)); }
}
/* アプリ本体を はじめる */
async function start() {
  if (started) return; started = true; cover(null);
  for (const s of [...document.querySelectorAll('script[type="text/kiroku"]')]) {
    const n = document.createElement('script'); if (s.dataset.type) n.type = s.dataset.type; n.async = false;
    if (s.dataset.src) { const p = new Promise(r => { n.onload = n.onerror = r; }); n.src = s.dataset.src; s.after(n); await p; }
    else { n.textContent = s.textContent; s.after(n); }
  }
}

/* ---------- 画面（おうちの方むけ） ---------- */
const host = document.createElement('div'); host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none';
const root = host.attachShadow({ mode: 'open' });
root.innerHTML = `<style>
:host{all:initial}*{box-sizing:border-box;font-family:"Hiragino Maru Gothic ProN","Hiragino Sans",system-ui,sans-serif}
button{font:inherit;font-weight:700;border:0;cursor:pointer;touch-action:manipulation}
.chip{position:absolute;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);pointer-events:auto;max-width:calc(100% - 24px);background:#1d2b36;color:#fff;border-radius:22px;padding:10px 18px;min-height:44px;font-size:14px;line-height:1.5;box-shadow:0 4px 16px #0006;text-align:left}
.chip.warn{background:#ffe08a;color:#3a2a00}
.tab{position:absolute;left:0;top:50%;transform:translateY(-50%);pointer-events:auto;width:26px;height:56px;padding:0;border-radius:0 12px 12px 0;background:#1d2b36b8;font-size:15px;line-height:56px;color:#fff}
.menu{position:absolute;left:8px;top:50%;transform:translateY(-50%);pointer-events:auto;display:grid;gap:8px;background:#1d2b36;padding:12px;border-radius:16px;box-shadow:0 6px 24px #0008}.menu button{min-height:48px;padding:8px 18px;border-radius:12px;background:#fff;color:#1d2b36;font-size:16px;text-align:left}.menu [data-kk],.menu [data-kx]{background:#33465a;color:#fff;font-size:13px}
.veil{position:absolute;inset:0;background:#0b1620cc;pointer-events:auto;display:grid;place-items:center;padding:16px}
.box{background:#fff;color:#1d2b36;border-radius:18px;padding:22px;width:min(520px,100%);max-height:100%;overflow:auto;font-size:15px;line-height:1.75}
h2{font-size:20px;line-height:1.4;margin:0 0 8px}p{margin:0 0 12px}
.b{display:block;width:100%;min-height:50px;padding:10px 14px;margin-top:10px;border-radius:12px;background:#1f6f54;color:#fff;font-size:16px;text-align:left}.b.sub{background:#e8edf0;color:#1d2b36}.b small{display:block;font-weight:500;font-size:13px;opacity:.9}
textarea{width:100%;height:96px;font-size:16px;padding:8px;border:2px solid #b9c4cc;border-radius:10px;-webkit-user-select:text;user-select:text;word-break:break-all}
.msg{min-height:1.7em;font-weight:700;color:#a33a1c;margin:8px 0 0}hr{border:0;border-top:1px solid #d5dde2;margin:18px 0}
</style><div id="c"></div><div id="v"></div>`;
for (const t of ['click', 'pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'keydown', 'keyup', 'input', 'contextmenu', 'wheel', 'dblclick']) host.addEventListener(t, e => e.stopPropagation());
const $ = q => root.querySelector(q), chipAt = $('#c'), veilAt = $('#v'); let chipT = 0, open = false;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const when = t => { if (!t) return 'わかりません'; const d = new Date(t); return `${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours()}時${String(d.getMinutes()).padStart(2, '0')}分`; };
const LB = { name: '名前', coin: 'ポイント', coins: 'コイン', jewels: '宝石', xp: '経験値', win: '勝ち', cups: 'トロフィー', stage: 'ステージ', best: 'ベスト' };
function brief(o) { const a = []; try { const j = JSON.parse(o[KEYS[0]]); for (const k in LB) if ((typeof j[k] === 'number' || (k === 'name' && typeof j[k] === 'string' && j[k])) && a.length < 4) a.push(LB[k] + ' ' + j[k]); } catch (e) {} if (!a.length) a.push('記録の量 ' + Math.max(1, Math.round(JSON.stringify(o).length / 100)) ); return a.join('、'); }
function cover(t) { if (!open) veilAt.innerHTML = t ? `<div class="veil"><div class="box"><p style="margin:0">${esc(t)}</p></div></div>` : ''; }
function paint() {
  clearTimeout(chipT); if (!started && state === 'wait') return;
  const on = state === 'on' && fails < 3;
  if (SITE && on && !note) return tab();
  chipAt.innerHTML = `<button class="chip ${on && !note ? '' : 'warn'}">${on ? note || '記録はアカウントに保存しています' : state === 'on' || state === 'err' ? 'おうちの方へ：いま記録を保存できていません（くわしく）' : 'おうちの方へ：ログインしていないため、Safariを閉じると記録が消えます（くわしく）'}</button>`;
  chipAt.firstChild.onclick = panel; chipT = setTimeout(() => { chipAt.innerHTML = ''; if (SITE) tab(); }, on && !note ? 4000 : 12000); note = '';
}
function tab() {
  chipAt.innerHTML = `<button class="tab" aria-label="ひろばへ もどる">🏠</button>`;
  chipAt.firstChild.onclick = () => { chipAt.innerHTML = `<div class="menu"><button data-kh>🏠 ひろばへ もどる</button><button data-kk>おうちの方へ：記録の控え</button><button data-kx>とじる</button></div>`;
    root.querySelector('[data-kh]').onclick = async () => { try { await push(); } catch (e) {} location.href = '../index.html'; }; root.querySelector('[data-kk]').onclick = () => { tab(); panel(); }; root.querySelector('[data-kx]').onclick = tab; chipT = setTimeout(tab, 8000); };
}
/* 記録コード：ログインしていない端末から、別の開き方へ記録を移すため */
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const pipe = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
async function encode() { const u = new TextEncoder().encode(JSON.stringify({ id: C.id, t: meta.t || Date.now(), keys: snap() })); try { return 'KRK1.' + b64(await pipe(u, new CompressionStream('deflate'))); } catch (e) { return 'KRK0.' + b64(u); } }
async function decode(t) { t = t.replace(/\s+/g, ''); const m = t.match(/KRK([01])\.([A-Za-z0-9+/=]+)/); if (!m) throw 0; let u = un64(m[2]); if (m[1] === '1') u = await pipe(u, new DecompressionStream('deflate')); return JSON.parse(new TextDecoder().decode(u)); }
async function load(keys) { try { await backup(snap(), meta.t, 'device'); } catch (e) {} for (const k of KEYS) put(k, keys[k] != null ? keys[k] : null); meta.dirty = 1; meta.t = Date.now(); keepMeta(); frozen = false; if (state === 'on') await push(); open = false; reopen(); }
async function panel() {
  open = true; const on = state === 'on';
  veilAt.innerHTML = `<div class="veil"><div class="box"><h2>記録の保存</h2>
  <p>${SITE ? '記録はこのiPadの中の2か所に自動で保存されます。ログインは不要です。片方が消えても、次に開いたときに元へ戻ります。' : on ? 'Claudeにログインしているので、記録はアカウントに自動で保存されます。ブラウザの中の記録が消えても、次に開いたときに元へ戻ります。' : '今はログインしていないため、記録はこのブラウザの中にしかありません。Safariを閉じると消えます。<b>このブラウザで一度Claudeにログインしてから開き直す</b>と、今の記録がアカウントに保存されます。'}</p>
  <p>この端末の記録：${esc(brief(snap()))}</p>${on ? '<hr><h2>前の記録に戻す</h2><p>日ごとの控えです。戻す前の記録も控えに残ります。</p><div id="hs"><p>読み込んでいます…</p></div>' : ''}<hr><h2>記録コード</h2><p>別のブラウザやアプリへ記録を移すときに使います。</p>
  <button class="b" id="mk">今の記録をコードにする</button><textarea id="tx" aria-label="記録コード" placeholder="コードを貼り付ける欄"></textarea>
  <button class="b sub" id="rd">貼り付けたコードの記録に戻す</button><p class="msg" id="ms"></p><button class="b sub" id="cl">閉じる</button></div></div>`;
  const tx = $('#tx'), ms = $('#ms'); let armed = null;
  $('#cl').onclick = () => { open = false; veilAt.innerHTML = ''; };
  if (on) history().then(l => { const h = $('#hs'); if (!h) return; h.innerHTML = l.length ? l.slice(0, 14).map((x, n) => `<button class="b sub" data-n="${n}">${esc(when(x.t))} の記録<small>${esc(brief(x.keys))}</small></button>`).join('') : '<p>控えはまだありません。次の日に遊ぶと、前の日の記録がここに残ります。</p>';
    let arm = -1; h.querySelectorAll('[data-n]').forEach(b => b.onclick = async () => { const x = l[+b.dataset.n]; if (arm !== +b.dataset.n) { arm = +b.dataset.n; h.querySelectorAll('i').forEach(q => q.remove()); b.insertAdjacentHTML('beforeend', '<i style="display:block;color:#a33a1c;font-style:normal">この記録に戻します。よければ、もう一度押してください。</i>'); return; } await load(x.keys); }); }).catch(() => { const h = $('#hs'); if (h) h.innerHTML = '<p>控えを読み込めませんでした。</p>'; });
  $('#mk').onclick = async () => { tx.value = await encode(); tx.focus(); tx.setSelectionRange(0, tx.value.length); let ok = false; try { await navigator.clipboard.writeText(tx.value); ok = true; } catch (e) { try { ok = document.execCommand('copy'); } catch (x) {} } ms.textContent = ok ? 'コピーしました。メモなどに貼り付けて残してください。' : 'コードを全部選んでコピーしてください。'; };
  $('#rd').onclick = async () => { let d; try { d = await decode(tx.value); if (!d.keys || !has(d.keys)) throw 0; } catch (e) { ms.textContent = 'コードを読み取れません。最初から最後まで貼り付けてください。'; return; }
    if (d.id !== C.id) { ms.textContent = '別のアプリのコードです。'; return; }
    if (armed !== tx.value) { armed = tx.value; ms.textContent = `この記録に置きかえます（${brief(d.keys)}、${when(d.t)}）。よければ、もう一度押してください。`; return; }
    await load(d.keys); };
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (meta.dirty) push(); } else if (state === 'on' && !busy && !asking) read().then(c => { if (c && c.rev !== meta.base) settle(c); }).catch(() => {}); });
window.addEventListener('pagehide', () => { if (meta.dirty) push(); });

(async () => {
  if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
  (document.body || document.documentElement).appendChild(host);
  const local = has(snap()), t = setTimeout(() => { if (!started && !open) cover('きろくを よみこんでいます…'); }, 700);
  const c = connect().catch(() => 'err').then(s => { state = s; return s; });
  await Promise.race([c, wait(local ? 3000 : 15000)]);
  while (asking) await wait(200);
  clearTimeout(t); await start(); if (state !== 'wait') paint(); c.then(paint);
})();
window.__kiroku = { owns: true, score, history: () => history(), push: () => push(), get state() { return state; }, get meta() { return meta; }, encode, panel };
})();
