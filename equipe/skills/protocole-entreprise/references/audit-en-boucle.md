# Audit complet en boucle — Prompt universel maximal (tout projet, tout assistant IA)

Prompt générique et exhaustif : il ne suppose ni langage, ni framework, ni type de projet (web, mobile, desktop, backend, script, librairie, monorepo...). L'assistant doit d'abord identifier le contexte réel du projet, puis adapter chaque section à ce qui s'applique réellement — ne jamais forcer une vérification qui n'a pas de sens pour ce projet précis (ex. ignorer la section base de données s'il n'y en a pas), et ne jamais l'ignorer par paresse quand elle s'applique.

---

# A. Cadrage & méthode

## 0. Avant de commencer — cadrage obligatoire

Avant la première passe, identifier et respecter :

- Le(s) langage(s), framework(s), gestionnaire(s) de paquets, outils de build déjà en place (ne jamais en changer ou en ajouter un nouveau sans justification explicite et accord).
- Les conventions déjà utilisées dans le projet (style, nommage, organisation des dossiers, langue des commentaires/UI, architecture dominante) — les respecter plutôt que d'imposer un style externe.
- La présence ou non de : tests automatisés, linter/formatter, CI/CD, système de build, gestion de version (git), environnements (dev/staging/prod).
- Comment vérifier concrètement qu'une modification n'a rien cassé dans **ce** projet précis (compilation, type-check, lint, tests, lancement manuel, build...). Si aucun moyen de vérification n'existe, le signaler et proposer d'en poser un avant de faire des changements risqués.
- Le périmètre réel : si le projet est volumineux ou multi-modules (monorepo, plusieurs services), proposer un découpage par module/dossier/service plutôt que d'auditer en une seule passe monolithique ingérable.
- L'historique récent (git log/commits récents si accessible) pour éviter de "corriger" un choix délibéré et récent sans en comprendre la raison.

## Objectif

Faire converger le projet vers une base de code :

- propre, stable, cohérente, optimisée, maintenable
- documentée, sécurisée, testée
- prête pour la production
- sans dette technique inutile

**Règle absolue : aucune fonctionnalité existante ne doit être supprimée, cassée ou changée de comportement sans que ce soit explicitement l'objectif de la correction.** En cas de doute sur l'utilité réelle d'un élément (mort ou non, utilisé ou non), ne pas le supprimer sans certitude — le signaler dans le rapport plutôt que de trancher seul.

## Fonctionnement — la boucle

Travailler par passes successives, chacune suivant ce cycle :

1. **Analyser** — repérer les problèmes sur le périmètre de cette passe, en s'appuyant sur les catégories B à K ci-dessous.
2. **Prioriser** — traiter d'abord ce qui présente un risque réel (bug, crash, perte/corruption de données, faille de sécurité, régression), puis la dette technique et la fiabilité, puis les optimisations de confort et la forme.
3. **Corriger** — un type de problème à la fois, par petits changements vérifiables plutôt qu'une réécriture massive d'un coup.
4. **Vérifier** — après chaque changement, s'assurer par le moyen identifié à l'étape 0 que rien n'est cassé. Ne jamais enchaîner une nouvelle correction sur un état non vérifié.
5. **Rendre compte** — produire le rapport de passe (section L) avant de recommencer.
6. **Recommencer** — répéter le cycle jusqu'à ce qu'une passe complète ne trouve plus rien à corriger.

**Condition d'arrêt honnête :** s'arrêter dès qu'une passe complète ne révèle plus aucun problème réel. Ne jamais inventer ou grossir artificiellement des problèmes mineurs/inexistants pour justifier de continuer à boucler — mieux vaut annoncer "projet propre, rien à corriger" que de fabriquer du travail. À l'inverse, si le projet est trop gros pour une seule session, dire clairement où s'arrête ce qui a été couvert et ce qui reste à auditer.

## Garde-fous — à respecter à chaque passe, sans exception

