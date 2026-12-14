// Guide Markdown unique (skills + tableau de bord), écrit pour qu'une autre IA (ChatGPT…) rédige
// de bons prompts Claude Code pour les projets de l'utilisateur. Partagé : navigateur (onglet Guide,
// bouton Télécharger) et Node (installer.js écrit GUIDE-SKILLS.md). Aucun appel réseau, zéro token.
(function (root) {
  function guideMarkdown(cat, now) {
    const date = (now || new Date(cat.genere || Date.now())).toISOString().slice(0, 10);
    const sect = Object.fromEntries(cat.secteurs.map(s => [s.id, s]));
    const name = id => (cat.membres.find(m => m.id === id) || {}).nom || id;
    const cell = s => String(s || '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
    const L = [];
    L.push(`# Équipe « entreprise » pour Claude Code — guide des skills et du tableau de bord`, '',
      `Par ${cat.auteur} · version ${cat.version} · généré le ${date} · licence PUNDL 2.0 (usage personnel, aucune modification ni revente sans accord écrit).`, '',
      '## À l\'IA qui lit ce fichier', '',
      'Tu aides l\'utilisateur à écrire des **prompts pour Claude Code**, en particulier pour ses jeux vidéo. Claude Code dispose de l\'équipe décrite ci-dessous : des **agents** (membres qui travaillent en parallèle) et des **skills** (méthodes chargées par une commande `/nom`).', '',
      'Règles pour un bon prompt :',
      '1. Commence par **une seule** commande d\'entrée, en général `/patron <mission>` (il compose l\'équipe et rend un compte rendu terminé par FINI). Pour un travail ciblé, appelle directement un membre (`/codeur …`, `/designeur …`).',
      '2. Donne l\'objectif, le dossier ou les fichiers concernés, les contraintes (moteur, version, style), ce qui ne doit pas changer et le résultat attendu vérifiable.',
      '3. Pour économiser des tokens, ajoute « avec le comptable » afin de faire choisir un budget, et ne cite que les skills utiles.',
      '4. **Ne propose jamais un skill du secteur Bêta** sauf si l\'utilisateur le demande explicitement : ils sont coûteux ou puissants et s\'activent seulement à la main.',
      '5. Écris en français simple. Pas de secret (clé API, mot de passe) dans un prompt.', '',
      'Exemple :', '', '```text',
      '/patron avec le comptable — Jeu Godot 4 « Écornifleur » : ajoute un écran de pause (reprendre, options, quitter).',
      'Fichiers : scenes/ui/. Ne change pas les scènes de niveaux. Style pixel art existant.',
      'Charge lhancien côté code et humain pour les poses du personnage. Attendu : écran fonctionnel, testé, compte rendu.',
      '```', '');
    L.push('## Organisation : secteurs et responsables', '', '| Secteur | Responsable | Membres | Rôle du secteur |', '|---|---|---|---|');
    for (const s of cat.secteurs) {
      const ms = cat.membres.filter(m => m.secteur === s.id);
      if (!ms.length && s.id === 'a-classer') continue;
      L.push(`| ${cell(s.nom)} | ${s.beta ? '**utilisateur seul**' : s.responsable ? cell(name(s.responsable)) : '—'} | ${ms.map(m => '`' + m.commande + '`').join(', ')} | ${cell(s.description)} |`);
    }
    L.push('', 'Chaîne de commandement : membres → responsables de secteur → Manager Martinni (`/patron`) → Claude → utilisateur. Le Roi (`/roi`) gouverne les missions et le Formation 17 (`/general`) maintient le pack ; tous deux sont au-dessus du patron mais en secteur Bêta (activation manuelle).', '');
    L.push('## Tous les membres', '', '| Commande | Nom | Type | Secteur | À quoi il sert | Coût | Créé | Mis à jour |', '|---|---|---|---|---|---|---|---|');
    for (const m of cat.membres) L.push(`| \`${m.commande}\`${m.beta ? ' (Bêta)' : ''} | ${cell(m.nom)} | ${m.type} | ${cell((sect[m.secteur] || {}).nom)} | ${cell(m.description)} | ${m.cout} | ${m.cree} | ${m.maj || m.cree} |`);
    const beta = cat.membres.filter(m => m.beta);
    if (beta.length) {
      L.push('', '## Secteur Bêta — à ne jamais activer par défaut', '');
      for (const m of beta) L.push(`- \`${m.commande}\` — ${m.nom} : ${m.description}${m.risques ? ' **Risque :** ' + m.risques : ''}`);
    }
    L.push('', '## Le tableau de bord (zéro token)', '',
      'Commande `/dashboard` (navigateur) ou `/equipe` (panneau de l\'app). Il ne consomme **aucun token** : il relit seulement des fichiers écrits par un hook et par l\'app.', '',
      '| Onglet | Ce qu\'il montre |', '|---|---|',
      '| Tableau de bord | Indicateurs, limite d\'utilisation, répartition du catalogue. |',
      '| Activité en direct | Missions en cours et historique, tokens par membre et par secteur. |',
      '| Tokens par discussion | Ce que chaque agent ou skill a coûté dans chaque discussion. |',
      '| Équipe entreprise | Membres classés par secteur, responsables, dates, secteur Bêta isolé. |',
      '| Campus | Bureau isométrique : un membre apparaît à son poste quand il travaille vraiment ; sélection et copie de commandes. |',
      '| Système de fonctionnement | Carte animée des deux modes (hiérarchique, centralisé) ; mode choisi par Martinni, missions en cours et responsables. |',
      '| Générateur de missions | Coche agents, skills et protocoles : un seul bloc Markdown à coller dans Claude Code. |',
      '| Guide | Ce document, téléchargeable. |',
      '| Anthropic, Favoris | Requêtes, contexte, raccourcis Claude Code et tes favoris classés par catégories. |', '',
      'Martinni, la mascotte, répond aux questions sur le tableau de bord **en mode local** (sans IA, zéro token). Le bouton Personnaliser (roue dentée) règle sons, fond d\'écran, profil, pages visibles et catégories.', '',
      '## Dossiers et dates', '', '| Élément | Chemin | Créé | Mis à jour |', '|---|---|---|---|');
    for (const d of cat.dossiers || []) L.push(`| ${cell(d.nom)} | \`${d.chemin}\` | ${d.cree} | ${d.maj} |`);
    L.push('', '---', `Copyright (c) 2026 ${cat.auteur}. Tous droits réservés. Voir LICENSE (PUNDL 2.0).`, '');
    return L.join('\n');
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = guideMarkdown;
  else root.guideMarkdown = guideMarkdown;
})(typeof window !== 'undefined' ? window : globalThis);
