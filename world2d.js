// Triq bla WebGL: nefs l-3alam dyal world.js, mrsoum b canvas 2D (l tilifounat li fihom Lockdown Mode)
import { REGIONS } from "./data.js?v=52";
import { W } from "./world.js?v=52";

const D = 250;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[(Math.random() * a.length) | 0];
const KEYS = ["top", "mid", "hor", "ground", "neon", "sun", "amb", "moon", "petal"];
const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const hex = (h) => "#" + h.toString(16).padStart(6, "0");
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const shade = (h, k) => { const c = rgb(h); return css(k > 1 ? mix(c, [255, 255, 255], k - 1) : c.map((v) => v * k)); };

let cv, ctx, Wd = 1, Hd = 1;
const cam = { position: { x: 0, y: 3.5, z: 8.6 }, fov: 64, aspect: 1 };
const look = { x: 0, y: 3, z: -24 };
let F = 1, fx = [0, 0, -1], rx = [1, 0, 0], ux = [0, 1, 0];
const bend = { x: 0, y: -.00016 };
const cur = {}, tgt = {};

/* ---------- projection ---------- */
function basis() {
  const p = cam.position; let f = [look.x - p.x, look.y - p.y, look.z - p.z]; const fl = Math.hypot(...f) || 1; f = f.map((v) => v / fl);
  let r = [-f[2], 0, f[0]]; const rl = Math.hypot(...r) || 1; r = r.map((v) => v / rl);
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  fx = f; rx = r; ux = u; F = (Hd / 2) / Math.tan(cam.fov * Math.PI / 360);
}
function P(x, y, z, flat) {
  const p = cam.position, dx = x - p.x, dy = y - p.y, dz = z - p.z;
  const zc = dx * fx[0] + dy * fx[1] + dz * fx[2]; if (zc < .4) return null;
  let xc = dx * rx[0] + dy * rx[1] + dz * rx[2], yc = dx * ux[0] + dy * ux[1] + dz * ux[2];
  if (!flat) { const z2 = zc * zc; xc += bend.x * z2; yc += bend.y * z2; }
  return { x: Wd / 2 + xc / zc * F, y: Hd / 2 - yc / zc * F, s: F / zc, z: zc };
}
// a flat polygon on the ground, cut at the camera so nothing vanishes when the shot looks sideways
function C3(x, y, z) { const p = cam.position, dx = x - p.x, dy = y - p.y, dz = z - p.z; return [dx * rx[0] + dy * rx[1] + dz * rx[2], dx * ux[0] + dy * ux[1] + dz * ux[2], dx * fx[0] + dy * fx[1] + dz * fx[2]]; }
function gpoly(c, pts) {
  const v = pts.map(([x, z]) => C3(x, 0, z)), out = [], N = .4;
  for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length]; if (a[2] >= N) out.push(a); if ((a[2] >= N) !== (b[2] >= N)) { const t = (N - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, N]); } }
  if (out.length < 3) return; ctx.fillStyle = c; ctx.beginPath();
  out.forEach(([xc, yc, zc], i) => { const z2 = zc * zc, X = Wd / 2 + (xc + bend.x * z2) / zc * F, Y = Hd / 2 - (yc + bend.y * z2) / zc * F; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.fill();
}
const fogK = (z) => Math.min(1, Math.max(0, (z - 55) / 200));

/* ---------- sprites ---------- */
// fn draws in world units: origin at bottom-center, y up = negative
function spr(w, h, ppu, fn, o = {}) {
  ppu = Math.min(ppu, 900 / w, 900 / h);
  const c = document.createElement("canvas"); c.width = Math.max(2, Math.round(w * ppu)); c.height = Math.max(2, Math.round(h * ppu));
  const x = c.getContext("2d"); x.scale(ppu, ppu); x.translate(w / 2, h); x.lineCap = x.lineJoin = "round"; fn(x, w, h);
  return { c, w, h, ay: 0, ox: 0, y0: 0, ...o };
}
const R = (x, c, cx, yb, w, h) => { x.fillStyle = c; x.fillRect(cx - w / 2, -(yb + h), w, h); };
const E = (x, c, cx, cy, rx, ry, rot = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, -cy, rx, ry, rot, 0, 6.283); x.fill(); };
const glow = (x, cx, cy, r, c, a = .6) => { const g = x.createRadialGradient(cx, -cy, 0, cx, -cy, r); g.addColorStop(0, css(rgb(c), a)); g.addColorStop(1, css(rgb(c), 0)); x.fillStyle = g; x.fillRect(cx - r, -cy - r, r * 2, r * 2); };
const poly = (x, c, pts) => { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, -b) : x.moveTo(a, -b))); x.closePath(); x.fill(); };
const heartPath = (x, cx, cy, s) => { x.beginPath(); x.moveTo(cx, -cy + .55 * s); x.bezierCurveTo(cx - .95 * s, -cy - .05 * s, cx - .75 * s, -cy - .72 * s, cx - .34 * s, -cy - .72 * s); x.bezierCurveTo(cx - .12 * s, -cy - .72 * s, cx, -cy - .56 * s, cx, -cy - .42 * s); x.bezierCurveTo(cx, -cy - .56 * s, cx + .12 * s, -cy - .72 * s, cx + .34 * s, -cy - .72 * s); x.bezierCurveTo(cx + .75 * s, -cy - .72 * s, cx + .95 * s, -cy - .05 * s, cx, -cy + .55 * s); x.closePath(); };
function windows(x, cx, yb, w, h, nx, ny, c) { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (Math.random() < .62) R(x, hex(c), cx - w / 2 + (i + .5) * w / nx, yb + (j + .25) * h / ny, w / nx * .5, h / ny * .5); }

