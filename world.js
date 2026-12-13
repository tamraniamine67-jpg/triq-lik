import { REGIONS } from "./data.js?v=46";

let T; // three
export const W = { items: [], x: 0, dist: 0, dead: [] };
const bend = { value: null };
const D = 250;                 // ch7al b3id kat spawni l7wayej
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[(Math.random() * a.length) | 0];

/* ---------- materials with a curved-world bend ---------- */
function B(m) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uBend = bend;
    s.vertexShader = "uniform vec2 uBend;\n" + s.vertexShader.replace("#include <project_vertex>",
      "#include <project_vertex>\n mvPosition.xy += uBend * mvPosition.z * mvPosition.z;\n gl_Position = projectionMatrix * mvPosition;");
  };
  m.customProgramCacheKey = () => "bend";
  return m;
}
function merge(parts) {
  const P = [], N = [], C = [], col = new T.Color();
  parts.forEach(([g, c]) => {
    const n = g.index ? g.toNonIndexed() : g;
    P.push(...n.attributes.position.array); N.push(...n.attributes.normal.array);
    col.set(c);
    for (let i = 0; i < n.attributes.position.count; i++) C.push(col.r, col.g, col.b);
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  return g;
}
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
const box = (w, h, d, x = 0, y = 0, z = 0, ry = 0, rz = 0, rx = 0) => at(new T.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
const cyl = (r1, r2, h, n, x = 0, y = 0, z = 0) => new T.CylinderGeometry(r1, r2, h, n).translate(x, y, z);
const cone = (r, h, n, x = 0, y = 0, z = 0) => new T.ConeGeometry(r, h, n).translate(x, y, z);
const ball = (r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, d = 1) => new T.IcosahedronGeometry(r, d).scale(sx, sy, sz).translate(x, y, z);

/* ---------- textures ---------- */
function cv(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function glowTex() { return cv(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }); }

function petalTex() { return cv(64, 64, (x) => { x.translate(32, 32); x.rotate(.6); const g = x.createLinearGradient(-20, -20, 20, 24); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#d9d2d4"); x.fillStyle = g; x.beginPath(); x.moveTo(0, 26); x.bezierCurveTo(-26, 10, -20, -22, -3, -26); x.quadraticCurveTo(0, -20, 3, -26); x.bezierCurveTo(20, -22, 26, 10, 0, 26); x.fill(); }); }
let snow, snowV = [], petals, petalV = [], post, bow, bowFly = 0;
let scene, cam, rend, sky, stars, moon, halo, road, roadTex, ground, groundTex, hemi, sunL, lampG, postG, env, glow, vmat, emat, dustPts, car, wheels = [], plateTex, plateCtx, paint, beams, under, tail = [], heartGeo, goldMat, protos, glowMatCache = {}, arrivalBurst;
const cur = {}, tgt = {};
const KEYS = ["top", "mid", "hor", "ground", "neon", "sun", "amb", "moon", "petal"];

export async function initWorld(three, canvas) {
  T = three;
  W.T = T;
  bend.value = new T.Vector2(0, -.00016);
  rend = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  W.phone = Math.min(innerWidth, innerHeight) < 820; W.pr = Math.min(devicePixelRatio || 1, W.phone ? 1.3 : 2);
  rend.setPixelRatio(W.pr);
  rend.toneMapping = T.ACESFilmicToneMapping; rend.toneMappingExposure = 1.0;
  scene = new T.Scene();
  scene.fog = new T.Fog(0x8c1426, 50, 245);
  cam = new T.PerspectiveCamera(60, 1, .1, 1200);
  W.cam = cam; W.scene = scene;
  glow = glowTex();

  KEYS.forEach((k) => { cur[k] = new T.Color(REGIONS[0][k]); tgt[k] = new T.Color(REGIONS[0][k]); });

  // sky
  sky = new T.Mesh(new T.SphereGeometry(700, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: cur.top }, mid: { value: cur.mid }, hor: { value: cur.hor } },
    vertexShader: "varying vec3 p; void main(){p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 p; uniform vec3 top,mid,hor; void main(){float h=p.y+.02; vec3 c=mix(hor,mid,smoothstep(0.,.17,h)); c=mix(c,top,smoothstep(.12,.55,h)); gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}" }));
  sky.renderOrder = -10; scene.add(sky);
  const sp = [];
  for (let i = 0; i < 700; i++) { const a = rnd(-3.14, 3.14), e = rnd(.1, 1.25), r = 600; sp.push(Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, -Math.cos(a) * Math.cos(e) * r); }
  stars = new T.Points(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(sp, 3)), new T.PointsMaterial({ color: 0xfff4e0, size: 2.1, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false }));
  scene.add(stars);
  moon = new T.Mesh(new T.CircleGeometry(20, 40), new T.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false }));
  halo = new T.Mesh(new T.PlaneGeometry(190, 190), new T.MeshBasicMaterial({ map: glow, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
  moon.position.set(52, 140, -520); halo.position.set(52, 140, -519); scene.add(halo, moon);

  // lights + env
  hemi = new T.HemisphereLight(0xffffff, 0x222222, 1.5); sunL = new T.DirectionalLight(0xffffff, 1.7); sunL.position.set(-18, 30, 26); scene.add(hemi, sunL);
  const es = new T.Scene(); es.background = new T.Color(0x0b0708);
  const bar = (c, x, y, z, w, h, i) => { const m = new T.Mesh(new T.BoxGeometry(w, h, .4), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  bar(0xfff0d8, 0, 9, 0, 9, 3, 6); bar(0xffd9a8, -9, 3, 3, 8, 1, 5); bar(0xffc2d0, 9, 3, -2, 8, 1, 5); bar(0xffffff, 0, 3, 10, 10, .7, 4); bar(0x9cc4ff, 0, 2, -10, 10, 1, 3);
  const pm = new T.PMREMGenerator(rend); env = pm.fromScene(es, .03).texture; scene.environment = env;

  vmat = B(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  emat = B(new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));

  buildRoad(); buildProps(); buildProtos(); buildDust(); buildPetals();

  // gold hearts
  const h = new T.Shape(); h.moveTo(0, -.55); h.bezierCurveTo(-.95, .05, -.75, .72, -.34, .72); h.bezierCurveTo(-.12, .72, 0, .56, 0, .42); h.bezierCurveTo(0, .56, .12, .72, .34, .72); h.bezierCurveTo(.75, .72, .95, .05, 0, -.55);
  heartGeo = new T.ExtrudeGeometry(h, { depth: .16, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 3, curveSegments: 10 }).translate(0, -.1, -.08);
  goldMat = B(new T.MeshStandardMaterial({ color: 0xffc85a, metalness: 1, roughness: .22, envMap: env, envMapIntensity: 1.7, emissive: 0xc87a10, emissiveIntensity: .62 }));

  buildStudio();
  resize();
}

/* ---------- road ---------- */
function buildRoad() {
  roadTex = cv(256, 512, (x) => {
    x.fillStyle = "#3a333e"; x.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 5000; i++) { const v = 25 + Math.random() * 38; x.fillStyle = `rgba(${v},${v - 4},${v + 4},.5)`; x.fillRect(Math.random() * 256, Math.random() * 512, 2, 2); }
    x.fillStyle = "rgba(0,0,0,.18)"; [48, 92, 138, 182].forEach((a) => x.fillRect(a, 0, 24, 512));
    x.fillStyle = "#e3b55c"; x.fillRect(12, 0, 5, 512); x.fillRect(239, 0, 5, 512);
    x.fillStyle = "#f3ece0"; [88, 164].forEach((a) => { x.fillRect(a, 20, 4, 110); x.fillRect(a, 276, 4, 110); });
  });
  roadTex.wrapS = roadTex.wrapT = T.RepeatWrapping; roadTex.repeat.set(1, 420 / 24);
  road = new T.Mesh(new T.PlaneGeometry(15, 420, 1, 84).rotateX(-Math.PI / 2).translate(0, .02, -70), B(new T.MeshStandardMaterial({ map: roadTex, roughness: .55, metalness: .15, envMapIntensity: .35 })));
  road.frustumCulled = false; scene.add(road);
  groundTex = cv(256, 256, (x) => { x.fillStyle = "#e6e6e6"; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const v = 150 + Math.random() * 105; x.fillStyle = `rgba(${v},${v},${v},.55)`; x.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 12, 1 + Math.random() * 3); } });
  groundTex.wrapS = groundTex.wrapT = T.RepeatWrapping; groundTex.repeat.set(26, 21);
  ground = new T.Mesh(new T.PlaneGeometry(520, 420, 26, 56).rotateX(-Math.PI / 2).translate(0, -.12, -70), B(new T.MeshLambertMaterial({ map: groundTex, color: 0x222222 })));
  ground.frustumCulled = false; scene.add(ground);
}
function inst(geo, mat, list) {
  const m = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D();
  list.forEach(([x, y, z, ry = 0], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.frustumCulled = false; return m;
}
const gmat = (op, key) => glowMatCache[key] ||= B(new T.MeshBasicMaterial({ map: glow, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, color: 0xffffff }));
function buildProps() {
  // reflectors
  postG = new T.Group(); const pl = [];
  for (let i = 0; i < 24; i++) { pl.push([-7.9, 0, -i * 11]); pl.push([7.9, 0, -i * 11]); }
  postG.add(inst(box(.14, .9, .14, 0, .45, 0), vmat2(0x9a928c), pl), inst(new T.PlaneGeometry(.9, .9).translate(0, .85, .1), gmat(.8, "post"), pl));
  // street lamps
  lampG = new T.Group(); const ll = [];
  for (let i = 0; i < 7; i++) { ll.push([-8.6, 0, -i * 44, 0]); ll.push([8.6, 0, -i * 44 - 22, Math.PI]); }
  lampG.add(inst(merge([[cyl(.09, .14, 8, 6, 0, 4, 0), 0x2c262a], [box(2.6, .12, .16, 1.2, 8, 0), 0x2c262a]]), vmat, ll));
  lampG.add(inst(box(.9, .1, .3, 2.2, 7.92, 0), emat2(0xfff0cf), ll));
  lampG.add(inst(new T.PlaneGeometry(5, 5), gmat(.5, "lamp"), ll.map(([x, , z, r]) => [x + (r ? -2.2 : 2.2), 7.8, z])));
  lampG.add(inst(new T.PlaneGeometry(13, 13).rotateX(-Math.PI / 2), gmat(.16, "pool"), ll.map(([x, , z, r]) => [x + (r ? -3 : 3), .06, z])));
  scene.add(postG, lampG);
}
const vmat2 = (c) => B(new T.MeshLambertMaterial({ color: c }));
const emat2 = (c) => B(new T.MeshBasicMaterial({ color: c, toneMapped: false }));

function buildDust() {
  const p = []; for (let i = 0; i < 90; i++) p.push(rnd(-26, 26), rnd(.3, 16), rnd(-120, 8));
  dustPts = new T.Points(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(p, 3)), B(new T.PointsMaterial({ map: glow, color: 0xffffff, size: .42, transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false })));
  dustPts.frustumCulled = false; scene.add(dustPts);
}

function buildPetals() {
  const n = 110, p = []; for (let i = 0; i < n; i++) { p.push(rnd(-18, 18), rnd(0, 14), rnd(-70, 1)); petalV.push(rnd(.5, 1.4), rnd(0, 6.28)); }
  petals = new T.Points(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(p, 3)), B(new T.PointsMaterial({ map: petalTex(), color: 0xffffff, size: .36, transparent: true, opacity: .7, alphaTest: .15, depthWrite: false })));
  petals.frustumCulled = false; scene.add(petals);
  // tlj f Istanbul
  const sn = [], st = cv(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.45, "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
  for (let i = 0; i < 420; i++) { sn.push(rnd(-22, 22), rnd(0, 16), rnd(-80, 2)); snowV.push(rnd(.6, 1.3), rnd(0, 6.28)); }
  snow = new T.Points(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(sn, 3)), B(new T.PointsMaterial({ map: st, color: 0xffffff, size: .22, transparent: true, opacity: 0, depthWrite: false })));
  snow.frustumCulled = false; snow.visible = false; scene.add(snow);
}
const _v = { x: 0, y: 0 };
W.toScreen = (o) => { if (!o || !cam) return null; const p = (o.getWorldPosition ? o.getWorldPosition(new T.Vector3()) : o.clone()).project(cam); const r = rend.domElement.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height, on: p.z < 1 }; };
W.moonScreen = () => W.toScreen(moon); W.carScreen = () => W.toScreen(car);

/* ---------- soft bloom (copies the frame, blurs the bright parts, adds them back) ---------- */
function initPost() {
  const size = rend.getDrawingBufferSize(new T.Vector2()), w = size.x, h = size.y;
  if (post) { [post.frame, post.a, post.b, post.c, post.d].forEach((x) => x.dispose()); }
  const rt = (k) => new T.WebGLRenderTarget(Math.max(2, w / k | 0), Math.max(2, h / k | 0), { depthBuffer: false });
  const frame = new T.FramebufferTexture(w, h); frame.minFilter = frame.magFilter = T.LinearFilter; frame.generateMipmaps = false;
  const vs = "varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}";
  const mk = (fs, u, add) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, transparent: !!add, blending: add ? T.AdditiveBlending : T.NoBlending });
  const P = post || { on: true };
  if (!P.scene) {
    P.scene = new T.Scene(); P.cam = new T.Camera(); P.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); P.quad.frustumCulled = false; P.scene.add(P.quad);
    P.bright = mk("varying vec2 v; uniform sampler2D t; void main(){vec3 c=texture2D(t,v).rgb; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.76,1.,l),1.);}", { t: { value: null } });
    P.blur = mk("varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){vec3 c=texture2D(t,v).rgb*.2042; c+=(texture2D(t,v+d*1.4).rgb+texture2D(t,v-d*1.4).rgb)*.3040; c+=(texture2D(t,v+d*3.3).rgb+texture2D(t,v-d*3.3).rgb)*.0939; gl_FragColor=vec4(c,1.);}", { t: { value: null }, d: { value: new T.Vector2() } });
    P.comp = mk("varying vec2 v; uniform sampler2D a,b; void main(){gl_FragColor=vec4(texture2D(a,v).rgb*.2+texture2D(b,v).rgb*.32,1.);}", { a: { value: null }, b: { value: null } }, true);
  }
  Object.assign(P, { frame, a: rt(4), b: rt(4), c: rt(10), d: rt(10) }); post = P; W.post = P; if (W.phone && P.first !== false) { P.on = false; P.first = false; }
}
const _o = { x: 0, y: 0 };
function runPost() {
  if (!post || !post.on) return;
  rend.copyFramebufferToTexture(W._v0 ||= new T.Vector2(0, 0), post.frame);
  const draw = (m, target) => { post.quad.material = m; rend.setRenderTarget(target); rend.render(post.scene, post.cam); };
  const ac = rend.autoClear; rend.autoClear = false;
  post.bright.uniforms.t.value = post.frame; draw(post.bright, post.a);
  const bl = (src, dst, x, y) => { post.blur.uniforms.t.value = src.texture; post.blur.uniforms.d.value.set(x / src.width, y / src.height); draw(post.blur, dst); };
  bl(post.a, post.b, 1, 0); bl(post.b, post.a, 0, 1);
  bl(post.a, post.c, 1, 0); bl(post.c, post.d, 0, 1); bl(post.d, post.c, 1.6, 0); bl(post.c, post.d, 0, 1.6);
  post.comp.uniforms.a.value = post.a.texture; post.comp.uniforms.b.value = post.d.texture; draw(post.comp, null);
  rend.autoClear = ac;
}

