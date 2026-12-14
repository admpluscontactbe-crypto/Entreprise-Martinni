// Bilan de l'équipe « entreprise » à partir du tableau de bord — zéro token, rien n'est modifié.
//   node outils/bilan.js                         → 7 derniers jours, affiché
//   node outils/bilan.js --depuis 2026-12-10     → depuis une date
//   node outils/bilan.js --tout --sortie bilan.md
//   node outils/bilan.js --json                  → données brutes (autres outils)
// Utilisé par /taxetokens, le comptable, /general, /entreprise bilan et la fiche MISE-A-JOUR.md.
const fs = require('fs');
const path = require('path');
const { analyser, tendance, rapport } = require('../tableau-de-bord/modules/analyse.js');

const DONNEES = process.env.BILAN_DONNEES || path.join(__dirname, '..', 'tableau-de-bord', 'donnees');

// Les fichiers de données sont des appels R({...}); / DISCUSSIONS([...]) : on les lit sans les exécuter.
function lire(fichier, fn) {
  const f = path.join(DONNEES, fichier), out = [];
  if (!fs.existsSync(f)) return out;
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    const m = new RegExp(`^${fn}\\((.*)\\);?\\s*$`).exec(line.trim());
    if (!m) continue;
    try { out.push(JSON.parse(m[1].replace(/,\s*"[^"]*"\s*$/, ''))); } catch { /* ligne abîmée : ignorée */ }
  }
  return out;
}

function titres() {
  const t = {};
  for (const liste of lire('discussions.js', 'DISCUSSIONS')) for (const d of [].concat(liste)) if (d && d.sid && d.title) t[d.sid] = d.title;
  return t;
}

const jour = t => new Date(t).toISOString().slice(0, 10);

if (require.main === module) {
  const a = process.argv.slice(2), val = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const tout = a.includes('--tout');
  const depuis = tout ? 0 : val('--depuis') ? Date.parse(val('--depuis')) : Date.now() - 7 * 864e5;
  if (Number.isNaN(depuis)) { console.error('Date illisible : utiliser --depuis AAAA-MM-JJ'); process.exit(1); }
  const reqs = lire('requetes.js', 'R'), noms = titres();
  const res = analyser(reqs, { depuis, titres: noms });
  if (a.includes('--json')) { console.log(JSON.stringify({ ...res, tendance: tendance(reqs, { titres: noms }) }, null, 1)); return; }
  const texte = rapport(res, tout ? 'tout l’historique' : `depuis le ${jour(depuis)}`, tendance(reqs, { titres: noms }));
  const sortie = val('--sortie');
  if (sortie) { fs.writeFileSync(sortie, texte); console.log(`Bilan écrit : ${path.resolve(sortie)} (${res.alertes.length} alerte(s))`); }
  else process.stdout.write(texte);
}
module.exports = { lire };