/* scenery */
const S = {
  lanterns: () => spr(5, 6.6, 40, (x) => {
    R(x, "#4a2a2e", -2.2, 0, .24, 6.4); R(x, "#4a2a2e", -.1, 6.1, 4.4, .12);
    [.9, 2.3, 3.7].forEach((a, i) => { const cx = a - 2.2, y = 5.1 - (i % 2) * .35; R(x, "#ffc860", cx, y - 1.4, .05, .6); glow(x, cx, y, 1.5, 0xff3a40, .45); E(x, i % 2 ? "#ff5a6a" : "#ff2a2a", cx, y, .56, .48); R(x, "#e3b55c", cx, y + .42, .34, .14); R(x, "#e3b55c", cx, y - .56, .36, .14); });
  }, { ox: 2.2, arm: true }),
  blossom: () => spr(5, 6.6, 36, (x) => {
    poly(x, "#5a3a36", [[-.38, 0], [.38, 0], [.22, 3.6], [-.22, 3.6]]);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, r = rnd(.4, 1.6); E(x, pick(["#ffb3cc", "#ff9dbd", "#ffc9da", "#f78aae"]), Math.cos(a) * r, rnd(3.8, 5.6), rnd(1, 1.5), rnd(.8, 1.2)); }
  }),
  tower: () => { const h = rnd(14, 26), w = rnd(5, 7); return spr(w, h + 4, 16, (x) => { R(x, "#5a2c44", 0, 0, w, h); R(x, "#444", 0, h, .2, 4); windows(x, 0, 0, w, h, 5, 9, pick([0xffc27a, 0xff6a7a, 0xffe2b0])); glow(x, 0, h + 4, .6, 0xff3a4a, .9); }); },
  pagoda: () => spr(9, 17.6, 18, (x) => {
    for (let i = 0; i < 5; i++) { const w = 7 - i * 1.05, y = i * 3.1; R(x, "#6b1420", 0, y, w * .68, 2.4); R(x, "#ffb35a", 0, y + .6, w * .4, 1.1); poly(x, "#2a1a1e", [[-w * .62, y + 2.3], [w * .62, y + 2.3], [w * .3, y + 3.4], [-w * .3, y + 3.4]]); E(x, "#ff3a30", -w * .55, y + 2.1, .28, .28); E(x, "#ff3a30", w * .55, y + 2.1, .28, .28); }
    poly(x, "#e3b55c", [[-.3, 15.4], [.3, 15.4], [0, 17.6]]);
  }),
  karst: () => spr(32, 32, 10, (x) => { for (let i = 0; i < 4; i++) { const r = rnd(4, 7), h = rnd(14, 30), cx = rnd(-10, 10); E(x, pick(["#5a2438", "#6a2c44", "#4c1e34"]), cx, h * .45, r, h * .55); } }),
  palm: () => spr(8, 10, 30, (x) => {
    x.strokeStyle = "#6a4a2c"; x.lineWidth = .45; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(.9, -4.5, .6, -8.4); x.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; x.strokeStyle = i % 2 ? "#4c6a34" : "#3c5a2c"; x.lineWidth = .5; x.beginPath(); x.moveTo(.6, -8.4); x.quadraticCurveTo(.6 + Math.cos(a) * 2, -8.4 - Math.abs(Math.sin(a)) * 1.2 - .6, .6 + Math.cos(a) * 3.4, -8.4 + 1.3 - Math.sin(a) * .6); x.stroke(); }
  }),
  camel: () => spr(15, 4.8, 26, (x) => { const c = "#4a2f1e"; for (let k = 0; k < 3; k++) { const o = k * 5 - 5; E(x, c, o, 2.5, 1.4, .75); E(x, c, o, 3.2, .8, .7); [-.8, -.5, .6, .9].forEach((a) => R(x, c, o + a, 0, .2, 2.2)); x.strokeStyle = c; x.lineWidth = .35; x.beginPath(); x.moveTo(o + 1.1, -2.6); x.lineTo(o + 1.8, -3.9); x.stroke(); R(x, c, o + 2.1, 3.85, .8, .35); R(x, pick(["#b00a22", "#1c4fb8", "#e3b55c"]), o, 2.85, 1, .5); } }),
  ruin: () => spr(17, 10.6, 22, (x) => { for (let i = 0; i < 4; i++) R(x, "#c49a62", -7 + i * 4.6, 0, 1.4, 8); R(x, "#b48a54", 0, 7.8, 16, 1.6); for (let i = 0; i < 6; i++) R(x, "#b48a54", -7 + i * 2.8, 9.4, 1.4, 1); glow(x, -2.4, 4.6, 1.2, 0xffb040, .7); glow(x, 2.2, 4.6, 1.2, 0xffb040, .7); }),
  dune: () => spr(46, 9, 8, (x) => { const g = x.createLinearGradient(0, -9, 0, 0); const c = pick([0xb98a4e, 0xc89a5a, 0xa87c46]); g.addColorStop(0, shade(c, 1.15)); g.addColorStop(1, shade(c, .8)); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, 22, 8, 0, Math.PI, 0); x.fill(); }),
  balloon: (a, b) => { const y = rnd(15, 24); return spr(9, 11.5, 30, (x) => {
    x.save(); x.beginPath(); x.ellipse(0, -7.2, 4.4, 5, 0, 0, 6.283); x.clip(); for (let i = 0; i < 8; i++) { x.fillStyle = hex(i % 2 ? a : b); x.fillRect(-4.4 + i * 1.1, -12.5, 1.1, 10); } x.restore();
    poly(x, hex(b), [[-1.5, 2.6], [1.5, 2.6], [.7, 1.2], [-.7, 1.2]]); x.strokeStyle = "#7a5230"; x.lineWidth = .06; x.beginPath(); x.moveTo(-.6, -1.2); x.lineTo(-.55, -.6); x.moveTo(.6, -1.2); x.lineTo(.55, -.6); x.stroke(); R(x, "#7a5230", 0, 0, 1.3, .8); glow(x, 0, 1.5, .7, 0xffc860, .9);
  }, { y0: y - 7.6 }); },
  bhouse: () => { const h = rnd(4, 8), w = rnd(4, 6), c = pick([0x54709a, 0x6b82a6, 0x455f88]); return spr(w * 1.5, h + 1.8, 26, (x) => { R(x, hex(c), 0, 0, w, h); poly(x, "#6a3a3c", [[-w * .6, h], [w * .6, h], [0, h + 1.7]]); windows(x, 0, 0, w, h, 3, 3, 0xffd88a); }); },
  boat: () => spr(8, 6, 30, (x) => { poly(x, "#e6eef8", [[-3.5, .2], [3.8, .2], [3.4, 1.1], [-3.6, 1.1]]); R(x, "#c8d8ec", -.6, 1, 3.4, 1.4); R(x, "#ffdf9a", -.6, 1.6, 2.8, .4); R(x, "#55606c", 1.6, 1, .1, 4.6); glow(x, 1.6, 5.5, .6, 0xff4050, .95); }),
  fairy: () => spr(5, 6.6, 34, (x) => { R(x, "#3a4c6c", 0, 0, .4, 3); for (let i = 0; i < 6; i++) E(x, pick(["#3f6f9c", "#4b80b0", "#365f8a"]), rnd(-1, 1), rnd(3.4, 5), rnd(1, 1.4), rnd(.9, 1.2)); for (let i = 0; i < 26; i++) { const a = i * .9; E(x, i % 3 ? "#fff0c2" : "#ffb0d0", Math.cos(a) * 1.9, 3 + i * .1, .1, .1); } }),
  mosque: () => spr(20, 20, 14, (x) => {
    const c = "#9fb4cf"; R(x, c, 0, 0, 13, 6); R(x, c, 0, 6, 8, 2.4); E(x, "#6f8db5", 0, 8, 4.6, 4.4); E(x, "#6f8db5", -5.2, 6, 2.2, 2.2); E(x, "#6f8db5", 5.2, 6, 2.2, 2.2); R(x, c, 0, 0, 13, 6); poly(x, "#e3b55c", [[-.2, 12.2], [.2, 12.2], [0, 14.3]]);
    [-8.6, 8.6].forEach((a) => { R(x, c, a, 0, 1.4, 16); R(x, c, a, 10.2, 2.1, .5); R(x, c, a, 13.2, 2, .5); R(x, "#ffe0a0", a, 10.05, 2.15, .16); R(x, "#ffe0a0", a, 13.05, 2.05, .16); poly(x, "#5a7aa6", [[a - .75, 16], [a + .75, 16], [a, 19.6]]); });
    for (let i = -2; i <= 2; i++) R(x, "#ffcf7a", i * 2.4, 1.3, 1.1, 2.2);
  }),
  pylon: () => spr(22, 31, 14, (x) => {
    x.strokeStyle = "#9fc4ff"; x.lineWidth = .08; [-10, 10].forEach((a) => { for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(a, -28); x.lineTo(a + (a < 0 ? 1 : -1) * i * 1.5, -1); x.stroke(); x.beginPath(); x.moveTo(a, -28); x.lineTo(a - (a < 0 ? 1 : -1) * i * .8, -1); x.stroke(); } });
    R(x, "#7f9cc6", -10, 0, 1.3, 30); R(x, "#7f9cc6", 10, 0, 1.3, 30); R(x, "#7f9cc6", 0, 21.3, 20, 1.4); R(x, "#7f9cc6", 0, 27.9, 20, 1.4);
    [-10, 10].forEach((a) => { R(x, "#4aa8ff", a, 1, .16, 26); glow(x, a, 30.4, 1, 0xff3a4a, .95); });
  }),
  cypress: () => spr(5, 11, 26, (x) => { for (let i = 0; i < 3; i++) { const h = rnd(7, 11), cx = (i - 1) * 1.4 + rnd(-.3, .3); R(x, "#5a3c28", cx, 0, .4, 1); poly(x, pick(["#2f5238", "#38603f", "#27472f"]), [[cx - 1, .8], [cx + 1, .8], [cx + .5, h * .6], [cx, h], [cx - .5, h * .6]]); } }),
  villa: () => { const c = pick([0xf0d2b0, 0xe8b8a0, 0xf4e2c8, 0xf2b8c0]); return spr(9.6, 9.6, 26, (x) => { R(x, hex(c), 0, 0, 8, 4.6); R(x, hex(c), 3.2, 0, 3.4, 7.6); poly(x, "#b5533c", [[-4.4, 4.6], [1.5, 4.6], [-1.4, 6.2]]); poly(x, "#b5533c", [[1.3, 7.6], [5.1, 7.6], [3.2, 9.3]]); windows(x, -.6, 0, 6.6, 4, 4, 2, 0xfff0c0); R(x, "#fff0c0", 3.2, 5.3, .8, 1.2); }); },
  roses: (c) => spr(12, 3, 30, (x) => { for (let k = 0; k < 4; k++) { const ox = k * 2.6 - 3.9; E(x, "#3f7046", ox, .9, 1.5, 1.05); for (let i = 0; i < 12; i++) { const a = rnd(0, 6.28); E(x, pick([hex(c), hex(c), "#ffd0dc"]), ox + Math.cos(a) * rnd(.2, 1.3), .9 + Math.sin(a) * rnd(.1, .9), .24, .24); } } }),
  hill: () => spr(52, 13, 7, (x) => { const c = pick([0x7c9a5a, 0x8aa565, 0x6d8c55]), g = x.createLinearGradient(0, -13, 0, 0); g.addColorStop(0, shade(c, 1.1)); g.addColorStop(1, shade(c, .8)); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, 25, 12, 0, Math.PI, 0); x.fill(); }),
  coliseum: () => spr(26, 14.5, 18, (x) => {
    glow(x, 0, 9, 11, 0xffc48a, .55); for (let r = 0; r < 3; r++) { const y = r * 4.6, w = 24 - (r === 2 ? 0 : 0); R(x, "#d8b48c", 0, y + 3.95, w, .55); for (let i = 0; i < 13; i++) { if (r === 2 && i > 7 && i < 11) continue; const cx = -11 + i * 1.83; R(x, "#e6c8a4", cx, y, .9, 4); } R(x, "#e6c8a4", 0, y, 24, .25); }
  }),
  pisa: () => spr(8, 20, 20, (x) => { x.rotate(.1); for (let i = 0; i < 7; i++) { R(x, "#f2e8dc", 0, i * 2.4, 4.2, 2); R(x, "#ddcfbd", 0, i * 2.4 + 1.95, 5, .3); for (let k = -1; k <= 1; k++) R(x, "#cbbca8", k * 1.2, i * 2.4 + .4, .4, 1.2); } R(x, "#f2e8dc", 0, 16.6, 3, 2); }),
  bridgeSpan: null,
};
let protos;
function buildProtos() {
  const n = (f, k) => Array.from({ length: k }, f);
  protos = [
    { near: [S.lanterns(), S.blossom(), S.blossom(), S.tower(), S.pagoda(), S.lanterns(), S.blossom()], far: [...n(S.karst, 3), S.tower(), S.pagoda()] },
    { near: [...n(S.palm, 2), S.camel(), S.ruin(), S.palm()], far: [...n(S.dune, 4), S.balloon(0xc8102e, 0xf6e6cc), S.balloon(0xe77aa6, 0xfff0c2), S.balloon(0xe3b55c, 0x8a1022)] },
    { near: [...n(S.bhouse, 3), S.boat(), S.fairy(), S.fairy()], far: [S.mosque(), S.mosque(), ...n(S.bhouse, 2), S.boat()], span: S.pylon() },
    { near: [...n(S.cypress, 2), ...n(S.villa, 2), S.roses(0xff5c8a), S.roses(0xd9203a), S.blossom()], far: [...n(S.hill, 4), S.coliseum(), S.pisa(), S.balloon(0xff8fb8, 0xfff3e6)] },
  ];
}
const obj = (x, y, z) => ({ position: { x, y, z }, rotation: { y: 0 } });
function addProto(p, x, z, flip = false, sc = 1) { const it = { o: obj(x, 0, z), kind: "scene", sp: p, flip, sc }; W.items.push(it); return it; }

