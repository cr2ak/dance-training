"use strict";
/* Le programme d'origine (noms, séries, répétitions, consignes : inchangés).
   Ajouts : max = haut de la fourchette notée dans les consignes ; cote = suivi gauche / droite ;
   repos = secondes entre deux séries. */
const PDC = "Poids du corps", HAL = "Haltères", CAB = "Câble", ELA = "Élastique", SOU = "Souplesse";
const X = (id, name, sets, reps, tag, how, notes, plus) => ({ id, name, sets, reps, tag, how, notes, repos: 90, ...plus });
const ECH = { repos: 0 }, COTE = { cote: true };

const PROGRAMME = {
  Physio: { label: "Échauffement matin", focus: "Avant les cours · environ 10 min", emoji: "🌅", color: "#FB923C", exercises: [
    X("wm1", "Marche active / course sur place", 1, 60, PDC, "Allure légère, appui sur tout le pied, pour monter en température.", "1 min", { unit: "sec", ...ECH }),
    X("wm2", "Cercles de chevilles", 1, 10, PDC, "Debout sur une jambe ou assis, grands cercles lents avec le pied.", "10 par sens et par pied", ECH),
    X("wm3", "Relevés de talons", 2, 15, PDC, "Monte sur les pointes, descente lente et contrôlée.", "Activation des mollets", ECH),
    X("wm4", "Cercles de hanches", 1, 10, PDC, "Grands cercles de genou, dans les deux sens.", "10 par sens et par jambe", ECH),
    X("wm5", "Marche latérale avec élastique", 1, 10, ELA, "Élastique au-dessus des genoux, pas latéraux en gardant les genoux ouverts.", "10 par côté · activation des fessiers", ECH),
    X("wm6", "Squats poids du corps", 1, 10, PDC, "Descente contrôlée, genoux dans l'axe des pieds, poids sur tout le pied.", "Sans saut", ECH),
    X("wm7", "Équilibre unipodal", 1, 30, PDC, "Sur une jambe, bassin à niveau, poids réparti sur tout le pied.", "30 s par jambe", { unit: "sec", ...ECH, ...COTE }),
    X("wm8", "Balancés de jambe", 1, 10, PDC, "Avant/arrière puis latéral, en gardant le buste stable.", "10 par jambe et par direction", ECH),
    X("wm9", "Roulé de colonne", 1, 8, PDC, "Debout, déroule le dos vertèbre par vertèbre vers le bas, puis remonte lentement.", "Mobilité de la colonne", ECH),
  ] },
  Bloc: { label: "Bloc physio", focus: "Les exercices donnés par ta physio", emoji: "🌿", color: "#6EE7B7", exercises: [] },
  Monday: { label: "Lundi", focus: "Haut du corps + épaules", emoji: "💪", color: "#C084FC", exercises: [
    X("wu3", "Cercles d'épaules", 1, 20, PDC, "Grands cercles lents, épaules loin des oreilles.", "Échauffement", ECH),
    X("wu2", "Thread the needle", 1, 8, "Mat", "À quatre pattes, passe un bras sous le buste en rotation, puis ouvre vers le plafond.", "Échauffement · 8 par côté", ECH),
    X("m1", "Push-up lent", 3, 10, PDC, "Corps gainé en planche, descente en 3 s, omoplates stables.", "Contrôle scapulaire"),
    X("m2", "Développé haltères", 3, 10, HAL, "Allongé sur le banc, pousse les haltères au-dessus de la poitrine et contrôle la descente.", "Charge modérée"),
    X("th3", "Rowing buste appuyé", 3, 12, HAL, "Poitrine sur banc incliné à 45°, tire les haltères vers les hanches.", "Dos sans compensation lombaire"),
    X("th1", "Tirage vertical", 3, 10, CAB, "Assis, tire la barre vers le haut de la poitrine, épaules basses.", "Grands dorsaux"),
    X("m5", "Face pull", 3, 15, CAB, "Corde à hauteur du visage, tire vers le front en ouvrant les coudes.", "Coiffe des rotateurs"),
    X("m6", "Rotation externe câble", 3, 15, CAB, "Coude collé au corps à 90°, ouvre l'avant-bras vers l'extérieur.", "Protection de l'épaule", COTE),
  ] },
  Tuesday: { label: "Mardi", focus: "Jambes (séance principale)", emoji: "🦵", color: "#F472B6", exercises: [
    X("wu4", "Cercles de hanches", 1, 15, PDC, "Grands cercles de genou, dans les deux sens.", "Échauffement · par jambe", ECH),
    X("lp1", "Presse à cuisses unilatérale", 3, 8, "Machine", "Un pied au centre du plateau, descends en 3 s, genou dans l'axe du pied, sans verrouiller en haut.", "8–10 par jambe · commence par la jambe la plus faible", { max: 10, ...COTE }),
    X("t5", "Mollets debout avec haltère", 3, 12, HAL, "Haltère dans une main, monte sur les pointes, tiens 1 s en haut, descente en 3 s.", "12–15 reps", { max: 15 }),
    X("t5b", "Mollets genoux fléchis (soléaire)", 3, 15, PDC, "Genoux fléchis à environ 90°, monte sur les pointes lentement.", "Soléaire"),
    X("t2", "Soulevé de terre roumain unipodal", 3, 8, HAL, "Sur une jambe, penche le buste en reculant l'autre jambe, dos plat.", "8 par jambe", COTE),
    X("t7", "Marche latérale avec élastique", 3, 12, ELA, "Élastique au-dessus des genoux, pas latéraux en gardant les genoux ouverts.", "12 par côté · moyen fessier"),
    X("t8", "Step-down lent", 3, 8, "Marche", "Debout sur une marche, descends l'autre talon vers le sol en 3 s, genou aligné sur le pied.", "8 par jambe · contrôle à la réception", COTE),
    X("mas1", "Auto-massage mollets + voûte plantaire", 1, 120, "Mat", "Rouleau ou balle sous les mollets puis sous le pied.", "Fin de séance", { unit: "sec", ...ECH }),
  ] },
  Wednesday: { label: "Mercredi", focus: "Repos · bloc physio seulement", emoji: "🌿", color: "#6EE7B7", rest: true, exercises: [] },
  Thursday: { label: "Jeudi", focus: "Core + stabilité de hanche", emoji: "🎯", color: "#FCD34D", exercises: [
    X("f7", "Gainage latéral + abduction de jambe", 3, 10, "Mat", "Gainage sur le côté, lève la jambe du dessus sans faire tourner le bassin.", "10 par côté", COTE),
    X("f1", "Dead bug", 3, 10, "Mat", "Sur le dos, bras et jambe opposés s'étendent, bas du dos plaqué au sol.", "10 par côté"),
    X("f3", "Pallof press", 3, 12, CAB, "Debout de profil au câble, pousse les mains devant toi sans te laisser tourner.", "12 par côté · anti-rotation", COTE),
    X("f4", "Bird dog", 3, 10, "Mat", "À quatre pattes, étends bras et jambe opposés, dos stable.", "10 par côté"),
    X("f5", "Pont fessier unipodal", 3, 12, "Mat", "Sur le dos, un pied au sol, pousse les hanches vers le haut, bassin à niveau.", "12 par jambe", COTE),
    X("f8", "Relevés de pointes de pied", 3, 15, PDC, "Dos au mur, talons au sol, relève les pointes de pied.", "Tibial antérieur · à valider avec ta physio"),
  ] },
  Friday: { label: "Vendredi", focus: "Repos · bloc physio seulement", emoji: "🌿", color: "#6EE7B7", rest: true, exercises: [] },
  Saturday: { label: "Samedi", focus: "Jambes B + souplesse", emoji: "🧘", color: "#67E8F9", exercises: [
    X("lp2", "Presse à cuisses unilatérale (léger)", 3, 10, "Machine", "Charge plus légère que mardi, descente en 3 s, genou dans l'axe du pied.", "10 par jambe · tempo lent", COTE),
    X("t4", "Hip thrust", 3, 10, "Banc", "Haut du dos sur le banc, pousse les hanches vers le haut, charge sur le bassin.", "10–12 reps · fessiers", { max: 12 }),
    X("t5u", "Mollets unipodaux sur marche", 3, 12, "Marche", "Sur une jambe, talon dans le vide, monte sur la pointe et redescends en 3 s.", "12 par jambe", COTE),
    X("t6", "Équilibre unipodal + reach", 2, 10, PDC, "Sur une jambe, touche un point devant, puis sur le côté, puis derrière.", "10 par jambe · proprioception", COTE),
    X("sp1", "Étirement fléchisseurs de hanche", 2, 60, SOU, "Genou au sol, bassin sous le corps, avance les hanches.", "60 s par côté · à chaud", { unit: "sec", repos: 20, ...COTE }),
    X("sp4", "Pigeon", 2, 90, SOU, "Jambe avant pliée au sol, jambe arrière étendue, buste vers l'avant.", "90 s par côté", { unit: "sec", repos: 20, ...COTE }),
    X("sol2", "Flexion assise (ischios)", 2, 90, SOU, "Assis jambes tendues, penche le buste en gardant le dos long.", "90 s", { unit: "sec", repos: 20 }),
    X("mob3", "Étirement pectoraux au cadre de porte", 2, 45, SOU, "Avant-bras contre le cadre de porte, avance le buste.", "45 s par côté", { unit: "sec", repos: 20, ...COTE }),
  ] },
  Sunday: { label: "Dimanche", focus: "Repos · bloc physio seulement", emoji: "✨", color: "#A78BFA", rest: true, exercises: [] },
};
const JOURS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/* Fiches : p = pourquoi en danse, c = points clés, e = erreurs fréquentes, f = plus facile, d = plus dur */
const F = (p, c, e, f, d) => ({ p, c, e, f, d });
const FICHES = {
  wm1: F("Réveille le cœur et les appuis avant de demander de l'amplitude.", ["Respire par le nez si tu peux", "Bras relâchés, pas silencieux"], ["Partir trop vite à froid"], "Marche sur place.", "Monte un peu les genoux, toujours sans saut."),
  wm2: F("La cheville encaisse chaque demi-pointe et chaque réception.", ["Le tibia ne bouge pas", "Va chercher toute l'amplitude, orteils détendus"], ["Aller vite et couper les coins du cercle"], "Assis, pied dans le vide.", "Debout, sans appui des mains."),
  wm3: F("Prépare mollets et tendon d'Achille aux relevés du cours.", ["Poids entre le premier et le deuxième orteil", "Descends aussi lentement que tu montes"], ["Rouler vers l'extérieur du pied", "Se laisser tomber en bas"], "Mains au mur ou à la barre.", "Tiens 2 s en haut."),
  wm4: F("Libère la hanche avant les développés et les battements.", ["Bassin immobile, seule la cuisse tourne", "Grand mais sans forcer"], ["Compenser avec le bas du dos"], "Une main à la barre.", "Plus lent, sans appui."),
  wm5: F("Réveille les fessiers qui tiennent le bassin sur une jambe.", ["Petits pas, élastique toujours tendu", "Pieds parallèles"], ["Genoux qui rentrent", "Buste qui balance"], "Élastique plus souple.", "Un peu plus fléchi sur les jambes."),
  wm6: F("Rappelle l'alignement genou-pied, comme dans un plié.", ["Talons au sol", "Genoux dans la direction des orteils"], ["Arches qui s'effondrent", "Descendre en rebond"], "Descends moins bas.", "Pause de 2 s en bas."),
  wm7: F("L'équilibre se travaille à froid avant les tours et les adages.", ["Trois appuis : talon, gros orteil, petit orteil", "Hanches à la même hauteur"], ["S'asseoir dans la hanche", "Agripper le sol avec les orteils"], "Un doigt sur la barre.", "Ferme les yeux ou tourne la tête."),
  wm8: F("Amplitude active, plus proche du battement qu'un étirement tenu.", ["Commence petit, agrandis peu à peu", "Buste grand et calme"], ["Lancer la jambe avec le dos"], "Tiens la barre, amplitude réduite.", "Plus lent, sans appui."),
  wm9: F("Redonne de la mobilité au dos avant les roulés et les cambrés.", ["Menton d'abord, puis une vertèbre après l'autre", "Genoux souples si l'arrière des cuisses tire"], ["Descendre d'un bloc"], "Dos contre un mur.", "Pose 2 respirations en bas."),
  wu3: F("Échauffe l'épaule avant de la charger.", ["Omoplates qui glissent", "Nuque longue"], ["Hausser les épaules"], "Petits cercles, coudes pliés.", "Bras tendus."),
  wu2: F("La rotation du haut du dos libère les ports de bras et les spirales.", ["Bassin au-dessus des genoux", "Le regard suit la main"], ["Tourner avec les hanches"], "Main derrière la tête, moins d'amplitude.", "Marque 2 s en ouverture."),
  m1: F("Force de poussée pour les portés et le travail au sol.", ["Descends en 3 s", "Coudes à environ 45° du buste", "Corps en une seule ligne"], ["Bassin qui tombe", "Tête en avant"], "Mains sur un banc.", "Pause de 2 s en bas."),
  m2: F("Donne de la force de poussée, utile en porté.", ["Omoplates posées sur le banc", "Poignets droits, au-dessus des coudes"], ["Descendre vite", "Cambrer pour pousser"], "Un peu moins lourd, amplitude confortable.", "Descente en 4 s."),
  th3: F("Équilibre la poussée et ouvre le haut du corps.", ["Poitrine collée au banc", "Tire les coudes vers les hanches"], ["Hausser les épaules", "Décoller le buste"], "Charge plus légère, pause en haut.", "Tiens 2 s en haut."),
  th1: F("Le grand dorsal stabilise le dos et les bras en porté.", ["Baisse d'abord les épaules, puis plie les coudes", "Buste presque droit"], ["Se balancer en arrière", "Tirer derrière la nuque"], "Charge plus légère.", "Remontée en 4 s."),
  m5: F("Muscle l'arrière de l'épaule, qui tient les bras longtemps levés.", ["Coudes hauts et larges", "Finis pouces vers l'arrière"], ["Tirer avec le bas du dos"], "Moins lourd, plus lent.", "Tiens 2 s vers le front."),
  m6: F("Renforce la coiffe, qui centre l'épaule dans les ports de bras.", ["Une serviette pliée entre le coude et le corps", "Mouvement lent, charge légère"], ["Tourner le buste", "Décoller le coude"], "Avec un élastique souple.", "Retour en 4 s."),
  wu4: F("Prépare la hanche avant la grosse séance.", ["Bassin stable", "Dans les deux sens"], ["Compenser avec le dos"], "Une main en appui.", "Plus lent, sans appui."),
  lp1: F("Force de jambe, un côté à la fois : pousses et réceptions se font souvent sur une jambe.", ["Pied à plat, pousse dans tout le pied", "Genou dans l'axe du deuxième orteil", "Bas du dos plaqué au dossier"], ["Verrouiller le genou en haut", "Bassin qui s'enroule en bas"], "Amplitude réduite ou deux jambes.", "Pause de 2 s en bas."),
  t5: F("La base du relevé, et une protection pour la cheville.", ["Tiens 1 s tout en haut", "Cheville droite, sans rouler dehors"], ["Rebondir en bas", "Raccourcir la montée"], "Sans haltère.", "Tiens 3 s en haut."),
  t5b: F("Le soléaire amortit les pliés et les réceptions, genou fléchi.", ["Garde le même angle de genou", "Montée lente et complète"], ["Tendre les genoux pour s'aider"], "Assis, pieds au sol.", "Un poids posé sur les cuisses."),
  t2: F("L'arabesque côté force : ischios, fessier et cheville d'appui.", ["Hanches face au sol", "Genou d'appui souple", "Dos long, de la tête au talon"], ["Ouvrir la hanche vers le côté", "Arrondir le dos"], "Pointe arrière posée au sol, ou main au mur.", "Pause de 2 s en bas."),
  t7: F("Le moyen fessier tient le bassin à niveau dans tous les appuis sur une jambe.", ["Reste à la même hauteur", "Tension constante dans l'élastique"], ["Genoux qui rentrent", "Traîner le pied"], "Élastique plus souple.", "Élastique autour des chevilles."),
  t8: F("Apprend au genou à rester aligné quand on redescend : la base d'une bonne réception.", ["Genou vers le deuxième orteil", "Bassin horizontal", "Effleure le sol, ne te pose pas"], ["Genou qui part vers l'intérieur", "Tomber sur les derniers centimètres"], "Marche plus basse, ou main au mur.", "Marche un peu plus haute."),
  mas1: F("Un moment pour relâcher mollets et pieds après l'effort.", ["Pression supportable, respire", "Environ 1 min par jambe"], ["Appuyer fort sur une zone douloureuse"], "Balle molle.", "Une jambe posée sur l'autre."),
  f7: F("Tient le bassin quand la jambe se lève à la seconde.", ["Coude sous l'épaule", "Jambe parallèle, talon légèrement vers l'arrière"], ["Rouler le bassin en arrière", "Laisser tomber la hanche"], "Genou du dessous au sol.", "Tiens 2 s jambe levée."),
  f1: F("Le centre reste calme pendant que bras et jambes bougent.", ["Souffle en étendant", "Le bas du dos ne décolle jamais"], ["Aller trop loin et cambrer"], "Étends seulement la jambe.", "Expire 4 s à chaque extension."),
  f3: F("Résister à la rotation, c'est contrôler ses tours et son axe.", ["Pieds largeur de bassin", "Pousse droit devant le sternum"], ["Tourner vers la machine", "Bloquer la respiration"], "Plus près de la machine, charge légère.", "Tiens 3 s bras tendus."),
  f4: F("Coordonne dos, fessier et épaule, comme dans une arabesque.", ["Pousse le talon loin derrière", "Bassin comme une table"], ["Monter la jambe trop haut et cambrer"], "La jambe seule, puis le bras seul.", "Tiens 5 s en position."),
  f5: F("Le fessier au travail sur une jambe, sans charger le dos.", ["Pousse dans le talon", "Hanches à la même hauteur"], ["Cambrer en haut", "Laisser tomber un côté"], "Les deux pieds au sol.", "Tiens 3 s en haut."),
  f8: F("Renforce le devant du tibia, souvent oublié à côté des mollets.", ["Monte les pointes le plus haut possible", "Redescends lentement"], ["Décoller les fesses du mur"], "Rapproche les pieds du mur.", "Éloigne les pieds du mur."),
  lp2: F("Deuxième passage de la semaine, pour la qualité du mouvement.", ["3 s à la descente, sans rebond", "Même amplitude des deux côtés"], ["Charger comme le mardi"], "Amplitude réduite.", "Pause de 2 s en bas."),
  t4: F("Extension de hanche puissante : pousses, portés, sauts plus tard.", ["Menton rentré", "Tibias verticaux en haut", "Serre les fessiers 1 s"], ["Cambrer le bas du dos", "Pousser sur les pointes"], "Sans charge, au poids du corps.", "Tiens 3 s en haut."),
  t5u: F("Le relevé sur une jambe, avec toute l'amplitude de la cheville.", ["Monte au maximum à chaque fois", "Descente en 3 s, talon sous la marche"], ["Rouler sur l'extérieur", "Tricher avec le genou"], "Au sol, ou main en appui.", "Avec un haltère."),
  t6: F("Stabilité de cheville et de hanche dans toutes les directions.", ["Genou d'appui souple, aligné", "Effleure le point, ne t'appuie pas"], ["Laisser rentrer le genou"], "Points plus proches.", "Points plus loin, ou sur un coussin."),
  sp1: F("Rend de la place à la hanche pour les arabesques et les grands jetés.", ["Rentre le bassin avant d'avancer", "Serre le fessier arrière"], ["Cambrer pour aller plus loin"], "Coussin sous le genou.", "Lève le bras du côté arrière."),
  sp4: F("Étire la hanche en rotation, sollicitée par l'en-dehors.", ["Bassin de face", "Aucune douleur dans le genou avant"], ["Tomber sur une hanche"], "Allongé sur le dos, cheville sur le genou opposé.", "Buste plus bas, respirations longues."),
  sol2: F("Souplesse arrière, dos long, pour les lignes et les développés.", ["Bascule le bassin en premier", "Souffle pour descendre"], ["Arrondir le dos pour toucher les pieds"], "Assis sur un coussin, genoux souples.", "Contracte les cuisses en descendant."),
  mob3: F("Ouvre la poitrine pour des ports de bras plus larges.", ["Coude à hauteur d'épaule", "Avance le sternum, pas la tête"], ["Cambrer", "Forcer sur l'avant de l'épaule"], "Coude un peu plus bas.", "Tourne doucement le buste à l'opposé."),
};

/* Bilan : à refaire environ toutes les 4 semaines, chaque côté */
const TESTS = [
  { id: "releve", nom: "Relevés sur une jambe", u: "reps", how: "Un doigt au mur, genou tendu, talon le plus haut possible. Compte jusqu'à ce que la hauteur baisse." },
  { id: "equilibre", nom: "Équilibre yeux fermés", u: "s", how: "Pieds nus, mains sur les hanches. Arrête quand le pied bouge ou que tu ouvres les yeux. Reste près d'un mur." },
  { id: "genoumur", nom: "Genou au mur", u: "cm", how: "En fente face au mur, talon au sol, le genou touche le mur. Mesure la distance entre le gros orteil et le mur." },
  { id: "lateral", nom: "Gainage latéral", u: "s", how: "Sur l'avant-bras, corps aligné. Arrête quand la hanche descend." },
  { id: "pont", nom: "Pont sur une jambe", u: "reps", how: "Un pied au sol, bassin à niveau. Compte jusqu'à ce que la hauteur baisse." },
];
