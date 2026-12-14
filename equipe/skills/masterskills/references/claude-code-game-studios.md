# Fiche de référence — Claude Code Game Studios

Dépôt : https://github.com/Donchitos/Claude-Code-Game-Studios
README : https://github.com/Donchitos/Claude-Code-Game-Studios#readme

## Nature du projet

Le dépôt se présente comme un template de studio de développement de jeux vidéo pour Claude Code, avec agents, skills de workflow, hooks, règles et templates. Ce n'est pas simplement un skill isolé.

## Contenu annoncé dans le README consulté

- 49 agents spécialisés organisés en trois niveaux : directeurs, responsables de département et spécialistes.
- 74 skills dans la liste des commandes du README.
- 15 hooks.
- 14 règles, notamment des standards liés aux chemins/familles de fichiers.
- 62 templates.
- Spécialistes/sets de moteurs Godot 4, Unity et Unreal Engine 5.
- `project.yaml` comme source centrale de configuration.
- Niveaux `minimal`, `standard`, `full` via `modes.rigor`.
- `minimal` est annoncé comme défaut ; `/start` guide l'installation et `/settings` permet d'ajuster la configuration.

**Précaution sur le nombre de skills :** la description « About » du dépôt annonce encore 72, tandis que le README consulté annonce 74. Ne pas figer ce chiffre : examiner le checkout/tag/commit qui sera réellement installé.

## Prérequis et démarrage annoncés

- Git.
- Claude Code.
- Python 3 pour la lecture de `project.yaml` par les skills et hooks.
- Bash (fourni avec Git for Windows sur Windows).
- `jq` recommandé.
- Cloner ou utiliser comme template, ouvrir Claude Code dans la racine contenant `CLAUDE.md` et `project.yaml`, puis lancer `/start`.
- Éviter de démarrer Claude Code depuis un sous-dossier comme `src/`, car les hooks, deny rules et permission mode pourraient être sautés.

## Conseils de sélection

- Prototype court : commencer par `minimal`.
- Projet jeu structuré : `standard` peut équilibrer documents, QA et revue.
- Projet complexe/critique : `full` seulement si la traçabilité et les preuves supplémentaires valent leur coût.
- Pour un projet non jeu vidéo, vérifier la pertinence avant d'ajouter cette structure.

## URLs
- https://github.com/Donchitos/Claude-Code-Game-Studios
- https://github.com/Donchitos/Claude-Code-Game-Studios/blob/main/README.md
