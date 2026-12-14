// Tests des outils zéro token : node --test outils/outils.test.js
const test = require('node:test');
const assert = require('node:assert');
const { analyser } = require('../tableau-de-bord/modules/analyse.js');

const R = (at, ask, extra = {}) => ({ at, ask, sid: 's1', usd: 1, in: 1, out: 1, cr: 0, cw: 0, ms: 60000, ctx: 10, ...extra });

test('analyse : signaux et alertes des leçons du terrain', () => {
  const res = analyser([
    R('2026-12-10T10:00:00Z', "j'installe quoi?"),
    R('2026-12-10T11:00:00Z', 'je vois pas le fichier'),
    R('2026-12-10T12:00:00Z', 'ça bug toujours le micro'),
    R('2026-12-10T13:00:00Z', 'le micro marche toujours pas', { ctx: 85 }),
    R('2026-12-10T14:00:00Z', '0.6.9 installée, continue'),
    R('2026-12-10T15:00:00Z', '<task-notification> fini'),
    R('2026-12-10T16:00:00Z', 'Tu es ParlonsCyber…', { ag: 'codeur' }),
    R('2026-12-09T10:00:00Z', "c'est nul"), // avant la période
  ], { depuis: '2026-12-10', titres: { s1: 'Martinni' } });
  const d = res.discussions[0];
  assert.strictEqual(d.n, 7);
  assert.strictEqual(d.fond, 1);
  assert.strictEqual(d.agents, 1);
  assert.strictEqual(d.signaux.statut.length, 2);
  assert.strictEqual(d.signaux.bug.length, 2);
  assert.strictEqual(d.signaux.livraison.length, 1);
  assert.strictEqual(d.signaux.refus.length, 0, 'la requête hors période est ignorée');
  const titres = res.alertes.map(a => a.titre).join(' | ');
  assert.match(titres, /Contexte à 85 %/);
  assert.match(titres, /Bug signalé 2 fois/);
  assert.match(titres, /j’installe quoi/);
  assert.strictEqual(res.alertes[0].discussion, 'Martinni');
});

test('analyse : rien à signaler sur des requêtes normales', () => {
  const res = analyser([R('2026-12-10T10:00:00Z', 'ajoute un bouton pause au menu')]);
  assert.deepStrictEqual(res.alertes, []);
});

test('fantômes : garde les programmes de dev, protège Claude, ses MCP et la chaîne du script', () => {
  const { depuisWindows, depuisUnix, filtrer } = require('./fantomes.js');
  const now = Date.parse('2026-12-14T12:00:00Z');
  const list = depuisWindows(JSON.stringify([
    { ProcessId: 1, ParentProcessId: 0, Name: 'claude.exe', CommandLine: 'claude.exe' },
    { ProcessId: 2, ParentProcessId: 1, Name: 'node.exe', CommandLine: 'node C:/x/claude/cli.js', Debut: '2026-12-14T08:00:00Z' },
    { ProcessId: 3, ParentProcessId: 2, Name: 'bash.exe', CommandLine: 'bash' },
    { ProcessId: 4, ParentProcessId: 3, Name: 'node.exe', CommandLine: 'node fantomes.js' },
    { ProcessId: 5, ParentProcessId: 3, Name: 'Godot_v4.7.2-stable_win64_console.exe', CommandLine: 'godot --autotest=lot1', Debut: '2026-12-14T09:00:00Z' },
    { ProcessId: 6, ParentProcessId: 1, Name: 'uvx.exe', CommandLine: 'uvx mcp-for-blender', Debut: '2026-12-14T10:00:00Z' },
    { ProcessId: 7, ParentProcessId: 0, Name: 'explorer.exe', CommandLine: 'explorer' },
  ]));
  const res = filtrer(list, 4, now);
  assert.deepStrictEqual(res.map(p => p.pid), [2, 5, 6], 'ni le script, ni bash, ni explorer');
  assert.strictEqual(res.find(p => p.pid === 2).protege, 'lance ce script');
  assert.strictEqual(res.find(p => p.pid === 5).protege, '', 'Godot lancé par un test : à vérifier');
  assert.strictEqual(res.find(p => p.pid === 5).age, 3 * 3600e3);
  assert.strictEqual(res.find(p => p.pid === 6).protege, 'connecteur MCP de Claude');
  const u = depuisUnix('  10     1   120  2048 /usr/bin/python3 serveur.py\nligne abîmée', now);
  assert.deepStrictEqual([u.length, u[0].nom, u[0].ram, u[0].debut], [1, 'python3', 2097152, now - 120000]);
});

test('archiver : garde la source, laisse ce qui se reconstruit et les modèles, produit une archive', () => {
  const fs = require('fs'), os = require('os'), path = require('path');
  const { choisir, zipper } = require('./archiver.js');
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'arch-')), racine = path.join(base, 'Projet test');
  const w = (f, c = 'x') => { fs.mkdirSync(path.dirname(path.join(racine, f)), { recursive: true }); fs.writeFileSync(path.join(racine, f), c); };
  w('src/main.gd'); w('src/é χρυσός.gd'); w('docs/LISEZMOI.md'); w('node_modules/a/index.js'); w('.godot/cache.bin'); w('modele.gguf'); w('gros.dat', Buffer.alloc(2 * 1048576));
  try {
    const { garder, exclus } = choisir(racine, 1);
    assert.deepStrictEqual(garder.map(f => f.split(path.sep).join('/')).sort(), ['docs/LISEZMOI.md', 'src/main.gd', 'src/é χρυσός.gd']);
    assert.strictEqual(exclus.length, 4);
    const out = path.join(base, 'a' + (process.platform === 'win32' ? '.zip' : '.tar.gz'));
    zipper(racine, garder, out);
    assert.ok(fs.statSync(out).size > 0);
    assert.strictEqual(require('./archiver.js').compter(out), garder.length, 'archive relue et complète');
    if (process.platform === 'win32') assert.ok(fs.readFileSync(out).includes(Buffer.from('é χρυσός.gd')), 'nom accentué gardé tel quel (UTF-8)');
    assert.ok(fs.existsSync(path.join(racine, 'src/main.gd')), 'rien n’est supprimé');
  } finally { fs.rmSync(base, { recursive: true, force: true }); }
});

