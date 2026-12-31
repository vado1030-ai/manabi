'use strict';
/* 作文コーチ：画面と ゲームの うごき。データは data.js。 */
const KEY = 'sakubun-coach-v1';
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RRE = new RegExp(Object.keys(RUBY).sort((a,b)=>b.length-a.length).join('|'), 'g');
function rb(s){
  let out = '';
  for (const p of String(s).split(/(\{[^|}]+\|[^}]+\})/)){
    const m = p.match(/^\{([^|}]+)\|([^}]+)\}$/);
    out += m ? `<ruby>${esc(m[1])}<rt>${esc(m[2])}</rt></ruby>` : esc(p).replace(RRE, k => `<ruby>${k}<rt>${RUBY[k]}</rt></ruby>`);
  }
  return out;
}
const sentHtml = (s, fill) => rb(s).replace(/□/g, fill != null ? `<span class="fill">${rb(fill)}</span>` : '<span class="blank"></span>');
const plain = s => String(s).replace(/\{([^|}]+)\|[^}]+\}/g,'$1').replace(/□/g,'なになに').replace(/（[^）]*）/g,'');
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const fmtDay = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today = () => fmtDay(new Date());
const dayAdd = (s,n) => { const d = new Date(s+'T12:00:00'); d.setDate(d.getDate()+n); return fmtDay(d); };
const DOM = Object.fromEntries(DOMAINS.map(d=>[d.id,d]));
const QID = Object.fromEntries(Q.map(q=>[q.id,q]));
const GOAL = 3, GAP = [0,1,3,7,14];

const IC = {
  star:'<svg class="ic" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4 6.1 20.7l1.3-6.6L2.5 9.5l6.6-.8z"/></svg>',
  x:'<svg class="ic" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>',
  speak:'<svg class="ic" viewBox="0 0 24 24"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/></svg>',
  bulb:'<svg class="ic" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2zM9 19h6v1.5a1.5 1.5 0 01-1.5 1.5h-3A1.5 1.5 0 019 20.5z"/></svg>',
  flame:'<svg class="ic" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2s5 4 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/></svg>',
  pen:'<svg class="ic" viewBox="0 0 24 24"><path fill="currentColor" d="M3 17.2V21h3.8L18 9.8 14.2 6zM20.7 7.1a1 1 0 000-1.4l-2.4-2.4a1 1 0 00-1.4 0l-1.8 1.8L18.9 9z"/></svg>',
  ball:'<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="currentColor"/><path fill="none" stroke="#d63a2f" stroke-width="1.6" stroke-dasharray="2 1.6" d="M6 4.5c3 3.5 3 11.500 0 15M18 4.5c-3 3.5-3 11.5 0 15"/></svg>',
  cup:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 3h10v2h3v3a4 4 0 01-4 4h-.4A5 5 0 0113 14.9V18h3v3H8v-3h3v-3.100A5 5 0 018.400 12H8a4 4 0 01-4-4V5h3zm-1 4v1a2 2 0 001 1.700V7zm12 0h-1v2.700A2 2 0 0018 8z"/></svg>',
  back:'<svg class="ic" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M14 5l-7 7 7 7"/></svg>'
};

/* ---------- きろく（この iPad ＋ クラウド） ---------- */
const fresh = () => ({v:1,name:'',num:1,xp:0,streak:0,lastDay:'',days:{},q:{},dom:{},badges:{},essays:[],draft:null,
  stat:{hits:0,ab:0,hr:0,db:0,rev:0},set:{sound:true},coin:0,gear:{own:{},eq:{}},pro:null,proDay:'',updatedAt:0});
function norm(o){ const f = fresh(); const grant = o && o.coin == null ? Math.floor((o.xp||0)/2) : null; o = Object.assign(f, o||{}); if (grant != null) o.coin = grant;
  o.gear = o.gear || {}; o.gear.own = o.gear.own || {}; o.gear.eq = o.gear.eq || {}; o.stat = Object.assign(fresh().stat, o.stat||{}); o.set = Object.assign({sound:true}, o.set||{}); return o; }
let S = fresh();
try { const raw = localStorage.getItem(KEY); if (raw) S = norm(JSON.parse(raw)); } catch(e){}
let screen = 'home', G = null, modal = null, lastResult = null, essayView = null;
const CAP = {db:null, uid:null, ref:null, ready:false, sample:null, tts:null, state:'local', pending:null};
let pushTimer = null, pushing = false, bootStamp = S.updatedAt;

function save(){
  S.updatedAt = Date.now();
  const days = Object.keys(S.days).sort(); while (days.length > 90) delete S.days[days.shift()];
  if (S.essays.length > 24) S.essays = S.essays.slice(-24);
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){}
  if (CAP.ready){ clearTimeout(pushTimer); pushTimer = setTimeout(push, 1500); }
}
async function push(){
  if (!CAP.ready || pushing) return;
  if (!S.name && !S.xp) return;               // まっさらな きろくで クラウドを 上書きしない
  pushing = true; const stamp = S.updatedAt;
  try { await CAP.ref.set({json: JSON.stringify(S), updatedAt: stamp}); setSync('cloud'); }
  catch(e){ setSync('local'); }
  pushing = false;
  if (S.updatedAt !== stamp){ clearTimeout(pushTimer); pushTimer = setTimeout(push, 1500); }
}
function setSync(st){ CAP.state = st; const el = $('.sync'); if (el) el.innerHTML = syncText(); }
const syncText = () => CAP.state === 'cloud' ? 'きろくは この iPadに <b>ほぞん</b> されて います'
  : CAP.state === 'loading' ? 'きろくを たしかめて います…' : 'きろくは この たんまつに ほぞん されて います';
const timeout = (p,ms) => Promise.race([p, new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
async function pull(){
  if (!CAP.ref) return;
  try {
    const snap = await timeout(CAP.ref.get(), 10000);
    if (snap.exists){
      const c = snap.data();
      if ((c.updatedAt||0) > (S.updatedAt||0)){
        const next = norm(JSON.parse(c.json));
        if (screen === 'home' && !modal){ S = next; bootStamp = S.updatedAt; try{localStorage.setItem(KEY, JSON.stringify(S));}catch(e){} render(); }
        else CAP.pending = {next, base: S.updatedAt};
      }
      CAP.ready = true; setSync('cloud');
      if ((c.updatedAt||0) < (S.updatedAt||0)) push();
    } else if (snap.metadata && snap.metadata.fromCache){ setSync('local'); }
    else { CAP.ready = true; setSync('cloud'); push(); }
  } catch(e){ setSync('local'); }
}
async function initCaps(){
  const use = window.claude && window.claude.use; if (!use) return;
  const get = n => { try { return Promise.resolve(window.claude.use(n)).catch(()=>null); } catch(e){ return Promise.resolve(null); } };
  get('sample').then(v => { CAP.sample = v; if (screen==='write') render(); });
  get('tts').then(v => { CAP.tts = v; if (screen==='play'||screen==='write') render(); });
  if (window.__kiroku && window.__kiroku.owns){ const f = () => setSync(window.__kiroku.state === 'on' ? 'cloud' : window.__kiroku.state === 'wait' ? 'loading' : 'local'); f(); [2000,8000,20000].forEach(t => setTimeout(f, t)); return; }   // クラウドへの保存は kiroku.js が受けもつ
  setSync('loading');
  const [db,user] = await Promise.all([get('db'), get('user')]);
  if (!db || !user) return setSync('local');
  try { CAP.uid = await user.id(); } catch(e){}
  if (!CAP.uid) return setSync('local');
  CAP.db = db; CAP.ref = db.doc('data/users/'+CAP.uid+'/save');
  await pull();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && screen==='home') pull(); });

/* ---------- 音 ---------- */
let AC = null;
function tone(f, t0, d, type, v, f2){
  if (!S.set.sound) return;
  try {
    AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0;
    o.type = type||'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t+d);
    g.gain.setValueAtTime(v||.14, t); g.gain.exponentialRampToValueAtTime(.001, t+d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t+d+.02);
  } catch(e){}
}
const sfx = {
  tap(){ tone(520,0,.06,'triangle',.08); },
  hit(){ tone(1500,0,.09,'square',.1,700); tone(880,.07,.22,'triangle',.12); },
  dbl(){ tone(1500,0,.09,'square',.1,700); tone(784,.07,.14,'triangle',.12); tone(1047,.2,.26,'triangle',.12); },
  hr(){ tone(1600,0,.1,'square',.1,600); [523,659,784,1047,1319].forEach((f,i)=>tone(f,.1+i*.1,.28,'triangle',.13)); },
  out(){ tone(220,0,.25,'sine',.14,130); },
  fin(){ [523,659,784,1047].forEach((f,i)=>tone(f,i*.13,.35,'triangle',.12)); }
};

/* ---------- ランク・しゅうけい ---------- */
function rankOf(xp){ let i = 0; while (i < RANKS.length-1 && xp >= RANKS[i+1][0]) i++; const lo = RANKS[i][0], hi = (RANKS[i+1]||[lo])[0];
  return {i, name:RANKS[i][1], next:(RANKS[i+1]||[])[1], pct: hi>lo ? Math.min(100,(xp-lo)/(hi-lo)*100) : 100, left: Math.max(0,hi-xp)}; }
