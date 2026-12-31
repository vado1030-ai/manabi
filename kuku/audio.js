// Ballpark sound, all synthesised: crowd voices, bat crack, mitt pop, brass band and drums, siren, stadium echo, voice calls.
const SR = 24000;
let C = null, out, sfx, bgm, bed, bedG, verb, buf = {}, on = { sfx: true, bgm: true, voice: true };
const R = Math.random;

function norm(b, p = .9) { let m = 0; for (let c = 0; c < b.numberOfChannels; c++) for (const v of b.getChannelData(c)) m = Math.max(m, Math.abs(v)); for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= p / m; } return b; }
const make = (sec, ch, f, sr = SR) => { const b = C.createBuffer(ch, sec * sr | 0, sr); for (let c = 0; c < ch; c++) f(b.getChannelData(c), c); return norm(b); };

async function build() {
  buf.crack = make(.5, 1, d => { for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = (R() * 2 - 1) * Math.exp(-t * 420) * 1.5 + (R() * 2 - 1) * Math.exp(-t * 95) * .28; for (const [f, a, k] of [[395, .55, 38], [1130, 1, 52], [1870, .8, 70], [2790, .65, 95], [4100, .4, 130]]) d[i] += Math.sin(6.283 * f * t) * a * Math.exp(-t * k); d[i] += Math.sin(6.283 * (130 - 180 * t) * t) * .34 * Math.exp(-t * 30); } });
  buf.pop = make(.45, 1, d => { let l = 0; for (let i = 0; i < d.length; i++) { const t = i / SR; l += ((R() * 2 - 1) - l) * .35; d[i] = l * Math.exp(-t * 75) * 2 + (R() * 2 - 1) * Math.exp(-t * 300) + Math.sin(6.283 * (210 * t - 160 * t * t)) * .9 * Math.exp(-t * 24); } });
  buf.whoosh = make(.5, 1, d => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length, e = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 3), f = .04 + .32 * e; a += ((R() * 2 - 1) - a) * f; b += (a - b) * f * .35; d[i] = (a - b) * e; } });
  buf.boom = make(2.4, 2, d => { let l = 0; for (let i = 0; i < d.length; i++) { const t = i / SR; l += ((R() * 2 - 1) - l) * (.02 + .3 * Math.exp(-t * 22)); d[i] = l * Math.exp(-t * 3.2) * 2.4 + Math.sin(6.283 * (62 * t - 9 * t * t)) * Math.exp(-t * 5); if (t > .5 && R() < .012 * Math.exp(-(t - .5) * 2.4)) for (let k = 0; k < 160 && i + k < d.length; k++) d[i + k] += (R() - .5) * .5 * Math.exp(-k / 34); } });
  buf.drum = make(.55, 1, d => { for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = Math.sin(6.283 * (66 * t + 3.1 * (1 - Math.exp(-t * 34)))) * Math.exp(-t * 8.5) + (R() - .5) * Math.exp(-t * 160) * .7; } });
  buf.snare = make(.22, 1, d => { for (let i = 0; i < d.length; i++) { const t = i / SR; d[i] = (R() * 2 - 1) * Math.exp(-t * 26) * .8 + Math.sin(6.283 * 215 * t) * Math.exp(-t * 34) * .6; } });
  buf.clap = make(.26, 2, d => { for (let k = 0; k < 90; k++) { const o = (Math.abs(R() + R() - 1) * .055) * SR | 0, f = 900 + R() * 1500, a = .3 + R() * .7; for (let i = 0; i < 700; i++) { const t = i / SR; if (o + i < d.length) d[o + i] += (R() - .5) * a * Math.exp(-t * 170) + Math.sin(6.283 * f * t) * a * .22 * Math.exp(-t * 210); } } });
  buf.ir = make(2.6, 2, (d, c) => { const SR = C.sampleRate; let l = 0; for (let i = 0; i < d.length; i++) { const t = i / SR; l += ((R() * 2 - 1) - l) * (.25 + .4 * Math.exp(-t * 3)); d[i] = l * Math.exp(-t * 2.5) * (t < .02 ? 0 : .55); } for (const [t, a] of [[.085, .9], [.21, .7], [.34, .5], [.49, .34]]) for (let i = 0; i < 90; i++) d[(t + c * .009) * SR + i | 0] += (R() * 2 - 1) * a * Math.exp(-i / 26); }, C.sampleRate);
  verb.buffer = buf.ir;
  // the crowd is pre-rendered (thousands of layered voices); the murmur is a seamless 12 s loop with spare on both ends
  await Promise.all(['bed', 'roar', 'ooh', 'yay'].map(async k => { try { const a = await (await fetch(k + '.mp3')).arrayBuffer(); buf[k] = await new Promise((y, n) => C.decodeAudioData(a, y, n)); } catch (e) { } }));
  if (buf.bed && C.createBufferSource) { bed = C.createBufferSource(); bed.buffer = buf.bed; bed.loop = true; bed.loopStart = 1; bed.loopEnd = 13; bed.connect(bedG); bed.start(0, 1); }
}

