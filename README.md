<p align="center"><img src="tableau-de-bord/catalogue/logo.png" width="140" alt="Logo de l'entreprise, par Alexandre Tazerre"></p>

# Équipe « entreprise » pour Claude Code

Onze agents et vingt et une Formations (skills) rangés en **secteurs** (chacun avec son responsable), un secteur
**Bêta** isolé pour les outils puissants, et un **tableau de bord qui ne consomme aucun token** :
qui travaille et où (Campus isométrique), combien chaque membre coûte dans chaque discussion, ta
limite d'utilisation, un générateur de missions et Martinni, l'assistant local.

Par **Alexandre Tazerre** · licence [PUNDL 2.0](LICENSE) (usage personnel, ni modification, ni
redistribution, ni revente sans accord écrit) · guide complet : [GUIDE-SKILLS.md](GUIDE-SKILLS.md)

### Version 3.0.1 (2026-12-14) — correctifs
- **Alt+1 à 9** : les raccourcis ne marchaient pas sur un clavier AZERTY (Alt+1 donne « & », pas « 1 »). Ils lisent maintenant la touche physique ; le pavé numérique marche aussi ; AltGr reste libre pour taper ~ # { [.
- **Mobile** : Martinni recouvrait la barre de navigation en haut à droite. Le flou de la barre latérale le retenait ; il est maintenant en bas à droite. La mention « Alt+1 à 9 » est cachée sur écran tactile.
- **Tableau « Toutes les discussions »** : il défile aussi au clavier.
- **Garde-fou (hook)** : une suppression suivie d’une autre commande (`… && …`, `;`, `|`) était refusée à tort, le `&&` étant pris pour la racine du disque. Le garde-fou n’examine plus que les arguments de la commande de suppression elle-même, pas ceux des commandes voisines (un `tr '\n'` passait pour le lecteur N:). 10 cas ajoutés aux tests, les refus dangereux restent tous refusés.
- Chasse aux bugs : les 11 pages, leurs onglets, la recherche, les filtres (aucune ou toutes les discussions), la vue d’une discussion, les courbes, l’export, Martinni et le Système ont été testés sans aucune erreur.

### Version 3.0 (2026-12-14)
- **Menu « Vue »** (barre du haut, à côté de « Discussions ») : « Ensemble » (toutes les discussions cochées, cumulées, comme avant) ou **une seule discussion**. Dans ce cas, tous les onglets ne montrent qu’elle : tableau de bord, Conseils, activité, tokens, courbes, Campus, Système, Martinni, export. La limite d’utilisation reste globale ; les cases « Discussions » sont grisées.
- Le choix est gardé d’une ouverture à l’autre ; si la discussion est supprimée ou masquée, retour automatique à l’ensemble.
- **Tokens par discussion** : nouveau tableau « Toutes les discussions ensemble » en tête : une ligne par discussion, une colonne par agent (« Discussion (Claude) » = tes messages et les skills lancés dedans, puis les 8 agents les plus coûteux, le reste dans « Autres »), Total, Coût (mesuré par l’app sur la discussion principale ; pas de coût fourni pour les agents) et Contexte max. Onglets Tokens / Requêtes / Temps, cellules colorées selon l’intensité, ligne de total par agent. Cliquer le nom d’une discussion passe en vue de cette seule discussion (re-cliquer : retour à l’ensemble). Le détail des missions par discussion reste en dessous.
- **Source** : les requêtes mesurées par l’app (zéro token).
- **Design** du sélecteur et du tableau par PablooPicassoo.

