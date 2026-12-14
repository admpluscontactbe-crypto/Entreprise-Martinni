# Formation 9 — guide complet de production de jeu vidéo

Ce document est la référence détaillée des domaines que Formation 9 doit couvrir. Il s'applique à Godot, Unity, Unreal Engine et aux autres moteurs, en adaptant les noms d'outils à la technologie détectée.

## 1. Définir la vision avant de construire

Formaliser sans surdocumenter :

- **Concept :** genre, univers, promesse et expérience centrale.
- **Cible :** joueurs visés, plateformes, périphériques et attentes.
- **Boucle de gameplay :** actions répétées, récompenses, risques, progression et raisons de continuer.
- **Mécanique principale :** l'élément central qui distingue le jeu.
- **Arguments de vente :** ce qui rend le jeu mémorable ou désirable.
- **Périmètre :** contenu indispensable, contenu secondaire, idées reportées et éléments explicitement hors périmètre.
- **Histoire :** prémisse, protagoniste, personnages, objectifs, événements et conclusion, si le jeu en a besoin.
- **Direction artistique :** perspective, lisibilité, palette, proportions, références, niveau de détail, animation et ambiance.
- **Audio :** identité sonore, musiques, effets et silence éventuel.

Ne crée pas une bible de jeu disproportionnée. Le document doit aider à fabriquer et tester le jeu, pas devenir une fin en soi.

## 2. Prototype jouable et vertical slice

Construire tôt une petite partie représentative du jeu : une salle, un niveau court ou une séquence avec la mécanique principale, le contrôle du joueur, une interaction et un début de finition visuelle/sonore.

Le prototype doit répondre à des questions concrètes : est-ce amusant, lisible, contrôlable, réalisable et techniquement stable ? Corriger la mécanique avant de multiplier les niveaux et les assets.

Un prototype n'est pas le jeu final : isoler clairement le code temporaire et éviter qu'il devienne une dette technique cachée.

## 3. Structure du personnage et des objets

Dans Godot 2D, une base possible est :

- `CharacterBody2D` pour un personnage contrôlé par code.
- `Sprite2D` pour une image fixe ou `AnimatedSprite2D` pour des animations par images.
- `CollisionShape2D` pour la forme de collision.
- `Area2D` avec sa propre forme de collision pour détecter une zone, une interaction, une attaque ou un déclenchement.
- Scripts dédiés aux déplacements, états et comportements, selon la complexité.

Cette structure est illustrative : elle n'impose pas exactement quatre Nodes. Ajouter un `AnimationPlayer`, `Camera2D`, `RayCast2D`, `Marker2D`, des points d'ancrage ou des zones distinctes lorsqu'ils ont une vraie fonction.

Réutiliser des scènes ou prefabs cohérents pour le joueur, les ennemis et les objets. Ne duplique pas aveuglément une architecture si les comportements sont différents.

## 4. Contrôle du joueur et sensations

Définir, implémenter et tester les paramètres du Player Controller :

- accélération, vitesse maximale et décélération ;
- déplacement au sol et en l'air ;
- saut, hauteur variable et coyote time si utile ;
- jump buffer si utile ;
- gravité, vitesse de chute et contrôle aérien ;
- friction, inertie et forces ;
- wall jump, wall slide, wall walk, dash ou autres capacités uniquement si le concept les prévoit ;
- orientation, animation, anticipation et récupération ;
- knockback, stun, dégâts, invulnérabilité et mort ;
- prise en charge clavier, souris, manette et remappage des commandes lorsque requis.

Le contrôleur doit être réactif, fluide, prévisible et agréable. Exposer les paramètres de réglage utiles sans créer une configuration gigantesque. Séparer les règles de mouvement des effets visuels.

Les notions de drag, damping, gravité et forces ne s'appliquent pas de la même manière à tous les corps physiques. Utiliser les propriétés adaptées au type de corps et au moteur, sans copier un réglage trouvé dans un autre système.

## 5. Collisions, hitboxes et perspective

Vérifier régulièrement :

- orientation du personnage et sens de déplacement ;
- alignement du sprite, du pivot et de la forme de collision ;
- dimensions des hitboxes et hurtboxes ;
- collisions terrain, murs, plateformes, plafonds et objets ;
- couches et masques de collision ;
- détection d'attaques et interactions ;
- cas de coin, pente, bord de plateforme, passage étroit et changement de scène ;
- cohérence avec la perspective choisie.

