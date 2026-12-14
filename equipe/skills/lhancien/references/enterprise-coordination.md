# Formation 9 — coordination du pack de skills d'entreprise

## 1. Modèle réaliste

Un skill est un ensemble d'instructions réutilisables. Ce n'est pas un agent toujours actif, et il ne reçoit pas spontanément un message quand un autre skill est invoqué. Les subagents/agents, lorsqu'ils sont disponibles et autorisés, peuvent exécuter des tâches séparées et renvoyer un compte rendu. Certains environnements prennent aussi en charge des équipes d'agents, mais elles ne doivent pas être supposées activées.

Formation 9 doit donc utiliser un **brief partagé comme source de vérité**, puis transmettre explicitement ce brief à chaque skill/agent réellement mobilisé. Il ne doit jamais prétendre envoyer une notification à des skills dormants.

## 2. Découverte du pack

Examiner les emplacements réellement accessibles :

- skills du projet dans `.claude/skills/` ;
- agents du projet dans `.claude/agents/` ;
- skills utilisateur Claude Code si leur répertoire est connu et accessible ;
- skills et agents de plugins/entreprise effectivement exposés à la session.

Pour chacun, recueillir d'abord le nom et la description. Ne lire le contenu complet que si son domaine correspond à une tâche ou si ses règles doivent être comparées. Ne parcourir ni caches, ni environnements virtuels, ni dossiers de dépendances.

Produire un inventaire succinct, sans modifier les fichiers d'origine des skills.

## 3. Brief partagé

Par défaut, utiliser `.claude/coordination/LHANCIEN_BRIEF.md`. Si le projet dispose déjà d'un emplacement de brief ou de protocole, respecter celui-ci. Ne jamais écraser un fichier existant sans le lire et conserver son contenu utile.

Le brief contient seulement :

1. Nom du projet et moteur/version.
2. Vision et boucle de gameplay.
3. Priorités actuelles.
4. Éléments validés et décisions verrouillées.
5. Contraintes artistiques et techniques.
6. Fichiers ou zones concernés.
7. Travail demandé à chaque rôle.
8. Critères d'acceptation.
9. Tests requis.
10. Points interdits, risques et dépendances.

Mettre à jour la date et le numéro de version du brief lorsque son contenu change réellement. Ne pas réécrire le document à chaque petite action sans changement de contexte.

## 4. Transmission aux spécialistes

Quand Claude invoque un agent ou un skill spécialisé, ajouter une instruction courte :

« Avant de commencer, lis `.claude/coordination/LHANCIEN_BRIEF.md` et les consignes de projet pertinentes. Travaille uniquement sur [périmètre]. Respecte les critères d'acceptation. Ne modifie pas les zones hors périmètre. À la fin, indique les fichiers touchés, les contrôles effectués, les limites et les conflits éventuels. »

Le message doit être adapté au rôle :

- Code : système, fichiers, comportements attendus, compatibilité, tests.
- Art/design : direction, silhouette, palette, perspective, format, animation, contraintes.
- Level design : rythme, progression, objectifs, placement, checkpoints, limites du niveau.
- Audio : événements, ambiance, timing, volume, formats et transitions.
- QA : scénario reproductible, résultat attendu, résultat observé, gravité et environnement.

## 5. Qui informer ?

Le brief commun doit servir à **l'ensemble du pack**, mais cela ne signifie pas qu'il faut démarrer chaque skill pour chaque tâche. Formation 9 :

- recense tous les skills visibles ;
- publie le contexte commun ;
- identifie ceux concernés ;
- transmet le contexte aux skills/agents invoqués ;
- n'active pas un spécialiste sans raison.

Cela évite les dépenses de tokens dues à l'exécution de skills inutiles. Pour qu'un skill consulté plus tard retrouve le contexte, le protocole partagé ci-dessous doit être ajouté au `CLAUDE.md` du projet.

## 6. Protocole à ajouter au CLAUDE.md du projet

Copier ce bloc dans le `CLAUDE.md` racine du projet si l'utilisateur souhaite que tous les skills mobilisés suivent la même consigne :

```md
## Coordination des skills — Formation 9

Pour toute tâche concernant le jeu, consulte d'abord `.claude/coordination/LHANCIEN_BRIEF.md` s'il existe, ainsi que les règles et documents directement concernés. Respecte les décisions, la vision, les contraintes et les critères d'acceptation qu'il contient. Ne modifie pas le périmètre sans raison. Si le brief est absent ou contradictoire, signale-le à Formation 9 au lieu d'inventer une décision. Travaille uniquement sur la tâche attribuée, limite les tokens et les changements inutiles, vérifie le résultat et rapporte les fichiers modifiés, les tests exécutés et les limites restantes.
```

Ne pas modifier automatiquement `CLAUDE.md` sans autorisation lorsque le propriétaire demande uniquement la création du skill. Lors d'une installation, proposer le bloc ou l'ajouter seulement si la demande l'autorise.

## 7. Supervision et résolution des conflits

Après réception des résultats :

- comparer aux critères d'acceptation ;
- contrôler les changements réels ;
- lancer les vérifications utiles ;
- détecter doublons, conflits de fichiers, dépendances et contradictions ;
- demander une correction ciblée au spécialiste concerné ;
- garder une seule version de vérité dans le brief et le tableau de tâches.

Si deux agents doivent toucher le même système, les séquencer ou définir des fichiers séparés. Ne pas fusionner mécaniquement deux résultats incompatibles.

## 8. Statuts recommandés

`À faire` → `En cours` → `À vérifier` → `Terminé`

Utiliser `Bloqué` lorsqu'une dépendance ou une décision empêche réellement la suite. Une tâche ne passe pas à `Terminé` sur la seule déclaration du spécialiste : Formation 9 doit contrôler les critères annoncés.
