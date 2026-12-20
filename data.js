// Kolchi li tqder tbddel mn hna: klam, tsawer, oghniyat
export const LOCKED = false; // true = mesdouda 7ta l OPEN_DATE
export const OPEN_DATE = new Date(2026, 11, 20, 0, 0, 0);
export const TOTAL_KM = 9000;

export const INTRO = [
  "20.12.2024.\nMn dak nhar kolchi tbddel.",
  "Ana f Chine.\nNti f Talyan.",
  "9 000 km binatna.",
  "Lyoum kankemlo 2 ans.\nW lyoum nti li ghatsougi.",
  "Sougi biya 7ta nwsel l 3endek.",
];

export const COLORS = [
  { n: "7mer", f: "7mra", c: 0xb00a22 }, { n: "beige", f: "beige", c: 0xd9c19a }, { n: "k7el", f: "k7la", c: 0x0c0c10 }, { n: "ghoz", f: "ghoz", c: 0xf08db4 }, { n: "zre9", f: "zer9a", c: 0x1c4fb8 },
];

// l alwan li katbghi Samia: k7el + 7mer, beige, zre9, ghoz
export const REGIONS = [
  { name: "Chine", title: "Lil w fwanes 7mer", top: 0x0a0514, mid: 0x3a0a20, hor: 0xa81e3a, ground: 0x2a1018, neon: 0xff4d6a, sun: 0xffb0a0, amb: 0xa86a78, moon: 0xffe0d0, petal: 0xff9db8,
    photos: [["p01", "Lila 9bel l bdya 🖤"], ["p02", "Lil kaydwi bik"], ["p03", "7mer… lon dyalek ❤️"], ["p04", "Wa9fa b7al mlika 👑"]],
    signs: ["Hyati", "Kbida dyali", "Amorti", "Ro7y"] },
  { name: "Triq l7arir", title: "Remla d dhab", top: 0x2a1c44, mid: 0x9a5a52, hor: 0xf6c084, ground: 0xa87c4a, neon: 0xffc766, sun: 0xffd8a0, amb: 0xb08a78, moon: 0xfff1cf, petal: 0xffd890,
    photos: [["p05", "Chems kat3ref smitek ☀️"], ["p06", "Nti katchoufi sma, w ana kanchouf fik"], ["p07", "Hadi li katsoug bina daba 🚗"]],
    signs: ["Ktkoti", "Lghzala dyali", "Molat 9lbi"] },
  { name: "Istanbul", title: "B7er zre9", top: 0x040a20, mid: 0x123068, hor: 0x4a98d8, ground: 0x103258, neon: 0x6ab8ff, sun: 0xc4deff, amb: 0x5c80b0, moon: 0xeaf4ff, petal: 0xdcecff,
    photos: [["p08", "Zre9 b7al b7er 💙"], ["p09", "Chofa wa7da mnk w tl3et chems"], ["p10", "Sma dayra b lon dyalek"], ["p11", "N°01 f 9lbi, dima 🏆"]],
    signs: ["Molat 3a9li", "Molatti ana", "Mlika dyali", "Fnikichti"] },
  { name: "Talyan", title: "Fjer ghoz", top: 0x5a6cb8, mid: 0xe09cbe, hor: 0xffdcc4, ground: 0x7a9060, neon: 0xff8fb8, sun: 0xffe8d0, amb: 0xc8a4b4, moon: 0xfff3e0, petal: 0xffa8c8,
    photos: [["p12", "Rayon ghoz? Daroh lik 💄"], ["p13", "Khwatem dhab, w d7ka dhab 💍"], ["p14", "Lmraya m7doda, 7it katchoufk"]],
    signs: ["Hbubti", "Sbab far7ti", "Molat dahkti"] },
];

export const PLATES = ["HYATI", "KBIDA", "AMIRTI", "RO7Y", "KTKOTI", "LGHZALA", "LMALIKA", "HBIBTI"];

const MSG1 = "Hmdd tanaaa rabii la9anii bikkk o 3awednii bik 7intach bsahh nta wa7ed linsane 3amernii cheftt bhallo nta wa7ed l2ibsaann li 3rafttt bsahhh katbghini n9darr ntsenaa mn kolxii imchi o ykhalini ilaaa nta hhh wellah b7alaaa rabi seftk lia kif chi malakk o la9akk biaa fi nfs lwa9tt bax i3awedna 2 machi a ana yarpiii isayb liaa o ysayeb likkk inshaaalah o yjme43 binatna chi nharr o ykhalik lia";
const MSG2 = "Hahahahahahah 3rafti a7san hajaaaa trat fi had denyaaa wellah ta hia rabi la9ani bik kan7ess bih b7alaa rabi 3awedni 3la che7al mn haja kant khassani 🥺😢❤️ wellah kantmenaaa matrach chi haja li at3akes kolxi o yarpiii tyesser fi kolzi";

