// Zyadat: lkhrita d triq + l2r9am, bra katkteb b7al machina, bonat, bra 2027, sowt w selfie.
import { NOTIFY, DISCORD } from "./data.js?v=52";

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- irsal: Discord (wla ntfy ila ma kaynch webhook) ---------- */
async function dc(content, file) {
  const parts = []; for (let i = 0; i < content.length || (!i && !parts.length); i += 1900) parts.push(content.slice(i, i + 1900));
  for (let n = 0; n < parts.length; n++) {
    const f = new FormData(); f.append("payload_json", JSON.stringify({ content: parts[n], username: "Samia 💌" }));
    if (file && n === 0) f.append("files[0]", file[0], file[1]);
    const r = await fetch(DISCORD + "?wait=true", { method: "POST", body: f });
    if (!r.ok) throw new Error("discord " + r.status);
  }
}
const cap = (title, message) => (message ? `**${title}**\n${message}` : `**${title}**`);
export async function notify(title, message, tags = ["love_letter"]) {
  if (DISCORD) return dc(cap(title, message));
  const u = new URL(NOTIFY), topic = u.pathname.slice(1);
  const r = await fetch(u.origin + "/", { method: "POST", body: JSON.stringify({ topic, title, message, tags, priority: 4 }) });
  if (!r.ok) throw new Error("ntfy " + r.status);
}
export async function notifyFile(blob, filename, title, message = "", tags = "camera_flash") {
  if (DISCORD) return dc(cap(title, message), [blob, filename]);
  const u = new URL(NOTIFY), topic = u.pathname.slice(1), q = new URLSearchParams({ filename, title, tags, priority: "4" });
  if (message) q.set("message", message);
  const r = await fetch(`${u.origin}/${topic}?${q}`, { method: "PUT", body: blob });
  if (!r.ok) throw new Error("ntfy " + r.status);
}
export async function saveBlob(blob, name, text = "") {
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}

