// The times tables: chanted readings, answer choices, and choosing which fact to pitch next.
const HEAD = {
  1: ['いんいちが', 'いんにが', 'いんさんが', 'いんしが', 'いんごが', 'いんろくが', 'いんしちが', 'いんはちが', 'いんくが'],
  2: ['にいちが', 'ににんが', 'にさんが', 'にしが', 'にご', 'にろく', 'にしち', 'にはち', 'にく'],
  3: ['さんいちが', 'さんにが', 'さざんが', 'さんし', 'さんご', 'さぶろく', 'さんしち', 'さんぱ', 'さんく'],
  4: ['しいちが', 'しにが', 'しさん', 'しし', 'しご', 'しろく', 'ししち', 'しは', 'しく'],
  5: ['ごいちが', 'ごに', 'ごさん', 'ごし', 'ごご', 'ごろく', 'ごしち', 'ごは', 'ごっく'],
  6: ['ろくいちが', 'ろくに', 'ろくさん', 'ろくし', 'ろくご', 'ろくろく', 'ろくしち', 'ろくは', 'ろっく'],
  7: ['しちいちが', 'しちに', 'しちさん', 'しちし', 'しちご', 'しちろく', 'しちしち', 'しちは', 'しちく'],
  8: ['はちいちが', 'はちに', 'はちさん', 'はちし', 'はちご', 'はちろく', 'はちしち', 'はっぱ', 'はっく'],
  9: ['くいちが', 'くに', 'くさん', 'くし', 'くご', 'くろく', 'くしち', 'くは', 'くく']
};
const ONE = ['', 'いち', 'に', 'さん', 'し', 'ご', 'ろく', 'しち', 'はち', 'く'];
export const numKana = n => { const t = n / 10 | 0, o = n % 10; return (t ? (t > 1 ? ONE[t] : '') + 'じゅう' : '') + ONE[o]; };
export const chant = (a, b) => HEAD[a][b - 1] + ' ' + numKana(a * b);
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

// two wrong answers a child could really give: a neighbour in either table, or swapped digits
export function choices(a, b) {
  const ans = a * b, near = [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b], far = [a * (b + 2), a * (b - 2), ans + 10, ans - 10, ans + 1, ans - 1];
  const sw = ans > 9 ? (ans % 10) * 10 + (ans / 10 | 0) : 0; if (sw > 9 && Math.abs(sw - ans) < 30) near.push(sw);
  const ok = v => v > 0 && v <= 90 && v !== ans, out = [ans];
  for (const v of [...shuffle(near), ...shuffle(far)]) { if (out.length === 3) break; if (ok(v) && !out.includes(v)) out.push(v); }
  return shuffle(out);
}
export const key = (a, b) => a + 'x' + b;
// 0 not tried, 1 seen, 2 getting there, 3 fast and sure
export function level(s) { if (!s || !s.n) return 0; if (!s.st) return 1; if (s.st >= 3 && s.t < 3) return 3; return s.st >= 2 || s.t < 4 ? 2 : 1; }
export function need(s) { if (!s || !s.n) return 1.2; return .25 + (1 - s.ok / s.n) * 2.2 + (s.st === 0 ? 2 : 0) + Math.min(1.2, s.t / 6) - Math.min(.8, s.st * .15); }
export function weakest(Q, n) {
  const all = []; for (let a = 1; a < 10; a++) for (let b = 1; b < 10; b++) { const s = Q[key(a, b)]; if (s && s.n) all.push([a, b, need(s) + Math.random() * .15]); }
  all.sort((x, y) => y[2] - x[2]); const out = all.slice(0, n).map(v => [v[0], v[1]]);
  const hard = shuffle([[7, 8], [6, 7], [8, 6], [7, 4], [4, 7], [9, 7], [8, 7], [7, 6], [6, 8], [3, 8], [8, 4], [9, 6]]);
  for (const h of hard) if (out.length < n && !out.some(o => o[0] === h[0] && o[1] === h[1])) out.push(h); return shuffle(out);
}
export function pickRandom(Q, last) {
  let sum = 0; const L = []; for (let a = 1; a < 10; a++) for (let b = 1; b < 10; b++) { if (last && last[0] === a && last[1] === b) continue; const w = need(Q[key(a, b)]) * (a === 1 || b === 1 ? .35 : 1); sum += w; L.push([a, b, sum]); }
  const r = Math.random() * sum; const f = L.find(v => v[2] >= r); return [f[0], f[1]];
}
// random mode: n different facts, every chosen table coming up equally often and never twice in a row when avoidable
export function mixed(set, n) {
  const left = {}; for (const d of set) left[d] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const out = []; let bag = []; while (out.length < n) { if (!bag.length) { bag = shuffle(set); if (out.length && bag.length > 1 && bag[bag.length - 1] === out[out.length - 1][0]) bag.unshift(bag.pop()); } const d = bag.pop(); if (!left[d].length) { left[d] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]); if (out[out.length - 1][1] === left[d][8]) left[d].reverse(); } out.push([d, left[d].pop()]); }
  return out;
}