### Version 2.9 (2026-12-14)
- **Estimation** (`tableau-de-bord/modules/estimation.js`, zéro token, testé dans `outils/outils.test.js`) : un seul calcul pour le tableau de bord et le panneau de l’app.
- **Missions en cours** : fourchette « d’habitude X à Y » (du quart aux trois quarts des 15 dernières missions du membre ; missions de plus de 3 h écartées ; moins de 3 missions → estimation de l’équipe), avec « reste ~N min · fin vers HH:MM », « devrait finir bientôt » ou « plus long que d’habitude (+N min) ». Avant : médiane des 10 dernières.
- **Limites** (5 h et hebdomadaire) : « À ce rythme (+N %/h), 100 % vers HH:MM » ou « pas d’épuisement prévu » (pente depuis la dernière remise à zéro ; au moins 3 mesures sur 10 minutes).
- **Requêtes** : temps médian + « 9 sur 10 en moins de … » (avant : moyenne) ; durée médiane d’une mission + « la moitié entre … et … ».
- **Mise à jour** : relecture toutes les 5 s, redessin des seules parties changées (fini les clignotements, panneaux ouverts gardés) ; pause onglet caché ; la pastille dit « Dernière donnée il y a … ».
- **Panneau de l’app** : même estimation ; garde 3000 requêtes (au lieu de 1000) pour une tendance sur 14 jours complète. Testé avec Node 26 ; bun toujours absent.
- **Design** des nouveaux éléments par PablooPicassoo.

### Version 2.8 (2026-12-14)
- **Recherche** Wikipédia + GitHub (doc officielle Claude Code) par Web smicard ; méthodes reprises : définition du fini avec preuves, post-mortem sans blâme (5 pourquoi + 5M), arrêt sur défaut ANDON, détrompeurs, Pareto, PDCA.
- **Garde-fou** (hook PreToolUse) : refuse la suppression d’un disque, du dossier personnel, du Bureau ou de ~/.claude ; demande confirmation pour force-push, reset --hard, git clean, vidage de corbeille, formatage.
- **Hook PreCompact** : le résumé automatique garde mission, désaccords, livraisons et règles.
- **`bilan.js`** et l’export du tableau de bord : ligne Pareto (part du coût des 3 discussions les plus chères).
- **`verifier.js`** : signale une description de skill trop longue (coût à chaque session).
- **Nouvelles références** : `definition-du-fini.md`, `post-mortem.md`.
- **Tableau de bord** : relu selon les heuristiques de Nielsen (designeur).

### Version 2.7 (2026-12-14)
- **Méthode** : améliorations faites par Claude Opus (code), le designeur sur Sonnet (design) et Lucie DELESCAILLE sur Sonnet (documents).
- **Conseils** :
  - tendance de la semaine (coût, requêtes et alertes, comparés à la semaine d’avant) ;
  - bouton **Exporter le bilan (.md)** ;
  - finition visuelle : forme en plus de la couleur pour chaque alerte, contrastes AA, focus visible, mobile, mouvements réduits.
- **Bug corrigé** : à l’ouverture, les modules du tableau de bord attendaient 5 s avant d’afficher les requêtes.
- **Coût de chargement** estimé en tokens pour chaque membre, sur la page Équipe.
- **Hook** : si une réponse livre un `.apk` ou un `.exe` sans la ligne « À installer : … », Claude est relancé une fois pour l’ajouter.
- **Installeur** :
  - un skill ou un agent retiré de la source est aussi retiré de Claude Code ;
  - les dossiers de skills sont remplacés en entier ;
  - nouvelle option `node installer.js --desinstaller` (la source et les données sont gardées) ;
  - tout cela est testé dans un dossier personnel temporaire.
- **Archiveur** : relit l’archive créée et s’arrête si elle est incomplète.
- **Vérificateur** : signale les membres sans section « Expérience de l’entreprise » et les SKILL.md trop longs. Les 7 membres concernés ont reçu leurs leçons.
- **Version web** : le skill sait que les outils `node` et les hooks n’existent pas sur claude.ai.

### Version 2.6 (2026-12-14)
- **Conseils** : nouveau panneau du tableau de bord (24 h / 7 j / 30 j / tout). Il applique les leçons du terrain à tes requêtes : contexte trop plein, bug signalé plusieurs fois, « j’installe quoi ? », travail refusé, livraisons en boucle. Martinni répond aussi à « des conseils ? ».
- **Outils zéro token** (`outils/`) :
  - `bilan.js`, le bilan Markdown d’une période ;
  - `fantomes.js`, les programmes de dev encore ouverts, avec Claude et ses MCP protégés ;
  - `archiver.js`, le zip de la source d’un projet avant suppression, qui gère accents et grec.
