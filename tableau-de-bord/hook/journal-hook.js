// Journal automatique de l'équipe « entreprise » : zéro token.
// Claude Code lance ce script (hooks branchés par installer.js) :
//   SubagentStart / SubagentStop : un agent de l'équipe commence ou finit une mission ;
//   UserPromptSubmit / Stop      : l'utilisateur tape un skill de l'équipe (/rage, /lhancien…), puis Claude finit de répondre.
// Il ajoute une ligne `J({...});` à ../donnees/activite.js, que lisent le tableau de bord et le panneau /equipe.
const fs = require('fs');
const path = require('path');
const os = require('os');

const DATA = path.join(__dirname, '..', 'donnees', 'activite.js');
const OPEN = process.env.JOURNAL_OUVERTS || path.join(__dirname, '..', 'donnees', 'skills-ouverts.json'); // skills lancés, pas encore finis, par discussion (variable : tests)
const REGISTRE = path.join(__dirname, '..', '..', 'equipe', 'registre.json');
const TEAM = ['patron', 'comptable', 'codeur', 'designeur', 'coop-codeur', 'coop-designeur', 'technicien', 'secucyber', 'oldguard', 'chercheurweb', 'stagiaire'];
const MODE = process.env.JOURNAL_MODE || path.join(__dirname, '..', 'donnees', 'mode.js'); // mode de fonctionnement (onglet Système)
// shortcut: fenêtre de contexte supposée de 200 k tokens, ou 1 M si le modèle porte « [1m] » ou si le contexte a déjà dépassé 200 k
// (le transcript ne la donne pas ; les modèles 1 M sans « [1m] » affichaient plus de 100 %).
const windowOf = (model, ctx = 0) => (/\[1m\]/i.test(model) || ctx > 200_000 ? 1_000_000 : 200_000);
// Ligne exacte écrite par Martinni ou Claude (protocole-entreprise) : « Mode de fonctionnement : centralisé — raison ».
const modeOf = text => {
  const m = /^[\s*_>|-]*Mode de fonctionnement\s*\**\s*:\s*\**\s*(hi[ée]rarchique|centralis[ée]e?)\**\s*(?:[—–:.,;-]\s*(.*))?$/im.exec(text || '');
  return m && { mode: /^hi/i.test(m[1]) ? 'hierarchique' : 'centralise', raison: (m[2] || '').replace(/\*+/g, '').trim().slice(0, 200) };
};

// Skills de l'équipe qui ne sont pas des agents (leur travail se fait dans la discussion elle-même).
function skillIds() {
  try { return JSON.parse(fs.readFileSync(REGISTRE, 'utf8')).membres.filter(m => m.type === 'skill').map(m => m.id); } catch { return []; }
}

// Lit le transcript d'un sous-agent : tokens cumulés et remplissage de son contexte à la fin.
// Une réponse peut occuper plusieurs lignes : on dédoublonne par id de message.
function usageOf(file) {
  const seen = new Map();
  let model = '';
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.includes('"usage"')) continue;
    try {
      const m = JSON.parse(line).message;
      if (!m || !m.usage) continue;
      seen.delete(m.id); // garde l'ordre : la dernière réponse reste en dernier
      seen.set(m.id || seen.size, m.usage);
      if (m.model) model = m.model;
    } catch { /* ligne abîmée : ignorée */ }
  }
  const t = { in: 0, out: 0, cache: 0 };
  let last = null;
  for (const u of seen.values()) {
    t.in += (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    t.cache += u.cache_read_input_tokens || 0;
    t.out += u.output_tokens || 0;
    last = u;
  }
  const row = { tokens: t, model };
  if (last) {
    const ctx = (last.input_tokens || 0) + (last.cache_read_input_tokens || 0) + (last.cache_creation_input_tokens || 0);
    Object.assign(row, { ctx, win: windowOf(model, ctx) });
  }
  return row;
}

function readOpen() { try { return JSON.parse(fs.readFileSync(OPEN, 'utf8')); } catch { return {}; } }
function writeOpen(o) { fs.mkdirSync(path.dirname(OPEN), { recursive: true }); fs.writeFileSync(OPEN, JSON.stringify(o)); }

// Renvoie les lignes à ajouter au journal pour cet événement (souvent aucune).
function record(ev, now = new Date(), skills = skillIds()) {
  const at = now.toISOString();
  const name = ev.hook_event_name;
  if (name === 'SubagentStart' || name === 'SubagentStop') {
    if (!TEAM.includes(ev.agent_type)) return [];
    const row = { t: name === 'SubagentStart' ? 'start' : 'stop', id: ev.agent_id, agent: ev.agent_type, at };
    if (ev.session_id) row.sid = ev.session_id;
    if (row.t === 'stop') {
      try { Object.assign(row, usageOf(ev.agent_transcript_path)); } catch { /* transcript absent : on note quand même la fin */ }
      if (ev.last_assistant_message) row.msg = ev.last_assistant_message.replace(/\s+/g, ' ').slice(0, 160);
    }
    return [row];
  }
  if (name === 'UserPromptSubmit') {
    const m = /^\s*\/([a-z0-9-]+)/i.exec(ev.prompt || '');
    const id = m && m[1].toLowerCase();
    if (!id || !skills.includes(id) || !ev.session_id) return [];
    const row = { t: 'start', id: `sk-${id}-${now.getTime()}`, agent: id, at, sid: ev.session_id, kind: 'skill' };
    const open = readOpen();
    (open[ev.session_id] = open[ev.session_id] || []).push({ id: row.id, agent: id });
    writeOpen(open);
    return [row];
  }
  if (name === 'Stop') {
    // shortcut: une mission de skill = un tour de Claude (de la commande à la fin de la réponse) ; suffisant pour le tableau de bord.
    const open = readOpen();
    const list = open[ev.session_id];
    if (!list) return [];
    delete open[ev.session_id];
    writeOpen(open);
    return list.map(o => ({ t: 'stop', id: o.id, agent: o.agent, at, sid: ev.session_id, kind: 'skill' }));
  }
  return [];
}