/* ---------- scenery per region ---------- */
function proto(solid, light) { return { g: solid.length ? merge(solid) : null, l: light && light.length ? merge(light) : null }; }
function windows(w, h, d, nx, ny, c, x0 = 0, y0 = 0) { const o = []; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (Math.random() < .62) o.push([box(w / nx * .5, h / ny * .5, .1, x0 - w / 2 + (i + .5) * w / nx, y0 + (j + .5) * h / ny, d / 2 + .04), c]); return o; }
function buildProtos() {
  const pagoda = () => { const s = [], l = []; for (let i = 0; i < 5; i++) { const w = 7 - i * 1.05, y = i * 3.1; s.push([box(w * .68, 2.4, w * .68, 0, y + 1.2, 0), 0x6b1420]); s.push([at(new T.ConeGeometry(w * .82, 1.3, 4), 0, y + 2.9, 0, 0, Math.PI / 4), 0x2a1a1e]); l.push([box(w * .4, 1.1, .1, 0, y + 1.2, w * .34 + .06), 0xffb35a]); l.push([ball(.28, -w * .55, y + 2.1, w * .4), 0xff3a30]); l.push([ball(.28, w * .55, y + 2.1, w * .4), 0xff3a30]); } s.push([cone(.3, 2.6, 6, 0, 16.6, 0), 0xe3b55c]); return proto(s, l); };
  const lantern = () => proto([[cyl(.1, .12, 5.4, 6, 0, 2.7, 0), 0x3a2024], [box(1.8, .1, .1, .7, 5.3, 0), 0x3a2024], [cyl(.16, .16, .16, 8, 1.4, 4.0, 0), 0xe3b55c], [cyl(.18, .18, .16, 8, 1.4, 5.1, 0), 0xe3b55c]], [[ball(.62, 1.4, 4.55, 0, 1, .85, 1, 2), 0xff2a2a], [cyl(.04, .02, .7, 5, 1.4, 3.6, 0), 0xffb040]]);
  const karst = () => { const s = []; for (let i = 0; i < 4; i++) { const r = rnd(5, 9), h = rnd(16, 34); s.push([ball(1, rnd(-12, 12), h * .3, rnd(-6, 6), r, h * .7, r, 2), pick([0x5a2438, 0x6a2c44, 0x4c1e34])]); } return proto(s); };
  const tower = () => { const h = rnd(14, 26), w = rnd(5, 7); return proto([[box(w, h, w, 0, h / 2, 0), 0x5a2c44], [box(.2, 4, .2, 0, h + 2, 0), 0x444444]], windows(w, h, w, 5, 9, pick([0xffc27a, 0xff6a7a, 0xffe2b0]))); };
  const dune = () => proto([[ball(1, 0, -1, 0, rnd(16, 26), rnd(4, 8), 12, 3), pick([0xb98a4e, 0xc89a5a, 0xa87c46])]]);
  const camel = () => { const s = [], c = 0x4a2f1e; for (let k = 0; k < 3; k++) { const o = k * 5; s.push([ball(1, o, 2.5, 0, 1.4, .75, .7, 1), c], [ball(.6, o, 3.3, 0, .8, 1, .7, 1), c], [cyl(.16, .24, 1.9, 5, 0, 0, 0).rotateZ(-.6).translate(o + 1.7, 3.2, 0), c], [box(.8, .35, .35, o + 2.4, 4.05, 0), c]);[-.8, -.5, .6, .9].forEach((x, i) => s.push([cyl(.12, .1, 2.2, 5, o + x, 1.1, i % 2 ? .3 : -.3), c])); s.push([box(.9, .5, 1.5, o, 3.1, 0), pick([0xb00a22, 0x1c4fb8, 0xe3b55c])]); } return proto(s); };
  const palm = () => { const s = []; for (let i = 0; i < 6; i++) s.push([cyl(.26 - i * .02, .32 - i * .02, 1.4, 6, Math.sin(i * .25) * .7, .7 + i * 1.3, 0), 0x6a4a2c]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; s.push([box(3.4, .08, .6).translate(1.7, 0, 0).rotateZ(-.45).rotateY(a).translate(.85, 8.4, 0), i % 2 ? 0x4c6a34 : 0x3c5a2c]); } return proto(s); };
  const ruin = () => { const s = []; for (let i = 0; i < 4; i++) s.push([box(1.4, 8, 1.6, -7 + i * 4.6, 4, 0), 0xc49a62]); s.push([box(16, 1.6, 2, 0, 8.6, 0), 0xb48a54]); for (let i = 0; i < 6; i++) s.push([box(1.4, 1, 1.6, -7 + i * 2.8, 9.8, 0), 0xb48a54]); return proto(s, [[box(.5, .7, .4, -2.4, 4.6, 1), 0xffb040], [box(.5, .7, .4, 2.2, 4.6, 1), 0xffb040]]); };
  const mosque = () => { const s = [], l = [], c = 0x9fb4cf; s.push([box(13, 6, 10, 0, 3, 0), c], [box(8, 2.4, 8, 0, 7, 0), c], [ball(4.6, 0, 8, 0, 1, .95, 1, 3), 0x6f8db5], [cone(.2, 2.2, 6, 0, 13.2, 0), 0xe3b55c], [ball(2.2, -5.2, 6, 2, 1, 1, 1, 2), 0x6f8db5], [ball(2.2, 5.2, 6, 2, 1, 1, 1, 2), 0x6f8db5]);[-8.6, 8.6].forEach((x) => { s.push([cyl(.6, .75, 16, 10, x, 8, 0), c], [cyl(1.05, 1.05, .5, 10, x, 10.5, 0), c], [cyl(1, 1, .5, 10, x, 13.5, 0), c], [cone(.75, 3.6, 10, x, 17.8, 0), 0x5a7aa6]); l.push([cyl(1.08, 1.08, .16, 12, x, 10.15, 0), 0xffe0a0], [cyl(1.03, 1.03, .16, 12, x, 13.15, 0), 0xffe0a0]); }); for (let i = -2; i <= 2; i++) l.push([box(1.1, 2.2, .1, i * 2.4, 2.4, 5.06), 0xffcf7a]); return proto(s, l); };
  const boat = () => proto([[box(7, 1, 2.2, 0, .5, 0), 0xe6eef8], [box(3.4, 1.4, 1.7, -.6, 1.7, 0), 0xc8d8ec], [cyl(.08, .08, 5, 5, 1.6, 3, 0), 0x55606c]], [[box(2.8, .4, .1, -.6, 1.8, .9), 0xffdf9a], [ball(.18, 1.6, 5.5, 0), 0xff4050]]);
  const pylon = () => { const s = [[box(1.3, 30, 1.6, -10, 15, 0), 0x7f9cc6], [box(1.3, 30, 1.6, 10, 15, 0), 0x7f9cc6], [box(20, 1.4, 1.4, 0, 22, 0), 0x7f9cc6], [box(20, 1.4, 1.4, 0, 28.6, 0), 0x7f9cc6]], l = []; for (let k = -1; k <= 1; k += 2) for (let i = 1; i < 7; i++) [-10, 10].forEach((x) => { const len = Math.hypot(27, i * 6); s.push([cyl(.06, .06, len, 4).rotateX(k * Math.atan2(i * 6, 27)).translate(x, 14.5, k * -i * 3), 0x9fc4ff]); });[-10, 10].forEach((x) => l.push([ball(.35, x, 30.4, 0), 0xff3a4a], [box(.16, 26, .1, x, 14, .86), 0x4aa8ff])); return proto(s, l); };
  const bhouse = () => { const h = rnd(4, 8), w = rnd(4, 6); return proto([[box(w, h, 4, 0, h / 2, 0), pick([0x54709a, 0x6b82a6, 0x455f88])], [at(new T.ConeGeometry(w * .75, 1.6, 4), 0, h + .8, 0, 0, Math.PI / 4), 0x6a3a3c]], windows(w, h, 4, 3, 3, 0xffd88a)); };
  const cypress = () => { const s = []; for (let i = 0; i < 3; i++) { const h = rnd(7, 11), z = i * 3 - 3; s.push([cone(1.1, h, 7, rnd(-.4, .4), h / 2 + .5, z), pick([0x2f5238, 0x38603f, 0x27472f])], [cyl(.2, .24, 1, 5, 0, .4, z), 0x5a3c28]); } return proto(s); };
  const villa = () => { const c = pick([0xf0d2b0, 0xe8b8a0, 0xf4e2c8, 0xf2b8c0]); return proto([[box(8, 4.6, 6, 0, 2.3, 0), c], [box(3.4, 7.6, 3.4, 3.2, 3.8, -.6), c], [at(new T.ConeGeometry(6.2, 1.9, 4), 0, 5.5, 0, 0, Math.PI / 4).scale(1, 1, .8), 0xb5533c], [at(new T.ConeGeometry(2.9, 1.6, 4), 3.2, 8.4, -.6, 0, Math.PI / 4), 0xb5533c]], windows(7, 4, 6, 4, 2, 0xfff0c0)); };
  const hill = () => proto([[ball(1, 0, -2, 0, rnd(20, 30), rnd(7, 13), 14, 3), pick([0x7c9a5a, 0x8aa565, 0x6d8c55])]]);
  const coliseum = () => { const s = []; for (let r = 0; r < 3; r++) { for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; if (r === 2 && i > 11 && i < 17) continue; s.push([box(1.1, 4, 1.4).translate(0, r * 4.6 + 2, 11).rotateY(a), 0xe6c8a4]); } s.push([new T.TorusGeometry(11, .5, 4, 24, r === 2 ? 3.7 : 6.283).rotateX(Math.PI / 2).translate(0, r * 4.6 + 4.2, 0), 0xd8b48c]); } return proto(s, [[cyl(9, 9, 10, 20, 0, 5, 0), 0xffc48a]]); };
  const pisa = () => { const s = []; for (let i = 0; i < 7; i++) { s.push([cyl(2.1, 2.1, 1.9, 14, 0, i * 2.4 + 1, 0), 0xf2e8dc], [cyl(2.5, 2.5, .3, 14, 0, i * 2.4 + 2.1, 0), 0xddcfbd]); } s.push([cyl(1.5, 1.5, 2, 12, 0, 17.6, 0), 0xf2e8dc]); s.forEach(([g]) => g.rotateZ(.1)); return proto(s); };
  const lanterns = () => { const s = [[cyl(.1, .13, 6.4, 6, 0, 3.2, 0), 0x4a2a2e], [box(4.4, .1, .1, 2, 6.2, 0), 0x4a2a2e]], l = []; [.9, 2.3, 3.7].forEach((x, i) => { const y = 5.1 - (i % 2) * .35; s.push([cyl(.16, .16, .14, 8, x, y + .5, 0), 0xe3b55c], [cyl(.18, .18, .14, 8, x, y - .5, 0), 0xe3b55c]); l.push([ball(.56, x, y, 0, 1, .85, 1, 2), i % 2 ? 0xff5a6a : 0xff2a2a], [cyl(.04, .02, .6, 5, x, y - .85, 0), 0xffc860]); }); const p = proto(s, l); p.arm = true; return p; };
  const blossom = () => { const s = [[cyl(.22, .38, 3.6, 7, 0, 1.8, 0), 0x5a3a36]]; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = rnd(.6, 1.9); s.push([ball(rnd(1, 1.6), Math.cos(a) * r, rnd(3.8, 5.8), Math.sin(a) * r, 1, .85, 1, 1), pick([0xffb3cc, 0xff9dbd, 0xffc9da, 0xf78aae])]); } return proto(s); };
  const balloon = (a, b) => { const s = [], y = rnd(15, 24); for (let i = 0; i < 12; i++) { const g = new T.SphereGeometry(4.4, 4, 14, i / 12 * 6.283, 6.283 / 12).scale(1, 1.15, 1).translate(0, y, 0); s.push([g, i % 2 ? a : b]); } s.push([cyl(1.5, .7, 2, 10, 0, y - 5.1, 0), b], [box(1.3, 1, 1.3, 0, y - 7.6, 0), 0x7a5230]); [-.55, .55].forEach((x) => s.push([cyl(.04, .04, 1.6, 4, x, y - 6.6, 0), 0x7a5230])); return proto(s, [[ball(.35, 0, y - 6, 0), 0xffc860]]); };
  const fairy = () => { const s = [[cyl(.18, .28, 3, 6, 0, 1.5, 0), 0x3a4c6c]], l = []; for (let i = 0; i < 5; i++) s.push([ball(rnd(1, 1.4), rnd(-1, 1), rnd(3.4, 5), rnd(-1, 1), 1, .9, 1, 1), pick([0x3f6f9c, 0x4b80b0, 0x365f8a])]); for (let i = 0; i < 26; i++) { const a = i * .9, r = 1.9; l.push([new T.OctahedronGeometry(.1).translate(Math.cos(a) * r, 3 + i * .1, Math.sin(a) * r), i % 3 ? 0xfff0c2 : 0xffb0d0]); } return proto(s, l); };
  const roses = (c) => { const s = []; for (let k = 0; k < 4; k++) { const ox = k * 2.6 - 4, oz = rnd(-1.5, 1.5); s.push([ball(1.5, ox, .7, oz, 1, .75, 1, 1), 0x3f7046]); for (let i = 0; i < 12; i++) { const a = rnd(0, 6.28), e = rnd(.1, 1.4); s.push([ball(.26, ox + Math.cos(a) * Math.cos(e) * 1.5, .75 + Math.sin(e) * 1.1, oz + Math.sin(a) * Math.cos(e) * 1.5, 1, 1, 1, 0), pick([c, c, 0xffd0dc])]); } } return proto(s); };
  const n = (f, k) => Array.from({ length: k }, f);
  protos = [
    { near: [lanterns(), blossom(), blossom(), tower(), pagoda(), lanterns(), blossom()], far: [...n(karst, 3), tower(), pagoda()] },
    { near: [...n(palm, 2), camel(), ruin(), palm()], far: [...n(dune, 4), balloon(0xc8102e, 0xf6e6cc), balloon(0xe77aa6, 0xfff0c2), balloon(0xe3b55c, 0x8a1022)] },
    { near: [...n(bhouse, 3), boat(), fairy(), fairy()], far: [mosque(), mosque(), ...n(bhouse, 2), boat()], span: pylon() },
    { near: [...n(cypress, 2), ...n(villa, 2), roses(0xff5c8a), roses(0xd9203a), blossom()], far: [...n(hill, 4), coliseum(), pisa(), balloon(0xff8fb8, 0xfff3e6)] },
  ];
}
function addProto(p, x, z, ry = 0, sc = 1) {
  const g = new T.Group();
  if (p.g) g.add(new T.Mesh(p.g, vmat)); if (p.l) g.add(new T.Mesh(p.l, emat));
  g.children.forEach((c) => (c.frustumCulled = false));
  g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(sc); scene.add(g);
  const it = { o: g, kind: "scene" }; W.items.push(it); return it;
}

