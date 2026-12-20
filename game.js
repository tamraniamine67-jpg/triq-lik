import { LOCKED, OPEN_DATE, TOTAL_KM, INTRO, COLORS, REGIONS, PLATES, STOPS, LETTER, PARTY, SIGNOFF, NOTIFY, PERMIS, UI, RADIO, GIFTS, BUMPS, COUPONS, LETTER27, HUNT, EGGS, CGIFTS, SIGN_IMG, SKY_PHOTO, HUG_VOICE, TODAY20, ALBUM_MORE } from "./data.js?v=48";
import { routeMap, typeLetter, frameSelfie, recorder, coupons, lockedLetter, saveBlob, notifyFile } from "./extras.js?v=48";
import { initWorld, update, resize, ready, W } from "./world.js?v=48";
import { startParty } from "./party.js?v=48";
import { audio } from "./audio.js?v=48";

const $ = (id) => document.getElementById(id);
const TEST = location.hash.includes("amine");      // #amine = njerrbo 9bel 20/12
const L = 1700, D = 250, CRUISE = 44;
const buzz = (p = 15) => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) {} };
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, " ");
const KEY = "triq-lik:v1";
const store = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };

const g = { screen: "load", speed: 0, x: 0, tx: 0, r: 0, region: 0, gold: store.gold || 0, charge: 0, turboT: 0, ev: [], call: 0, braking: false, outro: 0, plateT: 0, streak: 0, hint: false };
let model = store.model || "m4", color = store.color ?? COLORS[0].c;

/* ---------- screens ---------- */
function show(id) {
  g.screen = id; document.body.dataset.screen = id;
  document.querySelectorAll(".scr").forEach((s) => s.classList.toggle("on", s.id === "s-" + id));
  document.body.classList.toggle("mini", isMini());
  if (W.cam) resize(dashH()); document.documentElement.style.setProperty("--dh", dashH() + "px");
}
let popT; function pop(m, ms = 3400) { const p = $("pop"); p.textContent = m; p.classList.add("on"); clearTimeout(popT); popT = setTimeout(() => p.classList.remove("on"), ms); }
let tcT; function titleCard(n, t) { $("tc-n").textContent = n; $("tc-t").textContent = t; const e = $("title-card"); e.classList.add("on"); clearTimeout(tcT); tcT = setTimeout(() => e.classList.remove("on"), 4200); }
let nkT; function nick(t) { $("nick-t").textContent = t; $("nick").classList.add("on"); clearTimeout(nkT); nkT = setTimeout(() => $("nick").classList.remove("on"), 3800); buzz([15, 40, 15]); audio.coin(3); }
const PHOTOS = REGIONS.flatMap((r) => r.photos);
let peaks = null, voiceOn = false;

/* ---------- boot ---------- */
// klam sghir li tbddel f content.json
for (const [id, t] of Object.entries(UI)) { const e = document.getElementById(id); if (!e || typeof t !== "string" || !t.trim()) continue; if (e.tagName === "TEXTAREA") e.placeholder = t; else e.textContent = t; }

(async function boot() {
  const bar = (p) => ($("load-fill").style.width = p + "%");
  if (!hasGL()) return noGL();
  try {
    bar(15);
    let three;
    for (const u of ["./lib/three.module.min.js", "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js", "https://unpkg.com/three@0.160.0/build/three.module.min.js"]) { try { three = await import(u); break; } catch (e) {} }
    if (!three) throw new Error("three");
    bar(55);
    await Promise.race([document.fonts ? Promise.all(["600 40px Jost", "500 40px Jost", "600 40px 'Cormorant Garamond'", "40px Parisienne"].map((f) => document.fonts.load(f))).catch(() => {}) : 0, new Promise((r) => setTimeout(r, 3500))]);
    await initWorld(three, $("gl")); ready();
    bar(80);
    W.setRegion(0, true); W.buildCar(model, color);
    REGIONS[0].photos.forEach(([id]) => W.preload(id));
    bar(100);
  } catch (e) {
    console.error(e);
    if (!hasGL()) return noGL();
    $("load-t").textContent = "Tomobila ma bghatch tkhdem. Chouf l'internet, w 3awed 7ell l page.";
    retryBtn();
    return;
  }
  requestAnimationFrame(loop); setTimeout(() => radio.boot(), 300);
  if (LOCKED && !TEST && new Date() < OPEN_DATE) return lock();
  const jump = TEST && location.hash.split(":")[1]; if (jump) return peek(jump);
  intro();
})();

// l 3D (WebGL) msdoud, ghaliban b Lockdown Mode dyal iPhone ("Isolamento" / "Mode Isolement")
function hasGL() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (x) { return false; } }
function retryBtn() { const b = document.createElement("button"); b.className = "load-retry"; b.textContent = "3awed"; b.onclick = () => location.reload(); $("s-load").appendChild(b); }
function noGL() {
  const s = $("s-load"); s.querySelector(".load-bar").remove();
  $("load-t").textContent = "Tilifoun dyalek fih Lockdown Mode, w howa li kaysedd l 3D dyal had l-site. Sedd-o ghir l had l-site (ma-kaytbddel walou f lakhrin):";
  const ol = document.createElement("ol"); ol.className = "load-steps";
  ["Fe Safari, wrek 3la l-icon li 3la lissr dyal l-adresse (fin kayban \u201c" + location.hostname + "\u201d).",
   "Khtar \u201cImpostazioni sito web\u201d (Website Settings / R\u00e9glages du site web).",
   "Tfi \u201cModalit\u00e0 di isolamento\u201d (Lockdown Mode) w wrek \u201cDisattiva\u201d.",
   "L-page ghadi t3awed tt7ell bou7dha. Ila ma-t7llatch, wrek 3la \u201c3awed\u201d lta7t."].forEach((t) => { const li = document.createElement("li"); li.textContent = t; ol.appendChild(li); });
  s.appendChild(ol); retryBtn();
}

// page d ktaba: nban ghir had l blassa
function peek(v) {
  const [k, n] = v.split("-"); W.withBow = k === "intro"; W.buildCar(model, color);
  if (k === "photo") { W.setRegion(Math.max(0, REGIONS.findIndex((r) => r.photos.some((p) => p[0] === n))), true); W.fill(); openPhoto({ id: n, kind: "peek", o: { parent: null } }); phItem = null; $("ph-go").hidden = true; }
  else if (k === "stop") { g.region = +n || 0; openStop(); $("env-wrap").classList.add("gone"); $("paper").classList.add("on"); }
  else if (k === "letter") letter();
  else if (k === "album") album();
  else if (k === "map") mapScr();
  else if (k === "egg") { W.setRegion(2, true); W.fill(); show("drive"); g.ev = []; setTimeout(egg, 400); }
  else if (k === "party") { party(); for (let i = 0; i < 24; i++) setTimeout(() => pty.launch(), 300 + i * 90); }
  else if (k === "sign") { W.setRegion(+n, true); W.fill(); show("drive"); g.ev = []; REGIONS[+n].signs.filter(Boolean).forEach((s, i) => W.sign(s, "9 000 km", 0, -46 - i * 42)); }
  else intro();
}

function lock() {
  show("lock");
  const tick = () => {
    const s = Math.floor((OPEN_DATE - new Date()) / 1000);
    if (s <= 0) { clearInterval(iv); intro(); return; }
    $("cd-d").textContent = Math.floor(s / 86400); $("cd-h").textContent = String(Math.floor(s / 3600) % 24).padStart(2, "0"); $("cd-m").textContent = String(Math.floor(s / 60) % 60).padStart(2, "0"); $("cd-s").textContent = String(s % 60).padStart(2, "0");
  };
  const iv = setInterval(tick, 1000); tick();
}

function intro() {
  show("intro");
  const now = new Date(), L = now.getMonth() === 11 && now.getDate() === 20 && now.getFullYear() > 2024 ? [TODAY20.replace("{n}", now.getFullYear() - 2024), ...INTRO] : INTRO;
  let i = 0; const el = $("intro-line"); el.textContent = L[0];
  $("s-intro").onclick = () => {
    if (el.classList.contains("out")) return;
    buzz(8); audio.start();
    if (++i >= L.length) { $("s-intro").onclick = null; return garage(); }
    el.classList.add("out"); setTimeout(() => { el.textContent = L[i]; el.classList.remove("out"); }, 420);
  };
}

