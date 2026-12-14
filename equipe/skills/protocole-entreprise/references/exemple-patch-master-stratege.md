# PATCH MASTER — Stratège de l'Antiquité
## Fusion : audit complet + protocole senior + QA fonctionnelle + spécification du jeu + bugs réels de la v0.1

> **Mode d'emploi (clic & colle).**
> 1. Ouvre Claude Code (ou Claude) dans le dossier du projet, avec `Stratège de l'Antiquité — v0.1.html` présent.
> 2. Colle d'abord le **bloc 00 (Activation)**.
> 3. Ensuite, colle les patchs **un par un, dans l'ordre** (PATCH-01, 02, 03...). Chaque patch est autonome, vérifiable et réversible.
> 4. Ne passe au patch suivant que si la section « Critères d'acceptation » du précédent est validée.
> 5. À la fin, colle le **bloc LOOP** pour les passes d'audit jusqu'à « projet propre ».

---

# BLOC 00 — ACTIVATION (à coller en premier)

```
Tu es ingénieur logiciel senior + architecte sécurité défensif + directeur technique.
Dès maintenant, applique ce protocole pour toute la conversation :

MÉTHODE (à chaque tâche) :
1. Reconstruire le contexte (objectif réel, stack, existant, contraintes).
2. Analyser les impacts : architecture, sécurité, perf, maintenabilité, UX, compatibilité, dette, doc, tests.
3. Trouver la CAUSE RACINE (jamais de rustine : pas de try/catch cache-misère, pas de valeur par défaut qui masque un bug).
4. Comparer les solutions si plusieurs existent, puis recommander.
5. Coder propre : modulaire, noms explicites, zéro duplication inutile, erreurs explicites, testable.
6. Vérifier APRÈS CHAQUE changement (build, lint, tests, lancement). Ne jamais enchaîner sur un état non vérifié.
7. Déclarer les hypothèses. Une seule question, uniquement si bloquante.

GARDE-FOUS ABSOLUS :
- Aucune fonctionnalité existante supprimée/cassée sans que ce soit l'objectif du patch.
- Pas de suppression « au cas où » : si l'inutilité n'est pas certaine, la lister dans « À valider ».
- Pas de nouvelle dépendance / changement de format de sauvegarde / de schéma de données sans me le signaler.
- Petits changements vérifiables, pas de réécriture massive d'un coup.
- Pas de code tronqué : jamais de « reste du code ici ». Fichiers complets quand tu les modifies.
- Ne fabrique pas de faux problèmes pour justifier de continuer. Si c'est propre, dis-le.
- Jeu 100 % offline : aucune dépendance réseau à l'exécution (pas de Google Fonts en CDN, etc.).

FORMAT DE RAPPORT à la fin de chaque patch :
Résumé · Analyse · Corrections (fichier par fichier) · Vérifications (comment) · À valider avec moi · Reste à faire.

Réponds uniquement : « Protocole activé. Donne-moi le premier patch. »
```

---

# BLOC 01 — CADRAGE DU PROJET (contexte à donner une fois)

```
CONTEXTE PROJET
- Jeu : « Stratège de l'Antiquité » — survie politique en temps réel avec pause. Le joueur N'EST PAS un chef d'État :
  conseiller, général, espion-marchand ou prêtre ; il survit aux guerres, trahisons et changements de régime.
  Références : Crusader Kings 3 (intrigues, traits), Rome Total War (carte, factions), Sunless Sea (narratif), Humankind.
  Ce n'est ni un RTS, ni un 4X.
- Existant : prototype mono-fichier HTML/JS (v0.1, 44 factions, ~40 territoires) + spécification cible (75 factions, modules TS).
- Cible : architecture modulaire multi-langages (voir PATCH-02), packagée en exécutable (Electron).

ARCHITECTURE MULTI-LANGAGES CIBLE (proposition — je valide ou j'ajuste)
| Couche | Langage | Rôle |
|---|---|---|
| Cœur de jeu, état, UI, rendu carte | TypeScript | GameLoop, State, EventBus, UI, Canvas 2D |
| Scène isométrique | TypeScript + PixiJS (lazy) | Scènes narratives, batailles |
| Simulation lourde des factions (optionnel, phase tardive) | Rust → WebAssembly | IA 75 factions, matrice de relations, résolution de guerres |
| Données statiques | JSON (+ schémas JSON) | factions, territoires, traits, dialogues, événements |
| Outillage | Python | validation des données, génération/contrôle des polygones, simulation d'équilibrage headless |
| Shell desktop | JavaScript (Electron main/preload) | fenêtre, sauvegarde disque, contextIsolation |
| Style | CSS (variables de design) | thème antique |
Règle : Rust/WASM n'est introduit QUE si une mesure prouve un goulot (voir PATCH-14). Avant, tout reste en TypeScript.
```

