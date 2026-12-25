/* stickers.js — 스티커 그림 24종을 캔버스로 직접 그리고, 흰 다이컷 테두리와 필름(글리터·홀로·금박)을 입힌다. */
const INK = "#1c2430";
export const SETS = ["fruit", "animal", "space", "snack", "nature", "retro"];
export const FMULT = [1, 2, 4, 10]; // 기본·글리터·홀로그램·금박

const P = (c, d, fill, w = 6, stroke = INK) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (w) { c.lineWidth = w; c.strokeStyle = stroke; c.stroke(p); } };
const E = (c, x, y, rx, ry, fill, w = 6, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
const R = (c, x, y, w, h, r, fill, lw = 6) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
const face = (c, x, y, s = 1, mouth = 1) => {
  E(c, x - 16 * s, y, 5 * s, 6.5 * s, INK, 0); E(c, x + 16 * s, y, 5 * s, 6.5 * s, INK, 0);
  E(c, x - 14.5 * s, y - 2.5 * s, 1.8 * s, 2 * s, "#fff", 0); E(c, x + 17.5 * s, y - 2.5 * s, 1.8 * s, 2 * s, "#fff", 0);
  c.beginPath(); c.lineWidth = 4 * s; c.strokeStyle = INK; if (mouth) c.arc(x, y + 5 * s, 7 * s, 0.25, Math.PI - 0.25); else c.arc(x, y + 14 * s, 5 * s, 0, 7); c.stroke();
};
const shine = (c, d) => P(c, d, null, 7, "rgba(255,255,255,.75)");

export const DESIGNS = [
  ["fruit", "딸기", "Strawberry", (c) => {
    P(c, "M0 78C-40 60-70 14-62-18C-54-46-20-46 0-34C20-46 54-46 62-18C70 14 40 60 0 78Z", "#f2384a");
    for (const [x, y] of [[-36, -8], [-12, -14], [14, -12], [38, -6], [-28, 34], [28, 34], [-10, 54], [12, 54]]) E(c, x, y, 3.2, 5, "#ffe08a", 0);
    P(c, "M0-34C-14-22-34-24-46-34C-32-38-26-46-24-54C-14-50-8-50-4-58L-6-74L8-74L6-56C12-50 18-50 26-54C28-46 34-38 46-34C34-24 14-22 0-34Z", "#3aa655"); face(c, 0, 16);
  }],
  ["fruit", "레몬", "Lemon", (c) => {
    P(c, "M-78 8C-70 2-66-10-58-22C-40-54 30-60 56-24C62-14 70-12 80-10C80 4 72 10 66 20C48 58-24 64-54 32C-60 24-70 20-78 8Z", "#ffd92e");
    P(c, "M10-48C14-70 40-80 60-72C54-52 34-42 10-48Z", "#54b04a"); shine(c, "M-44-14C-38-26-28-32-18-34"); face(c, 0, 4);
  }],
  ["fruit", "수박", "Watermelon", (c) => {
    P(c, "M-80-24C-74 34-40 66 0 66C40 66 74 34 80-24Z", "#2f9e58"); P(c, "M-66-24C-60 24-32 52 0 52C32 52 60 24 66-24Z", "#fff3d6", 0); P(c, "M-58-24C-52 18-28 43 0 43C28 43 52 18 58-24Z", "#ff5a5f", 0);
    P(c, "M-80-24L80-24", null); for (const [x, y] of [[-38, -8], [38, -8], [-22, 28], [22, 28]]) E(c, x, y, 3.5, 6, INK, 0); face(c, 0, 2);
  }],
  ["fruit", "아보카도", "Avocado", (c) => {
    P(c, "M0-80C26-80 30-44 42-20C62 18 44 74 0 74C-44 74-62 18-42-20C-30-44-26-80 0-80Z", "#3f7d3a"); P(c, "M0-66C16-66 20-38 31-14C46 20 32 60 0 60C-32 60-46 20-31-14C-20-38-16-66 0-66Z", "#d9ec8c", 0);
    E(c, 0, 28, 23, 24, "#9a5b32", 5); E(c, -8, 20, 5, 7, "#c98855", 0, 0.5); face(c, 0, -20, 0.8);
  }],
  ["animal", "고양이", "Cat", (c) => {
    P(c, "M-62 10L-66-62L-30-42C-12-48 12-48 30-42L66-62L62 10C62 50 34 68 0 68C-34 68-62 50-62 10Z", "#ff9f43"); P(c, "M-56-46L-54-24L-38-34Z", "#ffd0c2", 0); P(c, "M56-46L54-24L38-34Z", "#ffd0c2", 0);
    P(c, "M-10-42L-8-26M0-44L0-24M10-42L8-26", null, 6, "#c86a17"); E(c, 0, 34, 28, 20, "#fff3e2", 0); face(c, 0, 14, 1.25); P(c, "M-5 24L5 24L0 30Z", "#f2647c", 0);
    P(c, "M-72 24L-44 28M-72 42L-44 38M72 24L44 28M72 42L44 38", null, 4);
  }],
  ["animal", "개구리", "Frog", (c) => {
    P(c, "M-70 20C-74-14-58-26-52-32C-60-62-18-68-14-40C-6-42 6-42 14-40C18-68 60-62 52-32C58-26 74-14 70 20C66 54 36 62 0 62C-36 62-66 54-70 20Z", "#5fc24a");
    for (const s of [-1, 1]) { E(c, s * 33, -40, 15, 15, "#fff", 4); E(c, s * 31, -39, 7, 8, INK, 0); E(c, s * 31 + 2, -42, 2.4, 2.4, "#fff", 0); E(c, s * 48, 16, 10, 7, "#ff9aa8", 0); }
    c.beginPath(); c.lineWidth = 6; c.strokeStyle = INK; c.arc(0, -2, 34, 0.35, Math.PI - 0.35); c.stroke();
  }],
  ["animal", "펭귄", "Penguin", (c) => {
    E(c, -20, 72, 16, 8, "#ffb020", 5); E(c, 20, 72, 16, 8, "#ffb020", 5);
    P(c, "M-54-4C-74 10-76 30-68 40C-60 34-54 26-50 18Z", "#30415f"); P(c, "M54-4C74 10 76 30 68 40C60 34 54 26 50 18Z", "#30415f");
    P(c, "M0-76C44-76 54-34 54 6C54 50 36 70 0 70C-36 70-54 50-54 6C-54-34-44-76 0-76Z", "#30415f"); P(c, "M0-34C12-52 40-46 38-14C48 30 34 60 0 60C-34 60-48 30-38-14C-40-46-12-52 0-34Z", "#fff", 0);
    E(c, -17, -22, 5.5, 7, INK, 0); E(c, 17, -22, 5.5, 7, INK, 0); P(c, "M-11-10L11-10L0 6Z", "#ffb020", 4);
  }],
  ["animal", "문어", "Octopus", (c) => {
    P(c, "M-52-10C-56-90 56-90 52-10C52 10 60 24 76 26C76 46 52 50 42 36C44 58 24 70 14 48C8 66-8 66-14 48C-24 70-44 58-42 36C-52 50-76 46-76 26C-60 24-52 10-52-10Z", "#b565e8");
    E(c, -30, -44, 7, 9, "#d8a6f7", 0); E(c, 34, -36, 5, 6, "#d8a6f7", 0); face(c, 0, -16, 1.2, 0);
  }],
  ["space", "로켓", "Rocket", (c) => {
    P(c, "M-14 48C-18 66-8 74 0 86C8 74 18 66 14 48Z", "#ffb020"); P(c, "M-30 10C-54 20-58 44-54 58L-24 44Z", "#ff5a4e"); P(c, "M30 10C54 20 58 44 54 58L24 44Z", "#ff5a4e");
    P(c, "M0-86C32-62 40-10 26 50L-26 50C-40-10-32-62 0-86Z", "#f4f6fb"); P(c, "M0-86C14-76 24-60 29-44L-29-44C-24-60-14-76 0-86Z", "#ff5a4e"); E(c, 0, -12, 17, 17, "#5ec4f2"); shine(c, "M-8-14C-6-20-2-22 2-22"); P(c, "M-26 32L26 32", null);
  }],
  ["space", "토성", "Saturn", (c) => {
    const ring = () => { c.beginPath(); c.ellipse(0, 0, 86, 27, 0, 0, 7); c.ellipse(0, 0, 58, 12, 0, 0, 7); c.fillStyle = "#ffc94d"; c.fill("evenodd"); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); };
    c.save(); c.rotate(-0.35); ring(); c.restore(); E(c, 0, 0, 48, 48, "#f58b5a");
    c.save(); c.beginPath(); c.arc(0, 0, 45, 0, 7); c.clip(); P(c, "M-60-10C-20-24 20-6 60-30L60-48L-60-34Z", "#ffb98a", 0); c.restore();
    c.save(); c.rotate(-0.35); c.beginPath(); c.rect(-100, 1, 200, 60); c.clip(); ring(); c.restore(); face(c, 0, -14, 0.9);
  }],
  ["space", "별", "Star", (c) => { P(c, "M0-80L24-28L80-20L40 20L50 76L0 50L-50 76L-40 20L-80-20L-24-28Z", "#ffdf3d", 10); shine(c, "M-46-12L-26-16"); face(c, 0, 4, 1.15); }],
  ["space", "비행접시", "UFO", (c) => {
    P(c, "M-26 26L-50 78L50 78L26 26Z", "#d6ff8a", 5); P(c, "M-40-10C-40-64 40-64 40-10Z", "#a5ecff"); E(c, 0, -22, 15, 17, "#6ed36b", 4); E(c, -5, -24, 3, 4.5, INK, 0); E(c, 6, -24, 3, 4.5, INK, 0);
    P(c, "M-82 8C-60-18 60-18 82 8C60 38-60 38-82 8Z", "#8f9bb8"); for (const x of [-48, -16, 16, 48]) E(c, x, 12, 7, 6, "#ffd23a", 4);
  }],
  ["snack", "도넛", "Donut", (c) => {
    E(c, 0, 0, 74, 72, "#e0a059"); P(c, "M-64-4C-66-44-34-64 0-64C36-64 66-42 64-4C62 14 50 8 46 22C42 36 28 26 18 36C8 46-8 34-18 38C-30 42-34 26-46 26C-58 24-62 12-64-4Z", "#ff86b6", 5); E(c, 0, -6, 20, 18, "#fff");
    for (const [x, y, r, k] of [[-46, -20, 0.6, "#fff"], [-28, -44, -0.5, "#5ec4f2"], [6, -50, 0.2, "#ffd92e"], [36, -36, 0.9, "#fff"], [50, -8, -0.3, "#5ec4f2"], [-38, 8, 1, "#ffd92e"], [30, 14, 0.5, "#fff"], [-8, 24, 1.3, "#5ec4f2"]]) E(c, x, y, 7, 3, k, 0, r);
  }],
  ["snack", "아이스크림", "Ice cream", (c) => {
    P(c, "M-36 8L0 86L36 8Z", "#e2a35c"); P(c, "M-24 34L14 58M-10 66L28 28M24 34L-14 58M10 66L-28 28", null, 3, "#a86a2c"); E(c, 22, -10, 30, 28, "#8fe0c0"); E(c, -22, -10, 30, 28, "#ffb3cf"); E(c, 0, -44, 32, 30, "#fff2cf"); E(c, 4, -78, 9, 9, "#f2384a", 5); face(c, 0, -42, 0.9);
  }],
  ["snack", "버블티", "Bubble tea", (c) => {
    P(c, "M10-40L20-84L31-82L22-40Z", "#ff5a4e", 5); P(c, "M-46-40L46-40L34 72C32 80-32 80-34 72Z", "#e8b98a"); P(c, "M-46-40L46-40L43-12L-43-12Z", "#fff3e0", 0); R(c, -54, -50, 108, 16, 8, "#fff");
    for (const [x, y] of [[-22, 62], [-6, 66], [10, 62], [24, 64], [-14, 50], [4, 50], [20, 48]]) E(c, x, y, 7, 7, "#4a2b22", 0); P(c, "M-46-34L-34 72C-32 80 32 80 34 72L46-34", null); face(c, 0, 10);
  }],
  ["snack", "피자", "Pizza", (c) => {
    P(c, "M-66-40C-30-66 30-66 66-40L4 80C2 84-2 84-4 80Z", "#ffcf4a"); P(c, "M-70-34C-78-52-60-58-44-64C-16-74 16-74 44-64C60-58 78-52 70-34C30-56-30-56-70-34Z", "#d98b45"); E(c, -26, -26, 12, 11, "#e5453b", 4); E(c, 28, -26, 12, 11, "#e5453b", 4); E(c, 2, 44, 10, 9, "#e5453b", 4); face(c, 0, 2, 0.95);
  }],
  ["nature", "버섯", "Mushroom", (c) => {
    P(c, "M-28 6L-32 58C-32 76 32 76 32 58L28 6Z", "#fff1dc"); P(c, "M-76 10C-76-46-36-72 0-72C36-72 76-46 76 10C50 24-50 24-76 10Z", "#ef4444"); E(c, -36, -22, 13, 12, "#fff", 0); E(c, 6, -46, 12, 10, "#fff", 0); E(c, 42, -16, 14, 13, "#fff", 0); E(c, -4, -2, 9, 7, "#fff", 0); face(c, 0, 38, 0.95);
  }],
  ["nature", "선인장", "Cactus", (c) => {
    P(c, "M-24 34L-24 8C-60 8-66-10-62-34C-58-46-42-44-42-32C-42-18-38-14-24-14L-24-48C-24-80 24-80 24-48L24-2C38-2 42-6 42-20C42-34 60-34 62-20C64 8 54 20 24 20L24 34Z", "#4cb56a"); P(c, "M-40 32L40 32L32 78L-32 78Z", "#f07b4a"); E(c, 0, -74, 12, 10, "#ff86b6", 5); face(c, 0, -26, 0.8);
  }],
  ["nature", "무지개", "Rainbow", (c) => {
    c.beginPath(); c.arc(0, 26, 48, Math.PI, 0); c.lineWidth = 72; c.lineCap = "butt"; c.strokeStyle = INK; c.stroke();
    [["#ff5a5f", 73], ["#ffb020", 61], ["#ffe34d", 49], ["#5fc97a", 37], ["#5ab4f5", 24]].forEach(([k, r]) => { c.beginPath(); c.arc(0, 26, r, Math.PI, 0); c.lineWidth = 13; c.strokeStyle = k; c.stroke(); }); c.lineCap = "round";
    for (const s of [-1, 1]) { const x = s * 46; P(c, `M${x - 28} 54C${x - 44} 34 ${x - 26} 16 ${x - 12} 24C${x - 6} 4 ${x + 18} 8 ${x + 16} 24C${x + 40} 22 ${x + 40} 54 ${x + 24} 54Z`, "#fff"); }
  }],
  ["nature", "꽃", "Flower", (c) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 - 0.5; E(c, Math.cos(a) * 46, Math.sin(a) * 46, 32, 26, i % 2 ? "#ffd9ec" : "#fff", 6, a); } E(c, 0, 0, 34, 34, "#ffc72e"); face(c, 0, -2); }],
  ["retro", "카세트", "Cassette", (c) => {
    R(c, -82, -54, 164, 108, 12, "#22b8b0"); R(c, -66, -42, 132, 62, 8, "#fff6dc", 5); P(c, "M-60-28L60-28", null, 8, "#ff5a4e"); R(c, -48, -16, 96, 30, 15, INK, 0); E(c, -30, -1, 11, 11, "#fff", 0); E(c, 30, -1, 11, 11, "#fff", 0); E(c, -30, -1, 4, 4, INK, 0); E(c, 30, -1, 4, 4, INK, 0); P(c, "M-48 54L-38 30L38 30L48 54Z", "#148a84", 5);
  }],
  ["retro", "게임패드", "Gamepad", (c) => {
    P(c, "M-44-38L44-38C72-38 86 20 82 42C76 62 54 52 40 28L-40 28C-54 52-76 62-82 42C-86 20-72-38-44-38Z", "#7a6cf0"); P(c, "M-50-20L-38-20L-38-10L-28-10L-28 2L-38 2L-38 12L-50 12L-50 2L-60 2L-60-10L-50-10Z", "#fff", 4); E(c, 34, 4, 8, 8, "#ffd23a", 4); E(c, 54, -10, 8, 8, "#ff5a4e", 4); R(c, -14, -8, 11, 6, 3, INK, 0); R(c, 4, -8, 11, 6, 3, INK, 0);
  }],
  ["retro", "라디오", "Boombox", (c) => {
    P(c, "M-54-30L-54-62C-54-72 54-72 54-62L54-30", null, 9); R(c, -84, -38, 168, 92, 12, "#ff6f3c"); E(c, -48, 12, 27, 27, "#2b3242"); E(c, 48, 12, 27, 27, "#2b3242"); E(c, -48, 12, 11, 11, "#ffd23a", 0); E(c, 48, 12, 11, 11, "#ffd23a", 0); R(c, -18, -4, 36, 26, 5, "#bfeeff", 5); R(c, -70, -30, 90, 10, 4, "#fff", 0); E(c, 40, -25, 5, 5, "#fff", 0); E(c, 58, -25, 5, 5, "#fff", 0); R(c, -16, 32, 32, 10, 4, "#fff", 0);
  }],
  ["retro", "번개", "Bolt", (c) => { P(c, "M22-84L-52 12L-10 12L-26 84L54-18L10-18Z", "#ffe23d", 10); P(c, "M12-58L-28-4", null, 7, "rgba(255,255,255,.85)"); }],
];
export const N = DESIGNS.length, AI = 99;
export let custom = null;
/** AI가 설계한 도형 목록을 25번째 도안으로 등록 */
export function setCustom(d) { custom = d; for (const k of [...cache.keys()]) if (k.startsWith("99|")) cache.delete(k); }
export const setOf = (d) => (d === AI ? (SETS.includes(custom?.set) ? custom.set : "retro") : DESIGNS[d][0]);
export const nameOf = (d, lang) => (d === AI ? custom?.name || "AI" : DESIGNS[d][lang === "en" ? 2 : 1]);

