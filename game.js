import { LOCKED, OPEN_DATE, TOTAL_KM, INTRO, COLORS, REGIONS, PLATES, STOPS, LETTER, PARTY, SIGNOFF, NOTIFY, PERMIS, UI, RADIO, GIFTS, BUMPS } from "./data.js?v=30";
import { initWorld, update, resize, ready, W } from "./world.js?v=30";
import { startParty } from "./party.js?v=30";
import { audio } from "./audio.js?v=30";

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
  if (id !== "drive") radioUp = false;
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
for (const [id, t] of Object.entries(UI)) { const e = document.getElementById(id); if (!e || typeof t !== "string") continue; if (e.tagName === "TEXTAREA") e.placeholder = t; else e.textContent = t; }

(async function boot() {
  const bar = (p) => ($("load-fill").style.width = p + "%");
  try {
    bar(15);
    let three;
    for (const u of ["https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js", "https://unpkg.com/three@0.160.0/build/three.module.min.js"]) { try { three = await import(u); break; } catch (e) {} }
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
    $("load-t").textContent = "Tomobila ma bghatch tkhdem. Chouf l'internet, w 3awed 7ell l page.";
    return;
  }
  requestAnimationFrame(loop);
  if (LOCKED && !TEST && new Date() < OPEN_DATE) return lock();
  const jump = TEST && location.hash.split(":")[1]; if (jump) return peek(jump);
  intro();
})();

// page d ktaba: nban ghir had l blassa
function peek(v) {
  const [k, n] = v.split("-"); W.withBow = k === "intro"; W.buildCar(model, color);
  if (k === "photo") { W.setRegion(Math.max(0, REGIONS.findIndex((r) => r.photos.some((p) => p[0] === n))), true); W.fill(); openPhoto({ id: n, kind: "peek", o: { parent: null } }); phItem = null; $("ph-go").hidden = true; }
  else if (k === "stop") { g.region = +n || 0; openStop(); $("env-wrap").classList.add("gone"); $("paper").classList.add("on"); }
  else if (k === "letter") letter();
  else if (k === "album") album();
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
  let i = 0; const el = $("intro-line"); el.textContent = INTRO[0];
  $("s-intro").onclick = () => {
    if (el.classList.contains("out")) return;
    buzz(8); audio.start();
    if (++i >= INTRO.length) { $("s-intro").onclick = null; return garage(); }
    el.classList.add("out"); setTimeout(() => { el.textContent = INTRO[i]; el.classList.remove("out"); }, 420);
  };
}

function garage() {
  show("garage"); audio.engine(0);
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
  if (document.hidden && !TEST) return;
  const S = g.screen;
  if (["lock", "letter", "permis", "party", "final", "load", "album"].includes(S)) return;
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
    if (it.kind === "heart" && dx < 1.6 && z > -2.8) { it.hit = true; W.remove(it); g.gold++; g.streak++; audio.coin(g.streak); buzz(6); setGold(); if (g.turboT <= 0 && g.charge < 1) { g.charge = Math.min(1, g.charge + 1 / 14); setCharge(); if (g.charge >= 1) pop("Turbo wajed, brki 3la M"); } }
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
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("resize", () => resize(dashH()));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { audio.engineOff(); audio.music(false); radio.hold(); const v = $("vocal"); if (!v.paused) v.pause(); }
  else { last = performance.now(); if (voiceOn) $("vocal").play().catch(() => ($("vo-tap").hidden = false)); else radio.release(); }
});

/* ---------- radio: oghniyat kamlin f chacha dyal tomobila. Nti li katbddli, ma katbddel bo7dha.
   L player rasmi dyal YouTube (oghniya kamla). Ila ma khdemch, extrait rasmi dyal Apple Music. */
