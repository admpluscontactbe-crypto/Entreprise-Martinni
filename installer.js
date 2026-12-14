// Installe (ou met à jour) l'équipe « entreprise » dans Claude Code — Windows, macOS, Linux.
//   node installer.js
// 1. copie equipe/agents/*.md dans ~/.claude/agents et equipe/skills/* (dossiers complets) dans ~/.claude/skills ;
// 2. régénère le catalogue du tableau de bord (tableau-de-bord/catalogue/bibliotheque.js) et GUIDE-SKILLS.md,
//    avec la date de dernière mise à jour de chaque élément calculée depuis ses fichiers ;
// 3. branche le tableau de bord dans ~/.claude/settings.json (copie de l'ancien dans settings.json.bak) :
//    hooks SubagentStart/SubagentStop/UserPromptSubmit/Stop → tableau-de-bord/hook/journal-hook.js,
//    panneau de l'app (panneau-app) chargé par CLAUDE_CODE_PLUGIN_DIRS.
// À relancer après chaque modification, ou si le dossier a été déplacé : les chemins sont recalculés.
//   node installer.js --catalogue   → régénère seulement le catalogue et le guide (ne touche pas ~/.claude).
//   node installer.js --desinstaller → retire agents, skills, hooks et panneau de ce pack (source et données gardées).
// Un skill ou un agent retiré de la source est aussi retiré de ~/.claude à l'installation suivante (manifeste
// ~/.claude/entreprise.json) ; les skills et agents venant d'ailleurs ne sont jamais touchés.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { TEAM } = require('./tableau-de-bord/hook/journal-hook');
const guideMarkdown = require('./tableau-de-bord/modules/guide-texte');

const claude = path.join(os.homedir(), '.claude');
const here = __dirname;
const day = ms => new Date(ms).toISOString().slice(0, 10);

