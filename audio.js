// Mousi9a w moteur: kolchi mkhlou9 b WebAudio (bla fichiers)
let ac, master, musicBus, engGain, engFilter, o1, o2, wind, timer, step = 0, region = 0, muted = false, next = 0;
const cache = new Map();

// melodies: degrees f kol maqam (null = skat)
const SONGS = [
  { base: 146.83, scale: [0, 3, 5, 7, 10], bpm: 84, damp: .996, seq: [0, 2, 4, 5, 4, 2, null, 3, 4, 7, 5, 4, 2, null, 1, null, 2, 4, 5, 7, 9, 7, null, 5, 4, 2, 3, 1, 0, null, null, null], bass: [0, 0, -2, -5] },
  { base: 146.83, scale: [0, 1, 4, 5, 7, 8, 10], bpm: 92, damp: .9945, seq: [0, null, 1, 2, 1, 0, null, 3, 2, 1, 2, null, 4, 3, 2, 1, 4, null, 5, 4, 3, 2, null, 3, 2, 1, 0, null, 1, 0, null, null], bass: [0, 0, 5, 1] },
  { base: 130.81, scale: [0, 2, 3, 5, 7, 8, 11], bpm: 76, damp: .9965, seq: [4, null, 3, 2, 4, null, 6, 7, 6, null, 4, 3, 2, null, 1, 0, 2, null, 4, 5, 4, 3, 2, null, 3, 2, 1, 0, 0, null, null, null], bass: [0, -4, 5, 7] },
  { base: 146.83, scale: [0, 2, 4, 5, 7, 9, 11], bpm: 96, damp: .993, seq: [0, 2, 4, 7, 4, 2, 5, 4, 2, 4, 1, null, 0, 2, 4, 5, 7, null, 9, 8, 7, 4, 5, 4, 2, 4, 1, 0, 0, null, null, null], bass: [0, 5, -3, 7] },
];

function pluck(freq, damp) {
  const key = freq.toFixed(1) + damp;
  if (cache.has(key)) return cache.get(key);
  const sr = ac.sampleRate, len = Math.floor(sr * 1.8), buf = ac.createBuffer(1, len, sr), d = buf.getChannelData(0);
  const N = Math.max(2, Math.round(sr / freq)), ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  for (let i = 1; i < N; i++) ring[i] = ring[i] * .55 + ring[i - 1] * .45;
  let p = 0;
  for (let i = 0; i < len; i++) { const q = (p + 1) % N, v = (ring[p] + ring[q]) * .5 * damp; d[i] = ring[p] * Math.min(1, (len - i) / 4000); ring[p] = v; p = q; }
  cache.set(key, buf);
  return buf;
}
function note(freq, t, vol, damp, out) {
  const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = pluck(freq, damp); g.gain.value = vol; s.connect(g).connect(out || musicBus); s.start(t);
}
function pad(freq, t, dur) {
  [1, 1.5, 2.003].forEach((m, i) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = freq * m;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05 / (i + 1), t + dur * .35); g.gain.linearRampToValueAtTime(0, t + dur * 1.15);
    o.connect(g).connect(musicBus); o.start(t); o.stop(t + dur * 1.2);
  });
}
function schedule() {
  if (!ac || ac.state !== "running") return;
  const s = SONGS[region], beat = 60 / s.bpm / 2;
  if (next < ac.currentTime) next = ac.currentTime + .05;
  while (next < ac.currentTime + .35) {
    const i = step % s.seq.length, d = s.seq[i];
    if (d !== null) {
      const n = s.scale.length, oct = Math.floor(d / n), f = s.base * 2 * 2 ** (oct + s.scale[((d % n) + n) % n] / 12);
      note(f, next + Math.random() * .012, .22 + Math.random() * .06, s.damp);
    }
    if (step % 8 === 0) {
      const b = s.base / 2 * 2 ** (s.bass[(step / 8) % s.bass.length] / 12);
      note(b * 2, next, .26, .997); pad(b * 2, next, beat * 8);
    }
    step++; next += beat;
  }
}