const MUSIC = ["drive", "voice", "photo", "stop", "party", "final", "permis", "letter"];
const MINI = ["drive", "voice", "photo"];
let radioUp = false;
const isMini = () => MINI.includes(g.screen) && !(radioUp && g.screen === "drive");
const dashH = () => (!MUSIC.includes(g.screen) ? 0 : isMini() ? 100 : 232);
function setUp(on) { radioUp = on; document.body.classList.toggle("mini", isMini()); $("r-btn").setAttribute("aria-expanded", on); if (W.cam) resize(dashH()); document.documentElement.style.setProperty("--dh", dashH() + "px"); }
const radio = (() => {
  const a = $("song");
  let i = store.song || 0, want = false, held = false, started = false, yt = null, ytOn = false, mode = "yt", loading = false, fixed = {};
  const playing = () => (mode === "yt" ? ytOn : !a.paused);
  const ui = () => {
    const on = playing(), s = RADIO[i]; $("r-t").textContent = s.t; $("r-a").textContent = s.a; $("r-play").textContent = on ? "❚❚" : "►"; $("r-play").setAttribute("aria-label", on ? "W9ef" : "Khddem");
    $("screen").classList.toggle("preview", mode !== "yt"); $("screen").classList.toggle("idle", mode === "yt" && !on); $("art-t").textContent = "♪ " + s.t; $("tap-music").hidden = on || !started || held; $("vinyl").classList.toggle("on", on);
    audio.music(!on && !voiceOn);
  };
  const play = () => { want = true; if (held) return; if (mode === "yt") { if (yt && yt.playVideo) yt.playVideo(); } else a.play().catch(ui); };
  const pause = () => { if (mode === "yt") { if (yt && yt.pauseVideo) yt.pauseVideo(); } else a.pause(); };
  const load = (k) => {
    i = (k + RADIO.length) % RADIO.length; store.song = i; save();
    if (mode === "yt") { if (yt && yt.loadVideoById) { yt.loadVideoById(RADIO[i].yt); if (held) setTimeout(() => yt.pauseVideo(), 300); } }
    else { a.src = RADIO[i].src; a.loop = true; }
    play(); ui(); if (started && g.screen === "drive") pop("♪ " + RADIO[i].t + " · " + RADIO[i].a, 2600);
  };
  const fallback = () => { if (mode !== "yt") return; mode = "pv"; ytOn = false; if (started) load(i); };
  function bootYT() {
    if (yt || loading) return; loading = true;
    const to = setTimeout(() => { if (!yt) fallback(); }, 10000);
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(to);
      yt = new YT.Player("yt", { videoId: RADIO[i].yt, playerVars: { playsinline: 1, rel: 0, modestbranding: 1, controls: 1 }, events: {
        onReady: () => { if (want && !held) play(); },
        onStateChange: (e) => { ytOn = e.data === 1 || e.data === 3; if (e.data === 1 && !want) want = true; if (e.data === 2 && !held) want = false; if (e.data === 0) { e.target.seekTo(0); e.target.playVideo(); } ui(); },
        onError: () => { pop("Had l'oghniya ma bghatch t7el hna"); fallback(); },
      } });
    };
    const sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api"; sc.onerror = () => { clearTimeout(to); fallback(); }; document.head.appendChild(sc);
  }
  a.onplay = a.onpause = a.onplaying = ui;
  a.onerror = async () => { // l lien dyal l'extrait tbddel? nsowlo Apple 3la jdid, mra wa7da
    const s = RADIO[i]; if (mode === "yt" || !started) return;
    if (!fixed[i]) { fixed[i] = 1; try { const r = await (await fetch(`https://itunes.apple.com/lookup?id=${s.id}&country=${s.c}`)).json(), u = r.results && r.results[0] && r.results[0].previewUrl; if (u && u !== s.src) { s.src = u; load(i); return; } } catch (e) {} }
    want = false; ui();
  };
  $("r-play").onclick = () => { if (playing()) { want = false; pause(); } else play(); ui(); };
  $("r-next").onclick = () => load(i + 1); $("r-prev").onclick = () => load(i - 1);
  ui(); bootYT();
  return {
    start() { started = true; ui(); },
    cue(k) { started = true; held = false; load(k ?? i); },
    hold() { held = true; pause(); ui(); },
    release() { held = false; if (want && started) play(); ui(); },
  };
})();
function setRadio() {}
$("r-btn").onclick = () => { if (radioUp) { radio.hold(); setUp(false); } else { setUp(true); radio.cue(); } };
const hideRadio = () => {};