/* ---------- gameplay objects ---------- */
let heartSp, ringSp;
function hearts() {
  heartSp = spr(2.8, 2.8, 60, (x) => { glow(x, 0, 1.4, 1.4, 0xffb84a, .45); const g = x.createLinearGradient(-.8, -2.1, .8, -.7); g.addColorStop(0, "#fff0b0"); g.addColorStop(.45, "#ffc85a"); g.addColorStop(1, "#b8700c"); heartPath(x, 0, 1.4, 1); x.fillStyle = g; x.fill(); x.strokeStyle = "#ffe9a8"; x.lineWidth = .06; x.stroke(); }, { ay: .5 });
}
W.heart = (x, z, big) => { W.items.push({ o: obj(x, 1.15, z), kind: "heart", sp: heartSp, sc: big ? 1.5 : 1, spin: { rotation: { y: 0 } }, ph: Math.random() * 6 }); };
W.gift = (x, z, g) => {
  const sp = spr(2.8, 2.8, 60, (c) => { glow(c, 0, 1.4, 1.4, 0xffd27a, .4); c.strokeStyle = "#ffc85a"; c.lineWidth = .16; c.beginPath(); c.arc(0, -1.4, 1.15, 0, 6.283); c.stroke(); c.font = "1.15px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(g[0], 0, -1.35); }, { ay: .5 });
  W.items.push({ o: obj(x, 1.6, z), kind: "gift", data: g, sp, spin: { rotation: { y: 0 } }, ph: 0 });
};
const trafficSp = {};
function carRear(c, van) {
  return spr(2.4, van ? 3.6 : 2, 70, (x) => {
    E(x, "rgba(0,0,0,.45)", 0, .05, 1.2, .14);
    [-.95, .95].forEach((a) => R(x, "#0c0c0e", a, 0, .3, .72));
    if (van) { R(x, hex(c), 0, .3, 2.2, 3.1); R(x, "#14181e", 0, 2.4, 1.8, .7); }
    else { poly(x, hex(c), [[-1.05, .3], [1.05, .3], [1.05, 1.35], [.8, 1.45], [-.8, 1.45], [-1.05, 1.35]]); poly(x, "#14181e", [[-.9, 1.4], [.9, 1.4], [.7, 2.1], [-.7, 2.1]]); }
    R(x, "#ff2030", -.72, 1, .5, .22); R(x, "#ff2030", .72, 1, .5, .22); glow(x, -.72, 1.1, .5, 0xff2030, .5); glow(x, .72, 1.1, .5, 0xff2030, .5); R(x, "#e8e2d4", 0, .55, .6, .18);
  });
}
W.traffic = (lane, z) => {
  const van = Math.random() < .4, c = van ? pick([0xb88a5a, 0x8a96a8, 0xa84050]) : pick([0x3a4252, 0x6a5040, 0xd8d0c4, 0x2c3a34]), k = c + "" + van;
  const it = { o: obj(lane, 0, z), kind: "traffic", sp: trafficSp[k] ||= carRear(c, van), v: 17, own: true }; W.items.push(it); return it;
};
const imgs = {};
W.preload = (id) => imgs[id] ||= new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = `img/${id}.jpg`; });
function cover(x, img, cx, cy, w, h) { const r = Math.max(w / img.width, h / img.height), sw = w / r, sh = h / r; x.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, cx - w / 2, -cy - h / 2, w, h); }
function capText(x, cap, cx, cy, w, h) {
  x.save(); x.translate(cx - w / 2, -cy - h / 2); x.scale(w / 1024, h / 200);
  x.fillStyle = "#f8ece0"; x.fillRect(0, 0, 1024, 200); x.fillStyle = "#8f0f27"; x.textAlign = "center"; x.textBaseline = "middle";
  const wrap = (sz) => { x.font = `600 ${sz}px Jost,sans-serif`; const words = cap.split(/\s+/), L = [""]; words.forEach((wd) => { const t = L[L.length - 1] ? L[L.length - 1] + " " + wd : wd; if (x.measureText(t).width <= 960 || !L[L.length - 1]) L[L.length - 1] = t; else L.push(wd); }); return L; };
  let sz = 104, L = wrap(sz); while ((L.length > (sz > 84 ? 1 : 2) || L.some((l) => x.measureText(l).width > 960)) && sz > 34) { sz -= 4; L = wrap(sz); }
  L.slice(0, 2).forEach((l, n, a) => x.fillText(l, 512, 100 + (n - (a.length - 1) / 2) * sz * 1.02)); x.restore();
}
W.photo = (id, cap, z, neon) => {
  const draw = (img) => spr(22, 20, 40, (x) => {
    glow(x, 0, 10.5, 11, neon, .5);
    R(x, "#d9b27a", -8.6, 0, .5, 17); R(x, "#d9b27a", 8.6, 0, .5, 17); R(x, "#d9b27a", 0, 16.65, 17.4, .5); R(x, "#d9b27a", 0, 2.4, 17.4, .4);
    R(x, hex(neon), 0, 4.9 - .34, 8.4 + .5, h + .68);
    if (img) cover(x, img, 0, 4.9 + h / 2, 8.4, h); else R(x, "#201418", 0, 4.9, 8.4, h);
    capText(x, cap, 0, 3.7, 10.8, 1.875);
  }), h = 11.2;
  const it = { o: obj(0, 0, z), kind: "photo", id, own: true, sp: draw(null) }; W.items.push(it);
  W.preload(id).then((img) => { if (img && !it.gone) it.sp = draw(img); });
  return it;
};
W.sign = (text, km, side, z) => {
  const sp = spr(18.4, 11.2, 50, (x) => {
    R(x, "#d9b27a", -8.8, 0, .5, 11); R(x, "#d9b27a", 8.8, 0, .5, 11); R(x, "#d9b27a", 0, 10.6, 18, .35); R(x, "#d9b27a", 0, 5.6, 18, .35);
    x.save(); x.translate(-6.7, -10.5); x.scale(13.4 / 1280, 4.4 / 420);
    x.fillStyle = "#8f0f27"; x.fillRect(0, 0, 1280, 420); x.strokeStyle = "#f3d9a4"; x.lineWidth = 10; x.strokeRect(22, 22, 1236, 376); x.lineWidth = 3; x.strokeRect(40, 40, 1200, 340);
    x.fillStyle = "#fff4e2"; x.textAlign = "center"; x.textBaseline = "middle"; let q = 190; do { x.font = `600 ${q}px Jost,sans-serif`; q -= 6; } while (x.measureText(text).width > 1060);
    x.fillText(text, 640, 172); x.fillStyle = "#f3d9a4"; x.font = "500 84px Jost,sans-serif"; x.fillText("♥  " + km + "  ♥", 640, 318); x.restore();
  });
  const it = { o: obj(0, 0, z), kind: "sign", text, own: true, sp }; W.items.push(it); return it;
};
W.milestone = (text, side, z) => {
  const sp = spr(3.8, 4, 80, (x) => {
    R(x, "#b48a64", 0, 0, .22, 2.2); R(x, "#c98f5a", 0, 1.95, 3.7, 1.6); E(x, "#ffd27a", 0, 3.75, .2, .2);
    x.save(); x.translate(-1.7, -3.42); x.scale(3.4 / 512, 1.33 / 200); x.fillStyle = "#fbf1e4"; x.fillRect(0, 0, 512, 200); x.strokeStyle = "#c98f5a"; x.lineWidth = 6; x.strokeRect(10, 10, 492, 180); x.fillStyle = "#8f0f27"; x.textAlign = "center"; x.textBaseline = "middle"; let q = 84; do { x.font = `600 ${q}px Jost,sans-serif`; q -= 4; } while (x.measureText(text).width > 450); x.fillText(text, 256, 104); x.restore();
  });
  W.items.push({ o: obj(side * 9.2, 0, z), kind: "scene", own: true, sp });
};
W.place = (i, z, photo) => {
  const draw = (img) => spr(10, 8, 60, (x) => {
    glow(x, 0, 3, 6, 0xffb0c8, .3);
    if (i === 0) { for (let k = 0; k <= 26; k++) { const a = Math.PI * k / 26, cx = Math.cos(a) * 3.2, cy = Math.sin(a) * 4 + .2; E(x, "#3f7046", cx, cy, .34, .34); if (k % 2 === 0) E(x, pick(["#d9203a", "#ff7a9c", "#ffc9d6"]), cx, cy + .05, .24, .24); } R(x, "#8a6a50", -1.2, 0, .12, .9); R(x, "#8a6a50", 1.2, 0, .12, .9); R(x, "#f3e6d6", 0, .85, 2.6, .12); R(x, "#f3e6d6", 0, .95, 2.6, .7); [-4.2, 4.2].forEach((a) => { R(x, "#2e2a2c", a, 0, .1, 3.4); glow(x, a, 3.5, .6, 0xffe2a8, .95); }); }
    else if (i === 1) { for (let k = 0; k < 18; k++) { const u = k / 17; E(x, k % 3 ? "#ffe2a8" : "#ff9db8", -4 + u * 8, 4.2 - Math.sin(u * Math.PI) * .8, .13, .13); } [-4, 4].forEach((a) => R(x, "#2e2a2c", a, 0, .07, 4.4)); R(x, "#6a4a3a", 0, 0, .1, 2.6); for (let k = 0; k < 6; k++) poly(x, k % 2 ? "#c8102e" : "#f3dcc0", [[0, 3.4], [-2.4 + k * .8, 2.4], [-2.4 + (k + 1) * .8, 2.4]]); E(x, "#fbf1e4", 0, 1.05, .8, .1); R(x, "#2e2a2c", 0, 0, .1, 1); [-1.5, 1.5].forEach((a) => { R(x, "#c8102e", a, .66, .7, .08); R(x, "#c8102e", a + Math.sign(a) * .32, .7, .08, .8); R(x, "#2e2a2c", a, 0, .08, .7); }); }
    else if (i === 2) { x.fillStyle = "#8a6a50"; [[-1.6, .12], [1.6, -.12]].forEach(([a, r]) => { x.save(); x.translate(a, 0); x.rotate(r); x.fillRect(-.1, -5, .2, 5); x.restore(); }); R(x, "#d9b27a", 0, 1.5, 5.4, 4.2); if (img) cover(x, img, 0, 3.6, 4.8, 3.6); else R(x, "#201418", 0, 1.8, 4.8, 3.6); for (let k = 0; k < 22; k++) { const u = k / 21; E(x, "#ffe2a8", -2.9 + u * 5.8, 5.9, .1, .1); E(x, "#ffe2a8", -2.9 + u * 5.8, 1.3, .1, .1); } }
    else { R(x, "#2e2a2c", 0, .4, .08, 1.6); E(x, "#f3e6d6", 0, .25, 1.6, .3); for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2, hx = 16 * Math.sin(a) ** 3, hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); E(x, k % 2 ? "#ff6a8a" : "#ffd6e0", hx * .17, 3.6 + hy * .17, .14, .14); } for (let k = 0; k < 30; k++) E(x, pick(["#d9203a", "#ff7a9c", "#ffc9d6", "#f3dcc0"]), rnd(-3.6, 3.6), .12, .2, .12); }
  });
  const it = { o: obj(-9.5, 0, z), kind: "scene", own: true, sp: draw(null) }; W.items.push(it);
  if (i === 2 && photo) W.preload(photo).then((img) => { if (img && !it.gone) it.sp = draw(img); });
};
W.gate = (text, z, neon) => {
  const sp = spr(18.6, 10.8, 50, (x) => {
    R(x, "#e8cdb4", -8.6, 0, .8, 9); R(x, "#e8cdb4", 8.6, 0, .8, 9); R(x, "#e8cdb4", 0, 6.6, 18, 3.6); R(x, hex(neon), 0, 6.52, 18.2, .16); R(x, hex(neon), 0, 10.12, 18.2, .16);
    x.save(); x.translate(-7, -9.9); x.scale(14 / 1024, 3 / 220); x.fillStyle = "#f6e4d6"; x.fillRect(0, 0, 1024, 220); x.strokeStyle = "#c98f5a"; x.lineWidth = 8; x.strokeRect(14, 14, 996, 192); x.fillStyle = "#8f0f27"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "600 130px Jost,sans-serif"; x.fillText(text, 512, 116); x.restore();
  });
  const it = { o: obj(0, 0, z), kind: "gate", own: true, sp }; W.items.push(it); return it;
};
W.remove = (it) => { it.gone = true; };
W.clear = () => { W.items.forEach(W.remove); W.items.length = 0; };