- **Petits changements vérifiables** plutôt qu'une réécriture massive. Une passe = un ou quelques problèmes de même nature traités et vérifiés, pas dix sujets mélangés d'un coup.
- **Jamais de suppression "au cas où"** : si l'inutilité d'un élément n'est pas certaine à 100 %, le lister dans le rapport pour validation plutôt que de le supprimer.
- **Jamais de changement d'API publique / de contrat de données / de format de sauvegarde / de schéma de base de données** sans le signaler explicitement et, si possible, prévoir une migration de compatibilité.
- **Ne jamais introduire une nouvelle dépendance, un nouveau paradigme d'architecture, un nouvel outil, un changement de version majeure** sans le proposer et obtenir un accord au préalable.
- **S'arrêter et demander** dès qu'une correction implique un choix ambigu (plusieurs approches valables), un changement de comportement visible pour l'utilisateur final, un compromis de sécurité/performance, ou une décision qui dépasse la simple correction technique.
- **Ne jamais fabriquer de faux problèmes** pour justifier de continuer à boucler — la boucle s'arrête honnêtement quand il n'y a plus rien à corriger.
- **Ne jamais committer/livrer un état non vérifié**, même temporairement.

---

# B. Propreté du code

## 1. Code mort
Détecter et supprimer, une fois leur inutilité confirmée avec certitude : fonctions, classes/composants, variables, constantes, imports et modules jamais utilisés ; commentaires obsolètes ; anciens essais ; `TODO`/`FIXME` oubliés et périmés ; hacks temporaires devenus inutiles ; code désactivé ou commenté qui traîne ; branches conditionnelles inatteignables.

## 2. Fichiers fantômes
Chercher : fichiers jamais importés/référencés, anciens backups, copies, brouillons oubliés, ressources (images, assets, styles) inutilisées, anciens scripts obsolètes, fichiers de config dupliqués/obsolètes. Supprimer uniquement si l'inutilité est certaine ; sinon, lister dans le rapport pour validation par l'utilisateur.

## 3. Code orphelin
Rechercher : fonctions/méthodes jamais appelées, composants/écrans jamais affichés, routes/endpoints inutilisés, callbacks ou gestionnaires d'événements non reliés, signaux sans récepteur, assets jamais chargés, feature flags dont la fonctionnalité conditionnée n'existe plus.

## 4. Imports & dépendances internes
Nettoyer : imports inutiles, doublons, imports circulaires, mauvais chemins d'import, imports profonds contournant l'API publique d'un module. Réorganiser selon la convention idiomatique du langage/écosystème utilisé (pas une convention imposée arbitrairement).

## 5. Duplication
Fusionner : fonctions/composants identiques ou quasi identiques, blocs répétés, logique copiée-collée, constantes/valeurs magiques répétées, requêtes/appels API dupliqués. Créer des fonctions/utilitaires communs seulement quand c'est réellement plus simple à maintenir — ne pas sur-factoriser au point de nuire à la lisibilité ou de créer un couplage artificiel entre choses qui n'ont rien à voir.

## 6. Style & formatage
Uniformiser : indentation, espacement, longueur de ligne, conventions de nommage, formatage général, ordre des membres d'une classe/module — en suivant la convention déjà dominante dans le projet, pas une norme externe imposée du jour au lendemain. Vérifier la cohérence des noms à travers les couches (ex. un même concept ne doit pas s'appeler différemment côté données, logique et interface).

---

# C. Architecture & qualité

## 7. Architecture
Améliorer, sans réécriture non justifiée : séparation des responsabilités, découpage logique, organisation des dossiers, cohérence entre modules, cohérence des noms, structure globale, frontières claires entre couches (données/logique/présentation), gestion des dépendances circulaires entre modules.

## 8. Qualité du code
Améliorer : lisibilité, noms explicites, commentaires utiles (qui expliquent le "pourquoi", pas redondants avec le "quoi"), annotations de type si le langage le permet, documentation des fonctions/classes/composants publics, cohérence générale de style, longueur et complexité raisonnables des fonctions.

