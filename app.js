/* 스티커 클리커 — 두드려 뽑고, 3D 물건에 붙이고, 수입으로 프레스를 강화하는 클리커 게임.
 * Gemini(선택): ① 말로 스티커 도안 설계(도형 JSON) ② 새 의뢰 쓰기 ③ 출고 사진 한 줄 평. 키가 없어도 전부 플레이할 수 있다. */
import { $, $$, DEMO, S, initCore, t, esc, setupChrome, toast, gemini, langName, tone, noise, store } from "./core.js";
import { SETS, FMULT, N, AI, sticker, urlOf, setOf, nameOf, setCustom, custom } from "./stickers.js";
import { createScene } from "./scene.js";

initCore("stickerclick");
const T = createScene($("#cv")), rnd = Math.random, now = () => performance.now();
const NEED = [9, 26, 64, 140, 280], GOAL = [0.35, 0.42, 0.45, 0.42, 0.4], WISH = [["fruit", 3], ["space", 4], ["retro", 4], ["animal", 6], ["nature", 7]], TRAY = 8;
const UP = { power: [16, 2.05, 12], auto: [35, 2.1, 12], ink: [50, 2.3, 10], film: [80, 2.6, 8], blade: [120, 3.4, 5] };
const fresh = () => ({ v: 1, idx: 0, coins: 0, earned: 0, time: 0, taps: 0, gauge: 0, next: null, tray: [], up: { power: 0, auto: 0, ink: 0, film: 0, blade: 0 }, placed: [[], [], [], [], []], stars: [], pics: [], bonusFilm: 0, count: 0, die: "", orders: [], ai: null, done: false });
let G = fresh(), F = { idx: 0, placed: [[], [], [], [], []], d: 0, f: 0, size: 1 }, mode = "menu", sel = -1, angle = 0, fever = 0, feverT = 0, tab = "shop", paused = true, lastPlaced = -1, autoAcc = 0, uiT = 0;
const album = new Set(store.get("album", []));
const fmt = (n) => { n = Math.floor(n); return n < 1e4 ? n.toLocaleString() : n < 1e6 ? (n / 1e3).toFixed(1) + "K" : n < 1e9 ? (n / 1e6).toFixed(2) + "M" : (n / 1e9).toFixed(2) + "B"; };
const clock = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const save = () => { if (mode === "play" && !G.done) store.set("save", G); if (mode === "free") store.set("free", F); };

/* ---------- 프레스 ---------- */
function roll() {
  const pool = [...Array(N).keys()]; if (custom) pool.push(AI, AI);
  let c = pool; if (G.die && rnd() < 0.6) c = pool.filter((d) => setOf(d) === G.die);
  const L = G.up.film, r = rnd(), g = 0.008 + L * 0.009, h = g + 0.03 + L * 0.02, l = h + 0.1 + L * 0.03;
  return { d: c[Math.floor(rnd() * c.length)], f: r < g ? 3 : r < h ? 2 : r < l ? 1 : 0, k: [0.88, 1, 1, 1.18][Math.floor(rnd() * 4)] };
}
const need = () => NEED[G.idx];
function push(n, coins) {
  if (G.tray.length >= TRAY) { earn(coins); return false; }
  G.gauge += n; earn(coins);
  while (G.gauge >= need() && G.tray.length < TRAY) {
    G.gauge -= need(); G.tray.push(G.next); const k = G.next.d === AI ? null : G.next.d + "|" + G.next.f; if (k && !album.has(k)) { album.add(k); store.set("album", [...album]); }
    tone(G.next.f ? [[660, 0.07], [880, 0.07], [1320 + G.next.f * 200, 0.16]] : [[520, 0.06], [780, 0.1]]); G.next = roll(); if (sel < 0) select(0); drawTray(); drawNext(true);
  }
  if (G.tray.length >= TRAY) G.gauge = Math.min(G.gauge, need() * 0.99);
  return true;
}
const earn = (c) => { G.coins += c; G.earned += c; };
function tap(x, y) {
  if (paused || mode !== "play") return; const m = feverT > 0 ? 3 : 1, p = (1 + G.up.power) * m; G.taps++;
  if (feverT <= 0) { fever = Math.min(1, fever + 0.03); if (fever >= 1) { feverT = 8; $("#board").classList.add("hot"); toast(t("feverOn")); tone([[523, 0.08], [659, 0.08], [784, 0.08], [1046, 0.2]], "square", 0.1); } }
  const ok = push(p, p); noise(0.05, 0.25, 500 + rnd() * 200); pop("+" + p, x, y); if (!ok && G.taps % 6 === 0) toast(t("full")); hud();
}
function pop(s, x, y) { const e = document.createElement("span"); e.className = "pop"; e.textContent = s; e.style.left = x + (rnd() - 0.5) * 50 + "px"; e.style.top = y - 20 + "px"; $("#pops").append(e); setTimeout(() => e.remove(), 800); }

