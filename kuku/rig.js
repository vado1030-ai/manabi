// Skeleton: 27 bones solved directly in character space from a compact pose (pelvis, spine angles, hand / foot targets).
import * as THREE from './lib/three.module.min.js';
import D from './rigdata.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
export const REST = D.rest.map(a => V(...a)), B = Object.fromEntries(D.names.map((n, i) => [n, i])), NB = REST.length;
const off = (a, b) => V().subVectors(REST[B[a]], REST[B[b]]), len = (a, b) => off(a, b).length();
const O = { spine: off('spine', 'pelvis'), chest: off('chest', 'spine'), neck: off('neck', 'chest'), head: off('head', 'neck'), thL: off('thL', 'pelvis'), thR: off('thR', 'pelvis'), clavL: off('clavL', 'chest'), clavR: off('clavR', 'chest'), uaL: off('uaL', 'clavL'), uaR: off('uaR', 'clavR'), toe: off('toeL', 'ftL') };
const L1 = len('faL', 'uaL'), L2 = len('hdL', 'faL'), G1 = len('shL', 'thL'), G2 = len('ftL', 'shL'), ANK = REST[B.ftL].y;
const M = new THREE.Matrix4(), X = V(), Y = V(), Z = V();
function basisQ(d, p, out) { X.copy(d).normalize(); Z.copy(p).addScaledVector(X, -p.dot(X)); if (Z.lengthSq() < 1e-8) Z.set(0, 0, 1).addScaledVector(X, -X.z); Z.normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); return out.setFromRotationMatrix(M); }
const inv = (d, p) => basisQ(V(...d), V(...p), Q()).invert();
const RB = { L: inv([1, 0, 0], [0, 0, -1]), R: inv([-1, 0, 0], [0, 0, -1]), leg: inv([0, -1, 0], [0, 0, 1]), hL: inv([1, 0, 0], [0, 0, 1]), hR: inv([-1, 0, 0], [0, 0, 1]) };
const E = new THREE.Euler(); const rot = (q, r) => q.setFromEuler(E.set(r[1], r[0], r[2] || 0, 'YXZ'));   // yaw, pitch, roll
const cl = (v, a, b) => Math.min(b, Math.max(a, v));

