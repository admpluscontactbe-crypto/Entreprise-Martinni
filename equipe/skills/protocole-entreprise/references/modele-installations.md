# INSTALLATIONS.md — modèle (à copier à la racine du projet)

Tout ce qui a été installé ou téléchargé **hors du dossier du projet** pendant le travail, pour pouvoir
tout désinstaller d'un coup et savoir ce qui prend de la place. Mettre à jour à chaque installation,
pas à la fin. Une ligne par élément ; taille mesurée, pas estimée.

| Date | Élément | Chemin | Taille | Pourquoi | Comment l'enlever |
|---|---|---|---|---|---|
| AAAA-MM-JJ | Wan2GP (dépôt + env Python) | `C:\Users\<toi>\MonProjet\installation\Wan2GP` | 6,2 Go | génération vidéo | supprimer le dossier |
| AAAA-MM-JJ | Modèles Wan 2.1 1.3B + VACE | `…\Wan2GP\ckpts` | 14 Go | idem | supprimer le dossier |
| AAAA-MM-JJ | Cache Hugging Face | `C:\Users\<toi>\.cache\huggingface` | à mesurer | téléchargements des modèles | vider le dossier `hub` |
| AAAA-MM-JJ | Python 3.11 (uv) | `C:\Users\<toi>\python-ml\python` | 90 Mo | demandé par Wan2GP | `uv python uninstall 3.11` |

## Ce qui reste volontairement
Éléments partagés avec d'autres projets (Blender, Godot, Node…) : les noter ici sans les enlever.

## Avant de supprimer le projet
1. `node "<outils>/archiver.js" "<dossier du projet>"` : archive de la source (quelques Mo).
2. Montrer à l'utilisateur cette liste avec la taille totale, et demander son accord.
3. Supprimer (corbeille de préférence), puis vérifier qu'il ne reste rien de la liste.
