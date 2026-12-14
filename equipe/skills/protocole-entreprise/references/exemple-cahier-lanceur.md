# **PROMPT — Création du lanceur officiel O.D.E : L'Ombre des Empires**

## **1\. Rôle et objectif**

**Tu es un développeur senior spécialisé dans les lanceurs de jeux vidéo PC, les interfaces gaming modernes, les applications desktop et les systèmes d'installation et de mise à jour.**

**Ta mission est de concevoir et développer un lanceur PC complet, moderne et professionnel pour O.D.E — L'Ombre des Empires, en t'appuyant sur les fichiers fournis :**

* **`ODE.zip` : contient le jeu HTML original `ode-ombre-des-empires.html`.**  
* **`espace.zip` : contient des éléments de référence, dont un lanceur ou installateur associé à Sillage Stellaire.**

**Analyse les fichiers avant de commencer. Utilise le projet ODE comme source de vérité pour le jeu et le second projet comme référence technique ou ergonomique lorsque son contenu le permet.**

**Le résultat attendu est un véritable lanceur fonctionnel, et non une simple maquette visuelle.**

## **2\. Identité visuelle**

**Créer une identité graphique sombre, immersive et épique, cohérente avec le titre « L'Ombre des Empires ».**

### **Direction artistique**

* **Univers médiéval fantastique, impérial et stratégique.**  
* **Interface sombre, avec des contrastes élégants.**  
* **Palette principale : noir profond, gris anthracite, rouge sombre et touches dorées.**  
* **Typographie lisible, avec des caractères de style épique pour les titres.**  
* **Illustrations et arrière-plans évoquant les royaumes, les empires, les batailles et les cartes anciennes.**  
* **Animations discrètes, transitions fluides et effets de survol soignés.**  
* **Interface professionnelle, sans surcharge visuelle.**

**Le lanceur doit donner l'impression d'être le portail officiel d'un jeu PC ambitieux.**

**Ne copie pas directement les éléments protégés du projet de référence. Adapte les bonnes pratiques de son interface et de son fonctionnement à l'identité propre d'ODE.**

## **3\. Interface principale**

**Créer une fenêtre desktop moderne avec une navigation claire.**

### **Écran d'accueil**

**Afficher :**

* **Le logo O.D.E.**  
* **Le titre complet « L'Ombre des Empires ».**  
* **Une illustration principale immersive.**  
* **Une zone d'actualités et d'annonces.**  
* **Le statut du jeu : installé, non installé, mise à jour disponible ou prêt à jouer.**  
* **La version installée et, si disponible, la dernière version publiée.**  
* **Un bouton principal dynamique.**

**Le bouton principal doit adapter son libellé à la situation :**

* **Installer le jeu**  
* **Télécharger la mise à jour**  
* **Jouer**  
* **Reprendre le téléchargement**  
* **Réparer le jeu**

**Ne présente jamais un jeu comme installé ou à jour si cet état n'a pas été vérifié.**

### **Navigation**

**Prévoir les sections suivantes :**

1. **Accueil — présentation et lancement du jeu.**  
2. **Actualités — annonces, mises à jour et nouveautés.**  
3. **Le jeu — description, fonctionnalités et captures d'écran.**  
4. **Paramètres — configuration du lanceur et du jeu.**  
5. **Assistance — aide, diagnostic et informations de version.**

**Les liens externes vers un site officiel, un serveur communautaire ou une page de support doivent être configurables. Ne crée pas de fausses adresses.**

## **4\. Installation du jeu**

**Le lanceur doit permettre d'installer ODE facilement sur un ordinateur Windows.**

**Fonctionnalités requises :**

* **Choix du dossier d'installation.**  
* **Vérification de l'espace disque disponible lorsque cela est pertinent.**  
* **Création des dossiers nécessaires.**  
* **Installation des fichiers du jeu.**  
* **Vérification de l'intégrité des fichiers.**  
* **Affichage de la progression.**  
* **Affichage du débit et de la quantité de données téléchargées lorsque ces informations sont disponibles.**  
* **Gestion des erreurs et possibilité de réessayer.**  
* **Reprise des téléchargements interrompus, si l'architecture de téléchargement le permet.**  
* **Détection d'une installation existante.**  
* **Possibilité de modifier le dossier d'installation.**