// Manifeste : ce que CE pack a installé dans ~/.claude (jamais les skills ou agents d'autres sources).
const MANIFEST = path.join(claude, 'entreprise.json');
const lireManifeste = () => { try { return JSON.parse(fs.readFileSync(MANIFEST, 'utf8')); } catch { return {}; } };
const sourceAgents = () => fs.readdirSync(path.join(here, 'equipe', 'agents')).filter(f => f.endsWith('.md')).map(f => path.basename(f, '.md'));
const sourceSkills = () => fs.readdirSync(path.join(here, 'equipe', 'skills'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);

function copyTeam() {
  const agents = path.join(claude, 'agents');
  fs.mkdirSync(agents, { recursive: true });
  const avant = lireManifeste().installes || { agents: [], skills: [] };
  const nouveauxA = sourceAgents(), nouveauxS = sourceSkills();
  // Retirés de la source depuis la dernière installation : on les désinstalle (sinon ils restent en fantômes).
  for (const a of avant.agents.filter(a => !nouveauxA.includes(a))) { fs.rmSync(path.join(agents, a + '.md'), { force: true }); console.log('agent retiré : ' + a); }
  for (const s of avant.skills.filter(s => !nouveauxS.includes(s))) { fs.rmSync(path.join(claude, 'skills', s), { recursive: true, force: true }); console.log('skill retiré : /' + s); }
  for (const a of nouveauxA) {
    fs.copyFileSync(path.join(here, 'equipe', 'agents', a + '.md'), path.join(agents, a + '.md'));
    console.log('agent installé : ' + a);
  }
  for (const s of nouveauxS) {
    // Dossier remplacé en entier : un fichier supprimé ou renommé dans la source ne traîne pas dans la copie.
    fs.rmSync(path.join(claude, 'skills', s), { recursive: true, force: true });
    fs.cpSync(path.join(here, 'equipe', 'skills', s), path.join(claude, 'skills', s), { recursive: true });
    console.log('skill installé : /' + s);
  }
  return { agents: nouveauxA, skills: nouveauxS };
}

// node installer.js --desinstaller : retire du Claude Code ce que ce pack y a mis (agents, skills, hooks,
// panneau, manifeste). Le dossier source et tes données du tableau de bord ne sont pas touchés.
function desinstaller() {
  const m = lireManifeste().installes || { agents: sourceAgents(), skills: sourceSkills() };
  for (const a of m.agents) fs.rmSync(path.join(claude, 'agents', a + '.md'), { force: true });
  for (const s of m.skills) fs.rmSync(path.join(claude, 'skills', s), { recursive: true, force: true });
  const file = path.join(claude, 'settings.json');
  if (fs.existsSync(file)) {
    const s = JSON.parse(fs.readFileSync(file, 'utf8'));
    fs.copyFileSync(file, file + '.bak');
    for (const ev of Object.keys(s.hooks || {})) {
      s.hooks[ev] = s.hooks[ev].filter(g => !JSON.stringify(g).includes('journal-hook.js'));
      if (!s.hooks[ev].length) delete s.hooks[ev];
    }
    if (s.env && s.env.CLAUDE_CODE_PLUGIN_DIRS !== undefined) {
      const dirs = s.env.CLAUDE_CODE_PLUGIN_DIRS.split(path.delimiter).filter(d => d && !isOurs(d) && path.resolve(d) !== path.join(here, 'panneau-app'));
      if (dirs.length) s.env.CLAUDE_CODE_PLUGIN_DIRS = dirs.join(path.delimiter); else delete s.env.CLAUDE_CODE_PLUGIN_DIRS;
    }
    fs.writeFileSync(file, JSON.stringify(s, null, 2));
  }
  fs.rmSync(MANIFEST, { force: true });
  console.log(`Désinstallé : ${m.agents.length} agents, ${m.skills.length} skills, hooks et panneau retirés (copie : settings.json.bak).`);
  console.log('Le dossier source et tes données du tableau de bord sont intacts. Réinstaller : node installer.js');
}

// Date de dernière modification d'un fichier ou d'un dossier (le plus récent de ses fichiers).
function newest(p) {
  if (!fs.existsSync(p)) return 0;
  const st = fs.statSync(p);
  if (!st.isDirectory()) return st.mtimeMs;
  return fs.readdirSync(p).reduce((m, f) => Math.max(m, newest(path.join(p, f))), 0);
}
const body = file => fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim() : '';

function buildCatalogue() {
  const reg = JSON.parse(fs.readFileSync(path.join(here, 'equipe', 'registre.json'), 'utf8'));
  const skillsDir = path.join(here, 'equipe', 'skills'), agentsDir = path.join(here, 'equipe', 'agents');
  const known = new Set(reg.membres.map(m => m.id));
  // Un skill présent dans equipe/skills mais absent du registre est rangé « À classer » au lieu de disparaître.
  for (const d of fs.readdirSync(skillsDir)) {
    if (d === 'protocole-entreprise' || known.has(d) || !fs.existsSync(path.join(skillsDir, d, 'SKILL.md'))) continue;
    const fm = fs.readFileSync(path.join(skillsDir, d, 'SKILL.md'), 'utf8');
    reg.membres.push({ id: d, commande: '/' + d, nom: d, type: 'skill', secteur: 'a-classer', cree: day(fs.statSync(path.join(skillsDir, d)).birthtimeMs), cout: '?', personnalite: '', description: (/^description:\s*(.*)$/m.exec(fm) || [])[1] || '' });
  }
  const beta = new Set(reg.secteurs.filter(s => s.beta).map(s => s.id));
  const membres = reg.membres.map(m => {
    const skill = path.join(skillsDir, m.id), agent = path.join(agentsDir, m.id + '.md');
    const maj = Math.max(newest(skill), newest(agent));
    const contenu = m.type === 'agent' ? body(agent) : body(path.join(skill, 'SKILL.md'));
    // shortcut: ~3,6 caractères par token en français (estimation, pas un comptage du tokenizer) ; assez pour comparer les membres.
    return { ...m, beta: beta.has(m.secteur), responsable: reg.secteurs.some(s => s.responsable === m.id), maj: maj ? day(maj) : m.cree,
      contenu, tokens: contenu ? Math.round(contenu.length / 3.6) : 0 };
  });
  const dossiers = reg.dossiers.map(d => ({ ...d, maj: day(newest(path.join(here, d.chemin)) || Date.now()) }));
  const protocole = body(path.join(skillsDir, 'protocole-entreprise', 'SKILL.md'));
  const cat = { version: reg.version, auteur: reg.auteur, cree: reg.cree, genere: new Date().toISOString(), secteurs: reg.secteurs, membres, dossiers, protocole };
  const out = path.join(here, 'tableau-de-bord', 'catalogue');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'bibliotheque.js'),
    '// Généré par installer.js depuis equipe/registre.json et les fichiers de l\'équipe. Ne pas modifier à la main.\n' +
    `BIBLIOTHEQUE(${JSON.stringify(cat)});\n`);
  fs.writeFileSync(path.join(here, 'GUIDE-SKILLS.md'), guideMarkdown(cat));
  console.log(`catalogue régénéré : ${membres.length} membres, ${reg.secteurs.length} secteurs ; GUIDE-SKILLS.md écrit`);
}

