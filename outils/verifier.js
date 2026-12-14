// Vérificateur du pack « entreprise » — zéro token, rien n'est modifié.
//   node outils/verifier.js            → contrôle les sources ET les copies installées dans ~/.claude
//   node outils/verifier.js --sources  → contrôle seulement les sources (pour un clone GitHub)
// Sort en code 1 s'il trouve une erreur. Utilisé par /general avant et après chaque correction.
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.join(__dirname, '..');
const claude = path.join(os.homedir(), '.claude');
const errors = [], warns = [];
const err = m => errors.push(m), warn = m => warns.push(m);
let walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const read = f => fs.readFileSync(f, 'utf8');
const front = t => { const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(t); if (!m) return null; const o = {}; for (const l of m[1].split(/\r?\n/)) { const k = /^([a-z-]+):\s*(.*)$/.exec(l); if (k) o[k[1]] = k[2].replace(/^"|"$/g, ''); } return o; };

// YAML strict : une valeur sans guillemets qui contient « : » casse l'en-tête pour un vrai lecteur YAML.
const yamlIssues = t => { const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(t); return m ? m[1].split(/\r?\n/).filter(l => { const k = /^[a-z-]+:\s*(.*)$/.exec(l); return k && !/^["'\[|>]/.test(k[1]) && /: |:$/.test(k[1]); }) : []; };
// Skills volontairement réservés à l'utilisateur (hors Bêta) : lanceurs d'agents, procédures de Claude, résumé de discussion.
const USER_ONLY = new Set(['patron', 'comptable', 'compterendu']);
const reg = JSON.parse(read(path.join(root, 'equipe', 'registre.json')));
const sectors = new Set(reg.secteurs.map(s => s.id)), beta = new Set(reg.secteurs.filter(s => s.beta).map(s => s.id));
const ids = new Set();
for (const s of reg.secteurs) if (s.responsable && !reg.membres.some(m => m.id === s.responsable)) err(`secteur ${s.id} : responsable inconnu « ${s.responsable} »`);

// 1. Skills : un dossier = un SKILL.md dont le nom égale le dossier (minuscules, chiffres, tirets).
const skillsDir = path.join(root, 'equipe', 'skills');
for (const d of fs.readdirSync(skillsDir)) {
  const f = path.join(skillsDir, d, 'SKILL.md');
  if (!fs.existsSync(f)) { err(`skill ${d} : SKILL.md manquant`); continue; }
  const fm = front(read(f));
  if (!fm) { err(`skill ${d} : frontmatter absent`); continue; }
  if (fm.name !== d) err(`skill ${d} : name « ${fm.name} » ≠ nom du dossier`);
  if (!/^[a-z0-9-]+$/.test(fm.name || '')) err(`skill ${d} : nom invalide (minuscules, chiffres, tirets)`);
  if (!fm.description) err(`skill ${d} : description vide`);
  // La description est chargée à chaque session (coupée au-delà de 1 536 caractères avec when_to_use).
  else if (fm.description.length > 1024) warn(`skill ${d} : description de ${fm.description.length} caractères (> 1 024) : elle coûte des tokens à chaque session, raccourcir`);
  for (const l of yamlIssues(read(f))) err(`skill ${d} : en-tête YAML invalide (mettre la valeur entre guillemets) : ${l.slice(0, 60)}`);
  const m0 = reg.membres.find(m => m.id === d);
  if (fm['disable-model-invocation'] === 'true' && !fm.agent && !USER_ONLY.has(d) && !(m0 && beta.has(m0.secteur))) warn(`skill ${d} : disable-model-invocation, donc aucun membre ne peut le charger dans une mission`);
  if (d !== 'protocole-entreprise' && !reg.membres.some(m => m.id === d)) warn(`skill ${d} : absent du registre → rangé « À classer »`);
}
// 2. Agents.
const agentsDir = path.join(root, 'equipe', 'agents');
for (const f of fs.readdirSync(agentsDir).filter(f => f.endsWith('.md'))) {
  const fm = front(read(path.join(agentsDir, f)));
  if (!fm || fm.name !== path.basename(f, '.md')) err(`agent ${f} : name absent ou différent du fichier`);
  for (const l of yamlIssues(read(path.join(agentsDir, f)))) err(`agent ${f} : en-tête YAML invalide : ${l.slice(0, 60)}`);
}
// 3. Registre ↔ fichiers, secteur Bêta verrouillé.
for (const m of reg.membres) {
  if (ids.has(m.id)) err(`registre : membre en double ${m.id}`); ids.add(m.id);
  if (!sectors.has(m.secteur)) err(`registre : ${m.id} dans un secteur inconnu « ${m.secteur} »`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.cree || '')) err(`registre : ${m.id} sans date de création valide`);
  if (m.commande !== '/' + m.id) err(`registre : ${m.id} a la commande « ${m.commande} »`);
  const skill = path.join(skillsDir, m.id, 'SKILL.md'), agent = path.join(agentsDir, m.id + '.md');
  if (m.type === 'skill' && !fs.existsSync(skill)) err(`registre : skill ${m.id} sans dossier equipe/skills/${m.id}`);
  if (m.type === 'agent' && !fs.existsSync(agent)) err(`registre : agent ${m.id} sans fichier equipe/agents/${m.id}.md`);
  if (beta.has(m.secteur)) {
    if (m.type !== 'skill') err(`Bêta : ${m.id} doit être un skill (un agent pourrait être lancé par le patron)`);
    else if (front(read(skill))['disable-model-invocation'] !== 'true') err(`Bêta : ${m.id} doit avoir « disable-model-invocation: true »`);
  }
}
// 3 bis. Le hook ne suit que les agents qu'il connaît : sa liste doit égaler les agents du registre.
const hookTeam = require(path.join(root, 'tableau-de-bord', 'hook', 'journal-hook.js')).TEAM, regAgents = reg.membres.filter(m => m.type === 'agent').map(m => m.id);
for (const id of regAgents) if (!hookTeam.includes(id)) err(`hook : l'agent ${id} n'est pas suivi (TEAM de journal-hook.js)`);
// 4. Tableau de bord : modules présents, catalogue à jour, aucun appel réseau (zéro token).
const tdb = path.join(root, 'tableau-de-bord'), html = read(path.join(tdb, 'index.html'));
for (const src of [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1])) if (!fs.existsSync(path.join(tdb, src))) err(`tableau de bord : script manquant ${src}`);
const cat = path.join(tdb, 'catalogue', 'bibliotheque.js');
if (!fs.existsSync(cat)) err('catalogue absent : lancer node installer.js');
else {
  const newest = p => { const s = fs.statSync(p); return s.isDirectory() ? fs.readdirSync(p).reduce((m, f) => Math.max(m, newest(path.join(p, f))), 0) : s.mtimeMs; };
  if (newest(path.join(root, 'equipe')) > fs.statSync(cat).mtimeMs + 1000) warn('catalogue plus ancien que equipe/ : relancer node installer.js');
}
const net = /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|https?:\/\/api\./;
for (const f of [path.join(tdb, 'index.html'), ...fs.readdirSync(path.join(tdb, 'modules')).map(f => path.join(tdb, 'modules', f))])
  if (net.test(read(f))) err(`zéro token : appel réseau trouvé dans ${path.relative(root, f)}`);
// 5. Copies installées identiques aux sources.
if (!process.argv.includes('--sources')) {
  const same = (a, b) => fs.existsSync(b) && read(a) === read(b);
  for (const f of walk(skillsDir)) if (!same(f, path.join(claude, 'skills', path.relative(skillsDir, f)))) err(`installé ≠ source : skills/${path.relative(skillsDir, f).split(path.sep).join('/')}`);
  for (const f of fs.readdirSync(agentsDir)) if (!same(path.join(agentsDir, f), path.join(claude, 'agents', f))) err(`installé ≠ source : agents/${f}`);
  try {
    const s = JSON.parse(read(path.join(claude, 'settings.json')));
    for (const ev of ['SubagentStart', 'SubagentStop', 'UserPromptSubmit', 'Stop'])
      if (!JSON.stringify(s.hooks?.[ev] || []).includes(path.join(tdb, 'hook', 'journal-hook.js').split(path.sep).join('/'))) err(`hook ${ev} absent ou vers un autre dossier : relancer node installer.js`);
  } catch { err('~/.claude/settings.json illisible'); }
  try { if (path.resolve(JSON.parse(read(path.join(claude, 'entreprise.json'))).source) !== path.resolve(root)) err('~/.claude/entreprise.json pointe vers un autre dossier : relancer node installer.js'); }
  catch { err('~/.claude/entreprise.json absent : relancer node installer.js (les skills ne trouveraient pas outils/)'); }
}
// Fichiers de protocole cités dans protocole-entreprise : chacun doit exister.
{
  const pdir = path.join(skillsDir, 'protocole-entreprise');
  for (const [, f] of read(path.join(pdir, 'SKILL.md')).matchAll(/`([\w-]+\.(?:md|pdf))`/g))
    if (!fs.existsSync(path.join(pdir, 'references', f))) err(`protocole : references/${f} cité mais absent`);
}
// Règle de nommage : seuls les agents ont un prénom, les autres skills s'appellent « Formation N ».
for (const m of reg.membres) {
  if (m.type !== 'skill') continue;
  if (!/^Formation \d+$/.test(m.nom)) err(`registre : ${m.id} doit s'appeler « Formation N » (et non « ${m.nom} »)`);
  const f = path.join(skillsDir, m.id, 'SKILL.md'); if (!fs.existsSync(f)) continue;
  const t = read(f), h1 = (/^# (.*)$/m.exec(t.replace(/^---[\s\S]*?\n---/, '')) || [])[1] || '';
  if (!new RegExp(`\\b${m.nom}\\b`).test(h1)) err(`skill ${m.id} : le titre « # ${h1.slice(0, 40)} » doit contenir « ${m.nom} »`);
  // Ancien prénom en capitales (titres, blocs AVIS) : la forme normale peut être un mot courant (Jam, Market).
  if (m.ancienNom && m.ancienNom.toLowerCase() !== m.id && new RegExp(`(^|[^\\p{L}])${m.ancienNom.toUpperCase()}(?![\\p{L}])`, 'u').test(t)) err(`skill ${m.id} : ancien nom « ${m.ancienNom.toUpperCase()} » encore présent`);
}
// Santé des membres : section d'expérience présente, taille raisonnable (un SKILL.md se charge en entier).
for (const m of reg.membres.filter(m => m.type !== 'commande')) {
  const f = m.type === 'agent' ? path.join(agentsDir, m.id + '.md') : path.join(skillsDir, m.id, 'SKILL.md');
  if (!fs.existsSync(f)) continue;
  const t = read(f), lignes = t.split('\n').length;
  if (!/^## Expérience de l'entreprise/m.test(t)) warn(`${m.id} : pas de section « Expérience de l'entreprise » (là où vont les leçons)`);
  if (lignes > 450) warn(`${m.id} : ${lignes} lignes, chargées à chaque appel : déplacer le détail dans references/`);
}
// Outils zéro token cités par les skills : présents, et chacun testé.
for (const f of ['bilan.js', 'fantomes.js', 'archiver.js', 'outils.test.js']) if (!fs.existsSync(path.join(root, 'outils', f))) err(`outils/${f} manquant`);
if (!fs.existsSync(path.join(root, 'tableau-de-bord', 'modules', 'analyse.js'))) err('tableau-de-bord/modules/analyse.js manquant (conseils, bilan, rappels)');
if (!fs.existsSync(path.join(root, 'tableau-de-bord', 'modules', 'estimation.js'))) err('tableau-de-bord/modules/estimation.js manquant (estimations de temps)');
// Ancienne commande /tableau (remplacée par /dashboard) encore citée.
for (const f of walk(skillsDir).concat(fs.readdirSync(agentsDir).map(f => path.join(agentsDir, f)))) if (/\.md$/.test(f) && /\/tableau(?![-\w])/.test(read(f))) warn(`${path.basename(path.dirname(f))}/${path.basename(f)} cite encore /tableau (devenu /dashboard)`);
console.log(`Pack « entreprise » : ${reg.membres.length} membres, ${reg.secteurs.length} secteurs.`);
for (const w of warns) console.log('  avertissement : ' + w);
for (const e of errors) console.log('  ERREUR : ' + e);
console.log(errors.length ? `${errors.length} erreur(s).` : 'Aucune erreur.');
process.exitCode = errors.length ? 1 : 0;