// Retient le dernier mode annoncé (écrasé à chaque annonce) ; lu par le tableau de bord, jamais par le modèle.
function saveMode(ev, now = new Date()) {
  const name = ev.hook_event_name;
  if (name !== 'Stop' && !(name === 'SubagentStop' && ev.agent_type === 'patron')) return null;
  const m = modeOf(ev.last_assistant_message);
  if (!m) return null;
  const v = { ...m, par: name === 'Stop' ? 'claude' : 'patron', at: now.toISOString(), sid: ev.session_id || null };
  fs.mkdirSync(path.dirname(MODE), { recursive: true });
  fs.writeFileSync(MODE, `// Écrit par journal-hook.js : dernier mode de fonctionnement annoncé.
MODE(${JSON.stringify(v)});
`);
  return v;
}

// Rappel automatique (UserPromptSubmit) : quand l'utilisateur redit une chose que les leçons du terrain
// connaissent (« j'installe quoi ? », bug qui revient, « supprime tout »), une ligne de rappel est ajoutée au
// contexte de Claude. Quelques tokens, seulement quand la phrase correspond ; rien pour une commande « / ».
const ARCHIVER = path.join(__dirname, '..', '..', 'outils', 'archiver.js');
function rappel(prompt) {
  const p = String(prompt || '');
  if (!p.trim() || /^\s*[/<]/.test(p) || p.length > 600) return '';
  let S;
  try { S = require('../modules/analyse.js').SIGNAUX; } catch { return ''; }
  const out = [];
  if (S.statut.test(p)) out.push('règle 15 : réponds court — ce qui est fait, le chemin complet du fichier, « À installer : <fichier exact> sur <appareil> » (ou « rien à installer ») et quoi tester.');
  if (S.bug.test(p)) out.push('règle 13 : si ce bug a déjà été signalé, reproduis-le d’abord par un test ; ne dis « corrigé » qu’après mesure, sinon « non testé sur l’appareil ».');
  if (/\b(d[ée]s(in)?stall?e|supprime|efface)\b/i.test(p)) out.push(`règle 14 : avant de supprimer un projet, propose une archive de sa source (node "${ARCHIVER}" <dossier>) et liste ce qui a été installé ; corbeille plutôt qu’effacement définitif.`);
  else if (S.refus.test(p)) out.push('règle 12 : demande ce qui ne va pas précisément, corrige sur un petit extrait et montre-le avant de refaire le reste.');
  if (S.arret.test(p)) out.push('règle 6 : écris l’état (fait, reste, où reprendre), ferme les tâches de fond (/cowboy), puis arrête-toi.');
  return out.length ? 'Rappel équipe « entreprise » — ' + out.join(' ') : '';
}

// Fin de réponse (Stop) : si Claude livre un fichier à installer (.apk, .exe…) sans la ligne « À installer : »,
// il est relancé UNE fois pour l'ajouter (règle 15 ; « j'installe quoi ? » était la question la plus répétée).
// stop_hook_active : déjà relancé par un hook → on laisse finir, jamais de boucle.
function finSansInstall(ev) {
  if (ev.hook_event_name !== 'Stop' || ev.stop_hook_active) return null;
  const m = String(ev.last_assistant_message || '');
  if (!/[\w)\]-]\.(apk|aab|exe|msi|msix|ipa)\b/i.test(m)) return null;
  if (!/\b(compil|build|g[ée]n[ée]r|cr[ée][ée]|pr[eê]te?s?\b|nouvelle version|livr|export)/i.test(m)) return null;
  if (/[àa] installer\s*:|rien [àa] installer/i.test(m)) return null;
  return { decision: 'block', reason: 'Rappel équipe « entreprise » (règle 15) : termine par une ligne « À installer : <fichier exact avec chemin complet> sur <appareil> » (ou « Rien à installer »), sans rien refaire d’autre.' };
}

