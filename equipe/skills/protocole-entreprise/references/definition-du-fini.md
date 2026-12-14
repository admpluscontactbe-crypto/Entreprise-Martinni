# Définition du fini et du prêt

Méthode : *Definition of Done* (https://en.wikipedia.org/wiki/Definition_of_done), adaptée à nos livrables.
Règle d'or : **une case sans preuve visible (capture, sortie de test, chemin) ne compte pas.**
Pourquoi : quand une mesure devient l'objectif, elle cesse d'être une bonne mesure (loi de Goodhart,
https://en.wikipedia.org/wiki/Goodhart%27s_law) : on coche sans vérifier. La case n'est qu'un signal ; la preuve fait foi.

## Fini = (par type de livrable)
**Jeu (Godot / HTML)**
- [ ] Lancé **une seule fois**, en mode test (`?test=…`, `--autotest=…`), jamais sur la vraie sauvegarde. Preuve : sortie du test ou capture.
- [ ] Aucun programme oublié. Preuve : sortie de `node "<outils>/fantomes.js"`.
- [ ] Source archivée avant toute suppression. Preuve : chemin du zip créé par `archiver.js`.
- [ ] Le bug demandé est corrigé ou la nouveauté est visible. Preuve : capture ou extrait de log.
- [ ] Ligne « À installer : … » (ou « rien à installer »). Preuve : la ligne elle-même, dans le message.

**Appli Android (.apk)**
- [ ] Build OK. Preuve : chemin et taille de l'`.apk`.
- [ ] Même clé de signature que la version installée (sinon mise à jour impossible). Preuve : empreinte comparée.
- [ ] Écran changé vérifié. Preuve : capture.
- [ ] Bug signalé = test de reproduction rejoué avant et après. Preuve : sortie du test ; sinon écrire « non testé sur l'appareil ».
- [ ] « À installer : <fichier> sur <téléphone> ».

**Vidéo / IA locale**
- [ ] Tient dans 4 Go de VRAM. Preuve : pic mesuré (pas supposé).
- [ ] Premier résultat montré à l'utilisateur avant la suite. Preuve : image ou extrait joint.
- [ ] Limites connues du modèle annoncées au départ (visages, armes, mains…).
- [ ] Licences relevées. Preuve : lien ou fichier de licence cité.

**Site / page web**
- [ ] Ouvert et vérifié, console sans erreur. Preuve : relevé de la console.
- [ ] Mobile 375 px lisible. Preuve : capture à cette largeur.
- [ ] Contrastes AA (4,5:1 pour le texte). Preuve : valeurs mesurées.
- [ ] Aucune donnée personnelle ni secret dans la page.

**Document**
- [ ] Relu en entier (orthographe, structure).
- [ ] Chiffres, dates et noms vérifiés à la source. Preuve : la source citée.
- [ ] Chemins complets, existants. Preuve : liste vérifiée.
- [ ] Champs `[À COMPLÉTER : …]` listés.

## Prêt = (avant de commencer)
- Budget choisi (économique, équilibré, beaucoup, illimité).
- Fichiers concernés nommés (et ceux qu'on ne touche pas).
- Critère visible de réussite écrit en une phrase (ce qu'on verra quand c'est fini).
Sinon : poser la question au patron plutôt que commencer.

## Checklists (à cocher, une preuve par ligne)
**Début de mission**
- [ ] `lecons-du-terrain.md` relu
- [ ] Budget et modèle connus
- [ ] Fichiers concernés listés
- [ ] Critère de réussite écrit
- [ ] Rien d'autre ne tourne (`fantomes.js`)

**Fin de livraison**
- [ ] Toutes les cases du « Fini » de son type, avec preuve
- [ ] Ce que j'ai lancé est fermé
- [ ] Rapport au format du protocole
- [ ] « À installer : … » écrit
- [ ] Hypothèses et risques déclarés

**Avant publication**
- [ ] Licence CC-BY : crédit de l'auteur écrit
- [ ] Musique commerciale : usage privé seulement, jamais publiée
- [ ] Aucune donnée personnelle, aucun secret, aucune clé
- [ ] Licences de tous les modèles et assets relevées
- [ ] Accord explicite de l'utilisateur