/* ---------- lkhrita d triq + l2r9am ---------- */
const LON0 = 4, LONM = 47, LON1 = 131, LAT0 = 20, LAT1 = 53, SPLIT = .46;
const lonX = (lo) => lo < LONM ? (lo - LON0) / (LONM - LON0) * SPLIT : SPLIT + (lo - LONM) / (LON1 - LONM) * (1 - SPLIT);
const SEAS = [
  // lb7er labyad lmtwasset (m3a Talyan)
  [[-5.6, 36], [-2, 35.1], [3, 36.8], [10, 37.3], [11.1, 36.8], [10.2, 34.2], [11.2, 33.2], [15.2, 32.3], [19.8, 30.6], [20.1, 32.3], [23, 32.7], [25.2, 31.6], [29, 30.9], [32.3, 31.3], [34.5, 31.6], [35, 33.3], [36, 34.7], [35.8, 36.6], [34, 36.3], [32.5, 36.1], [30.5, 36.4], [28.2, 36.8], [27.2, 37.9], [26.4, 39.3], [26.2, 40.6], [23.8, 40.7], [22.6, 40.4], [23.3, 39.2], [24, 38], [23, 36.5], [21.7, 36.8], [21.1, 38.3], [20.2, 39.6], [19.4, 41], [19.5, 42], [18.5, 42.5], [16.5, 43.5], [15, 44.5], [13.6, 45.7], [12.3, 45.3], [12.4, 44.2], [13.6, 43.5], [14.4, 42.3], [16, 41.5], [17.8, 40.6], [18.5, 40.1], [17, 39.4], [17, 38.9], [16.1, 38], [15.6, 38.3], [15.6, 40], [14.8, 40.6], [13.7, 41.2], [12.4, 41.7], [11.1, 42.4], [10.3, 43.5], [8.8, 44.4], [7.5, 43.8], [6.2, 43.1], [4.5, 43.4], [3.1, 43.1], [3.2, 41.9], [0.9, 41], [-0.3, 39.5], [-5.6, 36]],
  // lb7er lk7el
  [[28, 41.2], [29, 41.2], [31, 41.1], [34, 42], [36, 41.6], [38, 41], [41.5, 41.5], [41.5, 42.6], [39.5, 44], [38, 44.5], [37.5, 45.3], [35, 45], [33.5, 44.5], [32.5, 45.4], [33.5, 46], [31.5, 46.6], [30.5, 46.4], [29.6, 45.3], [28.6, 44.2], [27.9, 42.5]],
  // bo7ayrat qazwin
  [[47, 44.5], [49, 46.5], [51, 47], [53, 46.8], [53, 45], [51.3, 44.4], [50.3, 44.4], [51, 43], [52.7, 42], [53, 40.5], [52.8, 39.5], [54, 37.3], [53.9, 36.9], [51, 36.7], [49, 37.5], [48.8, 38.5], [49.5, 40.2], [48, 42], [47.5, 43]],
  // lkhalij + b7er l3arab
  [[48.5, 30], [50.1, 30.1], [51.4, 27.9], [54.6, 26.6], [56.8, 27.1], [57.3, 25.8], [61.6, 25.2], [66.6, 25.4], [68, 23.7], [69, 22.8], [70, 22.5], [72.6, 21.2], [72.9, 20], [59.8, 20], [59.8, 22.4], [58.5, 23.5], [56.4, 24.8], [56, 26.2], [54, 24.2], [51.6, 24.5], [50.2, 26.5], [48.5, 28.5]],
  // lb7er l7mer
  [[32.5, 30], [34, 27.8], [35.8, 24], [37, 21], [39.6, 21], [37.8, 24.6], [36.2, 26.9], [34.9, 28.7], [34.6, 29.5], [33.3, 28.2]],
  // l7it dyal Chine w Korea
  [[110, 20], [110.5, 21.5], [113.5, 22.2], [116.5, 23], [118.5, 24.6], [119.6, 26], [120.5, 28], [122, 29.9], [121, 31], [121.8, 31.7], [120.8, 32.6], [119.3, 34.5], [120.3, 36], [122.5, 37], [121, 37.8], [119, 37.2], [118.8, 38], [117.6, 38.8], [118.9, 39.3], [121.2, 40.9], [122.3, 40.6], [121.2, 39], [122, 39], [124.3, 39.9], [125.2, 37.7], [126.6, 37], [126.4, 34.6], [127.5, 34.6], [129.3, 35.3], [129.4, 36.8], [128.4, 38.6], [129.7, 41], [130.6, 42.5], [133, 44], [133, 20]],
];
const ISLES = [[[12.4, 38.1], [15.6, 38.3], [15.1, 36.7], [12.4, 37.8]], [[8.4, 39], [9.6, 39.1], [9.8, 41], [9.5, 43], [8.6, 42.4], [8.4, 40.9]], [[23.5, 35.5], [26.3, 35.2], [24.5, 34.9]], [[32.3, 35], [34.6, 35.6], [33.9, 34.6]], [[120.1, 23], [121, 22], [121.9, 24.6], [121.5, 25.3], [120.6, 24.5]]];
const ROUTE = [[116.4, 36.2], [108.9, 34.3], [103.8, 36], [94.7, 40.1], [86, 41.6], [76, 39.5], [67, 39.7], [64.4, 39.8], [59.6, 36.3], [51.4, 35.7], [46.3, 38.1], [41.3, 39.9], [32.9, 39.9], [29, 41], [26, 40.9], [22.9, 40.6], [19.5, 41.3], [16.9, 41.1], [14.3, 41.5], [12.5, 42.4]];
const PLACES = [[116.4, 36.2, "Chine", "Amine", 1], [76, 39.5, "Triq l7arir", "", 0], [29, 41, "Istanbul", "", 0], [12.5, 42.4, "Talyan", "Samia", -1]];