// klam dyal Amine, kif ma ktbo
export const STOPS = [
  { sign: "Mahatta 1", song: 0, t: "Awel message ktbtih lya mn 9lbk", msg: MSG1, seal: "#b00a22",
    txt: ["fhad nhar 7siit bi wa7d far7a o wahd lhb kbiir 3tytih lya o wa7d amal fi lhayat", "7siit bik 9riba lya bzzf o ktbghini bzzzf o bgha lya l5iir o bgha tkoni a m3aya o bli ana li 3dk o dyrani kolchi fhyatk", "hdchi li 5lani nziid nt9atl 3la wdk o 3la wd mosta9blna o 3la wd yji nhaar li ndiik fih o n9d bi klmti"] },
  { sign: "Mahatta 2", song: 1, t: "Awel message ktbtih lya fi TikTok li attr fya bzzzf", msg: MSG2, seal: "#c98f3a",
    txt: ["fi had nhar ahyati kn ty7 lya moral bzaaaf o bsbak 7siit bi far7a o tl3 lya moral", "o zdt bghyt ktr o ktr 7iit ktfkri lina bjoj o 3tytini hdra li knt 5asani"] },
  { sign: "Mahatta 3", song: 2, t: "Awl tswira tsawrnaha m3a b3dytna", img: "s3", seal: "#2f66b5",
    txt: ["Had tswira kat3ni lia bzaf a kbida dyli 7iit fi nhar li 9blo 3tytini dik snsla li mn9drch nhydha hyati kmla li a3z ma amlk o aghla haja 3ndi", "o knt dik dahka dyalk hya a7sn dahka chft fi hyati 7it kny far7a f 3inik ktban", "o kna lbsiin bjoj lon lbyad o blama nkono mtaf9in ❤️"] },
  { sign: "Mahatta 4", song: 3, img: "s4", t: "Aktr photo kdahkni o kt3jbni", seal: "#e0719c",
    txt: ["aktr photo kdahkni o kt3jbni 7iit saybnaha bjoj o dhkna 3liha", "hna kna gdam fi sawy3 o kna chfna reel fih zoj dyrin hdo o golna aji nsyboha ta hna", "o kna fr7anin bzzzf 😂❤️"] },
];

export const LETTER = [
  "Ana fr7aaan bzzzzf, o knhmd lah o knchkro rbi la9ani bik o 3awdni bik.",
  "7iit bs7 nti wa7d insana 3mri chft f7alk, 7iit nti wa7d insana li 3rft bs7 ktbghini o kntsna mn kolchi ymchi y5lini ila nti.",
  "O rbi sayftk lya, o zra3 lhb binatna li kbiir, o 3awdna bjoj.",
  "3rfti a7sn haja trat lya fi hyati? Hya rbi la9ani bik o 3awdni 3la ch7aal mn haja n9sani.",
  "O fi hd 2 ans 3rft m3ak kolchi, o 3tytini kolchi gaa3 man9sni o 5asni, o 3awdtini b kolchi.",
  "5liti dak tarf li n9sni y3mar, o ml2ti gaa3 lfaraghat f hyati.",
  "Chokran lk 3la had 2 ans, o 3la had lhob lkbiir a hyati ❤️",
];

// Extraits rasmiyin dyal Apple Music (bla téléchargement)
const AP = "https://audio-ssl.itunes.apple.com/itunes-assets/";
export const RADIO = [
  { yt: "LzHgq3LcoTE", t: "Ya Helou", a: "Adam", src: AP + "AudioPreview211/v4/86/ea/6b/86ea6b59-f655-476d-4e17-9e1568ae5e6a/mzaf_11286463006796393482.plus.aac.p.m4a", id: 1825674152, c: "it", url: "https://music.apple.com/it/album/ya-helou/1825674151?i=1825674152" },
  { yt: "zSW1FiWufpo", t: "60 Dqiqa Haiah", a: "Assala", src: AP + "AudioPreview211/v4/41/43/92/414392dc-96bb-13d3-f485-1feba72e27c8/mzaf_14807652173041138310.plus.aac.p.m4a", id: 1838474806, c: "sa", url: "https://music.apple.com/sa/song/1838474806" },
  { yt: "LsyviHWrNB4", t: "خطية", a: "Bessan Ismail × Fouad Jned", src: AP + "AudioPreview211/v4/2c/0e/de/2c0edecc-f1a6-9975-f9ce-7cabac85d50a/mzaf_16704427812202515355.plus.aac.p.m4a", id: 1812984678, c: "it", url: "https://music.apple.com/it/album/1812984669?i=1812984678" },
  { yt: "SCr2nU3CLzE", t: "Lovesong", a: "Adele", src: AP + "AudioPreview221/v4/20/4b/bb/204bbb2f-9f43-4ae1-8d3e-92f7bfa6288a/mzaf_8140043482705344038.plus.aac.p.m4a", id: 403037914, c: "it", url: "https://music.apple.com/it/song/403037914" },
];