/* ---------- 수입 ---------- */
function detail(list, vis, i) {
  const s = list[i]; let near = 0; for (let j = 0; j < list.length; j++) if (j !== i && setOf(list[j].d) === setOf(s.d) && Math.hypot(s.p[0] - list[j].p[0], s.p[1] - list[j].p[1], s.p[2] - list[j].p[2]) < (s.r + list[j].r) * 1.05) near++;
  near = Math.min(3, near); return { near, inc: 0.18 * (1 + G.idx * 0.7) * FMULT[s.f] * (s.r / 0.4) ** 2 * (vis[i] ?? 1) * (1 + near * 0.25) * 1.25 ** G.up.ink };
}
let curInc = 0;
function income() { curInc = 0; T.placed.forEach((_, i) => (curInc += detail(T.placed, T.stats.vis, i).inc)); }
const rate = () => curInc + (G.past || 0);
function order() { return G.orders[G.idx] || { ...t("orders")[G.idx], set: WISH[G.idx][0], n: WISH[G.idx][1] }; }
function goals() {
  const o = order(), cov = T.stats.cov, c = T.placed.filter((s) => setOf(s.d) === o.set).length, v = T.stats.vis, m = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
  return { cov, c, vis: m, ok: [cov >= GOAL[G.idx], c >= o.n, v.length >= 3 && m >= 0.88], o };
}