export class Rig {
  constructor() { this.p = REST.map(r => r.clone()); this.q = REST.map(() => Q()); }
  ik(a, target, l1, l2, pole, i, restQ) {            // two-bone chain from a toward target; returns the wrist / ankle and the plane
    const d = V().subVectors(target, a), L = Math.min(d.length(), (l1 + l2) * .9985); d.normalize();
    const p = V().copy(pole).addScaledVector(d, -pole.dot(d)); if (p.lengthSq() < 1e-6) p.set(0, -1, 0); p.normalize();
    const c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), s = Math.sqrt(Math.max(0, 1 - c * c));
    const mid = V().copy(a).addScaledVector(d, l1 * c).addScaledVector(p, l1 * s), end = V().copy(a).addScaledVector(d, L), w = V().subVectors(end, mid).normalize();
    this.p[i].copy(a); basisQ(V().subVectors(mid, a), p, this.q[i]).multiply(restQ); this.p[i + 1].copy(mid); basisQ(w, p, this.q[i + 1]).multiply(restQ);
    return { mid, end, dir: w, p };
  }
  solve(P, ball) {
    const { p, q } = this, at = (i, parent, o, pq) => p[i].copy(o).applyQuaternion(pq).add(p[parent]);
    const pq = rot(q[0], P.pr), cq = rot(q[2], P.cr), aq = q[1].slerpQuaternions(pq, cq, .5), hq = rot(q[4], P.hr); q[3].slerpQuaternions(cq, hq, .45);
    p[0].set(P.p[0], (P.p[1] - .04) * 1.045 + .012, P.p[2]); at(1, 0, O.spine, pq); at(2, 1, O.chest, aq); at(3, 2, O.neck, cq); at(4, 3, O.head, q[3]);
    const bat = P.b && V(...P.b).normalize();
    for (const [s, sx, i, hk, ek, zk] of [['L', 1, 5, 'hL', 'eL', 'zL'], ['R', -1, 11, 'hR', 'eR', 'zR']]) {
      const cv = at(i, 2, O['clav' + s], cq), t = V(...(P[hk] || P.hL)); if (bat && s === 'R') t.addScaledVector(bat, .088);
      // the collarbone follows the arm: raising, reaching and crossing over
      const s0 = V().copy(O['ua' + s]).applyQuaternion(cq).add(cv), r = V().subVectors(t, s0), n = Math.min(1, r.length() / .45); r.normalize().applyQuaternion(Q().copy(cq).invert());
      const lift = cl(r.y * .42 + .05, -.10, .42) * n, fwd = cl(r.z * .30 - sx * r.x * .10, -.28, .42) * n; const cr = Q().setFromEuler(new THREE.Euler(0, -sx * fwd, sx * lift, 'YZX')); q[i].copy(cq).multiply(cr);
      const sh = V().copy(O['ua' + s]).applyQuaternion(q[i]).add(cv);
      const g = ball && s === 'R' ? D.ball : [sx * D.grip[0], D.grip[1], D.grip[2]], hd = V().subVectors(t, sh).normalize(), hqt = q[i + 5]; let R;
      for (let k = 0; k < 3; k++) {                     // hand and forearm settle against each other
        const z = bat ? V().copy(bat) : P[zk] ? V(...P[zk]) : R ? V().copy(R.p).negate() : V().copy(V(...P[ek])).negate(); const h = V().copy(hd); h.addScaledVector(z, -h.dot(z) / z.lengthSq()); basisQ(h, z, hqt).multiply(RB['h' + s]);
        const wr = V(...g).applyQuaternion(hqt).negate().add(t); R = this.ik(sh, wr, L1, L2, V(...P[ek]), i + 1, RB[s]); hd.copy(R.dir);
      }
      p[B['dl' + s]].copy(sh); q[B['dl' + s]].slerpQuaternions(q[i], q[i + 1], .5);
      p[i + 5].copy(R.end);                             // forearm roll is shared by the two twist bones
      const rel = Q().copy(q[i + 2]).invert().multiply(hqt), tw = new THREE.Quaternion(rel.x, 0, 0, rel.w); if (tw.lengthSq() < 1e-8) tw.set(0, 0, 0, 1); tw.normalize(); if (tw.w < 0) tw.set(-tw.x, 0, 0, -tw.w);
      q[i + 4].copy(q[i + 2]).multiply(tw); q[i + 3].copy(q[i + 2]).multiply(Q().slerp(tw, .5)); p[i + 3].lerpVectors(R.mid, R.end, .5); p[i + 4].lerpVectors(R.mid, R.end, .94);
    }
    for (const [s, sx, i, fk, kk] of [['L', 1, 17, 'fL', 'kL'], ['R', -1, 21, 'fR', 'kR']]) {
      const f = P[fk], hip = V().copy(O['th' + s]).applyQuaternion(pq).add(p[0]), yaw = f[3], pit = f[4] || 0, ground = cl(1 - f[1] / .09, 0, 1), fq = rot(q[i + 2], [yaw, pit]), yq = rot(Q(), [yaw, 0]);
      // a lifted heel turns about the ball of the foot; toes stay flat while they bear weight
      const an = V(0, ANK - .03, -O.toe.z).applyQuaternion(fq).add(V(0, .03, O.toe.z).applyQuaternion(yq)).add(V(f[0], f[1], f[2])).addScaledVector(V(0, 0, 0), 1); if (!pit) an.set(f[0], f[1] + ANK, f[2]);
      const pole = P[kk] ? V(...P[kk]) : V(0, .3, 1).applyQuaternion(yq), R = this.ik(hip, an, G1, G2, pole, i, RB.leg);
      p[i + 2].copy(R.end); q[i + 3].copy(fq).slerp(yq, pit > 0 ? ground * .9 : 0); p[i + 3].copy(V(O.toe.x * 0, O.toe.y, O.toe.z).applyQuaternion(fq).add(R.end));
    }
    return this;
  }
  // skinning matrices in character space, written straight into a Float32Array
  matrices(a) { for (let i = 0; i < NB; i++) { M.compose(this.p[i], this.q[i], X.set(1, 1, 1)); const r = REST[i], e = M.elements; Z.set(-r.x, -r.y, -r.z).applyMatrix4(M); e[12] = Z.x; e[13] = Z.y; e[14] = Z.z; a.set(e, i * 16); } return a; }
  // place an object that was authored in the rest pose
  carry(i, o, x = 0, y = 0, z = 0) { o.quaternion.copy(this.q[i]); o.position.set(x, y, z).sub(REST[i]).applyQuaternion(this.q[i]).add(this.p[i]); }
  ballAt(out) { const i = B.hdR; return out.set(...D.ball).applyQuaternion(this.q[i]).add(this.p[i]); }
}
