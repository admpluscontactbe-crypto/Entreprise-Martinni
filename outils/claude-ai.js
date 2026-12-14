// Fabrique la version claude.ai de l'équipe : UN skill « entreprise » à importer dans claude.ai
// (Paramètres → Capacités → Skills). Sur claude.ai il n'y a ni sous-agents, ni hooks, ni commandes « / » :
// Claude joue lui-même Martinni et chaque rôle, en chargeant seulement le fichier du rôle utile.
//   node outils/claude-ai.js [url-du-tableau]
//   → ../2-Claude-ai-web/    : entreprise.zip (skill à importer), entreprise/ (son contenu), tableau-de-bord.html (un seul fichier), LISEZMOI.md
//   → ../3-GitHub/ : entreprise-github.zip (le dépôt, sans tes données personnelles ni les archives)
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const out = path.join(root, '..', '2-Claude-ai-web');
const gh = path.join(root, '..', '3-GitHub');
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(gh, { recursive: true });
const skill = path.join(out, 'entreprise');
const reg = JSON.parse(fs.readFileSync(path.join(root, 'equipe', 'registre.json'), 'utf8'));
const tableauUrl = process.argv[2] || '';
const body = t => t.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim() + '\n';

// On vide le contenu sans supprimer le dossier (il peut être le dossier courant d'un autre programme).
fs.rmSync(skill, { recursive: true, force: true }); fs.rmSync(path.join(out, 'entreprise.zip'), { force: true });
fs.mkdirSync(path.join(skill, 'references', 'roles'), { recursive: true });

// Rôles (agents) : le corps seulement ; l'en-tête Claude Code (modèle, outils) n'a pas de sens sur claude.ai.
for (const m of reg.membres.filter(m => m.type === 'agent'))
  fs.writeFileSync(path.join(skill, 'references', 'roles', m.id + '.md'), body(fs.readFileSync(path.join(root, 'equipe', 'agents', m.id + '.md'), 'utf8')));

// Spécialités (skills) : chaque dossier copié, son SKILL.md renommé <id>.md (un seul SKILL.md par import).
for (const m of reg.membres.filter(m => m.type === 'skill')) {
  const src = path.join(root, 'equipe', 'skills', m.id), dst = path.join(skill, 'references', 'skills', m.id);
  fs.cpSync(src, dst, { recursive: true });
  fs.renameSync(path.join(dst, 'SKILL.md'), path.join(dst, m.id + '.md'));
  fs.writeFileSync(path.join(dst, m.id + '.md'), body(fs.readFileSync(path.join(dst, m.id + '.md'), 'utf8')));
}
// Protocole partagé et sa bibliothèque.
const proto = path.join(root, 'equipe', 'skills', 'protocole-entreprise');
fs.writeFileSync(path.join(skill, 'references', 'protocole-entreprise.md'), body(fs.readFileSync(path.join(proto, 'SKILL.md'), 'utf8')));
fs.cpSync(path.join(proto, 'references'), path.join(skill, 'references', 'protocoles'), { recursive: true });

const sect = Object.fromEntries(reg.secteurs.map(s => [s.id, s]));
const row = m => `| ${m.commande} | ${m.nom} | ${m.type === 'agent' ? 'rôle' : 'spécialité'} | ${sect[m.secteur].nom} | \`references/${m.type === 'agent' ? 'roles/' + m.id + '.md' : 'skills/' + m.id + '/' + m.id + '.md'}\` |`;
const team = reg.membres.filter(m => m.type !== 'commande');
const nType = t => reg.membres.filter(m => m.type === t).length;
const description = `Équipe « entreprise » d'Alexandre Tazerre : Manager Martinni coordonne ${nType('agent')} rôles et ${nType('skill')} spécialités. Utiliser pour /patron, « entreprise » ou un rôle de l'équipe.`;
if (description.length > 200) throw new Error('description trop longue pour claude.ai : ' + description.length);