/* ---------- 화면 ---------- */
function drawNext(anim) { const n = G.next; $("#nextG").src = $("#nextC").src = urlOf(n.d, n.f); $("#nextN").textContent = n.f ? t("fins")[n.f] : ""; if (anim) { const e = $(".next"); e.classList.remove("out"); void e.offsetWidth; e.classList.add("out"); } }
function drawTray() {
  const el = $("#tray");
  if (mode === "free") { el.innerHTML = [...Array(N).keys(), ...(custom ? [AI] : [])].map((d) => `<button class="slot ${sel === d ? "sel" : ""}" data-i="${d}" aria-label="${esc(nameOf(d, S.lang))}"><img src="${urlOf(d, F.f)}" alt=""></button>`).join(""); return; }
  el.innerHTML = Array.from({ length: TRAY }, (_, i) => { const s = G.tray[i]; return s ? `<button class="slot ${i === sel ? "sel" : ""}" data-i="${i}" aria-label="${esc(nameOf(s.d, S.lang))}"><img src="${urlOf(s.d, s.f)}" alt="">${s.f ? `<em>×${FMULT[s.f]}</em>` : ""}</button>` : `<span class="slot empty"></span>`; }).join("");
}
function drawOrder() {
  const el = $("#order");
  if (mode === "free") { el.innerHTML = `<h2>${t("free")}</h2><div class="btns" style="margin-top:8px"><button id="undoB">${t("undo")}</button><button id="exitB">${t("exit")}</button></div>`; $("#undoB").onclick = () => { if (T.placed.length) { T.remove(T.placed.length - 1); noise(0.15, 0.2, 2400); save(); } }; $("#exitB").onclick = menu; return; }
  const g = goals(), o = g.o, row = (on, a, b, p) => `<div class="goal ${on ? "on" : ""}"><b class="star"></b><span>${a}</span><span>${b}</span><i style="--p:${Math.min(100, p)}%"></i></div>`;
  el.innerHTML = `<h2>${G.idx + 1}/5 ${t("objs")[G.idx]}<small>${esc(o.who)}</small></h2><p>${esc(o.msg)}</p>` + row(g.ok[0], t("gCov") + ` ${Math.round(GOAL[G.idx] * 100)}%`, Math.floor(g.cov * 100) + "%", (g.cov / GOAL[G.idx]) * 100) + row(g.ok[1], t("gWish", { s: t("sets")[o.set], n: o.n }), g.c + "/" + o.n, (g.c / o.n) * 100) + row(g.ok[2], t("gVis") + " 88%", Math.floor(g.vis * 100) + "%", g.vis * 100) + `<button class="go" id="shipB" ${g.ok[0] ? "" : "disabled"}>${g.ok[0] ? t("ship") : t("shipNeed")}</button>`;
  $("#shipB").onclick = ship;
}
const cost = (k) => Math.round(UP[k][0] * UP[k][1] ** G.up[k]);
function drawPane() {
  const el = $("#pane"); $$("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab)); $("#tabs [data-tab=die]").hidden = mode === "free"; $("#tabs [data-tab=shop]").textContent = t(mode === "free" ? "tabFree" : "tabShop");
  if (mode === "free" && tab !== "book") { el.innerHTML = `<div class="dies">${t("fins").map((n, i) => `<button data-f="${i}" class="${F.f === i ? "on" : ""}"><img src="${urlOf(0, i)}" alt="">${n}</button>`).join("")}</div><p>${t("size")}</p><div class="btns">${[0.8, 1, 1.3].map((k, i) => `<button data-z="${k}" class="${F.size === k ? "go sm" : ""}">${"SML"[i]}</button>`).join("")}</div><p></p><div class="dies">${t("objs").map((n, i) => `<button data-o="${i}" class="${F.idx === i ? "on" : ""}">${n}</button>`).join("")}</div>`; }
  else if (tab === "shop") el.innerHTML = Object.keys(UP).map((k) => { const L = G.up[k], mx = L >= UP[k][2], [n, d] = t("up")[k]; return `<button class="up" data-up="${k}" ${mx ? "disabled" : ""}><b>${n} <small>${t("lv", { n: L })}</small></b><span>${d}</span><strong>${mx ? t("max") : fmt(cost(k))}</strong></button>`; }).join("");
  else if (tab === "die") el.innerHTML = `<p>${t("dieHelp")}</p><div class="dies"><button data-die="" class="${G.die ? "" : "on"}"><img src="${urlOf(10, 2)}" alt="">${t("dieAny")}</button>${SETS.map((s, i) => `<button data-die="${s}" class="${G.die === s ? "on" : ""}"><img src="${urlOf(i * 4, 0)}" alt="">${t("sets")[s]}</button>`).join("")}</div><button id="aiO">${t("aiOrder")}</button>`;
  else el.innerHTML = `<p>${t("bookHelp", { n: album.size })}</p><button id="aiS" class="go sm">${t("aiSticker")}</button><div class="book">${[...Array(N).keys()].map((d) => { const h = [0, 1, 2, 3].map((f) => album.has(d + "|" + f)), top = h.lastIndexOf(true); return `<div class="${top < 0 ? "no" : ""}"><img src="${urlOf(d, Math.max(0, top))}" alt="">${top < 0 ? "?" : nameOf(d, S.lang)}<span class="dots">${h.map((x) => `<i class="${x ? "a" : ""}"></i>`).join("")}</span></div>`; }).join("")}</div>`;
  afford();
}
const afford = () => $$("[data-up]").forEach((b) => b.classList.toggle("can", !b.disabled && G.coins >= cost(b.dataset.up)));
function hint() {
  let h = ""; if (mode === "free") h = sel < 0 ? t("hFree") : ""; else if (mode === "play") { const g = G.count; if (!g && !G.tray.length) h = t("hTap"); else if (sel < 0 && G.tray.length) h = t("hPick"); else if (sel >= 0 && g < 3) h = t("hPlace"); else if (goals().ok[0] && !G.tray.length) h = t("hShip"); else if (g < 6) h = t("hTurn"); }
  $("#hint").textContent = h; $("#tilt").hidden = sel < 0; $("#stage").classList.toggle("hold", sel >= 0);
}
function hud() { $("#coins").textContent = fmt(G.coins); $("#rate").textContent = "+" + (rate() < 10 ? rate().toFixed(1) : fmt(rate())) + "/s"; $("#clock").textContent = clock(G.time); $(".next").style.setProperty("--g", Math.min(100, (G.gauge / need()) * 100) + "%"); $("#fever").style.setProperty("--f", (feverT > 0 ? feverT / 8 : fever) * 100 + "%"); $("#feverT").textContent = t(feverT > 0 ? "feverOn" : "fever"); afford(); }
function redraw() { if (mode === "menu") return menuText(); drawOrder(); drawTray(); drawPane(); hint(); if (mode === "play") { drawNext(); hud(); } }

/* ---------- 붙이기·떼기 ---------- */
function select(i) { sel = i; angle = (rnd() - 0.5) * 0.5; $("#peel").hidden = true; $$("#tray .slot").forEach((b) => b.classList.toggle("sel", +b.dataset.i === i && b.dataset.i !== undefined)); hint(); }
const held = () => { if (sel < 0) return null; const s = mode === "free" ? { d: sel, f: F.f, k: F.size } : G.tray[sel]; return s && { d: s.d, f: s.f, k: s.k, r: T.obj.r * s.k * (mode === "free" ? 1 : 1 + G.up.blade * 0.07), a: angle }; };
function place(h, x, y) {
  const s = held(); if (!s) return; if (!h) return; if (h.blocked) { toast(t("blocked")); tone([[180, 0.1]], "square", 0.08); return; }
  T.ghost(null); T.add({ d: s.d, f: s.f, r: +s.r.toFixed(3), a: +s.a.toFixed(3), p: h.p.toArray().map((v) => +v.toFixed(3)), n: h.n.toArray().map((v) => +v.toFixed(3)) }); noise(0.09, 0.4, 900); tone([[300, 0.05], [420, 0.07]], "sine", 0.2);
  if (mode === "free") { angle = (rnd() - 0.5) * 0.5; save(); return; }
  G.tray.splice(sel, 1); G.count++; if (s.f > 1) G.bonusFilm++; income(); const d = detail(T.placed, T.stats.vis, T.placed.length - 1); pop(`+${d.inc.toFixed(1)}/s`, x, y); if (d.near) pop(t("neigh", { p: d.near * 25 }), x, y + 26);
  select(G.tray.length ? Math.min(sel, G.tray.length - 1) : -1); drawTray(); drawOrder(); hint(); hud(); save();
}
function tapStage(x, y) {
  const h = sel >= 0 ? T.hitNear(x, y) : T.hit(x, y); $("#peel").hidden = true; if (!h) { if (sel >= 0) return; } if (sel >= 0) return place(h, x, y);
  if (!h?.p) return; const i = T.pick(h); if (i < 0) return; const b = $("#peel"); b.hidden = false; b.style.left = Math.max(80, Math.min(innerWidth - 80, x)) + "px"; b.style.top = Math.max(70, y) + "px"; b.textContent = t("peelB", { v: mode === "free" ? "0" : detail(T.placed, T.stats.vis, i).inc.toFixed(1) });
  b.onclick = () => { b.hidden = true; if (mode === "play" && G.tray.length >= TRAY) return toast(t("full")); const s = T.remove(i); noise(0.25, 0.25, 2600); if (mode === "play") { if (s.f > 1) G.bonusFilm--; G.tray.push({ d: s.d, f: s.f, k: +(s.r / T.obj.r / (1 + G.up.blade * 0.07)).toFixed(3) }); income(); redraw(); } save(); };
}
{ // 포인터: 끌면 회전, 짧게 누르면 붙이기. 두 손가락 벌리기 = 확대
  const cv = $("#cv"), P = new Map(); let moved = 0, pinch = 0;
  cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY, now()]); moved = P.size > 1 ? 99 : 0; pinch = 0; T.tyaw = null; T.vyaw = 0; if (e.pointerType !== "mouse") T.ghost(T.hit(e.clientX, e.clientY), held()); });
  cv.addEventListener("pointermove", (e) => {
    const o = P.get(e.pointerId); if (!o) { if (e.pointerType === "mouse") T.ghost(T.hit(e.clientX, e.clientY), held()); return; }
    const dx = e.clientX - o[0], dy = e.clientY - o[1]; o[0] = e.clientX; o[1] = e.clientY;
    if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { T.zoom = Math.max(1, Math.min(2.2, (T.zoom * d) / pinch)); T.resize(); } pinch = d; return; }
    moved += Math.abs(dx) + Math.abs(dy); if (moved > 8) { T.ghost(null); T.yaw += dx * 0.009; T.vyaw = dx * 0.3; T.pitch = Math.max(-0.5, Math.min(0.9, T.pitch + dy * 0.006)); T.dirty = true; $("#peel").hidden = true; }
  });
  const up = (e, ok) => { if (!P.delete(e.pointerId)) return; if (ok && moved <= 8) tapStage(e.clientX, e.clientY); else if (e.pointerType !== "mouse") T.ghost(null); };
  cv.addEventListener("pointerup", (e) => up(e, true)); cv.addEventListener("pointercancel", (e) => up(e, false)); cv.addEventListener("pointerleave", () => T.ghost(null));
  cv.addEventListener("wheel", (e) => { e.preventDefault(); if (sel >= 0 && !e.ctrlKey) { angle += Math.sign(e.deltaY) * 0.2; T.ghost(T.hit(e.clientX, e.clientY), held()); } else { T.zoom = Math.max(1, Math.min(2.2, T.zoom * (e.deltaY > 0 ? 0.9 : 1.1))); T.resize(); } }, { passive: false });
}
{ // 보관함: 누르면 고르기, 물건 쪽으로 끌면 바로 붙이기
  let d = null; const tr = $("#tray");
  tr.addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-i]"); if (b) d = { i: +b.dataset.i, x: e.clientX, y: e.clientY, drag: false }; });
  addEventListener("pointermove", (e) => { if (!d) return; if (!d.drag && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) { d.drag = true; if (sel !== d.i) select(d.i); } if (d.drag) T.ghost(T.hit(e.clientX, e.clientY), held()); });
  addEventListener("pointerup", (e) => { if (!d) return; const q = d; d = null; if (q.drag) { const r = $("#cv").getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) { const h = T.hitNear(e.clientX, e.clientY); if (h) place(h, e.clientX, e.clientY); } T.ghost(null); } else { select(sel === q.i && mode === "play" ? -1 : q.i); tone([[600, 0.04]]); } });
  addEventListener("pointercancel", () => { d = null; T.ghost(null); });
}
{ // 프레스 버튼 + 키보드
  const b = $("#tap"), off = () => b.classList.remove("dn");
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.classList.add("dn"); tap(e.clientX, e.clientY); }); for (const k of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(k, off); b.addEventListener("contextmenu", (e) => e.preventDefault());
  b.addEventListener("click", (e) => { if (e.detail === 0) { const r = b.getBoundingClientRect(); tap(r.x + r.width / 2, r.y); } });
  addEventListener("keydown", (e) => { if (e.target.closest?.("input,select,dialog,button:not(#tap)") && e.code === "Space") return; if (e.code === "Space") { e.preventDefault(); if (e.repeat) return; b.classList.add("dn"); const r = b.getBoundingClientRect(); tap(r.x + r.width / 2, r.y + 20); } if (e.code === "KeyR") turnS(); if (e.code === "ArrowLeft") T.vyaw = -2.4; if (e.code === "ArrowRight") T.vyaw = 2.4; if (e.code === "Escape" && sel >= 0) { T.ghost(null); select(-1); } });
  addEventListener("keyup", (e) => { if (e.code === "Space") off(); });
  let hold = 0; for (const [id, v] of [["#rotL", -2.2], ["#rotR", 2.2]]) { const r = $(id); r.addEventListener("pointerdown", (e) => { e.preventDefault(); r.setPointerCapture(e.pointerId); hold = v; }); for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) r.addEventListener(k, () => (hold = 0)); r.addEventListener("contextmenu", (e) => e.preventDefault()); r.addEventListener("click", (e) => { if (e.detail === 0) T.vyaw = v; }); }
  T.hold = () => hold;
}
function turnS() { if (sel < 0) return; angle += Math.PI / 6; tone([[500, 0.04]]); const r = $("#cv").getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; T.ghost(T.hit(x, y), held()); }
$("#tilt").onclick = turnS;
$("#tabs").onclick = (e) => { const b = e.target.closest("[data-tab]"); if (!b) return; const s = $("#side"); if (tab === b.dataset.tab && s.classList.contains("open")) s.classList.remove("open"); else s.classList.add("open"); tab = b.dataset.tab; drawPane(); };
addEventListener("pointerdown", (e) => { if (!e.target.closest("#side,dialog,#toast")) $("#side").classList.remove("open"); });
$("#pane").onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.up) { const c = cost(D.up); if (G.coins < c) return tone([[180, 0.08]], "square", 0.07); G.coins -= c; G.up[D.up]++; if (D.up === "ink") { G.past = (G.past || 0) * 1.25; income(); } tone([[523, 0.06], [784, 0.06], [1046, 0.12]]); drawPane(); hud(); save(); }
  else if (D.die !== undefined) { G.die = D.die; G.next = roll(); drawNext(true); drawPane(); tone([[440, 0.06]]); save(); }
  else if (D.f) { F.f = +D.f; drawTray(); drawPane(); } else if (D.z) { F.size = +D.z; drawPane(); }
  else if (D.o) { F.idx = +D.o; T.load(F.idx, F.placed[F.idx]); drawPane(); save(); }
  else if (b.id === "aiS") aiOpen("s"); else if (b.id === "aiO") aiOpen("o");
};