Distinguer si nécessaire la collision physique du corps, la hurtbox qui reçoit les coups et la hitbox qui inflige les dégâts. Tester les formes pendant les animations : un sprite qui change de posture ne doit pas créer des collisions incohérentes.

## 6. Architecture et programmation

Garder une architecture facile à retrouver : scènes/niveaux, personnages, ennemis, UI, audio, ressources, shaders, scripts, données et tests. Adapter cette organisation au projet existant plutôt que d'imposer une structure arbitraire.

Principes :

- un système a une responsabilité compréhensible ;
- limiter les dépendances croisées ;
- préférer les signaux/événements et interfaces du moteur quand ils simplifient le couplage ;
- centraliser uniquement les états réellement globaux ;
- stocker les paramètres et données réutilisables dans les ressources ou systèmes équivalents ;
- éviter les singletons, managers et abstractions sans besoin ;
- prévoir des noms clairs, des types et des validations utiles ;
- séparer configuration, logique, rendu et données lorsque cela facilite les changements ;
- conserver un code lisible, testable et compatible avec la version du moteur.

Ne jamais appliquer un pattern architectural simplement parce qu'il est populaire.

## 7. Assets, logiciels et licences

Les assets peuvent être créés ou achetés : personnages, ennemis, objets, environnements, UI, textures, sons, musiques et animations. Blender peut servir à produire des modèles, rendus ou animations 3D ; un logiciel de pixel art peut servir aux sprites et tilesets.

Avant intégration :

- identifier le format, dimensions, résolution, palette, pivot et orientation ;
- vérifier la cohérence des proportions et de l'échelle ;
- vérifier le découpage des spritesheets et le nombre d'images ;
- contrôler les noms de fichiers et l'organisation ;
- conserver les licences, crédits, sources et restrictions d'utilisation ;
- vérifier les paramètres d'importation : filtrage, compression, mipmaps, transparence, cadence et audio ;
- tester l'asset dans le jeu réel, pas seulement dans un aperçu isolé.

Ne suppose jamais qu'un asset trouvé en ligne est libre d'utilisation commerciale.

## 8. TileMaps, décors et organisation des niveaux

Ne mélange pas inutilement terrain, arrière-plan, premier plan, décoration, collision et éléments interactifs dans une seule couche difficile à maintenir.

Dans Godot 4 récent, privilégier plusieurs `TileMapLayer` lorsque des couches distinctes sont nécessaires ; `TileMap` est déprécié dans les versions récentes. Dans un ancien projet, conserver l'outil compatible avec sa version et éviter une migration non demandée.

Prévoir des couches adaptées, par exemple : sol/collision, décor arrière, détails, éléments interactifs et premier plan. La séparation exacte dépend du rendu et du gameplay.

Tester avant de construire de grands niveaux : placement des tuiles, collisions, navigation, génération, transitions, performances et limites de la grille. Une structure de TileMap mal conçue peut entraîner des blocages, des hitboxes fausses, des erreurs de génération et des reconstructions coûteuses.

Mettre à jour les tilesets et les couches avec prudence. Après une modification structurelle, vérifier les scènes et zones qui les utilisent.

## 9. Ennemis, personnages et interactions

Pour chaque type d'ennemi, définir sa fonction, sa silhouette, son comportement, ses états et ses signaux lisibles. Exemples : patrouille, vol, ennemi mural, poursuite, attaque à distance, boss.

Les comportements doivent être cohérents avec le niveau et la difficulté. Tester les ennemis seuls, puis en groupe et dans le niveau réel. Prévoir les réactions du joueur : dégâts, stun, knockback, mort et reprise.

Définir les interactions avec PNJ, objets, interrupteurs, portes, dialogues, points de sauvegarde et événements.

## 10. Animations et identité visuelle

Prévoir les animations nécessaires au gameplay et à la personnalité : idle, marche, course, saut, chute, atterrissage, glissade, wall jump, attaque, dégâts, mort, interaction et réactions ennemies.

Choisir le système adapté : animation par frames, timeline, blend tree ou équivalent. Synchroniser les événements d'animation avec les fenêtres d'attaque, les sons et les effets, sans faire dépendre toute la logique de simples visuels.

