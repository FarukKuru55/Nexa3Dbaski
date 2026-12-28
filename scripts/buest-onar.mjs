/**
 * Büst modelini onarır: node scripts/buest-onar.mjs <girdi.glb> <çıktı.glb>
 *
 * Kaynak model seyreltilirken delik, ters üçgen ve testere dişi kenar kalmış. Yüzey, yönü düzeltilmiş
 * örneklerden kesintisiz bir alan olarak yeniden kurulur; sonuç kapalı, tek yönlü ve yumuşak normallidir.
 * Üçgenler tabandan tepeye sıralanır (katman katman baskı gösterimi buna dayanır).
 */
import fs from "node:fs";

const [, , input, output, cell = "0.0064", radius = "0.0064"] = process.argv;
const H = Number(cell);
const S = Number(radius);

function readGlb(file) {
  const b = fs.readFileSync(file);
  const len = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + len));
  const start = b.byteOffset + 28 + len;
  const prim = json.meshes[0].primitives[0];
  const get = (i) => {
    const a = json.accessors[i];
    const v = json.bufferViews[a.bufferView];
    const T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType];
    const from = start + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const n = a.count * (a.type === "VEC3" ? 3 : 1);
    return new T(b.buffer.slice(from, from + n * T.BYTES_PER_ELEMENT));
  };
  return { P: get(prim.attributes.POSITION), N: get(prim.attributes.NORMAL), I: get(prim.indices) };
}

const { P, N, I } = readGlb(input);

// 1) Izgara
const min = [Infinity, Infinity, Infinity];
const max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < P.length; i++) {
  min[i % 3] = Math.min(min[i % 3], P[i]);
  max[i % 3] = Math.max(max[i % 3], P[i]);
}
const org = min.map((v) => v - H * 5);
const dim = min.map((v, k) => Math.ceil((max[k] - v) / H) + 11);
const at = (x, y, z) => x + dim[0] * (y + dim[1] * z);
const total = dim[0] * dim[1] * dim[2];
const step = [1, -1, dim[0], -dim[0], dim[0] * dim[1], -dim[0] * dim[1]];

const tris = [];
for (let t = 0; t < I.length; t += 3) {
  const ids = [I[t], I[t + 1], I[t + 2]];
  const v = ids.map((i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]);
  const u = [0, 1, 2].map((k) => v[1][k] - v[0][k]);
  const q = [0, 1, 2].map((k) => v[2][k] - v[0][k]);
  const n = [u[1] * q[2] - u[2] * q[1], u[2] * q[0] - u[0] * q[2], u[0] * q[1] - u[1] * q[0]];
  const l = Math.hypot(...n);
  if (l < 1e-12) continue;
  let s = 0;
  for (const i of ids) for (let k = 0; k < 3; k++) s += n[k] * N[i * 3 + k];
  for (let k = 0; k < 3; k++) n[k] *= (s < 0 ? -1 : 1) / l;
  const m = Math.max(1, Math.ceil(Math.sqrt(l / 2) / (H * 0.5)));
  const pts = [];
  for (let a = 0; a < m; a++)
    for (let b = 0; b < m; b++) {
      let e = (a + 0.5) / m;
      let f = (b + 0.5) / m;
      if (e + f > 1) [e, f] = [1 - e, 1 - f];
      pts.push([0, 1, 2].map((k) => v[0][k] + u[k] * e + q[k] * f));
    }
  tris.push({ n, pts, w: l / 2 / pts.length, mid: [0, 1, 2].map((k) => (v[0][k] + v[1][k] + v[2][k]) / 3) });
}

// Delikleri kapatacak kalınlıkta duvar ör, dışarıyı taşırarak bul. Üçgenin yönü dışarıya bakan yüzdür;
// iki yanı da kapalı kalanlar modelin içindeki gereksiz kabuktur ve atılır.
const SEAL = Number(process.env.SEAL ?? 0.0065);
const wall = new Uint8Array(total);
const wr = Math.ceil(SEAL / H);
for (const t of tris)
  for (const p of t.pts) {
    const c = p.map((v, k) => Math.round((v - org[k]) / H));
    for (let z = c[2] - wr; z <= c[2] + wr; z++)
      for (let y = c[1] - wr; y <= c[1] + wr; y++)
        for (let x = c[0] - wr; x <= c[0] + wr; x++)
          if ((org[0] + x * H - p[0]) ** 2 + (org[1] + y * H - p[1]) ** 2 + (org[2] + z * H - p[2]) ** 2 < SEAL * SEAL)
            wall[at(x, y, z)] = 1;
  }