export const GIFTS = [
  ["💸", "Flos! Hhh l9iti li kay3ejbk"], ["🌸", "Ri7a jdida, w ba9i ri7tek hiya a7sen"], ["💄", "Makiyage? Nti zwina bla bih"],
  ["🧴", "Crème l yeddin li kanbghi nchedd"], ["💍", "Dhab! Hada howa l asas"], ["👜", "Sac jdid, 3la 7sabi"],
];
export const BUMPS = ["Hhhh b chwiya 3la tomobila!", "Hadak ma chafekch, nti li zerbana 😂", "Assurance 3la 7sabi, kemmli", "Chkoun 3tak l permis? 😂"];

// Rissala mn Samia: katwsel l Discord dyal Amine (server "Triq lik", #général). Ila DISCORD khawi, katmchi l ntfy.
export const DISCORD = "https://discord.com/api/webhooks/1584260584587792604/SaXjnVSOFzX-8D_pNpwKf0wHqu6RudKcP0Dd3Zs_twLIAmr-ms-J2s_JynmjyFPfzm5L";
export const NOTIFY = "https://ntfy.sh/triq-lik-d3ae8d307753c57c";
export const PERMIS = { title: "Permis dyal 9elbi", rows: [["Smiya w knya", "Samia Jarmouni"], ["L9ab dyalha f 9elbi", "Hyati w Molat 9lbi"], ["Mn nhar", "20.12.2024"], ["Sala7iya", "Mada l7ayat, dnya w akhira"], ["Tomobila", "BMW {car} {color}"], ["Dhab", "{gold} ♥"]], foot: "Sal7a l 9lbi bo7do", corner: "2 ans · 20.12.2026" };
export const UI = {};
export let SIGNOFF = "Kanbghik bzaf";
export const PARTY = { meetHim: "Wsselt a hyati ♥", meetHer: "Wsselti?! 🥹", hint: "Kol tapi = ch-har dyalna.\nTapi 3la sma 24 mra", title: "Kmelna 2 ans a hyati", sub: "730 nhar m3a ba3dyatna, w ba9i l3omr kaml inchallah ❤️" };

// bonat dyalha: kol wa7ed tkhllso mra wa7da (katwsel l Amine)
export const COUPONS = [
  "Bon l 3cha romantique f Talyan mli nji 🍝",
  "Bon l nhar kaml dyal shopping, w dhab 9bel kolchi 💛",
  "Bon l parfum li bghiti, bla ma tsawli 3la taman 🌸",
  "Bon l call twil bla ma ngoul \"safi ghadi nn3es\" 📞",
  "Bon: nti li katkhtari l film, w ana ma ntkellemch 🎬",
  "Bon l \"sma7 lia\": nti dima 3endek l7a9 😌",
];
// bra mesdouda 7ta 20.12.2027
export const LETTER27 = ["Ila kunti kat9ray had l bra, ra kmelna 3 snin m3a ba3dyatna.", "W ana ba9i kanbghik kter mn lbare7… w ghadi nb9a nbghik kter mn lyoum."];
// lcadeau l7a9i9i fin mkhbbi (khawi = ma kayban walou)
export let HUNT = "";
// tsawer mkhbbyin f triq
export const EGGS = { moon: "Hta l9mar kaychouf fik w kaygoul: \"Amine kaybghik bzaf\" 🌙", car: ["Bra mkhbbya 💌", "L9iti lbra li mkhbbya! Kont 3aref belli nti fdoliya 😂", "Kanbghik f kol km, w f kol d9i9a, w f kol tapi."] };
// hdiya mn kol blad
export const CGIFTS = [["🪭", "Mrawa7a mn Chine, hdiya mn 3endi l 3endek"], ["🪔", "Ri7at l3oud mn Triq l7arir, b7al ri7tek"], ["🍬", "L7alwa turkiya mn Istanbul, walakin nti a7la"], ["🍨", "Gelato mn Talyan… nakloh bjoj inchallah"]];
// lahda dyal tla9i: tswira li katban f sma, w vocal sghir "kanbghik" (khawi = bla vocal)
export let SKY_PHOTO = "img/us.svg";
export let HUG_VOICE = "";
// nhar 20/12 (kol 3am): jomla khassa f lbdya. {n} = ch7al men 3am
export let TODAY20 = "Lyoum 20/12… kmelna {n} ans a hyati 💍 Eid l7ob dyalna!";
// tsawer zayda f album: [["a01", "klam t7t tswira"], …] (img/a01.jpg)
export const ALBUM_MORE = [];
// tswira dyal tawqi3 (img/signature.png) — khawi = "Amine" b lkhat
export let SIGN_IMG = "";

