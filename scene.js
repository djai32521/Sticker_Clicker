/* scene.js — 3D 작업대: 물건 회전, 스티커 데칼(DecalGeometry), 덮은 비율·보이는 비율 계산 */
import * as THREE from "three";
import { DecalGeometry } from "three/addons/geometries/DecalGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { OBJECTS, samples } from "./objects.js";
import { sticker } from "./stickers.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 1, 40), root = new THREE.Group(); scene.add(root);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42;
  scene.add(new THREE.HemisphereLight("#ffffff", "#8fb8a8", 0.9)); const key = new THREE.DirectionalLight("#fff6e6", 1.25); key.position.set(3, 5, 6); scene.add(key);
  const sc = document.createElement("canvas"); sc.width = sc.height = 128; const sx = sc.getContext("2d"), gr = sx.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(4,30,24,.55)"); gr.addColorStop(1, "rgba(4,30,24,0)"); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  const T = { yaw: 0, pitch: 0.1, vyaw: 0, tyaw: null, zoom: 1, dirty: true, obj: null, idx: -1, pts: [], placed: [], decals: [], stats: { cov: 0, vis: [], near: [] } };
  const texs = new Map(), tex = (d, f) => { const s = sticker(d, f), k = s.canvas; if (!texs.has(k)) { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texs.set(k, t); } return texs.get(k); };
  function material(d, f) {
    const m = new THREE.MeshStandardMaterial({ map: tex(d, f), transparent: true, alphaTest: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, roughness: [0.42, 0.3, 0.22, 0.28][f], metalness: [0, 0.05, 0.1, 0.15][f] });
    if (f === 2) { // 홀로그램: 보는 각도에 따라 무지개색이 흐른다
      m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nfloat hh=dot(normalize(vViewPosition),normal)*4.0+vMapUv.x*1.3+vMapUv.y*.9;totalEmissiveRadiance+=(.5+.5*cos(6.2831*(hh+vec3(0.,.33,.67))))*.30-.08;"); };
      m.customProgramCacheKey = () => "holo";
    }
    return m;
  }
  /** 스티커 축: 위쪽은 되도록 화면 위를 향하게 */
  function axes(n, a) { const up = Math.abs(n.y) > 0.92 ? V(0, 0, -1) : V(0, 1, 0), y0 = up.addScaledVector(n, -up.dot(n)).normalize(), x0 = V().crossVectors(y0, n), c = Math.cos(a), s = Math.sin(a); return [x0.clone().multiplyScalar(c).addScaledVector(y0, s), y0.clone().multiplyScalar(c).addScaledVector(x0, -s)]; }
  function decal(s, order) {
    const n = V(...s.n), p = V(...s.p), [x, y] = axes(n, s.a), q = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, n));
    root.rotation.set(0, 0, 0); root.updateMatrixWorld(true);
    let geo = new DecalGeometry(T.obj.body, p, q, V(s.r * 2, s.r * 2, s.r * 1.5));
    const N = geo.attributes.normal, keep = [], v = V(); for (let i = 0; i < N.count; i += 3) if (v.fromBufferAttribute(N, i).dot(n) > 0.05) keep.push(i, i + 1, i + 2); // 뒷면 삼각형 제거
    geo.setIndex(keep); const m = new THREE.Mesh(geo, material(s.d, s.f)); m.renderOrder = 10 + order; pose(); return m;
  }
  const pose = () => { root.rotation.set(T.pitch, T.yaw, 0, "XYZ"); root.updateMatrixWorld(true); };
  function inside(s, p, n) { const N = V(...s.n); if (n.dot(N) < 0.05) return false; const d = p.clone().sub(V(...s.p)); if (Math.abs(d.dot(N)) > s.r * 0.75) return false; const [x, y] = s.ax || (s.ax = axes(N, s.a)), u = d.dot(x) / s.r, v = d.dot(y) / s.r; if (Math.abs(u) >= 1 || Math.abs(v) >= 1) return false; return !!sticker(s.d, s.f).mask[((16 - v * 16) | 0) * 32 + ((u * 16 + 16) | 0)]; }
  function recount() {
    const own = new Int16Array(T.pts.length).fill(-1), tot = T.placed.map(() => 0), see = T.placed.map(() => 0);
    T.placed.forEach((s, j) => T.pts.forEach((q, i) => { if (inside(s, q.p, q.n)) { tot[j]++; own[i] = j; } }));
    let c = 0; for (const o of own) if (o >= 0) { see[o]++; c++; } T.stats = { cov: T.pts.length ? c / T.pts.length : 0, vis: tot.map((t, j) => (t ? see[j] / t : 1)) };
  }
  function drop(m) { root.remove(m); m.geometry.dispose(); m.material.dispose(); }
  const order = () => T.decals.forEach((m, i) => (m.renderOrder = 10 + i));
  const cacheO = new Map();
  T.load = (idx, placed) => {
    T.decals.forEach(drop); T.decals = []; if (T.obj) root.remove(T.obj.g);
    if (!cacheO.has(idx)) { const o = OBJECTS[idx](); cacheO.set(idx, [o, samples(o)]); }
    [T.obj, T.pts] = cacheO.get(idx); T.idx = idx; T.placed = placed; root.add(T.obj.g); T.yaw = T.obj.yaw; T.pitch = T.obj.pitch; T.vyaw = 0; T.tyaw = null; T.zoom = 1;
    const bb = new THREE.Box3().setFromObject(T.obj.g); shadow.position.y = bb.min.y - 0.02; T.midY = (bb.min.y + bb.max.y) / 2; T.hx = Math.hypot(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2; T.hy = (bb.max.y - bb.min.y) / 2;
    pose(); placed.forEach((s, i) => { const m = decal(s, i); T.decals.push(m); root.add(m); }); recount(); T.resize();
  };
  T.add = (s) => { T.placed.push(s); const m = decal(s, T.placed.length); T.decals.push(m); root.add(m); order(); recount(); T.dirty = true; };
  T.remove = (i) => { const [s] = T.placed.splice(i, 1); drop(T.decals.splice(i, 1)[0]); order(); recount(); T.dirty = true; return s; };
  const ray = new THREE.Raycaster();
  /** 화면 좌표 → 물건 표면(그룹 좌표). 창문처럼 앞을 가리는 부품이 있으면 blocked */
  T.hit = (cx, cy) => {
    const b = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2), cam);
    const h = ray.intersectObject(T.obj.g, true)[0]; if (!h) return null; if (h.object !== T.obj.body) return { blocked: true };
    const p = root.worldToLocal(h.point.clone()), n = h.normal ? h.normal.clone() : h.face.normal.clone(); if (h.object.material.side === THREE.DoubleSide && n.clone().transformDirection(root.matrixWorld).dot(ray.ray.direction) > 0) n.negate();
    return { p, n: n.normalize(), blocked: !T.obj.ok(p, n) };
  };
  /** 손가락은 가장자리를 살짝 벗어나기 쉬우므로 가까운 붙일 수 있는 자리로 보정 */
  T.hitNear = (x, y) => { const h = T.hit(x, y); if (h && !h.blocked) return h; for (const r of [7, 14, 22]) for (let a = 0; a < 8; a++) { const q = T.hit(x + Math.cos(a * 0.785) * r, y + Math.sin(a * 0.785) * r); if (q && !q.blocked) return q; } return h; };
  T.pick = (h) => { for (let j = T.placed.length - 1; j >= 0; j--) if (inside(T.placed[j], h.p, h.n)) return j; return -1; };
  const ghost = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, depthTest: false, side: THREE.DoubleSide })); ghost.renderOrder = 999; ghost.visible = false; root.add(ghost);
  T.ghost = (h, s) => {
    const on = !!(h && h.p && !h.blocked && s); if (!on && !ghost.visible) return; ghost.visible = on; T.dirty = true; if (!on) return;
    const [x, y] = axes(h.n, s.a); ghost.material.map = tex(s.d, s.f); ghost.material.needsUpdate = true; ghost.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, h.n)); ghost.scale.setScalar(s.r); ghost.position.copy(h.p).addScaledVector(h.n, 0.03);
  };
  T.screen = (p) => { const v = root.localToWorld(V(...p)).project(cam), b = canvas.getBoundingClientRect(); return [b.left + ((v.x + 1) / 2) * b.width, b.top + ((1 - v.y) / 2) * b.height]; };
  T.resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h;
    const tan = Math.tan((cam.fov * Math.PI) / 360), need = Math.max((T.hy || 1.5) * 1.14 / tan, ((T.hx || 1.5) * 1.02) / (tan * cam.aspect)) + (T.hx || 1) * 0.55; cam.position.set(0, T.midY || 0, need / T.zoom); cam.lookAt(0, T.midY || 0, 0); cam.updateProjectionMatrix(); T.dirty = true;
  };
  T.frame = (dt) => {
    if (T.tyaw !== null) { const d = T.tyaw - T.yaw; T.yaw += d * Math.min(1, dt * 9); if (Math.abs(d) < 0.004) T.tyaw = null; T.dirty = true; }
    else if (Math.abs(T.vyaw) > 0.02) { T.yaw += T.vyaw * dt; T.vyaw *= Math.exp(-dt * 4); T.dirty = true; }
    if (T.dirty) { pose(); renderer.render(scene, cam); T.dirty = false; }
  };
  T.snap = (w = 480, h = 360) => { // 출고 기념사진
    const v = ghost.visible; ghost.visible = false; T.yaw = T.obj.yaw; T.pitch = T.obj.pitch; pose(); const a = cam.aspect, z = cam.position.z; renderer.setPixelRatio(1); renderer.setSize(w, h, false); cam.aspect = w / h;
    const tan = Math.tan((cam.fov * Math.PI) / 360); cam.position.z = Math.max((T.hy * 1.12) / tan, (T.hx * 0.95) / (tan * cam.aspect)) + T.hx * 0.5; cam.updateProjectionMatrix(); renderer.render(scene, cam);
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = "#1d7d66"; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(255,255,255,.16)"; for (let i = 0; i < w; i += 30) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } x.drawImage(canvas, 0, 0, w, h);
    ghost.visible = v; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); cam.aspect = a; cam.position.z = z; T.resize(); return c.toDataURL("image/jpeg", 0.82);
  };
  new ResizeObserver(T.resize).observe(canvas); return T;
}