function wireDashboard(installes) {
  const file = path.join(claude, 'settings.json');
  const s = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  if (fs.existsSync(file)) fs.copyFileSync(file, file + '.bak');
  const hook = path.join(here, 'tableau-de-bord', 'hook', 'journal-hook.js').split(path.sep).join('/');
  const entry = matcher => ({ ...(matcher ? { matcher } : {}), hooks: [{ type: 'command', command: `node "${hook}"`, timeout: 10 }] });
  s.hooks = s.hooks || {};
  const agents = `^(${TEAM.join('|')})$`;
  // PreToolUse : garde-fou avant chaque commande ; PreCompact : consignes pour le résumé automatique.
  const events = { SubagentStart: agents, SubagentStop: agents, UserPromptSubmit: null, Stop: null, PreToolUse: 'Bash|PowerShell', PreCompact: null };
  for (const [event, matcher] of Object.entries(events)) {
    // Remplace notre ancienne entrée (même si le dossier a bougé), garde celles des autres.
    const list = (s.hooks[event] || []).filter(g => !JSON.stringify(g).includes('journal-hook.js'));
    list.push(entry(matcher));
    s.hooks[event] = list;
  }
  const mod = path.join(here, 'panneau-app');
  s.env = s.env || {};
  // Retire aussi les anciens emplacements de ce panneau et les dossiers disparus.
  const dirs = (s.env.CLAUDE_CODE_PLUGIN_DIRS || '').split(path.delimiter)
    .filter(d => d && path.resolve(d) !== mod && fs.existsSync(d) && !isOurs(d));
  s.env.CLAUDE_CODE_PLUGIN_DIRS = [...dirs, mod].join(path.delimiter);
  fs.writeFileSync(file, JSON.stringify(s, null, 2));
  console.log('tableau de bord branché dans ' + file);
  // Les skills trouvent ici le dossier source pour lancer les outils zéro token (outils/bilan.js, fantomes.js, archiver.js).
  const version = JSON.parse(fs.readFileSync(path.join(here, 'equipe', 'registre.json'), 'utf8')).version;
  fs.writeFileSync(MANIFEST, JSON.stringify({ source: here, version, outils: path.join(here, 'outils'), installes }, null, 2));
}

// Un ancien emplacement de ce même panneau (nom du plugin identique) : on le retire pour ne pas le charger deux fois.
function isOurs(dir) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, '.claude-plugin', 'plugin.json'), 'utf8')).name === 'equipe-entreprise' } catch { return false }
}

if (process.argv.includes('--desinstaller')) { desinstaller(); process.exit(0); }
fs.mkdirSync(path.join(here, 'tableau-de-bord', 'donnees'), { recursive: true });
buildCatalogue();
if (!process.argv.includes('--catalogue')) {
  wireDashboard(copyTeam());
  console.log('Terminé. Ouvrez une nouvelle session Claude Code, puis tapez /entreprise ou /dashboard.');
  console.log('Si ce dossier a été déplacé : redémarrez les sessions déjà ouvertes, sinon leur panneau écrit encore à l’ancien endroit.');
}