/* ---------- gameplay objects ---------- */
W.heart = (x, z, big) => { const m = new T.Mesh(heartGeo, goldMat); m.frustumCulled = false; const g = new T.Group(); const gl = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), gmat(.35, "heart")); gl.frustumCulled = false; g.add(m, gl); g.position.set(x, 1.15, z); if (big) g.scale.setScalar(1.5); scene.add(g); W.items.push({ o: g, kind: "heart", spin: m, ph: Math.random() * 6 }); };
W.gift = (x, z, g) => {
  const t = cv(160, 160, (c) => { c.font = "104px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(g[0], 80, 88); });
  const o = new T.Group(), ring = new T.Mesh(new T.TorusGeometry(1.15, .1, 10, 36), goldMat), p = new T.Mesh(new T.PlaneGeometry(1.7, 1.7), B(new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, fog: false })));
  ring.frustumCulled = p.frustumCulled = false; o.add(ring, p); o.position.set(x, 1.6, z); scene.add(o); W.items.push({ o, kind: "gift", data: g, spin: ring, ph: 0, dispose: [t] });
};
W.traffic = (lane, z) => {
  const c = pick([0x3a4252, 0x6a5040, 0xd8d0c4, 0x2c3a34]);
  const s = [[box(2.1, 1.1, 4.4, 0, .85, 0), c], [box(1.8, .8, 2.4, 0, 1.75, .1), 0x14181e]], l = [[box(.5, .22, .08, -.72, 1, 2.24), 0xff2030], [box(.5, .22, .08, .72, 1, 2.24), 0xff2030]];
  if (Math.random() < .4) { s[1] = [box(2.2, 2.3, 4.4, 0, 2.3, .1), pick([0xb88a5a, 0x8a96a8, 0xa84050])]; }
  [-.95, .95].forEach((x) => [-1.3, 1.4].forEach((z2) => s.push([at(new T.CylinderGeometry(.36, .36, .3, 10), x, .36, z2, 0, 0, Math.PI / 2), 0x0c0c0e])));
  const it = addProto(proto(s, l), lane, z); it.kind = "traffic"; it.v = 17; it.own = true; return it;
};
const loader = () => (W._l ||= new T.TextureLoader());
const texCache = {};
W.preload = (id) => texCache[id] ||= new Promise((res) => loader().load(`img/${id}.jpg`, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, () => res(null)));
W.photo = (id, cap, z, neon) => {
  const o = new T.Group(), w = 8.4, h = 11.2, by = 4.9, fr = B(new T.MeshBasicMaterial({ color: neon, toneMapped: false, fog: false }));
  const f = new T.Mesh(merge([[box(w + .5, .22, .3, 0, by - .12, 0), 0xffffff], [box(w + .5, .22, .3, 0, by + h + .12, 0), 0xffffff], [box(.22, h, .3, -w / 2 - .12, by + h / 2, 0), 0xffffff], [box(.22, h, .3, w / 2 + .12, by + h / 2, 0), 0xffffff]]), fr);
  const posts = new T.Mesh(merge([[box(.5, 17, .6, -8.6, 8.5, -.3), 0xd9b27a], [box(.5, 17, .6, 8.6, 8.5, -.3), 0xd9b27a], [box(17.4, .5, .6, 0, 16.9, -.3), 0xd9b27a], [box(17.4, .4, .5, 0, 2.6, -.3), 0xd9b27a]]), vmat);
  const pm = B(new T.MeshBasicMaterial({ color: 0x201418, toneMapped: false, fog: false })), p = new T.Mesh(new T.PlaneGeometry(w, h).translate(0, by + h / 2, .05), pm);
  W.preload(id).then((t) => { if (t) { pm.map = t; pm.color.set(0xffffff); pm.needsUpdate = true; } });
  const ct = cv(1024, 200, (c) => { c.fillStyle = "#f8ece0"; c.fillRect(0, 0, 1024, 200); c.fillStyle = "#8f0f27"; c.textAlign = "center"; c.textBaseline = "middle";
    // klam twil: ytqsem 3la joj sotour, w ysghar ghir 9ed ma khass
    const wrap = (sz) => { c.font = `600 ${sz}px Jost,sans-serif`; const words = cap.split(/\s+/), L = [""]; words.forEach((wd) => { const t = L[L.length - 1] ? L[L.length - 1] + " " + wd : wd; if (c.measureText(t).width <= 960 || !L[L.length - 1]) L[L.length - 1] = t; else L.push(wd); }); return L; };
    let sz = 104, L = wrap(sz); while ((L.length > (sz > 84 ? 1 : 2) || L.some((l) => c.measureText(l).width > 960)) && sz > 34) { sz -= 4; L = wrap(sz); }
    L.slice(0, 2).forEach((l, n, a) => c.fillText(l, 512, 100 + (n - (a.length - 1) / 2) * sz * 1.02)); });
  const cp = new T.Mesh(new T.PlaneGeometry(w + 2.4, 1.875).translate(0, by - 1.2, .12), B(new T.MeshBasicMaterial({ map: ct, toneMapped: false, fog: false })));
  const gl = new T.Mesh(new T.PlaneGeometry(22, 22).translate(0, by + h / 2, -.8), B(new T.MeshBasicMaterial({ map: glow, color: neon, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })));
  o.add(gl, posts, f, p, cp); o.children.forEach((c) => (c.frustumCulled = false)); o.position.z = z; scene.add(o);
  const it = { o, kind: "photo", id, own: true, dispose: [ct] }; W.items.push(it); return it;
};
W.sign = (text, km, side, z) => {
  const t = cv(1280, 420, (c) => {
    c.fillStyle = "#8f0f27"; c.fillRect(0, 0, 1280, 420); c.strokeStyle = "#f3d9a4"; c.lineWidth = 10; c.strokeRect(22, 22, 1236, 376); c.lineWidth = 3; c.strokeRect(40, 40, 1200, 340);
    c.fillStyle = "#fff4e2"; c.textAlign = "center"; c.textBaseline = "middle"; let q = 190; do { c.font = `600 ${q}px Jost,sans-serif`; q -= 6; } while (c.measureText(text).width > 1060);
    c.fillText(text, 640, 172); c.fillStyle = "#f3d9a4"; c.font = "500 84px Jost,sans-serif"; c.fillText("♥  " + km + "  ♥", 640, 318);
  });
  const o = new T.Group(), p = new T.Mesh(new T.PlaneGeometry(13.4, 4.4).translate(0, 8.3, .4), B(new T.MeshBasicMaterial({ map: t, toneMapped: false, fog: false })));
  const leg = new T.Mesh(merge([[box(.5, 11, .5, -8.8, 5.5, 0), 0xd9b27a], [box(.5, 11, .5, 8.8, 5.5, 0), 0xd9b27a], [box(18, .35, .5, 0, 10.8, 0), 0xd9b27a], [box(18, .35, .5, 0, 5.8, 0), 0xd9b27a]]), vmat);
  o.add(p, leg); o.children.forEach((c) => (c.frustumCulled = false)); o.position.z = z; scene.add(o); const it = { o, kind: "sign", text, own: true, dispose: [t] }; W.items.push(it); return it;
};
W.milestone = (text, side, z) => {
  const t = cv(512, 200, (c) => { c.fillStyle = "#fbf1e4"; c.fillRect(0, 0, 512, 200); c.strokeStyle = "#c98f5a"; c.lineWidth = 6; c.strokeRect(10, 10, 492, 180); c.fillStyle = "#8f0f27"; c.textAlign = "center"; c.textBaseline = "middle"; let q = 84; do { c.font = `600 ${q}px Jost,sans-serif`; q -= 4; } while (c.measureText(text).width > 450); c.fillText(text, 256, 104); });
  const o = new T.Group(), p = new T.Mesh(new T.PlaneGeometry(3.4, 1.33).translate(0, 2.75, .14), B(new T.MeshBasicMaterial({ map: t, toneMapped: false })));
  o.add(p, new T.Mesh(merge([[box(3.7, 1.6, .22, 0, 2.75, 0), 0xc98f5a], [box(.22, 2.2, .22, 0, 1.0, 0), 0xb48a64], [ball(.2, 0, 3.75, 0), 0xffd27a]]), vmat));
  o.children.forEach((c) => (c.frustumCulled = false)); o.position.set(side * 9.2, 0, z); o.rotation.y = -side * .35; scene.add(o); W.items.push({ o, kind: "scene", own: true, dispose: [t] });
};
// a small place for each memory, next to where the car parks
W.place = (i, z, photo) => {
  const sP = [], lP = [], o = new T.Group(); let extra = null;
  if (i === 0) { // rose arch + bench
    for (let k = 0; k <= 26; k++) { const a = Math.PI * k / 26, x = Math.cos(a) * 3.2, y = Math.sin(a) * 4 + .2; sP.push([ball(.34, x, y, 0, 1, 1, 1, 1), 0x3f7046]); if (k % 2 === 0) sP.push([ball(.24, x + rnd(-.15, .15), y + rnd(-.1, .2), .25, 1, 1, 1, 1), pick([0xd9203a, 0xff7a9c, 0xffc9d6])]); }
    sP.push([box(2.6, .12, .8, 0, .9, 1.2), 0xf3e6d6], [box(2.6, .7, .1, 0, 1.3, .85), 0xf3e6d6], [box(.12, .9, .7, -1.2, .45, 1.2), 0x8a6a50], [box(.12, .9, .7, 1.2, .45, 1.2), 0x8a6a50]);
    [-4.2, 4.2].forEach((x) => { sP.push([cyl(.08, .1, 3.4, 6, x, 1.7, .4), 0x2e2a2c]); lP.push([ball(.3, x, 3.5, .4), 0xffe2a8]); });
  } else if (i === 1) { // little cafe terrace
    sP.push([cyl(.06, .06, 2.6, 6, 0, 1.3, 0), 0x6a4a3a], [new T.ConeGeometry(2.4, 1, 12, 1, true).translate(0, 2.9, 0), 0xf3dcc0], [cyl(.8, .8, .08, 20, 0, 1.05, 0), 0xfbf1e4], [cyl(.06, .1, 1, 6, 0, .5, 0), 0x2e2a2c]);
    for (let k = 0; k < 12; k++) if (k % 2) sP.push([new T.ConeGeometry(2.42, 1.01, 12, 1, true, k * Math.PI / 6, Math.PI / 6).translate(0, 2.9, 0), 0xc8102e]);
    [-1.5, 1.5].forEach((x) => sP.push([box(.7, .08, .7, x, .7, 0), 0xc8102e], [box(.7, .8, .08, x + Math.sign(x) * .32, 1.1, 0, Math.PI / 2), 0xc8102e], [box(.08, .7, .08, x, .35, 0), 0x2e2a2c]));
    sP.push([cyl(.12, .1, .2, 10, -.25, 1.2, .1), 0xffffff], [cyl(.12, .1, .2, 10, .25, 1.2, -.1), 0xffffff]);
    for (let k = 0; k < 18; k++) { const u = k / 17, x = -4 + u * 8; lP.push([ball(.13, x, 4.2 - Math.sin(u * Math.PI) * .8, -1.2), k % 3 ? 0xffe2a8 : 0xff9db8]); }
    [-4, 4].forEach((x) => sP.push([cyl(.07, .07, 4.4, 6, x, 2.2, -1.2), 0x2e2a2c]));
  } else if (i === 2) { // big framed photo on an easel
    sP.push([box(5.4, 4.2, .25, 0, 3.6, 0), 0xd9b27a], [box(.2, 5.2, .2, -1.6, 2.4, -.6, 0, .12), 0x8a6a50], [box(.2, 5.2, .2, 1.6, 2.4, -.6, 0, -.12), 0x8a6a50], [box(.2, 4.4, .2, 0, 2.1, -1.4, 0, 0, -.3), 0x8a6a50]);
    for (let k = 0; k < 22; k++) { const u = k / 21; lP.push([ball(.1, -2.9 + u * 5.8, 5.9, .2), 0xffe2a8], [ball(.1, -2.9 + u * 5.8, 1.3, .2), 0xffe2a8]); }
    if (photo) { const pm = B(new T.MeshBasicMaterial({ color: 0x201418, toneMapped: false })); extra = new T.Mesh(new T.PlaneGeometry(4.8, 3.6).translate(0, 3.6, .14), pm); W.preload(photo).then((t) => { if (t) { pm.map = t; pm.color.set(0xffffff); pm.needsUpdate = true; } }); }
  } else { // heart of lights
    for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2, hx = 16 * Math.sin(a) ** 3, hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); lP.push([ball(.13, hx * .17, 3.6 + hy * .17, 0), k % 2 ? 0xff6a8a : 0xffd6e0]); }
    sP.push([cyl(1.4, 1.6, .5, 24, 0, .25, 0), 0xf3e6d6], [cyl(.08, .08, 1.6, 6, 0, 1.2, 0), 0x2e2a2c]);
    for (let k = 0; k < 40; k++) { const a = rnd(0, 6.28), r = rnd(1.8, 3.6); sP.push([ball(.2, Math.cos(a) * r, .12, Math.sin(a) * r, 1, .6, 1, 0), pick([0xd9203a, 0xff7a9c, 0xffc9d6, 0xf3dcc0])]); }
  }
  const pr = proto(sP, lP); if (pr.g) o.add(new T.Mesh(pr.g, vmat)); if (pr.l) o.add(new T.Mesh(pr.l, emat)); if (extra) o.add(extra);
  const gl = new T.Mesh(new T.PlaneGeometry(12, 12).translate(0, 3, -.8), B(new T.MeshBasicMaterial({ map: glow, color: 0xffb0c8, transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })));
  o.add(gl); o.children.forEach((c) => (c.frustumCulled = false));
  o.position.set(-9.5, 0, z); o.rotation.y = .9; scene.add(o); W.items.push({ o, kind: "scene", own: true });
};
W.gate = (text, z, neon) => {
  const t = cv(1024, 220, (c) => { c.fillStyle = "#f6e4d6"; c.fillRect(0, 0, 1024, 220); c.strokeStyle = "#c98f5a"; c.lineWidth = 8; c.strokeRect(14, 14, 996, 192); c.fillStyle = "#8f0f27"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "600 130px Jost,sans-serif"; c.fillText(text, 512, 116); });
  const o = new T.Group(), nm = B(new T.MeshBasicMaterial({ color: neon, toneMapped: false, fog: false }));
  o.add(new T.Mesh(merge([[box(.8, 9, .8, -8.6, 4.5, 0), 0xe8cdb4], [box(.8, 9, .8, 8.6, 4.5, 0), 0xe8cdb4], [box(18, 3.6, .8, 0, 8.4, 0), 0xe8cdb4]]), vmat), new T.Mesh(merge([[box(18.2, .16, .9, 0, 6.6, 0), 0xffffff], [box(18.2, .16, .9, 0, 10.2, 0), 0xffffff]]), nm), new T.Mesh(new T.PlaneGeometry(14, 3).translate(0, 8.4, .45), B(new T.MeshBasicMaterial({ map: t, toneMapped: false, fog: false }))));
  o.children.forEach((c) => (c.frustumCulled = false)); o.position.z = z; scene.add(o); const it = { o, kind: "gate", own: true, dispose: [t] }; W.items.push(it); return it;
};
W.remove = (it) => {
  scene.remove(it.o);
  if (it.own) it.o.traverse((c) => { if (c.geometry) c.geometry.dispose(); if (c.material && c.material !== vmat && c.material !== emat) c.material.dispose(); });
  (it.dispose || []).forEach((t) => t.dispose());
  it.gone = true;
};
W.clear = () => { W.items.forEach(W.remove); W.items.length = 0; };