- **Rappels automatiques** : le hook ajoute une ligne de rappel quand tu écris « j’installe quoi ? », signales un bug, demandes de tout supprimer ou d’arrêter.
- **Panneau de l’app** : bande d’alerte au-dessus de la zone de message quand le contexte dépasse 80 %.
- **`/entreprise` avec arguments** (pas de nouvelle commande) : `état`, `bilan`, `conseils`, `fantômes`, `archive <dossier>`, `mise à jour`.
- **Protocole** : modèle `INSTALLATIONS.md`. `installer.js` écrit `~/.claude/entreprise.json` pour que les skills trouvent `outils/`. `verifier.js` le contrôle.

### Version 2.5 (2026-12-14)
- **Leçons des projets du 10 au 14/12** (Martinni IA embarquée, Duel napoléonien vidéo IA) : montrer le premier résultat avant la suite, bug signalé deux fois = test de reproduction, archive zip avant suppression, `INSTALLATIONS.md`, matériel réel (4 Go de VRAM), ligne « À installer : … » en fin de livraison.
- **Formations enrichies** : 14 `/betatest` (tester une IA embarquée, notation J/P/F), 9 `/lhancien` (pièges Godot), 7 `/humain` (vêtements 3D, vidéo IA), 19 `/seemp4` (contrôle d’une vidéo générée), 4 `/rh` (modèles locaux), 3 `/taxetokens` (repères de coût) ; agents codeur, coop-codeur, patron, VeilleGarde.
- **Noms** : derniers anciens prénoms retirés des titres (CONQUEST, ROBOT-MAN…) ; `verifier.js` contrôle désormais le titre de chaque Formation.

### Version 2.4 (2026-12-10)
- **`/entreprise`** (Formation 21) : porte d’entrée, qui fait quoi et quelle commande taper.
- **`/dashboard`** remplace `/tableau` pour ouvrir le tableau de bord.
- Protocole **`lecons-projets.md`** : habitudes de l’utilisateur tirées de tous ses projets.

### Version 2.3 (2026-12-10)
- **Noms** : seuls les agents gardent un prénom ; les autres skills deviennent **Formation 1 à 20** (mêmes commandes `/`).
- **Protocole** `lecons-du-terrain.md` tiré du rapport du 10/12 : contexte > 80 % = mission découpée, tests une fois par lot, patron qui planifie sans coder, livrables numérotés.
- **Tableau de bord** : l’export marque « interrompue » les missions sans fin depuis 6 h et signale les contextes > 100 %.
- **Dossiers** : `entreprise complet` unique, numéroté 1 à 5 (comme ghostmartinni).

### Version 2.2 (2026-12-04)
- **Tableau de bord** : nouvelle identité noir mat / cuivre / argent métallisé, fond « emblème »
  (`tableau-de-bord/catalogue/fond.jpg`, réglable dans Personnaliser), **aucun emoji** : une seule
  famille d'icônes SVG (`modules/icones.js`), reflets et particules argentées (coupés si le système
  demande moins d'animations), apparition des cartes en cascade.
