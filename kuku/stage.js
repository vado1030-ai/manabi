// The show: loading, cameras, pitch / swing / ball flight, effects, the live big screen, and quality scaling.
import * as THREE from './lib/three.module.min.js';
import { pack, bytes, progress } from './assets.js';
import { Post } from './post.js';
import { buildWorld, Sparks, standY } from './world.js';
import { Player, decal, makeBat, makeBall } from './player.js';
import { B } from './rig.js';
import { sample, blend, dup, SWING, stanceAt, CONTACT, PITCH, RELEASE } from './moves.js';
import { Snd } from './audio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ez = u => u * u * (3 - 2 * u), R = Math.random, UP = V(0, 1, 0);
const HIT = V(.03, .98, -.30), BX = -1.02;
const FILES = { 'bat.json': 4121656, 'pit.json': 2882444, 'park.json': 613645, 'field.json': 92505, 'crowd.webp': 281510, 'crowd_a.webp': 135148, 'crowd_mask.webp': 42044, 'home_col.webp': 369974, 'home_nrm.webp': 365386, 'soil.webp': 218572, 'head_col.webp': 30348, 'head_nrm.webp': 69604 };

async function image(url, srgb, wrap, one) { const b = await bytes(url, FILES[url]); const im = new Image(), u = URL.createObjectURL(new Blob([b], { type: 'image/webp' })); im.src = u; await im.decode(); URL.revokeObjectURL(u); const t = new THREE.Texture(im); if (one) t.format = THREE.RedFormat; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; return t; }
export async function loadAssets(cb) {
  progress.total = Object.values(FILES).reduce((a, b) => a + b, 0); const tot = progress.total; progress.cb = () => cb(Math.min(1, progress.done / tot)); const own = f => f.then(v => { progress.total = tot; return v; });
  const [bat, pit, park, field, crowd, crowdA, crowdMask, homeCol, homeNrm, soil, col, nrm] = await Promise.all([pack('bat.json', FILES['bat.json']), pack('pit.json', FILES['pit.json']), pack('park.json', FILES['park.json']), pack('field.json', FILES['field.json']), image('crowd.webp', true), image('crowd_a.webp', false, false, true), image('crowd_mask.webp', false, false, true), image('home_col.webp', true), image('home_nrm.webp', false), image('soil.webp', false, true), image('head_col.webp', true, true), image('head_nrm.webp', false, true)].map(own));
  bat.meta.id = 'bat'; pit.meta.id = 'pit'; return { bat, pit, park, field, crowd, crowdA, crowdMask, homeCol, homeNrm, soil, skin: { col, nrm } };
}

