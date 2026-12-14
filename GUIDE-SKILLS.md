# Équipe « entreprise » pour Claude Code — guide des skills et du tableau de bord

Par Alexandre Tazerre · version 3.0.1 · généré le 2026-12-14 · licence PUNDL 2.0 (usage personnel, aucune modification ni revente sans accord écrit).

## À l'IA qui lit ce fichier

Tu aides l'utilisateur à écrire des **prompts pour Claude Code**, en particulier pour ses jeux vidéo. Claude Code dispose de l'équipe décrite ci-dessous : des **agents** (membres qui travaillent en parallèle) et des **skills** (méthodes chargées par une commande `/nom`).

Règles pour un bon prompt :
1. Commence par **une seule** commande d'entrée, en général `/patron <mission>` (il compose l'équipe et rend un compte rendu terminé par FINI). Pour un travail ciblé, appelle directement un membre (`/codeur …`, `/designeur …`).
2. Donne l'objectif, le dossier ou les fichiers concernés, les contraintes (moteur, version, style), ce qui ne doit pas changer et le résultat attendu vérifiable.
3. Pour économiser des tokens, ajoute « avec le comptable » afin de faire choisir un budget, et ne cite que les skills utiles.
4. **Ne propose jamais un skill du secteur Bêta** sauf si l'utilisateur le demande explicitement : ils sont coûteux ou puissants et s'activent seulement à la main.
5. Écris en français simple. Pas de secret (clé API, mot de passe) dans un prompt.

Exemple :

```text
/patron avec le comptable — Jeu Godot 4 « Écornifleur » : ajoute un écran de pause (reprendre, options, quitter).
Fichiers : scenes/ui/. Ne change pas les scènes de niveaux. Style pixel art existant.
Charge lhancien côté code et humain pour les poses du personnage. Attendu : écran fonctionnel, testé, compte rendu.
```

## Organisation : secteurs et responsables