const out = new Uint8Array(total);
{
  const stack = [0];
  out[0] = 1;
  while (stack.length) {
    const i = stack.pop();
    for (const d of step) {
      const j = i + d;
      if (j < 0 || j >= total || out[j] || wall[j]) continue;
      out[j] = 1;
      stack.push(j);
    }
  }
}
const reach = (p, n, sign) => {
  for (let d = SEAL; d < SEAL * 3.2; d += H / 2)
    if (out[at(...p.map((v, k) => Math.round((v + n[k] * d * sign - org[k]) / H)))]) return d;
  return Infinity;
};
let fixed = 0;
let inner = 0;
const shell = tris.filter((t) => {
  const plus = reach(t.mid, t.n, 1);
  const minus = reach(t.mid, t.n, -1);
  if (plus === Infinity && minus === Infinity) {
    inner++;
    return false;
  }
  if (minus < plus) {
    t.n = t.n.map((v) => -v);
    fixed++;
  }
  return true;
});

// 2) Izgaraya örnek yay: f(x) = Σ w (x - p)·n / Σ w
const W = new Float32Array(total);
const F = new Float32Array(total);
const R = Math.ceil((S * 2.6) / H);
const cut = (S * 2.6) ** 2;
let area = 0;
function splat(p, n, w) {
  const c = p.map((v, k) => Math.round((v - org[k]) / H));
  for (let z = c[2] - R; z <= c[2] + R; z++)
    for (let y = c[1] - R; y <= c[1] + R; y++)
      for (let x = c[0] - R; x <= c[0] + R; x++) {
        const dx = org[0] + x * H - p[0];
        const dy = org[1] + y * H - p[1];
        const dz = org[2] + z * H - p[2];
        const d = dx * dx + dy * dy + dz * dz;
        if (d > cut) continue;
        const g = w * Math.exp(-d / (S * S));
        const i = at(x, y, z);
        W[i] += g;
        F[i] += g * (dx * n[0] + dy * n[1] + dz * n[2]);
      }
}
for (const t of shell) {
  area += t.w * t.pts.length;
  for (const p of t.pts) splat(p, t.n, t.w);
}
const eps = area * 1e-13;
for (let i = 0; i < total; i++) F[i] = W[i] > eps ? F[i] / W[i] : NaN;

// 3) Boş bölgeleri dışarıdan taşırarak iç/dış olarak doldur (delikten içeri sızıp ikinci kabuk oluşturmasın)
const solid = new Int8Array(total);
{
  const stack = [0];
  solid[0] = 1;
  while (stack.length) {
    const i = stack.pop();
    for (const d of step) {
      const j = i + d;
      if (j < 0 || j >= total || solid[j]) continue;
      if (out[j] || F[j] > 0) {
        solid[j] = 1;
        stack.push(j);
      }
    }
  }
  for (let i = 0; i < total; i++) {
    if (solid[i]) F[i] = Number.isNaN(F[i]) ? H : F[i];
    else F[i] = Number.isNaN(F[i]) || F[i] > 0 ? -H : F[i];
  }
}

// 4) Yüzey ağı
const id = new Int32Array(total).fill(-1);
let pos = [];
for (let z = 0; z < dim[2] - 1; z++)
  for (let y = 0; y < dim[1] - 1; y++)
    for (let x = 0; x < dim[0] - 1; x++) {
      const c = [0, 0, 0];
      let n = 0;
      for (let a = 0; a < 8; a++)
        for (const bit of [1, 2, 4]) {
          if (a & bit) continue;
          const b = a | bit;
          const fa = F[at(x + (a & 1), y + ((a >> 1) & 1), z + (a >> 2))];
          const fb = F[at(x + (b & 1), y + ((b >> 1) & 1), z + (b >> 2))];
          if (fa > 0 === fb > 0) continue;
          const t = fa / (fa - fb);
          c[0] += (a & 1) + (bit === 1 ? t : 0);
          c[1] += ((a >> 1) & 1) + (bit === 2 ? t : 0);
          c[2] += (a >> 2) + (bit === 4 ? t : 0);
          n++;
        }
      if (!n) continue;
      id[at(x, y, z)] = pos.length / 3;
      pos.push(org[0] + (x + c[0] / n) * H, org[1] + (y + c[1] / n) * H, org[2] + (z + c[2] / n) * H);
    }
let tri = [];
const quad = (a, b, c, d, flip) => (flip ? tri.push([a, c, b], [a, d, c]) : tri.push([a, b, c], [a, c, d]));
for (let z = 1; z < dim[2] - 1; z++)
  for (let y = 1; y < dim[1] - 1; y++)
    for (let x = 1; x < dim[0] - 1; x++) {
      const f = F[at(x, y, z)] > 0;
      if (f !== F[at(x + 1, y, z)] > 0) quad(id[at(x, y - 1, z - 1)], id[at(x, y, z - 1)], id[at(x, y, z)], id[at(x, y - 1, z)], f);
      if (f !== F[at(x, y + 1, z)] > 0) quad(id[at(x - 1, y, z - 1)], id[at(x - 1, y, z)], id[at(x, y, z)], id[at(x, y, z - 1)], f);
      if (f !== F[at(x, y, z + 1)] > 0) quad(id[at(x - 1, y - 1, z)], id[at(x, y - 1, z)], id[at(x, y, z)], id[at(x - 1, y, z)], f);
    }