function garage() {
  show("garage"); audio.engineOff();
  const sw = $("swatches"); sw.innerHTML = "";
  COLORS.forEach((c) => {
    const b = document.createElement("button"); b.setAttribute("aria-label", c.n); b.style.background = "#" + c.c.toString(16).padStart(6, "0");
    b.classList.toggle("on", c.c === color);
    b.onclick = () => { color = c.c; W.buildCar(model, color); [...sw.children].forEach((x) => x.classList.toggle("on", x === b)); buzz(8); };
    sw.appendChild(b);
  });
  $("seg-model").querySelectorAll("button").forEach((b) => { b.classList.toggle("on", b.dataset.m === model); b.onclick = () => { model = b.dataset.m; W.buildCar(model, color); $("seg-model").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); buzz(8); }; });
  $("resume").hidden = !(store.region > 0 && store.region < 4);
  $("start").onclick = () => go(0, true); $("resume").onclick = () => go(store.region, false);
}
function go(region, fresh) {
  audio.start(); audio.rev(); buzz([30, 40, 80]); W.untie(); radio.start(); unlockVoice();
  if (fresh) { g.gold = 0; store.region = 0; }
  store.model = model; store.color = color; store.gold = g.gold; save();
  W.clear(); show("drive"); $("nick").classList.remove("on"); g.x = g.tx = 0; g.speed = 0; g.call = 0; g.outro = 0; g.charge = 0; setGold();
  startRegion(region, true, true); W.fill();
  // opening shot: the camera turns around the car, then we go
  cine(true, "Bdat triq dyalna", region ? REGIONS[region].name : "20.12.2024"); g.lock = 4.6; W.cine({ a: -2.5, R: 8.6, y: 1.4, lx: 0, ly: .9, lz: 0, spin: .45 }, true);
  setTimeout(() => { W.cine(null); cine(false); }, 4200);
  if (!g.hint) { g.hint = true; setTimeout(() => g.screen === "drive" && $("steer-hint").classList.add("on"), 5200); setTimeout(() => $("steer-hint").classList.remove("on"), 10000); }
}
let cineT;
function cine(on, small, big) {
  document.body.classList.toggle("cine", on); clearTimeout(cineT);
  if (on && big) { $("cine-s").textContent = small || ""; $("cine-b").textContent = big; $("cine-t").classList.add("on"); cineT = setTimeout(() => $("cine-t").classList.remove("on"), 3600); }
  if (!on) $("cine-t").classList.remove("on");
}