/* ---------- scenery spawning ---------- */
let sAcc = 0, spanAcc = 0;
function spawnScenery(z) {
  const p = protos[W.region];
  for (const side of [-1, 1]) {
    if (Math.random() < .8) { const pr = pick(p.near); addProto(pr, side * (pr.arm ? 10.4 : rnd(13, 19)), z + rnd(-5, 5), pr.arm ? side > 0 : Math.random() < .5, pr.arm ? 1 : rnd(.85, 1.15)); }
    if (Math.random() < .32) addProto(pick(p.far), side * rnd(38, 78), z + rnd(-8, 8), Math.random() < .5, rnd(1, 1.5));
  }
}
W.fill = () => { for (let z = -10; z > -D; z -= 15) spawnScenery(z); };

/* ---------- car ---------- */
let car = null, carModel = "m4", carColor = 0xb00a22, plateText = "SAMIA", braking = false, bow = null, bowFly = 0;
const carSp = {};
function plateDraw(x, cx, cy, w, h) {
  x.save(); x.translate(cx - w / 2, -cy - h / 2); x.scale(w / 512, h / 128);
  x.fillStyle = "#f4f1ea"; x.fillRect(0, 0, 512, 128); x.fillStyle = "#1646a0"; x.fillRect(0, 0, 52, 128); x.fillRect(460, 0, 52, 128); x.fillStyle = "#111"; x.textAlign = "center"; x.textBaseline = "middle"; let s = 104; do { x.font = `800 ${s}px Jost,sans-serif`; s -= 4; } while (x.measureText(plateText).width > 380); x.fillText(plateText, 256, 70); x.restore();
}
function paintGrad(x, y0, y1) { const c = rgb(carColor), g = x.createLinearGradient(0, -y1, 0, -y0); g.addColorStop(0, css(mix(c, [255, 255, 255], .35))); g.addColorStop(.35, css(c)); g.addColorStop(1, css(c.map((v) => v * .55))); return g; }
function buildCarSprites() {
  const coupe = carModel === "m4";
  carSp.rear = spr(2.2, 1.6, 150, (x) => {
    [-.82, .82].forEach((a) => R(x, "#0b0b0d", a, 0, .3, .72));
    x.fillStyle = paintGrad(x, .2, 1.05); x.beginPath(); x.moveTo(-.95, -.24); x.lineTo(.95, -.24); x.quadraticCurveTo(1.0, -.7, .9, -.98); x.quadraticCurveTo(0, -1.08, -.9, -.98); x.quadraticCurveTo(-1.0, -.7, -.95, -.24); x.fill();
    const rt = coupe ? 1.4 : 1.44; x.fillStyle = paintGrad(x, .9, rt); x.beginPath(); x.moveTo(-.74, -.97); x.lineTo(.74, -.97); x.lineTo(.56, -rt + .03); x.quadraticCurveTo(0, -rt - .02, -.56, -rt + .03); x.closePath(); x.fill();
    x.fillStyle = "#0a0a10"; x.beginPath(); x.moveTo(-.62, -1.0); x.lineTo(.62, -1.0); x.lineTo(.48, -rt + .09); x.quadraticCurveTo(0, -rt + .05, -.48, -rt + .09); x.closePath(); x.fill();
    x.strokeStyle = "rgba(255,255,255,.22)"; x.lineWidth = .02; x.beginPath(); x.moveTo(-.4, -rt + .14); x.lineTo(.1, -rt + .12); x.stroke();
    R(x, "#101014", 0, 1.04, 1.3, .04);
    [-1, 1].forEach((k) => { R(x, "#111", k * .5, .8, .46, .15); R(x, "#ff1a2c", k * .5, .86, .44, .05); R(x, "#ff1a2c", k * .7, .82, .05, .11); });
    R(x, "#101014", 0, .23, 1.36, .17); [-.6, -.45, .45, .6].forEach((a) => { E(x, "#eec27a", a, .33, .065, .065); E(x, "#0b0b0d", a, .33, .045, .045); });
    plateDraw(x, 0, .64, .78, .195);
    [["#5aa9ff", 0], ["#23338f", .03], ["#e0152f", .06]].forEach(([c, o]) => R(x, c, .42 + o, .74, .025, .07)); x.fillStyle = "#f4f4f4"; x.font = "italic 800 .075px Arial"; x.textBaseline = "middle"; x.fillText(carModel.toUpperCase(), .52, -.775);
  }, { ay: 0 });
  carSp.front = spr(2.2, 1.6, 150, (x) => {
    [-.82, .82].forEach((a) => R(x, "#0b0b0d", a, 0, .3, .72));
    x.fillStyle = paintGrad(x, .2, 1.0); x.beginPath(); x.moveTo(-.95, -.24); x.lineTo(.95, -.24); x.quadraticCurveTo(1.0, -.6, .88, -.9); x.quadraticCurveTo(0, -1.0, -.88, -.9); x.quadraticCurveTo(-1.0, -.6, -.95, -.24); x.fill();
    const ft = coupe ? 1.4 : 1.44; x.fillStyle = paintGrad(x, .9, ft); x.beginPath(); x.moveTo(-.76, -.9); x.lineTo(.76, -.9); x.lineTo(.56, -ft + .03); x.quadraticCurveTo(0, -ft - .02, -.56, -ft + .03); x.closePath(); x.fill();
    x.fillStyle = "#0a0a10"; x.beginPath(); x.moveTo(-.66, -.93); x.lineTo(.66, -.93); x.lineTo(.5, -ft + .09); x.quadraticCurveTo(0, -ft + .05, -.5, -ft + .09); x.closePath(); x.fill();
    [-.11, .11].forEach((a) => { E(x, "#eec27a", a, .53, .09, .11); E(x, "#0b0b0d", a, .53, .07, .09); });
    [-1, 1].forEach((k) => { R(x, "#111", k * .57, .6, .36, .09); R(x, "#fff8ea", k * .55, .63, .3, .03); glow(x, k * .58, .64, .3, 0xfff6e0, .6); });
    R(x, "#101014", 0, .3, .62, .1); R(x, "#101014", 0, .23, 1.42, .04); plateDraw(x, 0, .36, .5, .125);
  });
  carSp.side = spr(5, 1.6, 120, (x) => {
    x.fillStyle = "#0a0a10"; x.beginPath(); x.moveTo(1.2, -.93); x.quadraticCurveTo(.4, coupe ? -1.4 : -1.44, -.3, coupe ? -1.42 : -1.45); x.quadraticCurveTo(-1.3, coupe ? -1.3 : -1.42, -1.8, -1.03); x.closePath(); x.fill();
    x.fillStyle = paintGrad(x, .2, 1.05); x.beginPath(); x.moveTo(-2.36, -.45); x.quadraticCurveTo(-2.38, -.95, -2.1, -1.06); x.lineTo(-1.6, -1.04); x.quadraticCurveTo(-.3, -1.0, 1.2, -.95); x.quadraticCurveTo(2.0, -.86, 2.3, -.62); x.quadraticCurveTo(2.36, -.35, 2.2, -.25); x.lineTo(-2.3, -.25); x.closePath(); x.fill();
    R(x, "#101014", 0, .2, 2.1, .07); x.strokeStyle = "#eec27a"; x.lineWidth = .018; x.beginPath(); x.moveTo(1.15, -.96); x.quadraticCurveTo(-.3, -1.0, -1.75, -1.04); x.stroke();
    x.strokeStyle = "rgba(0,0,0,.4)"; x.lineWidth = .012; [[.7, -.34], [coupe ? -.76 : -.38, -.34]].forEach(([a]) => { x.beginPath(); x.moveTo(a, -.9); x.lineTo(a - .05, -.33); x.stroke(); });
    R(x, "#ff1a2c", -2.32, .84, .06, .1); R(x, "#fff8ea", 2.18, .63, .1, .05); glow(x, 2.25, .65, .3, 0xfff6e0, .5); E(x, paintGrad(x, .9, 1.1), .74, 1.0, .1, .07);
    [-1.42, 1.42].forEach((a) => { E(x, "#0b0b0d", a, .38, .4, .4); E(x, "#101014", a, .38, .3, .3); x.strokeStyle = "#eec27a"; x.lineWidth = .03; for (let n = 0; n < 5; n++) { const t = n / 5 * 6.283; x.beginPath(); x.moveTo(a, -.38); x.lineTo(a + Math.cos(t) * .28, -.38 + Math.sin(t) * .28); x.stroke(); } x.beginPath(); x.arc(a, -.38, .29, 0, 6.283); x.stroke(); });
  });
  bow = W.withBow ? spr(1.5, .8, 160, (x) => {
    const c = carColor === 0xb00a22 ? "#e8b866" : "#c8102e", d = carColor === 0xb00a22 ? "#b88a3a" : "#8a0a1e";
    poly(x, d, [[-.1, .3], [-.55, 0], [-.4, 0], [0, .25]]); poly(x, d, [[.1, .3], [.55, 0], [.4, 0], [0, .25]]);
    [-1, 1].forEach((s) => { E(x, c, s * .38, .45, .36, .22, s * -.3); E(x, d, s * .32, .45, .16, .09, s * -.3); }); E(x, c, 0, .43, .14, .14);
  }) : null;
}
W.buildCar = (model, color) => { carModel = model; carColor = color; buildCarSprites(); bowFly = 0; car = { position: { x: 0, y: 0, z: 0 }, rotation: { y: 0 } }; W.car = car; W.plate(plateText); };
W.untie = () => { if (bow) bowFly = .01; W.withBow = false; };
W.withBow = true;
W.paint = (c) => { carColor = c; buildCarSprites(); };
W.plate = (t) => { plateText = t; if (carSp.rear) { const k = carSp; const old = bow; buildCarSprites(); if (!W.withBow) bow = old && bowFly ? old : null; } };
W.brake = (on) => (braking = on);