/* ---------- 출고·결과 ---------- */
const starRow = (ok) => `<div class="stars">${ok.map((x) => `<i class="star ${x ? "on" : ""}"></i>`).join("")}</div>`;
function ship() {
  const g = goals(); if (!g.ok[0] || paused) return; paused = true; sel = -1; T.ghost(null); $("#side").classList.remove("open"); const n = g.ok.filter(Boolean).length, img = T.snap(), bonus = Math.round((30 + rate() * 12) * n);
  G.stars[G.idx] = n; G.pics[G.idx] = img; G.past = (G.past || 0) + curInc; curInc = 0; earn(bonus); const last = G.idx === 4;
  $("#ship").innerHTML = `<img src="${img}" alt=""><h2>${t("shipT", { o: t("objs")[G.idx] })}</h2>${starRow(g.ok)}<div class="facts"><span>${t("shipCov")} <b>${Math.round(g.cov * 100)}%</b></span><span>${t("shipVis")} <b>${Math.round(g.vis * 100)}%</b></span><span><b>${t("bonus", { c: fmt(bonus) })}</b></span></div><div id="rev"></div><div class="btns"><button class="go" id="nextB">${last ? t("toEnd") : t("nextO", { o: t("objs")[G.idx + 1] })}</button><button id="revB">${t("review")}</button></div>`;
  $("#shipScr").hidden = false; tone([[523, 0.1], [659, 0.1], [784, 0.1], [1046, 0.25]], "triangle", 0.2); const who = G.idx; G.idx++; G.gauge = 0; if (!last) save(); else { G.done = true; store.set("save", null); }
  $("#nextB").onclick = () => { $("#shipScr").hidden = true; if (last) return finish(); loadObj(); paused = false; };
  $("#revB").onclick = async () => {
    const el = $("#rev"); if (DEMO && !S.key) { el.innerHTML = `<div class="rev">${t("demoReview")}<small>${t("demoNote")}</small></div>`; return; } if (!S.key) return toast(t("needKey"));
    el.innerHTML = `<div class="rev">${t("revBusy")}</div>`; try { const r = await gemini([{ text: `This photo shows a ${window.I18N.en.objs[who]} a player decorated with stickers in a game. As a warm, specific sticker-shop owner, comment in ${langName()} in one or two short sentences on what you can actually see.` }, { inlineData: { mimeType: "image/jpeg", data: img.split(",")[1] } }]); el.innerHTML = `<div class="rev">${esc(r.trim())}</div>`; } catch (e) { el.innerHTML = `<div class="rev">${esc(t("fail") + ": " + e.message)}</div>`; }
  };
}
function finish() {
  const st = G.stars.reduce((a, b) => a + b, 0), a = st * 1000, b = Math.max(0, Math.round((1800 - G.time) * 4)), c = Math.max(0, G.bonusFilm) * 60, tot = a + b + c, old = store.get("best", null), nb = !old || tot > old.s; if (nb) store.set("best", { s: tot, st, t: Math.round(G.time) });
  $("#end").innerHTML = `<h2>${t("endT")}</h2>${nb ? `<p><b>${t("newBest")}</b></p>` : ""}<div class="pics">${G.pics.map((p, i) => `<a href="${p}" download="sticker_${i + 1}.jpg" title="${t("savePic")}"><img src="${p}" alt="">${t("objs")[i]} ${"★".repeat(G.stars[i])}</a>`).join("")}</div><div class="sum"><span>${t("sStar", { n: st })}</span><span>${a.toLocaleString()}</span><span>${t("sTime", { t: clock(G.time) })}</span><span>${b.toLocaleString()}</span><span>${t("sFilm", { n: Math.max(0, G.bonusFilm) })}</span><span>${c.toLocaleString()}</span><b>${t("total")}</b><b>${tot.toLocaleString()}</b></div><p class="best">${t("stuck", { n: G.count })}</p><div class="btns" style="margin-top:12px"><button class="go" id="againB">${t("again")}</button><button id="homeB">${t("exit")}</button></div>`;
  $("#endScr").hidden = false; tone([[523, 0.12], [659, 0.12], [784, 0.12], [1046, 0.12], [1318, 0.35]], "triangle", 0.22); $("#againB").onclick = () => { $("#endScr").hidden = true; begin(null); }; $("#homeB").onclick = () => { $("#endScr").hidden = true; menu(); };
}