const dm = id => S.dom[id] || (S.dom[id] = {lv:1,stars:0,plays:0,right:0,total:0,pt:0});
const dmRead = id => S.dom[id] || {lv:1,stars:0,plays:0,right:0,total:0,pt:0};
function pick(dom, n){
  const t = today(), lv = dmRead(dom).lv, P = shuffle(Q.filter(q => q.id[0]===dom && q.lv<=lv));
  const due = P.filter(q => S.q[q.id] && S.q[q.id][1]<=t && S.q[q.id][0]<3).sort((a,b)=>S.q[a.id][0]-S.q[b.id][0]).slice(0,3);
  const fr = P.filter(q => !S.q[q.id]).sort((a,b)=>(a.lv===lv?0:1)-(b.lv===lv?0:1));
  const rest = P.filter(q => S.q[q.id]).sort((a,b)=> S.q[a.id][1] < S.q[b.id][1] ? -1 : 1);
  const out = []; for (const q of [...due,...fr,...rest]) if (!out.includes(q) && out.length<n) out.push(q);
  if (out.length<n) for (const q of shuffle(Q.filter(q => q.id[0]===dom && q.lv===lv+1))) if (out.length<n) out.push(q);
  return out.sort((a,b)=> a.lv-b.lv || String(a.p||'').localeCompare(String(b.p||'')) || 0);
}
const revList = () => { const t = today(); return Q.filter(q => { const s = S.q[q.id]; return s && s[3]>0 && s[0]<2 && s[1]<=t; }); };
const todayCount = () => S.days[today()] || 0;
const streakNow = () => (S.lastDay===today() || S.lastDay===dayAdd(today(),-1)) ? S.streak : 0;

/* ---------- ホーム ---------- */
function fieldSVG(){
  const arc = r => { const k = r*.7071; return `M${500-k},${800-k} A${r} ${r} 0 0 1 ${500+k},${800-k}`; };
  return `<svg viewBox="0 0 1000 940" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <defs>
    <pattern id="mow" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="rotate(45 500 800)"><rect width="48" height="96" fill="#32905a"/></pattern>
    <radialGradient id="glow" cx="50%" cy="85%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <clipPath id="fan"><path d="M500,800 L47.500,347.500 A640 640 0 0 1 952.500,347.500 Z"/></clipPath>
  </defs>
  <g fill="none" stroke-linecap="round">
    <path d="${arc(770)}" stroke="#143524" stroke-width="34"/><path d="${arc(770)}" stroke="#f4b93a" stroke-opacity=".35" stroke-width="3" stroke-dasharray="1 15"/>
    <path d="${arc(728)}" stroke="#183d2a" stroke-width="34"/><path d="${arc(728)}" stroke="#f5f0e1" stroke-opacity=".3" stroke-width="3" stroke-dasharray="1 13"/>
    <path d="${arc(686)}" stroke="#1c4530" stroke-width="34"/><path d="${arc(686)}" stroke="#f4b93a" stroke-opacity=".3" stroke-width="3" stroke-dasharray="1 11"/>
  </g>
  <path d="M500,812 L35,347 A657 657 0 0 1 965,347 Z" fill="#0d2a44"/>
  <path d="M41,341 A650 650 0 0 1 959,341" fill="none" stroke="#f4b93a" stroke-width="5"/>
  <path d="M500,800 L47.500,347.500 A640 640 0 0 1 952.500,347.500 Z" fill="#c97a41"/>
  <g clip-path="url(#fan)">
    <path d="M500,772 L67,339 A612 612 0 0 1 933,339 Z" fill="#237243"/>
    <path d="M500,772 L67,339 A612 612 0 0 1 933,339 Z" fill="url(#mow)" opacity=".55"/>
    <path d="M500,808 L210,518 A410 410 0 0 1 790,518 Z" fill="#c97a41"/>
    <path d="M500,808 L210,518 A410 410 0 0 1 790,518 Z" fill="none" stroke="#a55f2e" stroke-width="3" opacity=".5"/>
    <path d="M500,745 L645,600 L500,455 L355,600 Z" fill="#237243"/><path d="M500,745 L645,600 L500,455 L355,600 Z" fill="url(#mow)" opacity=".55"/>
    <rect width="1000" height="940" fill="url(#glow)"/>
  </g>
  <circle cx="500" cy="610" r="34" fill="#c97a41"/><rect x="488" y="606" width="24" height="6" rx="2" fill="#f5f0e1"/>
  <circle cx="500" cy="790" r="46" fill="#c97a41"/>
  <g stroke="#f5f0e1" stroke-width="5" stroke-linecap="round" opacity=".92"><path d="M500,792 L52,344"/><path d="M500,792 L948,344"/></g>
  <g fill="#f5f0e1"><path d="M488,780 h24 v12 l-12,12 l-12,-12 z"/>
    <rect x="667" y="587" width="26" height="26" transform="rotate(45 680 600)"/><rect x="487" y="407" width="26" height="26" transform="rotate(45 500 420)"/><rect x="307" y="587" width="26" height="26" transform="rotate(45 320 600)"/></g>
  <g stroke="#f5f0e1" stroke-width="3" fill="none" opacity=".7"><rect x="452" y="762" width="26" height="50" rx="2"/><rect x="522" y="762" width="26" height="50" rx="2"/></g>
  </svg>`;
}
function jersey(n){
  return `<svg class="jersey" viewBox="0 0 80 80" aria-hidden="true"><path d="M26 8 L12 14 L3 30 L15 38 L19 33 V72 H61 V33 L65 38 L77 30 L68 14 L54 8 Q40 20 26 8Z" fill="#f5f0e1" stroke="#0b2a1b" stroke-width="2"/>
  <path d="M26 8 Q40 22 54 8" fill="none" stroke="#d63a2f" stroke-width="3.5"/><g stroke="#d63a2f" stroke-width=".8" opacity=".45"><path d="M27 20V72M34 24V72M40 25V72M46 24V72M53 20V72"/></g>
  <text x="40" y="60" text-anchor="middle" font-family="'Dela Gothic One',sans-serif" font-size="${String(n).length>1?26:30}" fill="#0e2219">${esc(n)}</text></svg>`;
}
const starsHtml = n => `<span class="st">${[1,2,3].map(i=>`<span class="${i<=n?'on':''}">${IC.star}</span>`).join('')}</span>`;
function renderHome(){
  const r = rankOf(S.xp), tc = todayCount(), rv = revList().length;
  const least = DOMAINS.slice().sort((a,b)=>dmRead(a.id).plays-dmRead(b.id).plays)[0].id;
  const dailyDone = S.dailyDay === today();
  return `<div class="home">
  <aside class="side">
    <div class="logo"><small>こくご スタジアム</small><h1>作文コーチ</h1><div class="stitch"></div></div>
    <button class="player" data-a="profile" aria-label="なまえと せばんごうを かえる">${jersey(S.num==null?1:S.num)}<div><div class="rk">${esc(r.name)}<span class="edit">${IC.pen} かえる</span></div><div class="nm">${esc(S.name||'せんしゅ')}</div>
      <div class="xp"><i style="width:${r.pct}%"></i></div><div class="xpt">${r.next?`つぎの「${esc(r.next)}」まで あと ${r.left}`:'さいこうランク！'}</div></div></button>
    <div class="tiles">
      <div class="tile"><b>${S.coin}</b><span>ポイント</span></div>
      <div class="tile"><b>${streakNow()}</b><span>${IC.flame} れんぞく（日）</span></div>
      <div class="tile"><b>${Math.min(tc,GOAL)}<small style="font-size:16px">／${GOAL}</small></b><span>きょうの めあて</span><div class="pips">${[0,1,2].map(i=>`<i class="${i<tc?'on':''}"></i>`).join('')}</div></div>
    </div>
    <button class="btn btn-main" data-a="daily">${IC.ball}<span>きょうの しあい<small>${dailyDone?'きょうは クリア。もう 1しあい できるよ':'9つの 力を 1もんずつ・9回'}</small></span></button>
    <button class="btn btn-clay" data-a="themes">${IC.pen}<span>${rb('作文')}マウンド<small>${S.draft&&S.draft.text?'書きかけが あるよ':'じっさいに 書いて みよう'}</small></span><span class="n">${S.essays.length}</span></button>
    <button class="btn btn-line" data-a="rev" ${rv?'':'disabled'}><span>リベンジ${rb('打')}せき<small>${rv?'まちがえた もんだいに もう 一ど':'いまは たまって いないよ'}</small></span><span class="n">${rv}</span></button>
    <div class="mini"><button class="btn btn-line" data-a="locker">ロッカールーム</button><button class="btn btn-line" data-a="scout">ドラフトかいぎ</button><button class="btn btn-line" data-a="records">きろくしつ</button><button class="btn btn-line" data-a="parents">おうちの方へ</button></div>
    <div class="sync">${syncText()}</div>
  </aside>
  <main class="park"><div class="fieldcap">ポジションを えらんで れんしゅう</div><div class="fieldwrap">${fieldSVG()}
    ${DOMAINS.map(d=>{ const m = dmRead(d.id); return `<button class="node ${m.stars>=3?'gold':''} ${d.id===least&&!modal?'next':''}" style="left:${d.x}%;top:${d.y}%" data-a="dom" data-id="${d.id}" aria-label="${esc(d.pos)} ${esc(d.label)}">
      <span class="ball">${d.n}</span><span class="lb">${rb(d.label)}</span>${starsHtml(m.stars)}</button>`; }).join('')}
  </div></main></div>`;
}
function domSheet(id){
  const d = DOM[id], m = dmRead(id), acc = m.total ? Math.round(m.right/m.total*100) : null;
  return `<div class="veil" data-a="close"><div class="sheet" data-stop>
    <div class="eyebrow">${d.n}ばん ${esc(d.pos)}</div><h2>${rb(d.title)}</h2><p>${rb(d.desc)}</p>
    <div class="lv">${[1,2,3].map(l=>`<span class="${l<=m.lv?'on':''} ${l===m.lv?'now':''}">${['きほん','はってん','ちょうせん'][l-1]}</span>`).join('')}</div>
    <p style="font-size:15px">${m.plays?`これまで ${m.plays}回 れんしゅう${acc!=null?`・${rb('正かい')} ${acc}％`:''}`:'はじめての ポジションだね。'}　1しあい 8もん。</p>
    <div class="row"><button class="pbtn ghost" data-a="close">もどる</button><button class="pbtn" data-a="play" data-id="${id}">プレイボール！</button></div></div></div>`;
}
function onboard(edit){
  return `<div class="veil" ${edit?'data-a="close"':''}><div class="sheet" data-stop><div class="eyebrow">${edit?'せんしゅ メモ':'せんしゅ とうろく'}</div><h2>${edit?'なまえと せばんごうを かえる':`ようこそ、${rb('作文')}コーチへ！`}</h2>
    <p>${edit?'きろくは そのまま のこるよ。':`${rb('国語')}の ${rb('力')}を きたえて、ことばの スターせんしゅを めざそう。`}</p>
    <label class="fl" for="obName">なまえ（ニックネームでも いいよ）</label><input class="field-in" id="obName" maxlength="12" autocomplete="off" value="${esc(S.name)}">
    <label class="fl" for="obNum">せばんごう（0〜99）</label><input class="field-in" id="obNum" type="number" inputmode="numeric" min="0" max="99" value="${S.num==null?1:S.num}">
    <div class="row" style="margin-top:18px">${edit?'<button class="pbtn ghost" data-a="close">やめる</button>':''}<button class="pbtn" data-a="obOk">${edit?'これに する':'にゅうだんする'}</button></div></div></div>`;
}

