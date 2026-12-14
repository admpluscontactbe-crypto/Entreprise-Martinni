# Leçons du terrain (missions du 21/11 au 14/12/2026)

Tiré du tableau de bord exporté (335 requêtes, 102 missions) et des discussions GhostMartinni,
Grimoire des Cendres, Blender Kiln et Martinni Redmi 9A. Ces règles s'appliquent à toute l'équipe.

## Ce que montrent les chiffres
- ParlonsCyber = 8,0 M tokens sur 39 missions : le codeur porte presque tout. Plusieurs missions à
  **plus de 100 % de contexte** (jusqu'à 227 %) : elles ont été compactées et ont perdu du fil.
- Le patron a estimé « ~1 min » des missions qui ont duré 18 à 30 min (2,5 M tokens) : quand il
  coordonne lui-même, il devient la mission la plus chère.
- Beaucoup de missions finissent par « Waiting for the run / run-all / the test » : attente de tests
  longs, relancés plusieurs fois.
- Des missions sont restées « en cours » des jours (coupure de limite) : missions fantômes.
- Deux limites de 5 h brûlées (25/11, 26/11) sur des audits + tests + compilations en boucle.

## Règles
1. **Contexte d'un agent > 80 %** : il rend son état et s'arrête ; Claude relance une mission
   neuve et plus petite. Jamais de mission prévue pour dépasser 100 %.
2. **Une mission = un lot clair** (un écran, un bug, un module). Le codeur reçoit des lots, pas « tout ».
3. **Le patron planifie, il ne code pas** : il rend un PLAN D'ÉQUIPE court puis s'arrête. Claude lance.
4. **Tests et compilations : une seule fois, à la fin d'un lot**, jamais en boucle d'attente.
   On regroupe plusieurs ajouts avant de lancer (jeu, APK, exe, autotests).
5. **Aucune attente active** (« Waiting for… ») : lancer en arrière-plan et rendre la main.
6. **Limite 5 h au-dessus de 80 %** : clôturer proprement (état écrit, rien en cours), /cowboy, FINI.
7. **Avant un audit sécurité ou une équipe de 3+** : /comptable d'abord, budget choisi par l'utilisateur.
8. **Livrables comme ghostmartinni** : dossiers numérotés, prêts à l'emploi d'abord
   (1-PC, 2-…, 3-Smartphone), le code source en dernier, un zip si demandé, et toujours le chemin
   d'accès complet de l'exe/apk dans la réponse finale.
9. **Désinstaller l'ancienne version** avant d'installer la nouvelle sur le téléphone ou le PC.
10. **Réponses à l'utilisateur** : courtes, en français, ce qu'il doit faire en une ligne.
    Quand il demande « tu as fini ? » ou « je teste quoi ? », c'est que le compte rendu n'était pas clair.
11. **Noms** : seuls les agents ont un prénom. Les skills sans agent s'appellent **Formation N**
    (numéro du registre) et gardent leur commande `/`.

## Mise à jour du 14/12/2026 (missions du 10 au 14/12)
- **Martinni Redmi 9A** : 129 requêtes, ~163 $, 8 h 12 de travail en 5 jours, 34 retours de tâches de
  fond, contexte max 78 %. Boucle « installé → continue » sur 0.6.5 → 0.6.9 avec les mêmes bugs
  (micro, internet) ; projet supprimé le 13/12, redemandé le 14/12.
- **Duel napoléonien** (vidéo IA locale) : 59 requêtes, ~16 $, 10 étapes validées une par une, puis
  tout refusé à la première vision du film et supprimé (19,6 Go).
- Ce qui a marché : budget du comptable par vagues (ÉQUILIBRÉ puis BEAUCOUP choisi par l'utilisateur),
  journal VeilleGarde à chaque étape, contexte resté sous 80 %, choix courts proposés en fin de message.

12. **Montrer le premier vrai résultat** (image, extrait, APK de test) avant de produire la suite, et
    annoncer les limites connues de l'outil au départ.
13. **Bug signalé deux fois** : test qui le reproduit avant toute nouvelle version ; ne jamais livrer
    « corrigé » sans mesure, écrire « non testé sur l'appareil » sinon.
14. **Supprimer un projet** : proposer d'abord un zip d'archive de la source (`outils/archiver.js`) ;
    lister ce qui a été installé (`INSTALLATIONS.md`, modèle `modele-installations.md`) pour tout
    désinstaller d'un coup.
15. **Fin de livraison** : une ligne « À installer : <fichier> sur <appareil> » (ou « rien à installer »).
16. **Amélioration continue (PDCA)** : une nouvelle leçon est datée ; à la mise à jour suivante on regarde
    dans `bilan.js` si l'alerte correspondante a baissé ; sinon on la transforme en détrompeur (hook,
    vérificateur) au lieu d'ajouter du texte.