---

# CATALOGUE DES BUGS CONNUS DE LA v0.1 (relevés par lecture du code)

| ID | Sév. | Bug | Cause racine |
|---|---|---|---|
| B01 | 🔴 Critique | Les boutons d'actions du panneau gauche ne fonctionnent pas | `onclick="${... 'doAction("'+a.id+'")' ...}"` : guillemets doubles imbriqués dans un attribut HTML → attribut cassé |
| B02 | 🔴 Critique | Les guerres se résolvent ~44× trop vite | La boucle de résolution des guerres est **à l'intérieur** du `forEach` des factions : exécutée 44 fois par tick |
| B03 | 🔴 Critique | Aucune mort / game over du joueur | Santé jamais testée à 0 ; pas de succession ; pas de fin de partie |
| B04 | 🟠 Majeur | Le temps ne correspond pas à la spec (tick = 1 mois) | `day += 10` → 3 ticks par mois ; revenus ×3 |
| B05 | 🟠 Majeur | « 0 ap. J.-C. » affiché au passage -1 → 0 | L'année 0 n'existe pas dans le calendrier historique |
| B06 | 🟠 Majeur | `doSwitch` modifie la relation de la faction avec **elle-même** | `G.relations[G.player.factionId][oldFaction.id]` : après lecture, `factionId` = ancienne faction → relation self-self |
| B07 | 🟠 Majeur | Injection HTML (XSS) via le nom du personnage | `logEvent` / `innerHTML` avec `name` non échappé |
| B08 | 🟠 Majeur | Territoire `illyrie` référencé mais faction inexistante ; plusieurs factions sans territoire | Données incohérentes TERRITORIES ↔ FACTIONS ; 44 factions au lieu de 75 |
| B09 | 🟠 Majeur | La défaite de la faction du joueur ne déclenche aucune conséquence | Simple message dans le journal, pas de décision (fuite, ralliement, exil) |
| B10 | 🟠 Majeur | Résultat de guerre 50/50 aléatoire, ignorant force, armée, trésor | `Math.random()>0.5` ; aucun transfert de territoire ; pas d'effondrement |
| B11 | 🟡 Moyen | Les PA (points d'action) sont affichés mais jamais dépensés ni régénérés | `p.ap` jamais utilisé ; coûts `AP:2` en simple texte |
| B12 | 🟡 Moyen | Stats de rôle `command`, `faith` perdues ; `network`/`gold` OK mais non bornés | `if (k in G.player)` ignore les clés absentes ; pas de clamp 0-100 |
| B13 | 🟡 Moyen | Santé en flottant (`+0.2`) affichée avec décimales | Pas d'arrondi / entiers |
| B14 | 🟡 Moyen | Police Google Fonts via `@import` → casse la contrainte offline | Dépendance réseau |
| B15 | 🟡 Moyen | Le modal de création peut être fermé par ✕ → jeu non démarré, UI vide | Pas de verrouillage du modal bloquant |
| B16 | 🟡 Moyen | Le jeu continue de tourner pendant qu'un modal narratif est ouvert | Pas de pause auto sur modal |
| B17 | 🟡 Moyen | `doRumorGeneric` ne cible personne, gratuite, donne de l'influence | Fonctionnalité à moitié câblée (section 33) |
| B18 | 🟡 Moyen | `doMarry` choisit une faction au hasard (peut être sa propre faction) | Pas de sélection de cible |
| B19 | 🟡 Moyen | Menus Négocier/Corrompre/Espionner limités aux 8/6 premières factions | `.slice(0,N)` arbitraire |
| B20 | 🟡 Moyen | Relations initiales aléatoires non reproductibles ; `G.relations['rome']={}` résiduel | Pas de seed ; code orphelin |
| B21 | 🟢 Mineur | Canvas flou sur écrans HiDPI ; minimap non cliquable | Pas de `devicePixelRatio` ; pas de handler |
| B22 | 🟢 Mineur | `mouseup` hors du canvas laisse le drag actif | Écouteur sur le canvas au lieu de `window` |
| B23 | 🟢 Mineur | Capitales superposées (julii / romOcc), typo « strategiquement » | Données / texte |
| B24 | 🟢 Mineur | Aucune sauvegarde/chargement ; `ActionResolver`, traits, famille, réseau de la spec absents | v0.1 incomplète vs spec |

---

# SÉQUENCE DE PATCHS (colle-les dans l'ordre)

## PATCH-01 — Filet de sécurité (avant toute modification)

```
PATCH-01 — Filet de sécurité.
1. Initialise git si absent. Commit de l'état actuel : « baseline v0.1 ».
2. Crée une branche `fix/patch-master`.
3. Identifie comment vérifier que rien n'est cassé : ouvre le HTML, liste les scénarios de fumée
   (création du personnage, lancer/pause, zoom/pan, clic territoire, chaque action, fin d'année).
4. Écris ces scénarios dans docs/SMOKE_TESTS.md (checklist manuelle) en attendant des tests automatisés.
5. Ne modifie AUCUN comportement dans ce patch.
Critères d'acceptation : repo propre, baseline commitée, checklist de fumée écrite.
```

## PATCH-02 — Migration vers l'architecture modulaire (sans changer le comportement)

```
PATCH-02 — Découpage du mono-fichier.
Objectif : passer du HTML unique à l'arborescence de la spec, À COMPORTEMENT IDENTIQUE.
Stack : Vite 5 + TypeScript (strict), Vitest, ESLint + Prettier. Aucune autre dépendance.
Arborescence :
src/core/{GameLoop,EventBus,State,Constants}.ts
src/modules/{world_map,faction_ai,political_engine,narrative_engine,battle_engine,scene_renderer,character_system,save_system,ui_layer}/
src/data/*.json (factions, territoires, traits, dialogues, événements) + schemas/*.schema.json
tools/ (scripts Python de validation)
electron/{main.js,preload.js}
Règles :
- State = store central ; les modules lisent, seules des actions nommées écrivent (point de passage unique).
- Communication inter-modules uniquement via EventBus typé.
- Étapes : (a) extraire CSS, (b) extraire les données en JSON, (c) porter les fonctions en TS module par module,
  en lançant la checklist de fumée après CHAQUE module.
- Typage strict, zéro `any` sans justification.
Critères : `npm run build`, `npm run lint`, `npm test` passent ; checklist de fumée identique à la baseline.
```

## PATCH-03 — Bugs critiques d'interface et de boucle (B01, B02, B04, B05)

```
PATCH-03 — Corriger B01, B02, B04, B05.

B01 — Remplace TOUS les onclick inline par des écouteurs délégués (data-action / data-id) :
  list.addEventListener('click', e => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');
    if (btn && !btn.disabled) doAction(btn.dataset.action!);
  });
  Idem pour modals, liste de factions et boutons de vitesse. Plus aucun onclick="..." généré en chaîne.

B02 — Sors la résolution des guerres de la boucle des factions : elle s'exécute UNE fois par tick,
  sur chaque guerre. Écris un test Vitest : sur 1000 ticks simulés, la durée moyenne d'une guerre
  correspond à la formule de la spec (résolution : 0.03 + mois*0.005).

B04 — 1 tick = 1 mois exactement (3000 ms / vitesse). Suppression de `day += 10`.
  Revenus et coûts d'entretien calculés par mois. Test : 12 ticks = +1 an, âge +1.

B05 — Calendrier sans année 0 : fonction pure `advanceDate(date)` qui saute de -1 à +1.
  Tests : (-1, déc.) + 1 mois → (1, jan.) ; affichage « 1 av. J.-C. » puis « 1 ap. J.-C. ».

Critères : toutes les actions du panneau fonctionnent au clic ; les guerres durent plusieurs mois ;
la date est cohérente ; tests verts.
```

## PATCH-04 — Sécurité des entrées et du rendu (B07, B14, B15)

```
PATCH-04 — Corriger B07, B14, B15.
B07 : toute donnée dynamique insérée dans le DOM passe par textContent ou une fonction escapeHtml()
  centralisée. Interdit : innerHTML avec du texte utilisateur. Valide le nom (longueur 1-40, caractères
  imprimables, trim, valeur par défaut). Teste avec « <img src=x onerror=alert(1)> », emoji, 10 000 caractères.
B14 : embarque les polices (Cinzel, Crimson Text) en local (woff2 dans assets/fonts) avec @font-face ;
  retire @import distant. Fallback serif en cas d'échec. Vérifie : jeu entièrement fonctionnel hors-ligne.
B15 : le modal de création est « bloquant » : pas de bouton ✕, Échap et clic sur le fond ignorés.
Electron : contextIsolation true, nodeIntegration false, CSP stricte (default-src 'self'), preload minimal.
Critères : aucun script injectable, aucun appel réseau (vérifier l'onglet Réseau), création impossible à contourner.
```

## PATCH-05 — Moteur d'actions réel : PA, probabilités, risques (B11, B12, B17, B18, B19, B24)

```
PATCH-05 — Implémenter political_engine selon la spec.
- Implémente ActionCatalog (toutes les actions de la spec) en JSON validé par schéma, et ActionResolver :
  prob = base + (stat/100 - 0.5)*0.6 + relation/100*0.2 + faveur divine*0.1 + traits, clampée [0.05, 0.95].
  Résultats : critique / succès / partiel / échec / échec critique ; jet de découverte séparé.
  Corrige la logique de seuils de la spec pour qu'elle soit cohérente : un jet FAIBLE = bon résultat
  (roll < prob → succès), documente la table de seuils dans un commentaire et dans un test.
- Points d'action : régénération mensuelle (apMax selon rôle/âge), dépense réelle, bouton désactivé
  avec raison affichée (« PA insuffisants », « Or insuffisant », « Intrigue 50 requise »).
- Cooldowns d'actions (cooldownMonths).
- B12 : clamp 0-100 sur toutes les stats ; ajoute `command` et `faith` au modèle de personnage.
- B17 : « Répandre une rumeur » cible un PNJ, coûte 2 PA, a un risque de découverte (infamie).
- B18 : « Mariage » demande une faction cible choisie par le joueur (jamais la sienne).
- B19 : sélecteur de cible complet (liste scrollable + recherche), plus de slice(0,N).
- Chaque action : prévisualisation des chances (« Probable / Risqué / Audacieux ») et du coût.
Tests : table de probabilités, bornes, cooldowns, coûts, 10 000 tirages → fréquences cohérentes.
```

## PATCH-06 — IA des factions et guerres crédibles (B10, B08, B20)

```
PATCH-06 — faction_ai complet.
- Passe de 44 à 75 factions (données de la spec) avec schéma JSON et contrôle d'unicité des ids.
- Aligne territoires ↔ factions : script Python tools/validate_data.py qui échoue si
  (a) un territoire référence une faction inconnue (ex. illyrie), (b) une faction n'a ni territoire ni raison
  d'être sans territoire (rebelles/esclaves exceptés), (c) des polygones se chevauchent anormalement,
  (d) coordonnées hors [0,700]x[0,450], (e) capitales identiques sans justification.
- RNG seedé (mulberry32) injecté partout : plus aucun Math.random() direct. Partie reproductible par seed.
- Relations : matrice 75x75 initialisée de façon déterministe par type/culture/proximité ; décroissance annuelle.
  Supprime le résidu `G.relations['rome']`.
- Cycle FactionAI par archétype (conqueror, defensive, mercantile, expansionist, isolationist, fanatic, opportunist) :
  ressources → menaces → diplomatie → militaire → interne. Limite de 2 guerres simultanées.
- WarEngine : force = armée × puissance × aléa(0.8-1.2) + modificateurs ; résolution progressive (usure) ;
  transfert de 1 à 3 territoires ; baisse de puissance du vaincu ; risque d'effondrement < 10 ; alliances qui
  entraînent leurs alliés ; paix possible (pas seulement victoire).
- Équilibrage headless : tools/simulate.py lance 200 ans × 50 seeds et rapporte : nb d'empires survivants,
  durée moyenne des guerres, factions à 0 territoire, dérives (une faction > 60 % de la carte = alerte).
Critères : validate_data.py passe ; sur 50 seeds aucun monde ne se fige ni n'est conquis à 100 % en < 100 ans.
```

## PATCH-07 — Mort, succession, défaite de faction, game over (B03, B09, B13)

```
PATCH-07 — Cycle de vie du personnage.
- Santé entière 0-100. Vieillissement annuel et mort naturelle selon la spec ; morts violentes (assassinat, guerre).
- Si mort : si héritier → succession (60 % des stats primaires, 50 % de l'or, 100 % renommée/infamie,
  80 % du réseau) ; sinon → écran de fin de partie avec chronique (années vécues, factions servies, trahisons, héritage).
- B09 : si la faction du joueur est vaincue ou s'effondre → événement obligatoire à choix :
  fuir en exil / se rallier au vainqueur / rejoindre une faction tierce / entrer en clandestinité,
  chacun avec coûts, risques et probabilité de survie.
- Mode « Fer » (ironMode) : une seule sauvegarde automatique, pas de rechargement manuel.
Tests : mort sans héritier, succession, effondrement de la faction du joueur, mort pendant un modal ouvert.
```

## PATCH-08 — Carte : rendu, performance, interactions (B21, B22)

```
PATCH-08 — world_map.
- Canvas net sur HiDPI (devicePixelRatio, resize propre).
- Drag via écouteurs sur window (mouseup/mousemove) ; support tactile (pointer events) ; molette centrée sur le curseur.
- Clic sur la minimap = déplacement de la caméra.
- Couches : fond pré-rendu (offscreen canvas) rechargé seulement quand la propriété d'un territoire change ;
  ne redessine pas toute la carte à chaque mousemove ; budget < 2 ms par frame hors changement d'état.
- Détection de survol : index spatial (bounding boxes) avant le point-in-polygon.
- Étiquettes sans collision selon le niveau de zoom ; guerres en axes pointillés animés.
Mesure : profile avant/après, joins les chiffres au rapport. Pas d'optimisation sans mesure.
```

## PATCH-09 — Temps, pause, modals, notifications (B16)

```
PATCH-09 — GameLoop & UI.
- Pause automatique à l'ouverture de tout modal narratif/décisionnel, reprise à la fermeture si le jeu tournait avant.
- Pause auto quand l'onglet perd le focus (visibilitychange) ; delta-time borné (pas de « rattrapage » de 500 ticks).
- File d'événements modaux (queue) : jamais deux modals empilés ; priorité aux événements personnels.
- Notifications toast (z-index 200) pour les événements non bloquants.
- Raccourcis clavier : Espace = pause, 1/2/3 = vitesses, Échap = fermer modal non bloquant.
- Accessibilité : labels ARIA, navigation clavier, focus piégé dans les modals, contrastes ≥ 4.5:1.
```

## PATCH-10 — Systèmes de personnage : traits, famille, réseau

```
PATCH-10 — character_system.
- 60+ traits en JSON avec modificateurs, déclencheurs, opposés ; garantit qu'aucun couple de traits opposés n'est actif.
- FamilyTree : conjoint, enfants, héritier désigné, naissances/morts/mariages politiques liés à l'âge.
- Network : agents (compétence, loyauté, coût mensuel) ; un agent peut être retourné, découvert, perdu.
- Propriétés : revenus permanents, coûts d'entretien, risque de confiscation.
- Journal du personnage (100 dernières entrées) séparé du journal du monde.
Tests : cohérence des traits, succession de la famille, revenus/coûts sur 120 mois.
```

## PATCH-11 — Narration et événements

```
PATCH-11 — narrative_engine.
- 500+ événements/dialogues (3 à 5 variantes de texte pour éviter la répétition), en JSON externe rechargeable.
- Types : guerre, paix, succession, révolte, épidémie, famine, découverte, assassinat, divin, personnel, économique, naturel.
- DialogueBuilder : composition selon rôle, trait, relation, culture. Pas de texte codé en dur dans le code.
- Chaque scène : lieu (trône, forum, sénat, taverne, temple, camp, port...), ambiance, choix avec indice de risque.
- Anti-répétition : mémoire des 30 derniers événements vus.
- Internationalisation : toutes les chaînes via un dictionnaire (fr par défaut, structure prête pour en).
Tests : aucun événement ne référence une faction/clé inexistante (validation automatique des données).
```

## PATCH-12 — Sauvegarde / chargement robuste

```
PATCH-12 — save_system.
- SaveFile versionné ({version:"1.0.0"}), sérialisation gzip, écriture atomique (fichier temporaire puis rename) en Electron,
  localStorage seulement en secours navigateur.
- VALIDATION de toute sauvegarde chargée (schéma) : jamais de confiance aveugle, même pour un fichier de l'app elle-même.
  Sauvegarde corrompue → message clair + proposition de la sauvegarde précédente, jamais de crash.
- Migrations : fonction migrate(vN → vN+1) pour chaque évolution de format ; test sur sauvegardes anciennes.
- Autosave toutes les 5 min réelles + à chaque événement majeur ; rotation de 3 autosaves ; slots manuels.
- Contraintes : < 500 Ko après 200 ans de jeu (test de taille), RNG seed et état du RNG sauvegardés.
Tests : aller-retour save/load identique (deep equal), corruption volontaire, ancienne version.
```

## PATCH-13 — Batailles et scènes isométriques

```
PATCH-13 — battle_engine + scene_renderer (chargés en lazy).
- BattleSimulator automatique (IA vs IA) selon la spec ; impact narratif si le joueur est impliqué.
- CommandInterface pour le rôle Général : assigner les sous-généraux aux flancs (gauche/droite/centre/réserve/cavalerie),
  résolution par flanc ; un sous-général de loyauté < 20 peut trahir et son flanc s'effondre.
- SceneRenderer PixiJS (tuiles 64x32), sprites PNJ, chargé uniquement à la première scène.
- Fallback : si PixiJS échoue à charger, la scène narrative reste jouable en texte seul.
```

## PATCH-14 — Performance et (si prouvé) Rust/WASM

```
PATCH-14 — Performance.
1. Mesure sur 75 factions × 200 ans à vitesse ×5 : temps par tick, mémoire, GC.
2. Pooling d'objets sur les chemins chauds ; évite les allocations dans la boucle.
3. SEULEMENT si le tick dépasse son budget malgré (2) : porte FactionAI + RelationMatrix + WarEngine
   en Rust compilé en WASM (wasm-pack), derrière la même interface TypeScript, avec tests de parité
   (mêmes seeds → mêmes résultats que la version TS).
4. Sinon : documente « Rust non nécessaire » avec les chiffres. Ne pas ajouter de langage par principe.
```

## PATCH-15 — Tests, CI, build et distribution

```
PATCH-15 — Qualité et livraison.
- Vitest : couverture ≥ 80 % sur core, political_engine, faction_ai, save_system.
- Test d'intégration : partie de 50 ans headless avec seed fixe, assertions d'invariants
  (aucune faction avec territoire négatif, relations dans [-100,100], or ≥ 0, une seule guerre par couple, etc.).
- CI (GitHub Actions) : lint, type-check, tests, validate_data.py, build.
- electron-builder : Windows (nsis x64), macOS (dmg x64+arm64), Linux (AppImage). Icônes dans assets/icons.
- Audit des dépendances (lockfile présent, `npm audit`, aucune dépendance inutilisée).
- README : installation, commandes, architecture, comment ajouter une faction / un événement / un trait.
- CHANGELOG + version sémantique.
Critères : installeur généré et lancé hors-ligne, partie complète jouable de la création à la fin.
```

---

# BLOC LOOP — Audit complet en boucle (à coller après les patchs)

```
Lance maintenant l'audit complet en boucle sur tout le projet. Cycle par passe :
1. ANALYSER sur le périmètre de la passe. 2. PRIORISER (bug/crash/perte de données/faille > dette > confort).
3. CORRIGER un type de problème à la fois. 4. VÉRIFIER (build, lint, tests, smoke). 5. RAPPORTER. 6. RECOMMENCER.
Arrête-toi honnêtement dès qu'une passe complète ne trouve plus rien : ne fabrique pas de problèmes.
Si le périmètre est trop gros, découpe par module et dis ce qui reste à auditer.

CHECKLIST PAR CATÉGORIE
Propreté : code mort, fichiers fantômes, code orphelin (actions jamais déclenchées, événements sans récepteur,
  assets non chargés), imports inutiles/circulaires, duplication, style uniforme, noms cohérents entre couches.
Architecture : séparation données / logique / présentation, pas de dépendance circulaire, écritures d'état centralisées.
Fiabilité : exceptions non gérées, null/undefined, divisions par zéro, fuites (timers, écouteurs, requestAnimationFrame
  jamais annulé), catch vides, ressources non fermées, ordre d'exécution non garanti.
Sécurité : XSS/innerHTML, validation des saves, secrets, CSP, Electron (contextIsolation, nodeIntegration, IPC validé).
Performance : mesurer avant d'optimiser ; pas d'allocations dans la boucle chaude.
Données : schémas JSON, ids uniques, références croisées valides, compatibilité ascendante des saves.
UI/Accessibilité : états chargement/erreur/vide, clavier, contrastes, responsive.
Tests : suite verte, logique critique couverte.
Doc : README et commentaires synchronisés.

CHECKLIST FONCTIONNELLE (QA)
Pour chaque fonctionnalité (création, pause/vitesse, carte, chaque action, diplomatie, guerre, événements, succession,
sauvegarde/chargement, mode Fer, batailles) teste : cas nominal, vide, limite, erreur, interruption (quitter/annuler),
double-clic rapide, saisie pendant une opération en cours, valeurs négatives/nulles, Unicode/emoji/très long.
Cohérence : une donnée modifiée à un endroit se reflète partout (journal, carte, panneaux, tooltip, sauvegarde).
Fonctionnalités à moitié câblées : bouton sans effet, option qui ne change rien, champ jamais relu, écran inaccessible
  → à SIGNALER, jamais tranché seul.

ANTI-PATTERNS À TRAQUER
Fonction « à tout faire » · booléens en paramètre · nombres/chaînes magiques (status == 3) · imbrication > 3 niveaux ·
règle de validité dupliquée · mutation d'état partagé depuis plusieurs endroits · égalité faible / flottants comparés ·
catch vide · copier-coller avec petite variation (vérifier laquelle des copies est correcte) · nom qui ment ·
effet de bord caché dans une fonction « pure » · dépendance à un ordre asynchrone non garanti · Math.random() direct (utiliser le RNG seedé).

IDÉES D'AMÉLIORATION : note-les dans « À valider avec moi », ne les implémente jamais sans accord.

RAPPORT FINAL DE PASSE
Résumé exécutif · Analyse (par catégorie) · Corrections (fichier par fichier) · Optimisations · Vérifications ·
À valider avec moi · Reste à faire.

CONDITION DE FIN : aucun code mort/orphelin, aucune erreur/faille/fuite, aucune duplication significative,
aucune fonctionnalité incomplète non signalée, aucun anti-pattern non traité, tests verts, doc à jour,
build exécutable fonctionnel hors-ligne. Alors seulement : « Projet propre, prêt pour la production ».
```

---

# BLOC HOTFIX — pour corriger un bug précis au fil de l'eau

```
HOTFIX — Symptôme : <décris ce que tu vois>.
Étapes attendues : 1) reproduis/caractérise le symptôme, 2) formule 2-3 hypothèses de cause,
3) trouve la CAUSE RACINE (pas le point de crash), 4) corrige à la source, 5) ajoute un test qui échouait avant
et passe après, 6) vérifie qu'aucun autre appelant ne dépendait du comportement bogué, 7) rapport court.
Ne touche à rien d'autre.
```

---

# SUIVI (coche au fur et à mesure)

- [ ] PATCH-01 Filet de sécurité
- [ ] PATCH-02 Architecture modulaire
- [ ] PATCH-03 B01 B02 B04 B05
- [ ] PATCH-04 B07 B14 B15 (+ Electron sécurisé)
- [ ] PATCH-05 Actions, PA, probabilités (B11 B12 B17 B18 B19 B24)
- [ ] PATCH-06 IA des factions, 75 factions, RNG seedé (B08 B10 B20)
- [ ] PATCH-07 Mort, succession, défaite (B03 B09 B13)
- [ ] PATCH-08 Carte (B21 B22)
- [ ] PATCH-09 Temps, modals, accessibilité (B16)
- [ ] PATCH-10 Traits, famille, réseau
- [ ] PATCH-11 Narration, 500+ événements
- [ ] PATCH-12 Sauvegarde robuste
- [ ] PATCH-13 Batailles et scènes
- [ ] PATCH-14 Performance (Rust/WASM seulement si prouvé)
- [ ] PATCH-15 Tests, CI, installeurs
- [ ] BLOC LOOP jusqu'à « projet propre »

> Bugs restants non attribués : B23 (capitales superposées, typo) → à traiter dans PATCH-06 (données) et PATCH-11 (textes).