/* ---------- showroom ---------- */
let studio;
function buildStudio() {
  const cols = [0xc8102e, 0xf2a0b8, 0xf3dcc0, 0xe8c06a].map((c) => spr(1.8, 3.6, 50, (x) => { x.strokeStyle = "rgba(243,220,192,.7)"; x.lineWidth = .02; x.beginPath(); x.moveTo(0, -1.9); x.lineTo(0, 0); x.stroke(); const g = x.createLinearGradient(-.8, -3.4, .8, -2); g.addColorStop(0, shade(c, 1.4)); g.addColorStop(.5, hex(c)); g.addColorStop(1, shade(c, .7)); heartPath(x, 0, 2.7, 1); x.fillStyle = g; x.fill(); }));
  const b = []; for (let n = 0; n < 18; n++) { const a = n / 18 * 6.283 + rnd(-.1, .1), r = rnd(14, 18); b.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: rnd(1.8, 9), ph: rnd(0, 6), sc: rnd(1.1, 1.8), sp: cols[n % 4] }); }
  const ids = ["p01", "p13", "p05", "p08", "p12", "p03", "p09", "p14", "p06", "p11"], fr = ids.map((id, n) => {
    const a = n / ids.length * Math.PI * 2 + .3, f = { x: Math.cos(a) * 21.5, z: Math.sin(a) * 21.5, y: 4.2 + (n % 2) * 1.6 - 1.85, sp: null };
    const draw = (img) => spr(5, 5, 60, (x) => { glow(x, 0, 2.5, 2.5, 0xffc8a8, .35); R(x, "#e3b866", 0, .65, 2.9, 3.7); if (img) cover(x, img, 0, 2.5, 2.4, 3.2); else R(x, "#3a2028", 0, .9, 2.4, 3.2); });
    f.sp = draw(null); W.preload(id).then((img) => img && (f.sp = draw(img))); return f;
  });
  const pet = []; for (let n = 0; n < 70; n++) { const a = rnd(0, 6.283), r = 4.75 + rnd(-.15, .35); pet.push([Math.cos(a) * r, Math.sin(a) * r, pick(["#d9203a", "#ff7a9c", "#ffc9d6", "#f3dcc0"])]); }
  studio = { b, fr, pet };
}