/* ---------- scenery spawning ---------- */
let sAcc = 0, spanAcc = 0;
function spawnScenery(z) {
  const p = protos[W.region], R = W.region;
  for (const side of [-1, 1]) {
    if (Math.random() < .8) { const pr = pick(p.near); addProto(pr, side * (pr.arm ? 10.4 : rnd(13, 19)), z + rnd(-5, 5), pr.arm ? (side > 0 ? Math.PI : 0) : side * -.25, pr.arm ? 1 : rnd(.85, 1.15)); }
    if (Math.random() < (W.phone ? .32 : .5)) addProto(pick(p.far), side * rnd(38, 78), z + rnd(-8, 8), rnd(-.4, .4), rnd(1, 1.5));
  }
}
W.fill = () => { for (let z = -10; z > -D; z -= 15) spawnScenery(z); };

/* ---------- car: smooth lofted body ---------- */
const hermite = (a, b, c, d, t) => { const m0 = (c - a) / 2, m1 = (d - b) / 2, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c + (t3 - t2) * m1; };
function spline(keys, n) { // keys: rows of numbers, interpolated smoothly
  const out = []; for (let i = 0; i < n; i++) { const u = i / (n - 1) * (keys.length - 1), k = Math.min(keys.length - 2, Math.floor(u)), t = u - k, K = (x) => keys[Math.max(0, Math.min(keys.length - 1, x))]; out.push(keys[0].map((_, c) => hermite(K(k - 1)[c], K(k)[c], K(k + 1)[c], K(k + 2)[c], t))); } return out;
}
const halfCurve = (pts, n) => spline(pts, n); // [z,y]
function grid(rows, cond) { // rows: array of rings (array of [x,y,z]); quads kept where cond(i,j)
  const nr = rows.length, nc = rows[0].length, pos = [], idx = []; rows.forEach((r) => r.forEach((p) => pos.push(...p)));
  for (let i = 0; i < nr - 1; i++) for (let k = 0; k < nc - 1; k++) { if (cond && !cond(i, k, nr, nc)) continue; const a = i * nc + k, b = a + 1, c = a + nc, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function cap(ring) { const n = ring.length, c = [0, 0, 0]; ring.forEach((p) => { c[0] += p[0] / n; c[1] += p[1] / n; c[2] += p[2] / n; }); const pos = [...c], idx = []; ring.forEach((p) => pos.push(...p)); for (let k = 1; k < n; k++) idx.push(0, k, k + 1); idx.push(0, n, 1); const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const lerp = (a, b, t) => a + (b - a) * t;
W.buildCar = (model, color) => {
  if (car) { scene.remove(car); car.traverse((c) => c.geometry && c.geometry.dispose()); }
  car = new T.Group(); wheels = []; tail = [];
  const inner = new T.Group(); inner.rotation.y = Math.PI / 2; car.add(inner);
  const DS = T.DoubleSide;
  paint = new T.MeshPhysicalMaterial({ color, metalness: .5, roughness: .28, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.55, side: DS });
  const glass = new T.MeshPhysicalMaterial({ color: 0x0a0a10, metalness: .85, roughness: .06, envMapIntensity: 1.5, side: DS });
  const carbon = new T.MeshStandardMaterial({ color: 0x101014, metalness: .5, roughness: .4, side: DS }), gold = new T.MeshStandardMaterial({ color: 0xeec27a, metalness: 1, roughness: .2, envMapIntensity: 1.7 }), rub = new T.MeshStandardMaterial({ color: 0x0b0b0d, roughness: .8, side: DS });
  const add = (g, m) => { const o = new T.Mesh(g, m); inner.add(o); return o; };
  const coupe = model === "m4";

  // body: x, yBottom, zBelly, yBelly, zShoulder, yShoulder, yTop
  const st = spline([
    [-2.36, .46, .72, .62, .66, .93, .97], [-2.31, .38, .83, .61, .75, 1.0, 1.045], [-2.05, .29, .915, .59, .82, 1.02, 1.07], [-1.42, .25, .972, .57, .85, 1.0, 1.06], [-.7, .23, .918, .55, .845, .965, 1.01],
    [.1, .23, .905, .54, .84, .945, .985], [.85, .23, .925, .54, .825, .92, .975], [1.42, .24, .965, .55, .8, .875, .945], [1.85, .25, .93, .52, .73, .79, .88], [2.15, .27, .84, .5, .62, .68, .78], [2.29, .33, .7, .48, .52, .58, .67], [2.33, .4, .6, .47, .44, .53, .58],
  ], 84);
  const M = 26, rings = st.map(([x, yb, zb, yB, zs, ys, yt]) => {
    const h = halfCurve([[zb * .84, yb], [zb * .965, yb + .075], [zb, yB], [lerp(zb, zs, .42) + .012, lerp(yB, ys, .58)], [zs + .012, ys - .012], [zs * .84, lerp(ys, yt, .55)], [zs * .45, yt - .008], [0, yt]], M);
    return [...h.map(([z, y]) => [x, y, z]), ...h.slice(0, -1).reverse().map(([z, y]) => [x, y, -z])];
  });
  add(grid(rings), paint); add(cap(rings[0]), paint); add(cap(rings[rings.length - 1]), paint);

  // glasshouse: x, zBase, yBase, zTop, yTop
  const gs = spline(coupe
    ? [[1.2, .74, .925, .7, .95], [.78, .775, .945, .655, 1.165], [.28, .785, .955, .615, 1.35], [-.28, .79, .965, .6, 1.415], [-.82, .785, .975, .59, 1.375], [-1.32, .765, .995, .57, 1.235], [-1.78, .72, 1.03, .58, 1.06]]
    : [[1.2, .74, .925, .7, .95], [.8, .775, .945, .655, 1.175], [.32, .785, .955, .62, 1.375], [-.28, .79, .965, .61, 1.44], [-.95, .785, .98, .6, 1.42], [-1.42, .765, 1.0, .585, 1.275], [-1.76, .73, 1.03, .59, 1.065]], 60);
  const Q = 20, grs = gs.map(([x, zb, yb, zt, yt]) => {
    const h = halfCurve([[zb, yb], [lerp(zb, zt, .5) + .012, lerp(yb, yt, .55)], [zt + .02, yt - .045], [zt * .84, yt - .006], [zt * .42, yt + .006], [0, yt + .012]], Q);
    return [...h.map(([z, y]) => [x, y, z]), ...h.slice(0, -1).reverse().map(([z, y]) => [x, y, -z])];
  });
  const xs = gs.map((r) => r[0]), inRoof = (r) => xs[r] < .3 && xs[r] > (coupe ? -.88 : -1.02), top = (k, nc) => k >= 9 && k < nc - 10;
  const pillar = (r, k, nc) => !inRoof(r) && (k === 8 || k === 7 || k === nc - 9 || k === nc - 10);
  add(grid(grs, (r, k, nr, nc) => !(inRoof(r) && top(k, nc)) && !pillar(r, k, nc)), glass);
  add(grid(grs, (r, k, nr, nc) => pillar(r, k, nc)), paint);
  add(grid(grs, (r, k, nr, nc) => inRoof(r) && top(k, nc)), color === 0x0c0c10 ? paint : carbon);
  // window line + B pillar + door line + handles
  const path = (pts, r, m) => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 40, r, 6), m);
  [-1, 1].forEach((k) => {
    path(gs.filter((_, n) => n > 3 && n < 56).map(([x, zb, yb]) => [x, yb + .008, k * (zb + .006)]), .011, gold);
    add(box(.05, .36, .02, coupe ? -.62 : -.28, 1.14, k * .715, 0, 0, k * -.42), rub);
    path([[.72, .86, k * .862], [.66, .6, k * .922], [.68, .34, k * .905]], .006, rub); path([[coupe ? -.72 : -.34, .9, k * .862], [coupe ? -.8 : -.4, .62, k * .925], [coupe ? -.76 : -.38, .34, k * .905]], .006, rub);
    add(box(.2, .025, .02, coupe ? -.52 : -.12, .83, k * .888), gold);
    // mirrors
    add(ball(.1, .74, 1.02, k * .95, 1.1, .75, 1.25, 3), paint); add(box(.07, .03, .16, .76, .975, k * .86), rub);
    // side skirt + arches
    add(box(2.1, .07, .1, 0, .225, k * .86), carbon);
    [-1.42, 1.42].forEach((x) => { add(at(new T.CylinderGeometry(.452, .452, .2, 40), x, .38, k * .874, Math.PI / 2), rub); add(new T.TorusGeometry(.462, .026, 10, 40, Math.PI).translate(x, .38, k * .972), paint); });
    // hood lines
    path([[1.15, .985, k * .42], [1.7, .925, k * .38], [2.1, .815, k * .3]], .008, paint);
  });
  add(box(.2, .03, 1.28, -2.24, 1.085, 0, 0, .08), carbon);            // spoiler
  add(box(.16, .17, 1.3, -2.33, .4, 0), carbon);                       // diffuser
  [-.36, -.12, .12, .36].forEach((z) => add(box(.2, .13, .02, -2.36, .37, z), rub));
  add(box(.24, .035, 1.42, 2.2, .27, 0), carbon);                      // splitter
  [-.6, -.45, .45, .6].forEach((z) => { add(at(new T.CylinderGeometry(.062, .062, .2, 20), -2.4, .37, z, 0, 0, Math.PI / 2), gold); add(at(new T.CylinderGeometry(.047, .047, .205, 20), -2.403, .37, z, 0, 0, Math.PI / 2), rub); });
  // grille + intakes + lights
  [-.15, .15].forEach((z) => { add(ball(1, 2.3, .53, z * .72, .06, .105, .088, 3), gold); add(ball(1, 2.316, .53, z * .72, .06, .09, .072, 3), rub); });
  add(box(.1, .1, .62, 2.27, .36, 0), rub); [-1, 1].forEach((k) => add(box(.14, .12, .22, 2.17, .39, k * .62, k * -.4), rub));
  const hl = new T.MeshBasicMaterial({ color: 0xfff8ea, toneMapped: false });
  [-1, 1].forEach((k) => {
    add(box(.14, .085, .34, 2.14, .645, k * .575, k * -.5), rub); add(box(.15, .022, .13, 2.175, .655, k * .52, k * -.5), hl); add(box(.15, .022, .13, 2.105, .655, k * .65, k * -.5), hl);
    const g = add(new T.PlaneGeometry(.6, .6).rotateY(Math.PI / 2).translate(2.36, .65, k * .58), new T.MeshBasicMaterial({ map: glow, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); g.renderOrder = 2;
  });
  const tl = new T.MeshBasicMaterial({ color: 0xff1a2c, toneMapped: false });
  [-1, 1].forEach((k) => {
    add(box(.1, .15, .46, -2.315, .865, k * .5), rub); add(box(.1, .04, .44, -2.335, .9, k * .5), tl); add(box(.1, .11, .04, -2.335, .86, k * .7), tl); add(box(.12, .05, .16, -2.22, .89, k * .77, k * -.6), tl);
    tail.push(add(new T.PlaneGeometry(1.4, .9).rotateY(-Math.PI / 2).translate(-2.44, .88, k * .55), new T.MeshBasicMaterial({ map: glow, color: 0xff2030, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })));
  });
  // plate + badge
  if (!plateTex) { const c = document.createElement("canvas"); c.width = 512; c.height = 128; plateCtx = c.getContext("2d"); plateTex = new T.CanvasTexture(c); plateTex.colorSpace = T.SRGBColorSpace; plateTex.anisotropy = 4; }
  const pq = new T.MeshBasicMaterial({ map: plateTex, toneMapped: false });
  add(box(.03, .24, .84, -2.36, .64, 0), rub); add(new T.PlaneGeometry(.78, .195).rotateY(-Math.PI / 2).translate(-2.378, .64, 0), pq); add(new T.PlaneGeometry(.5, .125).rotateY(Math.PI / 2).translate(2.345, .36, 0), pq);
  const bt = cv(256, 96, (c) => { [["#5aa9ff", 10], ["#23338f", 34], ["#e0152f", 58]].forEach(([f, x]) => { c.fillStyle = f; c.beginPath(); c.moveTo(x + 14, 14); c.lineTo(x + 34, 14); c.lineTo(x + 20, 82); c.lineTo(x, 82); c.fill(); }); c.fillStyle = "#f4f4f4"; c.font = "italic 800 92px Arial"; c.textBaseline = "middle"; c.fillText(model.toUpperCase(), 104, 52); });
  add(new T.PlaneGeometry(.3, .11).rotateY(-Math.PI / 2).translate(-2.4, .775, .52), new T.MeshBasicMaterial({ map: bt, transparent: true, toneMapped: false }));
  // wheels
  [[-1.42, 1], [-1.42, -1], [1.42, 1], [1.42, -1]].forEach(([x, k]) => {
    const g = new T.Group(); g.position.set(x, .38, k * .865);
    const pt = (geo, m) => g.add(new T.Mesh(geo, m));
    pt(at(new T.CylinderGeometry(.375, .375, .23, 40), 0, 0, 0, Math.PI / 2), rub); pt(new T.TorusGeometry(.345, .035, 10, 40).translate(0, 0, k * .11), rub); pt(at(new T.CylinderGeometry(.295, .295, .235, 32), 0, 0, 0, Math.PI / 2), carbon);
    pt(new T.TorusGeometry(.292, .02, 10, 40).translate(0, 0, k * .12), gold);
    for (let n = 0; n < 10; n++) pt(box(.03, .26, .03).translate(n % 2 ? .03 : -.03, .15, k * .125).rotateZ(Math.floor(n / 2) * Math.PI * 2 / 5 + (n % 2 ? .06 : -.06)), gold);
    pt(at(new T.CylinderGeometry(.05, .05, .03, 16), 0, 0, k * .135, Math.PI / 2), gold); pt(new T.TorusGeometry(.04, .01, 8, 20).translate(0, 0, k * .152), rub);
    inner.add(g); wheels.push(g);
  });
  // shadow, underglow, beams
  const sh = new T.Mesh(new T.PlaneGeometry(3.4, 6).rotateX(-Math.PI / 2).translate(0, .04, 0), new T.MeshBasicMaterial({ map: glow, color: 0x000000, transparent: true, opacity: .85, depthWrite: false }));
  under = new T.Mesh(new T.PlaneGeometry(4.6, 7.4).rotateX(-Math.PI / 2).translate(0, .06, 0), new T.MeshBasicMaterial({ map: glow, transparent: true, opacity: .6, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
  const beamT = W._beam ||= cv(128, 256, (c) => { for (const bx of [40, 88]) { c.setTransform(1, 0, 0, 3, 0, 0); const g = c.createRadialGradient(bx, 46, 1, bx, 42, 40); g.addColorStop(0, "rgba(255,240,210,.8)"); g.addColorStop(.4, "rgba(255,240,210,.3)"); g.addColorStop(1, "rgba(255,240,210,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 256); } });
  beams = new T.Mesh(new T.PlaneGeometry(7, 22).rotateX(-Math.PI / 2).translate(0, .07, -13), new T.MeshBasicMaterial({ map: beamT, transparent: true, opacity: .42, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
  car.add(sh, under, beams); scene.add(car);
  if (bow) bow = null; bowFly = 0;
  if (W.withBow) {
    const c = color === 0xb00a22 ? 0xe8b866 : 0xc8102e, m = new T.MeshPhysicalMaterial({ color: c, roughness: .38, metalness: .05, clearcoat: .5, sheen: 1, sheenColor: new T.Color(0xffb0c0), envMapIntensity: 1 });
    bow = new T.Group(); const put = (g) => bow.add(new T.Mesh(g, m));
    [-1, 1].forEach((s) => {
      put(new T.TorusGeometry(.3, .13, 14, 30).scale(1.35, .8, 1.7).rotateZ(s * .3).translate(s * .44, .24, 0));
      put(new T.BoxGeometry(.26, .035, .8).rotateX(.2).rotateY(s * .6).translate(s * .3, .02, .4)); put(new T.BoxGeometry(.26, .035, .8).rotateX(-.2).rotateY(-s * .6).translate(s * .3, .02, -.4));
    });
    put(new T.SphereGeometry(.2, 18, 14).scale(.9, .9, 1.4).translate(0, .18, 0));
    put(new T.BoxGeometry(.34, .03, 1.3).translate(0, -.03, 0));
    bow.position.set(0, coupe ? 1.45 : 1.475, .25); bow.scale.setScalar(.92); car.add(bow);
  } W.car = car; W.plate("SAMIA");
};
W.untie = () => { if (bow) bowFly = .01; W.withBow = false; };
W.withBow = true;
W.paint = (c) => { paint.color.set(c); };
W.plate = (t) => { const c = plateCtx; c.fillStyle = "#f4f1ea"; c.fillRect(0, 0, 512, 128); c.fillStyle = "#1646a0"; c.fillRect(0, 0, 52, 128); c.fillRect(460, 0, 52, 128); c.fillStyle = "#111"; c.textAlign = "center"; c.textBaseline = "middle"; let s = 104; do { c.font = `800 ${s}px Jost,sans-serif`; s -= 4; } while (c.measureText(t).width > 380); c.fillText(t, 256, 70); plateTex.needsUpdate = true; };
W.brake = (on) => tail.forEach((g) => (g.material.opacity = on ? 1 : .55));

/* ---------- showroom ---------- */
let studio;
function buildStudio() {
  studio = new T.Group();
  const disc = new T.Mesh(new T.CylinderGeometry(4.3, 4.5, .16, 72).translate(0, -.04, 0), new T.MeshPhysicalMaterial({ color: 0xb9787e, roughness: .3, metalness: .15, clearcoat: .7, clearcoatRoughness: .2, envMapIntensity: .45 }));
  const floor = new T.Mesh(new T.CircleGeometry(60, 64).rotateX(-Math.PI / 2).translate(0, -.1, 0), new T.MeshStandardMaterial({ color: 0x7a2238, roughness: .5, metalness: .1, envMapIntensity: .4 }));
  const ring = new T.Mesh(new T.TorusGeometry(4.42, .05, 10, 120).rotateX(Math.PI / 2).translate(0, .03, 0), new T.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false }));
  studio.add(floor, disc, ring);
  const wall = new T.Mesh(new T.CylinderGeometry(24, 24, 22, 64, 1, true).translate(0, 8, 0), new T.ShaderMaterial({ side: T.BackSide, fog: false, vertexShader: "varying vec3 p; void main(){p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 p; void main(){float h=clamp((p.y+.1)/13.,0.,1.); vec3 c=mix(vec3(.80,.46,.50),vec3(.42,.10,.19),smoothstep(0.,.62,h)); c=mix(c,vec3(.14,.03,.07),smoothstep(.45,1.,h)); float a=atan(p.z,p.x); c*=.95+.05*smoothstep(.0,.12,abs(fract(a*5.)-.5)); gl_FragColor=vec4(c,1.);}" }));
  studio.add(wall);
  // heart balloons + arch of roses
  const bm = (c) => new T.MeshPhysicalMaterial({ color: c, roughness: .18, metalness: .25, clearcoat: 1, envMapIntensity: 1.2 }), cols = [bm(0xc8102e), bm(0xf2a0b8), bm(0xf3dcc0), bm(0xe8c06a)];
  studio.userData.b = [];
  for (let n = 0; n < 18; n++) { const a = n / 18 * 6.283 + rnd(-.1, .1), r = rnd(14, 18), y = rnd(1.8, 9), m = new T.Mesh(heartGeo, cols[n % 4]); m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); m.scale.setScalar(rnd(1.1, 1.8)); m.lookAt(0, y, 0); m.rotateY(Math.PI); const str = new T.Mesh(new T.CylinderGeometry(.008, .008, 2.2, 4).translate(0, -1.5, 0), cols[2]); m.add(str); m.userData = { y, ph: rnd(0, 6) }; studio.add(m); studio.userData.b.push(m); }
  const pet = [0xd9203a, 0xff7a9c, 0xffc9d6, 0xf3dcc0].map((c) => new T.Color(c)), parts = [];
  for (let n = 0; n < 190; n++) { const a = rnd(0, 6.283), r = 4.75 + rnd(-.15, .35); parts.push([ball(rnd(.1, .2), Math.cos(a) * r, rnd(.0, .16), Math.sin(a) * r, 1, .8, 1, 2), pick(pet)]); }
  studio.add(new T.Mesh(merge(parts), new T.MeshLambertMaterial({ vertexColors: true })));
  const key = new T.PointLight(0xfff0e0, 16, 30, 1.6); key.position.set(3, 7, 4); const rim = new T.PointLight(0xff9ab0, 18, 30, 1.6); rim.position.set(-5, 4, -5); studio.add(key, rim);
  const ids = ["p01", "p13", "p05", "p08", "p12", "p03", "p09", "p14", "p06", "p11"], fm = new T.MeshStandardMaterial({ color: 0xe3b866, metalness: .9, roughness: .3, envMapIntensity: 1.2 });
  ids.forEach((id, n) => {
    const a = n / ids.length * Math.PI * 2 + .3, r = 21.5, y = 4.2 + (n % 2) * 1.6, fr = new T.Group();
    fr.add(new T.Mesh(new T.BoxGeometry(2.9, 3.7, .18), fm));
    const pm = new T.MeshBasicMaterial({ color: 0x3a2028, toneMapped: false }), pic = new T.Mesh(new T.PlaneGeometry(2.4, 3.2).translate(0, 0, .1), pm); fr.add(pic);
    W.preload(id).then((t) => { if (t) { pm.map = t; pm.color.set(0xffffff); pm.needsUpdate = true; } });
    const spot = new T.Mesh(new T.PlaneGeometry(5, 5).translate(0, .6, -.05), new T.MeshBasicMaterial({ map: glow, color: 0xffc8a8, transparent: true, opacity: .35, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); fr.add(spot);
    fr.position.set(Math.cos(a) * r, y, Math.sin(a) * r); fr.lookAt(0, y, 0); studio.add(fr);
  });
  scene.add(studio);
}

/* ---------- frame ---------- */
W.region = 0;
W.setRegion = (i, now) => { W.region = i; KEYS.forEach((k) => { tgt[k].set(REGIONS[i][k]); if (now) cur[k].copy(tgt[k]); }); };
W.burst = () => {
  const n = 500, p = new Float32Array(n * 3), v = [], c = [];
  for (let k = 0; k < n; k++) { const g = k % 5, a = Math.random() * 6.283, e = Math.acos(rnd(-1, 1)), s = rnd(4, 9); p.set([(g - 2) * 9, 15 + (g % 2) * 6, -30], k * 3); v.push(Math.sin(e) * Math.cos(a) * s, Math.cos(e) * s, Math.sin(e) * Math.sin(a) * s); const col = new T.Color([0xffc85a, 0xff2d4a, 0xff8fb8, 0x5aa9ff, 0xfff0c2][g]); c.push(col.r, col.g, col.b); }
  const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(p, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  const pts = new T.Points(geo, new T.PointsMaterial({ map: glow, vertexColors: true, size: .9, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); pts.frustumCulled = false; scene.add(pts);
  arrivalBurst = { pts, v, t: 0 };
};
let shake = 0; W.shake = () => (shake = 1);
let time = 0, lean = 0, orbit = 0;
export function update(dt, { speed, x, mode, turbo }) {
  time += dt;
  const k = 1 - Math.exp(-dt * .8);
  KEYS.forEach((c) => cur[c].lerp(tgt[c], k));
  scene.fog.color.copy(cur.hor); ground.material.color.copy(cur.ground).multiplyScalar(1.15); hemi.color.copy(cur.amb).multiplyScalar(2.4); hemi.groundColor.copy(cur.ground); sunL.color.copy(cur.sun);
  moon.material.color.copy(cur.moon); halo.material.color.copy(cur.moon);
  const day = W.region === 3 ? 1 : 0; W._day = (W._day || 0) + (day - (W._day || 0)) * k;
  stars.material.opacity = (1 - W._day) * (.75 + Math.sin(time * 2) * .12); moon.position.y = halo.position.y = 150 - W._day * 105; moon.position.x = halo.position.x = 52 - W._day * 52; const ms = 1 + W._day * .8; moon.scale.setScalar(ms); halo.scale.setScalar(1 + W._day * 1.6); halo.material.opacity = .45;
  ["post", "lamp", "pool", "heart"].forEach((n) => { const m = glowMatCache[n]; if (m) m.color.copy(n === "heart" ? m.color.set(0xffb84a) : n === "post" ? cur.neon : m.color.set(0xffe2b0)); });
  glowMatCache.lamp.opacity = .7 * (1 - W._day * .75); glowMatCache.pool.opacity = .16 * (1 - W._day);
  if (under) { under.material.color.copy(cur.neon); under.material.opacity = .55 + Math.sin(time * 3) * .08; beams.material.opacity = .42 * (1 - W._day * .85); }
  const gar = mode === "garage"; lampG.visible = postG.visible = road.visible = ground.visible = !gar; studio.visible = gar; if (beams) beams.visible = !gar;
  if (gar) studio.userData.b.forEach((m) => (m.position.y = m.userData.y + Math.sin(time * .9 + m.userData.ph) * .18));
  if (car) car.position.y = gar ? .05 : car.position.y;
  // smooth road curves
  const cx = mode === "garage" ? 0 : Math.sin(W.dist * .0042) * .00042 + Math.sin(W.dist * .0017) * .0003;
  bend.value.x += (cx - bend.value.x) * Math.min(1, dt * 1.5);

  const d = speed * dt; W.dist += d;
  roadTex.offset.y = (W.dist / 24) % 1; groundTex.offset.y = (W.dist / 20) % 1;
  postG.position.z = W.dist % 11; lampG.position.z = W.dist % 44;
  dustPts.visible = speed > 1;  { const a = dustPts.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let z = a.getZ(i) + d * 1.15; if (z > 9) z -= 125; a.setZ(i, z); } a.needsUpdate = true; dustPts.material.color.copy(cur.neon).lerp(_w, .5); }
  { const a = petals.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const v = petalV[i * 2], ph = petalV[i * 2 + 1]; let y = a.getY(i) - v * dt * .9, z = a.getZ(i) + d * .9, x = a.getX(i) + Math.sin(time * 1.3 + ph) * dt * .9; if (y < 0) { y += 14; } if (z > 1) { z -= 71; x = rnd(-18, 18); } a.setXYZ(i, x, y, z); } a.needsUpdate = true; petals.material.color.copy(cur.petal); }
  if (bow) { if (bowFly) { bowFly += dt; bow.position.y = 1.5 + bowFly * bowFly * 9; bow.rotation.y += dt * 6; bow.scale.setScalar(Math.max(.01, 1 - bowFly * .8)); if (bowFly > 1.2) { bow.parent.remove(bow); bow = null; } } }

  for (const it of W.items) {
    it.o.position.z += d - (it.kind === "traffic" ? it.v * dt * Math.min(1, speed / 12) : 0);
    if (it.spin) { it.spin.rotation.y += dt * 2.4; it.o.position.y = (it.kind === "gift" ? 1.6 : 1.15) + Math.sin(time * 2.4 + it.ph) * .14; }
    if (it.o.position.z > (it.kind === "scene" ? 26 : 12)) W.remove(it);
  }
  if (W.items.some((i) => i.gone)) W.items = W.items.filter((i) => !i.gone);
  if (mode !== "garage") {
    sAcc += d; while (sAcc > 15) { sAcc -= 15; spawnScenery(-D); }
    { const want = W.region === 2 ? 1 : 0, m = snow.material; m.opacity += (want * .9 - m.opacity) * Math.min(1, dt * .8); snow.visible = m.opacity > .02;
      if (snow.visible) { const a = snow.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const v = snowV[i * 2], ph = snowV[i * 2 + 1]; let y = a.getY(i) - v * dt * 1.6, z = a.getZ(i) + d * .95, x = a.getX(i) + Math.sin(time * .9 + ph) * dt * .7; if (y < 0) y += 16; if (z > 2) { z -= 82; x = rnd(-22, 22); } a.setXYZ(i, x, y, z); } a.needsUpdate = true; } }
    if (W.region === 2) { spanAcc += d; if (spanAcc > 95) { spanAcc = 0; addProto(protos[2].span, 0, -D); } }
  }
  if (arrivalBurst) { const b = arrivalBurst, a = b.pts.geometry.attributes.position; b.t += dt; for (let i = 0; i < a.count; i++) { a.setXYZ(i, a.getX(i) + b.v[i * 3] * dt, a.getY(i) + (b.v[i * 3 + 1] - b.t * 2.5) * dt, a.getZ(i) + b.v[i * 3 + 2] * dt); } a.needsUpdate = true; b.pts.material.opacity = Math.max(0, 1 - b.t / 2.6); if (b.t > 2.6) { scene.remove(b.pts); arrivalBurst = null; } }

  if (car) {
    const vx = (x - car.position.x); car.position.x = x;
    lean += ((dt ? vx / dt : 0) - lean) * Math.min(1, dt * 9);
    car.rotation.y = -lean * .022; car.rotation.z = -lean * .008; if (mode !== "garage") car.position.y = speed > 2 ? Math.sin(time * 31) * .006 : 0;
    wheels.forEach((w) => (w.rotation.z -= d / .37));
  }
  shake *= Math.exp(-dt * 6);
  const asp = cam.aspect, port = asp < .8;
  if (mode === "garage") {
    orbit += dt * .28; const r = port ? 12.2 : 8.2; cam.position.set(Math.sin(orbit + 2.5) * r, 2.5, Math.cos(orbit + 2.5) * r); cam.lookAt(0, port ? .55 : .5, 0); setFov(port ? 50 : 42);
  } else {
    const tz = port ? 8.6 : 7.6, ty = port ? 3.5 : 2.9;
    // cinema shots: W.shot = {a: angle around the car, R, y, lx, ly, lz, spin}
    W.cw += ((W.cineOn ? 1 : 0) - W.cw) * Math.min(1, dt * (W.cineOn ? .9 : .8));
    if (W.shot && W.shot.spin) W.shot.a += W.shot.spin * dt;
    const S = W.shot || { a: 0, R: tz, y: ty, lx: 0, ly: 1, lz: 0 }, k = W.cw * W.cw * (3 - 2 * W.cw);
    const a = S.a * k, R = tz + (S.R - tz) * k, y = ty + (S.y - ty) * k;
    const chaseX = x * .86, cx = chaseX + (x + Math.sin(a) * R - chaseX) * Math.min(1, k * 1.6), cz = Math.cos(a) * R * (k > 0 ? 1 : 0) + tz * (k > 0 ? 0 : 1);
    if (W.snap) { cam.position.set(cx, y, cz); W.snap = false; }
    const f = Math.min(1, dt * (k > .02 ? 3 : 7));
    cam.position.x += (cx + (Math.random() - .5) * shake * .3 - cam.position.x) * f; cam.position.y += (y + (Math.random() - .5) * shake * .25 - cam.position.y) * Math.min(1, dt * 4); cam.position.z += ((k > .02 ? cz : tz + (turbo ? 1 : 0)) - cam.position.z) * Math.min(1, dt * 3);
    const lx0 = cam.position.x * .97 + bend.value.x * 900, ly0 = port ? 3.5 : 2.7;
    cam.up.set(0, 1, 0); cam.lookAt(lx0 + (x + S.lx - lx0) * k, ly0 + (S.ly - ly0) * k, -24 + (S.lz + 24) * k);
    setFov((port ? 64 : 56) + Math.min(9, speed * .09) * (1 - k) + (turbo ? 10 : 0) - k * (port ? 10 : 6), dt);
  }
  sky.position.copy(cam.position); stars.position.x = cam.position.x;
  rend.setRenderTarget(null); rend.render(scene, cam); runPost();
}
let _w;
export function ready() { _w = new T.Color(0xffffff); }
function setFov(f, dt) { const n = dt === undefined ? f : cam.fov + (f - cam.fov) * Math.min(1, dt * 4); if (Math.abs(n - cam.fov) > .01) { cam.fov = n; cam.updateProjectionMatrix(); } }
export function resize(dash = 0) {
  if (!rend) return;
  const w = innerWidth, h = Math.max(120, innerHeight - dash);
  rend.domElement.style.height = h + "px"; rend.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); initPost();
}
W.cw = 0; W.cineOn = false; W.shot = null;
W.cine = (shot, snap) => { W.shot = shot; W.cineOn = !!shot; if (snap && shot) { W.cw = 1; W.snap = true; } };
W.lowRes = () => { if (post && post.on) post.on = false; else if (W.pr > 1.25) { W.pr = Math.max(1.1, W.pr - .35); rend.setPixelRatio(W.pr); initPost(); } else if (W.pr > .85) { W.pr = Math.max(.85, W.pr - .15); rend.setPixelRatio(W.pr); initPost(); } };
