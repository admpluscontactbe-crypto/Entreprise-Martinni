# Méthode de mesure et d'estimation

## 1. Normaliser avant de calculer

Construire une ligne par unité comparable (requête, mission, session ou période) et garder la source originale. Ne mélanger les niveaux que si leur relation est connue.

Pour chaque valeur, enregistrer si possible :
- nom de la métrique tel que fourni ;
- définition annoncée par la source ;
- unité ;
- période et fuseau ;
- périmètre (projet, session, utilisateur, équipe, agents inclus ou exclus) ;
- statut : mesuré, calculé, estimé ou inconnu.

## 2. Ne pas confondre les métriques

- **Input / prompt** : contenu envoyé au modèle.
- **Output / completion** : contenu généré par le modèle.
- **Cache read** : contenu récupéré depuis un cache. Le traitement financier dépend du fournisseur et du tarif applicable.
- **Cache write** : contenu mis en cache ; la tarification dépend du fournisseur.
- **Context window / contexte %** : niveau d'occupation ou indicateur de l'outil ; ce n'est pas automatiquement une consommation cumulée.
- **Requête / tour / appel outil** : unités différentes. Un tour peut entraîner plusieurs appels.
- **Agent mission** : une exécution déléguée ; vérifier si ses tokens sont déjà dans le total parent.
- **Coût API équivalent** : comparaison théorique avec une grille API, non nécessairement le montant facturé.
- **Coût abonnement** : forfait, quotas et limites peuvent être différents d'une facturation à l'usage.

Ne calcule un total que lorsque les catégories sont mutuellement exclusives et que la définition de la source est connue. Sinon, présente les catégories séparément.

## 3. Vérifier les doublons et chevauchements

Avant d'additionner :
1. aligner dates, fuseaux et périodes ;
2. vérifier si lignes détaillées et totaux agrégés sont tous deux présents ;
3. déterminer si le total équipe inclut les agents ;
4. rechercher les reprises, interruptions, relances et entrées cache ;
5. décrire les données manquantes ou incohérentes sans les corriger arbitrairement.

Si la source contient plusieurs tableaux qui ne concordent pas, conserver les chiffres de chaque tableau et expliquer le périmètre probable.

## 4. Estimer une mission future

Priorité aux missions historiques comparables (même type, modèle, taille, agent, outils et exigences de validation). Fournir :
- **bas** : déroulement simple, peu de reprises ;
- **probable** : déroulement normal ;
- **haut** : échecs, corrections ou recherches supplémentaires plausibles.

Indiquer les hypothèses et la confiance (faible / moyenne / élevée). Si aucun historique comparable n'existe, produire une estimation de planification explicitement approximative.

## 5. Comparer le rendement

Mesures possibles si les données existent :
- tokens par mission terminée ;
- coût réel par livrable accepté ;
- durée par livrable ;
- taux de reprise / corrections ;
- part des agents dans le total ;
- part des échanges de coordination ;
- écart prévision / réel.

Éviter de déclarer qu'un agent est inefficace à partir des seuls tokens. Tenir compte du résultat et de sa difficulté.

## 6. Présenter les incertitudes

Exemples de formulations :
- « 3,8 M indiqués par le tableau ; définition du total non précisée. »
- « 91,3 M cache read affichés séparément ; non additionnés au total faute de définition commune. »
- « Coût API équivalent estimé ; non assimilable à une facture d'abonnement. »
- « Les chiffres des agents semblent appartenir au détail des missions ; inclusion dans le total à confirmer. »

Ne jamais produire une précision décimale artificielle à partir d'estimations grossières.