const num = (v, a, b, d = 0) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
function drawCustom(c) {
  for (const s of (custom?.shapes || []).slice(0, 40)) {
    const x = num(s.x, -85, 85), y = num(s.y, -85, 85), w = num(s.w, 2, 170, 40), h = num(s.h, 2, 170, 40), col = /^#[0-9a-f]{3,8}$/i.test(s.color || "") ? s.color : "#ffd23a", lw = s.outline === false ? 0 : 5;
    c.save(); c.translate(x, y); c.rotate((num(s.rotate, -360, 360) * Math.PI) / 180);
    if (s.type === "rect") R(c, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.2, col, lw);
    else if (s.type === "triangle") P(c, `M0 ${-h / 2}L${w / 2} ${h / 2}L${-w / 2} ${h / 2}Z`, col, lw);
    else if (s.type === "star") { let d = ""; for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? 0.45 : 1; d += (i ? "L" : "M") + (Math.cos(a) * w * q) / 2 + " " + (Math.sin(a) * h * q) / 2; } P(c, d + "Z", col, lw); }
    else E(c, 0, 0, w / 2, h / 2, col, lw);
    c.restore();
  }
}

const cache = new Map();
const mk = (n) => { const c = document.createElement("canvas"); c.width = c.height = n; return c; };
/** 다이컷 스티커 캔버스(256px)와 32×32 모양 마스크 */
export function sticker(d, f) {
  const key = d + "|" + f; if (cache.has(key)) return cache.get(key);
  const S = 256, art = mk(S), a = art.getContext("2d");
  a.translate(S / 2, S / 2); a.scale(1.12, 1.12); a.lineJoin = a.lineCap = "round"; (d === AI ? drawCustom : DESIGNS[d][3])(a); a.setTransform(1, 0, 0, 1, 0, 0);
  let seed = d * 97 + 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (f === 1) { a.globalCompositeOperation = "source-atop"; for (let i = 0; i < 420; i++) { a.fillStyle = ["rgba(255,255,255,.9)", "rgba(255,240,170,.8)", "rgba(190,240,255,.8)"][i % 3]; const r = 0.8 + rnd() * 2.4; a.save(); a.translate(rnd() * S, rnd() * S); a.rotate(rnd() * 3); a.fillRect(-r, -r, r * 2, r * 2); a.restore(); } }
  if (f === 3) { // 금박: 밝기를 금색 계단으로 바꾸고 사선 광택을 얹는다
    const im = a.getImageData(0, 0, S, S), p = im.data; for (let i = 0; i < p.length; i += 4) { const l = Math.min(1, ((p[i] * 0.4 + p[i + 1] * 0.42 + p[i + 2] * 0.18) / 255) * 1.15), k = l < 0.25 ? 0 : 0.35 + l * 0.65, x = (i / 4) % S, y = i / 4 / S, sh = Math.max(0, 1 - Math.abs(((x + y) % 150) - 75) / 26) * 0.35 * k; p[i] = 96 + (255 - 96) * k; p[i + 1] = 58 + (214 - 58) * k + sh * 60; p[i + 2] = 8 + (70 - 8) * k + sh * 330; } a.putImageData(im, 0, 0); }
  // 테두리: 실루엣을 사방으로 밀어 굵게 만든 뒤 그림을 얹는다
  const sil = mk(S), s = sil.getContext("2d"); s.drawImage(art, 0, 0); s.globalCompositeOperation = "source-in"; s.fillStyle = f === 3 ? "#ffe9a0" : "#ffffff"; s.fillRect(0, 0, S, S);
  const out = mk(S), o = out.getContext("2d");
  for (let i = 0; i < 40; i++) { const an = (i / 40) * Math.PI * 2; o.drawImage(sil, Math.cos(an) * 12, Math.sin(an) * 12); } o.drawImage(sil, 0, 0);
  if (f === 2) { o.globalCompositeOperation = "source-atop"; const g = o.createLinearGradient(0, 0, S, S); ["#ffb3df", "#b5ecff", "#d3ffbf", "#fff09c", "#d3bbff", "#ffb3df"].forEach((k, i) => g.addColorStop(i / 5, k)); o.fillStyle = g; o.fillRect(0, 0, S, S); o.globalCompositeOperation = "source-over"; }
  o.drawImage(art, 0, 0);
  if (f === 2) { o.globalCompositeOperation = "source-atop"; const g = o.createLinearGradient(0, S, S, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `hsla(${i * 90},95%,70%,.28)`); o.fillStyle = g; o.fillRect(0, 0, S, S); }
  const m = mk(32), mc = m.getContext("2d", { willReadFrequently: true }); mc.drawImage(out, 0, 0, 32, 32); const px = mc.getImageData(0, 0, 32, 32).data, mask = new Uint8Array(1024);
  for (let i = 0; i < 1024; i++) if (px[i * 4 + 3] > 110) mask[i] = 1;
  const res = { canvas: out, mask, url: null }; cache.set(key, res); return res;
}
export const urlOf = (d, f) => { const s = sticker(d, f); return (s.url ||= s.canvas.toDataURL()); };