/* ---------- photo moment ---------- */
let phItem = null;
function openPhoto(it) {
  phItem = it;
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
  W.cine(null); radio.hold(); radioUp = false;
  if (g.region < 3) { show("drive"); startRegion(g.region + 1); }
  else { show("drive"); g.outro = .01; g.boom = 0; g.ev = []; setRadio(false); }
};

/* ---------- voice surprise: it plays by itself, it cannot be stopped, then it leaves ---------- */
function unlockVoice() { // a tap is needed once so the phone lets it play later on its own
  const v = $("vocal"); if (v.dataset.ok) return; v.muted = true;
  const p = v.play(); if (p) p.then(() => { v.pause(); v.currentTime = 0; v.muted = false; v.dataset.ok = 1; }).catch(() => { v.muted = false; });
}
function voice() {
  g.callDone = true; voiceOn = true; show("voice"); hideRadio(); px = null; radio.hold(); audio.music(false);
  cine(true); W.cine({ a: .95, R: 10.5, y: 2.6, lx: 0, ly: 1.4, lz: -8, spin: .025 });
  $("s-voice").classList.add("on"); $("vo-tap").hidden = true; $("vo-card").classList.remove("bye");
  fetch("vocal.m4a?v=2").then((r) => r.arrayBuffer()).then((b) => { const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; return new C(1, 1, 44100).decodeAudioData(b); }).then((buf) => { const d = buf.getChannelData(0), n = Math.ceil(buf.duration * 20), sz = Math.floor(d.length / n); peaks = []; for (let i = 0; i < n; i++) { let m = 0; for (let k = i * sz; k < (i + 1) * sz; k += 8) m = Math.max(m, Math.abs(d[k])); peaks.push(m); } }).catch(() => {});
  const v = $("vocal"), c = $("wave").getContext("2d"); let wv;
  const end = () => {
    v.onended = null; voiceOn = false; cancelAnimationFrame(wv); $("vo-card").classList.add("bye");
    setTimeout(() => { $("s-voice").classList.remove("on"); cine(false); W.cine(null); show("drive"); radio.release(); }, 1400);
  };
  const go = () => { $("vo-tap").hidden = true; v.muted = false; v.currentTime = 0; v.play().then(() => buzz([20, 40, 20])).catch(() => ($("vo-tap").hidden = false)); };
  v.onended = end; v.onerror = () => setTimeout(end, 1500);
  $("vo-tap").onclick = go; audio.ring(); setTimeout(go, 1300);
  (function draw() {
    wv = requestAnimationFrame(draw); const t = v.currentTime, d = v.duration || 50; $("call-time").textContent = `${Math.floor(t / 60)}:${String(Math.floor(t) % 60).padStart(2, "0")}`; $("vo-bar").style.width = (t / d * 100) + "%";
    c.clearRect(0, 0, 600, 120);
    for (let i = 0; i < 48; i++) { const k = t * 20 + i - 24, a = peaks ? (peaks[Math.floor(k)] || 0) : Math.abs(Math.sin(k * .7) * Math.sin(k * .23)) * .5, h = 4 + Math.min(1, a * 1.6) * 100; c.fillStyle = i < 24 ? "#ffcfd9" : "#ffffff55"; c.beginPath(); c.roundRect ? c.roundRect(i * 12.5 + 2, 60 - h / 2, 7, h, 3.5) : c.rect(i * 12.5 + 2, 60 - h / 2, 7, h); c.fill(); }
  })();
}