/* ---------- region script ---------- */
function startRegion(i, now, quiet) {
  const R = REGIONS[i]; g.region = i; g.r = 0; g.braking = false; g.callDone = false;
  W.setRegion(i, now); audio.region(i); store.region = i; store.gold = g.gold; save();
  const ev = [], add = (r, f) => ev.push([r, f]), n = R.photos.length, gap = (L - 420) / n;
  const pr = R.photos.map((_, k) => 270 + k * gap), lanes = [-4, 0, 4];
  R.photos.forEach(([id, cap], k) => add(pr[k], (z) => W.photo(id, cap, z, R.neon)));
  R.signs.forEach((s, k) => s && add(170 + k * gap, (z) => W.sign(s, fmt(kmAt(i, 170 + k * gap)) + " km", 0, z)));
  let r = 70, lane = 0;
  while (r < L - 70) {
    const m = Math.random(), from = lane; lane = [-4, 0, 4][(Math.random() * 3) | 0];
    const cnt = 5 + ((Math.random() * 3) | 0), f = from, t = lane;
    for (let k = 0; k < cnt; k++) { const u = k / (cnt - 1), x = m < .4 ? t : m < .75 ? f + (t - f) * u : Math.sin(u * Math.PI * 2) * 3.6; add(r + k * 7, (z) => W.heart(x, z)); }
    r += cnt * 7 + 26 + Math.random() * 22;
  }
  for (let q = 210; q < L - 120; q += 300 + Math.random() * 60) { const gi = GIFTS[(i * 5 + Math.floor(q / 300)) % GIFTS.length], x = lanes[(Math.random() * 3) | 0]; add(q, (z) => W.gift(x, z, gi)); }
  for (let q = 340; q < L - 220; q += 150 + Math.random() * 90) { const x = lanes[(Math.random() * 3) | 0]; add(q, (z) => W.traffic(x, z)); }
  for (let m = 1; m <= 24; m++) { const q = m / 24 * 4 * L - i * L; if (q > 30 && q < L - 40 && m % 1 === 0) add(q, (z) => W.milestone(dateAt(m / 24), m % 2 ? 1 : -1, z)); }
  if (CGIFTS[i]) add(Math.round(L * .55), (z) => W.gift(0, z, CGIFTS[i]));
  if (i === 0) add(95, (z) => W.gate("20.12.2024", z, R.neon));
  add(L, (z) => { W.gate(STOPS[i].sign, z, R.neon); W.place(i, z + 12, STOPS[i].img); });
  g.ev = ev.sort((a, b) => a[0] - b[0]);
  (REGIONS[i + 1]?.photos || []).concat(R.photos).forEach(([id]) => W.preload(id));
  if (!quiet) { cine(true, R.name, R.title); setTimeout(() => cine(false), 3800); }
}
const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const dateAt = (p) => { const d = new Date(2024, 11, 20 + Math.round(p * 730)); return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const kmAt = (i, r) => TOTAL_KM * (1 - (i * L + r) / (4 * L));
function setGold() { $("gold").textContent = g.gold; }
function setCharge() { $("turbo-fill").style.height = g.charge * 100 + "%"; $("turbo").disabled = g.charge < 1 || g.turboT > 0; }

/* ---------- main loop ---------- */
let last = performance.now(), fpsN = 0, fpsT = 0, kmS = "", spS = "";
function loop(t) {
  requestAnimationFrame(loop);
  const raw = (t - last) / 1000; last = t;
  step(Math.min(.05, Math.max(0, raw)), raw);
}
function step(dt, raw = dt) {
  if (g.paused) { audio.engineOff(); return; }
  if (document.hidden && !TEST) return;
  const S = g.screen;
  if (["lock", "letter", "permis", "party", "map", "final", "load", "album"].includes(S)) return;
  if (S === "drive") store.play = (store.play || 0) + dt;
  if (S === "drive" || S === "voice") {
    if (raw < .25) { fpsN++; fpsT += raw; } if (fpsT > 2) { if (fpsN / fpsT < 46) W.lowRes(); fpsN = fpsT = 0; }
    drive(dt, S);
  } else if (S === "stop") { g.speed = 0; audio.engine(0); update(dt, { speed: 0, x: g.x, mode: "drive", turbo: false }); return; }
  else if (S === "photo") { g.speed *= Math.exp(-dt * 4); audio.engine(0); }
  update(dt, { speed: S === "drive" || S === "voice" || S === "photo" ? g.speed : 0, x: S === "garage" || S === "intro" ? 0 : g.x, mode: S === "garage" || S === "intro" ? "garage" : "drive", turbo: g.turboT > 0 });
}
function drive(dt, S) {
  // steering
  if (g.lock > 0) { g.lock -= dt; g.tx = 0; }
  if (keys.l) g.tx -= 13 * dt; if (keys.r) g.tx += 13 * dt;
  g.tx = Math.max(-5.4, Math.min(5.4, g.tx)); if (S === "voice") g.tx *= Math.exp(-dt * 1.2);
  g.x += (g.tx - g.x) * Math.min(1, dt * 8);

  // speed
  let target = g.lock > 0 ? (g.lock > 2.6 ? 0 : 20) : CRUISE, near = null;
  for (const it of W.items) {
    const z = it.o.position.z;
    if (it.kind === "photo") {
      if (z < -8) { if (near === null || z > near) near = z; }
      if (z > -24 && !it.seen && S === "drive" && !g.outro) { it.seen = true; openPhoto(it); return; }
    } else if (it.kind === "sign") {
      if (z > -72 && z < -6) target = Math.min(target, 23);
      if (z > -9 && !it.seen) { it.seen = true; nick(it.text); }
    }
  }
  if (near !== null && near > -78) target = 22;
  if (g.turboT > 0) { g.turboT -= dt; if (target === CRUISE && (near === null || near < -110)) target = 76; if (g.turboT <= 0) setCharge(); }
  if (S === "voice") target = 22;
  if (g.outro) target = 52;
  const left = L - g.r;
  if (!g.outro && S === "drive" && left < 110) { target = Math.max(4, left * .45); g.tx = 2.6; if (!g.braking) { g.braking = true; W.brake(true); cine(true); W.cine({ a: 2.05, R: 11, y: 2.6, lx: -4, ly: 1.4, lz: -1, spin: 0 }); } }
  g.speed += (target - g.speed) * Math.min(1, dt * (target < g.speed ? 2.2 : .9));
  audio.engine(g.speed, g.turboT > 0);

  if (S === "drive" && !g.outro) {
    g.r += g.speed * dt;
    while (g.ev.length && g.ev[0][0] <= g.r + D) { const [r, f] = g.ev.shift(); f(-(r - g.r)); }
    if (g.region === 2 && !g.callDone && g.r > 1310) voice();
    if (g.r >= L - 13 && !g.parking) { g.parking = 1; setTimeout(openStop, 1700); }
  }
  if (g.outro) { g.outro += dt; if (g.outro > 1.6 && !g.boom) { g.boom = 1; W.burst(); audio.ring(); cine(true, "Talyan · 20.12.2026", "Wselt l 3endek"); W.cine({ a: -.9, R: 11, y: 2.2, lx: 0, ly: 1.4, lz: -6, spin: -.05 }); } if (g.outro > 6 && g.boom === 1) { g.boom = 2; $("flash").classList.add("on"); setTimeout(() => { cine(false); W.cine(null); party(); $("flash").classList.remove("on"); }, 1100); } }

  // plate changes with her nicknames
  g.plateT += dt; if (g.plateT > 9) { g.plateT = 0; g.pi = ((g.pi ?? -1) + 1) % PLATES.length; W.plate(PLATES[g.pi]); }

  // collisions
  for (const it of W.items) {
    const z = it.o.position.z; if (z < -5 || z > 4 || it.hit) continue;
    const dx = Math.abs(it.o.position.x - g.x);
    if (it.kind === "heart" && dx < 1.6 && z > -2.8) { it.hit = true; W.remove(it); g.gold++; g.streak++; audio.coin(g.streak); buzz(6); setGold(); if (g.turboT <= 0 && g.charge < 1) { g.charge = Math.min(1, g.charge + 1 / 14); setCharge(); if (g.charge >= 1) pop("Turbo wajed, brki 3la S"); } }
    else if (it.kind === "gift" && dx < 1.9 && z > -2.8) { it.hit = true; W.remove(it); g.gold += 5; audio.ring(); buzz([10, 30, 10]); setGold(); pop(it.data[0] + " " + it.data[1] + " +5", 4200); }
    else if (it.kind === "traffic" && dx < 2 && Math.abs(z) < 4.1 && S === "drive") { it.hit = true; g.streak = 0; g.speed *= .35; g.turboT = 0; setCharge(); W.shake(); audio.thud(); buzz([60, 30, 40]); g.tx += (g.x >= it.o.position.x ? 1 : -1) * 2.8; pop(BUMPS[(Math.random() * BUMPS.length) | 0], 3200); }
  }

  // hud
  const p = g.outro ? 1 : Math.min(1, (g.region * L + g.r) / (4 * L)), km = fmt(Math.max(0, TOTAL_KM * (1 - p))), sp = String(Math.round(g.speed * 3.2));
  if (km !== kmS) { $("km").textContent = kmS = km; $("when").textContent = g.outro ? "20 Décembre 2026" : dateAt(p); $("route-fill").style.width = $("route-dot").style.left = p * 100 + "%"; }
  if (sp !== spS) { $("speed").textContent = spS = sp; $("cluster").style.setProperty("--p", Math.min(1, g.speed / 78).toFixed(2)); }
}

/* ---------- input ---------- */
const keys = { l: false, r: false }; let px = null;
$("gl").addEventListener("pointerdown", (e) => { px = e.clientX; $("steer-hint").classList.remove("on"); });
addEventListener("pointermove", (e) => { if (px === null || g.screen !== "drive") return; g.tx += (e.clientX - px) / Math.min(innerWidth, 620) * 15; px = e.clientX; });
["pointerup", "pointercancel"].forEach((n) => addEventListener(n, () => (px = null)));
addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") keys.l = true; if (e.key === "ArrowRight") keys.r = true; if (e.key === " " && g.screen === "drive") { e.preventDefault(); turbo(); } });
addEventListener("keyup", (e) => { if (e.key === "ArrowLeft") keys.l = false; if (e.key === "ArrowRight") keys.r = false; });
function turbo() { if (g.charge < 1 || g.turboT > 0 || g.screen !== "drive") return; g.charge = 0; g.turboT = 3.4; setCharge(); audio.rev(); buzz([20, 20, 60]); }
$("turbo").onclick = turbo;
// pause: katw9ef lo3ba (l'oghniya katb9a khddama)
function pause(on) {
  if (on && (g.screen !== "drive" || g.paused)) return;
  g.paused = on; $("pause-ov").hidden = !on; if (on) { audio.engineOff(); px = null; } else last = performance.now();
}
$("pause-btn").onclick = () => pause(true); $("pause-go").onclick = () => pause(false);
addEventListener("keydown", (e) => { if (e.key === "p" || e.key === "Escape") pause(!g.paused && $("egg").hidden); });
// klaxon: bip bip w 9loub
$("horn").onclick = () => { audio.horn(); buzz([30, 60, 30]); const c = W.carScreen ? W.carScreen() : null, x = c ? c.x : innerWidth / 2, y = c ? c.y - 30 : innerHeight * .6; for (let k = 0; k < 9; k++) { const h = document.createElement("i"); h.className = "fly-h"; h.textContent = "♥"; h.style.left = x + "px"; h.style.top = y + "px"; h.style.setProperty("--dx", (Math.random() - .5) * 220 + "px"); h.style.setProperty("--dy", -(90 + Math.random() * 160) + "px"); h.style.animationDelay = k * 40 + "ms"; h.style.fontSize = 16 + Math.random() * 18 + "px"; document.body.appendChild(h); setTimeout(() => h.remove(), 1800); } };
// tsawer mkhbbyin: l9mar w 5 tapat 3la tomobila
let carTaps = [], moonT = 0;
$("gl").addEventListener("click", (e) => {
  if (g.screen !== "drive" || !W.moonScreen) return;
  const m = W.moonScreen(), c = W.carScreen(), now = performance.now();
  if (m && m.on && Math.hypot(e.clientX - m.x, e.clientY - m.y) < 60 && now - moonT > 4000) { moonT = now; pop(EGGS.moon, 5200); buzz([10, 40, 10]); audio.coin(4); return; }
  if (c && Math.hypot(e.clientX - c.x, e.clientY - c.y) < 90) { carTaps = carTaps.filter((t) => now - t < 3000); carTaps.push(now); if (carTaps.length >= 5) { carTaps = []; egg(); } }
});
function egg() {
  const [t, ...ps] = EGGS.car; g.paused = true; $("egg-t").textContent = t; const b = $("egg-b"); b.innerHTML = ""; ps.forEach((x) => { const p = document.createElement("p"); p.textContent = x; b.appendChild(p); });
  $("egg").hidden = false; audio.ring(); buzz([20, 40, 80]); $("egg-x").onclick = () => { $("egg").hidden = true; g.paused = false; };
}
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("resize", () => resize(dashH()));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { save(); audio.engineOff(); audio.music(false); radio.hold(); const v = $("vocal"); if (!v.paused) v.pause(); if (voiceOn) audio.pause(); }
  else { last = performance.now(); if (voiceOn) { audio.resume(); const v = $("vocal"); if (v.currentTime > 0 && !v.ended && v.paused) v.play().catch(() => ($("vo-tap").hidden = false)); } else radio.release(); }
});