fs.writeFileSync(path.join(skill, 'SKILL.md'), `---
name: entreprise
description: "${description}"
---

# Équipe « entreprise » — version claude.ai (v${reg.version})

Par Alexandre Tazerre. Sur claude.ai il n'y a ni sous-agents, ni hooks, ni commandes « / » : **tu joues
toi-même l'équipe**, dans cette conversation. Les fichiers de \`references/\` ont été écrits pour Claude Code :
quand ils parlent d'outils absents ici (Agent, SendMessage, Skill, hooks, \`~/.claude\`, installer.js,
\`node outils/…\` : bilan, fantômes, archive, vérificateur ; rappels automatiques), applique leur intention
sans ces outils et ne prétends jamais les avoir utilisés.

## Déclenchement
- \`/patron <mission>\` ou « confie à l'entreprise… » : mission d'équipe (méthode ci-dessous).
- \`/<rôle> <tâche>\` (ex. \`/codeur\`, \`/technicien\`) : ce rôle seul, sans le patron.
- \`/<spécialité>\` (ex. \`/betatest\`, \`/rage\`) : charge seulement son fichier et applique-le.
- \`/entreprise\` : présente l'équipe (tableau des rôles ci-dessous) et oriente la demande ; ses arguments
  \`état\`, \`bilan\`, \`fantômes\`, \`archive\` n'existent que dans Claude Code : dis-le en une ligne.
- \`/cowboy\` : ici, ferme seulement ce que la conversation a lancé (exécution de code, fichiers temporaires) ; rien d'autre n'existe.
- Secteur **Bêta** (${reg.membres.filter(m => sect[m.secteur].beta).map(m => m.commande).join(', ')}) : jamais de toi-même, seulement si l'utilisateur tape sa commande.

## Méthode d'une mission (économe en tokens)
1. Lis \`references/protocole-entreprise.md\` une fois par conversation, puis \`references/roles/patron.md\`.
2. En Manager Martinni : objectif en une ligne, **une seule** question de budget si elle change le travail
   (économique / équilibré / beaucoup), puis le PLAN D'ÉQUIPE avec la ligne exacte
   \`Mode de fonctionnement : hiérarchique|centralisé — raison\`. N'appelle que les rôles utiles.
3. Chaque rôle travaille à son tour, sous un titre \`— <Prénom> (<rôle>)\`, après avoir lu **son seul fichier**.
   Pas de deux rôles sur la même tâche ; une seule vérification par livrable.
4. Compte rendu de Martinni (fait, vérifié, risques, questions), et **FINI** seul sur la dernière ligne.
Ne charge un fichier de \`references/protocoles/\` que si la situation le demande (table dans le protocole).

## L'équipe
| Commande | Nom | Type | Secteur | Fichier |
|---|---|---|---|---|
${team.map(row).join('\n')}

## Tableau de bord
${tableauUrl ? `Version web (catalogue, équipe, Système de fonctionnement, Générateur de missions, Guide) : ${tableauUrl}\n` : ''}Les pages de suivi en direct (missions, tokens, limite) n'existent que dans Claude Code : elles lisent des
fichiers écrits sur le PC par le hook et le panneau de l'app ; le panneau « Conseils » et le bilan aussi.
Sur claude.ai, ne fabrique jamais ces chiffres.
`);

// Zip avec chemins « / » (tar.exe de Windows ; zip ailleurs), le dossier entreprise/ à la racine comme claude.ai l'attend.
const zip = path.join(out, 'entreprise.zip');
// Le tar de Windows (System32) : celui de Git Bash lirait « C: » comme un nom de machine.
const tar = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
try { execFileSync(process.platform === 'win32' ? tar : 'zip', process.platform === 'win32' ? ['-a', '-cf', 'entreprise.zip', 'entreprise'] : ['-qr', 'entreprise.zip', 'entreprise'], { cwd: out }); }
catch (e) { console.error('zip non créé : ' + e.message); process.exitCode = 1; }
// Tableau de bord en UN fichier HTML (CSS, scripts et images intégrés) : à copier-coller d'un coup.
const board = path.join(root, 'tableau-de-bord'), rd = f => fs.readFileSync(path.join(board, f), 'utf8');
const dataUri = f => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,${fs.readFileSync(path.join(board, f)).toString('base64')}`;
const html = rd('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${rd(f)}\n</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${rd(f).replace(/<\/script/gi, '<\\/script')}\n</script>`)
  .replace(/catalogue\/(logo\.png|fond\.jpg)/g, (_, f) => dataUri('catalogue/' + f))
  // Hors du PC il n'y a pas de dossier donnees/ : le suivi en direct reste vide au lieu de le réclamer toutes les 5 s.
  .replace('function loadScript(src,setup,done){', 'function loadScript(src,setup,done){if(!/^(file:|https?:\\/\\/(localhost|127\\.0\\.0\\.1)[:/])/.test(location.href)){done(false);return}');