function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function heartPath(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * .35); c.bezierCurveTo(x - s * 1.1, y - s * .45, x - s * .45, y - s * 1.15, x, y - s * .45); c.bezierCurveTo(x + s * .45, y - s * 1.15, x + s * 1.1, y - s * .45, x, y + s * .35); c.fill(); }

export function routeMap({ canvas, stats, onDone }) {
  const c = canvas.getContext("2d"), W = 1080, H = 1500; canvas.width = W; canvas.height = H;
  const mx = 50, my = 250, mw = 980, mh = 560;
  const P = ([lo, la]) => [mx + lonX(lo) * mw, my + (LAT1 - la) / (LAT1 - LAT0) * mh];
  // toul dyal triq
  const pts = ROUTE.map(P), seg = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  const at = (p) => { let L = p * tot; for (let i = 0; i < seg.length; i++) { if (L <= seg[i]) { const k = L / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k, i]; } L -= seg[i]; } return [...pts[pts.length - 1], seg.length - 1]; };
  const placeP = PLACES.map((q) => { let best = 0, bd = 1e9; for (let s = 0; s <= 400; s++) { const a = at(s / 400), d = Math.hypot(a[0] - P(q)[0], a[1] - P(q)[1]); if (d < bd) { bd = d; best = s / 400; } } return best; });
  // khalfiya dyal lkhrita (mrssma mra wa7da)
  const bg = document.createElement("canvas"); bg.width = W; bg.height = H; const b = bg.getContext("2d");
  const gr = b.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#2a0814"); gr.addColorStop(.55, "#4d1129"); gr.addColorStop(1, "#2a0814"); b.fillStyle = gr; b.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { b.fillStyle = `rgba(255,230,240,${Math.random() * .5})`; b.beginPath(); b.arc(Math.random() * W, Math.random() * 230, Math.random() * 1.8 + .3, 0, 7); b.fill(); }
  b.save(); rr(b, mx, my, mw, mh, 34); b.clip();
  b.fillStyle = "#6b2443"; b.fillRect(mx, my, mw, mh);
  b.fillStyle = "#2f0b1c"; SEAS.forEach((s) => { b.beginPath(); s.forEach((p, i) => { const [x, y] = P(p); i ? b.lineTo(x, y) : b.moveTo(x, y); }); b.closePath(); b.fill(); });
  b.fillStyle = "#6b2443"; ISLES.forEach((s) => { b.beginPath(); s.forEach((p, i) => { const [x, y] = P(p); i ? b.lineTo(x, y) : b.moveTo(x, y); }); b.closePath(); b.fill(); });
  b.strokeStyle = "rgba(255,210,225,.07)"; b.lineWidth = 1; for (let lo = 10; lo < LON1; lo += lo < LONM ? 5 : 10) { const [x] = P([lo, 0]); b.beginPath(); b.moveTo(x, my); b.lineTo(x, my + mh); b.stroke(); } for (let la = 25; la < LAT1; la += 5) { const [, y] = P([0, la]); b.beginPath(); b.moveTo(mx, y); b.lineTo(mx + mw, y); b.stroke(); }
  b.restore();
  b.strokeStyle = "rgba(220,174,98,.55)"; b.lineWidth = 3; rr(b, mx, my, mw, mh, 34); b.stroke();
  b.textAlign = "center"; b.fillStyle = "#fdf3e7"; b.font = "92px Parisienne, cursive"; b.fillText("Triq dyalna", W / 2, 118);
  b.font = "500 34px Jost, sans-serif"; b.fillStyle = "#f0c9cf"; b.fillText("Chine  →  Talyan   ·   20.12.2024 → 20.12.2026", W / 2, 186);
  // tiles
  const tiles = stats.slice(0, 6), tw = 312, th = 190, tx0 = (W - (tw * 3 + 2 * 22)) / 2, ty0 = 905;
  const T0 = performance.now(); let raf = 0, alive = true;
  function frame(now) {
    if (!alive) return;
    const t = (now - T0) / 1000, p = Math.min(1, Math.max(0, (t - .4) / 4.6)), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
    c.drawImage(bg, 0, 0);
    // triq (dotted) + triq li tsafrat (dhab)
    c.save(); rr(c, mx, my, mw, mh, 34); c.clip();
    c.setLineDash([3, 14]); c.lineCap = "round"; c.strokeStyle = "rgba(255,225,200,.35)"; c.lineWidth = 5; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.setLineDash([]);
    const head = at(e);
    c.shadowColor = "#ffcf7a"; c.shadowBlur = 22; c.strokeStyle = "#ffd98a"; c.lineWidth = 7; c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i <= head[2]; i++) c.lineTo(...pts[i]); c.lineTo(head[0], head[1]); c.stroke(); c.shadowBlur = 0;
    // blayes
    PLACES.forEach((q, i) => {
      const [x, y] = P(q), on = e >= placeP[i] - .002, pul = on ? 1 + Math.sin(t * 4 + i) * .12 : .8;
      c.fillStyle = on ? "#ff4f73" : "rgba(255,180,200,.35)"; heartPath(c, x, y - 8, 17 * pul);
      c.textAlign = "center"; const lx = Math.min(mx + mw - 70, Math.max(mx + 70, x));
      c.font = "600 31px Jost, sans-serif"; c.fillStyle = on ? "#fff4e8" : "rgba(255,240,230,.5)"; c.fillText(q[2], lx, y - 36);
      if (q[3]) { c.font = "46px Parisienne, cursive"; c.fillStyle = on ? "#ffd98a" : "rgba(255,217,138,.45)"; c.fillText(q[3], lx, y + 50); }
    });
    // tomobila sghira
    if (p < 1) { c.font = "44px serif"; c.textAlign = "center"; c.save(); c.translate(head[0], head[1] - 18); c.scale(-1, 1); c.fillText("🚗", 0, 0); c.restore(); }
    else { c.font = "60px serif"; c.textAlign = "center"; const [x, y] = P(PLACES[3]); c.fillText("💞", x + 62, y + 4 + Math.sin(t * 3) * 4); }
    c.restore();
    // km counter
    c.textAlign = "center"; c.font = "600 40px Jost, sans-serif"; c.fillStyle = "#ffd98a"; c.fillText(Math.round(e * 9000).toLocaleString("fr-FR").replace(/ | /g, " ") + " km", W / 2, my + mh + 58);
    // l2r9am
    tiles.forEach(([n, l, v], k) => {
      const a = Math.min(1, Math.max(0, (t - 4.6 - k * .18) / .5)); if (a <= 0) return;
      const x = tx0 + (k % 3) * (tw + 22), y = ty0 + Math.floor(k / 3) * (th + 22) + (1 - a) * 30;
      c.globalAlpha = a; c.fillStyle = "rgba(255,240,232,.08)"; rr(c, x, y, tw, th, 28); c.fill(); c.strokeStyle = "rgba(220,174,98,.45)"; c.lineWidth = 2; c.stroke();
      c.textAlign = "center"; c.fillStyle = "#fff4e8"; c.font = "600 64px Jost, sans-serif"; const val = typeof v === "number" ? Math.round(v * Math.min(1, (t - 4.6 - k * .18) / 1.2)) : v; c.fillText(String(val), x + tw / 2, y + 96);
      c.font = "500 28px Jost, sans-serif"; c.fillStyle = "#f0c9cf"; c.fillText(l, x + tw / 2, y + 145); c.globalAlpha = 1;
    });
    if (t > 6.2) { const a = Math.min(1, (t - 6.2) / .8); c.globalAlpha = a; c.textAlign = "center"; c.font = "500 32px Jost, sans-serif"; c.fillStyle = "#f0c9cf"; c.fillText(stats[6] || "", W / 2, 1385); c.font = "64px Parisienne, cursive"; c.fillStyle = "#ffd98a"; c.fillText("Amine ♥ Samia", W / 2, 1460); c.globalAlpha = 1; if (onDone) { onDone(); onDone = null; } }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return { stop() { alive = false; cancelAnimationFrame(raf); }, blob: () => new Promise((ok) => canvas.toBlob(ok, "image/jpeg", .92)) };
}

