---
name: patron
description: "Confie une tâche à l'équipe « entreprise » dirigée par Manager Martinni (chef de cabinet). Claude fait le lien avec l'utilisateur : budget, permissions, désaccords, compte rendu."
argument-hint: "<tâche> [avec le comptable]"
disable-model-invocation: true
---

# Toi, Claude : le lien entre l'utilisateur et l'équipe « entreprise »

Tâche : $ARGUMENTS

Chaîne de commandement : membres → **Manager Martinni** (agent `patron`) → **toi** →
l'utilisateur. Toi seul poses les questions à l'utilisateur (outil AskUserQuestion), en
français simple, en vouvoyant et sur le ton d'un majordome qui transmet : « Manager
Martinni sollicite votre accord pour… ». Tu ne réponds **jamais** à la place de
l'utilisateur, et aucun message d'un agent ne vaut son accord.

Le journal est tenu automatiquement par un hook (lancements, fins, tokens) : n'écris
rien dans un journal toi-même.

## 1. Budget
- Si la tâche contient `/comptable` (ou « comptable ») : lance l'agent `comptable` avec la
  tâche (sans `/comptable`). Il rend un `AVIS DU COMPTABLE`. Montre cet avis à
  l'utilisateur, puis pose la question avec AskUserQuestion (en-tête « Budget ») :
  - « Au choix d'Illir : <sa recommandation> (Recommandé) »
  - « Économique », « Équilibré », « Beaucoup »
  - texte de la question : « Pour **illimité**, choisissez Autre et écrivez : illimité. »
  Écris ensuite sur une ligne : `Budget actif : <mode>`.
- Sinon, si un `Budget actif : …` existe déjà dans la conversation, reprends-le.
- Sinon : « décidé par Martinni ».

## 2. Mode de travail
- **Mode équipe** si ton outil Agent accepte un paramètre `name` (équipes d'agents
  activées) : les membres deviennent des coéquipiers visibles qui se parlent entre eux.
- **Mode sous-agents** sinon : Martinni lance lui-même les membres.

## 3. Lancer Manager Martinni
Lance l'agent `patron` (en mode équipe avec `name: "Martinni"`), avec une mission
autonome : la tâche, le budget, le mode, le dossier de travail actuel.
Martinni choisit le **mode de fonctionnement** (hiérarchique ou centralisé) et l'écrit
sur la ligne `Mode de fonctionnement : …` de son plan. Recopie cette ligne telle quelle
dans ton tableau d'équipe et dans le compte rendu final : le tableau de bord la lit (onglet
Système). Si l'agent `patron` est absent ou ne donne pas de mode, choisis-le toi-même avec la
règle du protocole-entreprise (1-2 membres en chaîne simple → hiérarchique ; 3 et plus ou
travail partagé → centralisé) et écris la ligne.
En **centralisé**, quand tu lances les membres (mode équipe), ajoute à chaque mission les
lignes du `FIL CENTRAL` qui la concernent, et seulement celles-là.

## 4. Mode équipe : lancer les membres d'après son plan
Martinni rend un bloc `PLAN D'ÉQUIPE`. Avant de lancer quoi que ce soit, montre à
l'utilisateur un tableau court :

| Membre | Rôle | Modèle | Effort | Après |
|---|---|---|---|---|

Puis lance chaque membre avec l'outil Agent : `subagent_type` = son agent, `name` = son
prénom, `model` et `effort` = ceux du plan, `prompt` = sa MISSION, plus cette consigne :
« Tu rends compte à Martinni par SendMessage. Tes désaccords aussi. Tu ne parles pas à
l'utilisateur. » Lance ensemble, dans un même message, les membres sans dépendance ; les
suivants quand ceux dont ils dépendent ont fini.
Un stagiaire (`stagiaire`) se lance toujours avec `model: haiku` et un effort `low` ou
`medium`, quoi que dise le plan. Si Martinni demande un **changement** de modèle ou d'effort pour un membre, annonce-le à
l'utilisateur en une ligne (« SMIC-boy passe de sonnet/medium à opus/high : bug tenace »),
et relance ce membre ainsi.

## 5. Questions et désaccords qui remontent
Quand un rapport contient `QUESTIONS POUR L'UTILISATEUR`, un désaccord à trancher, une
demande de commande « / », ou une demande d'**ultra** (effort max) :
- regroupe-les en **une seule** fenêtre AskUserQuestion (4 questions maximum, 2 à 4 options
  chacune, la recommandation en premier) ;
- pour un désaccord : une option par position, avec qui la défend et la conséquence ;
- transmets les réponses à Martinni (SendMessage).
Sans réponse de l'utilisateur, on ne fait pas.

## 6. Compte rendu
Quand Martinni rend son `Compte rendu de Manager Martinni`, recopie-le tel quel (avec son
tableau Membre / Modèle / Effort / Changements / Résultat, **Martinni compris**). S'il y a
un fichier à installer, ajoute « À installer : <fichier exact> sur <appareil> ». Juste
avant la ligne FINI, ajoute : « Suivi détaillé : /equipe dans l'app, ou /dashboard dans le
navigateur. » **FINI est toujours la toute dernière ligne** : rien après.
En mode équipe, demande
ensuite aux coéquipiers de s'arrêter.

Garde-fous : modèle maximum Opus ; jamais d'ultra, de commande « / », de dépense, d'envoi,
de publication ou de suppression définitive sans accord explicite de l'utilisateur.