// klam li ktebti f page d ktaba (content.json) kayjwwez had li fo9
try {
  const r = await fetch(new URL("content.json", import.meta.url), { cache: "no-cache" });
  if (r.ok) {
    const c = await r.json(), paras = (t) => String(t).split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean), str = (x) => typeof x === "string";
    if (c.captions) REGIONS.forEach((R) => R.photos.forEach((p) => { if (str(c.captions[p[0]])) p[1] = c.captions[p[0]].trim(); }));
    if (Array.isArray(c.signs)) REGIONS.forEach((R, i) => { if (Array.isArray(c.signs[i])) R.signs = c.signs[i].map((s) => String(s).trim()); });
    if (Array.isArray(c.stops)) STOPS.forEach((S, i) => { const n = c.stops[i]; if (!n) return; if (str(n.t)) S.t = n.t.trim(); if (str(n.date)) S.date = n.date.trim(); if (str(n.msg)) S.msg = n.msg.trim(); if (str(n.txt)) S.txt = paras(n.txt); });
    if (str(c.letter)) LETTER.splice(0, LETTER.length, ...paras(c.letter));
    if (Array.isArray(c.intro)) { const l = c.intro.map((s) => String(s).trim()).filter(Boolean); if (l.length) INTRO.splice(0, INTRO.length, ...l); }
    if (c.party) for (const k of ["hint", "title", "sub", "meetHim", "meetHer"]) if (str(c.party[k])) PARTY[k] = c.party[k].trim();
    if (c.permis) { if (str(c.permis.title)) PERMIS.title = c.permis.title; if (str(c.permis.foot)) PERMIS.foot = c.permis.foot; if (str(c.permis.corner)) PERMIS.corner = c.permis.corner; if (Array.isArray(c.permis.rows)) PERMIS.rows = c.permis.rows.filter((r) => Array.isArray(r) && r.length === 2).map((r) => r.map(String)); }
    if (Array.isArray(c.gifts)) c.gifts.forEach((x, i) => { if (Array.isArray(x) && GIFTS[i]) GIFTS[i] = [String(x[0]), String(x[1])]; });
    if (Array.isArray(c.bumps) && c.bumps.length) BUMPS.splice(0, BUMPS.length, ...c.bumps.map(String));
    if (c.ui && typeof c.ui === "object") Object.assign(UI, c.ui);
    if (str(c.signoff)) SIGNOFF = c.signoff.trim();
    if (Array.isArray(c.coupons)) { const l = c.coupons.map((x) => String(x).trim()).filter(Boolean); COUPONS.splice(0, COUPONS.length, ...l); }
    if (str(c.letter27) && c.letter27.trim()) LETTER27.splice(0, LETTER27.length, ...paras(c.letter27));
    if (str(c.hunt)) HUNT = c.hunt.trim();
    if (c.eggs) { if (str(c.eggs.moon)) EGGS.moon = c.eggs.moon.trim(); if (str(c.eggs.car) && c.eggs.car.trim()) EGGS.car = [EGGS.car[0], ...paras(c.eggs.car)]; }
    if (Array.isArray(c.cgifts)) c.cgifts.forEach((x, i) => { if (Array.isArray(x) && CGIFTS[i]) CGIFTS[i] = [String(x[0]), String(x[1])]; });
    if (str(c.signature)) SIGN_IMG = c.signature.trim();
    if (Array.isArray(c.plates)) { const l = c.plates.map((x) => String(x).trim().toUpperCase()).filter(Boolean); if (l.length) PLATES.splice(0, PLATES.length, ...l); }
    if (str(c.skyPhoto) && c.skyPhoto.trim()) SKY_PHOTO = c.skyPhoto.trim();
    if (str(c.hugVoice)) HUG_VOICE = c.hugVoice.trim();
    if (str(c.today20) && c.today20.trim()) TODAY20 = c.today20.trim();
    if (Array.isArray(c.albumMore)) ALBUM_MORE.splice(0, ALBUM_MORE.length, ...c.albumMore.filter((x) => Array.isArray(x) && x[0]).map((x) => [String(x[0]).replace(/\.jpe?g$/i, "").trim(), String(x[1] || "")]));
  }
} catch (e) { /* bla content.json: klam l3adi */ }
