# Exemple de tableau de bord — règles à généraliser

Cette référence décrit la manière de raisonner à partir d'un export fourni par l'utilisateur. Les chiffres ci-dessous sont **un exemple historique**, pas des seuils, tarifs ou valeurs par défaut.

## Ce que l'exemple montre

- Une synthèse de journée indique 35 requêtes plus 35 requêtes d'agents.
- Elle affiche 3,8 M de tokens et 91,3 M relus depuis le cache.
- Le coût API équivalent est estimé à 55,48 $ et déclaré inclus dans le forfait.
- Cinq discussions et plusieurs métriques de contexte sont présentées séparément.
- Un autre tableau liste 181 requêtes ; un tableau Missions en présente 42.
- Certains pourcentages de contexte dépassent 100 %.
- Un classement par membre répartit les tokens sur plusieurs agents.
- La source précise que les données sont mesurées par Claude Code.

## Leçons obligatoires

1. Ne pas additionner les 3,8 M et 91,3 M automatiquement. Le cache read est une catégorie distincte ; le schéma fourni ne prouve pas qu'il s'agit de tokens générés ou d'un total facturé.
2. Ne pas conclure que 55,48 $ ont été débités : la source décrit un coût API équivalent estimé, inclus dans le forfait.
3. Ne pas additionner 35 + 35, 181 lignes, 42 missions et les compteurs par agent sans vérifier s'ils représentent le même périmètre.
4. Ne pas corriger les contextes supérieurs à 100 % sans définition technique. Les signaler et demander une clarification si cela change la décision.
5. Utiliser la répartition par agent pour chercher les missions coûteuses, mais juger leur valeur au regard des livrables, pas du seul volume.
6. Ne pas mémoriser ces noms, chemins, chiffres ou dates comme les caractéristiques permanentes de l'utilisateur. Ils servent uniquement d'exemple de lecture.

## Généralisation

Appliquer exactement les mêmes précautions aux exports de n'importe quel outil, fournisseur, modèle, équipe, agent ou projet. Les noms de colonnes peuvent changer ; la signification doit être confirmée avant tout calcul.
