// Loads the baked data: a JSON array with one record per named array (zlib + base64 -> byte planes of zig-zag differences -> typed array).
const T = { int16: Int16Array, uint16: Uint16Array, int8: Int8Array, uint8: Uint8Array, int32: Int32Array, float32: Float32Array };
export const progress = { total: 0, done: 0, cb: null };
export async function bytes(url, size) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); progress.total += size || 0;
  if (!r.body) { const b = new Uint8Array(await r.arrayBuffer()); progress.done += size || 0; progress.cb && progress.cb(); return b; }
  const rd = r.body.getReader(), out = []; let n = 0, c = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; out.push(value); n += value.length; const add = Math.min(value.length, Math.max(0, (size || 0) - c)); c += add; progress.done += add; progress.cb && progress.cb(); }
  progress.done += Math.max(0, (size || 0) - c); progress.cb && progress.cb(); const b = new Uint8Array(n); let o = 0; for (const v of out) { b.set(v, o); o += v.length; } return b;
}
let lib = null; const native = (() => { try { return !!new DecompressionStream('deflate'); } catch (e) { return false; } })();
async function inflate(b64) {
  const s = atob(b64), n = s.length, b = new Uint8Array(n); for (let i = 0; i < n; i++) b[i] = s.charCodeAt(i);
  if (!native) { lib ||= import('./lib/fflate.js'); return (await lib).unzlibSync(b); }
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
}
function decode(p, raw) {
  const A = T[p.type], by = A.BYTES_PER_ELEMENT, N = raw.length / by; if (p.order !== 'd') return new A(raw.slice().buffer);
  const [F, V, C] = p.shape.length === 3 ? p.shape : [1, ...p.shape], out = new A(N); // planes are stored component by component
  for (let c = 0; c < C; c++) for (let f = 0; f < F; f++) { let acc = 0; for (let v = 0; v < V; v++) { const i = (c * F + f) * V + v; let z = raw[i]; if (by > 1) z |= raw[i + N] << 8; if (by > 2) z |= raw[i + 2 * N] << 16 | raw[i + 3 * N] << 24; const d = (z >>> 1) ^ -(z & 1), j = (f * V + v) * C + c; if (f) out[j] = out[j - V * C] + d; else out[j] = acc = acc + d; } }
  return out;
}
export async function pack(url, size) {
  const [head, ...rec] = JSON.parse(new TextDecoder().decode(await bytes(url, size))), o = { meta: head.meta };
  await Promise.all(rec.map(async p => { o[p.name] = decode(p, await inflate(p.data)); p.data = null; })); return o;
}