export const Snd = {
  on,
  start() {
    if (C) { if (C.state !== 'running') C.resume(); return; }
    try {
      const K = window.AudioContext || window.webkitAudioContext; if (!K) return; C = new K(); C.resume();
      out = C.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; const ma = C.createGain(); ma.gain.value = .95; out.connect(ma).connect(C.destination);
      sfx = C.createGain(); sfx.connect(out); bgm = C.createGain(); bgm.gain.value = .42; bgm.connect(out);
      verb = C.createConvolver(); const vg = C.createGain(); vg.gain.value = .55; verb.connect(vg).connect(out);
      bedG = C.createGain(); bedG.gain.value = on.sfx ? .30 : 0; bedG.connect(sfx);
      build().then(() => { this.ready = true; });
    } catch (e) { C = null; }
  },
  play(k, { v = 1, r = 1, wet = .3, pan = 0, at = 0 } = {}) {
    if (!C || !buf[k] || !on.sfx) return; const s = C.createBufferSource(), g = C.createGain(); s.buffer = buf[k]; s.playbackRate.value = r; g.gain.value = v; let n = s.connect(g);
    if (C.createStereoPanner) { const p = C.createStereoPanner(); p.pan.value = pan; n = n.connect(p); } n.connect(sfx); if (wet) { const w = C.createGain(); w.gain.value = wet; n.connect(w).connect(verb); } s.start(C.currentTime + at);
  },
  crowd(v, t = .4) { if (C && bedG) bedG.gain.setTargetAtTime(on.sfx ? v : 0, C.currentTime, t); },
  tone(f, d, { type = 'triangle', v = .2, at = 0, to = f, wet = .15 } = {}) { if (!C || !on.sfx) return; const t = C.currentTime + at, o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(sfx); if (wet) { const w = C.createGain(); w.gain.value = wet; g.connect(w).connect(verb); } o.start(t); o.stop(t + d + .05); },
  tap() { this.tone(520, .07, { v: .16, to: 760, wet: 0 }); },
  coin() { this.tone(988, .09, { type: 'square', v: .07 }); this.tone(1319, .4, { type: 'square', v: .07, at: .08 }); },
  star(i) { this.tone(660 * Math.pow(1.26, i), .7, { v: .22 }); this.tone(1320 * Math.pow(1.26, i), .5, { v: .1, at: .03 }); },
  siren() { // the long wail that opens a game
    if (!C || !on.sfx) return; const t = C.currentTime, g = C.createGain(), lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13, t + .7); g.gain.setValueAtTime(.13, t + 1.9); g.gain.linearRampToValueAtTime(0, t + 3.3);
    for (const [m, a] of [[1, .6], [1.005, .5], [2.01, .2]]) { const o = C.createOscillator(), og = C.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(170 * m, t); o.frequency.exponentialRampToValueAtTime(452 * m, t + 1); o.frequency.setValueAtTime(452 * m, t + 1.9); o.frequency.exponentialRampToValueAtTime(200 * m, t + 3.3); og.gain.value = a; o.connect(og).connect(lp); o.start(t); o.stop(t + 3.4); } lp.connect(g); g.connect(sfx); g.connect(verb);
  },
  brass(f, t, d, v = .1) { const g = C.createGain(), lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.2; lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.linearRampToValueAtTime(f * 7, t + .05); lp.frequency.setTargetAtTime(f * 3.6, t + .06, .12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .028); g.gain.setTargetAtTime(v * .7, t + .05, .1); g.gain.setTargetAtTime(0, t + d * .86, .03); for (const c of [-7, 0, 6]) { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .985, t); o.frequency.linearRampToValueAtTime(f, t + .035); o.detune.value = c; o.connect(lp); o.start(t); o.stop(t + d + .2); } lp.connect(g); g.connect(bgm); const w = C.createGain(); w.gain.value = .55; g.connect(w).connect(verb); },
  hitAt(k, t, v) { if (!buf[k]) return; const s = C.createBufferSource(), g = C.createGain(); s.buffer = buf[k]; g.gain.value = v; s.connect(g).connect(bgm); const w = C.createGain(); w.gain.value = .4; g.connect(w).connect(verb); s.start(t); },
  // the cheering section: an original march for trumpets, bass drum, snare and thunder sticks
  band(play, hot = 0) {
    this.hot = hot; if (!C || !on.bgm) play = false; if (play === !!this.tm) return; if (!play) { clearInterval(this.tm); this.tm = 0; return; }
    const N = n => 440 * Math.pow(2, (n - 69) / 12);
    const mel = [[0, 67, 1], [1, 67, .5], [1.5, 69, .5], [2, 71, 1], [3, 67, 1], [4, 74, 1.5], [5.5, 72, .5], [6, 71, 1.6], [8, 69, 1], [9, 69, .5], [9.5, 71, .5], [10, 72, 1], [11, 69, 1], [12, 74, .75], [12.75, 74, .25], [13, 76, 1], [14, 74, 1.7], [16, 79, 1.5], [17.5, 78, .5], [18, 76, 1], [19, 74, 1], [20, 76, 1], [21, 74, .5], [21.5, 72, .5], [22, 71, 1.6], [24, 69, .5], [24.5, 71, .5], [25, 72, .5], [25.5, 74, .5], [26, 76, 1], [27, 74, 1], [28, 67, 1], [29, 67, 1], [30, 67, 1.4]];
    let bar = 0, next = C.currentTime + .1, i = 0, base = next; const tick = () => { const sp = 60 / (138 + this.hot * 14); while (next < C.currentTime + .35) { const b = i % 32, t = next; for (const [q, n, d] of mel) if (q >= b && q < b + 1) { const at = t + (q - b) * sp; this.brass(N(n), at, d * sp, .085); this.brass(N(n - 12), at, d * sp, .05); if (this.hot) this.brass(N(n - 5), at, d * sp, .035); } this.hitAt('drum', t, b % 4 === 0 ? .95 : .55); if (b % 2) this.hitAt('snare', t, .4); this.hitAt('clap', t, b % 4 === 3 ? .7 : .35); if (b % 8 >= 6) { this.hitAt('snare', t + sp / 2, .3); this.hitAt('clap', t + sp / 2, .5); } if (this.hot) this.hitAt('drum', t + sp / 2, .3); next += sp; i++; } }; tick(); this.tm = setInterval(tick, 120);
  },
  fanfare() { if (!C || !on.bgm) return; const t = C.currentTime + .02, s = .13; [[0, 67, .9], [1, 67, .9], [2, 67, .9], [3, 72, 2.6], [6, 71, .9], [7, 72, .9], [8, 76, 5]].forEach(([q, n, d]) => { for (const [k, v] of [[0, .12], [-5, .06], [-12, .06]]) this.brass(440 * Math.pow(2, (n + k - 69) / 12), t + q * s, d * s, v); }); },
  say(text, { rate = 1.1, pitch = 1.25, cut = true } = {}) { if (!on.voice || !('speechSynthesis' in window)) return; try { if (cut) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'ja-JP'; u.rate = rate; u.pitch = pitch; const v = speechSynthesis.getVoices().find(v => /^ja/i.test(v.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) { } },
  set(k, v) { on[k] = v; if (k === 'sfx') { this.crowd(v ? .3 : 0, .1); if (sfx) sfx.gain.value = v ? 1 : 0; } if (k === 'bgm' && !v) this.band(false); },
  hush(h) { if (!C) return; if (h) { this.band(false); C.suspend(); try { speechSynthesis.cancel(); } catch (e) { } } else C.resume(); },
  async renderTest() { C = new OfflineAudioContext(2, SR * 2, SR); verb = C.createConvolver(); bedG = C.createGain(); await build(); return buf; }
};
