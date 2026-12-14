// Générateur de missions : on coche consignes, membres, skills et protocoles ; un seul bloc Markdown est
// assemblé et copié en une fois. Bibliothèque extensible : les skills viennent du catalogue (ajouter un
// skill dans equipe/ puis relancer installer.js suffit) ; rôles et protocoles sont dans GEN_LIB ci-dessous.
// Tout est local (localStorage) : zéro token, aucun réseau.
const GEN_KEY = 'skillbase_generateur_v1', GEN_PRESETS = 'skillbase_generateur_presets_v1';
const GEN_OBLIG = ['comptable', 'codeur', 'designeur', 'coop-codeur', 'coop-designeur']; // travail obligatoire selon la consigne de l'utilisateur
const GEN_LIB = {
  roles: [
    { id: 'patron', titre: 'Directeur de projet' },
    { id: 'comptable', titre: 'Responsable financier', texte: 'Tu gères le coût des missions.\n- Estime le budget de tokens nécessaire.\n- Analyse les dépenses.\n- Propose un budget adapté.\n- Identifie les risques de dépassement.\n- Conseille le patron sur les économies possibles.' },
    { id: 'codeur', titre: 'Développeur', texte: 'Tu gères l\'écriture et la correction du code.\n- Code propre, rapide et sécurisé.\n- Respect de l\'architecture existante.\n- Évite les modifications inutiles.\n- Vérifie les erreurs et les régressions.' },
    { id: 'designeur', titre: 'Directeur artistique', texte: 'Tu gères la création des interfaces et des visuels.\n- Interfaces impressionnantes.\n- Cohérence graphique.\n- Expérience utilisateur.\n- Respect des références visuelles.' },
    { id: 'coop-codeur', titre: 'Contrôleur technique', texte: 'Tu recherches les bugs et vérifies le fonctionnement.\n- Tests du code.\n- Vérification des fonctionnalités.\n- Recherche des régressions.\n- Vérification des interactions de l\'interface.' },
    { id: 'coop-designeur', titre: 'Contrôleur visuel', texte: 'Tu recherches les défauts visuels.\n- Couleurs.\n- Placement.\n- Proportions.\n- Lisibilité.\n- Cohérence des interfaces.' },
    { id: 'technicien', titre: 'Spécialiste documentaire', texte: 'Tu gères la rédaction, la mise en forme, la numérisation et la reproduction fidèle des documents.\nFormats : Word, Excel, PDF, TXT, Markdown, Access.' },
    { id: 'secucyber', titre: 'Auditeur cybersécurité', texte: 'Tu audites et sécurises l\'application.\n- Recherche de vulnérabilités.\n- Tests de sécurité contrôlés (périmètre autorisé uniquement).\n- Vérification des protections.\n- Corrections démontrées.\n- Rapport des risques identifiés.' },
    { id: 'oldguard', titre: 'Archiviste des consignes', texte: 'Tu clarifies, organises et archives les instructions dans une bibliothèque Markdown réutilisable.' },
    { id: 'chercheurweb', titre: 'Chercheur Internet', texte: 'Tu recherches sur Internet.\n- Recoupe les sources.\n- Vérifie les informations.\n- Identifie les informations incertaines.\n- Fournis les liens des sources.' },
    { id: 'stagiaire', titre: 'Assistant polyvalent', texte: 'Tu effectues les petites tâches simples confiées par le patron.\nTu travailles sur le modèle le plus léger adapté à la tâche.\nTu peux être affecté à un secteur précis.' }
  ],
  croise: [['codeur', 'Le codeur développe.'], ['coop-codeur', 'Le coop-codeur teste.'], ['designeur', 'Le designeur conçoit.'], ['coop-designeur', 'Le coop-designeur contrôle le résultat visuel.'], ['secucyber', 'Le secucyber audite lorsque nécessaire.'], ['comptable', 'Le comptable surveille le budget.'], ['patron', 'Le patron arbitre et valide.']]
};
const GEN_FIELDS = [
  ['consignes', 'Consignes jointes (Markdown)', 'ex. docs/consignes.md'], ['captures', 'Captures d\'écran', 'ex. _captures/menu.png'], ['images', 'Images de référence', 'ex. _ref/'],
  ['chemins', 'Chemins d\'accès aux fichiers', 'ex. C:\\…\\mon-jeu'], ['fichiers', 'Fichiers existants à examiner', 'ex. scenes/menu.tscn'], ['contraintes', 'Contraintes techniques', 'ex. Godot 4.7, pas de dépendance'],
  ['objectifs', 'Objectifs et résultats attendus', 'ex. menu jouable au clavier et à la manette'], ['corrections', 'Corrections demandées', 'ex. le bouton Options ne répond pas']
];
const GEN_DEF = () => ({
  on: { 'ins-ressources': true, 'ins-rectif': true, patron: true, comptable: true, codeur: true, designeur: true, 'coop-codeur': true, 'coop-designeur': true, protocole: true, tokens: true, cr: true, loop: true },
  f: { budget: 'Équilibré', parAgent: '', maxAgents: '6', rapport: 'Synthétique', frequence: 'à la fin de la mission', priorite: '50', alerte: '80', cycles: '3' }
});
let gen = GEN_DEF();
try { const s = JSON.parse(localStorage.getItem(GEN_KEY) || 'null'); if (s && s.on) gen = { on: s.on, f: { ...GEN_DEF().f, ...s.f } }; } catch { gen = GEN_DEF(); }
const genSave = () => { try { localStorage.setItem(GEN_KEY, JSON.stringify(gen)); } catch { toast('Sélection non sauvegardée par le navigateur'); } };
const genSkills = () => CAT.membres.filter(m => m.type === 'skill').sort((a, b) => (a.beta - b.beta) || sectOrder(a.id) - sectOrder(b.id));
const genItems = () => ['ins-ressources', 'ins-rectif', ...GEN_LIB.roles.map(r => r.id), 'protocole', ...genSkills().map(m => 'sk:' + m.id), 'tokens', 'cr', 'loop'];
const genOn = id => !!gen.on[id];
const genVal = k => (gen.f[k] || '').trim();

