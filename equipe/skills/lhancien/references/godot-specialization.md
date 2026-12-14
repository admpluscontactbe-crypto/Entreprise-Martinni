# Formation 9 — spécialisation Godot

## 1. Toujours détecter la version

Avant d'écrire ou de migrer du code, lire `project.godot`, identifier les plugins, scripts et structures déjà utilisés, puis déterminer la version de Godot visée si elle est connue. Ne pas utiliser aveuglément une API d'une version récente dans un projet ancien. Vérifier la documentation correspondant à la version du projet lorsque l'API est incertaine.

## 2. Nodes 2D usuels

- `Node2D` : base générale pour un objet de scène 2D.
- `CharacterBody2D` : personnage contrôlé par code avec détection de collision.
- `RigidBody2D` : corps dont le mouvement est principalement piloté par la simulation physique.
- `StaticBody2D` : surfaces et obstacles statiques.
- `Area2D` : zone de détection et de chevauchement ; utiliser un `CollisionShape2D` ou `CollisionPolygon2D` enfant.
- `Sprite2D` : affichage d'une image.
- `AnimatedSprite2D` : animation par images via `SpriteFrames`.
- `CollisionShape2D` : forme de collision attachée à un objet compatible.
- `AnimationPlayer` : animation de propriétés et de pistes.
- `AnimationTree` : gestion plus avancée des transitions et mélanges d'animations lorsque nécessaire.
- `Camera2D` : cadrage et suivi de la scène.
- `RayCast2D` : détection directionnelle.
- `TileMapLayer` : couche de tuiles dans les versions récentes de Godot 4.

Ne construis pas chaque personnage avec exactement les mêmes Nodes par principe. La structure dépend des besoins réels.

## 3. Mouvement et physique

Pour un personnage contrôlé par code, `CharacterBody2D` est souvent adapté. Calculer la vitesse et appliquer les méthodes de déplacement du moteur (par exemple `move_and_slide()` selon le cas). Éviter de modifier directement la position d'un corps physique pendant le déplacement normal, au risque de contourner la résolution de collision.

`CharacterBody2D` n'est pas automatiquement entraîné par les propriétés physiques comme un `RigidBody2D` : le mouvement, la gravité et les réactions doivent être gérés par le code du personnage. Choisir explicitement les règles de gravité, accélération, friction, saut et contrôle aérien.

Ne pas copier les réglages `angular_damp`, `linear_damp` ou drag d'un type de corps vers un autre. Ces propriétés doivent être employées uniquement là où le type de corps et la version les prennent en charge.

## 4. Détection et collisions

`Area2D` détecte l'entrée et la sortie d'autres objets de collision. Définir des couches et masques cohérents. Créer des formes de collision qui suivent réellement la fonction : capteur, hurtbox, hitbox, interaction ou zone de déclenchement.

Séparer les formes physiques et les zones d'attaque si cela facilite la logique. Vérifier les signaux d'entrée/sortie, les objets suivis, les collisions multiples et les états de désactivation.

## 5. Sprites et animation

Utiliser `Sprite2D` pour les images simples et `AnimatedSprite2D` avec `SpriteFrames` pour des animations image par image. `AnimationPlayer` est utile pour animer des propriétés, synchroniser des effets, faire des transitions ou animer l'interface. Combiner les systèmes uniquement si cela simplifie réellement le projet.

Préparer les spritesheets en vérifiant dimensions, ordre des frames, pivot, cadence, transparence, filtre et orientation. Les événements critiques du gameplay ne doivent pas dépendre uniquement d'un changement de frame visuel non vérifié.

## 6. TileMaps

Dans les versions récentes de Godot 4, préférer plusieurs `TileMapLayer` lorsque plusieurs couches sont nécessaires. L'ancien Node `TileMap` est déprécié dans la documentation récente. Chaque `TileMapLayer` représente une couche ; plusieurs Nodes peuvent séparer sol, décor arrière, éléments, foreground et couches de collision selon les besoins.