/* ---------- celebration: 24 months, 24 fireworks ---------- */
let pty = null;
function party() {
  show("party"); setRadio(false); audio.engineOff(); audio.region(3); radio.cue(0); store.region = 0; save();
  $("pt-hint").textContent = PARTY.hint; $("pt-title").textContent = PARTY.title; $("pt-sub").textContent = PARTY.sub;
  if (pty) pty.stop();
  pty = startParty({ canvas: $("pt-cv"), month: $("pt-month"), count: $("pt-count"), hint: $("pt-hint"), after: $("pt-after"), audio, buzz, bottom: dashH(), onEnd: () => $("pt-go").click() });
  $("pt-go").onclick = () => { final(); setTimeout(() => { pty && pty.stop(); pty = null; }, 700); };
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
  let phase = 0, t0 = 0, lastT = performance.now(), shineT = 0;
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
      const a = Math.min(1, (t - shineT) / 900); c.globalAlpha = a;
      const gl = c.createRadialGradient(cx, cy, 10, cx, cy, w * .6); gl.addColorStop(0, "rgba(255,200,110,.35)"); gl.addColorStop(1, "rgba(255,200,110,0)"); c.fillStyle = gl; c.fillRect(0, 0, w, h);
      ch.forEach((f) => { for (let i = 0; i <= 60; i++) { const [x, y] = f(i / 60); c.lineWidth = 1.6; c.strokeStyle = GC[i & 3]; c.beginPath(); c.ellipse(x, y, 4.2, 2.6, i % 2 ? 1 : .2, 0, 7); c.stroke(); } });
      const s = ((t - shineT) / 2600) % 1.6, gr = c.createLinearGradient(cx - tw * .6, cy - fs * .4, cx + tw * .6, cy + fs * .4), st = (p, col) => p >= 0 && p <= 1 && gr.addColorStop(p, col);
      st(0, "#c8923e"); [[-.12, "#e3b55c"], [0, "#fffbe8"], [.12, "#e3b55c"]].forEach(([q, col]) => st(s + q, col)); st(1, "#b87f2e");
      c.font = `${fs}px Parisienne, cursive`; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "#000a"; c.shadowBlur = 18; c.shadowOffsetY = 8; c.lineWidth = 3; c.lineJoin = "round"; c.strokeStyle = "#9a6a22"; c.strokeText("Samia", cx, cy); c.shadowColor = "transparent"; c.fillStyle = gr; c.fillText("Samia", cx, cy); c.lineWidth = 1.4; c.strokeStyle = gr; c.strokeText("Samia", cx, cy);
      const hx = cx, hy = cy + fs * .62, b = 1 + Math.sin(t / 300) * .06; c.strokeStyle = "#e3b55c"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx, cy + fs * .26); c.lineTo(hx, hy - 12); c.stroke(); c.fillStyle = "#c8102e"; heart(hx, hy, 15 * b); c.fillStyle = "#ffffff77"; heart(hx - 5, hy - 5, 4);
      for (let i = 0; i < 6; i++) { const tw2 = (t / 700 + i * 1.7) % 3; if (tw2 < 1) { const q = Math.sin(tw2 * Math.PI) * 9, x = cx + Math.sin(i * 4.1) * tw * .5, y = cy + Math.cos(i * 2.7) * fs * .25; c.fillStyle = "#fffbe8"; c.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? q * .18 : q, an = k * Math.PI / 4; c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } c.fill(); } }
      c.globalAlpha = 1;
    }
  })();
  $("fin-melt").onclick = () => { $("fin-1").hidden = true; P.forEach((p) => { p.sx = p.sy = undefined; if (p.y < 0) p.y = Math.random() * h; }); phase = 1; t0 = performance.now(); audio.rev(); audio.engineOff(); buzz(30); };
  $("fin-next").onclick = permis;
}