/* ---------- radio: oghniyat kamlin f chacha dyal tomobila. Nti li katbddli, ma katbddel bo7dha.
   L player rasmi dyal YouTube (oghniya kamla). Ila ma khdemch, extrait rasmi dyal Apple Music. */
const MUSIC = ["drive", "voice", "photo", "stop", "party", "map", "final", "permis", "letter"];
const MINI = ["drive", "voice", "photo"];
let radioUp = false;
const isMini = () => false; // tableau wa7ed sghir, dima nafs l9yas
const dashH = () => (!MUSIC.includes(g.screen) ? 0 : 150);
function setUp(on) { radioUp = on; document.body.classList.toggle("mini", isMini()); $("r-btn").setAttribute("aria-expanded", on); if (W.cam) resize(dashH()); document.documentElement.style.setProperty("--dh", dashH() + "px"); }

/* ---------- radio: bla YouTube ----------
   Kol oghniya katkhdem kamla mn A 7ta Z ila Samia zadat l fichier dyalha mn tilifoun (kayb9a ghir 3endha).
   Ila ma zadatoch, kaykhdem l'extrait rasmi dyal Apple Music (30 tanya, kay3awed). */
const files = (() => {
  const open = () => new Promise((ok, no) => { const r = indexedDB.open("triq-lik", 1); r.onupgradeneeded = () => r.result.createObjectStore("songs"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const run = async (mode, f) => { const db = await open(); return new Promise((ok, no) => { const q = f(db.transaction("songs", mode).objectStore("songs")); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
  return { get: (k) => run("readonly", (s) => s.get(k)), set: (k, v) => run("readwrite", (s) => s.put(v, k)) };
})();
const radio = (() => {
  // source dyal kol oghniya: fichier mn tilifoun (kamla) > YouTube rasmi (kamla) > extrait Apple (30 s)
  const a = $("song"), own = {}, key = (k) => "song-" + RADIO[k].id;
  let i = store.song || 0, want = false, held = false, started = false, adele = 0, fixed = {}, cur = "yt";
  let yt = null, ytReady = false, ytOn = false, ytBusy = false, tapped = !!store.ytTapped, tapT = 0;
  if (i >= RADIO.length) i = 0;
  const pick = (k) => (own[k] ? "own" : "yt"); let pending = false;
  const playing = () => (cur === "yt" ? ytOn : !a.paused);
  const ui = () => {
    const on = playing(), s = RADIO[i]; $("r-t").textContent = s.t; $("r-a").textContent = s.a;
    $("r-play").textContent = on ? "❚❚" : "►"; $("r-play").setAttribute("aria-label", on ? "W9ef" : "Khddem"); $("vinyl").classList.toggle("on", on); $("art-t").textContent = "♪ " + s.t;
    $("screen").classList.toggle("yt", cur === "yt" && (ytOn || ytBusy));
    $("tap-music").hidden = !(cur === "yt" && want && !ytOn && !held && started && !tapped);
    audio.music(!on && !voiceOn); songsUI();
    // YouTube khass chacha dyalo tkoun bayna mli kaykhdem
    if (cur === "yt" && (ytOn || (want && !tapped)) && MINI.includes(g.screen) && g.screen !== "voice" && !radioUp) setUp(true);
  };
  const stopAll = () => { a.pause(); if (yt && yt.pauseVideo) try { yt.pauseVideo(); } catch (e) {} ytOn = false; };
  const play = () => { want = true; if (held) return; if (cur === "yt") { if (yt && yt.playVideo) yt.playVideo(); } else a.play().catch(ui); };
  const load = (k, say = true) => {
    i = (k + RADIO.length) % RADIO.length; store.song = i; save(); stopAll(); cur = pick(i);
    if (cur === "yt" && !ytReady) { pending = true; want = true; }
    else if (cur === "yt") { pending = false; ytBusy = true; yt.loadVideoById(RADIO[i].yt); if (held) setTimeout(() => yt.pauseVideo(), 200); want = true; }
    else { a.src = own[i] || RADIO[i].src; a.loop = cur === "pv"; a.currentTime = 0; play(); }
    ui(); if (say && started && g.screen === "drive") pop("♪ " + RADIO[i].t + " · " + RADIO[i].a, 2600);
  };
  const next = () => { // oghniya salat mn A 7ta Z: Adele kat3awed mra, mn b3d l'oghniyat mn lowla; sinon l'oghniya jaya
    if (adele) { adele--; if (adele > 0) { if (cur === "yt") { yt.seekTo(0); yt.playVideo(); } else { a.currentTime = 0; play(); } return; } load(0); return; }
    load(i + 1);
  };
  a.onplay = a.onpause = a.onplaying = ui;
  a.onended = () => { if (cur !== "yt") next(); };
  a.onerror = async () => {
    const s = RADIO[i]; if (cur !== "pv" || !started) return;
    if (!fixed[i]) { fixed[i] = 1; try { const r = await (await fetch(`https://itunes.apple.com/lookup?id=${s.id}&country=${s.c}`)).json(), u = r.results && r.results[0] && r.results[0].previewUrl; if (u && u !== s.src) { s.src = u; load(i, false); return; } } catch (e) {} }
    want = false; ui();
  };
  function bootYT() { // kan7ammlo YouTube mn lbdya bach l'oghniya tbda dghya
    if (yt) return;
    window.onYouTubeIframeAPIReady = () => {
      yt = new YT.Player("yt", { videoId: RADIO[i].yt, playerVars: { playsinline: 1, rel: 0, controls: 0, fs: 0, disablekb: 1, iv_load_policy: 3, modestbranding: 1 }, events: {
        onReady: () => { ytReady = true; if (pending && started) load(i, false); ui(); },
        onStateChange: (e) => {
          ytOn = e.data === 1; ytBusy = e.data === 3 || e.data === 1;
          if (e.data === 1) { $("screen").classList.remove("thru"); if (!tapped) { tapped = true; store.ytTapped = 1; save(); } if (held) yt.pauseVideo(); want = true; }
          if (e.data === 2 && !held && cur === "yt") want = false;
          if (e.data === 0 && cur === "yt") next();
          ui();
        },
        onError: () => { if (cur === "yt") setTimeout(() => load(i + 1, false), 800); },
      } });
    };
    const sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api"; sc.async = true; document.head.appendChild(sc);
  }
  $("r-play").onclick = () => { if (playing()) { want = false; stopAll(); ui(); } else if (cur === "yt" && !ytOn && !ytBusy) load(i, false); else play(); };
  $("r-next").onclick = () => { adele = 0; load(i + 1); }; $("r-prev").onclick = () => { adele = 0; load(i - 1); };
  // ---- l'oghniyat kamlin mn tilifoun (ikhtiyari) ----
  function songsUI() {
    const box = $("songs-list"); if (!box || !box.childElementCount) return;
    RADIO.forEach((s, k) => { const row = box.children[k]; row.classList.toggle("ok", !!own[k]); row.querySelector("em").textContent = own[k] ? "✓ mn tilifoun" : "YouTube"; });
  }
  RADIO.forEach((s, k) => {
    const row = document.createElement("label"); row.className = "song-row";
    row.innerHTML = `<b></b><small></small><em></em><input type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg" hidden>`;
    row.querySelector("b").textContent = s.t; row.querySelector("small").textContent = s.a;
    row.querySelector("input").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; if (own[k]) URL.revokeObjectURL(own[k]); own[k] = URL.createObjectURL(f); files.set(key(k), f).catch(() => {}); if (k === i && started) load(i, false); ui(); buzz(15); };
    $("songs-list").appendChild(row);
  });
  $("songs-btn").onclick = () => { $("songs").hidden = false; songsUI(); };
  $("songs-x").onclick = () => ($("songs").hidden = true);
  RADIO.forEach((s, k) => files.get(key(k)).then((f) => { if (f) { own[k] = URL.createObjectURL(f); songsUI(); } }).catch(() => {}));
  ui();
  return {
    boot: bootYT,
    start() { started = true; ui(); },
    cue(k) { started = true; held = false; adele = 0; load(k ?? i); },
    ensure() { started = true; held = false; if (!playing()) { if (cur === "yt" && !ytOn && !ytBusy) load(i, false); else play(); } },
    letter() { started = true; held = false; if (i === 3 && playing()) { adele = Math.max(adele, 1); return; } adele = 2; load(3, false); }, // bra lkher: kolchi kayw9ef w katkhdem Lovesong dyal Adele, mertin
    hold() { held = true; stopAll(); ui(); },
    // tapi 3la tswira sghira: kanbdaw l'oghniya mn hna (bla ma ytapi 3la chi lien dyal YouTube)
    tap() { started = true; held = false; if (playing()) return; if (cur === "yt" && yt && ytReady) { want = true; if (!ytBusy) load(i, false); else yt.playVideo(); clearTimeout(tapT); tapT = setTimeout(() => { if (!ytOn) { $("screen").classList.add("thru"); $("tap-music").textContent = "tapi mra okhra ♪"; $("tap-music").hidden = false; } }, 1600); } else play(); },
    release() { held = false; if (want && started) play(); ui(); },
    get on() { return playing(); },
    get yt() { return cur === "yt"; },
  };
})();
function setRadio() {}
$("us-cover").onclick = () => radio.tap();
$("r-btn").onclick = () => { if (radioUp) { if (radio.yt) radio.hold(); setUp(false); } else { setUp(true); radio.release(); if (!radio.on) radio.ensure(); } };
const hideRadio = () => {};

/* ---------- photo moment ---------- */
let phItem = null;
function openPhoto(it) {
  phItem = it; store.ph = [...new Set([...(store.ph || []), it.id])]; save();
  const k = PHOTOS.findIndex((p) => p[0] === it.id), f = $("flash");
  hideRadio(); px = null; $("nick").classList.remove("on"); $("title-card").classList.remove("on"); $("steer-hint").classList.remove("on");
  $("ph-img").src = `img/${it.id}.jpg`; $("ph-img").alt = PHOTOS[k][1]; $("ph-cap").textContent = PHOTOS[k][1]; $("ph-cap").hidden = !PHOTOS[k][1]; $("ph-cap").classList.toggle("long", PHOTOS[k][1].length > 60); $("s-photo").scrollTop = 0; $("ph-n").textContent = `Tswira ${k + 1} / ${PHOTOS.length}`;
  audio.ring(); buzz(25); show("photo");
}
$("ph-go").onclick = () => { if (phItem) W.remove(phItem); phItem = null; show("drive"); g.speed = Math.max(g.speed, 12); };

/* ---------- stops ---------- */
function openStop() {
  const s = STOPS[g.region]; g.parking = 0; show("stop"); hideRadio(); px = null; g.speed = 0; $("speed").textContent = spS = "0"; W.brake(false); cine(false); W.cine({ a: 2.05, R: 11, y: 2.6, lx: -4, ly: 1.4, lz: -1, spin: .02 });
  radio.cue(s.song ?? g.region % RADIO.length);
  $("nick").classList.remove("on"); $("st-n").textContent = $("pp-n").textContent = s.sign; $("st-t").textContent = s.t; $("st-d").textContent = $("pp-d").textContent = s.date || ""; $("st-d").hidden = $("pp-d").hidden = !s.date;
  $("st-msg").hidden = !s.msg; $("st-msg-t").textContent = s.msg || "";
  $("st-pic").hidden = !s.img; if (s.img) $("st-img").src = `img/${s.img}.jpg`;
  const b = $("st-text"); b.innerHTML = ""; s.txt.forEach((t) => { const p = document.createElement("p"); p.textContent = t; b.appendChild(p); });
  $("st-go").textContent = g.region === 3 ? "Lkher dyal triq" : "Kemmli triq";
  $("s-stop").scrollTop = 0; $("env-wrap").classList.remove("gone"); $("paper").classList.remove("on"); $("env").classList.remove("open"); $("seal").style.setProperty("--s", s.seal);
  $("env").onclick = () => { $("env").onclick = null; $("env").classList.add("open"); audio.ring(); buzz(20); setTimeout(() => { $("env-wrap").classList.add("gone"); $("paper").classList.add("on"); $("s-stop").scrollTop = 0; }, 1350); };
}
$("st-go").onclick = () => {
  g.streak = 0;
  W.cine(null);
  if (g.region < 3) { show("drive"); startRegion(g.region + 1); }
  else { show("drive"); g.outro = .01; g.boom = 0; g.ev = []; setRadio(false); }
};

/* ---------- voice surprise: it plays by itself, it cannot be stopped, then it leaves ---------- */
function unlockVoice() { audio.loadVoice("vocal.m4a?v=2"); } // ghir kayt7ammel, ma kaykhdemch
function voice() {
  g.callDone = true; voiceOn = true; show("voice"); hideRadio(); px = null; radio.hold(); audio.music(false);
  cine(true); W.cine({ a: .95, R: 10.5, y: 2.6, lx: 0, ly: 1.4, lz: -8, spin: .025 });
  $("s-voice").classList.add("on"); $("vo-tap").hidden = true; $("vo-card").classList.remove("bye");
  const c = $("wave").getContext("2d"), v = $("vocal"); let wv, done = false, useEl = false;
  const mkPeaks = (buf) => { const d = buf.getChannelData(0), n = Math.ceil(buf.duration * 20), sz = Math.floor(d.length / n); peaks = []; for (let i = 0; i < n; i++) { let m = 0; for (let k = i * sz; k < (i + 1) * sz; k += 8) m = Math.max(m, Math.abs(d[k])); peaks.push(m); } };
  const end = () => {
    if (done) return; done = true; voiceOn = false; v.onended = null; cancelAnimationFrame(wv); $("vo-card").classList.add("bye");
    setTimeout(() => { $("s-voice").classList.remove("on"); cine(false); W.cine(null); show("drive"); radio.release(); }, 1400);
  };
  const viaElement = () => { useEl = true; v.onended = end; v.onerror = () => setTimeout(end, 1500); v.currentTime = 0; v.play().then(() => buzz([20, 40, 20])).catch(() => ($("vo-tap").hidden = false)); };
  const go = async () => {
    $("vo-tap").hidden = true;
    const buf = await audio.loadVoice("vocal.m4a?v=2");
    if (buf) { mkPeaks(buf); if (audio.playVoice(end)) { buzz([20, 40, 20]); return; } }
    viaElement();
  };
  $("vo-tap").onclick = () => { $("vo-tap").hidden = true; if (useEl) v.play().catch(() => {}); else viaElement(); };
  audio.ring(); setTimeout(go, 1300);
  (function draw() {
    wv = requestAnimationFrame(draw); const t = useEl ? v.currentTime : audio.voiceTime, d = useEl ? (v.duration || 50) : audio.voiceDur;
    $("call-time").textContent = `${Math.floor(t / 60)}:${String(Math.floor(t) % 60).padStart(2, "0")}`; $("vo-bar").style.width = Math.min(100, t / d * 100) + "%";
    c.clearRect(0, 0, 600, 120);
    for (let i = 0; i < 48; i++) { const k = t * 20 + i - 24, a = peaks ? (peaks[Math.floor(k)] || 0) : Math.abs(Math.sin(k * .7) * Math.sin(k * .23)) * .5, h = 4 + Math.min(1, a * 1.6) * 100; c.fillStyle = i < 24 ? "#ffcfd9" : "#ffffff55"; c.beginPath(); c.roundRect ? c.roundRect(i * 12.5 + 2, 60 - h / 2, 7, h, 3.5) : c.rect(i * 12.5 + 2, 60 - h / 2, 7, h); c.fill(); }
  })();
}

/* ---------- celebration: 24 months, 24 fireworks ---------- */
let pty = null;
function party() {
  show("party"); setRadio(false); audio.engineOff(); audio.region(3); radio.ensure(); store.region = 0; save();
  $("pt-hint").textContent = PARTY.hint; $("pt-title").textContent = PARTY.title; $("pt-sub").textContent = PARTY.sub;
  if (pty) pty.stop();
  pty = startParty({ canvas: $("pt-cv"), month: $("pt-month"), count: $("pt-count"), hint: $("pt-hint"), after: $("pt-after"), audio, buzz, bottom: dashH(), lines: { him: PARTY.meetHim, her: PARTY.meetHer }, skyPhoto: SKY_PHOTO, onHug: hugMusic, onEnd: () => $("pt-go").click() });
  $("pt-go").onclick = () => { mapScr(); setTimeout(() => { pty && pty.stop(); pty = null; }, 700); };
}

// f t3ni9a: vocal sghir (ila kayn) w men b3d Lovesong dyal Adele
function hugMusic() {
  if (HUG_VOICE) { radio.hold(); const a = new Audio(HUG_VOICE); a.playsInline = true; a.onended = a.onerror = () => radio.cue(3); a.play().catch(() => radio.cue(3)); }
  else radio.cue(3);
}

/* ---------- lkhrita d triq + l2r9am ---------- */
let mapR = null;
function mapScr() {
  show("map"); store.region = 0; save();
  const mins = Math.max(1, Math.round((store.play || 0) / 60)), ph = (store.ph || []).length || PHOTOS.length;
  const stats = [["", "km dyal triq", 9000], ["", "nhar dyal l7ob", 730], ["", "ch-har", 24], ["", "♥ dhab jm3ti", g.gold], ["", "tsawer", `${Math.min(ph, PHOTOS.length)}/${PHOTOS.length}`], ["", "dkriyat", `${STOPS.length}/${STOPS.length}`], `${mins} d9i9a dyal triq m3a ba3dyatna`];
  if (mapR) mapR.stop(); mapR = routeMap({ canvas: $("map-cv"), stats });
  $("map-save").onclick = async () => { const b = await mapR.blob(); if (b) saveBlob(b, "triq-dyalna.jpg", "Triq dyalna 💞"); };
  $("map-next").onclick = () => { final(); setTimeout(() => { mapR && mapR.stop(); mapR = null; }, 700); };
}

/* ---------- finale: gold becomes her name ---------- */
let goldRAF;
function final() {
  show("final"); audio.engineOff(); store.region = 0; store.done = 1; save();
  $("fin-1").hidden = false; $("fin-2").hidden = true; $("fin-gold").textContent = g.gold;
  const cv = $("gold-cv"), c = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
  cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const fs = Math.min(w * .34, 190), cy = h * .4, cx = w / 2;
  c.font = `${fs}px Parisienne, cursive`; const tw = c.measureText("Samia").width;
  // targets: name + chain
  const o = document.createElement("canvas"); o.width = w; o.height = h; const oc = o.getContext("2d"); oc.font = c.font; oc.textAlign = "center"; oc.textBaseline = "middle"; oc.fillText("Samia", cx, cy);
  const id = oc.getImageData(0, 0, w, h).data, pts = [];
  for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) if (id[(y * w + x) * 4 + 3] > 120) pts.push([x, y]);
  const chain = (s) => { const x0 = cx + s * w * .52, y0 = -10, x1 = cx + s * tw * .5, y1 = cy - fs * .02, qx = cx + s * w * .44, qy = cy - fs * .55; return (u) => [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * qx + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * qy + u * u * y1]; };
  const ch = [chain(-1), chain(1)]; ch.forEach((f) => { for (let i = 0; i <= 46; i++) pts.push(f(i / 46)); });
  const N = 900, P = [];
  for (let i = 0; i < N; i++) { const [tx, ty] = pts[Math.floor(i / N * pts.length)] || [cx, cy]; P.push({ x: Math.random() * w, y: -Math.random() * h * .9, vy: 60 + Math.random() * 120, tx, ty, s: 3 + Math.random() * 7, d: Math.random() * .9, a: Math.random() * 6 }); }
  const heart = (x, y, s) => { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .8, y - s, x, y - s * .25); c.bezierCurveTo(x + s * .8, y - s, x + s * 1.5, y - s * .1, x, y + s * .9); c.fill(); };
  let phase = 0, t0 = 0, lastT = performance.now(), shineT = 0; let velvet = null;
  const GC = ["#fff0c2", "#f2cf7c", "#e3b55c", "#c8923e"];
  cancelAnimationFrame(goldRAF);
  (function fr(t) {
    goldRAF = requestAnimationFrame(fr); t = t || performance.now(); const dt = Math.min(.05, (t - lastT) / 1000); lastT = t; c.clearRect(0, 0, w, h);
    const e = (t - t0) / 1000;
    if (phase < 2) P.forEach((p, i) => {
      if (phase === 0) { p.y += p.vy * dt; p.x += Math.sin(t / 900 + p.a) * .4; if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; } if (i > 260) return; c.globalAlpha = .9; }
      else { const u = Math.max(0, Math.min(1, (e - p.d) / 2.1)), k = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; if (u <= 0) { p.sx = p.x; p.sy = p.y; } const x0 = p.sx ?? p.x, y0 = p.sy ?? p.y; p.nx = x0 + (p.tx - x0) * k + Math.sin(k * Math.PI) * Math.cos(p.a) * 90; p.ny = y0 + (p.ty - y0) * k + Math.sin(k * Math.PI) * Math.sin(p.a) * 60; c.globalAlpha = 1; }
      c.fillStyle = GC[i & 3]; const s = phase ? p.s * (1 - Math.min(1, Math.max(0, (e - p.d) / 2.1)) * .72) : p.s; heart(phase ? p.nx : p.x, phase ? p.ny : p.y, s);
    });
    c.globalAlpha = 1;
    if (phase === 1 && e > 3.2) { phase = 2; shineT = t; audio.ring(); buzz([40, 60, 120]); $("fin-2").hidden = false; }
    if (phase === 2) {
      const a = Math.min(1, (t - shineT) / 1100); c.globalAlpha = a;
      // velvet of a jewellery box
      if (!velvet) { velvet = document.createElement("canvas"); velvet.width = w; velvet.height = h; const v = velvet.getContext("2d"), vg = v.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * .75); vg.addColorStop(0, "#7a1730"); vg.addColorStop(.55, "#4a0c1d"); vg.addColorStop(1, "#22060e"); v.fillStyle = vg; v.fillRect(0, 0, w, h); for (let k = 0; k < w * h / 70; k++) { v.fillStyle = Math.random() < .5 ? "rgba(255,190,210,.035)" : "rgba(0,0,0,.06)"; v.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } }
      c.drawImage(velvet, 0, 0, w, h);
      const spot = c.createRadialGradient(cx, cy, 0, cx, cy, w * .55); spot.addColorStop(0, "rgba(255,214,160,.22)"); spot.addColorStop(1, "rgba(255,214,160,0)"); c.fillStyle = spot; c.fillRect(0, 0, w, h);
      // chain: real links, each one lit from the top-left, with a soft shadow on the velvet
      const link = (x, y, ang, flat, k) => {
        c.save(); c.translate(x, y); c.rotate(ang);
        if (flat) { const lg = c.createLinearGradient(-6, -4, 6, 4); lg.addColorStop(0, "#fff3c8"); lg.addColorStop(.45, "#e4b45c"); lg.addColorStop(1, "#8a5a1c"); c.strokeStyle = lg; c.lineWidth = 2.4; c.beginPath(); c.ellipse(0, 0, 6.2, 3.6, 0, 0, 7); c.stroke(); }
        else { c.fillStyle = k % 4 ? "#c8923e" : "#f6d78e"; c.beginPath(); c.roundRect ? c.roundRect(-6.2, -1.3, 12.4, 2.6, 1.3) : c.rect(-6.2, -1.3, 12.4, 2.6); c.fill(); }
        c.restore();
      };
      ch.forEach((f) => {
        const pts = []; for (let u = 0; u <= 1.0001; u += 1 / 70) pts.push(f(u));
        c.save(); c.globalAlpha = a * .5; c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 4; c.filter = "blur(3px)"; c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x + 3, y + 6) : c.moveTo(x + 3, y + 6))); c.stroke(); c.restore(); c.globalAlpha = a;
        for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1]; link((x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0), k % 2 === 0, k); }
      });
      // nameplate: thick gold, with an edge, a soft shadow and a moving shine
      c.font = `${fs}px Parisienne, cursive`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
      c.save(); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 22; c.shadowOffsetY = 14; c.fillStyle = "#6b4212"; c.fillText("Samia", cx, cy + 6); c.restore();
      for (let k = 6; k >= 1; k--) { c.fillStyle = k > 3 ? "#7a4a14" : "#9a6522"; c.fillText("Samia", cx, cy + k); c.lineWidth = 3; c.strokeStyle = c.fillStyle; c.strokeText("Samia", cx, cy + k); }
      const face = c.createLinearGradient(0, cy - fs * .45, 0, cy + fs * .4); face.addColorStop(0, "#fff6d2"); face.addColorStop(.35, "#f0c66e"); face.addColorStop(.62, "#d39a42"); face.addColorStop(1, "#a8702a");
      c.lineWidth = 3; c.strokeStyle = face; c.strokeText("Samia", cx, cy); c.fillStyle = face; c.fillText("Samia", cx, cy);
      const s = ((t - shineT) / 3200) % 1.4 - .2, sh = c.createLinearGradient(cx - tw * .7, cy - fs * .5, cx + tw * .7, cy + fs * .5);
      [[s - .08, "rgba(255,255,255,0)"], [s, "rgba(255,255,240,.85)"], [s + .08, "rgba(255,255,255,0)"]].forEach(([p, col]) => sh.addColorStop(Math.min(1, Math.max(0, p)), col));
      c.save(); c.globalCompositeOperation = "source-atop"; c.restore();
      c.fillStyle = sh; c.fillText("Samia", cx, cy);
      c.lineWidth = 1; c.strokeStyle = "rgba(255,250,225,.7)"; c.strokeText("Samia", cx, cy - 1);
      // little rings where the chain meets the name
      [[-1, ch[0](1)], [1, ch[1](1)]].forEach(([sd, [x, y]]) => { const rg = c.createLinearGradient(x - 6, y - 6, x + 6, y + 6); rg.addColorStop(0, "#fff3c8"); rg.addColorStop(1, "#9a6522"); c.strokeStyle = rg; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.stroke(); });
      // small ruby heart under the name, set in gold
      const hx = cx, hy = cy + fs * .6, b = 1 + Math.sin(t / 420) * .04;
      c.strokeStyle = "#d9a24c"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy + fs * .27); c.lineTo(hx, hy - 16); c.stroke();
      c.fillStyle = "#c8923e"; heart(hx, hy, 19 * b); const rb = c.createRadialGradient(hx - 5, hy - 6, 1, hx, hy, 18); rb.addColorStop(0, "#ff8095"); rb.addColorStop(.5, "#c8102e"); rb.addColorStop(1, "#5a0010"); c.fillStyle = rb; heart(hx, hy + 1, 15 * b); c.fillStyle = "rgba(255,255,255,.75)"; heart(hx - 5, hy - 4, 3.5);
      // twinkles on the gold
      for (let i = 0; i < 7; i++) { const tw2 = (t / 650 + i * 1.37) % 3.2; if (tw2 < 1) { const q = Math.sin(tw2 * Math.PI) * 10, x = cx + Math.sin(i * 4.1) * tw * .46, y = cy + Math.cos(i * 2.7) * fs * .22; c.fillStyle = "#fffbe8"; c.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? q * .16 : q, an = k * Math.PI / 4; c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } c.fill(); } }
      c.globalAlpha = 1;
    }
  })();
  $("fin-melt").onclick = () => { $("fin-1").hidden = true; P.forEach((p) => { p.sx = p.sy = undefined; if (p.y < 0) p.y = Math.random() * h; }); phase = 1; t0 = performance.now(); audio.rev(); audio.engineOff(); buzz(30); };
  $("fin-next").onclick = permis;
}