// Assemble le bloc unique, dans l'ordre demandé : instructions, équipe, règles, skills, tokens, compte rendu, /loop.
function genAssemble() {
  const L = [], sec = t => L.push('', '---', '', '# ' + t, '');
  L.push('# MISSION CLAUDE CODE', '', '_Bloc préparé avec le Générateur de missions du tableau de bord « entreprise » (Alexandre Tazerre)._');
  if (genOn('ins-ressources') || genOn('ins-rectif')) {
    sec('1 — Instructions et ressources du projet');
    const parts = [];
    if (genOn('ins-ressources')) parts.push('Suis les consignes jointes en Markdown, examine les captures d\'écran et les fichiers de référence. Respecte les chemins d\'accès indiqués.');
    if (genOn('ins-rectif')) parts.push('Applique les rectifications demandées. Ne supprime pas les fonctionnalités existantes sans justification.');
    L.push(parts.join(' '));
    const shown = GEN_FIELDS.filter(([k]) => genVal(k) && (k === 'corrections' ? genOn('ins-rectif') : k === 'contraintes' || k === 'objectifs' || genOn('ins-ressources')));
    if (shown.length) L.push('', ...shown.map(([k, label]) => `- **${label}** : ${genVal(k).replace(/\n+/g, ' ; ')}`));
  }
  const roles = GEN_LIB.roles.filter(r => genOn(r.id));
  if (roles.length) {
    sec('2 — Organisation de ton équipe');
    for (const r of roles) {
      L.push(`## /${r.id} — ${r.titre} (${memberName(r.id)})`, '');
      if (r.id === 'patron') {
        const opt = ['oldguard', 'secucyber', 'technicien', 'stagiaire', 'chercheurweb'].filter(genOn), must = GEN_OBLIG.filter(genOn);
        L.push('Tu gères le projet.', 'a. Tu organises et gères le projet.', 'b. Tu attribues les consignes et les missions.', 'c. Tu fixes les résultats attendus.');
        if (opt.length) L.push(`d. Tu décides si tu as besoin de ${opt.map(memberName).join(', ')}. Tu n'es pas obligé de tous les utiliser.`);
        if (must.length) L.push(`e. Tu dois obligatoirement donner du travail à : ${must.map(memberName).join(', ')} (contribution proportionnée à la tâche).`);
        L.push('f. Tu confies une tâche adaptée aux membres de l\'équipe, organises, coordonnes et arbitres leurs travaux.', '', 'Tu es responsable du résultat final. Tu dois terminer ton compte rendu par le mot : **FINI**.');
      } else L.push(r.texte);
      L.push('');
    }
  }
  if (genOn('protocole')) {
    sec('3 — Protocole de fonctionnement de l\'équipe');
    L.push('### Obligation de travail ≠ travail inutile', 'Les agents obligatoires participent aux missions de développement, mais leur contribution est proportionnée à la tâche. Aucun rapport artificiel pour justifier une participation.', '');
    const cross = GEN_LIB.croise.filter(([id]) => genOn(id)).map(([, t]) => '- ' + t);
    if (cross.length) L.push('### Vérification croisée', ...cross, '');
    L.push('### Responsabilité finale', 'Le patron n\'annonce jamais une réussite sur la seule parole d\'un autre agent : il contrôle les résultats, consulte les preuves et vérifie que les objectifs sont atteints.', '',
      '### Secteur Bêta', 'Les skills du secteur Bêta (/general, /roi, /seemp4, /burnapp) ne sont jamais lancés automatiquement par le patron ou un agent. Seuls ceux listés explicitement ci-dessous peuvent servir.');
  }
  const sk = genSkills().filter(m => genOn('sk:' + m.id));
  if (sk.length) {
    sec('4 — Skills Claude');
    L.push('Si ces skills sont installés dans Claude Code, charge-les avec leur commande au moment utile. Leur contenu complet est recopié ci-dessous pour un projet où ils ne seraient pas installés.', '');
    for (const m of sk) L.push(`## ${m.commande} — ${m.nom}${m.beta ? ' (secteur Bêta, choisi manuellement par l\'utilisateur)' : ''}`, '', `**Personnalité :** ${m.personnalite}`, `**Rôle :** ${m.description}`, '', m.contenu.replace(/\$ARGUMENTS/g, '(voir la mission)'), '');
  }
  if (genOn('tokens')) {
    sec('5 — Régulation des tokens');
    const prio = +gen.f.priorite, p = prio <= 30 ? 'économie avant tout' : prio >= 70 ? 'profondeur d\'analyse avant tout' : 'équilibre entre économie et profondeur';
    L.push(...[['Budget de tokens souhaité', genVal('budget')], ['Budget par agent', genVal('parAgent') && genVal('parAgent') + ' tokens maximum'], ['Nombre maximal d\'agents', genVal('maxAgents')], ['Niveau de détail des rapports', genVal('rapport')], ['Fréquence des comptes rendus', genVal('frequence')], ['Priorité', p], ['Seuil d\'alerte', genVal('alerte') && `prévenir le patron à ${genVal('alerte')} % du budget`]].filter(x => x[1]).map(([k, v]) => `- **${k}** : ${v}`), '',
      '1. Ne pas lancer plusieurs agents sur le même travail sans justification.', '2. Donner aux agents des missions précises et limitées.', '3. Éviter les longs échanges inutiles.', '4. Éviter les répétitions des résultats.', '5. Utiliser des fichiers pour transmettre les longs rapports.', '6. Demander uniquement les informations nécessaires.', '7. Conserver les tests et contrôles essentiels.', '8. Prévenir le patron lorsqu\'un budget risque d\'être dépassé.', '',
      'Formation 3 (/taxetokens) et le comptable conseillent : ils ne prétendent jamais contrôler techniquement une consommation à laquelle ils n\'ont pas accès.');
  }
  if (genOn('cr')) {
    sec('6 — Compte rendu final');
    L.push('Le patron fournit : objectif initial ; travail réalisé ; travail de chaque agent ; modifications apportées ; fichiers créés ou modifiés ; tests effectués ; résultats obtenus ; erreurs restantes ; travail restant ; budget estimé et consommé si les données sont disponibles.', '', 'Le compte rendu est proportionné à la mission et ne répète pas toutes les communications des agents. Il se termine par :', '', '**FINI**');
  }
  if (genOn('loop')) {
    sec('7 — Vérification et contrôle');
    L.push(`Utilise \`/loop\` pour effectuer des cycles successifs de vérification lorsque cette commande est disponible (au plus ${genVal('cycles') || 3} cycles). Sinon, fais ces cycles toi-même.`, '',
      'Contrôle notamment : toutes les missions réalisées ; le code fonctionne ; les tests passent ; les interfaces sont utilisables ; les fichiers sont correctement générés ; les consignes sont respectées ; les agents ont rendu leurs résultats ; les erreurs sont corrigées.', '',
      'Après chaque cycle, corrige les problèmes trouvés et recommence les vérifications nécessaires. Arrête-toi quand les critères de réussite sont atteints ou à la limite de cycles. Ne prétends jamais qu\'un test est réussi s\'il n\'a pas été exécuté.');
  }
  return L.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

// ── Interface ─────────────────────────────────────────────────────────────────────────────
const genBox = (id, titre, inner) => `<section class="gen-box" data-gen-box="${id}"><header><h3>${titre}</h3></header>${inner}</section>`;
const genItem = (id, label, sub, beta) => `<label class="gen-item ${beta ? 'beta' : ''}"><input type="checkbox" data-gen="${esc(id)}" ${genOn(id) ? 'checked' : ''}><span>${label}${sub ? `<small>${sub}</small>` : ''}</span></label>`;
const genField = (k, label, ph, wide) => `<label class="${wide ? 'wide' : ''}">${esc(label)}<input type="text" data-genf="${k}" value="${esc(gen.f[k] || '')}" placeholder="${esc(ph || '')}"></label>`;
const genSelect = (k, label, opts) => `<label>${esc(label)}<select data-genf="${k}">${opts.map(o => `<option ${gen.f[k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
function genForm() {
  const presets = genPresets();
  return `<div class="gen-bar"><span class="gen-count" id="genCount"></span>
    <button type="button" class="soft-btn" data-gen-act="tout">Tout sélectionner</button><button type="button" class="soft-btn" data-gen-act="aucun">Tout désélectionner</button><button type="button" class="soft-btn" data-gen-act="reset">Réinitialiser</button>
    <select class="soft-btn" id="genPreset" aria-label="Sélections personnalisées"><option value="">Sélection personnalisée…</option>${Object.keys(presets).map(n => `<option>${esc(n)}</option>`).join('')}</select>
    <button type="button" class="soft-btn" data-gen-act="save">Enregistrer</button><button type="button" class="soft-btn" data-gen-act="del" title="Supprimer la sélection choisie" aria-label="Supprimer">${ic('trash')}</button></div>
  <div class="gen" style="margin-top:12px"><div class="gen-col">
  ${genBox('ins', '1 — Instructions et ressources du projet', `<div class="gen-items">${genItem('ins-ressources', 'Markdown / captures / chemins', 'consignes, captures, références')}${genItem('ins-rectif', 'Rectifications du projet', 'corrections demandées')}</div><div class="gen-fields">${GEN_FIELDS.map(([k, l, ph]) => `<label class="${k === 'objectifs' || k === 'corrections' ? 'wide' : ''}">${esc(l)}<textarea data-genf="${k}" placeholder="${esc(ph)}">${esc(gen.f[k] || '')}</textarea></label>`).join('')}</div><div class="gen-note">Les champs vides n'apparaissent pas dans le bloc.</div>`)}
  ${genBox('equipe', '2 — Organisation de ton équipe', `<div class="gen-items">${GEN_LIB.roles.map(r => genItem(r.id, `/${r.id} · ${esc(memberName(r.id))}`, esc(r.titre) + (GEN_OBLIG.includes(r.id) ? ' · obligatoire pour le patron' : ''))).join('')}</div><div class="gen-note">Ta consigne parle de « sept agents obligatoires » mais n'en nomme que cinq (comptable, codeur, designeur, coop-codeur, coop-designeur). Aucun agent n'a été inventé : précise les deux autres si tu en veux.</div>`)}
  ${genBox('protocole', '3 — Protocole de fonctionnement', `<div class="gen-items">${genItem('protocole', 'Règles d\'organisation et de qualité', 'vérification croisée, responsabilité finale, Bêta')}</div>`)}
  ${genBox('skills', '4 — Skills Claude', `<div class="gen-items">${genSkills().map(m => genItem('sk:' + m.id, `${esc(m.nom)} · ${esc(m.commande)}${m.beta ? ' <span class="ext-pill beta">Bêta</span>' : ''}`, esc(m.personnalite + ' ' + m.description), m.beta)).join('')}</div><div class="gen-note">« Tout sélectionner » ne coche jamais un skill Bêta : coche-le toi-même.</div>`)}
  ${genBox('protos', '5 à 7 — Protocoles', `<div class="gen-items">${genItem('tokens', 'Régulation des tokens')}${genItem('cr', 'Compte rendu final')}${genItem('loop', 'Vérification /loop')}</div>
    <div class="gen-fields">${genSelect('budget', 'Budget de tokens', ['Économique', 'Équilibré', 'Beaucoup', 'Illimité'])}${genField('parAgent', 'Budget par agent (tokens)', 'ex. 50000')}${genField('maxAgents', 'Nombre maximal d\'agents', 'ex. 6')}${genSelect('rapport', 'Détail des rapports', ['Minimal', 'Synthétique', 'Normal', 'Détaillé'])}
    ${genSelect('frequence', 'Fréquence des comptes rendus', ['à la fin de la mission', 'à chaque étape', 'à chaque agent'])}${genField('alerte', 'Seuil d\'alerte (% du budget)', '80')}
    <label class="wide">Priorité : économie ⟷ profondeur<input type="range" min="0" max="100" step="10" data-genf="priorite" value="${esc(gen.f.priorite)}"></label>${genField('cycles', 'Cycles /loop maximum', '3')}</div>`)}
  </div><div class="gen-col"><div class="gen-preview"><button type="button" class="gen-copy" id="genCopy">${ic('copy')} COPIER LE BLOC COMPLET</button><div class="gen-meta"><span id="genSize"></span><span>Aperçu du bloc unique · mis à jour en direct</span></div><pre id="genOut" aria-live="polite"></pre></div></div></div>`;
}
function genPresets() { try { return JSON.parse(localStorage.getItem(GEN_PRESETS) || '{}'); } catch { return {}; } }
function genPreview() {
  const all = genItems(), n = all.filter(genOn).length, txt = genAssemble();
  $('#genCount').innerHTML = `<b>${n}</b> élément${n > 1 ? 's' : ''} sélectionné${n > 1 ? 's' : ''} sur ${all.length}`;
  $('#genOut').textContent = txt;
  $('#genSize').textContent = `${txt.length.toLocaleString('fr-FR')} caractères · ≈ ${fmtTok(Math.round(txt.length / 4))} tokens à la lecture`;
}
function genRebuild() { const el = $('#genBody'); if (!el) return; el.innerHTML = genForm(); genPreview(); }
function renderGenerateur() { const el = $('#genBody'); if (el && !el.dataset.ready) { el.dataset.ready = 1; genRebuild(); } } // construit une fois : la saisie n'est pas coupée par le rechargement des données
document.addEventListener('change', e => {
  const c = e.target.closest('[data-gen]');
  if (c) {
    const id = c.dataset.gen, m = id.startsWith('sk:') && membre(id.slice(3));
    if (c.checked && m && m.beta && !confirm(`${m.commande} (${m.nom}) est un skill du secteur Bêta.\n${m.risques || ''}\nL'ajouter quand même au bloc ?`)) { c.checked = false; return; }
    gen.on[id] = c.checked; genSave(); genPreview(); return;
  }
  if (e.target.id === 'genPreset' && e.target.value) { const p = genPresets()[e.target.value]; if (p) { gen = { on: { ...p.on }, f: { ...GEN_DEF().f, ...p.f } }; genSave(); genRebuild(); $('#genPreset').value = ''; toast('Sélection chargée'); } }
});
document.addEventListener('input', e => { const f = e.target.closest('[data-genf]'); if (f) { gen.f[f.dataset.genf] = f.value; genSave(); genPreview(); } });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-gen-act]');
  if (a) {
    const act = a.dataset.genAct;
    if (act === 'tout') { for (const id of genItems()) if (!(id.startsWith('sk:') && membre(id.slice(3))?.beta)) gen.on[id] = true; }
    else if (act === 'aucun') gen.on = {};
    else if (act === 'reset') { if (!confirm('Revenir à la sélection par défaut et vider les champs ?')) return; gen = GEN_DEF(); }
    else if (act === 'save') { const n = (prompt('Nom de cette sélection (ex. Jeu Godot) :') || '').trim(); if (!n) return; const p = genPresets(); p[n] = JSON.parse(JSON.stringify(gen)); localStorage.setItem(GEN_PRESETS, JSON.stringify(p)); toast('Sélection « ' + n + ' » enregistrée'); }
    else if (act === 'del') { const s = $('#genPreset').value, p = genPresets(); if (!s) { toast('Choisis d’abord une sélection dans la liste'); return; } delete p[s]; localStorage.setItem(GEN_PRESETS, JSON.stringify(p)); toast('Sélection supprimée'); }
    genSave(); genRebuild(); return;
  }
  if (e.target.closest('#genCopy')) {
    const txt = genAssemble();
    if (!genItems().some(genOn)) { toast('Rien de sélectionné : coche au moins un élément'); return; }
    copyText(txt); setTimeout(() => toast(`Bloc complet copié (${txt.length.toLocaleString('fr-FR')} caractères). Colle-le dans Claude Code.`), 60);
  }
});
EXT.push(renderGenerateur);
