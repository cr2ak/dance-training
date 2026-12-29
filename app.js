"use strict";
/* ---- état : tout reste dans ce téléphone ---- */
const CLE = "dance-training-1", VIDE = { appli: "dance-training", v: 1, plan: null, histo: [], danse: [], bilans: [], seance: null, reglages: { faible: null, son: true, aide: false } };
const $ = s => document.querySelector(s), app = $("#app"), nav = $("#nav");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const copie = o => JSON.parse(JSON.stringify(o));
let E = copie(VIDE);
try { const s = JSON.parse(localStorage.getItem(CLE)); if (s) E = { ...copie(VIDE), ...s, reglages: { ...VIDE.reglages, ...s.reglages } }; } catch {}
let averti = false;
function garde() { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch { if (!averti) { averti = true; dire("Le téléphone refuse d'enregistrer (navigation privée ou mémoire pleine)."); } } }
const plan = () => E.plan || PROGRAMME;
const modifiable = () => (E.plan ||= copie(PROGRAMME));
const cleJour = () => JOURS[(new Date().getDay() + 6) % 7];
const date = (t, o = { day: "numeric", month: "short" }) => new Date(t).toLocaleDateString("fr-FR", o);
const nomCote = c => c === "G" ? "Gauche" : "Droite";
let tToast; function dire(m) { const t = $("#toast"); t.textContent = m; t.classList.add("vu"); clearTimeout(tToast); tToast = setTimeout(() => t.classList.remove("vu"), 2800); }