/* ---------- letter ---------- */
let letterN = 0;
function letter() {
  show("letter"); radio.letter(); const my = ++letterN, alive = () => g.screen === "letter" && letterN === my;
  const sc = $("s-letter"); sc.scrollTop = 0; sc.classList.add("typing"); $("lt-sign").textContent = SIGNOFF; $("lt-sign").hidden = !SIGNOFF;
  // tawqi3: tswira ila kayna, wla "Amine" b lkhat
  const sg = sc.querySelector(".sg"); sg.classList.remove("write"); if (SIGN_IMG) sg.innerHTML = `<img src="${SIGN_IMG.replace(/"/g, "")}" alt="Amine">`;
  typeLetter({ box: $("letter-body"), paras: LETTER, scroller: sc, isAlive: alive, onDone: () => { sc.classList.remove("typing"); sg.classList.add("write"); } });
  const box = $("rp-t"); box.value = store.reply || ""; box.oninput = () => { store.reply = box.value; save(); };
  // tsawer: mn camera wla mn tilifoun, katsghar 9bel ma tsifet
  const pics = []; let sentPics = [], voice = null;
  const shrink = (file) => new Promise((ok) => { const img = new Image(), u = URL.createObjectURL(file); img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), cv = document.createElement("canvas"); cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); cv.toBlob((b) => ok(b || file), "image/jpeg", .86); }; img.onerror = () => { URL.revokeObjectURL(u); ok(file); }; img.src = u; });
  const drawPics = () => { const box = $("rp-pics"); box.innerHTML = ""; pics.forEach((b, n) => { const d = document.createElement("div"); d.className = "rp-pic" + (b.framed ? " framed" : ""); d.style.backgroundImage = `url(${b.url})`; const x = document.createElement("button"); x.textContent = "✕"; x.setAttribute("aria-label", "7eydi"); x.onclick = () => { URL.revokeObjectURL(b.url); pics.splice(n, 1); drawPics(); }; d.appendChild(x); if (b.framed) { const sv = document.createElement("button"); sv.className = "sv"; sv.textContent = "⤓"; sv.setAttribute("aria-label", "Sajjli"); sv.onclick = () => saveBlob(b, "samia-2-ans.jpg"); d.appendChild(sv); } box.appendChild(d); }); };
  const addPics = async (e, framed) => { const fs = [...e.target.files].slice(0, 6 - pics.length); e.target.value = ""; for (const f of fs) { const b = framed ? await frameSelfie(f) : await shrink(f); b.url = URL.createObjectURL(b); b.framed = framed; pics.push(b); } drawPics(); if (fs.length) $("rp-st").textContent = ""; };
  $("rp-cam").onchange = (e) => addPics(e, false); $("rp-gal").onchange = (e) => addPics(e, false); $("rp-self").onchange = (e) => addPics(e, true);
  // sowt
  const setVoice = (b) => { if (voice) URL.revokeObjectURL(voice.url); voice = b; if (b) { b.url = URL.createObjectURL(b); $("rp-aud").src = b.url; } $("rp-voice").hidden = !b; };
  $("rp-vx").onclick = () => setVoice(null);
  recorder({ btn: $("rp-mic"), label: $("t-mic"), onBlob: (b) => { setVoice(b); $("rp-st").textContent = ""; }, onError: () => ($("rp-st").textContent = "Khassk t3tih l7a9 l micro bach tsejjli 🎙️") });
  $("rp-send").onclick = async () => {
    const t = box.value.trim(); if (!t && !pics.length && !voice) { $("rp-st").textContent = "Kteb chi haja, wla zidi tswira wla sowt 9bel ✍️"; box.focus(); return; }
    $("rp-send").disabled = true; $("rp-st").textContent = pics.length || voice ? "Kantsifet…" : "Kantsifetha…";
    const u = new URL(NOTIFY), topic = u.pathname.slice(1); let ok = true, msgUsed = false;
    try {
      if (!pics.length && !voice) { const r = await fetch(u.origin + "/", { method: "POST", body: JSON.stringify({ topic, title: "Rissala mn Samia 💌", message: t, tags: ["love_letter"], priority: 4 }) }); ok = r.ok; }
      for (let n = 0; n < pics.length; n++) {
        try { await notifyFile(pics[n], `samia-${Date.now()}-${n + 1}.jpg`, pics.length > 1 ? `Tswira mn Samia 💌 (${n + 1}/${pics.length})` : "Tswira mn Samia 💌", !msgUsed && t ? t : ""); msgUsed = true; } catch (e) { ok = false; }
      }
      if (voice) { const ext = /mp4|m4a|aac/.test(voice.type) ? "m4a" : "webm"; try { await notifyFile(voice, `samia-sowt-${Date.now()}.${ext}`, "Sowt mn Samia 🎙️", !msgUsed && t ? t : "", "microphone"); msgUsed = true; } catch (e) { ok = false; } }
      if (!ok) throw 0;
      $("rp-st").textContent = "Wslat l Amine ♥ ghadi ychoufha daba"; sentPics = pics.splice(0); setTimeout(drawPics, 2500); setTimeout(() => setVoice(null), 2500); store.sent = (store.sent || 0) + 1; save(); buzz([20, 40, 80]); audio.ring();
    } catch (e) { $("rp-st").textContent = "Ma wslatch, chouf l'internet w 3awdi"; }
    $("rp-send").disabled = false; $("rp-wa").hidden = false;
    const files = (pics.length ? pics : sentPics).map((b, n) => new File([b], `samia-${n + 1}.jpg`, { type: "image/jpeg" }));
    $("rp-wa").href = "https://wa.me/?text=" + encodeURIComponent(t || "💌");
    $("rp-wa").onclick = (ev) => { if (files.length && navigator.canShare && navigator.canShare({ files })) { ev.preventDefault(); navigator.share({ files, text: t }).catch(() => {}); } };
  };
  // bonat, lcadeau l7a9i9i, bra 2027
  $("bons").hidden = !COUPONS.length; coupons({ list: $("bon-list"), items: COUPONS, store, save, buzz, ring: () => audio.ring() });
  $("hunt").hidden = !HUNT; $("hunt-t").textContent = HUNT; $("hunt-t").hidden = true; $("hunt-go").hidden = false; $("hunt-go").onclick = () => { $("hunt-go").hidden = true; $("hunt-t").hidden = false; buzz([20, 40, 80]); audio.ring(); };
  lockedLetter({ box: $("l27"), count: $("l27-count"), txt: $("l27-txt"), paras: LETTER27, open: location.hash.includes("open27"), isAlive: alive });
  $("p-album").onclick = album; $("p-again").onclick = again;
}

