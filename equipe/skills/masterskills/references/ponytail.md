# Fiche de référence — Ponytail

Dépôt : https://github.com/DietrichGebert/ponytail
Installation : https://github.com/DietrichGebert/ponytail/blob/main/INSTALL.md
Skill principal : https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail/SKILL.md

## Points vérifiés dans les pages consultées

- Ponytail décrit une approche de développeur senior minimaliste : plus petit changement qui résout complètement la tâche, sans sacrifier les tests, validations, sécurité ni accessibilité.
- Niveaux du skill principal : `lite`, `full` (défaut) et `ultra`.
- Skills/commandes documentés dans la page consultée : `/ponytail`, `/ponytail-review`, `/ponytail-audit`, `/ponytail-debt`, `/ponytail-gain`, `/ponytail-help`.
- Pour Claude Code, l'installation documentée est :
  1. `/plugin marketplace add DietrichGebert/ponytail`
  2. `/plugin install ponytail@ponytail`
  La page précise d'envoyer ces commandes dans deux prompts séparés.
- Les hooks de cycle de vie nécessitent Node dans le PATH du shell non interactif. Sans Node, les skills restent utilisables, mais les hooks peuvent afficher une erreur `node: command not found`.
- Licence du skill principal affichée : MIT. Vérifier néanmoins les licences de l'ensemble des composants/ressources que l'on souhaite redistribuer.

## URLs
- https://github.com/DietrichGebert/ponytail/blob/main/INSTALL.md
- https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail/SKILL.md
