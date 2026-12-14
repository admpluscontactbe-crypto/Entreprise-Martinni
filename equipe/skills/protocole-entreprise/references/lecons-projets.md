# Leçons des projets de l'utilisateur (règles qui valent pour tous)

Tirées des projets GhostMartinni / Martinni-Conclave, Grimoire des Cendres (Godot), E.T. (HTML5),
FEMShop (Blender/Godot), Martinni Redmi 9A (IA embarquée), Duel napoléonien (vidéo IA locale),
apps Expo (χρυσός, φιλόσοφος, caisse), DarkADM+. Mis à jour le 14/12/2026.

## L'utilisateur
- Il ne code pas : il valide sur ce qu'il voit. Fin de mission = ce qui a changé, où le trouver
  (chemin complet), quoi tester, en quelques lignes. Rapport ✅ vérifié / 🔧 corrigé / ⚠️ à décider.
- « tu as fini ? », « je teste quoi ? », « c'est pas clair » = compte rendu raté : refaire plus court.
- Il veut des **zips prêts à mettre sur le Drive** quand il le demande, et tout en français.
- « j'installe quoi ? » revient souvent : finir chaque livraison par une ligne
  **À installer : `<fichier exact>` sur `<appareil>`, depuis `<dossier>`** (et « rien à installer » sinon).
- Il avance par petites validations (« Oui, étape 5 », « Oui, refais-les ») : proposer 2 ou 3 choix courts
  à la fin, jamais un pavé de questions. « arrête, on reprend plus tard » = écrire l'état et s'arrêter net.

## Lancer, tester, installer
- **Jamais lancer** un jeu, `expo start`, un build, un APK sur téléphone ou un lanceur sans sa demande
  explicite ; une autorisation ne vaut que pour cette fois.
- Vérifier d'abord **statiquement** (tsc, verifier, relecture, tests Node), puis **un seul** passage réel
  groupé par lot ; captures lues en petit.
- Ne jamais toucher au téléphone (Redmi 9A, Samsung) sans demande ; un composant à la fois.
- Désinstaller l'ancienne version avant d'installer la nouvelle (APK, exe, raccourci de la barre des tâches).
- Exe Windows : proposer « lancement rapide » (onedir) **et** « fichier unique » (onefile, plus lent au démarrage).
- Windows ici : les installeurs MSI échouent (VersionNT=603) → versions portables zip. Node : `%USERPROFILE%\nodejs`.

## Montrer tôt, avant d'investir
- **Premier vrai résultat = le montrer** (capture, extrait vidéo, APK de test) et demander « on continue
  dans cette direction ? » avant de produire le reste. Duel napoléonien : 6 plans, montage, son, étalonnage
  faits sur des mesures ; refusé à la première vision (« personne n'a de visage, le sol bouge, glock »).
- **Annoncer les limites connues de l'outil dès le départ** (ex. Wan 1.3B sur 4 Go : pas de visages nets,
  pas d'armes d'époque, sol instable) : l'utilisateur choisit en connaissance de cause.
- Un **bug signalé deux fois** (micro, détection d'internet) : écrire d'abord un test qui le reproduit,
  puis corriger, puis dire « vérifié par … » ; sinon écrire « non testé sur l'appareil ».
- Estimations et mesures ne se mélangent pas : une valeur non mesurée est marquée « estimation ».

## Matériel réel de l'utilisateur
- PC portable : RTX 3050 Laptop **4 Go de VRAM**, ~16 Go de RAM (≈ 4 Go libres), disque C limité.
  Vérifier le matériel réel avant de planifier (la mission annonçait 8 Go). La RAM est le risque n°1 :
  fermer Edge et brancher le portable avant une longue génération ; un seul gros calcul à la fois.
- IA locale : seuls les petits modèles tiennent (Wan 1.3B, LLM ~1-3 B quantifiés). Préférer un service
  en ligne gratuit (ex. Space Hugging Face) quand la qualité compte ; demander l'accord avant tout
  téléchargement de plusieurs Go.
- Téléphone Redmi 9A : 2 Go de RAM, armeabi-v7a ; llama-server limité à 4 threads ; tout ralentit vite.

## IA embarquée (calibration)
- Mesurer avant d'affirmer : banc de questions (QCM, examen), objectif chiffré fixé par l'utilisateur
  (ex. 80 % puis 90 %), notation J (juste) / P (partiel) / F (faux).
- L'examen est **écrit par un autre membre** que celui qui entraîne, et jamais réutilisé comme données
  d'entraînement (sinon le score ment).

## Ne pas détruire
- Tests navigateur de jeux avec sauvegarde : seulement en mode essai (`?test=…`), jamais sur la vraie sauvegarde.
- Ne jamais écraser un fichier retouché par l'utilisateur (blend, shaders, sprites) ; c'est le nouveau
  qui s'adapte à l'existant (ex. E.T. : l'intérieur suit le sprite extérieur).
- Sauvegarde avant toute grosse refonte, puis versions numérotées (v1 → vN, correction 01…).
- **Avant de supprimer un projet**, proposer un zip d'archive de la source (quelques Mo) : Martinni
  supprimé le 13/12, redemandé le 14/12 → il a fallu repatcher l'APK en smali faute de source.
- Tenir un `INSTALLATIONS.md` dans le projet : chaque logiciel, modèle ou cache téléchargé avec son
  chemin et sa taille. À la désinstallation, tout y est (sinon : « et le truc de 70 Go ? »).
- Application Android sans source : `apktool` (smali) + **même clé de signature** que la version
  installée ; jadx sert seulement à lire.

## Qualité attendue
- Personnages humains et vêtements : validés un par un avant toute production (Formation 7 `/humain`).
- Mesurer avant d'affirmer qu'un défaut est corrigé (script de contrôle, test, capture).
- Design : sobre, cohérent, pas de placeholder ; le designeur valide avant que le codeur généralise.

## Projets : où reprendre
Chaque projet garde sa mémoire dans ses fichiers (CLAUDE.md, PROJECT_STATUS.md, docs/). Les lire en premier
au lieu de relire toutes les consignes. Sur un long projet par étapes, VeilleGarde (oldguard) tient un
journal (`Bibliotheque_VeilleGarde/` : étapes, décisions, questions) mis à jour à chaque étape : méthode
validée sur le Duel napoléonien, la reprise après « on s'arrête là » se fait sans rien relire d'autre. Les livrables suivent le modèle ghostmartinni :
`1-PC-lancement-rapide`, `2-PC-fichier-unique`, `3-Smartphone`, `4-Code-source`, + un zip.