/* ---------- 시작·메뉴 ---------- */
function loadObj() { T.load(G.idx, G.placed[G.idx]); income(); sel = -1; redraw(); if (G.tray.length) select(0); }
function begin(sv) { G = sv || fresh(); if (G.ai) setCustom(G.ai); mode = "play"; document.body.classList.remove("free"); if (!G.next) G.next = roll(); fever = feverT = 0; $("#board").classList.remove("hot"); tab = "shop"; $("#startScr").hidden = true; loadObj(); paused = false; save(); }
function menuText() { const sv = store.get("save", null), b = store.get("best", null); $("#contBtn").hidden = !sv; $("#startBtn").textContent = t(sv ? "restart" : "start"); $("#startBtn").classList.toggle("go", !sv); $("#best").textContent = b ? t("bestT", { s: b.s.toLocaleString(), st: b.st, t: clock(b.t) }) : ""; $("#hint").textContent = ""; }
function menu() { save(); mode = "menu"; paused = true; sel = -1; document.body.classList.remove("free"); $("#startScr").hidden = false; G = store.get("save", null) || fresh(); if (!G.next) G.next = roll(); T.load(0, [[0, 0, 0.35, 0.62, 0.38, -0.2], [9, 2, -0.36, 0.55, 0.42, 0.2], [14, 0, 0.05, -0.1, 0.4, 0.1], [4, 0, -0.42, -0.35, 0.34, -0.3], [18, 0, 0.45, -0.5, 0.34, 0.2]].map(([d, f, x, y, r, a]) => { const n = [Math.sin(x * 1.5), 0, Math.cos(x * 1.5)]; return { d, f, r, a, p: [n[0] * 0.68, y, n[2] * 0.68], n }; })); drawTray(); mode = "menu"; $("#order").innerHTML = ""; drawPane(); drawNext(); hud(); menuText(); }
$("#startBtn").onclick = () => begin(null); $("#contBtn").onclick = () => begin(store.get("save", null));
$("#freeBtn").onclick = () => { F = store.get("free", F); mode = "free"; paused = false; sel = -1; tab = "shop"; document.body.classList.add("free"); $("#startScr").hidden = true; T.load(F.idx, F.placed[F.idx]); redraw(); };
$("#fan").innerHTML = [[12, 0], [6, 0], [10, 3], [0, 2], [21, 1]].map(([d, f]) => `<img src="${urlOf(d, f)}" alt="">`).join("");

