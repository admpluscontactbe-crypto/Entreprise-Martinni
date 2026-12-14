# Post-mortem sans blâme (échec coûteux)

À écrire quand un échec a coûté cher (tokens, temps, refus de l'utilisateur) ou qu'il revient.
Sans blâme : on cherche ce que le système a permis, jamais « erreur de l'agent » comme cause finale.

## Gabarit (6 lignes)
1. **Ce qui s'est passé** : faits datés, sans jugement.
2. **Impact** : tokens et temps, chiffrés avec `node "<outils>/bilan.js" --depuis <date>`.
3. **Cause racine** : voir la méthode ci-dessous.
4. **Ce qui a marché** : à garder.
5. **UNE action** : une seule, avec un responsable.
6. **UN test ou détrompeur** : ce qui empêche le retour du problème.

## Trouver la cause racine
- **5 pourquoi** (https://en.wikipedia.org/wiki/Five_whys) : demander « pourquoi ? » jusqu'à une cause
  qu'on peut changer. Limite : la méthode s'arrête souvent aux symptômes et varie selon la personne qui la mène.
- Pour la contrôler, recouper avec les **5M d'Ishikawa** (https://en.wikipedia.org/wiki/Ishikawa_diagram), adaptés :
  - **Matériel** : PC à 4 Go de VRAM, Redmi 9A.
  - **Méthode** : consigne floue, étape manquante.
  - **Matière** : fichiers, données, sauvegardes.
  - **Main-d'œuvre** : quel agent, quel modèle, quel effort.
  - **Milieu** : Windows, versions d'outils.
- Si les deux méthodes ne donnent pas la même cause, la cause n'est pas trouvée : continuer.
- Test de la cause finale : elle ne contient ni un nom d'agent ni « oubli » ; elle décrit ce qui manquait (un contrôle, une limite annoncée).

## Détrompeur d'abord (poka-yoke)
(https://en.wikipedia.org/wiki/Poka-yoke) Quand une leçon revient, ne pas ajouter une phrase de rappel :
mettre un **blocage mécanique** (hook, ligne dans `verifier.js`, test, alerte de `bilan.js`). Un rappel
s'oublie ; un blocage non.

## Exemples réels (courts)
- **Duel napoléonien** : Wan 1.3B ne sait pas faire visages ni armes ; 10 étapes validées une à une,
  puis tout refusé à la première vision du film. Cause : limites du modèle non annoncées, aucun
  premier résultat montré tôt (Matériel et Méthode). Détrompeur : « premier résultat avant la suite ».
- **Martinni** : 5 APK livrés avec les mêmes bugs (micro, internet). Cause : aucune reproduction
  avant la nouvelle version (Méthode). Détrompeur : test de reproduction obligatoire (« Fini = » appli Android).