// Yalnızca en büyük parça kalsın (iç boşluk ve kırıntılar atılır)
const root = Int32Array.from({ length: pos.length / 3 }, (_, i) => i);
const find = (i) => {
  while (root[i] !== i) i = root[i] = root[root[i]];
  return i;
};
for (const [a, b, c] of tri) {
  root[find(a)] = find(b);
  root[find(b)] = find(c);
}
const size = new Map();
for (let i = 0; i < root.length; i++) size.set(find(i), (size.get(find(i)) ?? 0) + 1);
const main = [...size].sort((a, b) => b[1] - a[1])[0][0];
tri = tri.filter((t) => find(t[0]) === main);
tri.sort((a, b) => pos[a[0] * 3 + 1] - pos[b[0] * 3 + 1]);

const map = new Map();
let outP = [];
const idx = [];
for (const t of tri)
  for (const i of t) {
    let j = map.get(i);
    if (j === undefined) {
      j = map.size;
      map.set(i, j);
      outP.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    }
    idx.push(j);
  }

// 5) Hacmi küçültmeyen yumuşatma (Taubin): testere dişi gider, yüz hatları kalır
const links = Array.from({ length: map.size }, () => new Set());
for (let t = 0; t < idx.length; t += 3)
  for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
    links[idx[t + a]].add(idx[t + b]);
    links[idx[t + b]].add(idx[t + a]);
  }
const relax = (src, f) => {
  const r = new Array(src.length);
  links.forEach((set, i) => {
    for (let k = 0; k < 3; k++) {
      let m = 0;
      for (const j of set) m += src[j * 3 + k];
      r[i * 3 + k] = src[i * 3 + k] + (m / set.size - src[i * 3 + k]) * f;
    }
  });
  return r;
};
for (let i = 0; i < 9; i++) outP = relax(relax(outP, 0.5), -0.53);

// Alan ağırlıklı köşe normali, bir tur komşu ortalamasıyla
let outN = new Array(outP.length).fill(0);
for (let t = 0; t < idx.length; t += 3) {
  const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
  const u = [0, 1, 2].map((k) => outP[b + k] - outP[a + k]);
  const q = [0, 1, 2].map((k) => outP[c + k] - outP[a + k]);
  const f = [u[1] * q[2] - u[2] * q[1], u[2] * q[0] - u[0] * q[2], u[0] * q[1] - u[1] * q[0]];
  for (const i of [a, b, c]) for (let k = 0; k < 3; k++) outN[i + k] += f[k];
}
outN = relax(outN, 0.35);
for (let i = 0; i < outN.length; i += 3) {
  const l = Math.hypot(outN[i], outN[i + 1], outN[i + 2]) || 1;
  for (let k = 0; k < 3; k++) outN[i + k] /= l;
}

// 6) Kıvrımlara düşen yumuşak ortam gölgesi (köşe rengi olarak saklanır, sahnede ek maliyeti yoktur)
const RAYS = 72;
const REACH = 0.32;
const dirs = Array.from({ length: RAYS }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / RAYS;
  const a = i * Math.PI * (3 - Math.sqrt(5));
  const q = Math.sqrt(1 - y * y);
  return [Math.cos(a) * q, y, Math.sin(a) * q];
});
let shade = new Array(outP.length).fill(1);
for (let i = 0; i < outP.length; i += 3) {
  let open = 0;
  let sum = 0;
  for (const d of dirs) {
    const c = d[0] * outN[i] + d[1] * outN[i + 1] + d[2] * outN[i + 2];
    if (c < 0.08) continue;
    sum += c;
    let hit = 0;
    for (let t = H * 1.8; t < REACH; t += H * (t < 0.06 ? 0.8 : 1.6)) {
      const g = [0, 1, 2].map((k) => Math.round((outP[i + k] + outN[i + k] * H + d[k] * t - org[k]) / H));
      if (g.some((v, k) => v < 0 || v >= dim[k])) break;
      if (F[at(...g)] < 0) {
        hit = 1 - (t / REACH) * 0.7;
        break;
      }
    }
    open += c * (1 - hit);
  }
  shade[i] = shade[i + 1] = shade[i + 2] = sum ? open / sum : 1;
}
shade = relax(relax(shade, 0.5), 0.5);