let voiceBuf = null, voiceSrc = null, voiceT0 = 0;
export const audio = {
  // lvocal: kaytsjjel f lmemoire bla ma ykhdem, w ykhdem ghir mli nbghiwh (machi f lbdya)
  async loadVoice(url) { if (voiceBuf || !ac) return voiceBuf; try { const b = await (await fetch(url)).arrayBuffer(); voiceBuf = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { voiceBuf = null; } return voiceBuf; },
  playVoice(onEnd) { if (!ac || !voiceBuf) return false; if (ac.state !== "running") ac.resume(); voiceSrc = ac.createBufferSource(); voiceSrc.buffer = voiceBuf; voiceSrc.connect(master); voiceSrc.onended = () => { voiceSrc = null; onEnd && onEnd(); }; voiceT0 = ac.currentTime + .05; voiceSrc.start(voiceT0); return true; },
  get voiceTime() { return voiceSrc && ac ? Math.max(0, ac.currentTime - voiceT0) : 0; },
  get voiceDur() { return voiceBuf ? voiceBuf.duration : 50; },
  get voiceBuffer() { return voiceBuf; },
  pause() { if (ac && ac.state === "running") ac.suspend(); },
  resume() { if (ac && ac.state === "suspended") ac.resume(); },
  start() {
    if (ac) { ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ac = new C();
    master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
    musicBus = ac.createGain(); musicBus.gain.value = 0;
    const dl = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain();
    dl.delayTime.value = .33; fb.gain.value = .34; wet.gain.value = .28;
    musicBus.connect(master); musicBus.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(master);
    engGain = ac.createGain(); engGain.gain.value = 0; engFilter = ac.createBiquadFilter(); engFilter.type = "lowpass"; engFilter.frequency.value = 220;
    o1 = ac.createOscillator(); o2 = ac.createOscillator(); o1.type = "sawtooth"; o2.type = "square"; o1.frequency.value = 45; o2.frequency.value = 22;
    o1.connect(engFilter); o2.connect(engFilter); engFilter.connect(engGain).connect(master); o1.start(); o2.start();
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const ns = ac.createBufferSource(), nf = ac.createBiquadFilter(); wind = ac.createGain(); wind.gain.value = 0;
    ns.buffer = nb; ns.loop = true; nf.type = "bandpass"; nf.frequency.value = 500; nf.Q.value = .4; ns.connect(nf).connect(wind).connect(master); ns.start();
    // timer = setInterval(schedule, 90); // bla mousi9a mkhlou9a
  },
  region(i) { region = i; step = 0; },
  engine(v, turbo) {
    if (!ac) return;
    const t = ac.currentTime, k = Math.min(1, v / 60), gear = (k * 4) % 1;
    o1.frequency.setTargetAtTime(42 + k * 46 + gear * 34, t, .08); o2.frequency.setTargetAtTime(21 + k * 23 + gear * 17, t, .08);
    engFilter.frequency.setTargetAtTime(180 + k * 420 + (turbo ? 500 : 0), t, .1);
    engGain.gain.setTargetAtTime(v < .5 ? .022 : .035 + k * .022 + (turbo ? .02 : 0), t, .12);
    wind.gain.setTargetAtTime(k * .022, t, .2);
  },
  engineOff() { if (ac) { engGain.gain.setTargetAtTime(0, ac.currentTime, .3); wind.gain.setTargetAtTime(0, ac.currentTime, .3); } },
  music() { /* mousi9a dyal l3ba m7bousa: soot ghir mn l'oghniyat */ },
  coin(i = 0) { if (!ac) return; const f = 880 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12), t = ac.currentTime; [f, f * 1.5].forEach((x, k) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.value = x; g.gain.setValueAtTime(.09, t + k * .05); g.gain.exponentialRampToValueAtTime(.001, t + k * .05 + .35); o.connect(g).connect(master); o.start(t + k * .05); o.stop(t + k * .05 + .4); }); },
  thud() { if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(35, t + .25); g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(master); o.start(t); o.stop(t + .32); },
  boom() { if (!ac) return; const t = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate * .9 | 0, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / ac.sampleRate * 6); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = "lowpass"; f.frequency.setValueAtTime(1400, t); f.frequency.exponentialRampToValueAtTime(120, t + .6); g.gain.value = .22; s.buffer = b; s.connect(f).connect(g).connect(master); s.start(t); },
  horn() { if (!ac) return; if (ac.state !== "running") ac.resume(); const t = ac.currentTime, f = ac.createBiquadFilter(), g = ac.createGain(); f.type = "lowpass"; f.frequency.value = 1800; g.gain.setValueAtTime(0, t); [[0, .32], [.42, .62]].forEach(([a, b]) => { g.gain.setValueAtTime(0, t + a); g.gain.linearRampToValueAtTime(.16, t + a + .02); g.gain.setValueAtTime(.16, t + b - .04); g.gain.linearRampToValueAtTime(0, t + b); }); [415, 523].forEach((x) => { const o = ac.createOscillator(); o.type = "square"; o.frequency.value = x; o.connect(f); o.start(t); o.stop(t + .7); }); f.connect(g).connect(master); },
  ring() { if (!ac) return; const t = ac.currentTime; [0, .18, .36].forEach((d, i) => note([659.3, 830.6, 987.8][i], t + d, .4, .996, master)); },
  rev() { if (!ac) return; const t = ac.currentTime; engGain.gain.cancelScheduledValues(t); engGain.gain.setTargetAtTime(.09, t, .05); o1.frequency.setTargetAtTime(150, t, .12); o2.frequency.setTargetAtTime(75, t, .12); engFilter.frequency.setTargetAtTime(900, t, .1); o1.frequency.setTargetAtTime(46, t + .6, .25); o2.frequency.setTargetAtTime(23, t + .6, .25); engFilter.frequency.setTargetAtTime(220, t + .6, .25); engGain.gain.setTargetAtTime(.025, t + .6, .3); },
};
