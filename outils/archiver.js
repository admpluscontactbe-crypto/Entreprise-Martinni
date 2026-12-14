// Archive d'un projet avant suppression (leçon du 13-14/12 : Martinni supprimé puis redemandé).
//   node outils/archiver.js <dossier-du-projet> [--sortie archive.zip] [--max-mo 200]
// Garde la source, l'historique git, les docs et les petits fichiers ; laisse ce qui se retélécharge ou se
// reconstruit (node_modules, .godot, environnements Python, builds) et les fichiers énormes (modèles d'IA).
// Ne supprime RIEN : la suppression reste une décision de l'utilisateur.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const DOSSIERS_EXCLUS = new Set(['node_modules', '.godot', '.import', '.gradle', 'build', 'dist', '.venv', 'venv', 'env', 'env_uv', '__pycache__', '.cache', '.next', '.expo', 'Library', 'Temp', 'obj', '.pytest_cache', 'ckpts', 'models', 'checkpoints']);
const EXT_EXCLUES = /\.(gguf|safetensors|ckpt|pt|pth|onnx|bin)$/i;

// Parcourt le dossier : renvoie les fichiers à garder (chemins relatifs) et ce qui est laissé, avec la raison.
function choisir(racine, maxMo = 200) {
  const garder = [], exclus = [];
  let taille = 0;
  const walk = rel => {
    for (const e of fs.readdirSync(path.join(racine, rel), { withFileTypes: true })) {
      const r = path.join(rel, e.name);
      if (e.isSymbolicLink()) { exclus.push({ chemin: r, raison: 'lien' }); continue; }
      if (e.isDirectory()) { if (DOSSIERS_EXCLUS.has(e.name)) exclus.push({ chemin: r + path.sep, raison: 'se reconstruit / se retélécharge' }); else walk(r); continue; }
      const s = fs.statSync(path.join(racine, r)).size;
      if (EXT_EXCLUES.test(e.name) || s > maxMo * 1048576) { exclus.push({ chemin: r, raison: `${Math.round(s / 1048576)} Mo (modèle ou gros fichier)` }); continue; }
      garder.push(r); taille += s;
    }
  };
  walk('');
  return { garder, exclus, taille };
}

function zipper(racine, liste, sortie) {
  const parent = path.dirname(racine), nom = path.basename(racine);
  const tmp = path.join(os.tmpdir(), `archiver-${process.pid}.txt`);
  fs.writeFileSync(tmp, liste.map(f => path.join(nom, f).split(path.sep).join('/')).join('\n'));
  try {
    // Windows : la bibliothèque zip de .NET (tar.exe lit la liste en ANSI et casse les noms accentués ou grecs).
    // Chemins passés par variables d'environnement : aucun souci de guillemets.
    if (process.platform === 'win32') {
      const ps = "$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.IO.Compression.FileSystem; " +
        "$z=[System.IO.Compression.ZipFile]::Open($env:ARCH_OUT,'Create'); try { foreach($f in [System.IO.File]::ReadAllLines($env:ARCH_LIST,[System.Text.Encoding]::UTF8)) { " +
        "[void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z,(Join-Path $env:ARCH_PARENT $f),$f,'Optimal') } } finally { $z.Dispose() }";
      execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { stdio: 'pipe', windowsHide: true, env: { ...process.env, ARCH_OUT: sortie, ARCH_LIST: tmp, ARCH_PARENT: parent } });
    } else execFileSync('tar', ['-czf', sortie, '-C', parent, '-T', tmp], { stdio: 'pipe' });
  } finally { fs.rmSync(tmp, { force: true }); }
}

// Relit l'archive et compte ses fichiers : une archive non vérifiée ne doit jamais autoriser une suppression.
function compter(sortie) {
  if (process.platform === 'win32') {
    const ps = "Add-Type -AssemblyName System.IO.Compression.FileSystem; $z=[System.IO.Compression.ZipFile]::OpenRead($env:ARCH_OUT); try { ($z.Entries | Where-Object { $_.Name }).Count } finally { $z.Dispose() }";
    return Number(execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { encoding: 'utf8', windowsHide: true, env: { ...process.env, ARCH_OUT: sortie } }).trim());
  }
  return execFileSync('tar', ['-tzf', sortie], { encoding: 'utf8', maxBuffer: 256 << 20 }).split('\n').filter(l => l && !l.endsWith('/')).length;
}

if (require.main === module) {
  const a = process.argv.slice(2), val = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const cible = a.find((x, i) => !x.startsWith('--') && !['--sortie', '--max-mo'].includes(a[i - 1]));
  if (!cible || !fs.existsSync(cible) || !fs.statSync(cible).isDirectory()) { console.error('Usage : node outils/archiver.js <dossier-du-projet> [--sortie archive.zip] [--max-mo 200]'); process.exit(1); }
  const racine = path.resolve(cible), maxMo = Number(val('--max-mo')) || 200;
  const ext = process.platform === 'win32' ? '.zip' : '.tar.gz';
  const sortie = path.resolve(val('--sortie') || path.join(path.dirname(racine), `${path.basename(racine)}-archive-${new Date().toISOString().slice(0, 10)}${ext}`));
  if (sortie.startsWith(racine + path.sep)) { console.error('La sortie doit être hors du dossier archivé.'); process.exit(1); }
  if (fs.existsSync(sortie)) { console.error(`Existe déjà : ${sortie} (choisir --sortie)`); process.exit(1); }
  const { garder, exclus, taille } = choisir(racine, maxMo);
  if (!garder.length) { console.error('Rien à archiver.'); process.exit(1); }
  zipper(racine, garder, sortie);
  const n = compter(sortie);
  if (n !== garder.length) { console.error(`ARCHIVE INCOMPLÈTE : ${n} fichiers dedans au lieu de ${garder.length}. Ne rien supprimer.`); process.exit(2); }
  console.log(`Archive : ${sortie}\n${garder.length} fichiers, ${Math.round(taille / 1048576)} Mo avant compression, ${Math.round(fs.statSync(sortie).size / 1048576 * 10) / 10} Mo archivés.`);
  if (exclus.length) { console.log(`Laissés de côté (${exclus.length}) :`); for (const x of exclus.slice(0, 30)) console.log(`  ${x.chemin} — ${x.raison}`); if (exclus.length > 30) console.log(`  … et ${exclus.length - 30} autres`); }
  console.log(`Archive vérifiée : ${n} fichiers relus. Rien n’a été supprimé.`);
}
module.exports = { choisir, zipper, compter, DOSSIERS_EXCLUS };