/* ---------- しあい ---------- */
function startGame(mode, dom){
  let qs;
  if (mode==='dom') qs = pick(dom, 8);
  else if (mode==='daily') qs = DOMAINS.map(d => pick(d.id,1)[0]).filter(Boolean);
  else if (mode==='exam'){ qs = []; for (const d of DOMAINS){ const P = Q.filter(q=>q.id[0]===d.id);
      qs.push(shuffle(P.filter(q=>q.lv<=2))[0], shuffle(P.filter(q=>q.lv===3))[0]); } }
  else qs = shuffle(revList()).slice(0,8);
  if (!qs.length) return;
  G = {mode, dom, base:qs.length, qs:qs.map(q=>({q, retry:false})), i:0, runs:0, outs:0, bases:[0,0,0], combo:0, cells:[], right:0, kinds:{}, xp:0, coin:0, score:0, max:qs.reduce((a,q)=>a+q.lv,0), cur:null};
  setupQ(); screen = 'play'; modal = null; render();
}
function setupQ(){
  const it = G.qs[G.i], q = it.q;
  const cur = {q, retry:it.retry, done:false, ok:null, hint:false, hide:-1, pick:-1, call:''};
  if (q.t==='c') cur.order = shuffle(q.o.map((_,i)=>i));
  if (q.t==='o'){ let tr; do { tr = shuffle(q.chips.map((_,i)=>i)); } while (tr.every((v,i)=>v===i)); cur.tray = tr; cur.line = []; }
  G.cur = cur;
}
function checkOrder(q, a){
  const n = q.chips.length, r = q.rule, pos = []; a.forEach((v,i)=>pos[v]=i);
  if (r.exact) return a.every((v,i)=>v===i);
  if (r.last!=null && a[n-1]!==r.last) return false;
  if ((r.adj||[]).some(([x,y])=>pos[y]!==pos[x]+1)) return false;
  if ((r.bef||[]).some(([x,y])=>pos[x]>=pos[y])) return false;
  return true;
}
function advance(n){
  let r = 0; const nb = [0,0,0];
  for (let i=2;i>=0;i--) if (G.bases[i]){ if (i+n>=3) r++; else nb[i+n] = 1; }
  if (n>=4) r++; else nb[n-1] = 1;
  G.bases = nb; G.runs += r; return r;
}
function judge(ok){
  const c = G.cur, q = c.q, t = today(), st = S.q[q.id] || [0,t,0,0], wasWrong = st[3]>0 && st[0]<2;
  c.done = true; c.ok = ok;
  const d = dm(q.id[0]);
  if (!c.retry){ d.total++; S.stat.ab++; }
  if (ok){
    if (!c.retry){ d.right++; G.right++; }
    G.combo++; S.stat.hits++;
    let n = 1; if (!c.hint && !c.retry){ if (G.combo>=5) n = 4; else if (G.combo>=3) n = 2; }
    const scored = advance(n);
    c.call = n===4 ? 'ホームラン！' : n===2 ? 'ツーベース！' : 'ヒット！';
    G.kinds[n] = 1; if (n===4) S.stat.hr++; if (n===2) S.stat.db++;
    G.cells[G.i] = scored; c.scored = scored;
    G.xp += c.retry ? 5 : 10; G.score += q.lv;
    c.coin = Math.round(((c.retry?2:5) + (n===4?10:n===2?3:0) + scored*2) * coinMult()); G.coin += c.coin; S.coin += c.coin;
    if (c.hint || c.retry){ st[0] = Math.max(st[0],1); st[1] = dayAdd(t,1); } else { st[0] = Math.min(4,st[0]+1); st[1] = dayAdd(t,GAP[st[0]]); }
    st[2]++; if (wasWrong) S.stat.rev++;
    (n===4?sfx.hr:n===2?sfx.dbl:sfx.hit)(); flyBall(c.call);
  } else {
    G.combo = 0; G.outs++; G.cells[G.i] = 'x'; c.call = 'おしい！';
    st[0] = 0; st[1] = t; st[3]++;
    if (!c.retry && G.mode!=='exam') G.qs.push({q, retry:true});
    sfx.out();
  }
  S.q[q.id] = st; save(); render();
}
function flyBall(text){
  const b = document.createElement('div'); b.className = 'fly'; b.style.setProperty('--dx', (Math.random()*60-30)+'vw'); document.body.appendChild(b);
  const t = document.createElement('div'); t.className = 'banner'; t.textContent = text; document.body.appendChild(t);
  setTimeout(()=>{ b.remove(); t.remove(); }, 1150);
}
function answerText(q){
  if (q.t==='c') return q.o[0];
  if (q.t==='t') return q.segs[q.a];
  return q.chips.join(q.long ? '\n' : ' ');
}
function renderPlay(){
  const c = G.cur, q = c.q, d = DOM[q.id[0]];
  const title = G.mode==='dom' ? `${d.pos}：${d.label}` : G.mode==='daily' ? 'きょうの しあい' : G.mode==='exam' ? '入団テスト' : 'リベンジ打せき';
  const cells = G.qs.map((it,i)=>`<i class="${i===G.i?'cur':''} ${G.cells[i]==='x'?'out':''}">${G.cells[i]==null?'':G.cells[i]==='x'?'×':G.cells[i]}</i>`).join('');
  const bs = G.bases, base = (x,y,on)=>`<rect x="${x-7}" y="${y-7}" width="14" height="14" transform="rotate(45 ${x} ${y})" fill="${on?'#f4b93a':'#12301f'}" stroke="#f5f0e1" stroke-width="1.5"/>`;
  let body = '';
  if (q.t==='c'){
    const short = q.o.every(o=>plain(o).length<=6);
    body = `<div class="opts ${short?'short':''}">${c.order.map(i=>{
      let cls = ''; if (c.done){ cls = i===0 ? 'ok' : i===c.pick ? 'ng' : 'dim'; } else if (i===c.hide) cls = 'dim';
      return `<button class="opt ${cls}" data-a="opt" data-i="${i}" ${c.done||i===c.hide?'disabled':''}>${rb(q.o[i])}</button>`; }).join('')}</div>`;
  } else if (q.t==='t'){
    body = `<div class="segs">${q.segs.map((s,i)=>{ let cls = ''; if (c.done) cls = i===q.a ? 'ok' : i===c.pick ? 'ng' : 'dim';
      return `<button class="opt ${cls}" data-a="seg" data-i="${i}" ${c.done?'disabled':''}>${rb(s)}</button>`; }).join('')}</div>`;
  } else {
    const L = q.long ? 'long' : '';
    body = `<div class="line ${L}">${c.line.map(i=>`<button class="chip" data-a="unchip" data-i="${i}" ${c.done?'disabled':''}>${rb(q.chips[i])}</button>`).join('')}</div>
      <div class="tray ${L}">${c.tray.map(i=>`<button class="chip" data-a="chip" data-i="${i}">${rb(q.chips[i])}</button>`).join('')}</div>
      ${c.done?'':`<div class="row"><button class="pbtn green" data-a="swing" ${c.tray.length?'disabled':''}>これで しょうぶ！</button></div>`}`;
  }
  const filled = c.done && q.t==='c' && q.s && q.s.includes('□') ? q.o[0] : null;
  let fb = '';
  if (c.done){
    const last = G.i >= G.qs.length-1;
    const why = c.ok ? `<b>+${c.coin}ポイント${c.scored?`・${c.scored}てん 入った！`:''}</b>　${rb(q.ex)}`
      : `<b>${rb('正かい')}：</b>${rb(answerText(q)).replace(/\n/g,' → ')}<br>${rb(q.ex)}${c.retry||G.mode==='exam'?'':'<br>さいごに もう 一ど 出るよ。つぎは うてる！'}`;
    fb = `<div class="fb ${c.ok?'':'ng'}"><div class="in"><div class="call">${esc(c.call)}<small>${c.ok?(G.combo>=2?`${G.combo}れんぞく ${rb('正かい')}`:'ナイスバッティング'):'まちがいは のびる チャンス'}</small></div>
      <div class="why">${why}</div><button class="pbtn" data-a="next">${last?'しあい しゅうりょう':'つぎの たま'}</button></div></div>`;
  }
  return `<div class="screen"><header class="top"><button class="xbtn" data-a="quit" aria-label="やめる">${IC.x}</button>
    <div class="ttl"><small>${c.retry?'リベンジ':`だい ${Math.min(G.i+1,G.base)} きゅう`}</small>${rb(title)}</div>
    <div class="inn">${cells}</div><div class="runs"><b>${G.runs}</b><span>とくてん</span></div>
    <svg class="dia" viewBox="-5 -7 70 72" aria-hidden="true"><path d="M30 52 L52 30 L30 8 L8 30Z" fill="#1c6239" stroke="#f5f0e1" stroke-width="1.5"/>${base(52,30,bs[0])}${base(30,8,bs[1])}${base(8,30,bs[2])}<path d="M24 52h12v4l-6 4-6-4z" fill="#f5f0e1"/></svg></header>
    <div class="stage scroll"><div class="card">
      <div class="inst"><span>${rb(q.q)}</span>
        ${CAP.tts?`<button class="tool" data-a="speak" aria-label="よみあげる">${IC.speak}</button>`:''}
        ${c.done||G.mode==='exam'?'':`<button class="tool ${c.hint?'used':''}" data-a="hint" aria-label="ヒント">${IC.bulb}</button>`}</div>
      ${q.p?`<div class="passage">${rb(PASSAGES[q.p])}</div>`:''}
      ${q.s?`<div class="sent">${sentHtml(q.s, filled)}</div>`:''}
      ${c.hint&&!c.done?`<div class="coachsay" style="margin:0 0 14px;background:#fff3cf"><b>コーチの ヒント：</b>${rb(d.hint)}</div>`:''}
      ${body}</div></div>${fb}</div>`;
}
function finish(){
  if (G.mode==='exam') return finishExam();
  const acc = G.right/G.base, stars = acc>=.9 ? 3 : acc>=.7 ? 2 : 1, t = today();
  let xp = G.xp + G.runs*3 + 15 + (G.right===G.base ? 20 : 0);
  const before = rankOf(S.xp).i; S.xp += xp;
  if (S.lastDay !== t){ S.streak = S.lastDay===dayAdd(t,-1) ? S.streak+1 : 1; S.lastDay = t; }
  S.days[t] = (S.days[t]||0) + 1;
  let lvUp = false;
  if (G.mode==='dom'){ const m = dm(G.dom); m.plays++; m.stars = Math.max(m.stars, stars); m.pt += stars>=3 ? 2 : stars>=2 ? 1 : 0;
    if (m.pt>=2 && m.lv<3){ m.lv++; m.pt = 0; lvUp = true; } }
  if (G.mode==='daily') S.dailyDay = t;
  let coin = Math.round((10 + (G.right===G.base ? 20 : 0)) * coinMult()), goalBonus = 0;
  if (S.days[t] === GOAL){ goalBonus = 30 + Math.floor(Math.random()*6)*10; }
  S.coin += coin + goalBonus; coin += G.coin;
  const got = [];
  const give = id => { if (!S.badges[id]){ S.badges[id] = t; got.push(id); } };
  if (S.stat.hits>=1) give('first'); if (S.stat.hr>=1) give('hr'); if (G.right===G.base && G.base>=8) give('perfect');
  if (G.kinds[1]&&G.kinds[2]&&G.kinds[4]) give('cycle'); if (S.streak>=3) give('s3'); if (S.streak>=7) give('s7');
  if (DOMAINS.every(d=>dmRead(d.id).plays>0)) give('all9'); if (S.stat.hits>=100) give('h100'); if (S.stat.rev>=10) give('rev');
  if (G.mode==='daily') give('daily'); if (DOMAINS.every(d=>dmRead(d.id).stars>=3)) give('star9');
  const after = rankOf(S.xp);
  lastResult = {coin, goalBonus, mode:G.mode, dom:G.dom, base:G.base, right:G.right, runs:G.runs, outs:G.outs, stars, xp, got, lvUp, rankUp: after.i>before ? after.name : null, retry: G.qs.length-G.base};
  save(); sfx.fin(); screen = 'result'; render();
}
function renderResult(){
  const R = lastResult, r = rankOf(S.xp);
  const say = R.right===R.base ? 'ぜんぶ うった！ しゅうちゅうして 文を 読めて いたね。' : R.stars>=2 ? 'いい しあいだった。まちがえた ところを たしかめたのが、力に なるよ。'
    : 'さいごまで やりきったのが すばらしい。まちがえた もんだいは、つぎに 出て きた とき うてれば いいんだ。';
  return `<div class="screen scroll"><div class="page">
    <h2>しあい しゅうりょう</h2>
    <div class="stars">${[1,2,3].map(i=>`<span class="${i<=R.stars?'on':''}">${IC.star}</span>`).join('')}</div>
    <div class="sb"><div><b>${R.runs}</b><span>とくてん</span></div><div><b>${R.right}<small style="font-size:18px">／${R.base}</small></b><span>ヒット</span></div>
      <div><b>+${R.coin}</b><span>ポイント</span></div><div><b>+${R.xp}</b><span>けいけんち</span></div></div>
    <div class="coachsay"><b>コーチから：</b>${rb(say)}
      ${R.goalBonus?`<br><b>きょうの めあて たっせい！</b> ごほうびボールから ${R.goalBonus}ポイント 出て きた。`:''}
      ${R.lvUp?`<br><b>レベルアップ！</b> ${rb(DOM[R.dom].label)}に、つぎの だんかいの もんだいが 出るように なったよ。`:''}
      ${R.rankUp?`<br><b>ランクアップ！</b> 「${esc(R.rankUp)}」に なった。`:''}
      ${R.retry?`<br>まちがえた ${R.retry}もんは、あした「リベンジ${rb('打')}せき」に 入るよ。`:''}</div>
    ${R.got.length?`<h3>あたらしい バッジ</h3><div class="badges">${R.got.map(id=>badgeHtml(BADGES.find(b=>b.id===id),true)).join('')}</div>`:''}
    <h3>${esc(r.name)}</h3><div class="panel"><div class="xp"><i style="width:${r.pct}%"></i></div><div class="xpt">${r.next?`つぎの「${esc(r.next)}」まで あと ${r.left}`:'さいこうランク！'}　きょうの めあて ${Math.min(todayCount(),GOAL)}／${GOAL}</div></div>
    <div class="row" style="margin-top:22px"><button class="pbtn ghost" data-a="home">ホームへ</button>
      ${R.mode==='rev'&&!revList().length?'':`<button class="pbtn" data-a="again">もう 1しあい</button>`}</div></div></div>`;
}
const badgeHtml = (b,on) => `<div class="badge ${on?'on':''}">${IC.cup}<b>${rb(b.name)}</b><span>${rb(b.d)}</span></div>`;

