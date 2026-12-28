/**
 * Temiz (kapalı, tek parça) büst modelini siteye hazırlar:
 *   node scripts/buest-hazirla.mjs kaynak/bust-ham.glb public/models/bust-pla.glb [üçgen=300000]
 *
 * Yüzey yeniden kurulmaz ve yumuşatılmaz. Köşeler özgün yerinde kalır, yalnızca düz bölgelerdeki üçgenler
 * seyrelir; normaller 1,5 milyon üçgenlik ham modelden taşındığı için göz kapağı, bıyık ve yaka keskin kalır.
 * Çıktı EXT_meshopt_compression ile sıkışır; açan taraf: lib/three-kit.ts createLoader().
 */
import fs from "node:fs";
import { MeshoptEncoder } from "meshoptimizer/encoder";
import { MeshoptSimplifier } from "meshoptimizer/simplifier";

const [, , input, output, goal = "300000"] = process.argv;
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);

const b = fs.readFileSync(input);
const jl = b.readUInt32LE(12);
const gltf = JSON.parse(b.subarray(20, 20 + jl));
const prim = gltf.meshes[0].primitives[0];
const read = (i, T, n) => {
  const a = gltf.accessors[i];
  const o = b.byteOffset + 28 + jl + (gltf.bufferViews[a.bufferView].byteOffset ?? 0) + (a.byteOffset ?? 0);
  return new T(b.buffer.slice(o, o + a.count * n * T.BYTES_PER_ELEMENT));
};
const raw = read(prim.attributes.POSITION, Float32Array, 3);
const I = read(prim.indices, Uint32Array, 1);
const V = raw.length / 3;

// STL ekseni (z yukarı) -> sahne ekseni (y yukarı); taban y=0, boy 1, büst sahnede eski yerinde
let lo = Infinity;
let hi = -Infinity;
for (let i = 2; i < raw.length; i += 3) {
  lo = Math.min(lo, raw[i]);
  hi = Math.max(hi, raw[i]);
}
const k = 0.9995 / (hi - lo);
const P = new Float32Array(raw.length);
for (let i = 0; i < raw.length; i += 3) {
  P[i] = raw[i] * k;
  P[i + 1] = (raw[i + 2] - lo) * k;
  P[i + 2] = -raw[i + 1] * k - 0.07;
}

// Alan ağırlıklı normal (ham modelden)
const N = new Float32Array(P.length);
let volume = 0;
for (let t = 0; t < I.length; t += 3) {
  const [a, c, d] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
  const ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2];
  const vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2];
  const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
  volume += P[a] * x + P[a + 1] * y + P[a + 2] * z;
  for (const i of [a, c, d]) {
    N[i] += x;
    N[i + 1] += y;
    N[i + 2] += z;
  }
}
const sign = volume < 0 ? -1 : 1;
if (sign < 0) for (let t = 0; t < I.length; t += 3) [I[t + 1], I[t + 2]] = [I[t + 2], I[t + 1]];
for (let i = 0; i < N.length; i += 3) {
  const l = (Math.hypot(N[i], N[i + 1], N[i + 2]) || 1) * sign;
  N[i] /= l;
  N[i + 1] /= l;
  N[i + 2] /= l;
}

// Normal farkı da hataya katılır: ince kıvrımlar düz yüzeyden önce korunur
const [small, error] = MeshoptSimplifier.simplifyWithAttributes(
  I, P, 3, N, 3, [0.6, 0.6, 0.6], null, Number(goal) * 3, 0.01, [],
);

// Kıvrımlara düşen ortam gölgesi: dolu hacimde ışın yürütülür
const H = 0.0035;
const min = [0, 1, 2].map((c) => { let m = Infinity; for (let i = c; i < P.length; i += 3) m = Math.min(m, P[i]); return m - H * 4; });
const dim = [0, 1, 2].map((c) => { let m = -Infinity; for (let i = c; i < P.length; i += 3) m = Math.max(m, P[i]); return Math.ceil((m - min[c]) / H) + 5; });
const cell = (x, y, z) => x + dim[0] * (y + dim[1] * z);
const grid = new Uint8Array(dim[0] * dim[1] * dim[2]); // 1 duvar, 2 dışarı
const mark = (x, y, z) => { grid[cell(Math.round((x - min[0]) / H), Math.round((y - min[1]) / H), Math.round((z - min[2]) / H))] = 1; };
for (let t = 0; t < I.length; t += 3) {
  const [a, c, d] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
  const e = Math.max(Math.hypot(P[a] - P[c], P[a + 1] - P[c + 1], P[a + 2] - P[c + 2]), Math.hypot(P[a] - P[d], P[a + 1] - P[d + 1], P[a + 2] - P[d + 2]), Math.hypot(P[c] - P[d], P[c + 1] - P[d + 1], P[c + 2] - P[d + 2]));
  const m = Math.ceil(e / (H * 0.5));
  for (let i = 0; i <= m; i++)
    for (let j = 0; j <= m - i; j++) {
      const u = i / m, v = j / m, w = 1 - u - v;
      mark(P[a] * w + P[c] * u + P[d] * v, P[a + 1] * w + P[c + 1] * u + P[d + 1] * v, P[a + 2] * w + P[c + 2] * u + P[d + 2] * v);
    }
}
const stack = [0];
grid[0] = 2;
const step = [1, -1, dim[0], -dim[0], dim[0] * dim[1], -dim[0] * dim[1]];
while (stack.length) {
  const i = stack.pop();
  for (const s of step) if (grid[i + s] === 0) { grid[i + s] = 2; stack.push(i + s); }
}