/* ---------- driving licence ---------- */
function permis() {
  show("permis"); setTimeout(() => cancelAnimationFrame(goldRAF), 700);
  const cv = $("permis-cv"), c = cv.getContext("2d"), img = new Image();
  const draw = () => {
    const bg = c.createLinearGradient(0, 0, 1000, 630); bg.addColorStop(0, "#f6d5dc"); bg.addColorStop(.5, "#f3e6cc"); bg.addColorStop(1, "#cfe0f2"); c.fillStyle = bg; c.beginPath(); c.roundRect ? c.roundRect(0, 0, 1000, 630, 34) : c.rect(0, 0, 1000, 630); c.fill();
    c.globalAlpha = .12; c.strokeStyle = "#b00a22"; c.lineWidth = 2; for (let i = 0; i < 34; i++) { c.beginPath(); for (let x = 0; x <= 1000; x += 20) c.lineTo(x, i * 20 + Math.sin(x / 90 + i * .5) * 16); c.stroke(); } c.globalAlpha = 1;
    c.fillStyle = "#a30d26"; c.fillRect(0, 0, 1000, 92); c.fillStyle = "#fff0c2"; c.textAlign = "left"; c.textBaseline = "middle"; c.font = "600 50px Jost,sans-serif"; c.fillText(PERMIS.title, 40, 50); c.textAlign = "right"; c.font = "60px Parisienne,cursive"; c.fillText("Amine", 960, 46);
    c.save(); c.beginPath(); c.rect(40, 130, 300, 400); c.clip(); if (img.complete && img.naturalWidth) c.drawImage(img, 40, 130, 300, 400); c.restore(); c.strokeStyle = "#c8923e"; c.lineWidth = 6; c.strokeRect(40, 130, 300, 400);
    c.textAlign = "left"; c.fillStyle = "#3a0f17";
    const rows = PERMIS.rows.slice(0, 7), gap = 400 / Math.max(5, rows.length);
    c.font = "500 25px Jost,sans-serif"; const vx = Math.min(640, 380 + Math.max(...rows.map((r) => c.measureText(r[0]).width)) + 26);
    rows.forEach(([lab, val], i) => {
      const y = 150 + i * gap + gap / 2 - 18; val = val.replace("{car}", model.toUpperCase()).replace("{color}", (COLORS.find((k) => k.c === color) || {}).f || "").replace("{gold}", g.gold).trim();
      c.font = "500 25px Jost,sans-serif"; c.fillStyle = "#a30d26"; c.fillText(lab, 380, y);
      c.fillStyle = "#3a0f17"; let fz = i ? 33 : 40; do { c.font = `${i ? 500 : 600} ${fz}px Jost,sans-serif`; fz -= 2; } while (c.measureText(val).width > 960 - vx && fz > 18); c.fillText(val, vx, y);
      c.strokeStyle = "rgba(163,13,38,.15)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(380, y + gap / 2); c.lineTo(960, y + gap / 2); c.stroke();
    });
    c.font = "500 27px Jost,sans-serif"; c.fillStyle = "#7a5a3a"; c.fillText(PERMIS.foot, 40, 584); c.textAlign = "right"; c.fillStyle = "#a30d26"; c.fillText(PERMIS.corner, 960, 584);
  };
  img.onload = draw; img.src = "img/p13.jpg"; draw();
  $("p-save").onclick = () => cv.toBlob(async (b) => {
    if (!b) return; const f = new File([b], "permis-samia.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  $("to-letter").onclick = letter;
}
function again() { W.clear(); W.setRegion(0, true); W.withBow = true; W.buildCar(model, color); g.r = 0; garage(); }
// album: ktab, katgelbi fih page b page
function album() {
  const book = $("book"); book.innerHTML = ""; show("album");
  const list = [...REGIONS.flatMap((r) => r.photos), ...STOPS.filter((s) => s.img).map((s) => [s.img, s.t]), ...ALBUM_MORE];
  const pages = [`<div class="pg cover"><svg class="cv-bow"><use href="#bow"/></svg><p class="script">Album dyalna</p><b>2 ans</b><small>20.12.2024 → 20.12.2026</small></div>`,
    ...list.map(([id], n) => `<div class="pg photo-pg"><figure><div class="stuck" style="background-image:url(img/${id}.jpg)"><i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i></div></figure><p class="pg-cap"></p><span class="pg-n">${n + 1}</span></div>`),
    `<div class="pg end"><p class="script">W ba9i lktab twil…</p><p>Bjoj, inchallah ❤️</p></div>`];
  const leaves = pages.map((html, n) => {
    const lf = document.createElement("div"); lf.className = "leaf"; lf.style.zIndex = pages.length - n;
    lf.innerHTML = html + `<div class="pg back"></div>`; const cap = lf.querySelector(".pg-cap"); if (cap) cap.textContent = list[n - 1][1] || "";
    book.appendChild(lf); return lf;
  });
  let at = 0;
  const set = () => { leaves.forEach((lf, n) => { lf.classList.toggle("turned", n < at); lf.style.zIndex = n < at ? n + 1 : pages.length - n + 100; }); $("bk-n").textContent = at === 0 ? "Tapi bach t7elli" : at >= pages.length - 1 ? "Lkher" : `${at} / ${list.length}`; $("bk-prev").disabled = at === 0; $("bk-next").disabled = at >= pages.length - 1; };
  const go = (d) => {
    const n = Math.max(0, Math.min(pages.length - 1, at + d)); if (n === at) return;
    const lf = leaves[d > 0 ? at : n]; // the leaf that turns stays on top while it turns
    lf.classList.add("moving"); clearTimeout(lf._t); lf._t = setTimeout(() => lf.classList.remove("moving"), 1050);
    at = n; set(); audio.coin(at % 5); buzz(8);
  };
  $("bk-next").onclick = () => go(1); $("bk-prev").onclick = () => go(-1);
  let sx = null;
  book.onpointerdown = (e) => { sx = e.clientX; };
  book.onpointerup = (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); else { const r = book.getBoundingClientRect(); go(e.clientX > r.left + r.width * .35 ? 1 : -1); } };
  set();
  $("al-x").onclick = () => show("letter");
}

if (TEST) window.__t = { g, W, step, show, party, voice, radio, get pty() { return pty; }, final, letter, permis, album, mapScr, egg, openStop, openPhoto, startRegion, go, run: (s) => { for (let i = 0; i < s * 30; i++) step(1 / 30); } };