/* ---------- きろくしつ ---------- */
function renderRecords(){
  const avg = S.stat.ab ? (S.stat.hits/Math.max(S.stat.ab,S.stat.hits)) : 0;
  return `<div class="screen scroll"><div class="page"><div class="row" style="align-items:center;margin-bottom:14px"><button class="xbtn" data-a="home" aria-label="もどる">${IC.back}</button><h2>きろくしつ</h2></div>
    <div class="sb"><div><b>${S.stat.hits}</b><span>ヒット</span></div><div><b>${S.stat.hr}</b><span>ホームラン</span></div><div><b>${S.streak}</b><span>れんぞく（日）</span></div><div><b>${S.essays.length}</b><span>${rb('作文')}</span></div></div>
    ${S.pro?`<h3>ドラフト</h3><div class="panel"><b style="font-size:22px">${rb(rankText(S.pro.rank))}</b>　${esc(S.pro.team)}・${esc(S.pro.date)}</div>`:''}
    <h3>バッジ</h3><div class="badges">${BADGES.map(b=>badgeHtml(b,!!S.badges[b.id])).join('')}</div>
    <h3>${rb('作文')}ノート</h3>${S.essays.length?S.essays.slice().reverse().map(e=>`<button class="essay-item" data-a="essayOpen" data-id="${esc(e.id)}"><b>${rb(e.title)}</b><span>${esc(e.date)}・${e.text.length}字</span></button>`).join(''):`<div class="panel">まだ ないよ。${rb('作文')}マウンドで 書いて みよう。</div>`}
  </div></div>${essayView?essaySheet(essayView):''}`;
}
function essaySheet(id){
  const e = S.essays.find(x=>x.id===id); if (!e) return '';
  return `<div class="veil" data-a="essayClose"><div class="sheet" data-stop style="width:min(720px,100%)"><div class="eyebrow">${esc(e.type)}・${esc(e.date)}</div><h2>${rb(e.title)}</h2>
    <div class="passage" style="font-size:20px">${esc(e.text)}</div>${e.fb?fbHtml(e.fb):''}
    <div class="row" style="margin-top:14px"><button class="pbtn ghost" data-a="essayClose">とじる</button><button class="pbtn green" data-a="essayEdit" data-id="${esc(e.id)}">書き直す</button></div></div></div>`;
}