test('installeur : installe, retire ce qui a disparu de la source, désinstalle sans toucher au reste', () => {
  const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'home-')), c = path.join(home, '.claude');
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  const run = (...a) => execFileSync(process.execPath, [path.join(__dirname, '..', 'installer.js'), ...a], { env, encoding: 'utf8' });
  try {
    fs.mkdirSync(path.join(c, 'skills', 'autre-skill'), { recursive: true });
    fs.writeFileSync(path.join(c, 'settings.json'), JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: 'autre' }] }] }, env: { FOO: '1' } }));
    run();
    const man = JSON.parse(fs.readFileSync(path.join(c, 'entreprise.json'), 'utf8'));
    assert.ok(man.installes.skills.includes('entreprise') && man.installes.agents.includes('patron'));
    man.installes.skills.push('ancien'); fs.writeFileSync(path.join(c, 'entreprise.json'), JSON.stringify(man));
    fs.mkdirSync(path.join(c, 'skills', 'ancien')); fs.mkdirSync(path.join(c, 'skills', 'cowboy', 'perime'));
    run();
    assert.ok(!fs.existsSync(path.join(c, 'skills', 'ancien')), 'skill retiré de la source → désinstallé');
    assert.ok(!fs.existsSync(path.join(c, 'skills', 'cowboy', 'perime')), 'dossier de skill remplacé en entier');
    run('--desinstaller');
    assert.deepStrictEqual(fs.readdirSync(path.join(c, 'skills')), ['autre-skill'], 'skill d’une autre source gardé');
    const s = JSON.parse(fs.readFileSync(path.join(c, 'settings.json'), 'utf8'));
    assert.deepStrictEqual(s, { hooks: { Stop: [{ hooks: [{ type: 'command', command: 'autre' }] }] }, env: { FOO: '1' } });
    assert.ok(!fs.existsSync(path.join(c, 'entreprise.json')));
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
});

test('analyse : Pareto des discussions les plus chères', () => {
  const { pareto } = require('../tableau-de-bord/modules/analyse.js');
  const d = (sid, usd) => ({ sid, titre: sid, usd });
  const res = { total: { usd: 100 }, discussions: [d('a', 50), d('b', 5), d('c', 30), d('e', 10), d('f', 5)] };
  assert.deepStrictEqual(pareto(res), { n: 3, pct: 90, sur: 5, titres: ['a', 'c', 'e'] });
  assert.strictEqual(pareto({ total: { usd: 10 }, discussions: [d('a', 5), d('b', 5)] }), null, 'trop peu de discussions');
});

test('estimation : fourchette des missions, avancement, rythme des limites', () => {
  const E = require('../tableau-de-bord/modules/estimation.js');
  const M = 60e3, mi = (agent, start, min) => ({ agent, start: start + M, stop: start + M + min * M });
  const list = [mi('codeur', 0, 4), mi('codeur', 10 * M, 6), mi('codeur', 20 * M, 8), mi('codeur', 30 * M, 10), mi('codeur', 40 * M, 600), mi('designeur', 50 * M, 2)];
  const cur = { agent: 'codeur', start: 1000 * M };
  const e = E.mission(list, cur);
  assert.strictEqual(e.source, 'membre'); assert.strictEqual(e.n, 4, 'mission de 10 h écartée');
  assert.strictEqual(e.med, 7 * M); assert.strictEqual(e.p25, 5.5 * M); assert.strictEqual(e.p75, 8.5 * M);
  assert.strictEqual(E.mission(list, { agent: 'designeur', start: 1000 * M }).source, 'equipe', 'moins de 3 missions → équipe');
  assert.strictEqual(E.mission([], cur), null);
  assert.deepStrictEqual(E.avancement(e, 2 * M).etat, 'normal'); assert.strictEqual(E.avancement(e, 2 * M).reste, 5 * M);
  assert.strictEqual(E.avancement(e, 8 * M).etat, 'bientot'); assert.strictEqual(E.avancement(e, 20 * M).etat, 'long');
  // Limite : +10 %/h sur la dernière heure, à 50 % → 100 % dans 5 h.
  const now = Date.parse('2026-12-14T12:00:00Z'), at = m => new Date(now - m * M).toISOString();
  const hist = [{ at: at(300), five_hour: 90 }, { at: at(200), five_hour: 2 }, ...[60, 45, 30, 15, 0].map(m => ({ at: at(m), five_hour: 50 - m / 6 }))];
  const r = E.limite(hist, 'five_hour', now, new Date(now + 2 * 3600e3).toISOString());
  assert.ok(Math.abs(r.parHeure - 10) < 1e-9); assert.strictEqual(r.mesures, 5, 'mesures avant la remise à zéro écartées');
  assert.strictEqual(Math.round((r.eta - now) / M), 300); assert.strictEqual(r.avantReset, false, 'réinitialisée dans 2 h, avant les 5 h');
  assert.strictEqual(E.limite(hist, 'five_hour', now, new Date(now + 9 * 3600e3).toISOString()).avantReset, true);
  assert.strictEqual(E.limite(hist.slice(0, 3), 'five_hour', now, null), null, 'pas assez de recul');
});