const [remap, count] = MeshoptEncoder.reorderMesh(small, true, true); // small da yeni sıraya göre yazılır
const pos = new Int16Array(count * 4);
const nor = new Float32Array(count * 4);
const col = new Uint8Array(count * 4).fill(255);
const RAYS = 160;
const REACH = 0.3;
const dirs = Array.from({ length: RAYS }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / RAYS, a = i * Math.PI * (3 - Math.sqrt(5)), q = Math.sqrt(1 - y * y);
  return [Math.cos(a) * q, y, Math.sin(a) * q];
});
for (let i = 0; i < V; i++) {
  const o = remap[i];
  if (o === 0xffffffff) continue;
  const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], n = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]];
  for (let c = 0; c < 3; c++) {
    pos[o * 4 + c] = Math.round(p[c] * 32767);
    nor[o * 4 + c] = n[c];
  }
  let open = 0, sum = 0;
  for (const d of dirs) {
    const cos = d[0] * n[0] + d[1] * n[1] + d[2] * n[2];
    if (cos < 0.1) continue;
    sum += cos;
    let hit = 0;
    for (let t = H; t < REACH; t += H * (t < 0.06 ? 0.8 : 1.6)) {
      const g = [0, 1, 2].map((c) => Math.round((p[c] + n[c] * H * 1.6 + d[c] * t - min[c]) / H));
      if (g.some((v, c) => v < 0 || v >= dim[c])) break;
      if (grid[cell(...g)] !== 2) { hit = 1 - (t / REACH) * 0.7; break; }
    }
    open += cos * (1 - hit);
  }
  // Gölge griye değil sıcak kahveye döner: mavi kanal kırmızıdan önce kısılır
  const shade = Math.min(1, 0.1 + 0.92 * (open / sum) ** 1.5);
  for (let c = 0; c < 3; c++) col[o * 4 + c] = Math.round(shade ** [0.82, 1, 1.18][c] * 255);
}
const bounds = [0, 1, 2].map((c) => { let a = 32767, z = -32767; for (let i = c; i < pos.length; i += 4) { a = Math.min(a, pos[i]); z = Math.max(z, pos[i]); } return [a, z]; });

const u8 = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
const views = [
  { data: u8(pos), count, size: 8, mode: "ATTRIBUTES" },
  { data: MeshoptEncoder.encodeFilterOct(nor, count, 8, 11), count, size: 8, mode: "ATTRIBUTES", filter: "OCTAHEDRAL" },
  { data: col, count, size: 4, mode: "ATTRIBUTES" },
  { data: u8(small), count: small.length, size: 4, mode: "TRIANGLES" },
];
let at = 0;
let rawAt = 0;
const parts = [];
const bufferViews = views.map((v) => {
  const e = Buffer.from(MeshoptEncoder.encodeGltfBuffer(v.data, v.count, v.size, v.mode));
  const pad = Buffer.alloc((4 - (e.length % 4)) % 4);
  parts.push(e, pad);
  const view = {
    buffer: 1, byteOffset: rawAt, byteLength: v.count * v.size,
    ...(v.mode === "ATTRIBUTES" ? { byteStride: v.size, target: 34962 } : { target: 34963 }),
    extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: at, byteLength: e.length, byteStride: v.size, count: v.count, mode: v.mode, ...(v.filter && { filter: v.filter }) } },
  };
  at += e.length + pad.length;
  rawAt += v.count * v.size;
  return view;
});
const bin = Buffer.concat(parts);
let json = JSON.stringify({
  asset: { version: "2.0", generator: "Nexa3D buest-hazirla" },
  extensionsUsed: ["KHR_mesh_quantization", "EXT_meshopt_compression"],
  extensionsRequired: ["KHR_mesh_quantization", "EXT_meshopt_compression"],
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ name: "PortraitBust", mesh: 0 }],
  meshes: [{ name: "PortraitBustMesh", primitives: [{ attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, indices: 3 }] }],
  buffers: [{ byteLength: bin.length }, { byteLength: rawAt, extensions: { EXT_meshopt_compression: { fallback: true } } }],
  bufferViews,
  accessors: [
    { bufferView: 0, componentType: 5122, normalized: true, count, type: "VEC3", min: bounds.map((v) => v[0]), max: bounds.map((v) => v[1]) },
    { bufferView: 1, componentType: 5122, normalized: true, count, type: "VEC3" },
    { bufferView: 2, componentType: 5121, normalized: true, count, type: "VEC4" },
    { bufferView: 3, componentType: 5125, count: small.length, type: "SCALAR" },
  ],
});
const jb = Buffer.from(json);
const jp = Buffer.concat([jb, Buffer.alloc((4 - (jb.length % 4)) % 4, " ")]);
const head = Buffer.alloc(20);
head.write("glTF", 0);
head.writeUInt32LE(2, 4);
head.writeUInt32LE(28 + jp.length + bin.length, 8);
head.writeUInt32LE(jp.length, 12);
head.write("JSON", 16);
const bh = Buffer.alloc(8);
bh.writeUInt32LE(bin.length, 0);
bh.write("BIN\0", 4);
fs.writeFileSync(output, Buffer.concat([head, jp, bh, bin]));
console.log({ "ham üçgen": I.length / 3, üçgen: small.length / 3, köşe: count, "bağıl hata": error.toFixed(6), bayt: fs.statSync(output).size, parçalar: bufferViews.map((v) => v.extensions.EXT_meshopt_compression.byteLength), bounds });