/* ---------- おうちの方へ ---------- */
function renderParents(){
  const days = []; for (let i=13;i>=0;i--){ const d = dayAdd(today(),-i); days.push([d.slice(5).replace('-','/'), S.days[d]||0]); }
  const mx = Math.max(3, ...days.map(d=>d[1]));
  const seen = Object.keys(S.q).length, solid = Object.values(S.q).filter(s=>s[0]>=3).length;
  return `<div class="screen scroll"><div class="page"><div class="row" style="align-items:center;margin-bottom:14px"><button class="xbtn" data-a="home" aria-label="戻る">${IC.back}</button><h2>おうちの方へ</h2></div>
    <div class="sb"><div><b>${seen}<small style="font-size:16px">／${Q.length}</small></b><span>出題済みの問題</span></div><div><b>${solid}</b><span>定着した問題</span></div><div><b>${revList().length}</b><span>復習待ち</span></div><div><b>${S.xp}</b><span>経験値</span></div></div>
    <h3>直近14日の取り組み（試合数）</h3><div class="panel"><div class="days">${days.map(([l,n])=>`<div><i style="height:${n/mx*100}%;${n?'':'background:#1d3a2b'}"></i>${l}</div>`).join('')}</div></div>
    <h3>9つの力の状況</h3><div class="panel"><table class="t"><tr><th>ポジション</th><th>内容</th><th>段階</th><th>正答率</th><th></th></tr>
      ${DOMAINS.map(d=>{ const m = dmRead(d.id), a = m.total?Math.round(m.right/m.total*100):null; return `<tr><td>${d.n} ${d.pos}</td><td>${PARENT_LABEL[d.id]}</td><td>${['基本','発展','挑戦'][m.lv-1]}</td><td class="n">${a==null?'—':a+'%（'+m.total+'問）'}</td><td><div class="bar"><i style="width:${a||0}%"></i></div></td></tr>`; }).join('')}</table></div>
    <h3>このアプリの学習設計</h3><div class="panel prose"><ul>
      <li><b>中学受験の国語を支える9領域</b>を小2の語彙・漢字（配当漢字外はふりがな付き）で扱います。助詞、主語と述語（ねじれ文を含む）、表記と符号・原稿用紙のきまり、接続語、指示語、語順と修飾、語彙（対義語・慣用句・ことわざ・擬音語）、読解（説明文・物語文・意見文、心情の間接描写）、段落構成（はじめ・中・おわり／意見→理由→例→まとめ、事実と意見の区別）。</li>
      <li><b>想起練習と即時フィードバック</b>：1問ごとに正誤と理由を示します。正解の理由を読むことまでが1球です。</li>
      <li><b>間隔反復</b>：正解するたびに次の出題までの間隔が1日→3日→7日→14日と伸び、間違えた問題は当日の最後にもう一度、翌日以降は「リベンジ打席」に戻ってきます。</li>
      <li><b>交互練習</b>：「きょうの しあい」は9領域を1問ずつ混ぜて出題します。領域ごとの練習より定着しやすいとされる方法です。</li>
      <li><b>足場かけと習熟学習</b>：ヒントは使えますが、その問題は翌日に再出題されます。各領域は基本→発展→挑戦の3段階で、星2つ以上を重ねると次の段階が開きます。</li>
      <li><b>作文は型から</b>：メモ（はじめ・中・おわり）→本文→見直しチェックの順に書きます。文末の統一、一文の長さ、接続語、段落分けは自動で確認し、推敲の観点を自分で持てるようにしています。</li>
      <li><b>ポイントと道具</b>：正解・得点・1日の目標達成でポイントがたまり、ロッカールームで7種類×6段階の道具と交換できます。装備の段階が上がるほど獲得ポイントが増えます。最上位の「でんせつ」はドラフトで指名された後に解放されます。</li>
      <li><b>ドラフト会議</b>：9領域の段階・星・正答率から「スカウトの評価」を出し、55以上で入団テスト（18問・ヒントなし・難度で配点）を1日1回受けられます。結果に応じてドラフト1位〜6位または育成が決まり、何度でも更新できます。</li>
      <li><b>動機づけ</b>：1日の目安は3試合（15分前後）。連続日数とランクは量を、星は質を表します。誤答時の声かけは努力と方略に向けています。</li></ul>
      <p style="margin:10px 0 0">作文の「コーチに 見せる」は、書いた文章をClaudeに送り、良い点2つと助言1つを返します。評価は目安です。ぜひ読んで声をかけてあげてください。</p></div>
    <h3>設定</h3><div class="panel"><div class="row">
      <button class="pbtn ghost" data-a="sound">音：${S.set.sound?'あり':'なし'}</button><button class="pbtn ghost" data-a="rename">名前・背番号を変える</button><button class="pbtn ghost" data-a="askReset">記録をすべて消す</button></div>
      <p class="xpt" style="margin-top:12px">${CAP.state==='cloud'?'記録はこのiPadの中の2か所に自動で保存されます。ログインは不要です。':'記録はこの端末のブラウザに保存されています。'}</p></div>
  </div></div>`;
}
const PARENT_LABEL = {p:'助詞',s:'主語・述語',h:'表記・符号',c:'接続語',k:'指示語',o:'語順・修飾',v:'語彙',r:'読解',d:'段落構成'};

/* ---------- どうぐ・ロッカールーム ---------- */
const power = () => GEAR_CATS.reduce((a,[k])=>a+(S.gear.eq[k]||0),0);
const coinMult = () => 1 + power()*0.02;
// own は いちばん上の 段階。とばして 買った 下の 段階だけ gear.miss に のこす（なければ ぜんぶ もっている）
const missOf = k => (S.gear.miss && S.gear.miss[k]) || [];
const hasGear = (k,t) => t <= (S.gear.own[k]||0) && !missOf(k).includes(t);
const proOK = () => !!(S.pro && S.pro.rank>=1);
function gearSVG(k, t, ghost){
  const T = ghost ? {a:'#24392e',b:'#172a20',c:'#2f4a3c'} : TIERS[t], a = T.a, b = T.b, c = T.c, sw = `stroke="${b}" stroke-width="3" stroke-linejoin="round"`;
  const art = {
    bat:`<g transform="rotate(38 50 50)"><path d="M44 64 L40 16 Q50 2 60 16 L56 64Z" fill="${a}" ${sw}/><rect x="45.500" y="62" width="9" height="26" rx="3" fill="${b}"/><rect x="43" y="87" width="14" height="6" rx="3" fill="${b}"/><rect x="42" y="38" width="16" height="5" fill="${c}"/></g>`,
    glove:`<path d="M28 58 Q22 30 34 26 Q40 24 42 34 L44 22 Q50 14 56 22 L57 32 Q62 20 69 26 L68 40 Q76 34 80 42 Q82 62 68 76 Q52 90 36 78 Q28 70 28 58Z" fill="${a}" ${sw}/><path d="M40 52 Q52 44 64 54 Q60 70 48 70 Q40 64 40 52Z" fill="${b}" opacity=".3"/><path d="M43 36v10M56 34v10M67 42v8" stroke="${c}" stroke-width="2.500" stroke-dasharray="2 2"/>`,
    spike:`<path d="M12 62 Q12 50 24 48 L42 46 Q48 32 60 34 L62 46 Q78 50 86 60 Q90 68 84 70 L14 70 Q11 68 12 62Z" fill="${a}" ${sw}/><rect x="12" y="68" width="76" height="7" rx="3" fill="${b}"/><path d="M20 75l3 8 3-8zM38 75l3 8 3-8zM56 75l3 8 3-8zM74 75l3 8 3-8z" fill="${b}"/><path d="M46 63 L58 49 M55 65 L67 51" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`,
    guard:`<path d="M36 34 H64 L61 78 Q50 84 39 78Z" fill="${a}" ${sw}/><ellipse cx="50" cy="22" rx="16" ry="13" fill="${a}" ${sw}/><path d="M38 48H62M39 62H61" stroke="${b}" stroke-width="3"/><path d="M38 80 Q50 86 62 80 L66 92 H34Z" fill="${c}" ${sw}/><circle cx="50" cy="22" r="5" fill="${c}"/>`,
    bgl:`<path d="M34 88 V56 L25 43 Q23 36 30 36 L38 46 V20 Q42 13 46 20 V40 V14 Q50 7 54 14 V40 V18 Q58 11 62 18 V42 V28 Q66 21 70 28 V64 Q70 78 64 88Z" fill="${a}" ${sw}/><rect x="34" y="72" width="31" height="9" fill="${c}" ${sw}/><path d="M42 50h20M42 58h20" stroke="${b}" stroke-width="2" opacity=".4"/>`,
    sun:`<path d="M10 40 H90" stroke="${b}" stroke-width="5" stroke-linecap="round"/><path d="M14 40 H46 Q46 64 30 64 Q14 64 14 40Z" fill="${a}" ${sw}/><path d="M54 40 H86 Q86 64 70 64 Q54 64 54 40Z" fill="${a}" ${sw}/><path d="M20 46h10M60 46h10" stroke="${c}" stroke-width="3" stroke-linecap="round" opacity=".85"/>`,
    helmet:`<path d="M24 56 L4 62 Q4 69 13 69 L42 63Z" fill="${b}"/><path d="M20 62 Q16 24 50 22 Q82 22 84 58 L84 62Z" fill="${a}" ${sw}/><path d="M56 48 Q74 46 76 62 Q76 78 63 78 Q54 70 56 48Z" fill="${a}" ${sw}/><circle cx="66" cy="62" r="4.500" fill="${b}"/><path d="M48 23 Q53 40 50 61" stroke="${c}" stroke-width="5" fill="none"/>`
  }[k];
  const spark = !ghost && t>=5 ? `<g fill="${t===6?'#fff6c9':'#f4b93a'}"><path d="M86 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M12 80l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z"/>${t===6?'<path d="M14 16l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z"/>':''}</g>` : '';
  return `<svg class="gear" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#f4b93a"/><stop offset="1" stop-color="#b97a10"/></linearGradient></defs>${art}${spark}</svg>`;
}
function renderLocker(){
  const pw = power();
  return `<div class="screen scroll"><div class="page"><div class="row" style="align-items:center;margin-bottom:12px"><button class="xbtn" data-a="home" aria-label="もどる">${IC.back}</button><h2 style="flex:1">ロッカールーム</h2>
      <div class="coinbox"><b>${S.coin}</b><span>ポイント</span></div></div>
    <div class="lockerwall"><div class="plate">${jersey(S.num==null?1:S.num)}<div><b>${esc(S.name)}</b><span>そうびパワー ${pw}　ポイント +${pw*2}％</span></div></div>
      <div class="shelf">${GEAR_CATS.map(([k,nm])=>{ const e = S.gear.eq[k]||0; return `<div class="slot ${e?'':'empty'}" data-a="gearGo" data-k="${k}" style="cursor:pointer">${gearSVG(k, e||1, !e)}<span>${e?esc(TIERS[e].n):'まだ ない'}</span></div>`; }).join('')}</div></div>
    <p class="lead">しあいで ためた ポイントで、どうぐを 手に 入れよう。いい どうぐを そうび するほど、もらえる ポイントが ふえる。<br>きいろい ボタンの どうぐは、どれでも すぐに かえるよ。</p>
    ${GEAR_CATS.map(([k,nm])=>{ const own = S.gear.own[k]||0, eq = S.gear.eq[k]||0;
      return `<h3 id="gear-${k}">${esc(nm)}　<small>${own-missOf(k).length}／6</small></h3><div class="gcat">${[1,2,3,4,5,6].map(t=>{ const T = TIERS[t];
        if (hasGear(k,t)) return `<div class="gcard own ${t===eq?'eq':''}" ${t===eq?'':`data-a="equip" data-k="${k}" data-t="${t}" style="cursor:pointer"`}>${gearSVG(k,t)}<b>${esc(T.n)}</b>${t===eq?'<span class="tag">そうび中</span>':`<button class="gbtn" data-a="equip" data-k="${k}" data-t="${t}">そうび する</button>`}</div>`;
        if (t===6 && !proOK()) return `<div class="gcard lock" data-a="gearLock" style="cursor:pointer">${gearSVG(k,t,true)}<b>${esc(T.n)}</b><span class="tag dim">プロ入りで かえる</span></div>`;
        const can = S.coin>=T.p, show = can || t<=own+1;
        return `<div class="gcard ${show?'next':'lock'}" data-a="buyAsk" data-k="${k}" data-t="${t}" style="cursor:pointer">${gearSVG(k,t,!show)}<b>${show?esc(T.n):'？？？'}</b><button class="gbtn buy ${can?'':'short'}" data-a="buyAsk" data-k="${k}" data-t="${t}">${T.p}ポイント</button></div>`; }).join('')}</div>`; }).join('')}
  </div></div>`;
}
function buySheet(m){
  const T = TIERS[m.tier], nm = GEAR_CATS.find(c=>c[0]===m.k)[1];
  return `<div class="veil" data-a="close"><div class="sheet" data-stop style="text-align:center"><div class="eyebrow">${esc(nm)}</div><h2>${esc(T.n)}モデル</h2>
    <div class="bigGear">${gearSVG(m.k, m.tier)}</div><p>${T.p}ポイントで 手に 入れる？（のこり ${S.coin - T.p}ポイント）</p>
    <div class="row"><button class="pbtn ghost" data-a="close">やめる</button><button class="pbtn" data-a="buy">手に 入れる</button></div></div></div>`;
}