/* ---------- bra katkteb b7al machina ---------- */
export function typeLetter({ box, paras, scroller, isAlive, onDone }) {
  box.innerHTML = ""; let fast = false, userT = 0;
  const caret = document.createElement("span"); caret.className = "caret";
  const ps = paras.map((t) => { const p = document.createElement("p"); p.className = "on typing"; box.appendChild(p); return [p, t]; });
  const tap = (e) => { if (!e.target.closest("button,a,textarea,input,label")) fast = true; };
  const touched = () => (userT = performance.now());
  scroller.addEventListener("click", tap); scroller.addEventListener("touchmove", touched, { passive: true }); scroller.addEventListener("wheel", touched, { passive: true });
  const follow = () => { if (performance.now() - userT < 2500) return; const r = caret.getBoundingClientRect(), want = innerHeight * .62; if (r.top > want) scroller.scrollTop += Math.min(40, (r.top - want) * .25); };
  (async () => {
    for (const [p, t] of ps) {
      p.classList.remove("typing"); const txt = document.createTextNode(""); p.append(txt, caret);
      for (let i = 1; i <= t.length; i++) {
        if (!isAlive()) return;
        txt.data = t.slice(0, i); follow();
        const ch = t[i - 1]; await wait(fast ? 4 : ".!?…".includes(ch) ? 260 : ch === "," ? 140 : ch === "\n" ? 200 : 34);
      }
      await wait(fast ? 40 : 420);
    }
    caret.remove(); scroller.removeEventListener("click", tap); if (isAlive()) onDone && onDone();
  })();
}

