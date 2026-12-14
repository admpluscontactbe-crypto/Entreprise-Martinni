# Modèle de tableau de tâches — Formation 9

Créer le tableau dans le format déjà utilisé par le projet. Ne pas imposer ce modèle si une base de données, un dashboard ou un système de tickets existe déjà.

## Champs recommandés

| Champ | Usage |
|---|---|
| ID | Identifiant stable de la tâche |
| Catégorie | GAME DESIGN, PROG, GAME JUICE, ARTWORK, ANIMATIONS, LEVEL DESIGN, UI/UX, AUDIO, NARRATIVE, QA, RELEASE |
| Feature | Nom court de la fonctionnalité |
| Description | Résultat attendu, pas un journal de réflexion |
| Priorité | P0 bloquant, P1 essentiel, P2 utile, P3 facultatif |
| Statut | À faire, En cours, Bloqué, À vérifier, Terminé |
| Responsable | Formation 9, skill ou agent chargé |
| Dépendances | Tâches nécessaires avant celle-ci |
| Critères d'acceptation | Conditions vérifiables pour la clôture |
| Tests | Contrôles à exécuter |
| Mise à jour | Date de la dernière modification réelle |

## Exemple de lignes

| ID | Catégorie | Feature | Priorité | Statut | Critère d'acceptation |
|---|---|---|---|---|---|
| GD-001 | GAME DESIGN | Boucle de gameplay | P0 | À faire | Le joueur comprend l'action centrale et sa progression |
| PR-001 | PROG | Player Controller | P0 | À faire | Déplacement et commandes validés en jeu |
| PR-002 | PROG | Collisions / hitboxes | P0 | À faire | Aucun blocage ou impact incohérent dans les cas testés |
| AR-001 | ARTWORK | Sprite du joueur | P1 | À faire | Direction, dimensions et pivot conformes au brief |
| AN-001 | ANIMATIONS | Idle / Walk / Jump | P1 | À faire | Animations lisibles et raccordes au contrôleur |
| LV-001 | LEVEL DESIGN | Zone tutoriel | P1 | À faire | Le joueur apprend les commandes en situation |
| JU-001 | GAME JUICE | Feedback des impacts | P2 | À faire | Chaque impact important est compréhensible sans gêner la lecture |
| UI-001 | UI/UX | Écran titre | P1 | À faire | Démarrage et navigation fonctionnent |
| AU-001 | AUDIO | SFX joueur | P2 | À faire | Sons intégrés et volume cohérent |
| QA-001 | TESTING | Parcours complet | P0 | À faire | Le jeu se termine sans bug bloquant connu |

## Règles de gestion

- Une tâche doit être assez petite pour être testée indépendamment.
- Une feature personnalisée peut être ajoutée dans n'importe quelle catégorie.
- Ne crée pas de tâche dupliquée : actualise l'existante.
- Ne marque pas `Terminé` sans critères vérifiés.
- Les dates changent uniquement lors d'une mise à jour réelle.
- Garder les tâches facultatives séparées des exigences indispensables.