// Tabanı y=0'a oturt, yüksekliği 1'e sabitle
let lo = Infinity;
let hi = -Infinity;
for (let i = 1; i < outP.length; i += 3) {
  lo = Math.min(lo, outP[i]);
  hi = Math.max(hi, outP[i]);
}
const k = 0.9995 / (hi - lo);
const n = map.size;
if (n > 65535 && !process.env.ZORLA) throw new Error(`Köşe sayısı fazla: ${n}`);
const bufP = new Int16Array(n * 4);
const bufN = new Int8Array(n * 4);
const bufC = new Uint8Array(n * 4).fill(255);
for (let i = 0; i < n * 3; i++) bufC[Math.floor(i / 3) * 4 + (i % 3)] = Math.round(Math.min(1, 0.1 + 0.92 * shade[i] ** 1.5) * 255);
const bMin = [32767, 32767, 32767];
const bMax = [-32767, -32767, -32767];
for (let i = 0; i < n; i++)
  for (let c = 0; c < 3; c++) {
    const v = Math.round((outP[i * 3 + c] - (c === 1 ? lo : 0)) * k * 32767);
    bufP[i * 4 + c] = v;
    bMin[c] = Math.min(bMin[c], v);
    bMax[c] = Math.max(bMax[c], v);
    bufN[i * 4 + c] = Math.round(outN[i * 3 + c] * 127);
  }
const bufI = new (n > 65535 ? Uint32Array : Uint16Array)(idx);
const bin = Buffer.concat([Buffer.from(bufP.buffer), Buffer.from(bufN.buffer), Buffer.from(bufC.buffer), Buffer.from(bufI.buffer), Buffer.alloc((4 - (bufI.byteLength % 4)) % 4)]);
let json = JSON.stringify({
  asset: { version: "2.0", generator: "Nexa3D buest-onar" },
  extensionsUsed: ["KHR_mesh_quantization"],
  extensionsRequired: ["KHR_mesh_quantization"],
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ name: "PortraitBust", mesh: 0 }],
  meshes: [{ name: "PortraitBustMesh", primitives: [{ attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 3 }, indices: 2 }] }],
  buffers: [{ byteLength: bin.length }],
  bufferViews: [
    { buffer: 0, byteOffset: 0, byteLength: n * 8, byteStride: 8, target: 34962 },
    { buffer: 0, byteOffset: n * 8, byteLength: n * 4, byteStride: 4, target: 34962 },
    { buffer: 0, byteOffset: n * 16, byteLength: bufI.byteLength, target: 34963 },
    { buffer: 0, byteOffset: n * 12, byteLength: n * 4, byteStride: 4, target: 34962 },
  ],
  accessors: [
    { bufferView: 0, componentType: 5122, normalized: true, count: n, type: "VEC3", min: bMin, max: bMax },
    { bufferView: 1, componentType: 5120, normalized: true, count: n, type: "VEC3" },
    { bufferView: 2, componentType: n > 65535 ? 5125 : 5123, count: bufI.length, type: "SCALAR" },
    { bufferView: 3, componentType: 5121, normalized: true, count: n, type: "VEC4" },
  ],
});
json = json.padEnd(Math.ceil(json.length / 4) * 4, " ");
const head = Buffer.alloc(20);
head.write("glTF", 0);
head.writeUInt32LE(2, 4);
head.writeUInt32LE(28 + json.length + bin.length, 8);
head.writeUInt32LE(json.length, 12);
head.write("JSON", 16);
const bh = Buffer.alloc(8);
bh.writeUInt32LE(bin.length, 0);
bh.write("BIN\0", 4);
fs.writeFileSync(output, Buffer.concat([head, Buffer.from(json), bh, bin]));

const edges = new Map();
for (let t = 0; t < idx.length; t += 3)
  for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
    const x = idx[t + a];
    const y = idx[t + b];
    const key = x < y ? x * 1e6 + y : y * 1e6 + x;
    edges.set(key, (edges.get(key) ?? 0) + 1);
  }
let base = [Infinity, -Infinity, Infinity, -Infinity];
for (let i = 0; i < n; i++)
  if (bufP[i * 4 + 1] < 500) base = [Math.min(base[0], bufP[i * 4]), Math.max(base[1], bufP[i * 4]), Math.min(base[2], bufP[i * 4 + 2]), Math.max(base[3], bufP[i * 4 + 2])];
console.log({
  "yönü düzeltilen üçgen": fixed,
  "atılan iç üçgen": inner,
  "dış yüzey alanı": area.toFixed(2),
  üçgen: idx.length / 3,
  köşe: n,
  parça: size.size,
  "açık kenar": [...edges.values()].filter((v) => v === 1).length,
  "çok yüzlü kenar": [...edges.values()].filter((v) => v > 2).length,
  bayt: fs.statSync(output).size,
  "taban x/z": base.map((v) => (v / 32767).toFixed(3)).join(" "),
});