/* ---- navigation : une adresse par écran, donc le retour du téléphone marche ---- */
const va = (h, remplace) => { if (remplace) { history.replaceState(null, "", "#" + h); rendre(true); } else if (location.hash.slice(1) === h) rendre(true); else location.hash = h; };
const retour = (h = "") => va(h, true);
let stop = () => {}, tmp = {};
const IC = { jour: "M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1zM4 9h16M8 2v4M16 2v4", suivi: "M4 19V5M4 19h16M8 15l4-5 3 3 5-7", reg: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4" };
function rendre(haut) {
  stop(); stop = () => {}; const y = scrollY, [e, a, b] = decodeURIComponent(location.hash.slice(1)).split("/");
  const f = ECRANS[e] || ECRANS.accueil; document.documentElement.style.setProperty("--c", "#C084FC"); app.className = e === "seance" ? "seance" : "";
  app.innerHTML = f(a, b);
  nav.innerHTML = ["", "accueil", "suivi", "reglages"].includes(e) ? [["", "jour", "Aujourd'hui"], ["suivi", "suivi", "Suivi"], ["reglages", "reg", "Réglages"]].map(([h, i, l]) => `<button data-a="va" data-v="${h}" ${h === (e === "accueil" ? "" : e) ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[i]}"/></svg>${l}</button>`).join("") : "";
  const s = app.querySelector("[data-anime]");
  if (s && !matchMedia("(prefers-reduced-motion:reduce)").matches) stop = anime(s.querySelector("svg"), s.dataset.anime);
  scrollTo(0, haut ? 0 : y); battre();
}
addEventListener("hashchange", () => rendre(true));
const couleur = c => { document.documentElement.style.setProperty("--c", /^#[0-9a-f]{6}$/i.test(c) ? c : "#C084FC"); return ""; };
const entete = (t, r = "", droite = "") => `<div class="tete"><button class="rond" data-a="retour" data-v="${r}" aria-label="Retour">‹</button><h1 class="plein">${t}</h1>${droite}</div>`;
const vignette = ex => figureDe(ex.id) ? image(ex.id, 1) : `<span class="pastille">💪</span>`;
const dose = ex => `${ex.sets} × ${ex.max ? ex.reps + "–" + ex.max : ex.reps}${ex.unit === "sec" ? " s" : ""}${ex.cote ? " par côté" : ""}`;
const puce = (a, v, t, on) => `<button class="puce" data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}">${t}</button>`;
const echelle = (a, v) => `<div class="onze">${Array.from({ length: 11 }, (_, i) => puce(a, i, i, v === i)).join("")}</div>`;
const ZONES = ["Pied", "Cheville", "Mollet", "Genou", "Cuisse", "Hanche", "Dos", "Épaule", "Autre"];

/* ---- écrans ---- */
const ECRANS = {
  accueil() {
    const P = plan(), j = cleJour(), sem = debutSemaine(Date.now()), faits = new Set(E.histo.filter(h => h.id >= sem).map(h => h.day)), J = P[j];
    const auj = debutJour(Date.now()), faitAuj = k => E.histo.some(h => h.day === k && h.id >= auj), hero = J.rest ? P.Bloc : J, hk = J.rest ? "Bloc" : j;
    couleur(J.color);
    const debout = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    const s8 = semaines(E.histo, E.danse, 4, Date.now()), av = avisCharge(s8), ds = E.danse.filter(d => d.id >= auj), der = E.bilans[0];
    let h = `<div class="rang entre"><div class="logo"><h1 class="logo"><i>DANCE</i> TRAINING</h1></div></div><p class="doux">${esc(new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }))}</p>`;
    if (!debout && !E.reglages.aide) h += `<div class="carte"><h3>Mets l'appli sur ton écran</h3><p class="doux">${/iphone|ipad/i.test(navigator.userAgent) ? "Dans Safari, touche Partager (le carré avec une flèche), puis « Sur l'écran d'accueil »." : "Dans le menu du navigateur, choisis « Installer l'application » ou « Ajouter à l'écran d'accueil »."} Fais-le avant ta première séance : l'icône a son propre suivi.</p><button class="btn lien" data-a="aide">C'est noté</button></div>`;
    h += `<div class="semaine">${JOURS.map(k => `<button class="jour ${P[k].rest ? "rep" : ""} ${faits.has(k) ? "fait" : ""} ${k === j ? "auj" : ""}" style="--jc:${esc(P[k].color)}" data-a="va" data-v="jour/${P[k].rest ? "Bloc" : k}" aria-label="${esc(P[k].label)} : ${P[k].rest ? "repos" : faits.has(k) ? "fait" : "à faire"}">${esc(P[k].label.slice(0, 3))}<b>${faits.has(k) ? "✓" : P[k].rest ? "" : esc(P[k].label[0])}</b></button>`).join("")}</div>`;
    if (E.seance) h += `<div class="carte heros" ${couleur(plan()[E.seance.day]?.color || J.color)}><p class="doux">Séance en cours</p><h3>${esc(E.seance.jour.focus)}</h3><p class="doux">${E.seance.logs.flat().filter(p => p.ok).length} séries faites sur ${E.seance.logs.flat().length}</p><button class="btn" data-a="va" data-v="seance">Reprendre</button><button class="btn lien" data-a="abandon">Abandonner cette séance</button></div>`;
    else h += `<div class="carte heros"><p class="doux">${J.rest ? "Jour de repos" : "Séance du jour"}</p><h1>${esc(J.rest ? "Récupération" : J.focus)}</h1>` + (hero.exercises.length
      ? `<p class="doux">${hero.exercises.length} exercices${J.rest ? " du bloc physio" : ""}</p><div class="vignettes">${hero.exercises.filter(x => figureDe(x.id)).map(x => image(x.id, 1)).join("")}</div>${faitAuj(hk) ? `<p>✓ Fait aujourd'hui</p>` : ""}<button class="btn" data-a="commencer" data-v="${hk}">${faitAuj(hk) ? "Refaire" : "Commencer"}</button><button class="btn lien" data-a="va" data-v="jour/${hk}">Voir les exercices</button>`
      : `<p class="doux">Le bloc physio est vide. Ajoute les exercices donnés par ta physio, ils apparaîtront ici les jours de repos.</p><button class="btn sec" data-a="va" data-v="modifier/Bloc">Remplir le bloc physio</button>`) + `</div>`;
    if (av) h += `<div class="avis moins">${av}</div>`;
    h += `<div class="carte rang"><span class="pastille">🌅</span><div class="plein"><h3>${esc(P.Physio.label)}</h3><p class="doux">${faitAuj("Physio") ? "✓ Fait aujourd'hui" : esc(P.Physio.focus)}</p></div><button class="puce" data-a="commencer" data-v="Physio">Lancer</button></div>`;
    h += `<div class="carte rang"><span class="pastille">🩰</span><div class="plein"><h3>Danse</h3><p class="doux">${ds.length ? ds.reduce((s, d) => s + d.min, 0) + " min notées aujourd'hui" : "Cours, répétition, spectacle : ça compte aussi"}</p></div><button class="puce" data-a="va" data-v="danse">Noter</button></div>`;
    if (!der || Date.now() - der.id > 28 * JOUR_MS) h += `<div class="carte rang"><span class="pastille">📏</span><div class="plein"><h3>Bilan gauche / droite</h3><p class="doux">${der ? "Le dernier a plus de 4 semaines" : "Cinq mesures pour savoir d'où tu pars"}</p></div><button class="puce" data-a="va" data-v="bilan">Faire</button></div>`;
    return h + `<p class="doux" style="text-align:center;margin-top:24px">Séances le soir · RPE 6–7/10 · aucun saut en salle</p>`;
  },
  jour(k) {
    const J = plan()[k]; if (!J || J.rest) return ECRANS.accueil(); couleur(J.color);
    return entete(esc(k === "Physio" || k === "Bloc" ? J.label : J.label + " · " + J.focus), "", `<button class="rond" data-a="va" data-v="modifier/${k}" aria-label="Modifier">✎</button>`)
      + `<div class="carte">${J.exercises.map((x, i) => `<button class="ligne" data-a="va" data-v="fiche/${k}/${i}">${vignette(x)}<span class="plein"><b>${esc(x.name)}</b><br><span class="doux">${dose(x)}</span></span><span class="doux">›</span></button>`).join("") || `<p class="doux">Aucun exercice pour l'instant.</p>`}</div>`
      + (J.exercises.length ? `<button class="btn" data-a="commencer" data-v="${k}">Commencer</button>` : `<button class="btn" data-a="va" data-v="modifier/${k}">Ajouter un exercice</button>`);
  },
  fiche(k, i) {
    const S = k === "seance", J = S ? E.seance?.jour : plan()[k], x = J?.exercises[+i]; if (!x) return ECRANS.accueil(); couleur(J.color);
    return entete(esc(x.name), S ? "seance" : "jour/" + k) + fiche(x) + (S ? `<button class="btn" data-a="retour" data-v="seance">Revenir à la série</button>` : "");
  },
  forme(k) {
    const J = plan()[k]; if (!J) return ECRANS.accueil(); couleur(J.color); tmp.f ||= { e: 2, d: 0, z: null, c: null }; const f = tmp.f, a = avisForme(f.e, f.d);
    return entete("Avant de commencer") + `<p class="lab">Ton énergie</p><div class="puces">${[[1, "À plat"], [2, "Correcte"], [3, "En forme"]].map(([v, t]) => puce("f.e", v, t, f.e === v)).join("")}</div>
      <p class="lab">Douleur en ce moment (0 = aucune, 10 = insupportable)</p>${echelle("f.d", f.d)}
      ${f.d ? `<p class="lab">Où ?</p><div class="puces">${ZONES.map(z => puce("f.z", z, z, f.z === z)).join("")}</div><div class="puces">${["G", "D"].map(c => puce("f.c", c, nomCote(c), f.c === c)).join("")}</div>` : ""}
      <div class="avis ${a.niveau}">${a.texte}</div>
      <button class="btn ${a.niveau === "complete" ? "" : "sec"}" data-a="lancer" data-v="${k}/0">Séance complète</button><button class="btn ${a.niveau === "complete" ? "sec" : ""}" data-a="lancer" data-v="${k}/1">Version légère</button>${a.niveau === "stop" ? `<button class="btn lien" data-a="retour">Pas de séance aujourd'hui</button>` : ""}`;
  },
  seance() {
    const S = E.seance; if (!S) return ECRANS.accueil(); couleur(S.jour.color);
    if (S.fin) return ecranFin(S);
    const x = S.jour.exercises[S.e], t = S.logs[S.e], p = t[S.p], tous = S.logs.flat(), sec = x.unit === "sec", ech = !x.repos, d = derniere(E.histo, x.id), c = S.legere ? null : conseil(x, d, FICHES[x.id]);
    const avecKg = !sec && !ech && (p.kg !== "" || S.kg?.[S.e] || ![PDC, SOU, "Mat", ELA].includes(x.tag));
    const nb = Math.max(...t.map(q => q.s)) + 1;
    const deja = d ? d.sets.filter(q => !p.c || q.c === p.c).map(q => (num(q.kg) ? fmt(num(q.kg)) + " kg × " : "") + (q.reps || "0") + (sec ? " s" : "")).join(", ") : "";
    const M = S.min, repos = M?.type === "repos", eff = M?.type === "effort";
    return `<div class="tete"><button class="rond" data-a="retour" aria-label="Quitter, la séance reste en mémoire">‹</button><div class="plein"><span class="doux">Exercice ${S.e + 1} sur ${S.logs.length}${S.legere ? " · version légère" : ""}</span></div><button class="puce" data-a="va" data-v="liste">Liste</button></div>
      <div class="barre"><i style="width:${tous.filter(q => q.ok).length / tous.length * 100}%"></i></div>
      ${figureDe(x.id) ? `<button class="scene" data-a="va" data-v="fiche/seance/${S.e}" data-anime="${esc(x.id)}" style="display:block;width:100%;padding:0" aria-label="Voir la fiche de l'exercice">${image(x.id, 0)}</button>` : ""}
      <div class="rang entre" style="margin-top:14px;align-items:flex-start"><h1 style="font-size:24px">${esc(x.name)}</h1><button class="puce" data-a="va" data-v="fiche/seance/${S.e}">Fiche</button></div>
      <p>${esc(x.how)}</p><p class="doux">${esc(x.notes)}</p>
      <div class="series" role="group" aria-label="Séries">${t.map((q, i) => `<button class="serie ${q.ok ? "ok" : ""} ${i === S.p ? "ici" : ""}" data-a="prise" data-v="${i}" aria-label="Série ${q.s + 1}${q.c ? " " + nomCote(q.c) : ""}${q.ok ? ", faite" : ""}">${q.s + 1}${q.c || ""}</button>`).join("")}</div>
      <div class="rang" style="margin-top:12px">${p.c ? `<span class="cote ${p.c}">${nomCote(p.c)}</span>` : ""}<b>Série ${p.s + 1} sur ${nb}</b></div>
      ${c ? `<div class="avis ${c.ton}">${esc(c.texte)}</div>` : ""}${deja ? `<p class="doux">La dernière fois (${date(d.date)}) : ${esc(deja)}</p>` : ""}
      ${sec ? "" : `<div class="champs ${avecKg ? "" : "un"}">${avecKg ? pas("kg", "Poids (kg)", p.kg, "decimal") : ""}${pas("reps", "Répétitions", p.reps, "numeric")}</div>${!avecKg && !ech ? `<button class="btn lien" data-a="aveckg">Ajouter une charge</button>` : ""}`}
      ${sec || ech ? "" : `<p class="lab">Effort de la série (RPE) : 7 = il te reste environ 3 répétitions</p><div class="six">${[5, 6, 7, 8, 9, 10].map(v => puce("rpe", v, v, p.rpe === v)).join("")}</div>`}
      <button class="btn lien" data-a="passer">Passer cet exercice</button>
      <div class="dock"><div>${repos ? `<div class="minuteur"><b data-min>–</b><div class="plein"><b style="font-size:16px;min-width:0">${M.cote ? "Change de côté" : "Repos"}</b><p class="doux">Ensuite : ${esc(x.name)}${p.c ? ", " + nomCote(p.c).toLowerCase() : ""}</p></div></div><div class="trois"><button class="btn sec" data-a="min" data-v="-15">−15 s</button><button class="btn sec" data-a="min" data-v="15">+15 s</button><button class="btn" data-a="finmin">C'est parti</button></div>`
        : eff ? `<div class="minuteur"><b data-min>–</b><div class="plein"><b style="font-size:16px;min-width:0">${p.c ? nomCote(p.c) : "Tiens bon"}</b><p class="doux">La série se valide toute seule à la fin</p></div></div><button class="btn sec" data-a="stopeffort">Arrêter</button>`
        : sec ? `<button class="btn" data-a="effort">Démarrer ${esc(p.reps)} s${p.c ? " · " + nomCote(p.c).toLowerCase() : ""}</button><button class="btn lien" data-a="valider">Valider sans minuteur</button>`
        : `<button class="btn" data-a="valider">${p.ok ? "Corriger la série" : "Série faite"}${p.c ? " · " + nomCote(p.c).toLowerCase() : ""}</button>`}</div></div>`;
  },
  liste() {
    const S = E.seance; if (!S) return ECRANS.accueil(); couleur(S.jour.color);
    return entete("Les exercices", "seance") + `<div class="carte">${S.jour.exercises.map((x, i) => { const n = S.logs[i].filter(p => p.ok).length, m = S.logs[i].length; return `<button class="ligne" data-a="aller" data-v="${i}">${vignette(x)}<span class="plein"><b>${esc(x.name)}</b><br><span class="doux">${n === m ? "✓ fait" : n ? `${n} sur ${m} séries` : dose(x)}${i === S.e ? " · en cours" : ""}</span></span></button>`; }).join("")}</div><button class="btn sec" data-a="terminer">Terminer la séance maintenant</button>`;
  },
  danse() {
    const f = tmp.d ||= { type: "Cours", min: 90, rpe: 5 };
    return entete("Noter de la danse") + `<p class="lab">Quoi ?</p><div class="puces">${["Cours", "Répétition", "Spectacle", "Autre"].map(v => puce("d.type", v, v, f.type === v)).join("")}</div>
      <p class="lab">Durée</p><div class="puces">${[30, 45, 60, 75, 90, 120, 180, 240].map(v => puce("d.min", v, v < 60 ? v + " min" : Math.floor(v / 60) + " h" + (v % 60 ? " " + v % 60 : ""), f.min === v)).join("")}</div>
      <p class="lab">Effort ressenti (0 = rien, 10 = maximum)</p>${echelle("d.rpe", f.rpe)}<div style="height:18px"></div><button class="btn" data-a="notedanse">Enregistrer</button>
      ${E.danse.length ? `<h2>Déjà noté</h2><div class="carte">${E.danse.slice(0, 14).map(d => `<div class="ligne"><span class="plein">${esc(d.type)} · ${d.min} min<br><span class="doux">${date(d.id, { weekday: "short", day: "numeric", month: "short" })} · effort ${d.rpe}/10</span></span><button class="rond" data-a="suppdanse" data-v="${d.id}" aria-label="Supprimer">×</button></div>`).join("")}</div>` : ""}`;
  },
  bilan() {
    const f = tmp.b ||= {};
    return entete("Bilan gauche / droite") + `<p class="doux">À faire échauffé, environ toutes les 4 semaines, toujours dans les mêmes conditions. Arrête un test s'il fait mal. Laisse vide ce que tu ne fais pas.</p>` + TESTS.map(t => `<div class="carte"><h3>${t.nom}</h3><p class="doux">${t.how}</p><div class="champs">${["G", "D"].map(c => `<div><label for="${t.id}${c}">${nomCote(c)} (${t.u})</label><input id="${t.id}${c}" data-b="${t.id}/${c}" inputmode="decimal" value="${esc(f[t.id]?.[c] ?? "")}"></div>`).join("")}</div></div>`).join("") + `<button class="btn" data-a="notebilan">Enregistrer le bilan</button>`;
  },
  suivi: () => ecranSuivi(),
  modifier(k) {
    const J = plan()[k]; if (!J || J.rest) return ECRANS.accueil(); couleur(J.color);
    const champ = (i, f, l, v, x = "") => `<div><label for="m${i}${f}">${l}</label><input id="m${i}${f}" data-m="${k}/${i}/${f}" value="${esc(v)}" ${x}></div>`;
    return entete("Modifier · " + esc(J.label), "jour/" + k) + `<p class="doux">Chaque changement est gardé tout de suite.</p>${champ("f", "focus", "Thème de la séance", J.focus)}` + J.exercises.map((x, i) => `<details class="carte" ${tmp.ouvert === x.id ? "open" : ""}><summary style="color:var(--texte);font-size:16px"><b>${esc(x.name)}</b> <span class="doux">${dose(x)}</span></summary>
      ${champ(i, "name", "Nom", x.name)}<div class="champs">${champ(i, "sets", "Séries", x.sets, 'inputmode="numeric"')}${champ(i, "reps", x.unit === "sec" ? "Secondes" : "Répétitions", x.reps, 'inputmode="numeric"')}${champ(i, "max", "Jusqu'à (facultatif)", x.max || "", 'inputmode="numeric"')}${champ(i, "repos", "Repos (s)", x.repos, 'inputmode="numeric"')}</div>
      <p class="lab">Compter</p><div class="puces">${puce("m.unit", `${k}/${i}/`, "En répétitions", x.unit !== "sec")}${puce("m.unit", `${k}/${i}/sec`, "En secondes", x.unit === "sec")}</div><div class="puces">${puce("m.cote", `${k}/${i}`, "Suivre gauche et droite", x.cote)}</div>
      <label for="t${i}">Matériel</label><select id="t${i}" data-m="${k}/${i}/tag">${["", ...new Set([PDC, HAL, CAB, ELA, "Machine", "Banc", "Marche", "Mat", SOU])].map(t => `<option ${t === (x.tag || "") ? "selected" : ""}>${t}</option>`).join("")}</select>
      ${champ(i, "how", "Comment faire", x.how || "")}${champ(i, "notes", "Notes", x.notes || "")}
      <div class="rang" style="margin-top:14px"><button class="puce" data-a="monte" data-v="${k}/${i}/-1" ${i ? "" : "disabled"}>↑ Monter</button><button class="puce" data-a="monte" data-v="${k}/${i}/1" ${i < J.exercises.length - 1 ? "" : "disabled"}>↓ Descendre</button><button class="puce" data-a="suppex" data-v="${k}/${i}" style="color:#FF9A9A">Retirer</button></div></details>`).join("") + `<button class="btn sec" data-a="ajout" data-v="${k}">Ajouter un exercice</button><button class="btn" data-a="retour" data-v="jour/${k}" style="margin-top:10px">Terminé</button>`;
  },
  reglages() {
    const r = E.reglages;
    return `<h1>Réglages</h1><p class="lab">Ton côté le plus faible (il passe en premier)</p><div class="puces">${["G", "D"].map(c => puce("faible", c, nomCote(c), r.faible === c)).join("")}${puce("faible", "", "Je ne sais pas", !r.faible)}</div>
      <p class="lab">Son du minuteur</p><div class="puces">${puce("son", "1", "Activé", r.son)}${puce("son", "", "Coupé", !r.son)}</div>
      <h2>Modifier le programme</h2><div class="carte">${["Physio", "Bloc", ...JOURS.filter(k => !plan()[k].rest)].map(k => `<button class="ligne" data-a="va" data-v="modifier/${k}"><span class="plein"><b>${esc(plan()[k].label)}</b><br><span class="doux">${esc(plan()[k].focus)}</span></span>›</button>`).join("")}</div>${E.plan ? `<button class="btn lien" data-a="origine">Remettre le programme d'origine</button>` : ""}
      <h2>Tes données</h2><p class="doux">Elles restent dans ce téléphone, personne d'autre ne les voit. Fais une sauvegarde de temps en temps : si tu supprimes l'appli, elles partent avec.</p><button class="btn sec" data-a="exporter">Sauvegarder mes données</button><button class="btn sec" data-a="importer">Reprendre une sauvegarde</button><input type="file" id="fichier" accept=".json,application/json" hidden>
      <h2>Partager</h2><p class="doux">La personne reçoit l'appli avec le programme de départ, jamais ton suivi.</p><button class="btn sec" data-a="partager">Partager l'appli</button>
      <h2>Bon à savoir</h2><p class="doux">Les conseils sont des calculs simples à partir de ce que tu notes. Ils ne remplacent ni ta physio, ni ton ressenti. Le minuteur sonne si l'appli est ouverte à l'écran ; écran verrouillé, il continue de compter mais ne peut pas sonner.</p><button class="btn rouge" data-a="effacer">Tout effacer</button>`;
  },
};
const pas = (f, l, v, mode) => `<div><label for="p${f}">${l}</label><div class="pas"><button data-a="pas" data-v="${f}/-1" aria-label="Moins">−</button><input id="p${f}" data-p="${f}" inputmode="${mode}" value="${esc(v)}" placeholder="–" autocomplete="off"><button data-a="pas" data-v="${f}/1" aria-label="Plus">+</button></div></div>`;
function fiche(x) {
  const F = FICHES[x.id], G = figureDe(x.id), pts = t => `<ul class="pts">${t.map(p => `<li>${p}</li>`).join("")}</ul>`;
  return (G ? `<div class="scene" data-anime="${esc(x.id)}">${image(x.id, 0)}</div><div class="deux"><figure>${image(x.id, 0)}<figcaption>Départ</figcaption></figure><figure>${image(x.id, 1)}<figcaption>Position clé</figcaption></figure></div><div class="legende"><span><i></i>Travaille ou s'étire : ${G.m.map(m => MUSCLES[m]).join(", ")}</span></div>` : "")
    + `<p>${esc(x.how)}</p><p class="doux">${dose(x)}${x.notes ? " · " + esc(x.notes) : ""}${x.tag ? " · " + esc(x.tag) : ""}</p>`
    + (F ? `<div class="carte"><h3>Pourquoi, quand on danse</h3><p>${F.p}</p></div><div class="carte"><h3>À sentir et à tenir</h3>${pts(F.c)}</div><div class="carte"><h3>À éviter</h3>${pts(F.e)}</div><div class="carte"><h3>Plus facile</h3><p>${F.f}</p><h3 style="margin-top:14px">Plus dur</h3><p>${F.d}</p></div>` : "")
    + `<a class="btn sec" style="text-decoration:none;margin-bottom:10px" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query=${encodeURIComponent(x.name + " exercice technique")}">Chercher une vidéo</a>`;
}
function ecranFin(S) {
  const f = S.fin, faites = S.logs.flat().filter(p => p.ok).length, reste = S.jour.exercises.filter((_, i) => S.logs[i].some(p => !p.ok));
  const leger = ["Physio"].includes(S.day);
  return `<h1>${faites ? "Bien joué" : "Séance vide"}</h1><p class="doux">${esc(S.jour.focus)}</p><div class="tuiles" style="margin:16px 0"><div class="tuile"><b class="num">${f.min}</b><span>minutes</span></div><div class="tuile"><b class="num">${faites}</b><span>séries faites</span></div><div class="tuile"><b class="num">${S.jour.exercises.length - reste.length}/${S.jour.exercises.length}</b><span>exercices</span></div></div>
    ${reste.length ? `<div class="avis">Pas fini : ${reste.map(x => esc(x.name)).join(", ")}.<button class="btn sec" style="margin-top:10px" data-a="reprendre">Y revenir</button></div>` : ""}
    <p class="lab">Durée (minutes)</p><div class="champs un">${`<div class="pas"><button data-a="duree" data-v="-5" aria-label="Moins">−</button><input data-fin="min" inputmode="numeric" value="${f.min}" aria-label="Durée en minutes"><button data-a="duree" data-v="5" aria-label="Plus">+</button></div>`}</div>
    ${leger ? "" : `<p class="lab">Effort de toute la séance (0 = rien, 10 = maximum)</p>${echelle("fin.rpe", f.rpe)}`}<p class="lab">Douleur pendant ou après</p>${echelle("fin.d", f.d)}
    ${f.d ? `<div class="puces">${ZONES.map(z => puce("fin.z", z, z, f.z === z)).join("")}</div><div class="puces">${["G", "D"].map(c => puce("fin.c", c, nomCote(c), f.c === c)).join("")}</div>` : ""}
    <label for="note">Une note pour toi ou ta physio</label><textarea id="note" data-fin="note" maxlength="500">${esc(f.note)}</textarea><div style="height:14px"></div>
    <button class="btn" data-a="enregistrer" ${faites ? "" : "disabled"}>Enregistrer</button><button class="btn lien" data-a="abandon">Ne pas garder cette séance</button>`;
}

/* ---- suivi ---- */
function barres(sem) {
  const L = 340, H = 150, m = Math.max(100, ...sem.map(s => s.salle + s.danse)), l = L / sem.length, y = v => v / m * (H - 26);
  return `<svg class="graphe" viewBox="0 -14 ${L} ${H + 14}" role="img" aria-label="Charge des huit dernières semaines"><path d="M0 ${H - 20}H${L}" stroke="#332B49"/>${sem.map((s, i) => {
    const x = i * l + l / 2 - 11, a = y(s.salle), b = y(s.danse), sol = H - 20, cap = (h, y0, c) => h > 0 ? `<path d="M${x} ${y0}v${-Math.max(0, h - 4)}q0-4 4-4h14q4 0 4 4v${Math.max(0, h - 4)}z" fill="${c}"/>` : "";
    return `<g data-a="sem" data-v="${i}" role="button" tabindex="0" aria-label="Semaine du ${date(s.de)}"><rect x="${i * l}" y="-14" width="${l}" height="${H + 14}" fill="transparent"/>${a && b ? `<rect x="${x}" y="${sol - a}" width="22" height="${a}" fill="var(--salle)"/>` : cap(a, sol, "var(--salle)")}${cap(b, sol - a - (a && b ? 2 : 0), "var(--danse)")}${tmp.sem === i ? `<path d="M${x} ${sol + 3}h22" stroke="#F3F0FA" stroke-width="2"/>` : ""}<text x="${x + 11}" y="${H - 4}" text-anchor="middle">${new Date(s.de).getDate()}/${new Date(s.de).getMonth() + 1}</text></g>`;
  }).join("")}</svg>`;
}
function courbe(pts, series, u) {
  const L = 340, H = 150, vals = series.flatMap(s => s.v).filter(v => v !== null), mx = Math.max(...vals), mn = Math.min(...vals), et = mx - mn || mx * .2 || 1, y = v => 14 + (mx - v) / et * 96, x = i => pts.length < 2 ? L / 2 : 14 + i * (L - 60) / (pts.length - 1);
  return `<svg class="graphe" viewBox="0 0 ${L} ${H}" role="img" aria-label="Progression">${[mx, mn].map(v => `<path d="M0 ${y(v)}H${L - 34}" stroke="#332B49"/><text x="${L}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join("")}${series.map(s => `<path fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round" d="${s.v.map((v, i) => v === null ? "" : `${i && s.v[i - 1] !== null ? "L" : "M"}${r1(x(i))} ${r1(y(v))}`).join("")}"/>${s.v.map((v, i) => v === null ? "" : `<circle cx="${r1(x(i))}" cy="${r1(y(v))}" r="4.500" fill="${s.c}" stroke="#1A1626" stroke-width="2"/>`).join("")}`).join("")}
    ${pts.map((p, i) => `<rect data-a="pt" data-v="${i}" x="${r1(x(i) - (pts.length < 2 ? 60 : Math.max(11, (L - 60) / (pts.length - 1) / 2)))}" y="0" width="${r1(pts.length < 2 ? 120 : Math.max(22, (L - 60) / (pts.length - 1)))}" height="${H}" fill="transparent"/>`).join("")}<text x="0" y="${H - 6}">${date(pts[0].t)}</text>${pts.length > 1 ? `<text x="${L - 34}" y="${H - 6}" text-anchor="end">${date(pts[pts.length - 1].t)}</text>` : ""}</svg>`;
}
const table = (t, l) => `<details><summary>Voir les chiffres</summary><table><tr>${t.map(x => `<th>${x}</th>`).join("")}</tr>${l.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</table></details>`;
const cle = t => `<div class="cle">${t.map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join("")}</div>`;
const deuxCotes = (g, d, u) => { const m = Math.max(g, d) || 1; return `<div class="gd"><span>G</span><span class="b" style="width:${g / m * 100}%;background:var(--g)"></span><span class="num">${fmt(g)} ${u}</span><span>D</span><span class="b" style="width:${d / m * 100}%;background:var(--d)"></span><span class="num">${fmt(d)} ${u}</span></div>`; };
function ecranSuivi() {
  const sem = semaines(E.histo, E.danse, 8, Date.now()), ici = sem[7], av = avisCharge(sem); let h = `<h1>Suivi</h1>`;
  if (!E.histo.length && !E.danse.length && !E.bilans.length) return h + `<div class="carte"><h3>Rien à montrer pour l'instant</h3><p class="doux">Après ta première séance, tu verras ici ta charge de la semaine, tes progrès et l'écart entre tes deux côtés.</p></div><button class="btn sec" data-a="va" data-v="bilan">Commencer par le bilan gauche / droite</button>`;
  const prevues = JOURS.filter(k => !plan()[k].rest).length;
  h += `<h2>Cette semaine</h2><div class="tuiles"><div class="tuile"><b class="num">${ici.seances}/${prevues}</b><span>séances</span></div><div class="tuile"><b class="num">${fmt(ici.minDanse / 60)} h</b><span>de danse</span></div><div class="tuile"><b class="num">${ici.salle + ici.danse}</b><span>charge</span></div></div>`;
  if (av) h += `<div class="avis moins">${av}</div>`;
  const s = sem[tmp.sem ?? 7];
  h += `<div class="carte"><h3>Charge par semaine</h3><p class="doux">Durée × effort, en salle et en danse. Touche une barre pour le détail.</p>${barres(sem)}${cle([["var(--salle)", "Salle"], ["var(--danse)", "Danse"]])}<p class="num">Semaine du ${date(s.de)} : salle ${s.salle}, danse ${s.danse}, total ${s.salle + s.danse}</p>${table(["Semaine", "Séances", "Salle", "Danse"], sem.map(x => [date(x.de), x.seances, x.salle, x.danse]))}</div>`;
  /* progression d'un exercice */
  const suivis = [], noms = {}; E.histo.forEach(x => x.exercises.forEach(e => { if (e.repos && e.sets.length && !noms[e.id]) { noms[e.id] = e; suivis.push(e.id); } }));
  if (suivis.length) {
    const id = suivis.includes(tmp.ex) ? tmp.ex : suivis[0], pts = E.histo.filter(x => x.exercises.some(e => e.id === id && e.sets.length)).slice(0, 16).reverse().map(x => ({ t: x.id, s: x.exercises.find(e => e.id === id).sets }));
    const kg = pts.some(p => p.s.some(q => num(q.kg))), u = kg ? "kg" : noms[id].unit === "sec" ? "s" : "reps", c2 = pts.some(p => p.s.some(q => q.c));
    const series = c2 ? [["G", "var(--g)"], ["D", "var(--d)"]].map(([c, col]) => ({ c: col, n: nomCote(c), v: pts.map(p => meilleur(p.s, c, kg)) })) : [{ c: "var(--salle)", n: noms[id].name, v: pts.map(p => meilleur(p.s, null, kg)) }], k = Math.min(tmp.pt ?? pts.length - 1, pts.length - 1);
    h += `<div class="carte"><h3>Progression</h3><label for="choix">Exercice</label><select id="choix" data-ex>${suivis.map(i => `<option value="${esc(i)}" ${i === id ? "selected" : ""}>${esc(noms[i].name)}</option>`).join("")}</select><p class="doux">${kg ? "Charge la plus lourde de chaque séance, en kg" : u === "s" ? "Temps le plus long, en secondes" : "Meilleure série, en répétitions"}</p>${courbe(pts, series, u)}${c2 ? cle(series.map(s => [s.c, s.n])) : ""}<p class="num">${date(pts[k].t)} : ${series.map(s => s.v[k] === null ? "" : (c2 ? s.n.toLowerCase() + " " : "") + fmt(s.v[k]) + " " + u).filter(Boolean).join(", ")}</p>${table(["Date", ...(c2 ? ["Gauche", "Droite"] : [u])], pts.map((p, i) => [date(p.t), ...series.map(s => s.v[i] === null ? "–" : fmt(s.v[i]))]))}</div>`;
    const cotes = suivis.map(i => { const d = derniere(E.histo, i), g = travail(d.sets, "G"), r = travail(d.sets, "D"); return g && r ? { n: d.name, g, r, e: ecart(g, r), u: d.sets.some(q => num(q.kg)) ? "kg·reps" : d.unit === "sec" ? "s" : "reps" } : null; }).filter(Boolean).sort((a, b) => b.e - a.e);
    if (cotes.length) h += `<div class="carte"><h3>Gauche et droite</h3><p class="doux">Travail moyen par série, à la dernière séance. Les plus gros écarts d'abord.</p>${cotes.slice(0, 6).map(c => `<div style="margin-top:14px"><div class="rang entre"><b>${esc(c.n)}</b><span class="num">${c.e ? "écart " + c.e + " %" : "égal"}</span></div>${deuxCotes(c.g, c.r, c.u)}</div>`).join("")}</div>`;
  }
  const B = E.bilans[0], A = E.bilans[1];
  h += `<div class="carte"><h3>Bilan</h3>${B ? `<p class="doux">Fait le ${date(B.id, { day: "numeric", month: "long" })}${A ? `, comparé au ${date(A.id, { day: "numeric", month: "long" })}` : ""}</p>` + TESTS.filter(t => B.r[t.id]).map(t => { const x = B.r[t.id], a = A?.r[t.id], dif = c => a && x[c] != null && a[c] != null ? `${nomCote(c)} ${x[c] - a[c] >= 0 ? "+" : "−"}${fmt(Math.abs(x[c] - a[c]))}` : ""; return `<div style="margin-top:14px"><div class="rang entre"><b>${t.nom}</b><span class="num">${x.G != null && x.D != null ? (ecart(x.G, x.D) ? "écart " + ecart(x.G, x.D) + " %" : "égal") : ""}</span></div>${deuxCotes(x.G ?? 0, x.D ?? 0, t.u)}<p class="doux num">${["G", "D"].map(dif).filter(Boolean).join(" · ")}</p></div>`; }).join("") : `<p class="doux">Cinq mesures de chaque côté, pour voir ce qui revient.</p>`}<button class="btn sec" style="margin-top:12px" data-a="va" data-v="bilan">Faire un bilan</button></div>`;
  const dl = E.histo.flatMap(x => [x.avant?.d ? { t: x.id, d: x.avant.d, z: x.avant.z, c: x.avant.c, q: "avant" } : null, x.douleur ? { t: x.id, d: x.douleur, z: x.zone, c: x.cote, q: "pendant ou après" } : null]).filter(Boolean).slice(0, 8);
  if (dl.length) h += `<div class="carte"><h3>Douleurs notées</h3>${dl.map(d => `<div class="ligne"><b class="num" style="width:48px">${d.d}/10</b><span class="plein">${esc([d.z || "Zone non précisée", d.c ? nomCote(d.c).toLowerCase() : ""].filter(Boolean).join(", "))}<br><span class="doux">${date(d.t)}, ${d.q} la séance</span></span></div>`).join("")}</div>`;
  h += `<button class="btn sec" data-a="physio">Envoyer un résumé à ma physio</button>`;
  if (E.histo.length) h += `<h2>Séances</h2>${E.histo.slice(0, tmp.plus ? 500 : 12).map(x => `<details class="carte"><summary style="color:var(--texte);font-size:16px"><b>${esc(x.focus)}</b><br><span class="doux">${date(x.id, { weekday: "long", day: "numeric", month: "long" })} · ${x.min} min${x.rpe ? " · effort " + x.rpe + "/10" : ""}${x.legere ? " · légère" : ""}</span></summary>${x.exercises.filter(e => e.sets.length).map(e => `<p><b>${esc(e.name)}</b><br><span class="doux num">${e.sets.map(q => (q.c ? q.c + " " : "") + (num(q.kg) ? fmt(num(q.kg)) + " kg × " : "") + esc(q.reps) + (e.unit === "sec" ? " s" : "") + (q.rpe ? " (RPE " + q.rpe + ")" : "")).join(" · ")}</span></p>`).join("")}${x.note ? `<p>« ${esc(x.note)} »</p>` : ""}<button class="btn lien" data-a="suppseance" data-v="${x.id}">Supprimer cette séance</button></details>`).join("")}${E.histo.length > 12 && !tmp.plus ? `<button class="btn lien" data-a="plus">Voir toutes les séances</button>` : ""}`;
  return h;
}
function resumePhysio() {
  const de = Date.now() - 28 * JOUR_MS, H = E.histo.filter(h => h.id >= de), sem = semaines(E.histo, E.danse, 4, Date.now()), l = [`Résumé des 4 dernières semaines (${date(de)} au ${date(Date.now())})`, "", "Charge par semaine (minutes × effort) :"];
  sem.forEach(s => l.push(`- semaine du ${date(s.de)} : ${s.seances} séances, salle ${s.salle}, danse ${s.danse} (${fmt(s.minDanse / 60)} h)`));
  const D = H.filter(h => h.douleur || h.avant?.d); l.push("", D.length ? "Douleurs :" : "Aucune douleur notée.");
  D.forEach(h => l.push(`- ${date(h.id)}, ${h.focus} : avant ${h.avant?.d || 0}/10${h.avant?.z ? ` (${h.avant.z}${h.avant.c ? " " + nomCote(h.avant.c).toLowerCase() : ""})` : ""}, pendant ou après ${h.douleur || 0}/10${h.zone ? ` (${h.zone}${h.cote ? " " + nomCote(h.cote).toLowerCase() : ""})` : ""}${h.note ? ` : ${h.note}` : ""}`));
  const B = E.bilans[0]; if (B) { l.push("", `Bilan du ${date(B.id)} (gauche / droite) :`); TESTS.forEach(t => { const x = B.r[t.id]; if (x) l.push(`- ${t.nom} : ${x.G == null ? "–" : fmt(x.G)} / ${x.D == null ? "–" : fmt(x.D)} ${t.u}`); }); }
  return l.join("\n");
}

/* ---- minuteur : il vise une heure de fin, donc la veille du téléphone ne le fausse pas ---- */
let audio, der = null, verrou = null;
function reveille() { try { if (navigator.audioSession) navigator.audioSession.type = "transient"; audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== "running") audio.resume(); } catch {} }
function bip(f, d = .12) { if (!E.reglages.son || !audio) return; try { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.4, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d + .02); } catch {} }
async function eveil() { try { if (E.seance && !document.hidden && navigator.wakeLock && !verrou) { verrou = await navigator.wakeLock.request("screen"); verrou.addEventListener("release", () => { verrou = null; }); } else if (!E.seance && verrou) await verrou.release(); } catch {} }
function battre() {
  const M = E.seance?.min; if (!M) { der = null; return; }
  const r = Math.ceil((M.fin - Date.now()) / 1000), el = $("[data-min]");
  if (r > 0) { if (el) el.textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`; if (r !== der && r <= 3 && der !== null) bip(660); der = r; return; }
  E.seance.min = null; der = null; bip(990, .45); if (navigator.vibrate) navigator.vibrate([200, 80, 200]);
  if (M.type === "effort") valider(); else { garde(); if (location.hash === "#seance") rendre(); }
}
setInterval(battre, 200);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { eveil(); battre(); } });

/* ---- séance ---- */
function lancer(k, legere) {
  const jour = copie(plan()[k]); jour.exercises = jour.exercises.filter(x => x.sets > 0); if (!jour.exercises.length) return dire("Cette séance n'a pas d'exercice.");
  const f = E.reglages.faible || "G";
  const logs = jour.exercises.map(x => { const t = prises(x, f, legere), d = derniere(E.histo, x.id), c = conseil(x, d, FICHES[x.id]); t.forEach(p => { const m = d && d.sets.find(q => q.c === p.c && num(q.kg)); if (m) p.kg = c && !legere && c.kg !== null ? c.kg : num(m.kg); if (c && !legere) p.reps = c.reps; }); return t; });
  E.seance = { day: k, jour, debut: Date.now(), legere, avant: tmp.f || null, logs, e: 0, p: 0, min: null, fin: null, kg: {} }; tmp.f = null; garde(); eveil(); retour("seance");
}
function finir(S) { S.min = null; S.fin = { min: Math.max(1, Math.min(240, Math.round((Date.now() - S.debut) / 6e4))), rpe: S.day === "Physio" ? 2 : null, d: 0, z: null, c: null, note: "" }; }
function valider() {
  const S = E.seance; if (!S || S.fin) return; const x = S.jour.exercises[S.e], t = S.logs[S.e], p = t[S.p], neuf = !p.ok; p.ok = true;
  if (neuf && p.kg !== "") t.forEach((q, i) => { if (i > S.p && !q.ok && (q.c === p.c || q.kg === "")) q.kg = p.kg; });
  const n = suivante(S.logs, S.e, S.p);
  if (!n) finir(S); else { const [e, i] = n, q = S.logs[e][i], sec = neuf ? reposApres(x, { e: S.e, s: p.s }, [e, i, q.s]) : 0; S.min = sec ? { type: "repos", fin: Date.now() + sec * 1000, cote: e === S.e && q.s === p.s } : null; S.e = e; S.p = i; }
  garde(); if (location.hash === "#seance") rendre(!!S.fin || n[1] === 0);
}
const chercheDraft = () => E.seance && E.seance.logs[E.seance.e][E.seance.p];
const partage = async (d, repli) => { try { if (navigator.share && (!d.files || navigator.canShare?.(d))) { await navigator.share(d); return; } } catch (e) { if (e.name === "AbortError") return; } repli(); };
const copier = async (t, ok) => { try { await navigator.clipboard.writeText(t); dire(ok); } catch { dire("Copie refusée par le navigateur."); } };

/* ---- actions ---- */
const A = {
  va: v => va(v), retour: v => retour(v || ""), aide: () => { E.reglages.aide = true; garde(); rendre(); },
  commencer: k => { if (E.seance && !confirm("Une séance est déjà en cours. La remplacer ?")) return; tmp.f = null; k === "Physio" || k === "Bloc" ? lancer(k, false) : va("forme/" + k); },
  lancer: v => { const [k, l] = v.split("/"); lancer(k, l === "1"); },
  "f.e": v => { tmp.f.e = +v; rendre(); }, "f.d": v => { tmp.f.d = +v; rendre(); }, "f.z": v => { tmp.f.z = v; rendre(); }, "f.c": v => { tmp.f.c = v; rendre(); },
  prise: v => { E.seance.p = +v; E.seance.min = null; garde(); rendre(); },
  pas: v => { const [f, s] = v.split("/"), p = chercheDraft(), a = num(p[f]) ?? 0; p[f] = Math.max(0, a + +s); garde(); rendre(); },
  aveckg: () => { (E.seance.kg ||= {})[E.seance.e] = 1; garde(); rendre(); },
  rpe: v => { const p = chercheDraft(); p.rpe = p.rpe === +v ? null : +v; garde(); rendre(); },
  valider, effort: () => { const p = chercheDraft(); E.seance.min = { type: "effort", fin: Date.now() + (num(p.reps) || 30) * 1000 }; garde(); rendre(); },
  stopeffort: () => { E.seance.min = null; garde(); rendre(); }, finmin: () => { E.seance.min = null; garde(); rendre(); },
  min: v => { const M = E.seance.min; if (M) { M.fin += v * 1000; garde(); battre(); } },
  passer: () => { const S = E.seance, n = S.logs.findIndex((t, i) => i > S.e && t.some(p => !p.ok)); S.min = null; if (n < 0) finir(S); else { S.e = n; S.p = S.logs[n].findIndex(p => !p.ok); } garde(); rendre(true); },
  aller: v => { const S = E.seance; S.e = +v; S.p = Math.max(0, S.logs[S.e].findIndex(p => !p.ok)); S.min = null; S.fin = null; garde(); retour("seance"); },
  terminer: () => { finir(E.seance); garde(); retour("seance"); },
  reprendre: () => { const S = E.seance; S.fin = null; S.e = S.logs.findIndex(t => t.some(p => !p.ok)); S.p = S.logs[S.e].findIndex(p => !p.ok); garde(); rendre(true); },
  abandon: () => { if (confirm("Abandonner cette séance ? Ce que tu as noté sera perdu.")) { E.seance = null; garde(); eveil(); retour(""); } },
  duree: v => { const f = E.seance.fin; f.min = Math.max(1, (num(f.min) || 0) + +v); garde(); rendre(); },
  "fin.rpe": v => { E.seance.fin.rpe = +v; garde(); rendre(); }, "fin.d": v => { E.seance.fin.d = +v; garde(); rendre(); }, "fin.z": v => { E.seance.fin.z = v; garde(); rendre(); }, "fin.c": v => { E.seance.fin.c = v; garde(); rendre(); },
  enregistrer: () => {
    const S = E.seance, f = S.fin;
    if (f.rpe === null) return dire("Note l'effort de la séance avant d'enregistrer.");
    E.histo.unshift({ id: S.debut, day: S.day, label: S.jour.label, focus: S.jour.focus, color: S.jour.color, min: num(f.min) || 1, rpe: f.rpe, douleur: f.d, zone: f.d ? f.z : null, cote: f.d ? f.c : null, note: f.note.trim(), avant: S.avant, legere: S.legere,
      exercises: S.jour.exercises.map((x, i) => ({ id: x.id, name: x.name, unit: x.unit, repos: x.repos, sets: S.logs[i].filter(p => p.ok).map(({ s, c, kg, reps, rpe }) => ({ s, c, kg, reps, rpe })) })) });
    E.seance = null; garde(); eveil(); dire("Séance enregistrée"); retour("");
  },
  "d.type": v => { tmp.d.type = v; rendre(); }, "d.min": v => { tmp.d.min = +v; rendre(); }, "d.rpe": v => { tmp.d.rpe = +v; rendre(); },
  notedanse: () => { E.danse.unshift({ id: Date.now(), ...tmp.d }); tmp.d = null; garde(); dire("C'est noté"); retour(""); },
  suppdanse: v => { E.danse = E.danse.filter(d => d.id !== +v); garde(); rendre(); },
  notebilan: () => { const r = {}; for (const t of TESTS) { const x = tmp.b[t.id] || {}, g = num(x.G), d = num(x.D); if (g !== null || d !== null) r[t.id] = { G: g, D: d }; } if (!Object.keys(r).length) return dire("Remplis au moins une mesure."); E.bilans.unshift({ id: Date.now(), r }); tmp.b = null; garde(); dire("Bilan enregistré"); retour("suivi"); },
  sem: v => { tmp.sem = +v; rendre(); }, pt: v => { tmp.pt = +v; rendre(); }, plus: () => { tmp.plus = true; rendre(); },
  suppseance: v => { if (confirm("Supprimer cette séance du suivi ?")) { E.histo = E.histo.filter(h => h.id !== +v); garde(); rendre(); } },
  physio: () => { const t = resumePhysio(); partage({ text: t }, () => copier(t, "Résumé copié : colle-le dans un message.")); },
  "m.unit": v => { const [k, i, u] = v.split("/"), x = modifiable()[k].exercises[i]; tmp.ouvert = x.id; if (u) { x.unit = u; delete x.max; } else delete x.unit; garde(); rendre(); },
  "m.cote": v => { const [k, i] = v.split("/"), x = modifiable()[k].exercises[i]; tmp.ouvert = x.id; x.cote = !x.cote; garde(); rendre(); },
  monte: v => { const [k, i, s] = v.split("/").map((x, n) => n ? +x : x), t = modifiable()[k].exercises; if (t[i + s]) { [t[i], t[i + s]] = [t[i + s], t[i]]; tmp.ouvert = t[i + s].id; garde(); rendre(); } },
  suppex: v => { const [k, i] = v.split("/"); if (confirm("Retirer cet exercice ? Ton historique est gardé.")) { modifiable()[k].exercises.splice(+i, 1); garde(); rendre(); } },
  ajout: k => { const id = "ex_" + Date.now(); modifiable()[k].exercises.push({ id, name: "Nouvel exercice", sets: 3, reps: 10, tag: PDC, how: "", notes: "", repos: 90 }); tmp.ouvert = id; garde(); rendre(); },
  origine: () => { if (confirm("Remettre le programme d'origine ? Tes modifications et ton bloc physio seront perdus, pas ton historique.")) { E.plan = null; garde(); rendre(); } },
  faible: v => { E.reglages.faible = v || null; garde(); rendre(); }, son: v => { E.reglages.son = !!v; garde(); rendre(); if (v) bip(880); },
  exporter: () => { const f = new File([JSON.stringify(E)], `dance-training-${new Date().toISOString().slice(0, 10)}.json`, { type: "application/json" }); partage({ files: [f] }, () => { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }); },
  importer: () => $("#fichier").click(),
  partager: () => { const url = location.href.split("#")[0]; partage({ title: "Dance Training", url }, () => copier(url, "Lien copié")); },
  effacer: () => { if (confirm("Effacer tout ton suivi et tes réglages ? C'est définitif.")) { E = copie(VIDE); garde(); eveil(); retour(""); dire("Tout est effacé"); } },
};
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; reveille(); if (Object.hasOwn(A, b.dataset.a)) A[b.dataset.a](b.dataset.v ?? ""); });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("g[data-a]")) A[e.target.dataset.a](e.target.dataset.v); });
document.addEventListener("input", e => {
  const t = e.target, d = t.dataset;
  if (d.p) { const p = chercheDraft(); if (p) { p[d.p] = num(t.value) === null ? "" : num(t.value); garde(); } }
  else if (d.fin) { E.seance.fin[d.fin] = d.fin === "min" ? num(t.value) || 1 : t.value; garde(); }
  else if (d.b) { const [i, c] = d.b.split("/"); (tmp.b[i] ||= {})[c] = t.value; }
  else if (d.m) {
    const [k, i, f] = d.m.split("/"), J = modifiable()[k];
    if (f === "focus") J.focus = t.value; else { const x = J.exercises[+i], n = num(t.value); if (f === "max") { if (n) x.max = Math.round(n); else delete x.max; } else x[f] = ["sets", "reps", "repos"].includes(f) ? Math.min(f === "sets" ? 12 : 999, Math.round(n ?? 0)) : t.value; }
    garde();
  }
});
document.addEventListener("change", async e => {
  if (e.target.matches("[data-ex]")) { tmp.ex = e.target.value; tmp.pt = undefined; rendre(); }
  if (e.target.id === "fichier" && e.target.files[0]) {
    try { const o = JSON.parse(await e.target.files[0].text()); if (!verifieSauvegarde(o)) throw 0; if (!confirm(`Reprendre cette sauvegarde (${o.histo.length} séances) ? Elle remplace ce qui est dans ce téléphone.`)) return; E = { ...copie(VIDE), ...o, seance: null, reglages: { ...VIDE.reglages, ...o.reglages } }; garde(); rendre(); dire("Sauvegarde reprise"); }
    catch { dire("Ce fichier n'est pas une sauvegarde de l'appli."); }
  }
});
rendre(true); eveil();
navigator.storage?.persist?.().catch(() => {});
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