export class Stage {
  constructor(canvas, calm, A, cap = 3) {
    this.A = A; this.calm = calm; this.t = 0; this.scale = 1; this.waits = []; this.cam = 'title'; this.shake = 0; this.boards = ''; this.cut = true; this.roll = 0;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__test, stencil: false }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = true;
    const s = this.s = new THREE.Scene(); this.c = new THREE.PerspectiveCamera(30, 1, .12, 2600); this.w = buildWorld(s, r, A); for (const L of this.w.lights) { L.shadow.radius = 64 * .077 / 24; L.layers.enable(1); L.target.layers.enable(1); } this.w.hemi.layers.enable(1);
    this.sp = new Sparks(s); this.post = new Post(r); this.post.calm = calm; this.post.expo = 1.78; this.cpos = V(3, 1.2, 4); this.look = V(0, 1.3, -10); this.fov = 40; this.cheerTo = .12;
    this.ball = makeBall(); s.add(this.ball);
    const sprite = (c, sc) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.w.glowT, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); m.scale.setScalar(sc); m.visible = false; s.add(m); return m; };
    this.halo = sprite(0x9cc8ff, .8); this.flash = sprite(0xffe6b8, 1);
    const ribbon = n => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(n * 2), 1)); g.setAttribute('e', new THREE.BufferAttribute(new Float32Array(n * 2).map((_, i) => i % 2 ? 1 : -1), 1)); const ix = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); return g; };
    this.TN = 56; this.trail = []; this.tg = ribbon(this.TN); this.tm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color('#9fd0ff') } }, vertexShader: 'attribute float a,e;varying float v,w;void main(){v=a;w=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v,w;uniform vec3 c;void main(){float k=1.-w*w;gl_FragColor=vec4(c*v*v*k*1.5,1.);}' });
    this.tr = new THREE.Mesh(this.tg, this.tm); this.tr.frustumCulled = false; s.add(this.tr);
    this.AN = 30; this.ag = ribbon(this.AN); this.am = this.tm.clone(); this.am.uniforms.c.value = new THREE.Color('#ffffff'); this.arc = new THREE.Mesh(this.ag, this.am); this.arc.frustumCulled = false; s.add(this.arc); this.arcP = [];
    this.fielders = []; this.buildFielders(); this.gear({ name: 'ヒーロー', num: 9, uni: UNI[0], bat: BATS[0] }); this.rival(1);
    this.pit = 'idle'; this.pt = 0; this.sw = -1; this.back = 1; this.bs = 'off'; this.liveRT = new THREE.WebGLRenderTarget(512, 346, { type: THREE.HalfFloatType, samples: 4 }); this.w.live.value = this.liveRT.texture; this.lc = new THREE.PerspectiveCamera(17, 512 / 346, .3, 60); this.lc.layers.set(1); this.nf = 0;
    const coarse = matchMedia('(pointer:coarse)').matches; this.quality(Math.min(cap, coarse || innerWidth * innerHeight < 5e5 ? 2 : 3)); this.probe(); addEventListener('resize', () => this.size());
  }
  // image-based light: what the park itself looks like from home plate
  probe() { const hide = [this.me.group, this.pi.group, this.ball]; hide.forEach(o => o.visible = false); const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(.2, 2600, rt); cc.position.set(-.6, 1.5, -2); const e = this.r.shadowMap.enabled; cc.update(this.r, this.s); const pm = new THREE.PMREMGenerator(this.r); this.s.environment = pm.fromCubemap(rt.texture).texture; pm.dispose(); rt.dispose(); hide.forEach(o => o.visible = true); this.r.setRenderTarget(null); }
  buildFielders() {
    const D = this.A.field, p = D['f.p'], f = new Float32Array(p.length); for (let i = 0; i < p.length; i++) f[i] = p[i] / 16000; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.setAttribute('normal', new THREE.BufferAttribute(D['f.n'], 3, true)); g.setAttribute('aR', new THREE.BufferAttribute(D['f.r'], 1)); g.setAttribute('aO', new THREE.BufferAttribute(D['f.a'], 1, true)); g.setIndex(new THREE.BufferAttribute(D['f.f'], 1));
    const c = h => new THREE.Color(h), U = this.fU = { uC: { value: ['#c9ced6', '#c9ced6', '#15305f', '#a8765a', '#111216', '#6b3311', '#d8d8d4', '#0d0a08', '#7a5236'].map(c) } }; const m = new THREE.MeshStandardMaterial({ roughness: .78, envMapIntensity: .9 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aR,aO;uniform vec3 uC[9];varying vec3 vC;varying float vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=uC[int(aR+.5)];vO=aO;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC;varying float vO;').replace('#include <color_fragment>', 'diffuseColor.rgb=vC;').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=vO;reflectedLight.indirectSpecular*=vO;reflectedLight.directDiffuse*=mix(.45,1.,vO);'); };
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.45, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const bt = new THREE.CanvasTexture(cv), bm = new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, opacity: .34 }), dm = new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, opacity: .72 });
    for (const [px, z, k] of [[15.5, -19, 1], [8.5, -33, 0], [-9, -32, 2], [-16.5, -20, 1], [-38, -66, 2], [0, -76, 0], [38, -66, 1]]) { const h = new THREE.Mesh(g, m); h.position.set(px, 0, z); h.rotation.y = Math.atan2(-px, -z) + (k - 1) * .12; h.scale.setScalar(.97 + k * .025); h.ph = k * 2.1; this.s.add(h); this.fielders.push(h);
      for (const L of this.w.lights) { const d = V().subVectors(L.position, L.target.position).setY(0).normalize(); const q = new THREE.Mesh(new THREE.PlaneGeometry(.75, 2.9), bm); q.rotation.set(-Math.PI / 2, 0, Math.atan2(d.x, d.z)); q.position.set(px - d.x * 1.35, .012, z - d.z * 1.35); this.s.add(q); } const q = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), dm); q.rotation.x = -Math.PI / 2; q.position.set(px, .014, z); this.s.add(q); }
  }
  gear({ name, num, uni: u, bat }) {
    if (this.me) { this.s.remove(this.me.group); this.me.dispose(); } this.me = new Player(this.A.bat, this.A.skin, { helmet: true, jersey: u.jersey, team: u.team, accent: u.accent, pants: u.pants, pin: u.pin, glove: u.glove || '#e9e7e0', glove2: u.glove2 || u.team, shoe: u.shoe || '#101115', hat: u.hat || u.team, mark: 'K', markInk: u.mark || '#ffffff', decal: decal(name, num, u.ink || u.team, u.edge || '#ffffff', u.logo || 'KUKU') });
    const g = this.me.group; g.position.set(BX, 0, 0); g.rotation.y = Math.PI / 2; this.s.add(g); this.w.team.value.set(u.cheer || u.team); if (this.bat) { this.bat.removeFromParent(); this.bat.geometry.dispose(); } this.bat = makeBat(bat); g.add(this.bat); g.traverse(o => o.layers.enable(1)); this.tcol = bat.trail; this.batO = bat; this.last = null;
  }
  rival(dan) {
    const c = RIVAL[dan] || RIVAL[1]; if (this.pi) { this.s.remove(this.pi.group); this.pi.dispose(); } this.pi = new Player(this.A.pit, this.A.skin, { jersey: c[1], team: c[0], accent: c[2], pants: c[1], pin: c[3], hat: c[0], mark: c[4][0], markInk: c[2], decal: decal(c[4], c[5], c[0] === '#0b0c10' ? c[2] : c[0], '#ffffff', c[4]) }); this.pi.group.position.set(0, .254, -17); this.s.add(this.pi.group);
    const f = this.fU.uC.value; f[0].set(c[1]); f[1].set(c[1]); f[2].set(c[0]);
  }
  size() {
    const e = this.r.domElement, w = e.clientWidth || innerWidth, h = e.clientHeight || innerHeight, q = this.q, d = Math.min(devicePixelRatio || 1, [1, 1.3, 1.75, 2][q], Math.sqrt([.9e6, 1.4e6, 2.2e6, 3.2e6][q] / (w * h))); this.r.setPixelRatio(1); this.r.setSize(Math.round(w * d), Math.round(h * d), false); this.post.samples = [0, 2, 4, 4][q]; this.post.size(w, h, d); this.asp = this.c.aspect = w / h; this.H = h * d; this.low = Math.max(cl((540 - h) / 130), .45 * cl((w / h - 1) / .4));
  }
  quality(q) {
    this.q = q; const W = this.w; W.lights.forEach((L, i) => { L.castShadow = q > 1 || (q === 1 && i === 0); const n = q > 2 ? 2048 : 1536; if (L.shadow.mapSize.x !== n) { L.shadow.mapSize.set(n, n); L.shadow.map && L.shadow.map.dispose(); L.shadow.map = null; } });
    W.turf.forEach(m => { m.visible = q > 1; m.geometry.instanceCount = Math.floor(m.geometry.userData.n * (q > 2 ? 1 : .72)); }); W.crowd.geometry.instanceCount = Math.floor(W.crowdN * [.5, .72, 1, 1][q]); W.motes.visible = q > 1; this.post.dof.on = q > 1; this.size();
  }
  wait(s) { return new Promise(r => this.waits.push([this.t + s, r])); }

  board(kind, a, b) {
    const k = [kind, a, b].join(); if (k === this.boards) return; this.boards = k; const { x, t } = this.w.board, W = 1280, H = 512, F = '"Dela Gothic One","Noto Sans JP",sans-serif', N = '"Barlow Condensed","Arial Narrow",sans-serif'; x.setTransform(1, 0, 0, 1, 0, 0); const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#07132c'); bg.addColorStop(1, '#030816'); x.fillStyle = bg; x.fillRect(0, 0, W, H); x.textBaseline = 'middle'; x.textAlign = 'center';
    const full = kind === 'hr', cx = W / 2, mw = full ? 1200 : 720; const put = (s, px, y, c, m = mw) => { x.font = `${px}px ${F}`; const k = Math.min(1, m / x.measureText(s).width); x.save(); x.translate(cx, y); x.scale(k, 1); x.fillStyle = c; x.fillText(s, 0, 0); x.restore(); };
    if (full) { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#b30d22'); g.addColorStop(.5, '#ff6a14'); g.addColorStop(1, '#b30d22'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffffff40'; x.lineWidth = 16; for (let i = -6; i < 16; i++) { x.beginPath(); x.moveTo(i * 120, H); x.lineTo(i * 120 + 300, 0); x.stroke(); } put('HOMERUN', 220, 170, '#fff'); put(a, 220, 390, '#ffe14a'); }
    else { x.fillStyle = '#0c1c3e'; x.fillRect(0, 0, 252, H); x.fillRect(W - 252, 0, 252, H); x.fillStyle = '#d8122b'; x.fillRect(0, 0, 252, 46); x.fillRect(W - 252, 0, 252, 46); x.fillStyle = '#fff'; x.font = `34px ${F}`; x.fillText('スタメン', 126, 25); x.fillText('スピード', W - 126, 25); x.font = `700 40px ${N}`; x.textAlign = 'left'; ['CF 8', 'SS 6', '2B 4', '3B 9', 'RF 25', '1B 3', 'LF 51', 'C 22', 'P 11'].forEach((q, i) => { const y = 78 + i * 49, me = i === 3; if (me) { x.fillStyle = '#d8122b'; x.fillRect(8, y - 24, 236, 47); } x.fillStyle = me ? '#ffe14a' : '#dfe8fa'; x.fillText(String(i + 1), 22, y); x.fillText(q.split(' ')[0], 74, y); x.textAlign = 'right'; x.fillText(me ? String(this.num ?? 9) : q.split(' ')[1], 228, y); x.textAlign = 'left'; }); x.textAlign = 'center'; x.fillStyle = '#ffe14a'; x.font = `900 150px ${N}`; x.fillText(String(this.km || 95), W - 126, 140); x.fillStyle = '#dfe8fa'; x.font = `700 44px ${N}`; x.fillText('km/h', W - 126, 226); ['B', 'S', 'O'].forEach((q, i) => { const y = 296 + i * 70; x.fillStyle = '#fff'; x.font = `900 58px ${N}`; x.fillText(q, W - 210, y); for (let j = 0; j < 3 - (i > 0); j++) { x.beginPath(); x.arc(W - 150 + j * 52, y, 19, 0, 7); x.fillStyle = j < [2, 1, 1][i] ? ['#3ade5a', '#ffd23e', '#ff3b4e'][i] : '#1b2c52'; x.fill(); } });
      if (kind === 'msg') { put(a, 190, b ? 170 : 256, '#fff'); if (b) put(b, 140, 375, '#ffe14a'); } else if (kind === 'dim') { put('KUKU', 200, 180, '#1d3468'); put('STADIUM', 120, 350, '#1d3468'); } else { put('九九', 250, 170, '#ffffff'); put('ホームラン', 150, 390, '#ff4a5c'); } }
    this.w.liveOn.value = kind === 'logo' || kind === 'live' || kind === 'dim' ? 1 : 0; t.needsUpdate = true;
  }
  view(k) { if (this.cam !== k) { this.cam = k; this.cut = true; this.camT = this.t; this.post.first = true; document.body.classList.toggle('fly', k !== 'pitch' && k !== 'title'); document.body.dataset.cam = k; } }

  // ---------- actions ----------
  windup() { this.pit = 'pitch'; this.pt = 0; this.bs = 'hand'; this.trail.length = 0; this.view('pitch'); this.sw = -1; }
  released() { return new Promise(r => { this.onRel = r; }); }
  throwBall(limit, gold) { this.bs = 'pitch'; this.pf = 0; this.lim = limit; this.gold = gold; this.from = this.ball.position.clone(); this.bend = (R() - .5) * .5; Snd.play('whoosh', { v: .5, r: 1.3, pan: .1 }); }
  bring(swing) { this.bs = 'in'; this.a0 = this.ball.position.clone(); this.at = 0; this.scale = 1; if (swing) { this.sw = 0; this.arcP.length = 0; Snd.play('whoosh', { v: .9, r: .95, at: .08 }); this.wait(.17).then(() => this.kick(-.98, -.50, 5)); } return this.wait(CONTACT); }
  miss() { this.bs = 'past'; this.vel = V(.1, -.4, 26); Snd.play('pop', { v: 1, wet: .35, at: .06 }); }
  kick(x, z, n) { for (let i = 0; i < n; i++) this.sp.puff(x + (R() - .5) * .12, .05, z + (R() - .5) * .16, (R() - .5) * .7, .25 + R() * .35, -.5 * R(), [.34, .215, .14], .05, .30 + R() * .22, .9 + R() * .5, .30); }
  hit(D, hot, quick) {
    const hr = D >= 100, out = D >= 140, ang = (R() - .5) * (hr ? .40 : .9), d = V(Math.sin(ang), 0, -Math.cos(ang)), yE = out ? 60 : hr ? standY(D - 98) + .8 : .05;
    this.fl = { D, d, yE, H: D < 50 ? 1.2 : hr ? D * .22 : D * .16, u: 0, T: (.95 + D / 140 * 1.5) * (quick ? .62 : 1), side: ang > 0 ? -1 : 1, hr, quick }; this.bs = 'fly'; this.trail.length = 0; const F = this.fl;
    const p = this.ball.position, c = new THREE.Color(this.tcol), k = [c.r * 1.5 + .3, c.g * 1.5 + .2, c.b * 1.5 + .1]; this.sp.burst(p, hr ? 120 : 46, hr ? 8 : 5, k, .011, .55, 7, 2.6, .075); this.sp.burst(p, 40, 3, [1.1, .95, .8], .007, .4, 5, 1.5, .10); for (let i = 0; i < 4; i++) this.sp.puff(p.x, p.y, p.z, (R() - .5) * 2, (R() - .5) * 2, (R() - .5) * 2, [.75, .72, .66], .03, .22, .45, .20);
    this.flash.position.copy(p); this.flash.material.color.copy(c).lerp(new THREE.Color('#fff'), .6); this.ft = hr ? .34 : .2; this.shake = this.calm ? 0 : hr ? .06 : .03; Snd.play('crack', { v: 1.1, r: hr ? .96 : 1.12 + R() * .1, wet: .7 });
    this.scale = .045; if (hr && !quick && !this.calm) { this.freeze = .46; this.view('impact'); } else { this.freeze = this.calm ? .03 : .07; } this.after = 'fly';
    return new Promise(r => { this.onLand = () => { r(); if (hr && !quick) this.wait(1.35).then(() => { if (this.fl === F && this.cam === 'fly') this.view('hero'); }); }; });
  }
  fireworks(n, big) {
    const P = [['#ff2b40', '#ffd34d'], ['#3fb4ff', '#ffffff'], ['#ffc32e', '#ff7a1a'], ['#5dff74', '#fff'], ['#ff4fcf', '#ffffff']];
    for (let i = 0; i < n; i++) { const at = i * .22 + R() * .1; this.wait(at).then(() => { const f = V(this.look.x, 27, Math.min(-60, this.look.z)), o = V(0, 0, 9), dx = V().subVectors(f, this.cam === 'fly' || this.cam === 'title' ? this.c.position : o).setY(0).normalize(), sd = V(-dx.z, 0, dx.x), p = V().copy(f).addScaledVector(sd, (R() - .5) * 62 * Math.min(1, this.asp + .28)).addScaledVector(dx, 26); p.y = 56 + R() * 17; const [a, b] = P[R() * P.length | 0].map(c => new THREE.Color(c)), q = c => [c.r * 1.7, c.g * 1.7, c.b * 1.7]; this.sp.burst(p, 220, big ? 31 : 24, q(a), .30, 2.0, 4.6, 1.5); this.sp.burst(p, 70, 11, q(b), .26, 1.6, 4, 1.4); for (let j = 0; j < 5; j++) this.sp.puff(p.x + (R() - .5) * 7, p.y + (R() - .5) * 6, p.z, (R() - .5) * 3, 1, 0, [a.r * .16 + .07, a.g * .16 + .07, a.b * .16 + .08], 2, 9 + R() * 4, 2.6, .34); Snd.play('boom', { v: .75, r: .85 + R() * .35, pan: R() - .5, wet: .5 }); if (!this.calm) this.w.flash.value = .5; }); }
  }
  dust(p) { for (let i = 0; i < 9; i++) this.sp.puff(p.x + (R() - .5) * .5, .12, p.z + (R() - .5) * .5, (R() - .5) * 2.4, .8 + R() * 1.4, (R() - .5) * 2.4, [.30, .20, .13], .15, .9 + R() * .9, 1.2, .5); }

  // ---------- frame ----------
  step(real) {
    const raw = Math.min(real, .05); if (this.freeze > 0) { this.freeze -= raw; if (this.freeze <= 0) { this.scale = 1; if (this.after) { this.cam = ''; this.view(this.after); this.after = null; } } }
    const dt = raw * this.scale; this.t += dt; const T = this.t, W = this.w; W.time.value = T; W.beat.value = T * 2.3; W.cheer.value += (this.cheerTo - W.cheer.value) * Math.min(1, raw * 3); W.flash.value *= Math.exp(-raw * 6);
    if (this.waits.length) { const d = this.waits.filter(w => w[0] <= T); if (d.length) { this.waits = this.waits.filter(w => w[0] > T); d.forEach(w => w[1]()); } }
    // pitcher
    const pi = this.pi; if (this.pit === 'pitch') { const p0 = this.pt; this.pt += dt; pi.pose(sample(PITCH, this.pt), this.pt, -1, true); if (p0 < RELEASE && this.pt >= RELEASE) { pi.group.updateMatrixWorld(true); pi.ballAt(this.ball.position); const f = this.onRel; this.onRel = null; f && f(); } if (this.pt > 3) { this.pit = 'back'; this.pt = 0; } }
    else { const k = this.pit === 'back' ? cl((this.pt += dt) / .8) : 1, A = dup(PITCH[0]); A.p[1] += Math.sin(T * 1.9) * .004; A.cr[1] += Math.sin(T * 1.9) * .012; A.hr[0] += Math.sin(T * .6) * .05; k < 1 ? pi.pose(blend(PITCH[PITCH.length - 1], A, ez(k)), 0, ez(k), true) : pi.pose(A, 0, -1, true); if (k >= 1) this.pit = 'idle'; }
    if (this.bs === 'hand') { pi.group.updateMatrixWorld(true); pi.ballAt(this.ball.position); }
    // batter
    const me = this.me; let P; if (this.sw >= 0) { this.sw += dt; P = sample(SWING, Math.min(this.sw, 1.3)); if (this.sw > 1.0) { P = dup(P); const s = Math.sin(T * 2.1); P.p[1] += s * .004; P.cr[1] += s * .010; } this.back = 0; me.pose(P, this.sw); this.last = P; } else { P = stanceAt(T); if (this.back < 1 && this.last) { this.back = Math.min(1, this.back + dt / .55); const k = ez(this.back); P = blend(this.last, P, k); me.pose(P, 0, k); } else me.pose(P, 0); }
    const bd = V(...P.b).normalize(); this.bat.position.set(...P.hL).addScaledVector(bd, -.085); this.bat.quaternion.setFromUnitVectors(UP, bd);
    // people darken the ground: a few spheres along each body
    { const S = W.sph.value; let n = 0; for (const a of [me, pi]) { const q = a.rig.p, g = a.group; g.updateMatrixWorld(true); for (const [i, r] of [[B.ftL, .10], [B.ftR, .10], [B.toeL, .085], [B.toeR, .085], [B.shL, .11], [B.shR, .11], [B.pelvis, .22], [B.chest, .24]]) { const v = V().copy(q[i]); g.localToWorld(v); S[n++].set(v.x, Math.max(.05, v.y - (a === pi ? .2 : 0)), v.z, r); } } }
    // bat path
    { if (this.sw > .17 && this.sw < .46) this.arcP.unshift([this.bat.localToWorld(V(0, .84, 0)), this.bat.localToWorld(V(0, .46, 0))]); else if (this.arcP.length && this.scale > .5) this.arcP.pop(); if (this.arcP.length > this.AN) this.arcP.length = this.AN; const p = this.ag.attributes.position, a = this.ag.attributes.a, n = this.arcP.length; for (let i = 0; i < this.AN; i++) { const s = this.arcP[Math.min(i, n - 1)] || [V(), V()]; p.setXYZ(i * 2, s[0].x, s[0].y, s[0].z); p.setXYZ(i * 2 + 1, s[1].x, s[1].y, s[1].z); const v = i < n ? (1 - i / n) * .50 : 0; a.setX(i * 2, v); a.setX(i * 2 + 1, v * .6); } p.needsUpdate = a.needsUpdate = true; this.arc.visible = n > 1; this.am.uniforms.c.value.set(this.tcol).multiplyScalar(.8); }
    for (const f of this.fielders) f.position.y = Math.max(0, Math.sin(T * 2.2 + f.ph)) * .015;
    // ball
    const b = this.ball, pos = b.position; let bsz = 1; b.visible = this.bs !== 'off'; this.halo.visible = false; b.scale.setScalar(1);
    if (this.bs === 'pitch') { this.pf = Math.min(1, this.pf + dt / this.lim); const f = this.pf; pos.lerpVectors(this.from, HIT, f * .93); pos.y += f * (1 - f); pos.x += this.bend * f * (1 - f) * 2; bsz = 2.4; b.rotation.x -= dt * 13; b.rotation.z = .5; this.halo.visible = true; const u = 1 + .10 * Math.sin(T * 22); this.halo.material.color.set(this.gold ? '#ffb627' : '#5c8fd6'); this.halo.scale.setScalar((this.gold ? 1.35 : .72) * u); if (this.gold && R() < .5) this.sp.add(pos.x, pos.y, pos.z, (R() - .5), (R() - .5), -1, 1.4, 1, .3, .03, .6, 1, 1); if (f >= 1 && this.onArrive) { const g = this.onArrive; this.onArrive = null; g(); } }
    else if (this.bs === 'in') { this.at += dt; const f = cl(this.at / CONTACT); pos.lerpVectors(this.a0, HIT, f * f * .3 + f * .7); b.rotation.x -= dt * 60; bsz = 2.4 - 1.1 * f; this.halo.visible = true; this.halo.scale.setScalar(.6); }
    else if (this.bs === 'past') { pos.addScaledVector(this.vel, dt); bsz = 1.4; if (pos.z > 7) this.bs = 'off'; }
    else if (this.bs === 'fly') {
      const F = this.fl; F.u = Math.min(1, F.u + dt / F.T); const u = F.u, e = 1 - Math.pow(1 - u, 1.35); pos.copy(HIT).addScaledVector(F.d, F.D * e); if (F.D < 50) { const n = u * 3.2; pos.y = .08 + Math.abs(Math.cos(n * 3.1416 / 2 * 1.3)) * .9 * (1 - u) * (1 - u); } else pos.y = HIT.y + (F.yE - HIT.y) * u + 4 * F.H * u * (1 - u);
      b.rotation.x += dt * 30; const far = this.c.position.distanceTo(pos); if (this.cam === 'impact') { bsz = 1.12; b.quaternion.setFromUnitVectors(V(0, 0, 1), F.d); } else { bsz = Math.max(1.4, far * .068); this.halo.visible = true; this.halo.material.color.set(this.gold ? '#ffb627' : this.tcol); this.halo.scale.setScalar(Math.max(.35, far * .034)); }
      if (F.hr && this.cam === 'fly') if (R() < .7) { const c = this.halo.material.color, q = far * .010; this.sp.add(pos.x, pos.y, pos.z, (R() - .5) * q * 3, (R() - .5) * q * 3, (R() - .5) * q * 3, c.r * .9 + .1, c.g * .75, c.b * .75, far * .0024 + .008, .55, 2, 1.5); }
      if (u >= 1) { this.bs = F.hr ? 'off' : 'rest'; if (!F.hr) this.dust(pos); else this.sp.burst(pos, 120, F.D >= 140 ? 16 : 11, [1.5, 1.15, .55], .22, .9, 4, 2); const g = this.onLand; this.onLand = null; g && g(); }
    } else if (this.bs === 'rest') bsz = Math.max(1.4, this.c.position.distanceTo(pos) * .068);
    b.scale.setScalar(bsz); if (this.cam === 'impact') b.scale.set(1.24, 1.24, .84); this.halo.position.copy(pos);
    { const go = ['pitch', 'in', 'fly'].includes(this.bs) && this.cam !== 'impact'; if (go) this.trail.unshift(pos.clone()); else if (this.trail.length) this.trail.length = Math.max(0, this.trail.length - 2); if (this.trail.length > this.TN) this.trail.length = this.TN; const p = this.tg.attributes.position, a = this.tg.attributes.a, n = this.trail.length, side = V(), dv = V(), vw = V(); for (let i = 0; i < this.TN; i++) { const k = this.trail[Math.min(i, n - 1)] || pos, k2 = this.trail[Math.min(i + 1, n - 1)] || pos; dv.subVectors(k, k2); if (dv.lengthSq() < 1e-8) dv.set(0, 0, 1); vw.subVectors(this.c.position, k); side.crossVectors(dv, vw).normalize(); const w = .037 * bsz * (1 - i / this.TN) * 1.0; p.setXYZ(i * 2, k.x + side.x * w, k.y + side.y * w, k.z + side.z * w); p.setXYZ(i * 2 + 1, k.x - side.x * w, k.y - side.y * w, k.z - side.z * w); const v = i < n ? 1 - i / n : 0; a.setX(i * 2, v); a.setX(i * 2 + 1, v); } p.needsUpdate = a.needsUpdate = true; this.tr.visible = n > 2; this.tm.uniforms.c.value.set(this.bs === 'pitch' ? (this.gold ? '#ff9d12' : '#4f86d8') : this.gold ? '#ffb627' : this.tcol); }
    if (this.ft > 0) { this.ft -= raw * (this.cam === 'impact' ? 1.6 : 1); this.flash.visible = true; const k = cl(this.ft / .34), im = this.cam === 'impact'; this.flash.scale.setScalar((im ? .62 : 4.2) * (1.3 - k)); this.flash.material.opacity = k * k * (im ? .42 : .9); } else this.flash.visible = false;
    this.sp.step(dt); this.camera(raw, T);
  }
  camera(dt, T) {
    const c = this.c, tall = cl((1 - this.asp) / .5), wide = (1 - tall) * cl(this.asp / 1.68, .8, 1.4), tp = V(), tl = V(), dof = this.post.dof; let fv = 30, k = 4; this.post.mb = 0; dof.max = .020; const age = T - (this.camT || 0);
    if (this.cam === 'title') { // three slow shots of the hitter, one after another
      const n = Math.floor(age / 8.5) % 3, u = (age % 8.5) / 8.5; if (n !== this.shot) { this.shot = n; this.cut = true; this.post.first = true; }
      if (n === 0) { const a = -.10 + .20 * u; tp.set(.55 + a * 1.4, 1.16, -4.0 + .25 * u); tl.set(-.98 - .62 * wide, 1.52 - tall * .40, -.05); fv = 27 + 15 * tall; dof.f = 4.15; dof.k = .060; }
      else if (n === 1) { const a = u * .22; tp.set(.35 + a * 2.4, .66 + .1 * u, 4.55 - .35 * u); tl.set(-.66 + .72 * wide, 1.66 - tall * .52, -1.2); fv = 33 + 7 * tall; dof.f = 4.7; dof.k = .036; }
      else { tp.set(.98 - .1 * u, 1.62, -2.05 + .14 * u); tl.set(-.96 - .34 * wide, 1.66 - tall * .15, -.08); fv = 23 + 14 * tall; dof.f = 2.75; dof.k = .050; } k = 1.6; }
    else if (this.cam === 'pitch') { tp.set(-.10 + .28 * (1 - tall), 1.72, 9.3 - 1.2 * (1 - tall)); tl.set(-.30 + .3 * (1 - tall), 1.72 - .25 * tall - 1.35 * this.low, -8); fv = 27.5 + 2.5 * tall + 2 * this.low; tp.x += Math.sin(T * .7) * .015; tp.y += Math.sin(T * .93) * .006; k = 3; if (this.bs === 'pitch') { const f = this.pf; tp.z -= f * .8; fv -= f * 1.6; } dof.f = 12; dof.k = .021; }
    else if (this.cam === 'impact') { const a = age * 14; tp.set(1.42 - a * .12, 1.10, -2.10); tl.set(-.44, 1.14, -.16); fv = 29 + 17 * tall; k = 5; dof.f = 2.85; dof.k = .040; }
    else if (this.cam === 'hero') { tp.set(.42 - age * .10, 1.50, -2.72 + age * .10); tl.set(-1.0 + .16 * (1 - tall), 1.50 - .05 * tall, 0); fv = 24 + 13 * tall; k = 3; dof.f = 3.0; dof.k = .056; }
    else if (this.cam === 'fly' && this.fl) {
      const F = this.fl, al = this.ball.position.clone().sub(HIT).setY(0).length(), y = this.ball.position.y, hr = F.hr, back = 11 + al * (hr ? .70 : .32);
      tp.copy(HIT).addScaledVector(F.d, al - back); tp.x += F.d.z * F.side * -(1.2 + al * .05); tp.y = 1.9 + Math.min(17, y * (hr ? .34 : .45)) + al * .025; tl.copy(this.ball.position); tl.y = y * .70 + Math.min(6, al * .05); fv = 38 + 11 * tall; if (this.bs === 'off' && hr) { const r = 18.6 / (Math.tan(fv * Math.PI / 360) * Math.min(this.asp, 1.5)); tp.set(F.d.x * 16, 11, -108 + r); tl.set(F.d.x * 3, 26 + 4 * tall, -112); } k = this.bs === 'fly' ? 7 : 1.8; dof.f = Math.max(6, this.bs === 'fly' ? tp.distanceTo(this.ball.position) : 90); dof.k = .05; dof.max = .006; this.post.mb = this.calm ? 0 : .55;
      if (this.cut) { this.cpos.copy(tp); this.look.copy(tl); this.fov = fv; }
    }
    if (this.cut && this.cam !== 'fly') { this.cpos.copy(tp); this.look.copy(tl); this.fov = fv; } this.cut = false;
    const m = 1 - Math.exp(-dt * k); this.cpos.lerp(tp, m); this.look.lerp(tl, 1 - Math.exp(-dt * k * 1.5)); this.fov += (fv - this.fov) * m; this.cpos.y = Math.max(.35, this.cpos.y); c.position.copy(this.cpos); if (this.shake > .001) { this.shake *= Math.exp(-dt * 7); c.position.x += (R() - .5) * this.shake; c.position.y += (R() - .5) * this.shake; } c.fov = this.fov; c.lookAt(this.look); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const q = this.ball.position.clone().project(c); this.post.ball.set(q.x * .5 + .5, q.y * .5 + .5, this.bs === 'fly' ? .02 : -1); this.w.motes.material.uniforms.k.value = this.H / (2 * Math.tan(c.fov * Math.PI / 360));
  }
  zone() { const c = this.c, e = this.r.domElement, W = e.clientWidth, H = e.clientHeight, p = V(-.39, 1.24, 0).project(c), q = V(.39, .36, 0).project(c); return { x: (p.x + q.x + 2) * W / 4, y: (2 - p.y - q.y) * H / 4, w: (q.x - p.x) * W / 2, h: (p.y - q.y) * H / 2 }; }
  live() { // the hitter, live on the big screen
    const l = this.lc, r = this.r, s = this.s; l.position.set(.95, 1.52, -4.6); l.lookAt(-.92, 1.44, 0); const au = r.shadowMap.autoUpdate, bg = s.background; r.shadowMap.autoUpdate = false; s.background = this.lbg || (this.lbg = new THREE.Color(.035, .05, .09)); r.setRenderTarget(this.liveRT); r.render(s, l); s.background = bg; r.shadowMap.autoUpdate = au; r.setRenderTarget(null);
  }
  // some graphics chips lack a piece of this pipeline: look at the first picture and step around what is missing
  verify() {
    const P = this.post, g = this.r.getContext(), px = new Uint8Array(4), lit = () => { this.r.setRenderTarget(null); let s = 0; for (let i = 0; i < 12; i++) { g.readPixels(g.drawingBufferWidth * (i % 4 + .5) / 4 | 0, g.drawingBufferHeight * ((i >> 2) + .5) / 3 | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); s += px[0] + px[1] + px[2]; } return s > 60; };
    const steps = [() => { P.cap = 0; }, () => { P.type = THREE.UnsignedByteType; }]; this.draw(); while (!lit() && steps.length) { steps.shift()(); this.size(); this.draw(); }
    if (P.dof.on && P.dof.k > 0) { this.draw(); if (!P.depthOk()) P.noDepth = true; } return [P.cap, P.type, P.noDepth, lit()];
  }
  // pick a quality this device can hold: time a few real frames, finished on the GPU
  tune() { const g = this.r.getContext(), px = new Uint8Array(4); for (let n = 0; n < 3 && this.q > 0; n++) { const d = []; for (let i = 0; i < 7; i++) { const t = performance.now(); this.step(.016); this.draw(); this.r.setRenderTarget(null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); d.push(performance.now() - t); } d.splice(0, 3); d.sort((a, b) => a - b); if (d[1] < 25) break; this.quality(this.q - (d[1] > 60 && this.q > 1 ? 2 : 1)); } }
  draw() { this.nf++; const see = this.w.liveOn.value > .5 && this.q > 1 && (this.cam === 'title' ? this.shot === 1 : this.cam === 'fly' || this.cam === 'pitch'); this.post.render(this.s, this.c, this.t); if (see && this.nf % 2 === 0) this.live(); }
}