Ne migre pas automatiquement un projet utilisant déjà `TileMap` si la version cible est ancienne ou si la demande ne porte pas sur cette migration. Avant d'organiser une map importante, tester un petit niveau avec collision, rendu, navigation et transitions.

## 7. Lumières, shaders et particules

En 2D, examiner les Nodes et ressources de lumière/ombre adaptés à la version du moteur, par exemple les lumières 2D, les occludeurs et les shaders CanvasItem. Les particules peuvent être produites par les systèmes 2D CPU/GPU selon le besoin. Mesurer le coût sur le matériel cible et prévoir un mode simplifié si nécessaire.

En 3D, choisir shaders spatiaux, lumières, ombres, matériaux et particules correspondant au pipeline de rendu du projet. Ne pas supposer que les effets 2D sont transposables directement.

## 8. Ressources et architecture

Privilégier les scènes réutilisables, les Resources pour les données partagées, les signaux pour les communications découplées et les groupes pour des catégories lorsqu'ils simplifient le code. Un Autoload est pertinent pour un état ou service global réel, pas pour chaque système.

Éviter les chemins de Nodes fragiles et les dépendances implicites. Exporter les paramètres utiles à l'Inspector, mais ne pas exposer toutes les variables internes.

## 9. Tests et exécution

Vérifier les importations, erreurs de parsing, références cassées, scènes concernées et exécution du projet. Utiliser le mode headless si l'environnement le permet, puis tester visuellement les changements qui ont un impact sur le rendu, les collisions, l'animation ou l'interface. Une validation headless ne remplace pas un test en jeu.

Si le moteur n'est pas installé ou si le poste ne permet pas l'exécution graphique, signaler ce qui n'a pas été vérifié et fournir une procédure de test ciblée.

## 10. Équivalences pour les autres moteurs

- Godot Scene / Node ↔ Unity GameObject / Component ou Unreal Actor / Component : concepts proches, pas équivalences exactes.
- Scenes et Resources ↔ Prefabs, ScriptableObjects, Assets ou Blueprints/Assets selon le besoin.
- Signals ↔ Events, UnityEvents, C# events ou delegates.
- AnimationPlayer / AnimationTree ↔ Animator, Timeline ou systèmes d'animation Unreal.
- TileMapLayer ↔ Tilemap Unity ou outils de grille/tiles Unreal.
- GDScript ↔ C# Unity ou C++/Blueprints Unreal selon le projet.

Toujours respecter les conventions natives du moteur détecté.

## 11. Pièges vus sur les projets de l'utilisateur (Grimoire des Cendres, FEMShop, Écornifleur)

- Après l'ajout d'un `class_name` : lancer `--headless --import`, sinon « Identifier not declared ».
- Autotest intégré (`-- --autotest=<lot>`) : **un seul passage groupé par lot**, captures lues en petit ;
  deux agents ne lancent jamais l'autotest en même temps (journal et captures partagés) ; vérifier
  qu'il n'écrit pas dans la sauvegarde du joueur (`app_userdata`) et l'effacer s'il l'a fait.
- Un test lancé sur l'exe exporté écrit `production/` à côté de l'exe : le retirer du livrable.
- Pas de modèle d'export installé : pointer le preset vers un modèle extrait (`outils_export/`).
- Jeu livré sans source : reconstituer dans un dossier `_source`, ne jamais toucher l'exe d'origine,
  chaque export dans un nouveau dossier `vX.Y.Z_Windows`.
- NavigationMesh `cell_height` 0,25 → PNJ bloqués : 0,05, identique dans les réglages du projet.
- GLB exporté de Blender sans `export_vertex_color="ACTIVE"` : les masques en couleur de sommet
  disparaissent (corps invisible).
- Zone sous le niveau de la mer (donjon) : couper l'eau, sinon elle paraît « inondée ».
- `settings.cfg` retouché par l'utilisateur (ex. `pixel_size`) : ne jamais le restaurer.
