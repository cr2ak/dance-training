"use strict";
/* Mannequin articulé. Une pose donne le bassin, l'angle du buste, les chevilles et les mains ;
   genoux et coudes sont calculés, donc les membres gardent leur longueur pendant l'animation. */
const RAD = Math.PI / 180, SOL = 170;
const v2 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const unit = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const r1 = n => Math.round(n * 10) / 10;

function plie(a, b, l1, l2, sens) {
  const u = unit(a, b), d = Math.min(dist(a, b), l1 + l2 - .05), fin = v2(a, u, d);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return [v2(v2(a, u, x), [u[1], -u[0]], h * sens), fin];
}
function squelette(p) {
  const t = p.t * RAD, u = [Math.sin(t), -Math.cos(t)], face = p.v === "f", J = { u, face, p };
  const av = [-u[1], u[0]];                       // vers l'avant du corps (profil) ou vers la droite (face)
  J.av = av; J.H = p.hip; J.C = v2(p.hip, u, 46);
  J.M = v2(v2(p.hip, u, 23), av, -(p.dos || 0));
  const w = face ? 8 : 0, s = face ? 15 : 0;
  J.Hn = v2(p.hip, av, w); J.Hf = v2(p.hip, av, -w); J.Sn = v2(v2(J.C, av, s), u, face ? -3 : -2); J.Sf = v2(v2(J.C, av, -s), u, face ? -3 : -2);
  for (const c of ["n", "f"]) {
    const m = face ? (c === "n" ? 1 : -1) : 1;
    if (p["k" + c]) { J["K" + c] = p["k" + c]; J["A" + c] = p["a" + c]; }
    else [J["K" + c], J["A" + c]] = plie(J["H" + c], p["a" + c], 38, 37, (p["gs" + c] || 1) * m);
    if (p["e" + c]) { J["E" + c] = p["e" + c]; J["P" + c] = p["h" + c]; }
    else [J["E" + c], J["P" + c]] = plie(J["S" + c], p["h" + c], 26, 25, (p["cs" + c] || -1) * (face ? -m : 1));
    const f = (p["p" + c] || 0) * RAD; J["T" + c] = v2(J["A" + c], [Math.cos(f), Math.sin(f)], 13);
  }
  const th = t + (p.tete || 0) * RAD, ut = [Math.sin(th), -Math.cos(th)];
  J.N = v2(J.C, u, 5); J.Q = v2(v2(J.C, u, 5), ut, 13); J.ut = ut; J.at = [-ut[1], ut[0]];
  return J;
}
/* membre fuselé entre deux ronds */
function membre(a, b, ra, rb, c) {
  const u = unit(a, b), n = [-u[1], u[0]], q = [v2(a, n, ra), v2(b, n, rb), v2(b, n, -rb), v2(a, n, -ra)].map(k => k.map(r1));
  return `<path fill="${c}" d="M${q[0]}L${q[1]}A${rb} ${rb} 0 0 0 ${q[2]}L${q[3]}A${ra} ${ra} 0 0 0 ${q[0]}Z"/>`;
}
const muscle = (a, b, k0, k1, cote, dec, r, c) => {
  const u = unit(a, b), av = [u[1], -u[0]], L = dist(a, b), m = v2(v2(a, u, L * (k0 + k1) / 2), av, cote * dec);
  return `<ellipse cx="${r1(m[0])}" cy="${r1(m[1])}" rx="${r1(L * (k1 - k0) / 2)}" ry="${r}" transform="rotate(${r1(Math.atan2(u[1], u[0]) / RAD)} ${r1(m[0])} ${r1(m[1])})" fill="${c}" opacity=".88"/>`;
};
const PEAU = ["#E9B08C", "#B98567"], BAS = ["#6E63A8", "#494174"], HAUT = "#EDE9F7", HAUT2 = "#C9C2DE", CHEV = "#2B2140", PIED = ["#F3EFFA", "#A9A1C4"];