/* ---------- letter ---------- */
function letter() {
  show("letter"); radio.release();
  const b = $("letter-body"); b.innerHTML = ""; $("s-letter").scrollTop = 0;
  LETTER.forEach((t) => { const p = document.createElement("p"); p.textContent = t; b.appendChild(p); });
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { root: $("s-letter"), threshold: .3 });
  [...b.children].forEach((p) => io.observe(p));
  const box = $("rp-t"); box.value = store.reply || ""; box.oninput = () => { store.reply = box.value; save(); };
  // tsawer: mn camera wla mn tilifoun, katsghar 9bel ma tsifet
  const pics = []; let sentPics = [];
  const shrink = (file) => new Promise((ok) => { const img = new Image(), u = URL.createObjectURL(file); img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), cv = document.createElement("canvas"); cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); cv.toBlob((b) => ok(b || file), "image/jpeg", .86); }; img.onerror = () => { URL.revokeObjectURL(u); ok(file); }; img.src = u; });
  const drawPics = () => { const box = $("rp-pics"); box.innerHTML = ""; pics.forEach((b, n) => { const d = document.createElement("div"); d.className = "rp-pic"; d.style.backgroundImage = `url(${b.url})`; const x = document.createElement("button"); x.textContent = "✕"; x.setAttribute("aria-label", "7eydi"); x.onclick = () => { URL.revokeObjectURL(b.url); pics.splice(n, 1); drawPics(); }; d.appendChild(x); box.appendChild(d); }); };
  const addPics = async (e) => { const fs = [...e.target.files].slice(0, 6 - pics.length); e.target.value = ""; for (const f of fs) { const b = await shrink(f); b.url = URL.createObjectURL(b); pics.push(b); } drawPics(); if (fs.length) $("rp-st").textContent = ""; };
  $("rp-cam").onchange = addPics; $("rp-gal").onchange = addPics;
  $("rp-send").onclick = async () => {
    const t = box.value.trim(); if (!t && !pics.length) { $("rp-st").textContent = "Kteb chi haja wla zidi tswira 9bel ✍️"; box.focus(); return; }
    $("rp-send").disabled = true; $("rp-st").textContent = pics.length ? "Kantsifet tsawer…" : "Kantsifetha…";
    const u = new URL(NOTIFY), topic = u.pathname.slice(1); let ok = true;
    try {
      if (!pics.length) { const r = await fetch(u.origin + "/", { method: "POST", body: JSON.stringify({ topic, title: "Rissala mn Samia 💌", message: t, tags: ["love_letter"], priority: 4 }) }); ok = r.ok; }
      for (let n = 0; n < pics.length; n++) {
        const q = new URLSearchParams({ filename: `samia-${Date.now()}-${n + 1}.jpg`, title: pics.length > 1 ? `Tswira mn Samia 💌 (${n + 1}/${pics.length})` : "Tswira mn Samia 💌", tags: "camera_flash", priority: "4" });
        if (n === 0 && t) q.set("message", t);
        const r = await fetch(`${u.origin}/${topic}?${q}`, { method: "PUT", body: pics[n] }); if (!r.ok) ok = false;
      }
      if (!ok) throw 0;
      $("rp-st").textContent = "Wslat l Amine ♥ ghadi ychoufha daba"; sentPics = pics.splice(0); setTimeout(drawPics, 2500); store.sent = (store.sent || 0) + 1; save(); buzz([20, 40, 80]); audio.ring();
    } catch (e) { $("rp-st").textContent = "Ma wslatch, chouf l'internet w 3awdi"; }
    $("rp-send").disabled = false; $("rp-wa").hidden = false;
    const files = (pics.length ? pics : sentPics).map((b, n) => new File([b], `samia-${n + 1}.jpg`, { type: "image/jpeg" }));
    $("rp-wa").href = "https://wa.me/?text=" + encodeURIComponent(t || "💌");
    $("rp-wa").onclick = (ev) => { if (files.length && navigator.canShare && navigator.canShare({ files })) { ev.preventDefault(); navigator.share({ files, text: t }).catch(() => {}); } };
  };
  $("lt-sign").textContent = SIGNOFF; $("lt-sign").hidden = !SIGNOFF; $("p-album").onclick = album; $("p-again").onclick = again;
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
  const list = [...REGIONS.flatMap((r) => r.photos), ...STOPS.filter((s) => s.img).map((s) => [s.img, s.t])];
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

if (TEST) window.__t = { g, W, step, show, party, voice, radio, get pty() { return pty; }, final, letter, permis, album, openStop, openPhoto, startRegion, go, run: (s) => { for (let i = 0; i < s * 30; i++) step(1 / 30); } };