| Secteur | Responsable | Membres | Rôle du secteur |
|---|---|---|---|
| Direction générale | Manager Martinni | `/patron`, `/masterskills`, `/ange`, `/entreprise` | Pilotage, conception des équipes, garde-fous et choix des outils externes. |
| Finance & Administration | Illir-RMMMG | `/comptable`, `/taxetokens`, `/rh`, `/cowboy` | Budget de tokens, coûts, services et comptes externes. |
| Studio | PablooPicassoo | `/designeur`, `/coop-designeur`, `/rage`, `/humain`, `/marketweb` | Interfaces, direction artistique, refontes, plausibilité humaine, pages vitrines. |
| Développement & Jeu | ParlonsCyber | `/codeur`, `/lhancien`, `/gamejam`, `/copier-coller`, `/sprite`, `/cam` | Code, moteurs de jeu (Godot d'abord), game jam, reconstruction, juice, caméras. |
| Tests & Qualité | SMIC-boy | `/coop-codeur`, `/betatest` | Bugs, régressions, bêta-tests complets. |
| Sécurité | Batman | `/secucyber` | Audit défensif, durcissement, corrections prouvées. |
| Recherche & Rédaction | Lucie DELESCAILLE | `/technicien`, `/chercheurweb`, `/oldguard`, `/compterendu`, `/aberge` | Documents, recherche web, archives de consignes, comptes rendus, échanges brefs. |
| Renforts | Manager Martinni | `/stagiaire` | Stagiaires prêtés aux autres secteurs pour les petites tâches. |
| Tableau de bord | — | `/dashboard`, `/equipe` | Commandes zéro token du tableau de bord et du panneau de l'app. |
| Secteur Bêta (isolé) | **utilisateur seul** | `/general`, `/roi`, `/seemp4`, `/burnapp` | Skills puissants, coûteux ou expérimentaux : activation MANUELLE par l'utilisateur uniquement, jamais par le patron, un agent ou une sélection automatique. |

Chaîne de commandement : membres → responsables de secteur → Manager Martinni (`/patron`) → Claude → utilisateur. Le Roi (`/roi`) gouverne les missions et le Formation 17 (`/general`) maintient le pack ; tous deux sont au-dessus du patron mais en secteur Bêta (activation manuelle).

## Tous les membres

| Commande | Nom | Type | Secteur | À quoi il sert | Coût | Créé | Mis à jour |
|---|---|---|---|---|---|---|---|
| `/patron` | Manager Martinni | agent | Direction générale | Chef de cabinet : analyse, conçoit l'équipe, coordonne, arbitre ; compte rendu terminé par FINI. | élevé | 2026-11-17 | 2026-12-14 |
| `/masterskills` | Formation 1 | skill | Direction générale | Choisit, inspecte et conseille les skills, plugins et agents externes (Ponytail, Claude Code Game Studios…). | moyen | 2026-11-22 | 2026-12-14 |
| `/ange` | Formation 2 | skill | Direction générale | Sépare faits et suppositions, demande la bonne précision, bloque les actions risquées. | faible | 2026-11-22 | 2026-12-10 |
| `/entreprise` | Formation 21 | skill | Direction générale | Porte d’entrée : qui fait quoi, quelle commande taper, quand passer par /patron. | faible | 2026-12-10 | 2026-12-14 |
| `/comptable` | Illir-RMMMG | agent | Finance & Administration | Estime le coût d'une tâche et fait choisir le budget de tokens. | faible | 2026-11-17 | 2026-12-14 |
| `/taxetokens` | Formation 3 | skill | Finance & Administration | Conseiller tokens : estime, analyse exports et tableaux de bord, repère les postes coûteux, conseille patron et comptable. | faible | 2026-11-21 | 2026-12-14 |
| `/rh` | Formation 4 | skill | Finance & Administration | Services externes, API, clés, quotas, coûts, webhooks, MCP : inventaire, comparaison, intégration sûre. | moyen | 2026-11-21 | 2026-12-14 |
| `/cowboy` | Formation 5 | skill | Finance & Administration | Traque et ferme les tâches fantômes (tests, serveurs, boucles, agents) qui tournent sans but ; termine par FINI. | faible | 2026-12-04 | 2026-12-14 |
| `/designeur` | PablooPicassoo | agent | Studio | Interfaces et visuels impressionnants. | élevé | 2026-11-17 | 2026-12-04 |
| `/coop-designeur` | Sous-fifre | agent | Studio | Défauts visuels : couleurs, placement, proportions, lisibilité. | moyen | 2026-11-17 | 2026-12-14 |
| `/rage` | Formation 6 | skill | Studio | Refonte majeure d'une fonctionnalité, d'une interface ou d'un projet : audit, plan, exécution, vérification. | élevé | 2026-11-21 | 2026-12-14 |
| `/humain` | Formation 7 | skill | Studio | Plausibilité humaine : corps, mains, poses, animations, ergonomie des menus. | moyen | 2026-11-22 | 2026-12-14 |
| `/marketweb` | Formation 8 | skill | Studio | Page vitrine HTML responsive d'un jeu ou projet, avec ses vraies images et liens. | moyen | 2026-11-22 | 2026-12-14 |
| `/codeur` | ParlonsCyber | agent | Développement & Jeu | Code propre, rapide et sûr. | élevé | 2026-11-17 | 2026-12-14 |
| `/lhancien` | Formation 9 | skill | Développement & Jeu | Développement de jeux (Godot d'abord) : méthode, supervision, économie de tokens. | moyen | 2026-11-24 | 2026-12-14 |
| `/gamejam` | Formation 10 | skill | Développement & Jeu | Mode Game Jam : jeu jouable vite, périmètre maîtrisé, build livrable. | moyen | 2026-11-22 | 2026-12-14 |
| `/copier-coller` | Formation 11 | skill | Développement & Jeu | Reconstruit un jeu jouable à partir de captures, avec comparaison visuelle et discipline de tokens. | élevé | 2026-11-21 | 2026-12-10 |
| `/sprite` | Formation 12 | skill | Développement & Jeu | Game feel et juice : squash, shake, hit pause, particules, rumble… | moyen | 2026-11-22 | 2026-12-10 |
| `/cam` | Formation 13 | skill | Développement & Jeu | Caméras dynamiques : suivi, limites, zoom, transitions, points de vue. | moyen | 2026-11-22 | 2026-12-14 |
| `/coop-codeur` | SMIC-boy | agent | Tests & Qualité | Bugs imprévus, logique, interface conforme au design. | moyen | 2026-11-17 | 2026-12-14 |
| `/betatest` | Formation 14 | skill | Tests & Qualité | Teste toute l'application comme un vrai utilisateur : écrans, boutons, parcours, régressions. | élevé | 2026-11-21 | 2026-12-14 |
| `/secucyber` | Batman | agent | Sécurité | Audit, threat modeling, tests contrôlés dans le périmètre autorisé, corrections prouvées. | élevé | 2026-11-17 | 2026-12-04 |
| `/technicien` | Lucie DELESCAILLE | agent | Recherche & Rédaction | Rédaction, mise en forme, numérisation, copie fidèle Word/Excel/PDF/TXT/Markdown/Access. | moyen | 2026-11-17 | 2026-12-04 |
| `/chercheurweb` | Web smicard | agent | Recherche & Rédaction | Recherche web, sources recoupées et citées. | moyen | 2026-11-17 | 2026-12-14 |
| `/oldguard` | VeilleGarde | agent | Recherche & Rédaction | Met les consignes au clair et les archive en Markdown. | moyen | 2026-11-17 | 2026-12-14 |
| `/compterendu` | Formation 15 | skill | Recherche & Rédaction | Compte rendu de reprise de la discussion, enregistré dans un vrai fichier .txt. | faible | 2026-11-21 | 2026-12-14 |
| `/aberge` | Formation 16 | skill | Recherche & Rédaction | Réponses hors projet réduites à l'essentiel, sans perdre l'important. | faible | 2026-11-21 | 2026-12-10 |
| `/stagiaire` | slave | agent | Renforts | Petites tâches simples, toujours sur le modèle le plus léger. | faible | 2026-11-17 | 2026-12-14 |
| `/dashboard` | Tableau de bord | commande | Tableau de bord | Ouvre le tableau de bord dans le navigateur. Zéro token. | aucun | 2026-11-18 | 2026-11-18 |
| `/equipe` | Panneau de l'app | commande | Tableau de bord | Ouvre le panneau de l'équipe à côté de la conversation. Zéro token. | aucun | 2026-11-18 | 2026-11-18 |
| `/general` (Bêta) | Formation 17 | skill | Secteur Bêta (isolé) | Contrôle, corrige et améliore tous les skills et le tableau de bord de l'entreprise. | élevé | 2026-11-24 | 2026-12-14 |
| `/roi` (Bêta) | Formation 18 | skill | Secteur Bêta (isolé) | Gouvernance de toute l'équipe selon quatre modes : autoritaire, paternaliste, consultatif, participatif. | élevé | 2026-11-24 | 2026-12-14 |
| `/seemp4` (Bêta) | Formation 19 | skill | Secteur Bêta (isolé) | Analyse de vidéos MP4 ou de liens vidéo, après avoir demandé la durée et l'extrait. | élevé | 2026-11-21 | 2026-12-14 |
| `/burnapp` (Bêta) | Formation 20 | skill | Secteur Bêta (isolé) | Audit de sécurité défensif approfondi en Red Team / Blue Team, avec preuves et tests de non-régression. | élevé | 2026-11-21 | 2026-12-14 |

## Secteur Bêta — à ne jamais activer par défaut

- `/general` — Formation 17 : Contrôle, corrige et améliore tous les skills et le tableau de bord de l'entreprise. **Risque :** Peut modifier tous les skills, agents, le registre et le tableau de bord, en local et dans ~/.claude.
- `/roi` — Formation 18 : Gouvernance de toute l'équipe selon quatre modes : autoritaire, paternaliste, consultatif, participatif. **Risque :** Mobilise et commande toute l'équipe, patron compris : coût en tokens potentiellement très élevé.
- `/seemp4` — Formation 19 : Analyse de vidéos MP4 ou de liens vidéo, après avoir demandé la durée et l'extrait. **Risque :** Analyser une vidéo consomme beaucoup de tokens (images extraites).
- `/burnapp` — Formation 20 : Audit de sécurité défensif approfondi en Red Team / Blue Team, avec preuves et tests de non-régression. **Risque :** Équipe de 5 à 7 rôles : audit très long et très coûteux ; tests offensifs limités au périmètre autorisé.

## Le tableau de bord (zéro token)

Commande `/dashboard` (navigateur) ou `/equipe` (panneau de l'app). Il ne consomme **aucun token** : il relit seulement des fichiers écrits par un hook et par l'app.

| Onglet | Ce qu'il montre |
|---|---|
| Tableau de bord | Indicateurs, limite d'utilisation, répartition du catalogue. |
| Activité en direct | Missions en cours et historique, tokens par membre et par secteur. |
| Tokens par discussion | Ce que chaque agent ou skill a coûté dans chaque discussion. |
| Équipe entreprise | Membres classés par secteur, responsables, dates, secteur Bêta isolé. |
| Campus | Bureau isométrique : un membre apparaît à son poste quand il travaille vraiment ; sélection et copie de commandes. |
| Système de fonctionnement | Carte animée des deux modes (hiérarchique, centralisé) ; mode choisi par Martinni, missions en cours et responsables. |
| Générateur de missions | Coche agents, skills et protocoles : un seul bloc Markdown à coller dans Claude Code. |
| Guide | Ce document, téléchargeable. |
| Anthropic, Favoris | Requêtes, contexte, raccourcis Claude Code et tes favoris classés par catégories. |

Martinni, la mascotte, répond aux questions sur le tableau de bord **en mode local** (sans IA, zéro token). Le bouton Personnaliser (roue dentée) règle sons, fond d'écran, profil, pages visibles et catégories.

## Dossiers et dates

| Élément | Chemin | Créé | Mis à jour |
|---|---|---|---|
| Équipe (agents + skills) | `equipe` | 2026-11-17 | 2026-12-14 |
| Tableau de bord | `tableau-de-bord/index.html` | 2026-11-18 | 2026-12-14 |
| Panneau de l'app (/equipe) | `panneau-app` | 2026-11-18 | 2026-12-14 |
| Base de données : journal des missions | `tableau-de-bord/hook/journal-hook.js` | 2026-11-18 | 2026-12-14 |
| Registre de l'organisation | `equipe/registre.json` | 2026-11-24 | 2026-12-14 |
| Onglet Système de fonctionnement (modes hiérarchique / centralisé) | `tableau-de-bord/modules/systeme.js` | 2026-12-01 | 2026-12-10 |
| Base de données : dernier mode de fonctionnement annoncé | `tableau-de-bord/hook/journal-hook.js` | 2026-12-01 | 2026-12-14 |

---
Copyright (c) 2026 Alexandre Tazerre. Tous droits réservés. Voir LICENSE (PUNDL 2.0).