// Détrompeur (poka-yoke) avant chaque commande Bash/PowerShell : refuse de supprimer un disque, le dossier
// personnel, le Bureau, les Documents ou ~/.claude ; fait confirmer par l'utilisateur les gestes git/disque sans retour.
const SUPPRIME = /(^|[;&|(\s])(rm\s+(-\w+\s+)*-\w*r|rmdir\s+\/s|rd\s+\/s|del\s+\/s|Remove-Item\b[^;&|]*-Recurse|rimraf\b)/i;
const A_CONFIRMER = [
  [/\bgit\s+push\b[^;&|]*\s(--force(?!-with-lease)|-f)\b/i, 'git push --force réécrit l’historique distant'],
  [/\bgit\s+reset\b[^;&|]*--hard\b/i, 'git reset --hard efface les modifications non enregistrées'],
  [/\bgit\s+clean\b[^;&|]*\s-\w*f/i, 'git clean -f supprime définitivement les fichiers non suivis'],
  [/\bClear-RecycleBin\b/i, 'vider la corbeille rend les suppressions définitives'],
  [/\b(format\s+[a-z]:|Format-Volume\b|diskpart\b)/i, 'formatage ou partition d’un disque'],
];
function garde(cmd, home = os.homedir()) {
  cmd = String(cmd || '');
  const H = home.replace(/\\/g, '/').toLowerCase();
  const interdits = new Set(['', '~', 'c:/users', H, H + '/desktop', H + '/documents', H + '/onedrive', H + '/.claude']);
  const norm = t => t.replace(/^['"]|['"]$/g, '').replace(/\\/g, '/').replace(/[;&|)]+$/, '')
    .replace(/^(~|\$HOME|\$\{HOME\}|%USERPROFILE%|\$env:USERPROFILE)(?=\/|$)/i, H)
    .replace(/^\/([a-z])(?=\/|$)/i, '$1:').replace(/(\/\*?)+$/, '').toLowerCase();
  // Seuls les arguments de la commande de suppression comptent, pas ceux des commandes voisines
  // (bug du 14/12 : « && » et le « '\n' » d'un `tr` voisin étaient pris pour / et le lecteur N:).
  // shortcut: un « ; » ou « | » à l'intérieur d'un chemin entre guillemets coupe le segment ; sans effet sur les vrais chemins système.
  for (const seg of cmd.split(/&&|\|\||[;|\n]|(?<![>\d])&(?![>\d])/)) {
    if (!SUPPRIME.test(seg)) continue;
    for (const t of seg.match(/"[^"]*"|'[^']*'|\S+/g) || []) {
      if (/^['"]?['"]?$/.test(t) || t.startsWith('-') || /^[()<>\d]+$/.test(t)) continue;
      const n = norm(t);
      if (interdits.has(n) || /^[a-z]:$/.test(n)) return { decision: 'deny', raison: `suppression de « ${t} » refusée : c'est un disque ou un dossier principal. Supprime seulement le sous-dossier visé, après archivage (outils/archiver.js) et accord de l'utilisateur.` };
    }
  }
  for (const [re, pourquoi] of A_CONFIRMER) if (re.test(cmd)) return { decision: 'ask', raison: `Garde-fou « entreprise » : ${pourquoi}. Confirme seulement si tu l'as demandé.` };
  return null;
}

// Avant un compactage : consignes pour que le résumé garde ce qui fait perdre du temps quand il disparaît.
const AVANT_COMPACTAGE = 'Résumé (équipe « entreprise ») : garde mot pour mot la dernière demande de l’utilisateur ; la mission en cours, son étape et le budget choisi ; les désaccords ouverts ; chaque fichier livré avec son chemin complet et sa ligne « À installer : … » ; les vérifications faites et celles qui restent ; les règles données par l’utilisateur (ce qu’il ne faut jamais lancer, supprimer ou changer).';

function append(rows) {
  if (!rows.length) return;
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  if (!fs.existsSync(DATA)) fs.writeFileSync(DATA, '// Écrit par journal-hook.js, en ajout seulement. Une ligne par événement.\n');
  fs.appendFileSync(DATA, rows.map(r => `J(${JSON.stringify(r)});\n`).join(''));
}

if (require.main === module) {
  let input = '';
  process.stdin.on('data', d => (input += d)).on('end', () => {
    try {
      const ev = JSON.parse(input);
      if (ev.hook_event_name === 'PreToolUse') { // appelé avant chaque commande : rien d'autre, et vite
        const g = garde(ev.tool_input && ev.tool_input.command);
        if (g) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: g.decision, permissionDecisionReason: g.raison } }));
        return;
      }
      if (ev.hook_event_name === 'PreCompact') { process.stdout.write(AVANT_COMPACTAGE + '\n'); return; }
      append(record(ev)); saveMode(ev);
      // Sortie : UserPromptSubmit → rappel ajouté au contexte ; Stop → éventuelle relance « À installer ».
      if (ev.hook_event_name === 'UserPromptSubmit') { const r = rappel(ev.prompt); if (r) process.stdout.write(r + '\n'); }
      const fin = finSansInstall(ev);
      if (fin) process.stdout.write(JSON.stringify(fin));
    } catch { /* jamais bloquant */ }
    // Un hook ne doit jamais bloquer l'équipe : on sort toujours en 0.
  });
}
module.exports = { record, usageOf, TEAM, skillIds, modeOf, saveMode, windowOf, rappel, finSansInstall, garde, AVANT_COMPACTAGE };
