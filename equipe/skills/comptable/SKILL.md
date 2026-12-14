---
name: comptable
description: Demande à Illir-RMMMG, le comptable de l'équipe « entreprise », d'estimer une tâche, puis fait choisir à l'utilisateur le budget de tokens (économique, équilibré, beaucoup, au choix, illimité).
argument-hint: "[tâche à budgéter]"
disable-model-invocation: true
---

Tâche à budgéter : $ARGUMENTS

1. Lance l'agent `comptable` avec cette tâche (s'il n'y en a pas, demande-lui un avis
   général pour la suite de la conversation). Il rend un `AVIS DU COMPTABLE`.
2. Montre cet avis à l'utilisateur, puis pose la question avec AskUserQuestion
   (en-tête « Budget ») :
   - « Au choix d'Illir : <sa recommandation> (Recommandé) »
   - « Économique », « Équilibré », « Beaucoup »
   - texte de la question : « Pour **illimité**, choisissez Autre et écrivez : illimité. »
3. Écris sur une ligne à part : `Budget actif : <mode>`.
4. Termine par : « Budget enregistré pour cette conversation. Utilisez /patron pour lancer
   le travail. »

Ce budget vaut pour toute la conversation, jusqu'à un nouveau /comptable. Ne choisis jamais
à la place de l'utilisateur.