/* ---------- selfie b cadre "2 ans" ---------- */
export function frameSelfie(file) {
  return new Promise((ok) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const S = 1200, cv = document.createElement("canvas"); cv.width = S; cv.height = Math.round(S * 1.25); const c = cv.getContext("2d"), H = cv.height;
      const g = c.createLinearGradient(0, 0, S, H); g.addColorStop(0, "#fff3d6"); g.addColorStop(.35, "#dcae62"); g.addColorStop(.6, "#fff0c8"); g.addColorStop(1, "#b98a3e"); c.fillStyle = g; c.fillRect(0, 0, S, H);
      const pad = 54, bw = S - pad * 2, bh = H - pad * 2 - 170, k = Math.max(bw / img.naturalWidth, bh / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k;
      c.save(); rr(c, pad, pad, bw, bh, 30); c.clip(); c.drawImage(img, pad + (bw - iw) / 2, pad + (bh - ih) / 2, iw, ih); c.restore();
      c.strokeStyle = "#fffaf0"; c.lineWidth = 6; rr(c, pad, pad, bw, bh, 30); c.stroke();
      c.fillStyle = "#c8102e"; [[pad + 24, pad + 30], [S - pad - 24, pad + 30]].forEach(([x, y]) => heartPath(c, x, y, 22));
      c.textAlign = "center"; c.fillStyle = "#5c0d1e"; c.font = "130px Parisienne, cursive"; c.fillText("2 ans", S / 2, H - 92);
      c.font = "600 36px Jost, sans-serif"; c.fillStyle = "#7a2a35"; c.fillText("20.12.2024  ♥  20.12.2026", S / 2, H - 38);
      URL.revokeObjectURL(u); cv.toBlob((b) => ok(b || file), "image/jpeg", .9);
    };
    img.onerror = () => { URL.revokeObjectURL(u); ok(file); };
    img.src = u;
  });
}