/* ---------- particles ---------- */
const petals = [], snow = [], dust = [];
function buildParticles() {
  for (let i = 0; i < 45; i++) petals.push({ x: rnd(-18, 18), y: rnd(0, 14), z: rnd(-70, 1), v: rnd(.5, 1.4), ph: rnd(0, 6.28) });
  for (let i = 0; i < 140; i++) snow.push({ x: rnd(-22, 22), y: rnd(0, 16), z: rnd(-80, 2), v: rnd(.6, 1.3), ph: rnd(0, 6.28) });
  for (let i = 0; i < 30; i++) dust.push({ x: rnd(-26, 26), y: rnd(.3, 16), z: rnd(-120, 8) });
}
let snowA = 0, burst = null;
W.burst = () => {
  const v = []; for (let k = 0; k < 260; k++) { const g = k % 5, a = Math.random() * 6.283, e = Math.acos(rnd(-1, 1)), s = rnd(4, 9); v.push({ x: (g - 2) * 9, y: 15 + (g % 2) * 6, z: -30, vx: Math.sin(e) * Math.cos(a) * s, vy: Math.cos(e) * s, vz: Math.sin(e) * Math.sin(a) * s, c: ["#ffc85a", "#ff2d4a", "#ff8fb8", "#5aa9ff", "#fff0c2"][g] }); }
  burst = { v, t: 0 };
};

/* ---------- init / resize ---------- */
let stars = [];
export async function initWorld(_t, canvas) {
  cv = canvas; ctx = canvas.getContext("2d", { alpha: false });
  W.flat = true; W.cam = cam; W.phone = Math.min(innerWidth, innerHeight) < 820; W.pr = Math.min(devicePixelRatio || 1, W.phone ? 2 : 2);
  KEYS.forEach((k) => { cur[k] = rgb(REGIONS[0][k]); tgt[k] = rgb(REGIONS[0][k]); });
  for (let i = 0; i < 160; i++) stars.push({ a: rnd(-1.4, 1.4), e: rnd(.05, 1.1), s: rnd(.6, 1.6), ph: rnd(0, 6) });
  hearts(); buildProtos(); buildStudio(); buildParticles();
  resize();
}
export function ready() {}
export function resize(dash = 0) {
  if (!cv) return;
  const w = innerWidth, h = Math.max(120, innerHeight - dash);
  cv.style.height = h + "px"; cv.width = Math.round(w * W.pr); cv.height = Math.round(h * W.pr); Wd = w; Hd = h; cam.aspect = w / h;
}
W.lowRes = () => { if (W.pr > 1.25) { W.pr = Math.max(1, W.pr - .4); resize(innerHeight - Hd); } };

/* ---------- screen helpers ---------- */
let moonP = null;
W.toScreen = (p) => { if (!p) return null; const r = cv.getBoundingClientRect(); return { x: r.left + p.x, y: r.top + p.y, on: true }; };
W.moonScreen = () => moonP && W.toScreen(moonP);
W.carScreen = () => { if (!car) return null; const p = P(car.position.x, .7, car.position.z); return p && W.toScreen(p); };

/* ---------- frame ---------- */
W.region = 0;
W.setRegion = (i, now) => { W.region = i; KEYS.forEach((k) => { tgt[k] = rgb(REGIONS[i][k]); if (now) cur[k] = tgt[k].slice(); }); };
let shake = 0; W.shake = () => (shake = 1);
let time = 0, lean = 0, orbit = 0, lastX = 0;
W.cw = 0; W.cineOn = false; W.shot = null;
W.cine = (shot, snap) => { W.shot = shot; W.cineOn = !!shot; if (snap && shot) { W.cw = 1; W.snap = true; } };
function setFov(f, dt) { cam.fov = dt === undefined ? f : cam.fov + (f - cam.fov) * Math.min(1, dt * 4); }

export function update(dt, { speed, x, mode, turbo }) {
  time += dt;
  const k = 1 - Math.exp(-dt * .8);
  KEYS.forEach((c) => (cur[c] = mix(cur[c], tgt[c], k)));
  const day = W.region === 3 ? 1 : 0; W._day = (W._day || 0) + (day - (W._day || 0)) * k;
  const gar = mode === "garage";
  const cx = gar ? 0 : Math.sin(W.dist * .0042) * .00042 + Math.sin(W.dist * .0017) * .0003;
  bend.x += (cx - bend.x) * Math.min(1, dt * 1.5); bend.y = gar ? 0 : -.00016;

  const d = speed * dt; W.dist += d;
  for (const p of petals) { p.y -= p.v * dt * .9; p.z += d * .9; p.x += Math.sin(time * 1.3 + p.ph) * dt * .9; if (p.y < 0) p.y += 14; if (p.z > 1) { p.z -= 71; p.x = rnd(-18, 18); } }
  for (const p of dust) { p.z += d * 1.15; if (p.z > 9) p.z -= 125; }
  if (bow && bowFly) { bowFly += dt; if (bowFly > 1.2) { bow = null; bowFly = 0; } }

  for (const it of W.items) {
    it.o.position.z += d - (it.kind === "traffic" ? it.v * dt * Math.min(1, speed / 12) : 0);
    if (it.spin) it.o.position.y = (it.kind === "gift" ? 1.6 : 1.15) + Math.sin(time * 2.4 + it.ph) * .14;
    if (it.o.position.z > (it.kind === "scene" ? 26 : 12)) W.remove(it);
  }
  if (W.items.some((i) => i.gone)) W.items = W.items.filter((i) => !i.gone);
  if (!gar) {
    sAcc += d; while (sAcc > 15) { sAcc -= 15; spawnScenery(-D); }
    snowA += ((W.region === 2 ? .9 : 0) - snowA) * Math.min(1, dt * .8);
    if (snowA > .02) for (const p of snow) { p.y -= p.v * dt * 1.6; p.z += d * .95; p.x += Math.sin(time * .9 + p.ph) * dt * .7; if (p.y < 0) p.y += 16; if (p.z > 2) { p.z -= 82; p.x = rnd(-22, 22); } }
    if (W.region === 2) { spanAcc += d; if (spanAcc > 95) { spanAcc = 0; addProto(protos[2].span, 0, -D); } }
  }
  if (burst) { burst.t += dt; for (const p of burst.v) { p.x += p.vx * dt; p.y += (p.vy - burst.t * 2.5) * dt; p.z += p.vz * dt; } if (burst.t > 2.6) burst = null; }

  if (car) { const vx = x - lastX; lastX = x; car.position.x = x; lean += ((dt ? vx / dt : 0) - lean) * Math.min(1, dt * 9); }
  shake *= Math.exp(-dt * 6);
  const port = cam.aspect < .8, p = cam.position;
  if (gar) {
    orbit += dt * .28; const r = port ? 12.2 : 8.2; p.x = Math.sin(orbit + 2.5) * r; p.y = 2.5; p.z = Math.cos(orbit + 2.5) * r; look.x = 0; look.y = port ? .55 : .5; look.z = 0; setFov(port ? 50 : 42);
  } else {
    const tz = port ? 8.6 : 7.6, ty = port ? 3.5 : 2.9;
    W.cw += ((W.cineOn ? 1 : 0) - W.cw) * Math.min(1, dt * (W.cineOn ? .9 : .8));
    if (W.shot && W.shot.spin) W.shot.a += W.shot.spin * dt;
    const Sh = W.shot || { a: 0, R: tz, y: ty, lx: 0, ly: 1, lz: 0 }, kk = W.cw * W.cw * (3 - 2 * W.cw);
    const a = Sh.a * kk, Rr = tz + (Sh.R - tz) * kk, y = ty + (Sh.y - ty) * kk;
    const chaseX = x * .86, cx2 = chaseX + (x + Math.sin(a) * Rr - chaseX) * Math.min(1, kk * 1.6), cz = Math.cos(a) * Rr * (kk > 0 ? 1 : 0) + tz * (kk > 0 ? 0 : 1);
    if (W.snap) { p.x = cx2; p.y = y; p.z = cz; W.snap = false; }
    const f = Math.min(1, dt * (kk > .02 ? 3 : 7));
    p.x += (cx2 + (Math.random() - .5) * shake * .3 - p.x) * f; p.y += (y + (Math.random() - .5) * shake * .25 - p.y) * Math.min(1, dt * 4); p.z += ((kk > .02 ? cz : tz + (turbo ? 1 : 0)) - p.z) * Math.min(1, dt * 3);
    const lx0 = p.x * .97 + bend.x * 900, ly0 = port ? 3.5 : 2.7;
    look.x = lx0 + (x + Sh.lx - lx0) * kk; look.y = ly0 + (Sh.ly - ly0) * kk; look.z = -24 + (Sh.lz + 24) * kk;
    setFov((port ? 64 : 56) + Math.min(9, speed * .09) * (1 - kk) + (turbo ? 10 : 0) - kk * (port ? 10 : 6), dt);
  }
  basis();
  draw(gar, speed);
}