- **Système de fonctionnement** : panneau « Pourquoi ce mode ? » calculé depuis le journal
  (nombre de membres lancés dans la session du choix, règle qui s'applique, verdict) et légende
  « mission réelle » / « chemin prévu ».
- **Skills** : bibliothèque de 19 protocoles de l'utilisateur dans
  `equipe/skills/protocole-entreprise/references/` (priorité des protocoles, travail propre,
  économie de tokens, audit en boucle, écriture humaine, numérisation, compilation onefile/onedir…),
  avec renvois depuis les agents concernés ; règle anti-gaspillage et règle des tâches fantômes.
- **Nouveau skill `/cowboy` (Formation 5)** : ferme les tests, serveurs, boucles et agents qui
  tournent encore sans but, puis écrit FINI.
- Restauration : ancien point `archives/avant-v2.2-2026-12-04/`, mis à la corbeille le 2026-12-10 (produit fini seulement).
- **Dashboard** : une discussion archivée ou supprimée dans l'app peut être **masquée** (menu Discussions ;
  l'app ne le signale pas aux mods) ; une discussion apparaît « réponse en cours » dès le début d'une réponse.
- **Version claude.ai** : `node outils/claude-ai.js <lien du tableau web>` fabrique un skill unique « entreprise »
  (`../2-Claude-ai-web/entreprise.zip`, avec `../2-Claude-ai-web/tableau-de-bord.html` en un seul fichier) où Claude joue lui-même Martinni et les rôles.

---

## Installation

Prérequis : [Claude Code](https://claude.com/claude-code) et [Node.js](https://nodejs.org) 18 ou plus.

```bash
git clone <adresse-du-dépôt> entreprise
cd entreprise
node installer.js
node outils/verifier.js
```

Sous Windows, `installer.ps1` fait la même chose. Ouvre ensuite une **nouvelle session**
Claude Code et tape `/dashboard`.

L'installeur :
- copie `equipe/agents` dans `~/.claude/agents` et chaque dossier de `equipe/skills` (avec ses
  `references/` et `scripts/`) dans `~/.claude/skills` ;
- régénère le catalogue du tableau de bord et `GUIDE-SKILLS.md`, avec la **date de dernière mise à
  jour** de chaque élément calculée depuis ses fichiers (la date de création vient du registre) ;
- ajoute à `~/.claude/settings.json` (l'ancien est gardé dans `settings.json.bak`) six hooks
  `SubagentStart` / `SubagentStop` / `UserPromptSubmit` / `Stop` / `PreToolUse` (Bash et PowerShell) / `PreCompact` et le panneau `panneau-app`.

Relance-le après chaque modification, ou si tu déplaces le dossier : il recalcule les chemins.
`node outils/verifier.js` contrôle tout sans token (noms, registre, secteur Bêta verrouillé,
copies installées identiques, hooks branchés, aucun appel réseau dans le tableau de bord).

## L'organisation

```
Toi ⇄ Claude ⇄ [Formation 18 /roi · Formation 17 /general : secteur Bêta, à la main]
              ⇄ Manager Martinni (/patron) ⇄ responsables de secteur ⇄ membres
```

| Secteur | Responsable | Membres et skills |
|---|---|---|
| 🏛️ Direction générale | Manager Martinni `/patron` | `/masterskills` Formation 1, `/ange` Formation 2, `/entreprise` Formation 21 |
| 💶 Finance & Administration | Illir-RMMMG `/comptable` | `/taxetokens` Formation 3, `/rh` Formation 4, `/cowboy` Formation 5 |
| 🎨 Studio | PablooPicassoo `/designeur` | `/coop-designeur` Sous-fifre, `/rage` Formation 6, `/humain` Formation 7, `/marketweb` Formation 8 |
| ⌨️ Développement & Jeu | ParlonsCyber `/codeur` | `/lhancien` Formation 9, `/gamejam` Formation 10, `/copier-coller` Formation 11, `/sprite` Formation 12, `/cam` Formation 13 |
| 🐞 Tests & Qualité | SMIC-boy `/coop-codeur` | `/betatest` Formation 14 |
| 🦇 Sécurité | Batman `/secucyber` | — |
| 📚 Recherche & Rédaction | Lucie DELESCAILLE `/technicien` | `/chercheurweb` Web smicard, `/oldguard` VeilleGarde, `/compterendu` Formation 15, `/aberge` Formation 16 |
| 🧃 Renforts | (patron) | `/stagiaire` slave |
| 📊 Tableau de bord | — | `/dashboard`, `/equipe` (zéro token) |
| ⚠️ **Bêta (isolé)** | **toi seul** | `/general` Formation 17, `/roi` Formation 18, `/seemp4` Formation 19, `/burnapp` Formation 20 |

- Les **responsables** ajoutent un `COMPTE RENDU DE SECTEUR` pour le patron quand leur secteur a travaillé.
- Un membre peut charger sans permission les skills **standards de son secteur** (ex. le codeur charge `lhancien` sur un jeu Godot).
- Le **secteur Bêta** ne s'active qu'à la main : ses skills ont `disable-model-invocation: true`, le
  patron et les agents ont l'interdiction de les lancer, et ni le Générateur ni « Tout sélectionner »
  ne les cochent.
- `/roi <mode> <mission>` gouverne l'équipe (autoritaire, paternaliste, consultatif, participatif) et
  écoute toujours le comptable. `/general` contrôle, corrige et améliore tout le pack, puis le réinstalle.
- La source unique de l'organisation (secteurs, responsables, dates de création) est
  [`equipe/registre.json`](equipe/registre.json). Le détail de chaque membre est dans [GUIDE-SKILLS.md](GUIDE-SKILLS.md).

Tous suivent le skill **protocole-entreprise** (Raisonner → Agir → Réfléchir → Vérifier) et
rendent compte au patron ; seul Claude te pose des questions et te transmet le compte rendu, terminé par **FINI**.

**Exemples**
- Tout confier : `/patron crée une page d'accueil pour mon appli`
- Avec le budget d'abord : `/patron crée une page d'accueil, avec le comptable`
- Budget pour toute la conversation : `/comptable`, puis `/patron …`
- Un membre seul : `/technicien rédige une lettre de résiliation`
- Faire débattre : `/patron fais débattre l'équipe : React ou HTML simple ?`

**Garde-fous** : zéro dépense, aucun envoi, aucune publication, aucune suppression définitive,
aucune commande « / » et pas d'effort maximal sans ton accord.

**Budgets d'Illir-RMMMG** : Économique (modèles légers, équipe minimale) · Équilibré (Opus pour
codeur, designeur, technicien ; Sonnet pour les assistants) · Beaucoup (équipe complète, effort
élevé) · Au choix (recommandation d'Illir) · Illimité (Opus partout, via « Autre »).

**Mode équipe (optionnel)** : avec `"CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"` dans le bloc
`env` de `~/.claude/settings.json`, les membres apparaissent comme coéquipiers visibles.

## Les tableaux de bord (zéro token)

| Où | Comment l'ouvrir | Ce qu'il montre |
|---|---|---|
| **Navigateur** | `/dashboard`, ou ouvrir `tableau-de-bord/index.html` | Pages ci-dessous. **Actualiser** redémarre la page et relit toutes les données (sinon toutes les 5 s) ; **Exporter** télécharge un `.txt` signé « Par Alexandre Tazerre », avec les parties que tu coches. |
| **App Claude** | `/equipe` ; bande verte au-dessus du prompt quand un membre travaille | Contexte de la discussion, limite, membres en cours avec temps estimé, tokens, dernières missions. |

| Page | Ce qu'elle fait |
|---|---|
| **Tableau de bord** | Indicateurs, **Repères** calculés sur ta machine (missions et tokens du jour, membre le plus actif / le plus coûteux sur 7 j, durée moyenne, missions interrompues, dernière mise à jour du pack), ta limite. |
| **Activité en direct** | Missions en cours et historique (avec l'icône du secteur) ; **tokens par membre, regroupés par secteur**. |
| **Conseils** | Les leçons du terrain appliquées à tes requêtes (24 h / 7 j / 30 j / tout) : contexte trop plein, bug signalé plusieurs fois, travail refusé, livraisons en boucle. |
| **Tokens par discussion** | Tableau « Toutes les discussions ensemble » (une ligne par discussion, une colonne par agent, onglets Tokens / Requêtes / Temps ; clic sur un nom = vue de cette discussion), puis, pour chaque discussion, ce que chaque agent ou skill a coûté (missions, durée, tokens). |
| **Équipe entreprise** | Membres classés par secteur, responsables, dates de création et de mise à jour, secteur Bêta isolé. |
| **🏢 Campus** | Bureau isométrique en pixel art : un membre apparaît à son poste **seulement pendant une vraie mission** et repart à la fin ; panneaux « n en mission » ; clic sur un bureau = détail. **Mes Skills** : recherche, filtre, réaffectation locale de secteur, **📋 copier la sélection pour Claude** (une commande par ligne). |
| **⧉ Système de fonctionnement** | Carte animée (lumières, zéro token) de la façon dont le travail circule : **Mode 1 hiérarchique** (organigramme : décisions qui descendent, comptes rendus qui remontent) et **Mode 2 centralisé** (réseau « cerveau » autour du FIL CENTRAL de Martinni). Affiche le mode réellement choisi (ligne `Mode de fonctionnement : …` lue par le hook dans `donnees/mode.js`), les missions en cours avec leur responsable, et l’état de chaque membre : actif, inactif, indisponible (Bêta). |
| **Générateur de missions** | Coche instructions, membres, skills (contenu complet) et protocoles (tokens, compte rendu, `/loop`) : aperçu en direct, **un seul bouton** copie tout le bloc Markdown. Sélections enregistrables pour tes autres projets. |
| **Guide** | `GUIDE-SKILLS.md`, toujours à jour, à télécharger et à donner à une IA comme ChatGPT pour qu'elle écrive tes prompts. |
| **Anthropic, Favoris** | Tes requêtes, le contexte par discussion, les raccourcis Claude Code ; tes favoris, rangés dans tes catégories. |

**Martinni** (la mascotte robot, en bas de la barre latérale) répond aux questions sur le tableau de
bord, tes agents, tes skills et tes tokens **en mode local** : sans IA, sans réseau, zéro token. Il
peut ouvrir une page, jamais modifier une donnée. Un branchement vers une IA locale est prévu
(`window.MartinniIA`, voir `tableau-de-bord/modules/martinni.js`) mais désactivé : il coûterait des tokens.

**⚙️ (en haut à droite)** : profil (pseudo, avatar), couleur, fond d'écran (dégradés ou ta propre
image), 5 effets sonores créés par le navigateur (clic, copie, début et fin de mission, Martinni) avec
volume et coupure, Martinni affiché ou non, pages visibles, catégories de favoris. Tout reste dans ton navigateur.

- **Ta limite** 5 h et hebdomadaire, avec l'heure de remise à zéro et sa courbe dans le temps.
- **Activité en direct** : qui travaille, depuis quand, temps estimé (médiane de ses 10 dernières
  missions), tokens et contexte de chaque mission d'agent.
- **Anthropic → Tes requêtes Claude** : chaque message (avec ou sans skill) et chaque agent :
  durée, tokens, coût équivalent API (estimation, inclus dans un forfait), modèle, projet.
- **Contexte par discussion** : une ligne par discussion Claude avec une barre qui se remplit
  (vert < 60 %, orange < 85 %, rouge = résumé automatique proche). Au clic : courbe du contexte,
  détail comme `/context`, agents lancés et leur contexte, fichiers mémoire chargés.
- **Choisir les discussions prises en compte** : menu « Discussions » en haut de chaque page, ou
  case à cocher sur chaque discussion. Le choix s’applique aux requêtes, missions, tokens et courbes
  (ta limite reste globale) et reste mémorisé dans le navigateur ; une nouvelle discussion est cochée d’office.
- **Voir une seule discussion** : menu « Vue » (à côté de « Discussions ») ; tous les onglets ne montrent plus qu’elle et les cases « Discussions » sont grisées.
- **Courbes au clic** sur chaque ligne (requête, journée, mission, membre, discussion, limite) ;
  survol pour lire les valeurs, « Voir les valeurs » pour le tableau.

### Pourquoi zéro token

Rien n'est demandé au modèle. Les chiffres viennent de l'app elle-même :
- `tableau-de-bord/hook/journal-hook.js` (hook) note chaque lancement/fin de membre, avec ses
  tokens et son contexte lus dans son transcript → `donnees/activite.js` ;
- `panneau-app` (un mod Claude Code) recopie après chaque réponse ce que l'app mesure déjà :
  limite → `donnees/limites.js`, requêtes → `donnees/requetes.js` (3000 dernières),
  contexte par discussion → `donnees/sessions.js` ; toutes les 5 s, le nom de chaque discussion (celui
  de la barre latérale de l’app) et si elle existe encore → `donnees/discussions.js`. Une discussion
  supprimée dans l’app disparaît du tableau au prochain **Actualiser**.
  Il faut qu’au moins une session Claude ouverte ait le panneau à jour ; sinon la page affiche une
  alerte rouge (remède : `/reload-plugins` ou une nouvelle discussion).

La page relit ces fichiers ; elle fonctionne ouverte directement depuis le disque (`file://`).

### Repartir à zéro

Déplace ou supprime les fichiers `.js` de `tableau-de-bord/donnees/` (garde `.gitkeep`), puis clique sur
**Actualiser** : la page se vide, et les nouvelles données arrivent à la prochaine réponse de Claude.

### Confidentialité

`tableau-de-bord/donnees/` contient le début de chacun de tes messages (90 caractères), tes
tokens et ta limite. Ces fichiers restent sur ta machine : le `.gitignore` les exclut du dépôt.

## Structure

```
installer.js / installer.ps1   installation (multiplateforme / raccourci Windows)
GUIDE-SKILLS.md                guide unique des skills et du tableau de bord (généré)
LICENSE                        licence PUNDL 2.0
logo-entreprise.png            logo en pleine taille
equipe/registre.json           organisation : secteurs, responsables, Bêta, dates de création
equipe/agents/                 les 11 agents
equipe/skills/                 les 33 skills (11 commandes d’agents, 21 Formations, le protocole)
                               + 2 commandes du panneau : /dashboard et /equipe
outils/verifier.js             vérificateur zéro token (utilisé par /general)
outils/bilan.js                bilan Markdown d’une période (alertes et discussions)
outils/fantomes.js             programmes de dev encore ouverts
outils/archiver.js             zip de la source d’un projet avant suppression
outils/claude-ai.js            fabrique la version claude.ai et le zip GitHub
outils/outils.test.js          tests des outils
tableau-de-bord/index.html     la page du tableau de bord
tableau-de-bord/modules/       Campus, Générateur, Martinni, personnalisation, organisation, guide, estimation.js
tableau-de-bord/catalogue/     catalogue généré (bibliotheque.js) et logo
tableau-de-bord/hook/          le hook de journal (+ son test : node journal-hook.test.js)
tableau-de-bord/donnees/       données locales, jamais publiées
panneau-app/                   le mod : /equipe, /dashboard, bande, collecte (+ tests)
```

## Tests

```bash
node tableau-de-bord/hook/journal-hook.test.js
node outils/verifier.js
node --test outils/outils.test.js
claude plugin test panneau-app
claude plugin validate panneau-app
```

## Limites connues

- Chaque agent consomme ses propres tokens : plus l'équipe est grande, plus ça coûte.
- La fenêtre de contexte d'un agent est supposée de 200 k tokens (1 M pour un modèle `[1m]`).
- Une mission de skill tapé à la main (`/rage`…) dure un tour de Claude : de la commande à la fin de sa réponse.
- Le Campus montre un personnage par mission en cours ; au-delà des places d'un bureau, un membre s'assoit dans un bureau voisin.
- Martinni répond par règles locales (pas d'IA) : il couvre le tableau de bord, l'équipe, les skills et les tokens.
- Le panneau de l'app utilise l'API de mods de Claude Code (accès anticipé) : elle peut évoluer.
- `/dashboard` ouvre le navigateur par défaut (Windows, macOS, Linux avec `xdg-open`).