function jambe(J, c, mus, col) {
  const i = c === "n" || J.face ? 0 : 1, H = J["H" + c], K = J["K" + c], A = J["A" + c], T = J["T" + c]; let s = "";
  if (J.face) s += `<ellipse cx="${r1(A[0])}" cy="${r1(A[1] + 2.5)}" rx="5.5" ry="4.5" fill="${PIED[0]}"/>`;
  else {
    const d = unit(A, T), so = [-d[1], d[0]], t = v2(v2(A, d, -4), so, 5), o = v2(v2(A, d, 14), so, 5), h = v2(v2(A, d, 13), so, 1.5), cou = v2(A, d, 3);
    s += `<path d="M${v2(v2(A, d, -4), so, -1).map(r1)}L${v2(cou, so, -3).map(r1)}L${h.map(r1)}L${o.map(r1)}L${t.map(r1)}Z" fill="${PIED[i]}" stroke="${PIED[i]}" stroke-width="2.5" stroke-linejoin="round"/>`;
  }
  s += membre(K, A, 5.6, 3.7, BAS[i]);
  if (!J.face) s += muscle(K, A, .06, .62, -1, 2.6, 4.8, BAS[i]).replace('opacity=".88"', "");
  s += membre(H, K, 9, 5.8, BAS[i]);
  if (mus && i === 0 || mus && J.p.deux) {
    const f = J.face;
    if (mus.includes("quad")) s += muscle(H, K, .22, .9, 1, f ? 0 : 3, f ? 4.4 : 3.4, col);
    if (mus.includes("ischio")) s += muscle(H, K, .3, .92, -1, f ? 0 : 3, 3.2, col);
    if (mus.includes("mollet")) s += muscle(K, A, .08, .6, -1, f ? 0 : 3.4, 3.4, col);
    if (mus.includes("tibia")) s += muscle(K, A, .14, .72, 1, f ? 0 : 2, 2.4, col);
    if (mus.includes("fessier")) s += f ? muscle(H, K, -.08, .34, c === "n" ? 1 : -1, c === "n" ? 4 : 4, 4, col) : muscle(H, K, -.16, .24, -1, 5, 5, col);
    if (mus.includes("flech")) s += muscle(H, K, -.1, .3, 1, 5, 3.4, col);
  }
  return s;
}
function bras(J, c, mus, col) {
  const i = c === "n" || J.face ? 0 : 1, S = J["S" + c], E = J["E" + c], P = J["P" + c], u = unit(E, P);
  let s = membre(E, P, 4, 2.9, PEAU[i]) + `<circle cx="${r1(P[0] + u[0] * 2)}" cy="${r1(P[1] + u[1] * 2)}" r="3.9" fill="${PEAU[i]}"/>` + membre(S, E, 5.7, 4.1, PEAU[i]);
  if (mus && i === 0) {
    if (mus.includes("epaule")) s += `<circle cx="${r1(S[0])}" cy="${r1(S[1])}" r="5.6" fill="${col}" opacity=".88"/>`;
    if (mus.includes("biceps")) s += muscle(S, E, .3, .88, 1, 1.4, 2.6, col);
    if (mus.includes("triceps")) s += muscle(S, E, .2, .85, -1, 1.6, 2.6, col);
  }
  return s;
}
function buste(J, mus, col) {
  const { H, M, C, av, u, face } = J; let s = membre(C, J.Q, 4.6, 4.2, PEAU[0]);
  if (face) {
    const g = (o, k, l) => v2(v2(o, u, k), av, l).map(r1);
    s += `<path d="M${g(H, -7, -10)}L${g(H, 4, -13)}Q${g(H, 22, -8)} ${g(C, -4, -17)}Q${g(C, 4, -15)} ${g(C, 5, -6)}L${g(C, 5, 6)}Q${g(C, 4, 15)} ${g(C, -4, 17)}Q${g(H, 22, 8)} ${g(H, 4, 13)}L${g(H, -7, 10)}Z" fill="${HAUT}"/>`;
    s += `<path d="M${g(H, -7, -10)}L${g(H, 5, -13)}L${g(H, 5, 13)}L${g(H, -7, 10)}Z" fill="${BAS[0]}"/>`;
    if (mus.includes("abdos")) s += muscle(H, C, .14, .62, 1, 0, 5.4, col);
    if (mus.includes("obliques")) s += muscle(H, C, .1, .6, 1, 7, 3, col) + muscle(H, C, .1, .6, -1, 7, 3, col);
    if (mus.includes("dos")) s += muscle(H, C, .35, .9, 1, 11, 3.6, col) + muscle(H, C, .35, .9, -1, 11, 3.6, col);
    if (mus.includes("pecs")) s += muscle(H, C, .66, .92, 1, 6, 5, col) + muscle(H, C, .66, .92, -1, 6, 5, col);
  } else {
    s += membre(M, C, 9.4, 10.6, HAUT) + membre(H, M, 10.4, 9.4, HAUT) + membre(v2(H, u, -1), v2(H, u, 5), 10.4, 10.3, BAS[0]);
    if (mus.includes("abdos")) s += muscle(H, C, .14, .62, -1, 5.6, 3.3, col);
    if (mus.includes("dos")) s += muscle(H, C, .34, .95, 1, 5.6, 3.8, col);
    if (mus.includes("lombes")) s += muscle(H, C, .06, .5, 1, 6, 3, col);
    if (mus.includes("pecs")) s += muscle(H, C, .6, .98, -1, 6, 4, col);
  }
  return s;
}
function tete(J) {
  const { Q, at, ut, face } = J, a = Math.atan2(ut[0], -ut[1]) / RAD, tr = `transform="translate(${Q.map(r1)}) rotate(${r1(a)})"`;
  return face
    ? `<g ${tr}><ellipse rx="8" ry="9.6" fill="${PEAU[0]}"/><path d="M-8.6 1C-10-12 10-12 8.600 1C7-5 4-6 0-6S-7-5-8.600 1Z" fill="${CHEV}"/></g>`
    : `<g ${tr}><ellipse rx="8.600" ry="9.6" fill="${PEAU[0]}"/><path d="M7.500-1L11 2.500L8 4Z" fill="${PEAU[0]}"/><path d="M7.500-5.500C4-13-9-12-10-2C-10 3-8 7-5 8C-4 4-3 1-1-1C2-2 5-3 7.500-5.500Z" fill="${CHEV}"/></g>`;
}
/* ---- matériel ---- */
const FER = "#8D86A8", FER2 = "#4A4366", BOIS = "#5A5078";
const ligne = (a, b, c = FER, w = 2, x = "") => `<path d="M${a.map(r1)}L${b.map(r1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${x}/>`;
const bloc = (x, y, w, h, c = FER2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>`;
const sol = `<path d="M-40 171H290" stroke="#3B3456" stroke-width="2"/>`;
const tapis = `<rect x="8" y="169" width="224" height="4" rx="2" fill="#5B4B8A"/>`;
const haltere = P => `<g transform="translate(${P.map(r1)})"><rect x="-10" y="-1.500" width="20" height="3" fill="${FER}"/><rect x="-12" y="-6" width="6" height="12" rx="1.500" fill="#CFC9E0"/><rect x="6" y="-6" width="6" height="12" rx="1.500" fill="#CFC9E0"/></g>`;
const poulie = (x, y) => ligne([x, SOL], [x, Math.min(y, 0) - 10], FER2, 6) + `<circle cx="${x}" cy="${y}" r="6" fill="${FER}"/>`;
const barre = x => ligne([x, SOL], [x, 74], FER2, 3) + `<circle cx="${x}" cy="74" r="4" fill="${FER}"/>`;
const banc = (x, y, w) => bloc(x, y, w, 7, "#7A6FA5") + ligne([x + 8, y + 7], [x + 8, SOL], FER2, 4) + ligne([x + w - 8, y + 7], [x + w - 8, SOL], FER2, 4);
const elastique = J => { const a = v2(J.Kf, unit(J.Kf, J.Hf), 6), b = v2(J.Kn, unit(J.Kn, J.Hn), 6), u = unit(a, b); return ligne(v2(a, u, -6), v2(b, u, 6), "#FCD34D", 4); };
const presse = J => { const d = unit(J.An, J.Tn), so = [-d[1], d[0]], c = v2(J.An, so, 9); return ligne(v2(c, d, -16), v2(c, d, 30), "#7A6FA5", 7) + ligne(v2(c, so, 4), v2(c, so, 30), FER2, 5); };
const DEBOUT = { hip: [110, 91], t: 0, an: [110, 165], af: [106, 165], hn: [112, 95], hf: [110, 95] };
const QUATRE = { hip: [85, 124], t: 90, tete: -8, an: [52, 164], af: [52, 164], pn: 180, pf: 180, hn: [131, 166], hf: [135, 166], csn: 1, csf: 1 };
const FACE = { v: "f", hip: [120, 91], t: 0, an: [128, 164], af: [112, 164], hn: [146, 92], hf: [94, 92] };

/* poses : la première est le départ, B est l'indice de la position clé.
   m muscles · fl articulation dont on trace le chemin · av/ap matériel derrière/devant */
const cercle = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 2 * Math.PI));
const FIG = {
  marche: { b: DEBOUT, m: ["quad", "mollet"], P: [{ hip: [118, 91], t: 4, an: [118, 165], af: [118, 138], pf: 25, hn: [140, 62], hf: [100, 82] }, { hip: [118, 91], t: 4, an: [118, 138], pn: 25, af: [118, 165], hn: [100, 82], hf: [140, 62] }] },
  chevilles: { vb: [52, 52, 156, 122], b: { hip: [92, 126], t: 0, an: [163, 114], af: [128, 165], hn: [84, 134], hf: [84, 134] }, m: ["mollet", "tibia"], boucle: 1, P: cercle(8, a => ({ pn: -45 + 32 * Math.sin(a), an: [163 + Math.cos(a) * .5, 114] })),
    B: 2, av: () => banc(62, 136, 44), ap: J => `<ellipse cx="172" cy="104" rx="9" ry="17" transform="rotate(20 172 104)" fill="none" stroke="var(--c)" stroke-width="2" stroke-dasharray="4 3"/><path d="M176 86l8 1-5 6z" fill="var(--c)"/>` },
  talons: { b: { ...DEBOUT, hn: [138, 74], hf: [138, 74], af: [110, 165] }, deux: 1, m: ["mollet"], fl: "An", P: [{}, { hip: [112, 80], an: [112, 154], af: [112, 154], pn: 48, pf: 48 }], av: () => barre(142) },
  talonsHaltere: { b: { ...DEBOUT, af: [110, 165] }, deux: 1, m: ["mollet"], fl: "An", P: [{}, { hip: [112, 80], an: [112, 154], af: [112, 154], pn: 48, pf: 48, hn: [114, 84], hf: [112, 84] }], ap: J => haltere(v2(J.Pn, [0, 1], 3)) },
  hanches: { b: { ...FACE, hip: [116, 91], af: [110, 164], hn: [134, 86], hf: [98, 86] }, m: ["fessier", "flech"], fl: "Kn", boucle: 1, P: [{ kn: [128, 120], an: [128, 155] }, { kn: [130, 84], an: [131, 121] }, { kn: [160, 90], an: [154, 126] }, { kn: [146, 114], an: [144, 150] }], B: 2 },
  elastique: { b: { ...FACE, hip: [100, 101], hn: [104, 72], hf: [96, 72] }, deux: 1, m: ["fessier"], fl: "An", P: [{ an: [112, 164], af: [88, 164] }, { hip: [114, 101], hn: [118, 72], hf: [110, 72], an: [146, 164], af: [88, 164] }, { hip: [134, 101], hn: [138, 72], hf: [130, 72], an: [146, 164], af: [122, 164] }], B: 1, ap: elastique },
  squat: { b: DEBOUT, deux: 1, m: ["quad", "fessier"], fl: "H", P: [{ af: [112, 165], an: [112, 165], hn: [130, 88], hf: [130, 88] }, { hip: [84, 130], t: 34, tete: -20, an: [112, 165], af: [112, 165], hn: [158, 88], hf: [158, 88] }] },
  equilibre: { b: { ...FACE, hip: [117, 91], af: [111, 164], kn: [138, 112], an: [126, 143] }, m: ["fessier", "mollet"], P: [{ hn: [180, 60], hf: [54, 60] }, { hip: [119, 91], t: 2, kn: [140, 112], an: [128, 143], hn: [181, 66], hf: [56, 54] }], B: 0, ap: () => ligne([84, 84], [154, 84], "var(--c)", 1.6, 'stroke-dasharray="4 4"') },
  balance: { b: { ...DEBOUT, af: [110, 165], hf: [140, 74], hn: [94, 92] }, m: ["ischio", "flech"], fl: "An", P: [{ an: [68, 152], pn: 50, t: 4 }, { an: [118, 163] }, { an: [162, 143], pn: -20, t: -3 }], B: 2, av: () => barre(142) },
  roule: { b: DEBOUT, m: ["lombes", "ischio"], fl: "Q", P: [{}, { hip: [106, 91], t: 55, dos: 9, tete: 35, hn: [150, 112], hf: [148, 112] }, { hip: [100, 92], t: 142, dos: 9, tete: 25, hn: [132, 164], hf: [128, 164] }] },
  epaules: { vb: [8, -18, 220, 194], b: { ...DEBOUT, af: [110, 165] }, m: ["epaule"], fl: "Pn", boucle: 1, B: 3, P: cercle(12, a => ({ hn: [110 + 52 * Math.sin(a), 47 + 52 * Math.cos(a)], hf: [110 + 52 * Math.sin(a), 47 + 52 * Math.cos(a)] })) },
  aiguille: { b: QUATRE, m: ["dos", "epaule"], fl: "Pn", P: [{ t: 104, tete: 5, hn: [98, 160], csn: -1, hf: [138, 166] }, { hn: [150, 140], csn: -1 }, { hn: [133, 73], tete: -20, csn: -1 }], B: 2, av: () => tapis },
  pompe: { b: { an: [42, 156], af: [42, 156], pn: 75, pf: 75, hn: [158, 165], hf: [160, 165] }, m: ["pecs", "triceps", "abdos"], fl: "C", P: [{ hip: [113, 134], t: 72 }, { hip: [116, 151], t: 87, tete: -6 }], av: () => tapis },
  developpe: { b: { hip: [138, 117], t: -90, an: [168, 165], af: [164, 165] }, m: ["pecs", "triceps"], fl: "Pn", P: [{ en: [94, 92], hn: [93, 68], ef: [90, 92], hf: [89, 68] }, { en: [106, 124], hn: [104, 99], ef: [102, 124], hf: [100, 99] }], av: () => banc(56, 128, 96), ap: J => haltere(J.Pn) },
  rowing: { b: { hip: [88, 112], t: 45, an: [44, 163], af: [50, 163] }, m: ["dos", "biceps"], fl: "Pn", P: [{ hn: [124, 128], hf: [120, 128] }, { hn: [101, 106], hf: [98, 106] }], av: () => ligne([92, 134], [138, 86], "#7A6FA5", 8) + ligne([116, 112], [140, SOL], FER2, 5) + ligne([104, 124], [84, SOL], FER2, 5), ap: J => haltere(v2(J.Pn, [0, 1], 2)) },
  tirage: { vb: [10, -4, 220, 178], b: { ...FACE, hip: [120, 126], kn: [138, 134], kf: [102, 134], an: [139, 164], af: [101, 164] }, m: ["dos"], fl: "Pn", P: [{ en: [152, 55], hn: [162, 31], ef: [88, 55], hf: [78, 31] }, { en: [154, 101], hn: [162, 76], ef: [86, 101], hf: [78, 76] }],
    av: J => bloc(98, 134, 44, 7, "#7A6FA5") + ligne([120, 141], [120, SOL], FER2, 6), ap: J => { const y = J.Pn[1]; return ligne([120, -6], [120, y], FER, 1.6) + ligne([68, y + 5], [80, y], "#CFC9E0", 4) + ligne([80, y], [160, y], "#CFC9E0", 4) + ligne([160, y], [172, y + 5], "#CFC9E0", 4); } },
  facepull: { b: { ...DEBOUT, hip: [92, 91], an: [100, 165], af: [84, 165] }, m: ["epaule", "dos"], fl: "Pn", P: [{ en: [117, 46], hn: [142, 42], ef: [115, 48], hf: [140, 42] }, { en: [74, 38], hn: [104, 29], ef: [76, 40], hf: [106, 29] }], av: J => poulie(212, 36) + ligne(J.Pn, [207, 36], FER, 1.8) },
  rotation: { vb: [34, 2, 172, 132], b: { ...FACE, en: [141, 69], hf: [96, 92] }, m: ["epaule"], fl: "Pn", P: [{ hn: [114, 74] }, { hn: [138, 79] }, { hn: [167, 70] }], av: J => poulie(46, 72), ap: J => ligne(J.Pn, [51, 72], FER, 1.8) + `<rect x="133" y="57" width="6" height="15" rx="2" fill="#FCD34D"/>` },
  presse: { b: { hip: [84, 142], t: -48, tete: 12, af: [116, 165], hn: [92, 152], hf: [92, 152] }, m: ["quad", "fessier"], fl: "An", P: [{ an: [141, 100], pn: -126 }, { an: [112, 121], pn: -126 }], av: J => ligne([82, 158], [38, 118], "#7A6FA5", 9) + bloc(70, 155, 34, 7, "#7A6FA5") + ligne([84, 160], [84, SOL], FER2, 6) + ligne([52, 134], [52, SOL], FER2, 5) + presse(J) },
  soleaire: { b: { hip: [78, 126], t: 0, an: [116, 165], af: [116, 165], hn: [92, 112], hf: [92, 112] }, deux: 1, m: ["mollet"], fl: "An", P: [{}, { an: [118, 154], af: [118, 154], pn: 48, pf: 48 }], av: () => bloc(56, 20, 10, 150) },
  rdl: { b: { ...DEBOUT, an: [110, 165], hf: [100, 94] }, m: ["ischio", "fessier"], fl: "C", P: [{ af: [102, 164] }, { hip: [105, 91], t: 42, af: [54, 142], pf: 45, hn: [138, 104], hf: [120, 100] }, { hip: [101, 92], t: 84, tete: -10, af: [28, 84], pf: 95, hn: [148, 136], hf: [136, 128] }], ap: J => haltere(v2(J.Pn, [0, 1], 3)) },
  stepdown: { vb: [0, -10, 230, 186], b: { af: [95, 140], t: 0 }, m: ["quad", "fessier"], trav: "f", fl: "An", P: [{ hip: [97, 67], an: [120, 136], hn: [104, 70], hf: [102, 70] }, { hip: [89, 90], t: 20, tete: -10, an: [126, 157], pn: -18, hn: [146, 62], hf: [146, 62] }], av: () => bloc(56, 146, 56, 25, BOIS) },
  rouleau: { b: { t: -18, af: [120, 165], hn: [44, 165], hf: [48, 165], csn: -1 }, m: ["mollet"], P: [{ hip: [80, 156], an: [152, 150], pn: -80, x: 116 }, { hip: [96, 156], an: [168, 150], pn: -80, x: 126 }], av: J => tapis + `<circle cx="${r1(J.p.x + 6)}" cy="161" r="8" fill="#7A6FA5"/><circle cx="${r1(J.p.x + 6)}" cy="161" r="3" fill="${FER2}"/>` },
  lateral: { b: { v: "f", hip: [122, 137], t: -70, ef: [73, 163], hf: [50, 165], af: [192, 162], hn: [126, 120] }, m: ["fessier", "obliques"], fl: "An", P: [{ an: [193, 151] }, { an: [188, 92] }], av: () => tapis },
  deadbug: { b: { hip: [130, 158], t: -90, an: [166, 121], af: [170, 121], hn: [86, 108], hf: [82, 108] }, deux: 1, m: ["abdos"], boucle: 1, B: 1, P: [{}, { an: [203, 152], pn: -60, hf: [34, 142] }, {}, { af: [203, 152], pf: -60, hn: [34, 142] }], av: () => tapis },
  pallof: { b: { ...DEBOUT, hip: [88, 95], an: [96, 165], af: [80, 165] }, m: ["abdos"], fl: "Pn", P: [{ hn: [106, 62], hf: [106, 64] }, { hn: [139, 60], hf: [139, 62] }], ap: (J, k) => {
    const y = 60 - 23 * k; return `<g><rect x="162" y="4" width="74" height="78" rx="8" fill="#120E20" stroke="${FER2}"/><text x="199" y="77" text-anchor="middle" font-size="7.500" fill="#B4ACC9">vu du dessus</text>
    <path d="M187 58L${r1(196)} ${r1(y)}M211 58L202 ${r1(y)}" stroke="${PEAU[0]}" stroke-width="5" stroke-linecap="round"/><ellipse cx="199" cy="60" rx="15" ry="6.500" fill="${HAUT}"/><circle cx="199" cy="59" r="6" fill="${CHEV}"/><path d="M199 ${r1(y)}L166 ${r1(y)}" stroke="${FER}" stroke-width="1.800"/><circle cx="199" cy="${r1(y)}" r="3" fill="var(--c)"/></g>`; } },
  birddog: { b: QUATRE, deux: 1, m: ["lombes", "fessier"], boucle: 1, B: 1, P: [{}, { an: [12, 118], pn: 175, hf: [182, 116] }, {}, { af: [12, 118], pf: 175, hn: [182, 116] }], av: () => tapis },
  pont: { b: { an: [156, 165], hn: [126, 166], hf: [126, 166], csn: 1, csf: 1 }, m: ["fessier", "ischio"], fl: "H", P: [{ hip: [124, 159], t: -90, af: [190, 126], pf: -60 }, { hip: [118, 138], t: -118, tete: 28, af: [184, 104], pf: -60 }], av: () => tapis },
  pointes: { b: { hip: [84, 98], t: 0, hn: [88, 100], hf: [88, 100], an: [112, 165], af: [112, 165] }, deux: 1, m: ["tibia"], fl: "Tn", P: [{}, { pn: -38, pf: -38 }], av: () => bloc(62, 16, 10, 154) },
  hipthrust: { b: { an: [158, 165], af: [156, 165] }, m: ["fessier", "ischio"], fl: "H", P: [{ hip: [112, 148], t: -56, hn: [122, 132], hf: [122, 132] }, { hip: [120, 121], t: -90, tete: 25, hn: [122, 106], hf: [122, 106] }], av: () => bloc(36, 130, 46, 40, BOIS), ap: J => { const c = v2(v2(J.H, J.av, 15), J.u, -2); return `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="13" fill="${FER2}" stroke="${FER}" stroke-width="2"/><circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="3" fill="#CFC9E0"/>`; } },
  molletMarche: { vb: [4, -30, 226, 206], b: { t: 0, hf: [150, 60], hn: [106, 66] }, m: ["mollet"], fl: "An", P: [{ hip: [112, 64], an: [111, 139], pn: -20, af: [88, 116], pf: 60 }, { hip: [116, 50], an: [115, 124], pn: 46, af: [92, 102], pf: 60, hn: [110, 52] }], av: () => bloc(116, 143, 60, 28, BOIS) + ligne([154, 143], [154, 58], FER2, 3) + `<circle cx="154" cy="58" r="4" fill="${FER}"/>` },
  reach: { b: { ...DEBOUT, af: [105, 165] }, m: ["fessier", "mollet"], trav: "f", fl: null, boucle: 1, B: 1, P: [{ hip: [105, 91], an: [112, 158] }, { hip: [96, 106], t: 14, an: [148, 160], pn: 20, hn: [128, 78], hf: [128, 78] }, { hip: [105, 91], an: [112, 158] }, { hip: [110, 108], t: 38, tete: -15, an: [58, 160], pn: 40, hn: [164, 92], hf: [164, 92] }],
    av: () => [[162, 168], [46, 168], [118, 176]].map(c => `<ellipse cx="${c[0]}" cy="${c[1]}" rx="8" ry="3" fill="var(--c)"/>`).join("") },
  flechisseurs: { b: { an: [58, 164], pn: 180, af: [146, 165] }, m: ["flech", "quad"], fl: "H", P: [{ hip: [98, 124], t: 0, hn: [132, 122], hf: [134, 122] }, { hip: [118, 126], t: -4, hn: [150, 120], hf: [152, 120] }], av: () => tapis },
  pigeon: { b: { kn: [136, 159], an: [110, 163], pn: 170, af: [26, 164], pf: 180 }, m: ["fessier"], fl: "C", P: [{ hip: [100, 151], t: 6, hn: [124, 164], hf: [128, 164] }, { hip: [100, 152], t: 66, dos: 3, hn: [186, 165], hf: [182, 165], csn: 1, csf: 1 }], av: () => tapis },
  assise: { b: { hip: [78, 158], an: [152, 160], af: [152, 160], pn: -85, pf: -85 }, m: ["ischio", "lombes"], fl: "C", P: [{ t: -2, hn: [108, 146], hf: [108, 146] }, { t: 56, tete: 8, dos: 2, hn: [156, 146], hf: [156, 146], csn: -1 }], av: () => tapis },
  porte: { b: { en: [120, 46], hn: [120, 20] }, m: ["pecs", "epaule"], fl: "C", P: [{ hip: [108, 91], t: 0, an: [120, 165], af: [88, 165], hf: [106, 95] }, { hip: [138, 92], t: 2, an: [152, 165], af: [100, 165], pf: 12, hf: [136, 96] }], av: () => bloc(110, 0, 9, 170, BOIS) },
};
const DESSIN = { wm1: "marche", wm2: "chevilles", wm3: "talons", wm4: "hanches", wm5: "elastique", wm6: "squat", wm7: "equilibre", wm8: "balance", wm9: "roule", wu3: "epaules", wu2: "aiguille", m1: "pompe", m2: "developpe", th3: "rowing", th1: "tirage", m5: "facepull", m6: "rotation", wu4: "hanches", lp1: "presse", t5: "talonsHaltere", t5b: "soleaire", t2: "rdl", t7: "elastique", t8: "stepdown", mas1: "rouleau", f7: "lateral", f1: "deadbug", f3: "pallof", f4: "birddog", f5: "pont", f8: "pointes", lp2: "presse", t4: "hipthrust", t5u: "molletMarche", t6: "reach", sp1: "flechisseurs", sp4: "pigeon", sol2: "assise", mob3: "porte" };
const MUSCLES = { quad: "avant de la cuisse", ischio: "arrière de la cuisse", fessier: "fessiers", mollet: "mollets", tibia: "devant du tibia", abdos: "abdominaux", obliques: "côtés du ventre", dos: "haut du dos", lombes: "bas du dos", pecs: "pectoraux", epaule: "épaules", triceps: "arrière du bras", biceps: "avant du bras", flech: "avant de la hanche" };

const mele = (a, b, k) => typeof a === "number" && typeof b === "number" ? a + (b - a) * k : Array.isArray(a) && Array.isArray(b) ? a.map((x, i) => x + (b[i] - x) * k) : a;
function poseA(F, t) {                              // t en nombre de poses
  const n = F.P.length, i = Math.floor(t) % n, j = F.boucle ? (i + 1) % n : Math.min(i + 1, n - 1), k = t - Math.floor(t);
  const A = { ...F.b, ...F.P[i] }, B = { ...F.b, ...F.P[j] }, o = { deux: F.deux || F.trav };
  for (const c of new Set([...Object.keys(A), ...Object.keys(B)])) o[c] = c in A && c in B ? mele(A[c], B[c], k) : ["pn", "pf", "tete", "dos", "t"].includes(c) ? mele(A[c] || 0, B[c] || 0, k) : (A[c] ?? B[c]);
  return o;
}
function chemin(F) {
  if (!F.fl) return "";
  const N = F.P.length - (F.boucle ? 0 : 1), pts = []; for (let i = 0; i <= 24; i++) pts.push(squelette(poseA(F, Math.min(i / 24 * N, N - .0001)))[F.fl]);
  const b = pts[pts.length - 1], a = pts[pts.length - 4], u = unit(a, b), n = [-u[1], u[0]], q = v2(b, u, 4);
  return `<g opacity=".95"><path d="M${pts.map(p => p.map(r1)).join("L")}" fill="none" stroke="var(--c)" stroke-width="2.200" stroke-dasharray="1 5" stroke-linecap="round"/>${F.boucle ? "" : `<path d="M${q.map(r1)}L${v2(v2(b, u, -5), n, 5).map(r1)}L${v2(v2(b, u, -5), n, -5).map(r1)}Z" fill="var(--c)"/>`}</g>`;
}
function dessine(F, t) {
  const J = squelette(poseA(F, t)), m = F.m || [], col = "var(--mus)", k = F.P.length > 1 ? Math.min(1, t) : 0;
  const corps = J.face
    ? jambe(J, "f", m, col) + jambe(J, "n", m, col) + bras(J, "f", m, col) + buste(J, m, col) + tete(J) + bras(J, "n", m, col)
    : bras(J, "f") + jambe(J, "f", F.deux || F.trav ? m : null, col) + buste(J, m, col) + jambe(J, "n", F.trav ? null : m, col) + tete(J) + bras(J, "n", m, col);
  return (F.av && F.av(J, k) || "") + corps + (F.ap && F.ap(J, k) || "") + (F._ch ??= chemin(F));
}
const figureDe = id => FIG[DESSIN[id]] || null;
const cleB = F => F.B ?? F.P.length - 1;
/* cadre : on coupe le vide au-dessus du corps, pour que le dessin soit le plus grand possible */
function cadre(F) {
  if (F.vb) return F.vb; if (F._vb) return F._vb;
  let y = F === FIG.pallof ? 18 : 90;
  F.P.forEach((_, i) => { const J = squelette(poseA(F, Math.min(i, F.P.length - 1.0001))); y = Math.min(y, J.Q[1], J.Pn[1], J.Pf[1], J.An[1], J.Af[1]); });
  return F._vb = [0, r1(y - 18), 240, r1(178 - y + 18)];
}
/* image fixe : quand = 0 départ, 1 position clé */
function image(id, quand, classe = "") {
  const F = figureDe(id); if (!F) return "";
  const t = quand ? cleB(F) : (cleB(F) === 0 ? F.P.length - 1 : 0);
  return `<svg class="fig ${classe}" viewBox="${cadre(F).join(" ")}" aria-hidden="true">${sol}<g>${dessine(F, F.boucle ? t : Math.min(t, F.P.length - 1.0001))}</g></svg>`;
}
/* animation : aller, pause, retour ; en boucle pour les cercles */
function anime(svg, id) {
  const F = figureDe(id), g = svg && svg.querySelector("g"); if (!F || !g) return () => {};
  const n = F.P.length, T = n > 7 ? 330 : 1150, P = n > 7 ? 0 : 420, seg = T + P, adoux = x => n > 7 ? x : x * x * (3 - 2 * x);
  let arret = false, t0 = null, der = 0;
  const pas = ms => {
    if (arret || !svg.isConnected) return;
    requestAnimationFrame(pas); if (ms - der < 30) return; der = ms; t0 ??= ms;
    const N = F.boucle ? n : 2 * (n - 1), x = ((ms - t0) / seg) % N, i = Math.floor(x), k = adoux(Math.min(1, (x - i) * seg / T));
    let t = i + k; if (!F.boucle && t > n - 1) t = 2 * (n - 1) - t;
    g.innerHTML = dessine(F, F.boucle ? t % n : Math.max(0, Math.min(t, n - 1.0001)));
  };
  requestAnimationFrame(pas); return () => { arret = true; };
}
