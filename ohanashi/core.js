/* 共通の土台：記録保存・音・読み上げ・クイズ進行・レベル表・保護者画面
   各アプリは K.init({...}) を呼び、K.defRoom() で学習メニューを登録する。 */
(function () {
  'use strict';
  const K = (window.K = {});

  /* ---------- 小道具 ---------- */
  K.$ = (s, r = document) => r.querySelector(s);
  K.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  K.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  K.ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  K.pick = (a) => a[Math.floor(Math.random() * a.length)];
  K.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  K.sample = (a, n) => K.shuffle(a).slice(0, n);
  K.range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  K.uniq = (a) => [...new Set(a)];
  K.wait = (ms) => new Promise((r) => setTimeout(r, K.fast ? 0 : ms));
  K.today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  K.dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  K.strip = (h) => String(h).replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  K.fmt = (n) => Number(n).toLocaleString('ja-JP');
  /* 数字のちがう選択肢を作る：正解 ans と、まぎらわしい候補 cands から n 個 */
  K.numChoices = (ans, cands, n = 4, fmt = (x) => x) => {
    const seen = new Set([String(fmt(ans))]); const out = [{ html: String(fmt(ans)), ok: true }];
    for (const c of K.shuffle(cands)) { const s = String(fmt(c)); if (!seen.has(s) && out.length < n) { seen.add(s); out.push({ html: s, ok: false }); } }
    let g = 0; while (out.length < n && g++ < 200) { const c = Math.max(0, Number(ans) + K.ri(-9, 9)); const s = String(fmt(c)); if (!seen.has(s)) { seen.add(s); out.push({ html: s, ok: false }); } }
    return K.shuffle(out);
  };
  K.textChoices = (ans, others, n = 4) => K.shuffle([{ html: ans, ok: true }, ...K.sample(K.uniq(others).filter((x) => x !== ans), n - 1).map((x) => ({ html: x, ok: false }))]);

  const sv = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const ICO = {
    back: sv('<path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
    spk: sv('<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9c1.4 1.7 1.4 4.3 0 6M18.5 6.5c3 3.2 3 7.8 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    star: sv('<path d="m12 2.5 2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z" fill="currentColor"/>'),
    lock: sv('<rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.5"/>'),
    help: sv('<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 9.5a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.8" r="1.3" fill="currentColor"/>'),
    del: sv('<path d="M9 5h11v14H9l-6-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m12 9 5 6m0-6-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  };
  K.ico = (n) => ICO[n];

  /* ---------- 記録（端末内＋アカウント内の二重保存） ---------- */
  const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
  function deepFill(t, d) { for (const k in d) { if (t[k] === undefined) t[k] = JSON.parse(JSON.stringify(d[k])); else if (isObj(t[k]) && isObj(d[k])) deepFill(t[k], d[k]); } return t; }
  const BASE = { v: 1, ts: 0, coins: 0, lad: {}, stat: {}, days: {}, seen: {}, srs: {}, xp: 0, badges: {}, daily: { d: '', n: 0, got: false }, best: {}, set: { sfx: true, voice: true, eng: 'auto' } };
  let ref = null, pushT = 0, storeOk = true;
  function loadLocal(key) { try { const s = localStorage.getItem(key); if (s) return JSON.parse(s); } catch (e) { storeOk = false; } return null; }
  K.save = () => {
    const S = K.S; S.ts = Date.now();
    try { localStorage.setItem(K.cfg.store, JSON.stringify(S)); } catch (e) { storeOk = false; }
    if (ref) { clearTimeout(pushT); pushT = setTimeout(push, 2500); }
  };
  async function push() { if (!ref) return; try { await ref.set({ ts: K.S.ts, json: JSON.stringify(K.S) }); K.cloud = 'ok'; } catch (e) { K.cloud = 'err'; } }
  async function setupDb() {
    if (window.__kiroku && window.__kiroku.owns) { Object.defineProperty(K, 'cloud', { configurable: true, get: () => window.__kiroku.state === 'on' ? 'ok' : 'local', set() {} }); return; } // アカウントへの保存は kiroku.js が受けもつ
    try {
      if (!window.claude || !window.claude.use) return;
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const r = db.doc('data/users/' + id + '/' + K.cfg.key);
      const snap = await r.get();
      if (snap.metadata && snap.metadata.fromCache && !snap.exists) return; // 読めていないときは上書きしない
      let remote = null;
      if (snap.exists) { const d = snap.data(); try { remote = JSON.parse(d.json); } catch (e) {} }
      ref = r; K.cloud = 'ok';
      if (remote && (remote.ts || 0) > (K.S.ts || 0)) {
        K.S = deepFill(remote, deepFill(JSON.parse(JSON.stringify(BASE)), K.cfg.defaults || {}));
        try { localStorage.setItem(K.cfg.store, JSON.stringify(K.S)); } catch (e) {}
        if (K.cfg.onSync) K.cfg.onSync(); else if (K.cur && K.cur[0] === 'home') K.nav('home');
      } else if (!remote || (K.S.ts || 0) > (remote.ts || 0)) { if (K.S.ts) push(); }
    } catch (e) { K.cloud = 'err'; }
  }

  /* ---------- 音 ---------- */
  let ac = null;
  function actx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); return ac; }
  K.tone = (f, d = 0.15, type = 'sine', t = 0, g = 0.16) => {
    const a = actx(); if (!a) return; const o = a.createOscillator(), gn = a.createGain(); const st = a.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, st); gn.gain.setValueAtTime(0.0001, st); gn.gain.linearRampToValueAtTime(g, st + 0.012); gn.gain.exponentialRampToValueAtTime(0.0001, st + d);
    o.connect(gn).connect(a.destination); o.start(st); o.stop(st + d + 0.03);
  };
  K.noise = (d = 0.12, t = 0, g = 0.2, hp = 800) => {
    const a = actx(); if (!a) return; const n = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, n, a.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), gn = a.createGain(), f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; gn.gain.value = g; s.buffer = buf; s.connect(f).connect(gn).connect(a.destination); s.start(a.currentTime + t);
  };
  const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
  K.note = N;
  const SFX = {
    tap: () => K.tone(660, 0.06, 'triangle', 0, 0.08),
    ok: () => { K.tone(N(76), 0.12, 'triangle'); K.tone(N(81), 0.22, 'triangle', 0.1); },
    ng: () => { K.tone(196, 0.18, 'sine', 0, 0.14); K.tone(165, 0.24, 'sine', 0.12, 0.12); },
    coin: () => { K.tone(N(88), 0.07, 'square', 0, 0.06); K.tone(N(93), 0.18, 'square', 0.06, 0.06); },
    hit: () => { K.noise(0.07, 0, 0.35, 1500); K.tone(520, 0.1, 'triangle', 0.01, 0.12); },
    win: () => [72, 76, 79, 84, 79, 84, 88].forEach((n, i) => K.tone(N(n), 0.22, 'triangle', i * 0.11, 0.13)),
    up: () => [67, 72, 76, 79].forEach((n, i) => K.tone(N(n), 0.16, 'triangle', i * 0.08, 0.12)),
    pop: () => K.tone(880, 0.05, 'sine', 0, 0.1),
    cheer: () => { K.noise(0.9, 0, 0.08, 500); K.noise(0.6, 0.2, 0.06, 1200); },
  };
  K.sfx = (n) => { if (K.S && K.S.set.sfx && SFX[n]) { try { SFX[n](); } catch (e) {} } };
  K.melody = (notes, beat = 0.22, type = 'triangle', g = 0.1) => { if (!K.S.set.sfx) return 0; let t = 0; for (const [n, len] of notes) { if (n) K.tone(N(n), len * beat * 0.95, type, t, g); t += len * beat; } return t; };

  /* ---------- 読み上げ ---------- */
  let ctts = null, voices = [];
  function loadVoices() { try { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; } catch (e) { voices = []; } }
  function pickVoice(lang) { const p = lang.slice(0, 2); const c = voices.filter((v) => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(p)); return c.find((v) => v.lang.replace('_', '-') === lang && /enhanced|premium|siri|kyoko|samantha|google/i.test(v.name)) || c.find((v) => v.lang.replace('_', '-') === lang) || c[0] || null; }
  K.say = (text, o = {}) => {
    if (!K.S || !K.S.set.voice || K.fast) return Promise.resolve();
    text = K.strip(text); if (!text) return Promise.resolve();
    const lang = o.lang || 'ja-JP'; const eng = K.S.set.eng;
    if (!voices.length) loadVoices();
    const v = pickVoice(lang);
    const useBrowser = eng === 'dev' || (eng === 'auto' && v) || (!ctts && v);
    K.lastSay = text;
    if (useBrowser && window.speechSynthesis) {
      return new Promise((res) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang; if (v) u.voice = v; u.rate = o.rate || (lang.startsWith('ja') ? 0.95 : 0.85); u.pitch = o.pitch || 1.05; u.onend = u.onerror = () => res(); speechSynthesis.speak(u); setTimeout(res, 8000); } catch (e) { res(); } });
    }
    if (ctts) return ctts.speak(text, { language: lang.slice(0, 2), rate: o.rate || 0.95 }).catch(() => {});
    return Promise.resolve();
  };
  K.hush = () => { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} try { ctts && ctts.stop(); } catch (e) {} };

  /* ---------- 画面 ---------- */
  K.routes = {};
  K.screen = (html, cls = '') => { const app = K.$('#app'); app.className = cls; app.innerHTML = html; app.scrollTop = 0; const s = K.$('.scr', app); if (s) s.scrollTop = 0; return app; };
  K.nav = (name, arg) => { K.hush(); window.__T = null; clearTimers(); if (['home', 'room'].includes(name) || (K.cfg.stable || []).includes(name)) K.cur = [name, arg]; const f = K.routes[name]; if (f) f(arg); };
  const timers = new Set();
  K.later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, K.fast ? Math.min(ms, 5) : ms); timers.add(t); return t; };
  K.every = (fn, ms) => { const t = setInterval(fn, ms); timers.add(t); return t; };
  function clearTimers() { timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); timers.clear(); }
  K.bar = (title, back, right = '') => `<header class="bar">${back ? `<button class="ib bk" data-nav="${back}" aria-label="もどる">${K.ico('back')}</button>` : '<span class="ib ghost"></span>'}<h1 class="ttl">${title}</h1><div class="barr">${right}<span class="coin" id="coin">${K.cfg.coinIcon || K.ico('star')}<b>${K.fmt(K.S.coins)}</b></span></div></header>`;
  K.addCoins = (n) => { K.S.coins = Math.max(0, K.S.coins + n); const c = K.$('#coin b'); if (c) { c.textContent = K.fmt(K.S.coins); c.parentNode.classList.remove('bump'); void c.offsetWidth; c.parentNode.classList.add('bump'); } if (n > 0) K.sfx('coin'); K.save(); };
  K.modal = (html, btns = [{ label: 'とじる' }]) => new Promise((res) => {
    const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true"><div class="mbody">${html}</div><div class="mbtns">${btns.map((b, i) => `<button class="btn ${b.cls || (i === btns.length - 1 ? 'pri' : 'sub')}" data-i="${i}">${b.label}</button>`).join('')}</div></div>`;
    document.body.appendChild(m);
    m.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) { m.remove(); res(+b.dataset.i); } });
  });
  K.toast = (html, ms = 900, cls = '') => { const t = document.createElement('div'); t.className = 'toast ' + cls; t.innerHTML = html; document.body.appendChild(t); setTimeout(() => t.remove(), ms); };
  K.confetti = (n = 70, colors) => {
    if (K.fast || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c); const W = (c.width = innerWidth), H = (c.height = innerHeight), x = c.getContext('2d');
    const cs = colors || K.cfg.confetti || ['#ffd23f', '#ff6b6b', '#4ecdc4', '#fff', '#a78bfa'];
    const ps = Array.from({ length: n }, () => ({ x: Math.random() * W, y: -20 - Math.random() * H * 0.4, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, r: 4 + Math.random() * 6, c: K.pick(cs), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3 }));
    let f = 0; (function step() { x.clearRect(0, 0, W, H); ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); }); if (++f < 150) requestAnimationFrame(step); else c.remove(); })();
  };

  /* ---------- 学習の記録 ---------- */
  K.lad = (id) => K.S.lad[id] || (K.S.lad[id] = { cur: 0, stars: [] });
  K.stat = (id, ok) => { const s = K.S.stat[id] || (K.S.stat[id] = { r: 0, w: 0, last: '' }); ok ? s.r++ : s.w++; s.last = K.today(); K.S.days[K.today()] = (K.S.days[K.today()] || 0) + 1; };
  K.streakDays = () => { let n = 0; const d = new Date(); for (;;) { const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (K.S.days[k]) { n++; d.setDate(d.getDate() - 1); } else if (n === 0 && k === K.today()) { d.setDate(d.getDate() - 1); if (!K.S.days[d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')]) break; } else break; } return n; };
  K.totalStars = () => Object.values(K.S.lad).reduce((a, l) => a + (l.stars || []).reduce((x, y) => x + (y || 0), 0), 0);
  /* 間隔をあけた復習（箱0〜5） */
  const GAP = [0, 1, 2, 4, 8, 16];
  K.srs = (set) => K.S.srs[set] || (K.S.srs[set] = {});
  K.srsMark = (set, id, ok) => { const m = K.srs(set); const it = m[id] || (m[id] = { b: 0, d: 0 }); it.b = ok ? Math.min(5, it.b + 1) : Math.max(0, it.b - 2); it.d = K.dayNo() + GAP[it.b]; };
  K.srsPick = (set, ids, n) => { const m = K.srs(set), day = K.dayNo(); const due = ids.filter((i) => m[i] && m[i].d <= day).sort((a, b) => m[a].b - m[b].b); const fresh = ids.filter((i) => !m[i]); const rest = ids.filter((i) => m[i] && m[i].d > day); return [...K.shuffle(due), ...fresh, ...K.shuffle(rest)].slice(0, n); };
  K.srsKnown = (set, ids) => { const m = K.srs(set); return ids.filter((i) => m[i] && m[i].b >= 2).length; };

  /* ---------- クイズ進行 ---------- */
  K.quiz = function (o) {
    const n = o.n || 8; const praise = K.cfg.praise || ['せいかい！', 'いいね！', 'ばっちり！'];
    const root = K.screen(`<header class="bar"><button class="ib bk" id="qquit" aria-label="やめる">${K.ico('back')}</button><h1 class="ttl">${o.title || ''}</h1><div class="barr"><div class="dots" id="qdots">${'<i></i>'.repeat(Math.min(n, 20))}</div>${o.timer ? `<span class="tm" id="qtm">0:00</span>` : ''}<span class="coin" id="coin">${K.cfg.coinIcon || K.ico('star')}<b>${K.fmt(K.S.coins)}</b></span></div></header>
      <div class="qhud" id="qhud"></div>
      <main class="qbody scr"><div class="qleft"><div class="qvis" id="qvis"></div><div class="qprompt"><button class="ib spk" id="qspk" aria-label="もういちど きく">${K.ico('spk')}</button><div class="qtext" id="qtext"></div></div></div><div class="qans" id="qans"></div></main>
      <div class="qfb" id="qfb" hidden></div>`, 'qz ' + (o.cls || ''));
    const vis = K.$('#qvis'), text = K.$('#qtext'), ans = K.$('#qans'), fb = K.$('#qfb'), dots = K.$$('#qdots i');
    let i = 0, first = 0, tries = 0, Q = null, locked = false, t0 = 0, combo = 0, maxCombo = 0; const res = []; const tStart = performance.now();
    const tmEl = K.$('#qtm'); const clock = () => Math.round((performance.now() - tStart) / 1000);
    if (tmEl) K.every(() => { const s = clock(); tmEl.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (o.par) tmEl.classList.toggle('over', s > o.par); }, 500);
    const cb = document.createElement('div'); cb.className = 'combo'; cb.hidden = true; root.appendChild(cb);
    const showCombo = () => { cb.hidden = combo < 2; if (combo >= 2) { cb.innerHTML = `<b>${combo}</b><span>${K.cfg.comboWord || 'れんぞく'}</span>`; cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); cb.dataset.heat = combo >= 8 ? 3 : combo >= 5 ? 2 : 1; } };
    if (o.hud) o.hud(K.$('#qhud'), root, o);
    K.$('#qquit').onclick = async () => { const r = await K.modal('<p class="big">やめますか？</p>', [{ label: 'つづける' }, { label: 'やめる', cls: 'sub' }]); if (r === 1) { const b = o.back || ['home']; K.nav(b[0], b[1]); } };
    K.$('#qspk').onclick = () => { if (Q) { K.say(Q.say || Q.prompt, { lang: Q.lang, force: true }); if (Q.onSpeak) Q.onSpeak(); } };
    const speak = () => { if (Q.say !== false && (o.speak !== false || Q.say)) K.say(Q.say || Q.prompt, { lang: Q.lang }); };
    async function next() {
      if (i >= n || (o.until && o.until())) { window.__T = null; clearTimers(); return o.onDone({ right: first, total: n, res, time: clock(), maxCombo }); }
      Q = await o.gen(i); tries = 0; locked = false;
      vis.innerHTML = Q.vis || ''; vis.hidden = !Q.vis; K.$('#qspk').hidden = Q.say === false; text.innerHTML = Q.prompt || ''; ans.innerHTML = ''; fb.hidden = true; root.classList.remove('fbon');
      ans.className = 'qans t-' + (Q.type || 'choice');
      build(); t0 = performance.now(); speak();
      if (dots[i]) dots[i].className = 'now';
      if (Q.onShow) Q.onShow(root);
      window.__T = { q: Q, answer: (ok = true) => auto(ok) };
    }
    function answerText() {
      if (Q.answerText) return Q.answerText;
      if (Q.type === 'num') return Q.num.fields.map((f) => (f.pre || '') + f.ans + (f.post || '')).join(' ');
      if (Q.type === 'order') return Array.isArray(Q.order.ans) ? Q.order.ans[0] : Q.order.ans;
      if (!Q.type || Q.type === 'choice') { const c = Q.choices.find((c) => c.ok); return c ? c.html : ''; }
      return '';
    }
    function showFb(ok, html, label, fn) {
      fb.hidden = false; root.classList.add('fbon'); fb.className = 'qfb ' + (ok ? 'ok' : 'ng');
      fb.innerHTML = `<div class="fbin"><div class="fbtxt">${html}</div><button class="btn pri go" id="qgo">${label}</button></div>`;
      K.$('#qgo').onclick = fn;
    }
    async function judge(ok, el) {
      if (locked) return; const ms = performance.now() - t0; const ft = tries === 0;
      if (ft) { K.stat(Q.skill || o.skill || 'misc', ok); if (Q.srs) K.srsMark(Q.srs[0], Q.srs[1], ok); res.push({ ok, ms, id: Q.id }); }
      if (ok) {
        locked = true; if (ft) { first++; combo++; maxCombo = Math.max(maxCombo, combo); if (combo % 5 === 0) { K.addCoins(K.cfg.comboCoin || 3); K.sfx('up'); } } else combo = 0; showCombo(); K.sfx('ok'); if (dots[i]) dots[i].className = ft ? 'ok' : 'half'; if (el) el.classList.add('right');
        if (o.onAnswer) await o.onAnswer(true, { first: ft, ms, Q, i, combo });
        K.save(); i++;
        if (Q.after) showFb(true, Q.after, 'つぎへ', next);
        else { if (!o.quick) K.toast(K.pick(praise), 700, 'ok'); K.later(next, o.quick ? 380 : 750); }
      } else {
        tries++; combo = 0; showCombo(); K.sfx('ng'); if (el) { el.classList.add('wrong'); el.disabled = true; }
        if (tries === 1 && o.onAnswer) await o.onAnswer(false, { first: true, ms, Q, i });
        if (tries < (Q.tries || 2)) { showFb(false, Q.hint || 'もういちど よく みてみよう', 'もういちど', () => { fb.hidden = true; root.classList.remove('fbon'); if (Q.type === 'num' || Q.type === 'order' || Q.type === 'custom') build(); }); if (Q.hintSay) K.say(Q.hintSay); }
        else { locked = true; if (dots[i]) dots[i].className = 'ng'; K.save(); i++; reveal(); showFb(false, `<b class="anslab">こたえ</b> <span class="ansval">${answerText()}</span>${Q.explain || Q.hint ? `<div class="expl">${Q.explain || Q.hint}</div>` : ''}`, 'つぎへ', next); }
      }
    }
    function reveal() { K.$$('.ch', ans).forEach((b, k) => { if (Q.choices && Q.choices[k] && Q.choices[k].ok) b.classList.add('right'); b.disabled = true; }); }
    let numState = null, ordState = null;
    function build() {
      ans.innerHTML = '';
      const type = Q.type || 'choice';
      if (type === 'choice') {
        const cols = Q.cols || (Q.choices.length === 3 ? 3 : 2);
        ans.style.setProperty('--cols', cols);
        ans.innerHTML = `<div class="chs ${Q.chCls || ''}">${Q.choices.map((c, k) => `<button class="ch" data-k="${k}">${c.html}</button>`).join('')}</div>`;
        K.$$('.ch', ans).forEach((b) => (b.onclick = () => { if (Q.choices[b.dataset.k].say) K.say(Q.choices[b.dataset.k].say, { lang: Q.lang }); judge(!!Q.choices[b.dataset.k].ok, b); }));
      } else if (type === 'num') {
        const F = Q.num.fields; numState = { act: 0, val: F.map(() => '') };
        const draw = () => { K.$$('.nf', ans).forEach((e, k) => { e.querySelector('b').textContent = numState.val[k] || ' '; e.classList.toggle('act', k === numState.act); }); };
        ans.innerHTML = `<div class="numrow ${Q.num.frac ? 'frac' : ''}">${F.map((f, k) => `${f.pre ? `<span class="nlab">${f.pre}</span>` : ''}<button class="nf" data-k="${k}"><b> </b></button>${f.post ? `<span class="nlab">${f.post}</span>` : ''}`).join(Q.num.frac ? '<span class="fbar"></span>' : '')}</div>
          <div class="pad">${[7, 8, 9, 4, 5, 6, 1, 2, 3].map((d) => `<button class="key" data-d="${d}">${d}</button>`).join('')}<button class="key" data-d="${Q.num.dec ? '.' : ''}" ${Q.num.dec ? '' : 'disabled'}>${Q.num.dec ? '.' : ''}</button><button class="key" data-d="0">0</button><button class="key del" data-d="del" aria-label="けす">${K.ico('del')}</button><button class="key okk" data-d="ok">OK</button></div>`;
        K.$$('.nf', ans).forEach((e) => (e.onclick = () => { numState.act = +e.dataset.k; draw(); }));
        K.$$('.key', ans).forEach((b) => (b.onclick = () => {
          const d = b.dataset.d; K.sfx('tap'); const a = numState.act;
          if (d === 'del') numState.val[a] = numState.val[a].slice(0, -1);
          else if (d === 'ok') { if (numState.val.some((v) => v === '')) { const e = numState.val.findIndex((v) => v === ''); numState.act = e; draw(); return; } const ok = F.every((f, k) => Math.abs(parseFloat(numState.val[k]) - Number(f.ans)) < 1e-9); return judge(ok); }
          else if (d === '.') { if (!numState.val[a].includes('.') && numState.val[a] !== '') numState.val[a] += '.'; }
          else if (d !== '') { if (numState.val[a].length < (Q.num.max || 9)) numState.val[a] = (numState.val[a] === '0' ? '' : numState.val[a]) + d; }
          draw();
        }));
        draw();
      } else if (type === 'order') {
        const T = Q.order.tiles; ordState = { used: [] };
        const need = Q.order.len || (Array.isArray(Q.order.ans) ? Q.order.ans[0] : Q.order.ans).length;
        const sep = Q.order.sep || '';
        const draw = () => {
          K.$('.oline', ans).innerHTML = ordState.used.map((k, p) => `<button class="tile on" data-p="${p}">${T[k]}</button>`).join('') + '<span class="oslot"></span>'.repeat(Math.max(0, (Q.order.slots || 0) - ordState.used.length));
          K.$$('.opool .tile', ans).forEach((b) => (b.disabled = ordState.used.includes(+b.dataset.k)));
          K.$$('.oline .tile', ans).forEach((b) => (b.onclick = () => { ordState.used.splice(+b.dataset.p, 1); K.sfx('tap'); draw(); }));
        };
        ans.innerHTML = `<div class="oline ${Q.order.cls || ''}"></div><div class="opool ${Q.order.cls || ''}">${T.map((t, k) => `<button class="tile" data-k="${k}">${t}</button>`).join('')}</div>`;
        K.$$('.opool .tile', ans).forEach((b) => (b.onclick = () => {
          ordState.used.push(+b.dataset.k); K.sfx('tap'); if (Q.order.onTap) Q.order.onTap(T[+b.dataset.k]); draw();
          const got = ordState.used.map((k) => K.strip(T[k])).join(sep); const A = Array.isArray(Q.order.ans) ? Q.order.ans : [Q.order.ans];
          const cnt = Q.order.count || (sep ? A[0].split(sep).length : null);
          if (cnt ? ordState.used.length >= cnt : got.length >= need) K.later(() => judge(A.includes(got)), 250);
        }));
        draw();
      } else if (type === 'custom') { Q.render(ans, (ok) => judge(ok), root); }
    }
    function auto(ok) {
      if (!fb.hidden) { const g = K.$('#qgo'); if (g) g.click(); return 'fb'; }
      if (locked) return 'locked';
      const type = Q.type || 'choice';
      if (type === 'choice') { const k = Q.choices.findIndex((c) => !!c.ok === ok); const b = K.$$('.ch', ans)[k]; if (b && !b.disabled) b.click(); else judge(ok); }
      else if (type === 'num') { if (ok) { Q.num.fields.forEach((f, k) => { numState.act = k; String(f.ans).split('').forEach((c) => { const b = K.$(`.key[data-d="${c}"]`, ans); if (b) b.click(); }); }); K.$('.key.okk', ans).click(); } else judge(false); }
      else if (type === 'order') { if (ok) { const A = Array.isArray(Q.order.ans) ? Q.order.ans[0] : Q.order.ans; const parts = Q.order.sep ? A.split(Q.order.sep) : null; const T = Q.order.tiles.map((t) => K.strip(t)); const used = new Set(); let rest = A; const seq = [];
            if (parts) parts.forEach((p) => { const k = T.findIndex((t, j) => t === p && !used.has(j)); used.add(k); seq.push(k); });
            else { let guard = 0; while (rest.length && guard++ < 50) { let k = -1, best = 0; T.forEach((t, j) => { if (!used.has(j) && rest.startsWith(t) && t.length > best) { k = j; best = t.length; } }); if (k < 0) break; used.add(k); seq.push(k); rest = rest.slice(T[k].length); } }
            seq.forEach((k) => { const b = K.$(`.opool .tile[data-k="${k}"]`, ans); if (b) b.click(); }); } else judge(false); }
      else if (type === 'custom') { if (ok && Q.auto) Q.auto(ans); else judge(ok); }
      return type;
    }
    next();
    return { judge };
  };

  K.lesson = (html, then, say) => {
    const root = K.screen(`${K.bar(K.cfg.lessonTitle || 'コーチの せつめい', K.cur ? K.cur.join(':') : 'home')}<main class="scr"><article class="lesson">${html}</article><div class="cta"><button class="btn pri go big" id="lgo">${K.cfg.lessonGo || 'わかった！ やってみる'}</button></div></main>`, 'les');
    K.$('#lgo').onclick = then; if (say) K.say(say);
    window.__T = null; return root;
  };

  K.result = (o) => {
    const st = o.stars == null ? '' : `<div class="stars">${[1, 2, 3].map((k) => `<span class="${k <= o.stars ? 'on' : ''}">${K.ico('star')}</span>`).join('')}</div>`;
    K.screen(`<main class="scr resw"><section class="res">${o.art || ''}<h2>${o.title}</h2>${st}${o.right != null ? `<p class="score"><b>${o.right}</b> / ${o.total}</p>` : ''}${o.msg ? `<p class="msg">${o.msg}</p>` : ''}${o.coins ? `<p class="got">${K.cfg.coinIcon || K.ico('star')} +${o.coins}</p>` : ''}<div class="rbtns">${o.btns.map((b, k) => `<button class="btn ${k === 0 ? 'pri go' : 'sub'} big" data-k="${k}">${b.label}</button>`).join('')}</div></section></main>`, 'resv ' + (o.cls || ''));
    K.$$('.rbtns .btn').forEach((b) => (b.onclick = () => { const x = o.btns[b.dataset.k]; x.fn ? x.fn() : K.nav(x.nav[0], x.nav[1]); }));
    if (o.stars >= 2 || o.win) { K.sfx('win'); K.confetti(); } else K.sfx('up');
    if (o.say) K.say(o.say);
  };

  /* ---------- レベル表（学習メニュー） ---------- */
  K.rooms = {}; K.roomList = [];
  K.defRoom = (r) => { K.rooms[r.id] = r; K.roomList.push(r); };
  K.unlocked = (id) => Math.min(K.lad(id).cur, K.rooms[id].levels.length - 1);
  K.routes.room = (id) => {
    const R = K.rooms[id], L = K.lad(id);
    K.screen(`${K.bar(R.title, 'home')}<main class="scr"><div class="rhead">${R.art || ''}<p>${R.desc || ''}</p></div><ol class="lvs">${R.levels.map((lv, k) => { const lock = k > L.cur; const s = L.stars[k] || 0; return `<li class="lv ${lock ? 'lock' : ''} ${k === L.cur ? 'now' : ''}"><button class="lvb" data-k="${k}" ${lock ? 'disabled' : ''}><span class="lvn">${k + 1}</span><span class="lvt"><b>${lv.name}</b>${lv.sub ? `<small>${lv.sub}</small>` : ''}${K.S.best[id + '.' + k] ? `<small class="bt">ベスト ${K.mmss(K.S.best[id + '.' + k])}</small>` : ''}</span><span class="lvs3">${lock ? K.ico('lock') : [1, 2, 3].map((x) => `<i class="${x <= s ? 'on' : ''}">${K.ico('star')}</i>`).join('')}</span></button>${lv.lesson && !lock ? `<button class="ib lvh" data-h="${k}" aria-label="せつめいを みる">${K.ico('help')}</button>` : ''}</li>`; }).join('')}</ol></main>`, 'room r-' + id);
    K.$$('.lvb').forEach((b) => (b.onclick = () => { K.sfx('tap'); K.playLevel(id, +b.dataset.k); }));
    K.$$('.lvh').forEach((b) => (b.onclick = () => K.lesson(R.levels[b.dataset.h].lesson, () => K.nav('room', id), R.levels[b.dataset.h].lessonSay)));
    if (R.say) K.say(R.say);
  };
  K.playLevel = (id, k) => {
    const R = K.rooms[id], lv = R.levels[k], L = K.lad(id), n = lv.n || R.n || K.cfg.n || 8;
    const par = lv.par || (R.parPer ? R.parPer * n : 0);
    const start = () => K.quiz({
      title: lv.name, n, skill: id, back: ['room', id], cls: R.cls, hud: R.hud, speak: R.speak, timer: !!par || R.timer, par, quick: R.quick, gen: (i) => lv.gen(i, k),
      onAnswer: R.onAnswer, onDone: (r) => {
        const inTime = !par || r.time <= par;
        const stars = r.right >= n ? (inTime ? 3 : 2) : r.right >= n - 1 ? 2 : r.right >= Math.ceil(n * 0.6) ? 1 : 0;
        const firstClear = !(L.stars[k] > 0) && stars > 0;
        L.stars[k] = Math.max(L.stars[k] || 0, stars);
        const bk = id + '.' + k; let newBest = false;
        if (r.right >= n && (!K.S.best[bk] || r.time < K.S.best[bk])) { newBest = !!K.S.best[bk]; K.S.best[bk] = r.time; }
        const need = K.cfg.unlockAt || 2; let opened = false;
        if (stars >= need && L.cur === k) { L.cur = k + 1; opened = k < R.levels.length - 1; }
        let coins = r.right * (K.cfg.coinPer || 5) + (stars === 3 ? (K.cfg.coinBonus || 10) : 0) + (firstClear ? (K.cfg.coinFirst || 10) : 0);
        K.S.xp += r.right + stars * 2;
        const dm = K.dailyTick(); if (dm) coins += dm;
        K.S.coins += coins; K.save();
        if (K.cfg.onLevelDone) K.cfg.onLevelDone(id, k, stars, r);
        const nb = K.checkBadges(); K.save();
        const more = k < R.levels.length - 1 && k < L.cur;
        const tm = par || R.timer ? `<p class="timeline">タイム <b>${K.mmss(r.time)}</b>${par ? `　めやす ${K.mmss(par)}` : ''}${newBest ? ' <em>じこベスト！</em>' : ''}</p>` : '';
        const msg = (stars < need ? (K.cfg.txtNeed || `あと すこし！ ${n - 1}もん せいかいで つぎへ すすめるよ`) : stars === 2 && par && r.right >= n ? 'ぜんもん せいかい！ つぎは めやすの じかんに ちょうせん' : '') + tm + (dm ? `<p class="dm">${K.cfg.dailyDone || 'きょうの もくひょう たっせい！'}</p>` : '') + nb.map((b) => `<p class="newbadge"><span>${b.icon || ''}</span> バッジ「${b.name}」を ゲット！</p>`).join('');
        K.result({ title: stars >= need ? (opened ? (K.cfg.txtOpen || 'つぎの レベルが ひらいた！') : stars === 3 ? (K.cfg.txtPerfect || 'かんぺき！') : (K.cfg.txtClear || 'クリア！')) : (K.cfg.txtRetry || 'もう いっかい ちょうせん！'), stars, right: r.right, total: n, coins, msg, say: stars >= need ? (K.cfg.sayClear || 'やったね！') : (K.cfg.sayRetry || 'おしい！もういっかい やってみよう'),
          btns: [more ? { label: 'つぎの レベル', fn: () => K.playLevel(id, k + 1) } : { label: 'もう いっかい', fn: () => K.playLevel(id, k) }, ...(more ? [{ label: 'もう いっかい', fn: () => K.playLevel(id, k) }] : []), { label: 'メニューへ', nav: ['room', id] }, { label: 'ホームへ', nav: ['home'] }] });
      },
    });
    if (lv.lesson && !(L.stars[k] > 0)) K.lesson(lv.lesson, start, lv.lessonSay); else start();
  };
  K.mmss = (s) => Math.floor(s / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0');
  /* 毎日の目標・段位・バッジ */
  K.daily = () => { const d = K.S.daily; if (d.d !== K.today()) { d.d = K.today(); d.n = 0; d.got = false; } return d; };
  K.dailyTick = () => { const d = K.daily(), g = K.cfg.dailyGoal || 3; d.n++; if (d.n >= g && !d.got) { d.got = true; return K.cfg.dailyCoin || 30; } return 0; };
  K.dailyHtml = () => { const d = K.daily(), g = K.cfg.dailyGoal || 3, st = K.streakDays(); return `<div class="daily ${d.got ? 'done' : ''}"><div class="dl"><small>${K.cfg.dailyLabel || 'きょうの もくひょう'}</small><div class="dpips">${K.range(1, g).map((x) => `<i class="${x <= d.n ? 'on' : ''}"></i>`).join('')}</div></div><div class="dstreak"><b>${st}</b><small>${K.cfg.streakLabel || 'にち れんぞく'}</small></div></div>`; };
  K.rank = () => { const R = K.cfg.ranks || [[0, '']]; let i = 0; while (i < R.length - 1 && K.S.xp >= R[i + 1][0]) i++; const nx = R[i + 1]; return { i, name: R[i][1], next: nx ? nx[1] : null, pct: nx ? Math.round(((K.S.xp - R[i][0]) / (nx[0] - R[i][0])) * 100) : 100, left: nx ? nx[0] - K.S.xp : 0 }; };
  K.rankHtml = () => { const r = K.rank(); return `<div class="rank"><small>${K.cfg.rankLabel || 'ランク'}</small><b>${r.name}</b><div class="rbar"><i style="width:${r.pct}%"></i></div>${r.next ? `<small>つぎは ${r.next}</small>` : ''}</div>`; };
  K.checkBadges = () => { const out = []; (K.cfg.badges || []).forEach((b) => { if (!K.S.badges[b.id]) { let ok = false; try { ok = b.test(K.S); } catch (e) {} if (ok) { K.S.badges[b.id] = K.today(); out.push(b); } } }); return out; };
  K.badgesHtml = () => `<div class="badges">${(K.cfg.badges || []).map((b) => `<div class="bdg ${K.S.badges[b.id] ? 'on' : ''}" title="${K.esc(b.how || '')}"><span>${b.icon || K.ico('star')}</span><small>${b.name}</small></div>`).join('')}</div>`;
  /* 開いているレベルから まぜて出題（試合・対戦用） */
  K.mixGen = (ids, back = 2) => { const live = (ids || K.roomList.map((r) => r.id)).filter((id) => K.rooms[id] && K.rooms[id].levels.length); const id = K.pick(live); const top = K.unlocked(id); const k = K.ri(Math.max(0, top - back), top); const q = K.rooms[id].levels[k].gen(0, k); q.skill = id; return q; };

  /* ---------- 保護者画面 ---------- */
  K.parent = () => {
    const S = K.S; const days = Object.keys(S.days).sort().slice(-14);
    const rows = K.roomList.map((r) => { const L = K.lad(r.id), st = S.stat[r.id] || { r: 0, w: 0, last: '—' }; const tot = st.r + st.w; return `<tr><th>${r.title}</th><td>${Math.min(L.cur + 1, r.levels.length)} / ${r.levels.length}</td><td>${tot ? Math.round((st.r / tot) * 100) + '%' : '—'}</td><td>${tot}</td><td>${st.last || '—'}</td></tr>`; }).join('');
    const extra = K.cfg.parentExtra ? K.cfg.parentExtra() : '';
    K.screen(`${K.bar('おうちの方へ', 'home')}<main class="scr parent"><section><h2>学習のようす</h2><p class="pnote">${K.cfg.ranks ? 'ランク：' + K.rank().name + ' ／ ' : ''}連続 ${K.streakDays()} 日 ／ 合計 ${Object.values(S.days).reduce((a, b) => a + b, 0)} 問</p><div class="tblw"><table><thead><tr><th>メニュー</th><td>レベル</td><td>正答率</td><td>問題数</td><td>最後の日</td></tr></thead><tbody>${rows}</tbody></table></div><div class="spark">${days.map((d) => `<span title="${d}"><i style="height:${Math.min(100, S.days[d] * 2)}%"></i><small>${d.slice(8)}</small></span>`).join('') || '<p class="pnote">まだ記録がありません</p>'}</div></section>
      ${extra}
      <section><h2>設定</h2><div class="setr"><label><input type="checkbox" id="set-sfx" ${S.set.sfx ? 'checked' : ''}> 効果音</label><label><input type="checkbox" id="set-voice" ${S.set.voice ? 'checked' : ''}> 読み上げ</label><label>声の種類 <select id="set-eng"><option value="auto" ${S.set.eng === 'auto' ? 'selected' : ''}>自動</option><option value="dev" ${S.set.eng === 'dev' ? 'selected' : ''}>端末の声</option><option value="claude" ${S.set.eng === 'claude' ? 'selected' : ''}>Claudeの声</option></select></label><button class="btn sub" id="set-test">声をためす</button></div>${K.cfg.settingsExtra ? K.cfg.settingsExtra() : ''}</section>
      <section><h2>記録の保存</h2><p class="pnote">記録はこの端末の中に保存されます${K.cloud === 'ok' ? '' : ''}。アプリを作り直しても、記録は消えません。${storeOk ? '' : '<b>この端末では保存が使えない状態です。</b>'}</p><p><claude-share></claude-share></p><div class="setr"><button class="btn sub danger" id="set-reset">記録をすべて消す</button></div></section>
      ${K.cfg.about ? `<section><h2>このアプリについて</h2>${K.cfg.about}</section>` : ''}</main>`, 'parentv');
    K.$('#set-sfx').onchange = (e) => { S.set.sfx = e.target.checked; K.save(); };
    K.$('#set-voice').onchange = (e) => { S.set.voice = e.target.checked; K.save(); };
    K.$('#set-eng').onchange = (e) => { S.set.eng = e.target.value; K.save(); };
    K.$('#set-test').onclick = () => K.say(K.cfg.voiceTest || 'こんにちは。きこえますか？');
    K.$('#set-reset').onclick = async () => { const r = await K.modal('<p class="big">記録をすべて消しますか？</p><p>元にはもどせません。</p>', [{ label: 'やめる' }, { label: '消す', cls: 'sub danger' }]); if (r === 1) { const set = S.set; K.S = deepFill({ set }, deepFill(JSON.parse(JSON.stringify(BASE)), K.cfg.defaults || {})); K.save(); K.nav('home'); } };
    if (K.cfg.parentBind) K.cfg.parentBind();
  };
  K.routes.parent = K.parent;
  /* 長押しで開くボタン */
  K.parentBtn = () => `<button class="pbtn" id="pbtn" aria-label="おうちの方へ（長押し）">おとなの かた<small>ながおし</small></button>`;
  K.bindParent = () => { const b = K.$('#pbtn'); if (!b) return; let t = 0; const up = () => { clearTimeout(t); b.classList.remove('hold'); }; b.onpointerdown = () => { b.classList.add('hold'); t = setTimeout(() => { up(); K.nav('parent'); }, 1100); }; b.onpointerup = b.onpointerleave = b.onpointercancel = up; b.oncontextmenu = (e) => e.preventDefault(); };

  /* ---------- 起動 ---------- */
  K.init = (cfg) => {
    K.cfg = cfg; cfg.store = 'kd.' + cfg.key + '.v1';
    K.fast = /[?&]fast/.test(location.search) || window.__FAST;
    const base = deepFill(JSON.parse(JSON.stringify(BASE)), cfg.defaults || {});
    K.S = deepFill(loadLocal(cfg.store) || {}, base);
    document.addEventListener('pointerdown', () => actx(), { passive: true });
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-nav]'); if (b) { K.sfx('tap'); const [n, a] = b.dataset.nav.split(':'); K.nav(n, a); } });
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault());
    loadVoices(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = loadVoices;
    const hot = window.claude && window.claude.hot;
    const start = (d) => { const c = d && d.cur; if (c && K.routes[c[0]] && c[0] !== 'home') K.nav(c[0], c[1]); else K.nav('home'); };
    if (hot && hot.snapshot) hot.snapshot(() => ({ cur: K.cur }));
    if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
    setupDb();
    if (window.claude && window.claude.use) window.claude.use('tts').then((t) => { ctts = t; }).catch(() => {});
  };
})();
