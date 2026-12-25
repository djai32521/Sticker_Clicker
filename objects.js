/* objects.js — 꾸밀 물건 5종(텀블러·노트북·스케이트보드·캐리어·캠핑카)을 Three.js 기본 도형으로 직접 만든다.
 * body = 스티커가 붙는 메시(그룹 좌표계와 일치), ok(p,n) = 붙일 수 있는 면인지 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
const add = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 4, r);
const cyl = (a, b, h, n = 40) => new THREE.CylinderGeometry(a, b, h, n);

function tumbler() {
  const g = new THREE.Group();
  const pts = [[0.55, -1.38], [0.62, -1.34], [0.72, 0.9], [0.74, 1.0]].map(([x, y]) => new THREE.Vector2(x, y)), fine = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 8; k++) fine.push(pts[i].clone().lerp(pts[i + 1], k / 8)); fine.push(pts.at(-1));
  const body = add(g, new THREE.LatheGeometry(fine, 72), M("#ffd6c9", { roughness: 0.35, side: THREE.DoubleSide }));
  add(g, cyl(0.55, 0.5, 0.06), M("#2b3340"), 0, -1.4); add(g, cyl(0.77, 0.77, 0.16), M("#2b3340"), 0, 1.08); add(g, cyl(0.66, 0.74, 0.12), M("#3a4454"), 0, 1.21);
  add(g, cyl(0.07, 0.07, 1.1, 20), M("#ff5a3c"), 0.25, 1.65, 0, 0, 0, -0.12);
  return { g, body, r: 0.42, ok: (p, n) => Math.abs(n.y) < 0.5 && p.y > -1.33 && p.y < 0.98, dist: 7.4, yaw: 0, pitch: 0.12 };
}
function laptop() {
  const g = new THREE.Group();
  const lid = box(3.7, 2.45, 0.12, 0.06); lid.translate(0, 0.25, 0); const body = add(g, lid, M("#aebdca", { metalness: 0.35, roughness: 0.38 }));
  add(g, new THREE.PlaneGeometry(3.45, 2.2), M("#121a26", { emissive: "#123a55", emissiveIntensity: 0.7 }), 0, 0.25, -0.066, 0, Math.PI);
  add(g, box(3.7, 0.13, 2.4, 0.05), M("#9fafbd", { metalness: 0.35, roughness: 0.4 }), 0, -1.05, -1.18); add(g, cyl(0.06, 0.06, 3.2, 16), M("#5e6c78"), 0, -1.0, 0, 0, 0, Math.PI / 2);
  for (let r = 0; r < 5; r++) for (let k = 0; k < 12; k++) add(g, new THREE.BoxGeometry(0.22, 0.03, 0.18), M("#2b3340"), -1.43 + k * 0.26, -0.98, -0.4 - r * 0.23);
  return { g, body, r: 0.4, ok: (p, n) => n.z > 0.8, dist: 8.2, yaw: 0.28, pitch: 0.1 };
}
function board() {
  const g = new THREE.Group(), W = 0.62, L = 2.15, geo = new THREE.BoxGeometry(W * 2, L * 2, 0.1, 16, 64, 1), a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) { let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const e = Math.max(0, Math.abs(y) - (L - W)) / W; x *= Math.sqrt(Math.max(0.0004, 1 - e * e)); z -= Math.max(0, Math.abs(y) - 1.35) ** 2 * 0.75; z -= x * x * 0.22; a.setXYZ(i, x, y, z); }
  geo.computeVertexNormals(); const body = add(g, geo, M("#f2c26b", { roughness: 0.45 }));
  for (const s of [-1, 1]) { add(g, box(0.34, 0.42, 0.1, 0.03), M("#5a6572", { metalness: 0.6 }), 0, s * 1.18, 0.09); add(g, cyl(0.055, 0.055, 1.1, 14), M("#8a95a1", { metalness: 0.7 }), 0, s * 1.18, 0.27, 0, 0, Math.PI / 2); add(g, box(0.5, 0.16, 0.2, 0.05), M("#5a6572", { metalness: 0.6 }), 0, s * 1.18, 0.21);
    for (const t of [-1, 1]) add(g, cyl(0.2, 0.2, 0.24, 28), M("#ff5a3c", { roughness: 0.4 }), t * 0.52, s * 1.18, 0.29, 0, 0, Math.PI / 2); }
  return { g, body, r: 0.33, ok: (p, n) => n.z > 0.35 && !(Math.abs(Math.abs(p.y) - 1.18) < 0.24 && Math.abs(p.x) < 0.24), dist: 8.6, yaw: 0.3, pitch: 0.05 };
}
function suitcase() {
  const g = new THREE.Group(), geo = new RoundedBoxGeometry(2.1, 2.9, 1.0, 6, 0.22); const body = add(g, geo, M("#3fa7d6", { roughness: 0.4 }));
  add(g, new RoundedBoxGeometry(2.13, 2.93, 0.06, 5, 0.03), M("#26323f"));
  for (const x of [-0.42, 0.42]) add(g, cyl(0.045, 0.045, 0.85, 14), M("#b9c3cc", { metalness: 0.7, roughness: 0.3 }), x, 1.8, 0); add(g, box(1.05, 0.15, 0.2, 0.06), M("#26323f"), 0, 2.24, 0);
  for (const x of [-0.78, 0.78]) for (const z of [-0.32, 0.32]) add(g, cyl(0.13, 0.13, 0.12, 24), M("#26323f"), x, -1.56, z, 0, 0, Math.PI / 2);
  return { g, body, r: 0.44, ok: (p, n) => n.y > -0.5 && Math.abs(p.z) > 0.05, dist: 9.2, yaw: 0.5, pitch: 0.18 };
}
function camper() {
  const g = new THREE.Group(), s = new THREE.Shape();
  s.moveTo(-1.95, -0.75); s.lineTo(1.9, -0.75); s.quadraticCurveTo(2.08, -0.7, 2.05, -0.3); s.quadraticCurveTo(2.02, 0.12, 1.86, 0.25); s.quadraticCurveTo(1.72, 0.95, 1.4, 1.05); s.lineTo(-1.75, 1.05); s.quadraticCurveTo(-2.05, 1.0, -2.05, 0.7); s.lineTo(-2.08, -0.55); s.quadraticCurveTo(-2.08, -0.75, -1.95, -0.75);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 4, curveSegments: 10 }); geo.translate(0, 0, -0.75);
  const body = add(g, geo, M("#fff3dd", { roughness: 0.35 })), glass = M("#7fc6de", { roughness: 0.12, metalness: 0.2 }), dark = M("#26323f"), red = M("#ff5a3c", { roughness: 0.4 });
  const wins = [];
  for (const z of [-1, 1]) for (const [x, w] of [[-1.35, 0.78], [-0.35, 0.86], [0.75, 0.86]]) { add(g, box(w + 0.1, 0.62, 0.04, 0.02), red, x, 0.52, z * 0.86); add(g, box(w, 0.52, 0.06, 0.02), glass, x, 0.52, z * 0.865); wins.push([x, w / 2 + 0.05]); }
  add(g, box(0.05, 0.6, 1.36, 0.02), glass, 1.885, 0.62, 0, 0, 0, 0.36); add(g, box(0.05, 0.5, 1.1, 0.02), glass, -2.14, 0.45, 0);
  for (const z of [-1, 1]) { for (const x of [-1.2, 1.25]) { add(g, cyl(0.4, 0.4, 0.22, 36), dark, x, -0.8, z * 0.86, Math.PI / 2); add(g, cyl(0.2, 0.2, 0.25, 28), M("#e8eef2", { metalness: 0.5 }), x, -0.8, z * 0.86, Math.PI / 2); } add(g, new THREE.SphereGeometry(0.15, 20, 14), M("#ffe9a0", { emissive: "#ffcf55", emissiveIntensity: 0.6 }), 2.08, -0.22, z * 0.55); }
  add(g, box(4.3, 0.14, 1.86, 0.04), red, 0, -0.8); add(g, box(2.3, 0.1, 1.2, 0.04), M("#c98b52"), -0.4, 1.22); add(g, box(0.9, 0.28, 0.7, 0.06), M("#3aa27a"), -0.9, 1.4); add(g, box(0.6, 0.22, 0.6, 0.06), red, 0.1, 1.38);
  const onWin = (p) => Math.abs(p.z) > 0.7 && p.y > 0.2 && p.y < 0.84 && wins.some(([x, w]) => Math.abs(p.x - x) < w), onWheel = (p) => Math.abs(p.z) > 0.6 && [-1.2, 1.25].some((x) => Math.hypot(p.x - x, p.y + 0.8) < 0.42);
  return { g, body, r: 0.4, ok: (p, n) => n.y > -0.4 && p.y > -0.68 && n.y < 0.75 && !onWin(p) && !onWheel(p) && !(p.x > 1.7 && p.y > 0.32) && !(p.x < -2.05 && p.y > 0.2 && Math.abs(p.z) < 0.55), dist: 9.6, yaw: 0.45, pitch: 0.12 };
}
export const OBJECTS = [tumbler, laptop, board, suitcase, camper];

/** 표면 표본점: 넓이 비례 무작위(시드 고정) → 덮은 비율과 보이는 비율을 센다 */
export function samples(o, n = 900) {
  const geo = o.body.geometry.index ? o.body.geometry.toNonIndexed() : o.body.geometry, P = geo.attributes.position, NN = geo.attributes.normal, cum = []; let tot = 0, seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); tot += b.cross(c).length(); cum.push(tot); }
  const out = [];
  for (let t = 0; out.length < n && t < n * 30; t++) {
    const x = rnd() * tot; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; cum[m] < x ? (lo = m + 1) : (hi = m); }
    let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, i = lo * 3, p = new THREE.Vector3(), q = new THREE.Vector3();
    for (const [k, s] of [[0, w], [1, u], [2, v]]) { p.addScaledVector(a.fromBufferAttribute(P, i + k), s); q.addScaledVector(a.fromBufferAttribute(NN, i + k), s); } q.normalize();
    if (o.ok(p, q)) out.push({ p, n: q });
  }
  return out;
}