/* ---------- Gemini ---------- */
let aiK = "s", busy = false;
function aiOpen(k) { aiK = k; $("#aiT").textContent = t(k === "s" ? "aiSt" : "aiOt"); $("#aiP").textContent = t(k === "s" ? "aiSp" : "aiOp"); $("#aiIn").value = ""; $("#aiOut").innerHTML = ""; $("#aiDlg").showModal(); }
$("#aiIn").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); $("#aiGo").click(); } };
$("#aiGo").onclick = async () => {
  if (busy) return; const q = $("#aiIn").value.trim(), out = $("#aiOut"), demo = DEMO && !S.key; if (!S.key && !demo) return toast(t("needKey")); busy = true; out.textContent = t("aiBusy");
  try {
    if (aiK === "s") {
      const r = demo ? { ...window.DEMO_STICKER, name: window.DEMO_STICKER.name[S.lang] } : await gemini(`Design a cute flat die-cut sticker: "${q || "a happy robot"}". Compose it from 8-30 layered shapes, back to front, on a canvas where x and y run from -85 to 85 (y grows downward, 0,0 = centre). w,h are full sizes in the same units. The silhouette must be one connected piece at least 130 units tall or wide. Use bold saturated colours, and dark #1c2430 dots for eyes. outline=true draws a dark contour. name in ${langName()} (max 12 characters).`, { type: "OBJECT", properties: { name: { type: "STRING" }, set: { type: "STRING", enum: SETS }, shapes: { type: "ARRAY", items: { type: "OBJECT", properties: { type: { type: "STRING", enum: ["ellipse", "rect", "triangle", "star"] }, x: { type: "NUMBER" }, y: { type: "NUMBER" }, w: { type: "NUMBER" }, h: { type: "NUMBER" }, rotate: { type: "NUMBER" }, color: { type: "STRING" }, outline: { type: "BOOLEAN" } }, required: ["type", "x", "y", "w", "h", "color"] } } }, required: ["name", "set", "shapes"] });
      if (!Array.isArray(r?.shapes) || r.shapes.length < 2) throw new Error(t("aiBad")); const d = { name: String(r.name || "AI").slice(0, 20), set: SETS.includes(r.set) ? r.set : "retro", shapes: r.shapes.slice(0, 40) }; setCustom(d); G.ai = d; if (mode === "play") { G.next = { d: AI, f: 0, k: 1.18 }; drawNext(true); } else drawTray(); save();
      out.innerHTML = `<img src="${urlOf(AI, 0)}" alt="">${esc(t("aiDone", { n: d.name }))}${demo ? `<br><small>${t("demoNote")}</small>` : ""}`;
    } else {
      const r = demo ? t("demoOrder") : await gemini(`Write one playful order for a sticker shop game. The client wants their ${window.I18N.en.objs[G.idx]} decorated. Theme: "${q || "surprise me"}". Sticker sets: ${SETS.join(", ")}. Pick the set that fits best and how many stickers of it (3-7). client: short name, message: one short sentence. Language: ${langName()}.`, { type: "OBJECT", properties: { client: { type: "STRING" }, message: { type: "STRING" }, set: { type: "STRING", enum: SETS }, count: { type: "INTEGER" } }, required: ["client", "message", "set", "count"] });
      if (!SETS.includes(r?.set)) throw new Error(t("aiBad")); G.orders[G.idx] = { who: String(r.client).slice(0, 30), msg: String(r.message).slice(0, 120), set: r.set, n: Math.max(3, Math.min(7, Math.round(r.count) || 4)) }; drawOrder(); save(); out.innerHTML = `${t("aiODone")}<br><b>${esc(G.orders[G.idx].who)}</b> ${esc(G.orders[G.idx].msg)}${demo ? `<br><small>${t("demoNote")}</small>` : ""}`;
    }
    tone([[660, 0.08], [990, 0.14]]);
  } catch (e) { out.textContent = t("fail") + ": " + e.message; } finally { busy = false; }
};