**Important : le jeu fourni est un fichier HTML autonome de grande taille. Analyse son fonctionnement pour déterminer s'il dépend de ressources externes, de fichiers annexes, de sauvegardes locales ou de fonctionnalités spécifiques du navigateur.**

**Ne suppose pas qu'un simple téléchargement depuis Internet est possible sans définir au préalable une source de distribution. Si aucune source distante n'existe, prévoir une installation locale depuis les fichiers fournis.**

**Ne supprime jamais les données utilisateur pour effectuer une mise à jour.**

## **5\. Lancement du jeu**

**Le lanceur doit ouvrir le jeu dans un environnement approprié et fiable.**

**Étudie deux solutions :**

* **Electron avec Chromium intégré, pour une application desktop utilisant les technologies web.**  
* **Tauri avec un moteur web adapté, si cette solution est compatible avec toutes les fonctionnalités du jeu.**

**Choisis la solution la plus appropriée après avoir inspecté le code HTML et testé ses dépendances.**

**Exigences :**

* **Lancement du jeu depuis le lanceur.**  
* **Vérification de la présence des fichiers requis.**  
* **Gestion correcte des chemins contenant des espaces et des caractères accentués.**  
* **Affichage d'un message explicite si le jeu ne démarre pas.**  
* **Prévention des lancements multiples accidentels.**  
* **Fermeture propre du jeu et retour au lanceur.**  
* **Conservation des sauvegardes et des préférences du joueur.**  
* **Possibilité de lancer le jeu en plein écran si cela est compatible.**

**Si le jeu fonctionne correctement dans une fenêtre Chromium intégrée, privilégie une expérience homogène plutôt que d'ouvrir systématiquement un navigateur externe.**

## **6\. Système de mises à jour**

**Concevoir une architecture permettant de mettre à jour le jeu sans réinstaller inutilement tous ses fichiers.**

**Prévoir :**

* **Vérification de la version disponible.**  
* **Comparaison entre version installée et version distante.**  
* **Téléchargement des fichiers nécessaires.**  
* **Vérification des sommes de contrôle.**  
* **Installation des mises à jour après validation de leur intégrité.**  
* **Conservation des fichiers utilisateur.**  
* **Retour à un état fonctionnel en cas d'échec, lorsque cela est techniquement possible.**

**La source de mise à jour doit être configurable.**

**Ne simule pas un serveur, une version distante ou un téléchargement réel si ces éléments n'existent pas. En l'absence d'infrastructure distante, implémente une architecture prête à être connectée à un serveur ultérieurement et indique clairement les fonctionnalités nécessitant ce serveur.**

## **7\. Paramètres**

**Créer un écran de configuration comprenant :**

* **Dossier d'installation.**  
* **Résolution de la fenêtre, si prise en charge.**  
* **Mode fenêtré ou plein écran.**  
* **Activation ou désactivation des animations du lanceur.**  
* **Langue de l'interface, avec le français comme langue initiale.**  
* **Options de diagnostic.**  
* **Bouton pour ouvrir le dossier du jeu.**  
* **Bouton pour consulter les journaux.**  
* **Fonction de vérification et de réparation des fichiers.**

**Les paramètres doivent être sauvegardés de manière persistante.**

**N'affiche que les options réellement prises en charge par le jeu ou par le lanceur.**

## **8\. Architecture technique**

**Adopter une architecture propre, modulaire et maintenable.**

**Séparer au minimum :**

* **L'interface utilisateur.**  
* **La gestion de l'installation.**  
* **La gestion des mises à jour.**  
* **Le lancement du jeu.**  
* **La gestion des paramètres.**  
* **Les journaux et diagnostics.**  
* **Les informations de version.**  
* **Les sources de distribution.**

**Choisir des technologies adaptées au projet, par exemple :**

* **Electron ou Tauri pour le desktop.**  
* **TypeScript pour la logique applicative.**  
* **React ou une technologie équivalente pour l'interface.**  
* **Un système de configuration local.**  
* **Un mécanisme de vérification d'intégrité des fichiers.**

**Ces technologies sont des options : justifie le choix final en fonction du contenu réel des archives.**

**Respecter les bonnes pratiques de sécurité : validation des chemins, absence d'exécution arbitraire de commandes, contrôle des fichiers téléchargés et séparation entre interface et opérations système.**

## **9\. Expérience utilisateur**

**Le lanceur doit être simple à utiliser, même pour un joueur débutant.**

**Prévoir :**

