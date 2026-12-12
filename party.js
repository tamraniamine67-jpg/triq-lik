// L'i7tifal: 24 feux d'artifice, wa7da l kol ch-har. Kol ch-har kay9errebkom l ba3d.
// F lkher kattla9aw, katchedd f yeddha, "2 ans" kaytktab f sma, w katmchiw bjoj.
const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const PAL = [["#ff4d6a", "#ffd0d8"], ["#ffcf7a", "#fff3cf"], ["#ff8fb8", "#ffe3ee"], ["#6ab8ff", "#e2f1ff"], ["#f0dcc3", "#ffffff"]];
const N = 24;
import { SVG } from "./couple.js?v=45";

export function startParty({ canvas, month, count, hint, after, audio, buzz, bottom = 0, onEnd }) {
  const c = canvas.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight - bottom;
  canvas.style.height = h + "px"; canvas.width = w * dpr; canvas.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rockets = [], sparks = [], text = [], conf = [];
  let p_end = false, n = 0, raf, lastT = performance.now(), done = false, hold = null, doneT = 0, stopped = false, metT = -1;
  const stars = Array.from({ length: 110 }, () => [Math.random() * w, Math.random() * h * .7, Math.random() * 1.3 + .3, Math.random() * 6]);
  const S = Math.min(h * .25, w * .5), G = h * .92; // person height, ground line
  const her = { kind: "her", x: w * .4, tx: w * .4, y: G, s: S, ph: 0, face: 1 };
  const him = { kind: "him", x: w * .9, tx: w * .9, y: G, s: S * 1.08, ph: Math.PI, face: -1 };
  const meet = w * .5, gap = S * .15; her.x = her.tx = meet - gap;

  function label(k) { // ch-har k (1..24): mn 20.01.2025 l 20.12.2026
    const d = new Date(2024, 11 + k, 20);
    month.textContent = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`; month.classList.remove("in"); void month.offsetWidth; month.classList.add("in");
    count.textContent = `${k} / ${N}`;
  }
  function launch(x, y) {
    if (n >= N || stopped) return;
    n++; const tx = x ?? w * (.15 + Math.random() * .7), ty = Math.max(h * .12, Math.min(h * .5, y ?? h * (.14 + Math.random() * .3)));
    rockets.push({ sx: w / 2 + (tx - w / 2) * .4, sy: h * .86, tx, ty, t: 0, k: n, p: PAL[n % PAL.length], heart: n % 3 === 0 || n === N });
    him.tx = w * .9 + (meet + gap - w * .9) * n / N;
    label(n); buzz(8); hint.classList.add("off");
    if (n === N) clearInterval(hold);
  }
  function boom(r) {
    const m = r.heart ? 80 : 66, sc = Math.min(w, 520) * (r.k === N ? .0058 : .0044);
    for (let i = 0; i < m; i++) {
      let vx, vy; const a = i / m * Math.PI * 2;
      if (r.heart) { vx = 16 * Math.sin(a) ** 3; vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); vx *= 9 * sc / 2.2; vy *= 9 * sc / 2.2; }
      else { const s = (70 + Math.random() * 110) * sc / 2.2 * 1.25; vx = Math.cos(a + Math.random() * .2) * s; vy = Math.sin(a + Math.random() * .2) * s; }
      sparks.push({ x: r.tx, y: r.ty, vx, vy, l: 0, m: 1.4 + Math.random() * .6, c: r.p[i % 4 === 0 ? 1 : 0], s: 1.5 + Math.random() * 1.4 });
    }
    audio.boom ? audio.boom() : audio.thud(); audio.coin(r.k);
  }
  function finale() {
    if (stopped || done) return; done = true; doneT = 0; audio.ring(); buzz([40, 60, 40, 60, 160]);
    const o = document.createElement("canvas"); o.width = w; o.height = h; const oc = o.getContext("2d"), fs = Math.min(w * .37, 230);
    oc.font = `${fs}px Parisienne,cursive`; oc.textAlign = "center"; oc.textBaseline = "middle"; oc.fillText("2 ans", w / 2, h * .27);
    const id = oc.getImageData(0, 0, w, h).data, pts = []; for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) if (id[(y * w + x) * 4 + 3] > 130) pts.push([x, y]);
    for (let i = pts.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [pts[i], pts[k]] = [pts[k], pts[i]]; }
    pts.slice(0, 1000).forEach(([x, y]) => { const a = Math.random() * 6.28; text.push({ sx: meet, sy: G - S * 1.2, tx: x, ty: y, d: Math.random() * .7, a, c: ["#fff0c8", "#ffd27a", "#ff9db8", "#ffffff"][Math.random() * 4 | 0], ph: Math.random() * 6 }); });
    for (let i = 0; i < 70; i++) conf.push({ x: Math.random() * w, y: -Math.random() * h, vy: 30 + Math.random() * 50, a: Math.random() * 6, s: 5 + Math.random() * 6, c: ["#ff4d6a", "#ffcf7a", "#ff8fb8", "#f0dcc3", "#6ab8ff"][i % 5] });
    month.classList.remove("in"); count.textContent = ""; setTimeout(() => { if (!stopped) after.hidden = false; }, 2600);
  }
  const heart = (x, y, s) => { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .8, y - s, x, y - s * .25); c.bezierCurveTo(x + s * .8, y - s, x + s * 1.5, y - s * .1, x, y + s * .9); c.fill(); };

  // ----- ana w nti (personnages anime, f DOM fo9 sma) -----
  const box = document.createElement("div"); box.className = "couple"; canvas.after(box);
  const u = S / 210, mk = (html) => { const d = document.createElement("div"); d.className = "cp"; d.innerHTML = html; box.appendChild(d); return d; };
  const E = { her: mk(SVG.her()), him: mk(SVG.him()), hug: mk(SVG.hug()), back: mk(SVG.back()) };
  const DIM = { her: [120, 210], him: [120, 222], hug: [210, 222], back: [210, 222] };
  const place = (k, cx, gy, sc = 1) => { const [wu, hu] = DIM[k], el = E[k]; el.style.width = wu * u + "px"; el.style.height = hu * u + "px"; el.style.left = cx - wu * u / 2 + "px"; el.style.top = gy - hu * u + "px"; el.style.transform = `scale(${sc})`; };
  const vis = (k, on) => E[k].classList.toggle("on", on);
  const cls = (k, c, on) => E[k].firstElementChild.classList.toggle(c, on);
  her.x = her.tx = meet - 38 * u; him.tx = him.x;
  let heartT = 0;
  const floatHeart = (x, y) => { const sp = document.createElement("i"); sp.className = "hh"; sp.textContent = "♥"; sp.style.left = x + (Math.random() - .5) * 60 * u + "px"; sp.style.top = y + "px"; sp.style.fontSize = 10 + Math.random() * 16 * u * 2 + "px"; box.appendChild(sp); setTimeout(() => sp.remove(), 2600); };
  function people(dt, t) {
    const away = done && doneT > 10 ? Math.min(1, (doneT - 10) / 9) : 0;
    if (away > 0 && !after.classList.contains("go")) after.classList.add("go");
    const target = meet + 40 * u, k0 = him.x;
    if (n > 0) him.tx = w * .9 + (target - w * .9) * n / N;
    const d = him.tx - him.x; him.moving = Math.abs(d) > 1;
    if (him.moving) him.x += Math.sign(d) * Math.min(Math.abs(d), S * .9 * dt);
    if (n === N && metT < 0 && Math.abs(him.x - target) < 2) { metT = 0; audio.ring(); buzz([30, 40, 90]); setTimeout(finale, 1600); }
    if (metT >= 0) metT += dt;
    if (away >= 1 && onEnd && !p_end) { p_end = true; setTimeout(() => !stopped && onEnd(), 2500); }
    const give = metT >= 0 && metT < 1.1, hug = metT >= 1.1 && !away;
    vis("her", !hug && !away); vis("him", !hug && !away); vis("hug", hug); vis("back", away > 0);
    if (!hug && !away) {
      place("her", her.x, G); place("him", him.x, G);
      cls("him", "walking", him.moving); cls("her", "idle", true); cls("him", "idle", !him.moving);
      cls("her", "happy", metT >= 0 || n >= N - 2); cls("him", "happy", metT >= 0); cls("him", "give", give);
      E.her.style.opacity = 1;
    }
    if (hug) { place("hug", meet, G); heartT += dt; if (heartT > .28) { heartT = 0; floatHeart(meet, G - 230 * u); } }
    if (away > 0) { const sc = 1 - away * .6, gy = G - away * h * .1; place("back", meet, gy, sc); cls("back", "walking", away < 1); E.back.style.opacity = away > .85 ? (1 - away) / .15 : 1; }
    if (metT >= 0 && metT < 1.1) { const kk = Math.min(1, metT / .5); c.globalAlpha = kk; c.fillStyle = "#ff4f73"; heart(meet, G - 240 * u, 16 * u * kk * (1 + Math.sin(t / 220) * .08)); c.globalAlpha = 1; }
  }

  function frame(t) {
    if (stopped) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, Math.max(0, (t - lastT) / 1000)); lastT = t;
    const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#14061e"); bg.addColorStop(.5, "#45123a"); bg.addColorStop(.8, "#b4566e"); bg.addColorStop(1, "#e8a08a");
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.fillStyle = bg; c.fillRect(0, 0, w, h);
    stars.forEach(([x, y, s, p]) => { c.globalAlpha = .3 + .3 * Math.sin(t / 700 + p); c.fillStyle = "#fff"; c.fillRect(x, y, s, s); });
    c.globalAlpha = 1;
    c.fillStyle = "#5a1838"; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, h * .8 + Math.sin(x / w * 4 + 1) * h * .03); c.lineTo(w, h); c.fill();
    c.fillStyle = "#3a0c26"; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, G - S * .02 + Math.sin(x / w * 2.4) * S * .04); c.lineTo(w, h); c.fill();
    for (let i = 0; i < 22; i++) { const x = (i * 97.3) % w, y = h * .8 + (i * 41 % 40); c.globalAlpha = .45 + .25 * Math.sin(t / 500 + i); c.fillStyle = "#ffd08a"; c.fillRect(x, y, 2, 2); }
    c.globalCompositeOperation = "lighter";
    for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.t += dt / .75; const u = Math.min(1, r.t), e = 1 - (1 - u) ** 2, x = r.sx + (r.tx - r.sx) * e, y = r.sy + (r.ty - r.sy) * e; c.globalAlpha = .9; const g = c.createRadialGradient(x, y, 0, x, y, 8); g.addColorStop(0, "#fff3e0"); g.addColorStop(1, "rgba(255,200,140,0)"); c.fillStyle = g; c.fillRect(x - 8, y - 8, 16, 16); sparks.push({ x, y, vx: (Math.random() - .5) * 16, vy: 30 + Math.random() * 20, l: 0, m: .5, c: "#ffcf9a", s: 1.2 }); if (u >= 1) { rockets.splice(i, 1); boom(r); } }
    for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.l += dt; if (p.l > p.m) { sparks.splice(i, 1); continue; } const f = Math.exp(-dt * 1.5); p.vx *= f; p.vy = p.vy * f + 26 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.l / p.m; c.globalAlpha = k * .9; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.s * (.5 + k * .6), 0, 7); c.fill(); c.globalAlpha = k * .14; c.beginPath(); c.arc(p.x, p.y, p.s * 3.2, 0, 7); c.fill(); }
    if (done) {
      doneT += dt;
      text.forEach((p) => { const u = Math.max(0, Math.min(1, (doneT - p.d) / 1.8)), k = 1 - (1 - u) ** 3, x = p.sx + (p.tx - p.sx) * k + Math.sin(k * Math.PI) * Math.cos(p.a) * 80, y = p.sy + (p.ty - p.sy) * k + Math.sin(k * Math.PI) * Math.sin(p.a) * 50; c.globalAlpha = u ? .5 + .4 * Math.sin(t / 300 + p.ph) ** 2 : 0; c.fillStyle = p.c; c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill(); c.globalAlpha *= .14; c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.fill(); });
      if (Math.random() < dt * .8) { const p = PAL[Math.random() * 5 | 0]; rockets.push({ sx: w * Math.random(), sy: h * .86, tx: w * (.08 + Math.random() * .84), ty: h * (.06 + Math.random() * .34), t: 0, k: 1, p, heart: Math.random() < .4 }); }
    }
    c.globalCompositeOperation = "source-over";
    people(dt, t);
    if (done) { c.globalAlpha = .9; conf.forEach((p) => { p.y += p.vy * dt; p.x += Math.sin(t / 800 + p.a) * .5; if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; } c.fillStyle = p.c; heart(p.x, p.y, p.s * .65); }); }
    c.globalAlpha = 1;
  }
  canvas.onpointerdown = (e) => { if (n >= N) return; launch(e.clientX, e.clientY); clearInterval(hold); hold = setInterval(() => launch(), 380); };
  const up = () => clearInterval(hold); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  count.textContent = `0 / ${N}`; month.textContent = ""; after.hidden = true; after.classList.remove("go"); hint.classList.remove("off");
  lastT = performance.now(); raf = requestAnimationFrame(frame);
  return { launch, stop() { stopped = true; box.remove(); cancelAnimationFrame(raf); clearInterval(hold); canvas.onpointerdown = null; removeEventListener("pointerup", up); removeEventListener("pointercancel", up); } };
}
