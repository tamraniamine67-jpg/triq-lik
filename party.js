// L'i7tifal: 24 feux d'artifice, wa7da l kol ch-har. Kol ch-har kay9errebkom l ba3d.
// F lkher kattla9aw, katchedd f yeddha, "2 ans" kaytktab f sma, w katmchiw bjoj.
const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const PAL = [["#ff4d6a", "#ffd0d8"], ["#ffcf7a", "#fff3cf"], ["#ff8fb8", "#ffe3ee"], ["#6ab8ff", "#e2f1ff"], ["#f0dcc3", "#ffffff"]];
const N = 24;

export function startParty({ canvas, month, count, hint, after, audio, buzz, bottom = 0, onEnd }) {
  const c = canvas.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight - bottom;
  canvas.style.height = h + "px"; canvas.width = w * dpr; canvas.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rockets = [], sparks = [], text = [], conf = [];
  let p_end = false, n = 0, raf, lastT = performance.now(), done = false, hold = null, doneT = 0, stopped = false, metT = -1;
  const stars = Array.from({ length: 110 }, () => [Math.random() * w, Math.random() * h * .7, Math.random() * 1.3 + .3, Math.random() * 6]);
  const S = Math.min(h * .2, w * .42), G = h * .9; // person height, ground line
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

  // ----- the two of us -----
  const COL = { skinG: "#f8d6c2", skinB: "#e8b896", hij: "#9cc0cf", hijD: "#7aa1b4", sweat: "#f8f3ec", knit: "#e2d8cb", jeans: "#5d7598", jeansD: "#4a5f80", hair: "#2a1712", shoe: "#3a2a2a", blush: "rgba(255,120,150,.45)", mouth: "#8c1a2c" };
  function body(p, holdAt, hug) {
    const s = p.s, f = p.face || 1, X = (u) => p.x + u * s * f, Y = (v) => p.y + v * s, sw = Math.sin(p.ph), step = p.moving ? 1 : 0, back = p.back;
    const L = []; // [kind, data, color, width]
    const line = (x1, y1, x2, y2, wd, col) => L.push(["l", [x1, y1, x2, y2], col, wd * s]);
    const poly = (pts, col) => L.push(["p", pts.map(([u, v]) => [X(u), Y(v)]), col]);
    const circ = (u, v, r, col) => L.push(["c", [X(u), Y(v), r * s], col]);
    const ell = (u, v, rx, ry, col) => L.push(["e", [X(u), Y(v), rx * s, ry * s], col]);
    const inner = holdAt ? Math.sign(holdAt[0] - p.x) * f : 0;
    const legs = (hip, len, col, colD) => { line(X(-.04), Y(hip), X(-.04 + sw * .13 * step), Y(-.03), .085, colD); line(X(.04), Y(hip), X(.04 - sw * .13 * step), Y(-.03), .085, col); ell(-.04 + sw * .13 * step + .03, -.02, .055, .03, COL.shoe); ell(.04 - sw * .13 * step + .03, -.02, .055, .03, COL.shoe); };
    const arm = (sd, sx, sy, hy, wd, col, skin) => { let ex, ey; if (hug) { ex = X(sd * .02 + .2); ey = Y(sy + .12); } else if (sd === inner && holdAt) { ex = holdAt[0]; ey = holdAt[1]; } else { ex = X(sd * (sx + .02) + (sd > 0 ? -sw : sw) * .11 * step); ey = Y(hy); } line(X(sd * sx), Y(sy), ex, ey, wd, col); L.push(["c", [ex, ey, wd * s * .62], skin]); };
    if (p.kind === "him") {
      legs(-.44, .4, COL.jeans, COL.jeansD);
      poly([[-.14, -.8], [.14, -.8], [.12, -.42], [-.12, -.42]], COL.sweat);
      poly([[-.07, -.86], [.07, -.86], [.08, -.78], [-.08, -.78]], COL.sweat);
      circ(0, -.95, .11, COL.skinB);
      [[-.07, -1.02], [-.02, -1.06], [.04, -1.05], [.09, -1.0], [-.1, -.96], [.1, -.95]].forEach(([u, v]) => circ(u, v, .052, COL.hair));
      if (!back) { L.push(["face", [X(.03), Y(-.94), s, f, p.happy], COL.mouth]); }
      [-1, 1].forEach((sd) => arm(sd, .13, -.78, -.46, .07, COL.sweat, COL.skinB));
    } else {
      legs(-.4, .37, COL.jeans, COL.jeansD);
      poly([[-.13, -.72], [.13, -.72], [.15, -.36], [-.15, -.36]], COL.sweat);
      poly([[-.12, -.93], [.12, -.93], [.17, -.62], [-.17, -.62]], COL.hijD);
      circ(0, -.9, .118, COL.hij);
      if (!back) { ell(.03, -.885, .075, .085, COL.skinG); L.push(["face", [X(.05), Y(-.885), s, f, p.happy], COL.mouth]); }
      [-1, 1].forEach((sd) => arm(sd, .12, -.68, -.38, .065, COL.sweat, COL.skinG));
    }
    return L;
  }
  function paint(L, rim) {
    c.lineCap = c.lineJoin = "round";
    L.forEach(([t, d, col, wd]) => {
      c.beginPath();
      if (t === "face") { if (rim) return; const [x, y, s, f, happy] = d; c.fillStyle = COL.blush; c.beginPath(); c.ellipse(x + .045 * s * f, y + .03 * s, .022 * s, .012 * s, 0, 0, 7); c.fill(); c.strokeStyle = "#3a1a1c"; c.lineWidth = Math.max(1.2, .012 * s); c.beginPath(); if (happy) c.arc(x + .03 * s * f, y - .005 * s, .016 * s, Math.PI * 1.1, Math.PI * 1.9); else { c.moveTo(x + .02 * s * f, y - .01 * s); c.lineTo(x + .04 * s * f, y - .01 * s); } c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x + .035 * s * f, y + .04 * s, (happy ? .02 : .012) * s, 0, Math.PI); c.fill(); return; }
      c.fillStyle = c.strokeStyle = rim ? "rgba(40,6,22,.55)" : col;
      const g = rim ? 1.6 : 0;
      if (t === "l") { c.lineWidth = wd + g * 2; c.moveTo(d[0], d[1]); c.lineTo(d[2], d[3]); c.stroke(); }
      else if (t === "c") { c.arc(d[0], d[1], d[2] + g, 0, 7); c.fill(); }
      else if (t === "e") { c.ellipse(d[0], d[1], d[2] + g, d[3] + g, 0, 0, 7); c.fill(); }
      else { c.moveTo(d[0][0], d[0][1]); d.slice(1).forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); if (g) { c.lineWidth = g * 2; c.stroke(); } c.fill(); }
    });
  }
  function people(dt, t) {
    const away = done && doneT > 10 ? Math.min(1, (doneT - 10) / 9) : 0;
    if (away > 0 && !after.classList.contains("go")) after.classList.add("go");
    [her, him].forEach((p) => {
      const d = p.tx - p.x, sp = p.s * 1.1 * dt;
      p.moving = Math.abs(d) > 1 || (away > 0 && away < 1);
      if (Math.abs(d) > 1) p.x += Math.sign(d) * Math.min(Math.abs(d), sp);
      if (p.moving) p.ph += dt * 7;
    });
    if (n === N && metT < 0 && Math.abs(him.x - him.tx) < 2) { metT = 0; audio.ring(); buzz([30, 40, 90]); setTimeout(finale, 1600); }
    if (metT >= 0) metT += dt;
    if (away >= 1 && onEnd && !p_end) { p_end = true; setTimeout(() => !stopped && onEnd(), 2500); }
    // walk away together, getting smaller
    const sc = 1 - away * .55, base = G - away * h * .1;
    her.s = S * sc; him.s = S * 1.08 * sc; her.y = him.y = base;
    if (away > 0) { her.face = him.face = 1; her.x = meet - gap * sc; him.x = meet + gap * sc; her.tx = her.x; him.tx = him.x; }
    const hug = metT >= 0 && metT < 3.6 && !away, hand = metT >= 0 && !hug ? [meet, base - S * sc * .44] : null;
    her.happy = him.happy = metT >= 0; her.back = him.back = away > 0;
    if (hug) { her.x = meet - gap * .45; him.x = meet + gap * .45; } else if (metT >= 0 && !away) { her.x = meet - gap; him.x = meet + gap; }
    const shapes = [...body(her, hand, hug), ...body(him, hand, hug)];
    c.globalAlpha = 1; paint(shapes, true); paint(shapes, false);
    if (metT >= 0) { const k = Math.min(1, metT / .8), b = 1 + Math.sin(t / 260) * .08; c.globalAlpha = k * (1 - away * .6); c.fillStyle = "#ff4f73"; heart(meet, base - S * sc * (1.28 + k * .1), S * sc * .12 * b * k); }
    c.globalAlpha = 1;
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
  return { launch, stop() { stopped = true; cancelAnimationFrame(raf); clearInterval(hold); canvas.onpointerdown = null; removeEventListener("pointerup", up); removeEventListener("pointercancel", up); } };
}