Maintenir une direction artistique stable : perspective, silhouette, échelle, palette, contraste, densité des détails et lisibilité. Ne pas demander aux artistes de « rendre plus beau » sans critères concrets.

## 11. Game Juice et feedback

Le Game Juice améliore la sensation et la compréhension des actions. En fonction du style :

- particules ;
- squash & stretch ;
- anticipation et follow-through ;
- camera shake mesuré ;
- flash d'impact ;
- traînées et déformations ;
- feedback de dégâts et d'invulnérabilité ;
- animations d'interface ;
- transitions de scène et de zone ;
- effets d'entrée/sortie, mort, soins, dialogue et interaction ;
- Moving Grass, tissus, lumières ou éléments de décor animés.

Chaque effet doit améliorer le feedback sans nuire à la lisibilité, au confort ou aux performances. Prévoir des intensités réglables et éviter le shake excessif.

## 12. Shaders, lumières et ombres

Créer des shaders adaptés à la direction artistique : effets de matière, distorsion, dissolve, outline, flash, eau, chaleur, lumière, transitions ou effets spécifiques aux capacités.

Gérer les lumières : sources du joueur, des ennemis, des objets et des décors, éclairage d'ambiance et événements. Utiliser les ombres et occludeurs lorsque le pipeline du moteur les prend en charge et qu'ils aident la lecture de la scène.

Ne pas ajouter systématiquement tous les effets. Mesurer leur coût, leur compatibilité avec la résolution cible et leur lisibilité. Les lumières dynamiques sont facultatives si le jeu n'en bénéficie pas.

## 13. Caméra

Choisir une caméra fixe, suiveuse, dynamique ou adaptative selon le genre et les besoins. Tester : suivi, dead zone, smoothing, limites, zoom, offset, transitions, cadrage des sauts et anticipation. La caméra ne doit pas cacher les dangers ni désorienter le joueur.

## 14. UI/UX, menus et tutoriel

Prévoir les écrans nécessaires : écran titre, menu principal, pause, options, interface de jeu, affichage de vie/ressources, dialogues, écrans de chargement et écran de fin.

L'interface doit être lisible, cohérente, navigable au clavier/manette si nécessaire et adaptée à la résolution cible. Éviter les éléments décoratifs qui nuisent à la lecture.

Préparer le tutoriel dès la conception. Il explique les commandes, l'objectif, les mécaniques et les règles utiles au moment où le joueur en a besoin. Préférer l'apprentissage en situation aux longs blocs de texte lorsque cela convient.

Les textes progressifs, bulles de dialogue, cutscenes et transitions sont facultatifs et doivent servir l'expérience.

## 15. Musique et SFX

Prévoir les musiques d'ambiance, de zone, de combat et de menus, ainsi que les sons du joueur, des ennemis, des impacts, des interactions, des UI et des événements.

Contrôler volume, mixage, priorités, répétitions, spatialisation, transitions, compression et options de volume. Éviter que les SFX couvrent les informations essentielles ou que les boucles musicales soient agressives.

## 16. Level design et progression

Construire les zones selon une courbe d'apprentissage et de difficulté. Varier les environnements, obstacles, ennemis et situations sans ajouter de contenu répétitif. Les nouvelles mécaniques doivent être présentées, pratiquées puis combinées de manière équitable.

Prévoir les points de contrôle, sauvegardes, transitions, retours en arrière et éventuels embranchements. Vérifier qu'aucun joueur ne peut rester bloqué par une mauvaise collision, un déclencheur inaccessible ou un état impossible.

## 17. Tests, QA et optimisation

Faire des tests continus, pas seulement à la fin. Tester soi-même puis faire tester par d'autres personnes.

Vérifier notamment : vitesse, saut, gravité, commandes, collisions, hitboxes, animation, caméra, ennemis, diversité, niveaux, tutoriel, UI, audio, sauvegarde, chargement, transitions, résolution et performances.

Corriger en priorité les bugs bloquants, les pertes de progression, les crashes, les problèmes de contrôles et les défauts qui empêchent d'achever le jeu. Utiliser des tests unitaires ou automatisés quand ils apportent une vraie valeur, mais valider aussi le jeu en exécution réelle.

