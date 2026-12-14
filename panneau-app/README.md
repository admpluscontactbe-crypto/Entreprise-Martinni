# equipe-entreprise — panneau de l'app

Mod Claude Code du projet « Équipe entreprise » (par Alexandre Tazerre, licence PUNDL 2.0, voir ../LICENSE).
Il ne consomme aucun token : il n'appelle jamais le modèle et recopie seulement ce que l'app
mesure déjà.

- `/equipe` ouvre un panneau à côté de la conversation : contexte de la discussion, limite
  d'utilisation (5 h et hebdomadaire), membres de l'équipe en cours avec leur temps estimé,
  tokens par membre, dernières missions.
- L'estimation (fourchette « d'habitude X à Y », fin prévue, rythme des limites) est le même calcul
  que dans le tableau de bord (`estimation.js`) ; l'historique garde 3000 requêtes (2 à 3 semaines).
- Une bande verte au-dessus de la zone de message indique quel membre travaille ; une bande d’alerte apparaît quand le contexte dépasse 80 %.
- `/dashboard` ouvre le tableau de bord complet (`../tableau-de-bord/index.html`) dans le
  navigateur par défaut.
- Après chaque réponse, il écrit dans `../tableau-de-bord/donnees/` : `limites.js`,
  `requetes.js` (chaque requête, la tienne ou celle d'un agent) et `sessions.js` (contexte
  de chaque discussion).

Installation : lancer `node installer.js` à la racine du projet (voir le README principal).
Tests : `claude plugin test .` et `claude plugin validate .` depuis ce dossier.