if (/<script src=|<link rel="stylesheet" href=|catalogue\/(logo|fond)/.test(html) || !html.includes('if(!/^(file:'))
  throw new Error('tableau-de-bord.html : une ressource externe reste, ou loadScript a changé');
fs.writeFileSync(path.join(out, 'tableau-de-bord.html'), html);

// Dépôt GitHub : copie filtrée comme .gitignore, dans un dossier « entreprise », puis zip.
const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'entreprise-')), skip = [
  /[\\/](archives|node_modules)([\\/]|$)/, /[\\/]\.claude-plugin[\\/]types([\\/]|$)/,
  /[\\/]panneau-app[\\/]tsconfig\.json$/, /[\\/]tableau-de-bord[\\/]donnees[\\/](?!\.gitkeep$)[^\\/]+$/];
fs.cpSync(root, path.join(stage, 'entreprise'), { recursive: true, filter: f => !skip.some(r => r.test(f)) });
const ghZip = path.join(gh, 'entreprise-github.zip'); fs.rmSync(ghZip, { force: true });
try { execFileSync(process.platform === 'win32' ? tar : 'zip', process.platform === 'win32' ? ['-a', '-cf', ghZip, 'entreprise'] : ['-qr', ghZip, 'entreprise'], { cwd: stage }); }
catch (e) { console.error('zip GitHub non créé : ' + e.message); process.exitCode = 1; }
fs.rmSync(stage, { recursive: true, force: true });

fs.writeFileSync(path.join(out, 'LISEZMOI.md'), `# Équipe « entreprise » — version claude.ai (v${reg.version})

Tout ce dossier est prêt à copier-coller d'un coup.

| Fichier | À quoi il sert |
|---|---|
| \`entreprise.zip\` | Le skill à importer dans claude.ai (équipe + protocoles) |
| \`tableau-de-bord.html\` | Le tableau de bord en un seul fichier (rien d'autre à copier) |
| \`entreprise/\` | Le contenu du zip, en clair |

## 1. Installer le skill
1. claude.ai → **Paramètres → Capacités** : active « Exécution de code et création de fichiers ».
2. Même page, section **Skills** → **Importer un skill** → choisis \`entreprise.zip\`.
3. Dans une conversation : \`/patron <ta mission>\`, un rôle (\`/codeur …\`) ou une spécialité (\`/betatest\`, \`/rage\`…).
Claude y joue lui-même Martinni et chaque rôle (pas de sous-agents ni de hooks) ; le compte rendu finit par FINI.

## 2. Le tableau de bord
${tableauUrl ? `Déjà publié (privé, à toi) : ${tableauUrl}\n\nAilleurs : ` : ''}ouvre \`tableau-de-bord.html\` dans un navigateur, ou colle tout son texte dans une
conversation claude.ai avec « publie ce HTML tel quel en artefact ».
Catalogue, équipe, Campus, Système, Générateur de missions et Guide fonctionnent. Le suivi en direct
(missions, tokens, limite) n'existe que dans Claude Code sur le PC : il lit des fichiers locaux.

## Mettre à jour
Dans \`entreprise complet/5-Code-source\` : \`node outils/claude-ai.js${tableauUrl ? ' ' + tableauUrl : ''}\`
(refait ce dossier et \`../3-GitHub\`), puis réimporte \`entreprise.zip\` dans claude.ai.
`);
const n = d => fs.readdirSync(d, { withFileTypes: true }).reduce((k, e) => k + (e.isDirectory() ? n(path.join(d, e.name)) : 1), 0);
console.log(`claude.ai : skill (${n(skill)} fichiers) + tableau-de-bord.html (${Math.round(html.length / 1024)} Ko) dans ${out} ; dépôt dans ${ghZip}`);