/* ---------- 진행 ---------- */
function tick(dt) {
  if (mode !== "play" || paused || document.hidden) return; G.time += dt; earn(rate() * dt);
  if (feverT > 0) { feverT -= dt; if (feverT <= 0) { fever = 0; $("#board").classList.remove("hot"); } } else fever = Math.max(0, fever - dt * 0.05);
  if (G.up.auto) { autoAcc += dt * G.up.auto * 1.6; const n = Math.floor(autoAcc); if (n) { autoAcc -= n; push(n * (1 + G.up.power * 0.5), n); } }
}
let last = now(), sv = 0;
function loop(t0) { const dt = Math.min(0.1, (t0 - last) / 1000); last = t0; tick(dt); if (T.hold()) { T.yaw += T.hold() * dt; T.dirty = true; } if (mode === "menu") { T.yaw += dt * 0.35; T.dirty = true; } T.frame(dt); uiT += dt; if (uiT > 0.12) { uiT = 0; if (mode === "play") hud(); } sv += dt; if (sv > 8) { sv = 0; save(); } requestAnimationFrame(loop); }
setupChrome({ onLang: redraw }); addEventListener("pagehide", save);
menu(); requestAnimationFrame(loop);
window.__sc = { T, tick, tap, place, select, get G() { return G; }, goals, rate, cost };
