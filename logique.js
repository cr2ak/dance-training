"use strict";
/* Calculs seuls, sans affichage : essayés par outils/essais.js */
const JOUR_MS = 864e5;
const num = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return Number.isFinite(n) && n >= 0 ? n : null; };
const moyenne = t => t.length ? t.reduce((a, b) => a + b, 0) / t.length : null;
const fmt = n => String(Math.round(n * 10) / 10).replace(".", ",");
const debutJour = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
function debutSemaine(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); }
function decaleSemaine(s, n) { const d = new Date(s); d.setDate(d.getDate() + 7 * n); return d.getTime(); }

/* Une « prise » = une série, d'un côté s'il y en a deux. Le côté faible passe en premier. */
function prises(ex, faible, legere) {
  const n = Math.max(1, legere && ex.sets > 2 ? ex.sets - 1 : ex.sets), t = [];
  const cotes = ex.cote ? (faible === "D" ? ["D", "G"] : ["G", "D"]) : [null];
  for (let s = 0; s < n; s++) for (const c of cotes) t.push({ s, c, kg: "", reps: ex.reps, rpe: null, ok: false });
  return t;
}
/* Prochaine prise à faire : dans l'exercice, puis après, puis ce qui a été passé avant. */
function suivante(logs, e, p) {
  const t = logs[e];
  for (let i = p + 1; i < t.length; i++) if (!t[i].ok) return [e, i];
  for (let i = 0; i < p; i++) if (!t[i].ok) return [e, i];
  for (let k = e + 1; k < logs.length; k++) { const i = logs[k].findIndex(x => !x.ok); if (i >= 0) return [k, i]; }
  return null;
}
function reposApres(ex, avant, apres) {
  if (!apres) return 0;
  if (apres[0] === avant.e) {
    if (avant.s === apres[2]) return ex.unit === "sec" ? 10 : 0; // on change juste de côté
    return ex.repos;
  }
  return ex.repos >= 90 ? 120 : ex.repos;
}
function derniere(histo, id) {
  for (const h of histo) { const x = h.exercises.find(e => e.id === id && e.sets.length); if (x) return { ...x, date: h.id, douleur: h.douleur || 0, legere: !!h.legere }; }
  return null;
}
/* Double progression : d'abord les répétitions, puis la charge. Le côté le plus faible décide. */
function conseil(ex, d, fiche) {
  if (!d || ex.unit === "sec" || !ex.repos) return null;
  const bas = ex.reps, haut = Math.max(ex.max || bas, bas);
  const kgs = d.sets.map(s => num(s.kg)).filter(v => v), rpes = d.sets.map(s => s.rpe).filter(Boolean);
  const kg = kgs.length ? Math.min(...kgs) : null, rmin = Math.min(...d.sets.map(s => num(s.reps) ?? 0)), rpe = moyenne(rpes);
  const garde = (texte, ton = "egal") => ({ ton, kg, reps: Math.max(bas, Math.min(haut, rmin)), texte });
  if (d.douleur >= 4) return garde(`Douleur notée à ${d.douleur}/10 la dernière fois : n'augmente rien, et allège si ça revient.`, "alerte");
  if (rpe !== null && rpe >= 8.5) return kg
    ? { ton: "moins", kg: Math.max(0, Math.round((kg * 0.9) * 2) / 2), reps: bas, texte: `C'était très dur (RPE ${fmt(rpe)}) : baisse à environ ${fmt(Math.round(kg * 0.9 * 2) / 2)} kg.` }
    : garde(`C'était très dur (RPE ${fmt(rpe)}) : prends la version plus facile.`, "moins");
  if (rmin < bas) return garde(`Garde ${kg ? fmt(kg) + " kg" : "la même version"} et vise ${bas} propres à chaque série.`);
  if (rpe === null) return garde("Note ton RPE aujourd'hui : l'appli pourra te dire quand augmenter.");
  if (rpe > 7) return garde(`RPE ${fmt(rpe)} : garde ${kg ? fmt(kg) + " kg" : "la même version"} jusqu'à ce que ça descende à 7.`);
  if (rmin < haut) return { ton: "plus", kg, reps: Math.min(haut, rmin + 1), texte: `Garde ${kg ? fmt(kg) + " kg" : "la même version"} et vise ${rmin + 1} répétitions.` };
  if (d.legere) return garde("La dernière fois était une version légère : reprends pareil, en complet.");
  if (kg) { const pas = ex.tag === "Haltères" || kg < 10 ? 1 : 2.5; return { ton: "plus", kg: kg + pas, reps: bas, texte: `Tout est passé à RPE ${fmt(rpe)} : essaie ${fmt(kg + pas)} kg.` }; }
  return { ton: "plus", kg: null, reps: bas, texte: "C'est maîtrisé : essaie plus dur. " + (fiche?.d || "Ralentis la descente.") };
}
function avisForme(energie, douleur) {
  if (douleur >= 6) return { niveau: "stop", texte: "Douleur forte : mieux vaut laisser cette séance et en parler à ta physio." };
  if (douleur >= 4) return { niveau: "legere", texte: "Douleur présente : version légère conseillée, et arrête un exercice qui la réveille." };
  if (energie === 1) return { niveau: "legere", texte: "Journée sans énergie : version légère conseillée, une série de moins par exercice." };
  return { niveau: "complete", texte: "Feu vert pour la séance complète." };
}
const charge = x => (x.min || 0) * (x.rpe || 0);
function semaines(histo, danse, n, maintenant) {
  const fin = debutSemaine(maintenant), t = [];
  for (let i = n - 1; i >= 0; i--) {
    const de = decaleSemaine(fin, -i), a = decaleSemaine(fin, 1 - i), dans = x => x.id >= de && x.id < a;
    const h = histo.filter(dans), d = danse.filter(dans);
    t.push({ de, salle: h.reduce((s, x) => s + charge(x), 0), danse: d.reduce((s, x) => s + charge(x), 0),
      seances: new Set(h.filter(x => !["Physio", "Bloc"].includes(x.day)).map(x => x.day)).size, minDanse: d.reduce((s, x) => s + x.min, 0) });
  }
  return t;
}
/* Compare la semaine en cours à la moyenne des 3 précédentes, si elles sont toutes remplies. */
function avisCharge(sem) {
  const tot = s => s.salle + s.danse, avant = sem.slice(-4, -1).map(tot), ici = tot(sem[sem.length - 1]);
  if (avant.length < 3 || avant.some(v => !v)) return null;
  const pct = Math.round((ici / moyenne(avant) - 1) * 100);
  return pct >= 30 ? `Cette semaine est déjà ${pct} % au-dessus de tes trois dernières. Garde de la place pour récupérer.` : null;
}
const valeur = (s, unit) => unit !== "sec" && num(s.kg) ? num(s.kg) : num(s.reps) || 0;
function meilleur(sets, cote, avecKg) { const t = sets.filter(s => (cote ? s.c === cote : true)).map(s => avecKg ? num(s.kg) || 0 : num(s.reps) || 0); return t.length ? Math.max(...t) : null; }
function ecart(g, d) { const m = Math.max(g, d); return m ? Math.round((1 - Math.min(g, d) / m) * 100) : 0; }
/* Travail moyen par série (kg × reps, ou reps) : assez fin pour voir un côté qui lâche. */
function travail(sets, c) { const t = sets.filter(s => s.c === c); const kg = sets.some(s => num(s.kg)); return t.length ? moyenne(t.map(s => (num(s.reps) || 0) * (kg ? num(s.kg) || 0 : 1))) : null; }
function verifieSauvegarde(o) {
  const liste = t => Array.isArray(t) && t.every(x => x && typeof x.id === "number");
  return !!o && o.appli === "dance-training" && liste(o.histo) && o.histo.every(h => Array.isArray(h.exercises) && h.exercises.every(e => e && Array.isArray(e.sets))) && liste(o.danse) && liste(o.bilans)
    && (!o.plan || Object.keys(PROGRAMME).every(k => o.plan[k] && Array.isArray(o.plan[k].exercises)));
}