/* ---------- tsjil d sowt ---------- */
export function recorder({ btn, label, max = 180, onBlob, onError }) {
  let rec = null, chunks = [], t0 = 0, tick = 0, stream = null;
  const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const stop = () => { if (rec && rec.state === "recording") rec.stop(); };
  btn.onclick = async () => {
    if (rec && rec.state === "recording") return stop();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";
      rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined); chunks = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => { clearInterval(tick); stream.getTracks().forEach((k) => k.stop()); btn.classList.remove("rec"); label.textContent = btn.dataset.idle; const b = new Blob(chunks, { type: rec.mimeType || type || "audio/webm" }); if (b.size > 800) onBlob(b); };
      rec.start(250); t0 = Date.now(); btn.classList.add("rec"); btn.dataset.idle = btn.dataset.idle || label.textContent;
      label.textContent = "⏹ 0:00"; tick = setInterval(() => { const s = (Date.now() - t0) / 1000; label.textContent = "⏹ " + fmtT(s); if (s >= max) stop(); }, 250);
    } catch (e) { onError && onError(e); }
  };
  return { stop };
}

/* ---------- bonat ---------- */
export function coupons({ list, items, store, save, buzz, ring }) {
  store.bons = store.bons || {}; list.innerHTML = "";
  items.forEach((t, i) => {
    const d = document.createElement("div"); d.className = "bon"; d.innerHTML = `<div class="bon-in"><span class="bon-n">N° ${String(i + 1).padStart(2, "0")}</span><p></p><em class="bon-st"></em><div class="bon-ask" hidden><button class="cta red yes">Ah, bghit nkhllso ♥</button><button class="txt no">Mazal</button></div></div>`;
    d.querySelector("p").textContent = t;
    const st = d.querySelector(".bon-st"), ask = d.querySelector(".bon-ask");
    const mark = () => { d.classList.add("used"); st.textContent = "Mkhlless ♥ " + store.bons[i]; };
    if (store.bons[i]) mark();
    d.onclick = (e) => { if (d.classList.contains("used") || e.target.closest("button")) return; ask.hidden = false; d.classList.add("ask"); };
    d.querySelector(".no").onclick = () => { ask.hidden = true; d.classList.remove("ask"); };
    d.querySelector(".yes").onclick = async (e) => {
      e.target.disabled = true; e.target.textContent = "Kansifet…";
      try { await notify("Samia bghat tkhlles bon 🎟️", t, ["tickets"]); const n = new Date(); store.bons[i] = `${String(n.getDate()).padStart(2, "0")}/${String(n.getMonth() + 1).padStart(2, "0")}`; save(); ask.hidden = true; d.classList.remove("ask"); mark(); buzz([20, 40, 80]); ring(); }
      catch (err) { e.target.textContent = "Ma wslch, 3awdi"; e.target.disabled = false; }
    };
    list.appendChild(d);
  });
}

/* ---------- bra l 20.12.2027 ---------- */
export function lockedLetter({ box, count, txt, paras, open, isAlive }) {
  const T = new Date(2027, 11, 20, 0, 0, 0).getTime();
  const show = () => { box.classList.add("open"); count.hidden = true; txt.hidden = false; txt.innerHTML = ""; paras.forEach((t) => { const p = document.createElement("p"); p.textContent = t; txt.appendChild(p); }); };
  if (open || Date.now() >= T) return show();
  const tick = () => {
    if (!isAlive()) return; const s = Math.max(0, (T - Date.now()) / 1000); if (s <= 0) return show();
    const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = Math.floor(s % 60);
    count.innerHTML = `<b>${d}</b><small>nhar</small><b>${String(h).padStart(2, "0")}</b><small>sa3a</small><b>${String(m).padStart(2, "0")}</b><small>d9i9a</small><b>${String(x).padStart(2, "0")}</b><small>tanya</small>`;
    setTimeout(tick, 1000);
  };
  tick();
}