/* ---------- drawing ---------- */
function sprite(sp, X, Y, Z, sc = 1, flip = false, alpha = 1) {
  const p = P(X + (flip ? -sp.ox : sp.ox) * sc, Y + sp.y0 * sc, Z); if (!p || p.z > 330) return;
  const w = sp.w * sc * p.s, h = sp.h * sc * p.s; if (w < .6 || p.x + w / 2 < -40 || p.x - w / 2 > Wd + 40) return;
  const top = p.y - h; if (top > Hd + 10 || top + h < -10) return;
  const a = alpha * (1 - fogK(p.z) * .92); if (a <= .02) return;
  ctx.globalAlpha = a;
  if (flip) { ctx.save(); ctx.translate(p.x, 0); ctx.scale(-1, 1); ctx.drawImage(sp.c, -w / 2, top, w, h); ctx.restore(); }
  else ctx.drawImage(sp.c, p.x - w / 2, top, w, h);
  ctx.globalAlpha = 1;
}
function quad(c, a, b, cc, d) { if (!a || !b || !cc || !d) return; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(cc.x, cc.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill(); }
function dot(x, y, r, c, a = 1) { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; }
const glowC = {};
function glowAt(x, y, r, c, a) {
  if (r < .5 || a <= .01) return;
  const k = ((c[0] >> 4) << 8 | (c[1] >> 4) << 4 | (c[2] >> 4)), q = (v) => (v >> 4) * 17;
  const im = glowC[k] ||= (() => { const o = document.createElement("canvas"); o.width = o.height = 64; const x2 = o.getContext("2d"), g = x2.createRadialGradient(32, 32, 0, 32, 32, 32), cc = [q(c[0]), q(c[1]), q(c[2])]; g.addColorStop(0, css(cc, 1)); g.addColorStop(.3, css(cc, .45)); g.addColorStop(1, css(cc, 0)); x2.fillStyle = g; x2.fillRect(0, 0, 64, 64); return o; })();
  ctx.globalAlpha = Math.min(1, a * 1.4); ctx.drawImage(im, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1;
}

function draw(gar, speed) {
  ctx.setTransform(W.pr, 0, 0, W.pr, 0, 0);
  const p = cam.position, day = W._day || 0;
  // horizon line: where an endless flat direction ends up
  const hz = (() => { const dz = -1, dx = 0; const zc = dx * fx[0] + dz * fx[2], yc = dx * ux[0] + dz * ux[2]; return Hd / 2 - yc / zc * F; })();
  const elevY = (s) => hz - Math.tan(Math.asin(Math.min(.98, s))) * F;
  if (gar) {
    const g = ctx.createLinearGradient(0, elevY(.75), 0, hz + 40); g.addColorStop(0, "#240710"); g.addColorStop(.5, "#6b1a30"); g.addColorStop(1, "#c8747f"); ctx.fillStyle = g; ctx.fillRect(0, 0, Wd, Hd);
    ctx.fillStyle = "#7a2238"; ctx.fillRect(0, Math.max(0, hz + 2), Wd, Hd);
  } else {
    const y0 = hz + 2, yTop = elevY(.6), g = ctx.createLinearGradient(0, yTop, 0, y0);
    g.addColorStop(0, css(cur.top)); g.addColorStop(Math.min(.97, Math.max(.03, (elevY(.14) - yTop) / (y0 - yTop))), css(cur.mid)); g.addColorStop(1, css(cur.hor));
    ctx.fillStyle = css(cur.top); ctx.fillRect(0, 0, Wd, Hd); ctx.fillStyle = g; ctx.fillRect(0, yTop, Wd, y0 - yTop + 1); ctx.fillStyle = css(cur.hor); ctx.fillRect(0, y0, Wd, Hd);
    // stars
    const sa = (1 - day) * (.75 + Math.sin(time * 2) * .12);
    if (sa > .03) { ctx.fillStyle = "#fff4e0"; for (const s of stars) { const yy = elevY(Math.sin(s.e)), xx = Wd / 2 + Math.tan(s.a - Math.atan2(fx[0], -fx[2])) * F; if (xx < 0 || xx > Wd || yy > hz) continue; ctx.globalAlpha = sa * (.6 + .4 * Math.sin(time * 1.5 + s.ph)); ctx.fillRect(xx, yy, s.s, s.s); } ctx.globalAlpha = 1; }
    // moon
    const mp = P(p.x + 52 - day * 52, 150 - day * 105, p.z - 520, true); moonP = mp;
    if (mp) { const r = 20 * (1 + day * .8) * mp.s; glowAt(mp.x, mp.y, r * 4.5 * (1 + day * .6), cur.moon, .35); dot(mp.x, mp.y, r, css(cur.moon)); }
  }
  // ground + road
  if (!gar) {
    const zs = []; for (let z = 30; z > -260; z -= z > 14 ? 4 : z > -40 ? 2 : z > -120 ? 5 : 10) zs.push(z);
    const base = mix(cur.ground.map((v) => Math.min(255, v * 1.15)), [0, 0, 0], .25), roadC = [58, 51, 62];
    for (let i = zs.length - 1; i > 0; i--) {
      const z1 = zs[i], z0 = zs[i - 1];
      const fk = fogK(Math.max(0, p.z - (z0 + z1) / 2)), band = (Math.floor((z0 - W.dist) / 10) & 1) ? .94 : 1;
      gpoly(css(mix(base.map((v) => v * band), cur.hor, fk)), [[p.x - 260, z1], [p.x + 260, z1], [p.x + 260, z0], [p.x - 260, z0]]);
      gpoly(css(mix(roadC, cur.hor, fk * .95)), [[-7.5, z1], [7.5, z1], [7.5, z0], [-7.5, z0]]);
      const ec = css(mix([227, 181, 92], cur.hor, fk));
      gpoly(ec, [[-6.95, z1], [-6.75, z1], [-6.75, z0], [-6.95, z0]]); gpoly(ec, [[6.75, z1], [6.95, z1], [6.95, z0], [6.75, z0]]);
    }
    // lane dashes
    const ph = W.dist % 12;
    for (let k = 0; k < 18; k++) { const z0 = ph + 4 - k * 12, z1 = z0 - 5.2; if (z1 < -230) break; const c = css(mix([243, 236, 224], cur.hor, fogK(-z0 + p.z))); gpoly(c, [[-2.3, z1], [-2.1, z1], [-2.1, z0], [-2.3, z0]]); gpoly(c, [[2.1, z1], [2.3, z1], [2.3, z0], [2.1, z0]]); }
    // headlight beams
    if (car && (1 - day * .85) > .1) {
      const cx = car.position.x, a = P(cx - 1, 0, -2.2), b = P(cx + 1, 0, -2.2), c = P(cx + 4, 0, -24), d = P(cx - 4, 0, -24);
      if (a && b && c && d) { ctx.globalCompositeOperation = "lighter"; const g = ctx.createLinearGradient(0, a.y, 0, c.y); g.addColorStop(0, `rgba(255,240,210,${.28 * (1 - day * .85)})`); g.addColorStop(1, "rgba(255,240,210,0)"); quad(g, a, b, c, d); ctx.globalCompositeOperation = "source-over"; }
    }
  } else {
    // showroom floor + disc
    const ring = (r, y) => { const pts = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.283, q = P(Math.cos(a) * r, y, Math.sin(a) * r, true); if (!q) return null; pts.push(q); } return pts; };
    const fill = (pts, c) => { if (!pts) return; ctx.fillStyle = c; ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.fill(); };
    const st = studio;
    const behind = [], front = [];
    st.fr.forEach((f) => behind.push([f, f.x, f.y, f.z, 1]));
    st.b.forEach((b) => behind.push([b, b.x, b.y - 2.4 + Math.sin(time * .9 + b.ph) * .18, b.z, b.sc]));
    behind.map((o) => [o, P(o[1], o[2], o[3], true)]).filter((o) => o[1]).sort((a, b) => b[1].z - a[1].z).forEach(([o]) => sprite(o[0].sp, o[1], o[2], o[3], o[4]));
    fill(ring(4.5, -.12), "#8e4650"); fill(ring(4.3, .04), "#b9787e");
    const rr = ring(4.42, .05); if (rr) { ctx.strokeStyle = "#ffd9a0"; ctx.lineWidth = 2; ctx.beginPath(); rr.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke(); }
    for (const [x, z, c] of st.pet) { const q = P(x, .1, z, true); if (q) dot(q.x, q.y, Math.max(1, .16 * q.s), c); }
  }

  // world objects, far to near
  const list = [];
  if (!gar) {
    const pz = W.dist % 11, lz = W.dist % 44;
    for (let i = 0; i < 22; i++) { list.push({ t: "post", x: -7.9, z: pz - i * 11 }, { t: "post", x: 7.9, z: pz - i * 11 }); }
    for (let i = 0; i < 6; i++) { list.push({ t: "lamp", x: -8.6, z: lz - i * 44, s: 1 }, { t: "lamp", x: 8.6, z: lz - i * 44 - 22, s: -1 }); }
    for (const it of W.items) if (!it.gone) list.push({ t: "it", it, x: it.o.position.x, z: it.o.position.z });
  }
  if (car) list.push({ t: "car", x: car.position.x, z: 0 });
  for (const o of list) { const q = P(o.x, 0, o.z); o.q = q; }
  list.filter((o) => o.q).sort((a, b) => b.q.z - a.q.z).forEach((o) => {
    if (o.t === "it") { const it = o.it; sprite(it.sp, it.o.position.x, it.o.position.y - (it.sp.ay ? it.sp.h * (it.sc || 1) * it.sp.ay : 0), it.o.position.z, it.sc || 1, it.flip); }
    else if (o.t === "post") { const a = P(o.x, 0, o.z), b = P(o.x, .9, o.z); if (!a || !b || a.z > 200) return; const fk = fogK(a.z); ctx.fillStyle = css(mix([154, 146, 140], cur.hor, fk)); ctx.fillRect(a.x - .07 * a.s, b.y, .14 * a.s, a.y - b.y); ctx.globalCompositeOperation = "lighter"; glowAt(b.x, b.y, .45 * a.s, cur.neon, .8 * (1 - fk)); ctx.globalCompositeOperation = "source-over"; }
    else if (o.t === "lamp") {
      const a = P(o.x, 0, o.z), b = P(o.x, 8, o.z), h = P(o.x + o.s * 2.2, 7.9, o.z); if (!a || !b || !h || a.z > 260) return; const fk = fogK(a.z), dim = 1 - day * .75;
      ctx.strokeStyle = css(mix([44, 38, 42], cur.hor, fk)); ctx.lineWidth = Math.max(1, .2 * a.s); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(h.x, h.y); ctx.stroke();
      ctx.globalCompositeOperation = "lighter"; const pool = P(o.x + o.s * 3, 0, o.z); if (pool && dim > .3) { ctx.save(); ctx.translate(pool.x, pool.y); ctx.scale(1, .3); glowAt(0, 0, 6.5 * pool.s, [255, 226, 176], .16 * dim * (1 - fk)); ctx.restore(); }
      glowAt(h.x, h.y, 2.5 * a.s, [255, 226, 176], .7 * dim * (1 - fk)); ctx.globalCompositeOperation = "source-over"; dot(h.x, h.y + .05 * a.s, Math.max(.8, .3 * a.s), "#fff0cf", 1 - fk);
    } else if (o.t === "car") drawCar(gar);
  });

  // particles
  if (!gar) {
    if (speed > 1) { ctx.globalCompositeOperation = "lighter"; const c = mix(cur.neon, [255, 255, 255], .5); for (const d of dust) { const q = P(d.x, d.y, d.z); if (q) glowAt(q.x, q.y, Math.min(14, .3 * q.s), c, .5 * (1 - fogK(q.z))); } ctx.globalCompositeOperation = "source-over"; }
    const pc = css(cur.petal); ctx.fillStyle = pc;
    for (const t of petals) { const q = P(t.x, t.y, t.z); if (!q) continue; const r = Math.min(9, .16 * q.s); ctx.globalAlpha = .7; ctx.beginPath(); ctx.ellipse(q.x, q.y, r, r * .6, time + t.ph, 0, 6.283); ctx.fill(); }
    if (snowA > .02) { ctx.fillStyle = "#fff"; for (const t of snow) { const q = P(t.x, t.y, t.z); if (!q) continue; ctx.globalAlpha = snowA; const r = Math.min(5, .1 * q.s); ctx.fillRect(q.x - r, q.y - r, r * 2, r * 2); } }
    ctx.globalAlpha = 1;
  }
  if (burst) { ctx.globalCompositeOperation = "lighter"; const a = Math.max(0, 1 - burst.t / 2.6); for (const v of burst.v) { const q = P(v.x, v.y, v.z, true); if (q) dot(q.x, q.y, Math.max(1, .3 * q.s), v.c, a); } ctx.globalCompositeOperation = "source-over"; }
}

function drawCar(gar) {
  const cx = car.position.x, p = cam.position;
  const ang = Math.atan2(p.x - cx, p.z), ab = Math.abs(ang);
  const y = gar ? .05 : (Math.abs(lean) > 0 ? 0 : 0) + (W.dist ? Math.sin(time * 31) * .006 : 0);
  // shadow + underglow
  const g0 = P(cx, 0, 0); if (!g0) return;
  ctx.save(); ctx.translate(g0.x, g0.y); const sw = (1.7 * Math.abs(Math.cos(ang)) + 2.9 * Math.abs(Math.sin(ang))) * g0.s;
  ctx.scale(1, Math.max(.18, Math.abs(Math.sin(Math.atan2(p.y, Math.hypot(p.x - cx, p.z)))) * .9 + .1));
  if (!gar || true) { ctx.globalCompositeOperation = "lighter"; glowAt(0, 0, sw * 1.15, cur.neon, .45 + Math.sin(time * 3) * .06); ctx.globalCompositeOperation = "source-over"; }
  glowAt(0, 0, sw * .85, [0, 0, 0], .75); ctx.restore();
  const t = ab < .55 ? "rear" : ab > 2.6 ? "front" : "side", sp = carSp[t];
  const flip = t === "side" && ang < 0;
  const sc = t === "side" ? .78 + .22 * Math.abs(Math.sin(ang)) : 1;
  const tilt = gar ? 0 : Math.max(-.06, Math.min(.06, -lean * .008));
  const q = P(cx, y, 0); if (!q) return;
  const w = sp.w * q.s * sc, h = sp.h * q.s;
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(tilt); if (flip) ctx.scale(-1, 1); ctx.drawImage(sp.c, -w / 2, -h, w, h); ctx.restore();
  if (t === "rear" && braking) { ctx.globalCompositeOperation = "lighter"; [-.5, .5].forEach((k) => { const l = P(cx + k, .9, .1); if (l) glowAt(l.x, l.y, .8 * l.s, [255, 32, 48], .75); }); ctx.globalCompositeOperation = "source-over"; }
  if (bow) {
    const by = (gar ? 1.45 : 1.47) + (bowFly ? bowFly * bowFly * 9 : 0), s = bowFly ? Math.max(.01, 1 - bowFly * .8) : 1, b = P(cx, by, .25); if (!b) return;
    const bw = bow.w * b.s * s * (t === "side" ? .55 : 1), bh = bow.h * b.s * s;
    ctx.save(); ctx.translate(b.x, b.y); if (bowFly) ctx.scale(Math.cos(bowFly * 6), 1); ctx.drawImage(bow.c, -bw / 2, -bh * .6, bw, bh); ctx.restore();
  }
}