/* ---------- ドラフトかいぎ ---------- */
const GATE = 55;
function rating(id){ const m = dmRead(id); if (!m.total) return 0; return Math.round(m.lv*20 + m.stars*8 + (m.right/m.total)*16); }
const overall = () => Math.round(DOMAINS.reduce((a,d)=>a+rating(d.id),0)/DOMAINS.length);
const grade = v => v>=90 ? 'S' : v>=75 ? 'A' : v>=60 ? 'B' : v>=45 ? 'C' : v>=25 ? 'D' : 'E';
const rankText = r => r>=1 ? `ドラフト ${r}位` : 'いくせいドラフト';
function renderScout(){
  const ov = overall(), ok = ov>=GATE, done = S.proDay===today();
  return `<div class="screen scroll"><div class="page"><div class="row" style="align-items:center;margin-bottom:12px"><button class="xbtn" data-a="home" aria-label="もどる">${IC.back}</button><h2>ドラフトかいぎへの ${rb('道')}</h2></div>
    <div class="scoutTop"><div class="ovr"><small>スカウトの ひょうか</small><b>${grade(ov)}</b><span>${ov}／100</span></div>
      <div class="panel" style="flex:1">${S.pro?`<div class="eyebrow2">これまでの さいこう</div><div class="proBest">${rb(rankText(S.pro.rank))}<small>${esc(S.pro.team)}・${esc(S.pro.date)}</small></div>`
        :`<div class="eyebrow2">まだ ドラフトに かかって いない</div><div class="proBest" style="font-size:22px">${rb('力')}を つけて、${rb('入団')}テストに ちょうせん しよう</div>`}
        <p class="lead" style="margin:10px 0 0">9つの ポジションで れんしゅうを かさねると、スカウトの ひょうかが 上がる。ひょうかが ${GATE}を こえると、${rb('入団')}テストを うけられる。</p></div></div>
    <h3>ポジションべつ スカウトレポート</h3><div class="panel"><table class="t">${DOMAINS.map(d=>{ const v = rating(d.id), m = dmRead(d.id); return `<tr><td>${d.n} ${esc(d.pos)}</td><td>${rb(d.label)}</td><td>${['きほん','はってん','ちょうせん'][m.lv-1]}</td><td style="width:38%"><div class="bar"><i style="width:${v}%"></i></div></td><td class="n"><b class="gr">${grade(v)}</b></td></tr>`; }).join('')}</table></div>
    <h3>${rb('入団')}テスト</h3><div class="panel prose"><ul><li>ぜんぶで 18きゅう。9つの ポジションから 2もんずつ ${rb('出')}る。</li><li>ヒントは つかえない。むずかしい もんだいほど ${rb('点')}が ${rb('高')}い。</li>
      <li>けっかで ドラフトの じゅんいが きまる。1${rb('位')}から 6${rb('位')}、そして いくせいドラフト。</li><li>テストは 1${rb('日')}に 1${rb('回')}。なんどでも ちょうせんして、じゅんいを 上げられる。</li><li>しめい されると、でんせつモデルの どうぐが かえるように なる。</li></ul>
      <div class="row" style="margin-top:14px"><button class="pbtn" data-a="exam" ${ok&&!done?'':'disabled'}>${done?'きょうは うけたよ。つぎは あした':ok?`${rb('入団')}テストを うける`:`ひょうか ${GATE}で うけられる（あと ${GATE-ov}）`}</button></div></div>
  </div></div>`;
}
let lastExam = null;
function finishExam(){
  const t = today(), pct = G.score/G.max;
  const rank = pct>=.92 ? 1 : pct>=.84 ? 2 : pct>=.74 ? 3 : pct>=.64 ? 4 : pct>=.54 ? 5 : pct>=.44 ? 6 : 0;
  const coin = Math.round([60,600,400,300,200,150,100][rank] * coinMult()), ord = r => r>=1 ? r : 7;
  S.xp += G.xp + 40; S.coin += coin;
  if (S.lastDay !== t){ S.streak = S.lastDay===dayAdd(t,-1) ? S.streak+1 : 1; S.lastDay = t; }
  S.days[t] = (S.days[t]||0) + 1; S.proDay = t;
  const best = !S.pro || ord(rank) < ord(S.pro.rank);
  const top = DOMAINS.slice().sort((a,b)=>rating(b.id)-rating(a.id))[0];
  const team = TEAMS[Math.floor(Math.random()*TEAMS.length)];
  const tries = ((S.pro && S.pro.tries)||0) + 1;
  if (best) S.pro = {rank, pct:Math.round(pct*100), date:t, team};
  S.pro.tries = tries;
  if (rank>=1 && !S.badges.pro) S.badges.pro = t; if (rank===1 && !S.badges.d1) S.badges.d1 = t;
  lastExam = {rank, pct:Math.round(pct*100), right:G.right, total:G.base, coin:coin+G.coin, team, best, pos:top.pos, runs:G.runs};
  save(); screen = 'draftday'; render(); setTimeout(()=>sfx.hr(), 2600);
}
function renderDraftDay(){
  const E = lastExam; if (!E) return renderScout();
  const say = E.rank===1 ? 'さいこうの ひょうかだ。ことばの 力は、もう チームの はしらだね。' : E.rank>=1 ? 'しめい おめでとう！ まちがえた ところを きたえれば、じゅんいは まだ 上がる。'
    : 'いくせいから スターに なった せんしゅは たくさん いる。ここからが しょうぶだ。';
  return `<div class="screen scroll draftday"><div class="page" style="text-align:center">
    <div class="rv" style="animation-delay:.2s"><small class="dd-eye">プロやきゅう ドラフトかいぎ</small></div>
    <div class="rv dd-line" style="animation-delay:.9s">${E.rank>=1?`だい${E.rank}じゅん せんたく きぼう せんしゅ`:'いくせい せんしゅ せんたく'}</div>
    <div class="rv dd-team" style="animation-delay:1.700s">${esc(E.team)}</div>
    <div class="rv dd-name" style="animation-delay:2.600s">${jersey(S.num==null?1:S.num)}<div><b>${esc(S.name)}</b><span>${esc(E.pos)}・${rb('作文')}コーチ スタジアム</span></div></div>
    <div class="rv dd-rank" style="animation-delay:3.400s">${rb(rankText(E.rank))}</div>
    <div class="rv" style="animation-delay:4.100s"><div class="sb" style="margin-top:18px"><div><b>${E.pct}</b><span>テストの ${rb('点')}（100${rb('点')}まん${rb('点')}）</span></div><div><b>${E.right}<small style="font-size:18px">／${E.total}</small></b><span>ヒット</span></div><div><b>${E.runs}</b><span>とくてん</span></div><div><b>+${E.coin}</b><span>ポイント</span></div></div>
      <div class="coachsay" style="text-align:left"><b>コーチから：</b>${rb(say)}${E.best?'':`<br>これまでの さいこう（${rb(rankText(S.pro.rank))}）は そのまま のこるよ。`}${E.rank>=1?'<br>ロッカールームで、でんせつモデルが かえるように なった。':''}</div>
      <div class="row" style="margin-top:20px"><button class="pbtn ghost" data-a="home">ホームへ</button><button class="pbtn" data-a="locker">ロッカールームへ</button></div></div>
  </div></div>`;
}