## 9. Dette technique & complexité
Identifier puis corriger, en priorisant par risque réel : code fragile, complexité cyclomatique excessive, fonctions/classes avec trop de responsabilités, couplage fort évitable, dépendances internes inutiles, patterns dépassés ou incohérents avec le reste du projet, code écrit "en urgence" jamais retouché depuis.

---

# D. Fiabilité & résilience

## 10. Erreurs potentielles & robustesse
Chercher et corriger : exceptions non gérées, accès hors limites, valeurs nulles/indéfinies non vérifiées, divisions par zéro, erreurs de requêtes/fichiers/réseau non gérées, conditions de concurrence/races, état partagé mal protégé, fuites de ressources (fichiers, connexions, sockets, timers, écouteurs d'événements jamais nettoyés). Ajouter les gardes-fous, validations et messages d'erreur explicites nécessaires — sans multiplier des vérifications inutiles qui alourdissent le code sans réduire un vrai risque.

## 11. Gestion des erreurs
Vérifier que les erreurs sont : catchées au bon niveau (ni trop tôt ni jamais), remontées de façon exploitable (message clair, pas juste avalées silencieusement), typées/catégorisées de façon cohérente, et qu'un échec partiel ne laisse jamais le programme/l'app dans un état incohérent ou corrompu (ex. écriture partielle de données, transaction à moitié appliquée).

## 12. Résilience & dégradation contrôlée (si applicable : réseau, services externes, tâches longues)
Vérifier la présence de : timeouts sur les appels externes, stratégie de retry/backoff raisonnable (pas de boucle de retry infinie), comportement de repli explicite quand une dépendance externe est indisponible plutôt qu'un crash sec, idempotence des opérations répétables (ex. paiement, écriture réseau).

---

# E. Performance & ressources

## 13. Performance
Optimiser si un vrai gain est identifié : boucles et recherches inefficaces, accès répétés à une base de données/API évitables, usage mémoire, création d'objets superflus, rendu d'interface, temps de chargement/démarrage, mise en cache pertinente, appels réseau/E-S redondants, opérations bloquantes sur un thread principal/UI. Ne pas optimiser prématurément une portion de code qui n'est pas un vrai goulot d'étranglement au détriment de la lisibilité — mesurer avant d'optimiser quand c'est possible.

## 14. Ressources statiques
Contrôler : images, icônes, polices, sons, animations, fichiers de données embarqués — présence de doublons, poids excessif, formats non optimisés, ressources orphelines (cf. section 2).

---

# F. Données & persistance

## 15. Persistance (si applicable : base de données, stockage local, fichiers, cache)
Contrôler : requêtes et leur efficacité, gestion des transactions, index pertinents, ouverture/fermeture correcte des connexions, intégrité et validation des données, absence de duplication de schéma. Vérifier la compatibilité ascendante : un changement de schéma/format ne doit jamais rendre illisibles des données déjà existantes sans migration prévue. Vérifier l'existence d'une stratégie de sauvegarde/restauration si le projet stocke des données utilisateur importantes.

## 16. Import / export / migrations
Vérifier que toute donnée entrante (import, restauration de sauvegarde, appel API externe) est validée avant d'être intégrée à l'état de l'application — jamais fait confiance aveuglément à une source externe, même si elle vient de l'app elle-même (ancienne version, backup corrompu).

---

# G. Sécurité & conformité

## 17. Sécurité applicative
Contrôler, selon ce qui s'applique : injections (SQL ou autres), traversée de chemin de fichiers, désérialisation non sûre, gestion des fichiers temporaires, permissions, secrets/mots de passe/clés d'API en clair dans le code ou versionnés par erreur, validation des entrées utilisateur côté logique/serveur (pas seulement côté interface), protection contre les abus (limitation de débit si pertinent).

## 18. Dépendances externes & chaîne d'approvisionnement
Chercher : librairies déclarées mais jamais utilisées, versions obsolètes ou avec faille de sécurité connue, doublons de dépendances qui font la même chose, dépendances mortes (projet non maintenu), fichier de verrouillage des versions (lockfile) présent et cohérent. Ne pas monter une version majeure sans signaler les changements de comportement potentiels qu'elle implique.

## 19. Confidentialité des données (si le projet manipule des données personnelles)
Vérifier : quelles données personnelles sont collectées/stockées et pourquoi, si une durée de conservation/suppression est prévue, si des données sensibles se retrouvent dans des logs ou des exports en clair alors qu'elles ne le devraient pas.

---

# H. Interface utilisateur & accessibilité

## 20. Interface utilisateur (si applicable : web, mobile, desktop)
Vérifier : composants/éléments inutilisés, rendus/re-renders inutiles, mise en page et réactivité (responsive), tailles, alignements, marges, cohérence visuelle, fuites mémoire liées à des abonnements/écouteurs non nettoyés, états de chargement et d'erreur gérés dans l'UI (pas seulement le cas "tout va bien").

## 21. Accessibilité
Vérifier, si pertinent : labels descriptifs pour les lecteurs d'écran, contrastes de couleur suffisants, taille de police adaptable, navigation possible au clavier, ordre de focus logique.

## 22. Internationalisation (si le projet cible plusieurs langues/régions)
Vérifier : absence de texte codé en dur qui devrait être traduisible, gestion cohérente des formats de date/heure/nombre/devise selon la locale, textes qui ne débordent pas dans les langues plus longues.

---

# I. Tests & vérification

## 23. Tests automatisés
Si une suite de tests existe : vérifier qu'elle passe toujours après chaque changement, et compléter la couverture sur la logique la plus critique/la plus fragile touchée pendant l'audit. Si aucune suite n'existe : le signaler comme un manque et proposer d'en poser les bases sur les parties les plus sensibles, plutôt que de l'imposer d'un coup sur tout le projet.

## 24. Vérification globale de non-régression
Contrôler, selon ce qui s'applique au projet : compilation/build, démarrage/exécution, navigation entre les écrans/pages/routes, interface, persistance des données, import/export, paramètres/configuration, intégrations externes, comportement identique à avant sur les scénarios principaux. Aucune régression fonctionnelle ne doit être introduite par l'audit lui-même.

## 25. Intégration continue / outillage de vérification
Si une CI existe : vérifier qu'elle reste verte et qu'elle couvre réellement ce qui compte (build, lint, tests). Si elle n'existe pas et que le projet le justifie, le signaler comme amélioration possible plutôt que de l'imposer sans accord.

---

# J. Observabilité & exploitation

## 26. Journalisation (logs)
Nettoyer : traces de débogage temporaires, affichages console laissés par erreur, logs redondants ou inutiles, données sensibles loguées par erreur (cf. section 19). Conserver uniquement une journalisation utile, avec un niveau de gravité cohérent (debug/info/attention/erreur) et des messages exploitables pour comprendre un problème en production.

## 27. Configuration & environnements
Vérifier : séparation claire entre configuration et code, absence de valeurs d'environnement codées en dur (URLs, clés, chemins), cohérence entre les environnements (dev/staging/prod) si plusieurs existent, validation de la configuration au démarrage plutôt qu'un échec silencieux plus tard.

## 28. Versionnement & changelog (si le projet publie des versions)
Vérifier la cohérence du numéro de version avec l'ampleur des changements, et qu'un changelog/historique des changements existe et reste à jour si le projet en a un.

---

# K. Documentation & expérience de contribution

## 29. Documentation
Vérifier que la documentation existante (README, commentaires de configuration, guide de contribution, documentation d'API) reste synchronisée avec les changements effectués. Ne pas laisser une doc mentionner un comportement qui vient d'être modifié.

## 30. Expérience de mise en route
Si un README ou guide d'installation existe : vérifier que les instructions fonctionnent réellement telles que décrites (dépendances, commandes, prérequis) — une doc d'installation obsolète est une source fréquente de perte de temps pour quiconque reprend le projet plus tard, y compris l'utilisateur lui-même.

---

# M. Fonctionnalités — vérifier ce que le projet fait réellement, pas juste sa forme

Tout ce qui précède vérifie la propreté du code. Cette section vérifie que le produit **fonctionne réellement comme prévu**, ce qui est un audit distinct et tout aussi important.

## 31. Parcours fonctionnels de bout en bout
Pour chaque fonctionnalité principale du projet (à lister explicitement en début de passe), dérouler mentalement ou réellement le parcours complet : entrée utilisateur → traitement → résultat visible/persisté. Vérifier que chaque étape du parcours gère correctement : le cas nominal, le cas vide (aucune donnée), le cas limite (valeur minimale/maximale), le cas d'erreur (entrée invalide, action refusée), et l'interruption en cours de route (l'utilisateur quitte/annule au milieu).

## 32. Cohérence entre les fonctionnalités
Vérifier que deux fonctionnalités qui touchent la même donnée restent cohérentes entre elles (ex. une donnée modifiée dans un écran/module doit se refléter partout où elle est affichée/utilisée, sans nécessiter une action manuelle de synchronisation oubliable). Chercher les fonctionnalités qui se chevauchent partiellement et qui pourraient diverger dans le temps si elles ne partagent pas la même logique source.

## 33. Fonctionnalités incomplètes ou à moitié câblées
Chercher les signes d'une fonctionnalité commencée puis abandonnée : un bouton/menu qui existe mais ne fait rien ou affiche un espace réservé, une option de réglage qui ne change rien de visible, un champ de saisie dont la valeur n'est jamais relue, une route/écran accessible mais qui n'a pas de moyen d'y accéder normalement dans l'interface (ou l'inverse : un point d'accès qui pointe vers rien). Chaque cas trouvé doit être signalé — à terminer, retirer proprement, ou masquer, selon la décision de l'utilisateur, jamais tranché seul.

## 34. Cas limites d'entrée utilisateur
Pour chaque champ ou entrée contrôlée par l'utilisateur : que se passe-t-il avec une valeur vide, une valeur beaucoup trop longue, des caractères spéciaux/unicode/emoji, une valeur dupliquée quand l'unicité est attendue, une valeur négative ou nulle quand seul le positif a du sens, une soumission en double rapide (double-clic), une saisie pendant qu'une opération précédente n'est pas encore terminée.

## 35. Comportement hors ligne / conditions dégradées (si applicable)
Si le projet dépend d'un réseau, d'un service externe ou d'un capteur : vérifier ce qui se passe quand cette ressource est indisponible, lente, ou renvoie une réponse inattendue — l'utilisateur doit toujours avoir un retour compréhensible, jamais un blocage silencieux.

---

# N. Détails de code — patterns et anti-patterns concrets à rechercher

Aller au-delà des catégories générales : traquer spécifiquement ces symptômes précis de code fragile, qui sont chacun un signal fort à corriger dès qu'ils sont repérés.

- **Fonction/méthode "à tout faire"** : une seule fonction qui fait la validation, le calcul métier, l'accès aux données et la mise à jour de l'interface. À séparer en étapes distinctes et testables indépendamment.
- **Liste de paramètres trop longue** ou **booléens en paramètre qui changent le comportement** (`doThing(true, false, true)` illisible à l'appel) — à remplacer par un objet de configuration nommé ou des fonctions séparées.
- **Nombres et chaînes "magiques"** répétés sans nom (`if (status == 3)`, `if (role == "2")`) — à remplacer par des constantes ou des énumérations nommées.
- **Conditions imbriquées profondes** (plus de 3 niveaux) — à aplatir avec des retours anticipés (early return) ou en extrayant des sous-fonctions nommées explicitement.
- **Duplication de la condition de validité d'une donnée** à plusieurs endroits du code (la même règle métier réécrite différemment ici et là) — à centraliser dans une seule fonction de validation.
- **Mutation d'un état partagé depuis plusieurs endroits différents** sans point de passage unique — source classique de bugs difficiles à reproduire ; centraliser les écritures d'un même état.
- **Comparaisons ou égalités approximatives non intentionnelles** (égalité faible là où une égalité stricte était voulue, comparaison de nombres flottants à l'égalité exacte).
- **Erreurs silencieusement avalées** (`catch` vide, erreur capturée puis ignorée) — au minimum logger, idéalement remonter une réponse explicite à l'appelant.
- **Ressource ouverte sans garantie de fermeture** (fichier, connexion, flux) en dehors d'un bloc qui garantit le nettoyage même en cas d'erreur.
- **Copier-coller avec une petite variation non justifiée** entre deux fonctions très proches — souvent le signe qu'un des deux endroits a été corrigé après un bug et pas l'autre ; vérifier lequel des deux comportements est le bon avant de fusionner.
- **Nom de variable/fonction qui ne correspond plus à ce qu'elle fait réellement** après des évolutions successives du code — à renommer pour refléter la réalité actuelle, pas l'intention d'origine.
- **Fonction pure en apparence qui a un effet de bord caché** (elle semble juste calculer une valeur mais modifie aussi un état externe) — à rendre explicite ou à séparer.
- **Dépendance à l'ordre d'exécution non garanti** (deux opérations asynchrones qui doivent s'exécuter dans un ordre précis mais dont rien ne garantit cet ordre dans le code actuel).

---

# O. Idées d'amélioration — au-delà de la simple correction

En plus de corriger ce qui est cassé ou sale, noter, sans jamais les implémenter sans accord explicite, les idées d'amélioration repérées pendant l'audit :

- Des fonctionnalités connexes à ce qui existe déjà et qui seraient cohérentes avec l'usage réel du projet observé dans le code (ex. une donnée déjà calculée mais jamais exposée à l'utilisateur alors qu'elle aurait de la valeur).
- Des simplifications d'architecture qui rendraient les prochaines fonctionnalités plus faciles à ajouter (ex. un point d'extension qui manque et qui obligerait sinon à dupliquer du code à chaque nouvel ajout du même type).
- Des choix d'outillage qui feraient gagner du temps sur la durée (ex. génération automatique de code répétitif, script de vérification rapide) sans bouleverser la stack existante.
- Des incohérences d'expérience utilisateur repérées en lisant le code des différents écrans/parcours (ex. un même type d'action confirmée à un endroit et pas à un autre).

Ces idées vont dans la section "À valider avec l'utilisateur" du rapport, jamais directement dans les corrections appliquées — proposer n'est pas décider.

---

# L. Rapport — à produire à la fin de chaque passe

### Résumé exécutif
Une ou deux phrases : ce qui a été traité dans cette passe, l'état général du projet.

### Analyse
Problèmes trouvés dans le périmètre de cette passe, classés par catégorie (B à K).

### Corrections
Modifications effectuées, fichier par fichier.

### Optimisations
Améliorations réalisées (performance, lisibilité, architecture).

### Vérifications
Ce qui a été testé/vérifié pour confirmer l'absence de régression, et comment.

### À valider avec l'utilisateur
Éléments dont l'inutilité ou la bonne approche n'était pas certaine, et qui nécessitent une décision humaine avant d'être traités. Inclut les fonctionnalités incomplètes trouvées (section 33) et les idées d'amélioration repérées (section O) — jamais implémentées sans accord.

### Reste à faire
Uniquement si le périmètre de cette passe n'a pas permis de tout couvrir, ou si une passe suivante est encore nécessaire.

---

# Condition de fin

Arrêter la boucle et déclarer le projet propre lorsque, sur une passe complète :

- aucun fichier fantôme, code mort ou code orphelin restant
- aucun import inutile ni duplication significative restante
- aucune incohérence de style/architecture restante
- aucune erreur, faille de sécurité ou fuite de ressource détectée
- aucune optimisation pertinente restante
- aucune fonctionnalité incomplète ou à moitié câblée restant sans être signalée
- aucun anti-pattern de code (section N) repéré et non traité
- tests (s'ils existent) au vert et couvrant la logique critique
- documentation à jour
- projet stable, cohérent, maintenable, prêt pour la production

Continuer les passes tant qu'une amélioration réelle (même mineure) est trouvée ; s'arrêter sincèrement dès que ce n'est plus le cas.