// team colours of the nine rival pitchers, one per table: cap, uniform, accent, pinstripe, lettering, number
export const RIVAL = { 1: ['#1b4fa8', '#d9dde4', '#ffffff', 0, 'ONES', 11], 2: ['#0c7a52', '#e4e2d8', '#ffd23e', 1, 'TWOS', 22], 3: ['#d0690a', '#dcdfe4', '#ffffff', 0, 'TREES', 33], 4: ['#5d2790', '#d8d6de', '#ffffff', 1, 'FORCE', 44], 5: ['#c8a017', '#22252c', '#ffffff', 0, 'FIVES', 55], 6: ['#0f8ea0', '#e2e6e6', '#ffffff', 1, 'SIXERS', 66], 7: ['#101114', '#c9ccd2', '#d8d8d8', 0, 'LUCKY', 77], 8: ['#7c1230', '#ddd6cb', '#f0c040', 1, 'EIGHTS', 88], 9: ['#0b0c10', '#16181e', '#ff2b3f', 0, 'NINES', 99], 0: ['#15305f', '#d5dae2', '#ffffff', 1, 'ALLSTAR', 81] };
export const UNI = [
  { id: 'u0', n: 'ホワイト レッド', cost: 0, jersey: '#e6e4dc', pants: '#e6e4dc', team: '#a80c22', accent: '#f4f2ec', sw: ['#eceae4', '#c4122f'] },
  { id: 'u1', n: 'たてじま ブラック', cost: 200, jersey: '#e8e7e0', pants: '#e8e7e0', team: '#15161a', accent: '#f2c414', pin: 1, mark: '#f2c414', sw: ['#efeee8', '#15161a'] },
  { id: 'u2', n: 'スカイ ブルー', cost: 350, jersey: '#1558ad', pants: '#e6e8ea', team: '#0a2a62', accent: '#ffffff', ink: '#ffffff', edge: '#0a2f6e', sw: ['#1766c4', '#eef0f2'] },
  { id: 'u3', n: 'グリーン スター', cost: 500, jersey: '#0c5a3a', pants: '#e8e7df', team: '#073623', accent: '#ffd23e', ink: '#ffd23e', edge: '#06281b', cheer: '#0f7a4e', mark: '#ffd23e', sw: ['#0f6b46', '#ffd23e'] },
  { id: 'u4', n: 'ナイト ブラック', cost: 800, jersey: '#17191f', pants: '#17191f', team: '#a80c22', accent: '#ffffff', ink: '#ffffff', edge: '#c4122f', hat: '#0c0d10', glove: '#17191f', sw: ['#17191f', '#c4122f'] },
  { id: 'u5', n: 'ゴールド キング', cost: 1500, jersey: '#c79414', pants: '#ebe9e1', team: '#1a1a1e', accent: '#fff4c8', ink: '#1a1a1e', edge: '#fff4c8', cheer: '#c99a14', mark: '#ffd23e', sw: ['#d6a520', '#1a1a1e'] }];
export const BATS = [
  { id: 'b0', n: '木の バット', cost: 0, c1: '#c08a50', c2: '#c08a50', c3: '#1c0e05', trail: '#a8c6f2' },
  { id: 'b1', n: 'くろ バット', cost: 150, c1: '#17120e', c2: '#a86c34', c3: '#e8e2d0', trail: '#dfe6f2' },
  { id: 'b2', n: 'ぎんの バット', cost: 300, c1: '#c9d0da', c2: '#1a4fb0', c3: '#1a4fb0', metal: .95, trail: '#8cc4f6' },
  { id: 'b3', n: 'ほのお バット', cost: 600, c1: '#a8140c', c2: '#1a0a06', c3: '#ffd23e', glow: '#4a0a00', trail: '#ff5a12' },
  { id: 'b4', n: 'いなずま バット', cost: 1000, c1: '#1232b0', c2: '#0a0f28', c3: '#fff27a', metal: .5, glow: '#081666', trail: '#4a7cf6' },
  { id: 'b5', n: 'きんの バット', cost: 2000, c1: '#e8a81c', c2: '#5a3208', c3: '#5a3208', metal: 1, glow: '#2e1c00', trail: '#ffb627' }];