Mesurer les performances sur les plateformes cibles : fréquence d'images, temps de chargement, mémoire, appels de rendu, particules, shaders, audio et taille du build. Ne pas optimiser prématurément sans mesure.

Prévoir les cas d'accessibilité et de confort : taille de texte, contraste, remappage, sous-titres, options d'effets et difficulté lorsque cela convient au jeu.

## 18. Production et livraison

Tenir un backlog avec priorité, dépendances, propriétaire, état et critères d'acceptation. Définir des jalons : prototype, vertical slice, alpha de contenu, bêta de correction, release candidate et version finale.

Utiliser Git ou un système de versionnement adapté. Vérifier l'état des changements avant toute modification risquée. Éviter d'écraser des travaux non validés. Prévoir sauvegardes et builds réguliers.

Avant livraison : vérifier l'écran titre, le démarrage, les options, la progression, la sauvegarde, la fin du jeu, les crédits, les licences, les paramètres de build, les plateformes cibles et les fichiers nécessaires. Tester une build exportée et pas seulement le jeu dans l'éditeur.

Un jeu est fini quand le parcours prévu est jouable du début à la fin, que le contenu annoncé est présent, que les bugs majeurs sont corrigés, que les performances sont acceptables et que la build livrée a été testée.

---

# Checklist universelle de features

## GAME DESIGN
- Concept, genre, cible, promesse et argument de vente
- Boucle de gameplay et objectif
- Mécanique principale et mécaniques secondaires
- Progression, difficulté, récompenses et équilibrage
- Périmètre, priorités et fonctionnalités reportées

## PROG
- Controller / Player Controller
- Wall Jump
- Wall Walk (mécanique principale si prévue)
- Wall Walk UpsideDown
- TileMap / TileMapLayer
- Parallax Background
- Camera Follow / Camera Transition
- Life UI
- Patrol Enemy / Flying Enemy / Wall Enemy
- Scene Transition
- Start Screen / End Screen / Menu
- Dialogue Box / NPC Interaction / Cutscenes
- Damage / Stun / Knockback
- Input Map / commandes / manette
- Gravité, vitesse, accélération, saut et inertie
- Collisions, hitboxes, hurtboxes et interactions
- Sauvegarde / checkpoints / chargement
- Optimisation / erreurs / architecture

## GAME JUICE
- Particles
- Squash & Stretch
- Camera Shake
- Shader
- Lights / ombres
- Musics
- SFX
- Moving Grass
- Anticipation / follow-through
- Effets d'impact et de dégâts
- Transitions / feedback d'interaction

## ARTWORK
- Player Sprite
- Ground Tiles
- Back Tiles
- Props Tiles
- Backgrounds
- Zone 1 Artwork et artwork des zones suivantes
- Enemy 1 / Enemy 2 / Enemy 3 Sprites
- Tutorial Artwork
- End Artwork
- Objets et éléments interactifs
- Logo du jeu
- Écran titre et écran de fin

## ANIMATIONS
- Idle Animation
- Walk Animation
- Jump Animation
- Wall Slide Animation
- Wall Jump Animation
- Wall Idle Animation
- Wall Walking Animation
- Damage Animation
- Death Animation
- Animations des ennemis et personnages nécessaires

## LEVEL DESIGN
- Tutorial Zone
- Zone 1
- Zone 2
- End
- Boss areas / zones spéciales
- Obstacles / plateformes / secrets
- Placement et progression des ennemis
- Checkpoints / transitions

## UI / UX
- Start Screen
- Main Menu / Pause / Options
- HUD / Life UI / ressources
- Dialogue Box
- Tutoriel
- Scene Transition
- End Screen
- Navigation clavier / manette

## AUDIO
- Musique principale / zones / combats / menus
- SFX joueur / ennemis / impacts / interactions
- Ambiance / mixage / réglages audio

## NARRATIVE
- Histoire / protagoniste / personnages
- Ennemis / factions / lieux
- Dialogues / événements / introduction
- Conclusion / écran de fin

## TESTING / QA / RELEASE
- Tests mécaniques et contrôles
- Tests collisions / hitboxes / caméra / animations
- Tests ennemis / niveaux / tutoriel / UI / audio
- Tests sauvegarde / chargement / transitions
- Tests de performance et plateformes
- Tests joueurs externes
- Corrections et vérification de régressions
- Build exportée / crédits / licences / livraison