* **Une interface responsive à la taille de la fenêtre.**  
* **Des indicateurs de progression lisibles.**  
* **Des messages d'erreur compréhensibles.**  
* **Des confirmations pour les opérations destructrices.**  
* **Des états de chargement.**  
* **Des notifications non intrusives.**  
* **Une navigation cohérente.**  
* **Une gestion propre des interruptions et des fermetures de fenêtre.**

**Éviter les boutons décoratifs sans action réelle, les fausses barres de progression et les fonctionnalités uniquement simulées.**

## **10\. Livrables attendus**

**Produire un projet complet comprenant :**

1. **Le code source du lanceur.**  
2. **Une interface graphique finalisée.**  
3. **Le système d'installation adapté aux fichiers fournis.**  
4. **Le mécanisme de lancement du jeu.**  
5. **La gestion des paramètres.**  
6. **Les outils de diagnostic.**  
7. **Un fichier README avec les instructions de développement.**  
8. **Les dépendances et scripts de compilation.**  
9. **Une configuration permettant de produire un installateur Windows `.exe`.**  
10. **Un guide expliquant comment connecter ultérieurement un serveur de mises à jour.**  
11. **Une procédure de test couvrant l'installation, le lancement, les erreurs et la mise à jour.**

**Le livrable final doit être compilable et testable sur Windows. Si l'environnement de développement ne permet pas de produire directement l'exécutable, fournir le code source complet ainsi que les commandes exactes nécessaires pour le générer.**

## **11\. Méthode de travail obligatoire**

**Procéder dans cet ordre :**

### **Phase 1 — Audit**

* **Extraire et inspecter les archives.**  
* **Analyser le fichier HTML d'ODE.**  
* **Identifier les dépendances, les ressources et le mode de fonctionnement du jeu.**  
* **Examiner les fichiers disponibles du projet de référence.**  
* **Déterminer ce qui peut être réutilisé légalement et techniquement.**  
* **Identifier les éléments manquants pour assurer une installation et une mise à jour réelles.**

### **Phase 2 — Conception**

* **Définir l'architecture.**  
* **Définir les écrans et leurs états.**  
* **Définir le parcours d'installation et de lancement.**  
* **Choisir la technologie desktop.**  
* **Définir les formats de configuration et de version.**

### **Phase 3 — Développement**

* **Construire l'interface.**  
* **Implémenter les fonctions essentielles.**  
* **Intégrer le jeu fourni.**  
* **Ajouter la gestion des erreurs.**  
* **Ajouter les paramètres persistants.**  
* **Préparer le système de mise à jour.**

### **Phase 4 — Tests**

**Vérifier notamment :**

* **Installation sur un dossier vierge.**  
* **Détection d'une installation existante.**  
* **Lancement du jeu.**  
* **Fermeture et redémarrage.**  
* **Conservation des sauvegardes.**  
* **Gestion des fichiers manquants.**  
* **Gestion des interruptions.**  
* **Fonctionnement sans connexion Internet lorsque cela est possible.**  
* **Création de l'installateur Windows.**

### **Phase 5 — Livraison**

**Fournir le projet organisé, les instructions de compilation, les résultats des tests et les éventuelles limitations restantes.**

## **12\. Critères de réussite**

**Le projet est considéré comme réussi si :**

* **Le lanceur possède une identité graphique cohérente avec ODE.**  
* **Le jeu fourni peut être installé ou intégré correctement.**  
* **Le bouton Jouer lance réellement le jeu.**  
* **Les états d'installation reflètent la situation réelle.**  
* **Les paramètres persistent entre les sessions.**  
* **Les erreurs sont gérées proprement.**  
* **Le code est organisé et maintenable.**  
* **Le projet peut être compilé en application Windows.**  
* **Les fonctionnalités non disponibles sont clairement documentées.**

## **Instruction finale**

**Commence par analyser les fichiers fournis avant d'écrire le code. Ne remplace pas le jeu original par une démo fictive et ne réécris pas ses mécanismes internes sans nécessité.**

**Priorise un premier lanceur réellement fonctionnel avec une interface soignée, l'intégration du jeu, le lancement et la gestion des paramètres. Ajoute ensuite l'installation avancée, les mises à jour et les fonctionnalités secondaires.**

**Le résultat doit être un véritable lanceur desktop pour O.D.E — L'Ombre des Empires, conçu pour évoluer vers une distribution publique du jeu.**

&nbsp;

- &nbsp;