/* ---------- 作文マウンド ---------- */
function renderThemes(){
  return `<div class="screen scroll"><div class="page"><div class="row" style="align-items:center;margin-bottom:6px"><button class="xbtn" data-a="home" aria-label="もどる">${IC.back}</button><h2>${rb('作文')}マウンド</h2></div>
    <p style="font-weight:700;color:var(--chalk-dim);margin:0 0 16px">おだいを えらぼう。メモ → 本ばん → ${rb('見直し')} の じゅんに すすむよ。</p>
    ${S.draft&&S.draft.text?`<button class="btn btn-clay" data-a="resume" style="margin-bottom:16px">${IC.pen}<span>書きかけの つづきを 書く<small>${rb(S.draft.title)}</small></span></button>`:''}
    <div class="themes">${THEMES.map(t=>`<button class="theme" data-a="theme" data-id="${t.id}"><small>${esc(t.type)}</small><b>${rb(t.title)}</b></button>`).join('')}</div></div></div>`;
}
function analyze(text, type){
  const t = text.trim(), n = t.replace(/\s/g,'').length;
  const sents = t.split(/[。！？!?\n]+/).map(s=>s.trim()).filter(Boolean);
  const pol = sents.filter(s=>/(です|ます|ました|でした|ません|ましょう|でしょう|ください)[かねよ]?[」』]?$/.test(s)).length;
  const judged = sents.filter(s=>!/[」』]$/.test(s)).length;
  const longest = Math.max(0,...sents.map(s=>s.length));
  const paras = t.split(/\n+/).filter(s=>s.trim()).length;
  const ck = [];
  ck.push([n>=80?'ok':'', `80字 いじょう 書く（いま ${n}字）`]);
  ck.push([/[。」！？]$/.test(t)?'ok':'', '文の おわりに「。」を つける']);
  ck.push([sents.length<2?'':(pol===0||pol>=judged?'ok':'warn'), pol>0&&pol<judged?'文の おわりが まざって いるよ（です・ます／だ）':'文の おわりを そろえる（です・ます）']);
  ck.push([!sents.length?'':longest<=55?'ok':'warn', longest>55?'長すぎる 文が あるよ。「。」で 切ろう':'一つの 文を 長く しすぎない']);
  ck.push([/だから|なぜなら|しかし|でも、|そして|それから|たとえば|まず|つぎに|さいごに|それで|けれど/.test(t)?'ok':'', 'つなぎことばを つかう']);
  ck.push([paras>=3?'ok':'', 'はじめ・中・おわりで {行|ぎょう}を かえる']);
  const sp = {'意見':[/なぜなら|から(です|だ)/,'理由を 書く（なぜなら 〜からです）'],'日記':[/「[^」]+」/,'話した ことばを「　」で 書く'],'ものがたり':[/「[^」]+」/,'話した ことばを「　」で 書く'],
    'せつめい':[/まず|つぎに|さいごに/,'じゅんばんの ことばを つかう（まず・つぎに）'],'手がみ':[/ありがとう/,'「ありがとう」の 気もちを 書く']}[type];
  if (sp) ck.push([sp[0].test(t)?'ok':'', sp[1]]);
  return {n, ck, okCount: ck.filter(c=>c[0]==='ok').length};
}
function fbHtml(f){
  const li = a => (Array.isArray(a)?a:[]).slice(0,3).map(x=>`<li>${rb(String(x))}</li>`).join('');
  return `<div class="fbbox"><h4>コーチが 見つけた よい ところ</h4><ul>${li(f.good)}</ul><h4>つぎの 一きゅう</h4><div>${rb(String(f.advice||''))}</div>${f.model?`<h4 style="margin-top:8px">たとえば こんな 文</h4><div style="font-family:var(--f-read)">${rb(String(f.model))}</div>`:''}</div>`;
}
function checksHtml(){
  const D = S.draft, A = analyze(D.text, D.type);
  return A.ck.map(([st,l])=>`<div class="ck ${st}"><i>${st==='ok'?'✓':st==='warn'?'!':''}</i><span>${rb(l)}</span></div>`).join('')
    + `<button class="ck ${D.read?'ok':''}" data-a="readDone" style="text-align:left"><i>${D.read?'✓':''}</i><span>${rb('声')}に ${rb('出')}して ${rb('読')}んで たしかめた（おすと チェック）</span></button>`;
}
function renderWrite(){
  const D = S.draft, K = KATA[D.type];
  const memo = (k,tag,ph) => `<label for="memo_${k}"><em>${tag}</em><span>${rb(ph)}</span></label><textarea id="memo_${k}" data-memo="${k}">${esc(D[k]||'')}</textarea>`;
  return `<div class="screen"><header class="top"><button class="xbtn" data-a="themes" aria-label="もどる">${IC.back}</button>
    <div class="ttl" style="flex:1"><small>${esc(D.type)}</small>${rb(D.title)}</div>
    <button class="pbtn green" style="flex:none;min-height:48px;font-size:17px" data-a="essaySave">ノートに ほぞん</button></header>
    <div class="write"><section class="col memo"><h3>さくせんボード</h3><div class="sub">書く 前に、みじかい メモを 作ろう。</div>
      ${memo('a','はじめ',K.a)}${memo('b','中',K.b)}${memo('c','おわり',K.c)}
      <div class="row" style="margin-top:12px"><button class="pbtn ghost" style="font-size:16px;min-height:48px" data-a="joinMemo">メモを 本ばんに うつす</button></div></section>
    <section class="col"><h3>本ばん</h3><div class="sub">書き出しに こまったら、ことばを おして つかおう。</div>
      <div class="starts">${K.st.map(s=>`<button data-a="ins" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <textarea id="essayText" placeholder="ここに 書こう">${esc(D.text||'')}</textarea>
      <div class="checks" id="checks">${checksHtml()}</div>
      <div class="row">${CAP.tts?`<button class="pbtn ghost" style="font-size:16px;min-height:50px" data-a="essaySpeak">${IC.speak} よみあげる</button>`:''}
        ${CAP.sample?`<button class="pbtn" style="font-size:17px;min-height:50px" data-a="coach" ${D.busy?'disabled':''}>${D.busy?'コーチが 読んで います…':'コーチに 見せる'}</button>`:''}</div>
      <div id="fbslot">${D.fb?fbHtml(D.fb):''}${D.err?`<div class="fbbox" style="border-color:var(--bad)">${esc(D.err)}</div>`:''}</div></section></div></div>`;
}
async function askCoach(){
  const D = S.draft; if (!CAP.sample || D.busy) return;
  if (D.text.replace(/\s/g,'').length < 30){ toast('もう 少し 書いてから 見せよう（30字 いじょう）'); return; }
  D.busy = true; D.err = ''; render();
  const prompt = `あなたは小学2年生の作文を読む、あたたかくて具体的な国語のコーチです（野球チームのコーチという設定）。次の作文に短い講評を書いてください。

条件：
- 読むのは8歳の子ども本人。ひらがな中心で、漢字は小学2年生までに習うものだけ。やさしい「です・ます」の文。
- good：実際に書かれている表現を引用しながら、よいところを2つ。それぞれ45字以内。
- advice：次に直すとよい点を1つだけ、やり方が分かるように60字以内で。内容の否定や人格の評価はしない。
- model：adviceを生かして、作文の中の一文を書き直した例を1文（50字以内）。全体は書き直さない。
- 作文の種類は「${D.type}」、題は「${plain(D.title)}」。構成（はじめ・中・おわり）、理由や具体例、文末の統一、一文の長さ、ようすや気持ちの言葉に注目する。
- 出力はJSONだけ：{"good":["",""],"advice":"","model":""}

作文：
"""
${D.text.slice(0,1200)}
"""`;
  try {
    const r = await CAP.sample(prompt);
    const m = String(r && r.text || '').match(/\{[\s\S]*\}/);
    const f = JSON.parse(m[0]);
    if (!f || !Array.isArray(f.good)) throw new Error('format');
    D.fb = {good:f.good.map(String), advice:String(f.advice||''), model:String(f.model||'')};
  } catch(e){
    if (e && e.code === 'not_granted') CAP.sample = null;
    D.err = e && e.code === 'rate_limited' ? 'いま コーチは いそがしいみたい。少し まってから もう 一ど ためしてね。' : 'コーチの こうひょうを うけとれなかったよ。下の チェックで 見直して みよう。';
  }
  D.busy = false; save(); if (screen==='write') render();
}
function saveEssay(){
  const D = S.draft, A = analyze(D.text, D.type);
  if (A.n < 40){ toast('40字 いじょう 書いたら ほぞん できるよ'); return; }
  const t = today(); let e = S.essays.find(x=>x.id===D.id), isNew = !e;
  if (!e){ e = {id:'e'+Date.now()}; S.essays.push(e); }
  Object.assign(e, {date:t, tid:D.tid, type:D.type, title:D.title, text:D.text.slice(0,1500), a:D.a||'', b:D.b||'', c:D.c||'', fb:D.fb||null});
  let xp = 0;
  if (isNew){ xp = 40 + A.okCount*5 + (D.read?10:0); S.xp += xp; S.coin += Math.round(40*coinMult());
    if (S.lastDay !== t){ S.streak = S.lastDay===dayAdd(t,-1) ? S.streak+1 : 1; S.lastDay = t; }
    S.days[t] = (S.days[t]||0) + 1; }
  if (!S.badges.e1) S.badges.e1 = t; if (S.essays.length>=5 && !S.badges.e5) S.badges.e5 = t;
  S.draft = null; save(); sfx.fin(); screen = 'records'; render();
  toast(isNew ? `ノートに ほぞん したよ　+${xp}` : 'ノートを 書きかえたよ');
}
function toast(msg){ const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(()=>t.remove(), 2400); }

/* ---------- えがく ---------- */
function render(){
  if (screen==='home' && CAP.pending){ if (CAP.pending.base === S.updatedAt){ S = CAP.pending.next; try{localStorage.setItem(KEY, JSON.stringify(S));}catch(e){} } CAP.pending = null; }
  let h = screen==='home' ? renderHome() : screen==='play' ? renderPlay() : screen==='result' ? renderResult() : screen==='records' ? renderRecords()
    : screen==='parents' ? renderParents() : screen==='themes' ? renderThemes() : screen==='locker' ? renderLocker() : screen==='scout' ? renderScout() : screen==='draftday' ? renderDraftDay() : renderWrite();
  if (screen==='home' && !S.name) modal = {t:'ob'};
  if (modal){
    if (modal.t==='dom') h += domSheet(modal.id);
    if (modal.t==='ob') h += onboard(modal.edit);
    if (modal.t==='buy') h += buySheet(modal);
    if (modal.t==='reset') h += `<div class="veil" data-a="close"><div class="sheet" data-stop><h2>記録をすべて消しますか？</h2><p>経験値、バッジ、作文ノートがすべて消え、元に戻せません。</p><div class="row"><button class="pbtn ghost" data-a="close">やめる</button><button class="pbtn" data-a="reset">すべて消す</button></div></div></div>`;
    if (modal.t==='quit') h += `<div class="veil" data-a="close"><div class="sheet" data-stop><h2>しあいを やめる？</h2><p>ここまでの ヒットは きろくに のこるよ。</p><div class="row"><button class="pbtn ghost" data-a="close">つづける</button><button class="pbtn" data-a="home">やめる</button></div></div></div>`;
  }
  const keep = screen==='write' && document.activeElement && document.activeElement.id;
  const sc = app.querySelector('.scroll,.col:last-child'); const top = sc ? sc.scrollTop : 0, wasPlay = app.dataset.s;
  app.innerHTML = h; app.dataset.s = screen + (G?G.i:'');
  if (wasPlay === app.dataset.s){ const s2 = app.querySelector('.scroll,.col:last-child'); if (s2) s2.scrollTop = top; }
  if (keep){ const el = document.getElementById(keep); if (el){ el.focus(); el.setSelectionRange && el.setSelectionRange(el.value.length, el.value.length); } }
}

const ACT = {
  dom(el){ sfx.tap(); modal = {t:'dom', id:el.dataset.id}; render(); },
  close(){ if (modal && modal.t==='ob' && !modal.edit) return; modal = null; render(); },
  profile(){ modal = {t:'ob', edit:true}; render(); },
  play(el){ startGame('dom', el.dataset.id); },
  daily(){ startGame('daily'); },
  rev(){ startGame('rev'); },
  again(){ const R = lastResult; startGame(R.mode, R.dom); },
  home(){ G = null; modal = null; essayView = null; lastExam = null; screen = 'home'; render(); },
  quit(){ modal = {t:'quit'}; render(); },
  records(){ screen = 'records'; render(); },
  locker(){ modal = null; screen = 'locker'; render(); }, scout(){ modal = null; screen = 'scout'; render(); },
  exam(){ if (S.proDay===today() || overall()<GATE) return; startGame('exam'); },
  buyAsk(el){ const k = el.dataset.k, t = +el.dataset.t, need = TIERS[t].p - S.coin;
    if (need>0){ toast(`あと ${need}ポイント。しあいで ためよう！`); return; } sfx.tap(); modal = {t:'buy', k, tier:t}; render(); },
  gearGo(el){ const h = document.getElementById('gear-'+el.dataset.k); if (h){ sfx.tap(); h.scrollIntoView({block:'start', behavior:'smooth'}); } },
  gearLock(){ sfx.tap(); toast('ドラフトで しめい されると かえるように なるよ'); },
  buy(){ if (!modal || modal.t!=='buy') return; const {k, tier} = modal, own = S.gear.own[k]||0;
    if (S.coin < TIERS[tier].p || hasGear(k,tier)){ modal = null; render(); toast('もう一ど えらんでね'); return; }
    let miss = missOf(k).filter(x=>x!==tier); for (let i=own+1; i<tier; i++) miss.push(i);
    S.coin -= TIERS[tier].p; S.gear.own[k] = Math.max(own, tier); S.gear.miss = Object.assign({}, S.gear.miss, {[k]:miss});
    const wear = tier > (S.gear.eq[k]||0); if (wear) S.gear.eq[k] = tier; const t = today();
    if (GEAR_CATS.every(([c])=>(S.gear.own[c]||0)>=1) && !S.badges.gear7) S.badges.gear7 = t; if (tier===6 && !S.badges.legend) S.badges.legend = t;
    modal = null; save(); sfx.hr(); render(); toast(wear ? 'ロッカーに 入れたよ！ さっそく そうび した' : 'ロッカーに 入れたよ！'); },
  equip(el){ const k = el.dataset.k, t = +el.dataset.t; if (!hasGear(k,t)) return; S.gear.eq[k] = t; sfx.tap(); save(); render(); }, parents(){ screen = 'parents'; render(); },
  themes(){ modal = null; screen = 'themes'; render(); },
  obOk(){ const n = ($('#obName').value||'').trim().slice(0,12); if (!n){ $('#obName').focus(); return; }
    const v = parseInt($('#obNum').value,10); S.name = n; S.num = Math.min(99, Math.max(0, isNaN(v)?1:v)); modal = null; save(); render(); },
  rename(){ screen = 'home'; modal = {t:'ob', edit:true}; render(); },
  sound(){ S.set.sound = !S.set.sound; save(); render(); },
  askReset(){ modal = {t:'reset'}; render(); },
  reset(){ S = fresh(); modal = null; screen = 'home'; try{localStorage.removeItem(KEY);}catch(e){}
    if (CAP.ready){ S.updatedAt = Date.now(); CAP.ref.set({json:JSON.stringify(S), updatedAt:S.updatedAt}).catch(()=>{}); } render(); },
  opt(el){ const c = G.cur; if (c.done) return; c.pick = +el.dataset.i; judge(c.pick===0); },
  seg(el){ const c = G.cur; if (c.done) return; c.pick = +el.dataset.i; judge(c.pick===c.q.a); },
  chip(el){ const c = G.cur, i = +el.dataset.i; sfx.tap(); c.tray = c.tray.filter(x=>x!==i); c.line.push(i); render(); },
  unchip(el){ const c = G.cur, i = +el.dataset.i; if (c.done) return; c.line = c.line.filter(x=>x!==i); c.tray.push(i); render(); },
  swing(){ const c = G.cur; if (c.tray.length) return; judge(checkOrder(c.q, c.line)); },
  hint(){ const c = G.cur; if (c.hint) return; c.hint = true; if (c.q.t==='c' && c.q.o.length>2){ c.hide = 1 + Math.floor(Math.random()*(c.q.o.length-1)); } render(); },
  next(){ if (G.i >= G.qs.length-1) return finish(); G.i++; setupQ(); render(); const s = app.querySelector('.scroll'); if (s) s.scrollTop = 0; },
  speak(){ const q = G.cur.q; say([plain(q.q), q.p?plain(PASSAGES[q.p]):'', q.s?plain(q.s):''].filter(Boolean).join('。 ')); },
  theme(el){ const t = THEMES.find(x=>x.id===el.dataset.id); S.draft = {id:null, tid:t.id, type:t.type, title:t.title, a:'', b:'', c:'', text:'', read:false, fb:null}; save(); screen = 'write'; render(); },
  resume(){ screen = 'write'; render(); },
  ins(el){ const ta = $('#essayText'), s = el.dataset.s.replace(/〜/g,''); const p = ta.selectionStart ?? ta.value.length;
    ta.value = ta.value.slice(0,p) + s + ta.value.slice(p); S.draft.text = ta.value; save(); ta.focus(); const q = p + s.length - (s==='「　」'?2:0); ta.setSelectionRange(q, q + (s==='「　」'?1:0)); $('#checks').innerHTML = checksHtml(); },
  joinMemo(){ const D = S.draft, parts = [D.a,D.b,D.c].map(x=>(x||'').trim()).filter(Boolean); if (!parts.length){ toast('さきに メモを 書こう'); return; }
    D.text = (D.text.trim() ? D.text.trim()+'\n' : '') + parts.map(p=>'　'+p).join('\n'); save(); render(); },
  readDone(){ S.draft.read = !S.draft.read; save(); $('#checks').innerHTML = checksHtml(); },
  essaySpeak(){ say(S.draft.text.slice(0,1800)); },
  coach(){ askCoach(); },
  essaySave(){ saveEssay(); },
  essayOpen(el){ essayView = el.dataset.id; render(); }, essayClose(){ essayView = null; render(); },
  essayEdit(el){ const e = S.essays.find(x=>x.id===el.dataset.id); if (!e) return; S.draft = {id:e.id, tid:e.tid, type:e.type, title:e.title, a:e.a, b:e.b, c:e.c, text:e.text, read:false, fb:e.fb}; essayView = null; save(); screen = 'write'; render(); }
};
function say(text){ if (!CAP.tts || !text) return; try { CAP.tts.speak(text, {language:'ja', rate:.9}).catch(e=>{ if (e && e.code==='not_granted'){ CAP.tts = null; render(); } }); } catch(e){} }
app.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  if (el.classList.contains('veil') && e.target.closest('[data-stop]')) return;
  const f = ACT[el.dataset.a]; if (f) f(el);
});
let draftTimer = null;
app.addEventListener('input', e => {
  if (!S.draft) return; const el = e.target;
  if (el.id === 'essayText'){ S.draft.text = el.value; $('#checks').innerHTML = checksHtml(); }
  else if (el.dataset.memo) S.draft[el.dataset.memo] = el.value; else return;
  clearTimeout(draftTimer); draftTimer = setTimeout(save, 600);
});

function start(d){
  if (d && d.S && (d.S.updatedAt||0) >= (S.updatedAt||0)) S = norm(d.S);
  render(); initCaps();
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({S}));
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
