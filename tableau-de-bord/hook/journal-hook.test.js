// node journal-hook.test.js  → vérifie le calcul des tokens, le filtre des membres et le suivi des skills.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
process.env.JOURNAL_OUVERTS = path.join(os.tmpdir(), 'entreprise-test-ouverts.json'); // jamais les vraies données
fs.rmSync(process.env.JOURNAL_OUVERTS, { force: true });
process.env.JOURNAL_MODE = path.join(os.tmpdir(), 'entreprise-test-mode.js');
const { record, skillIds, modeOf, saveMode, windowOf, rappel, finSansInstall, garde } = require('./journal-hook');

const tr = path.join(os.tmpdir(), 'entreprise-test-transcript.jsonl');
const u = { input_tokens: 10, cache_creation_input_tokens: 5, cache_read_input_tokens: 100, output_tokens: 7 };
const last = { input_tokens: 20, cache_creation_input_tokens: 30, cache_read_input_tokens: 950, output_tokens: 7 };
fs.writeFileSync(tr, [
  JSON.stringify({ message: { id: 'a', model: 'claude-sonnet-5-5', usage: u } }),
  JSON.stringify({ message: { id: 'b', model: 'claude-sonnet-5-5', usage: last } }),
  JSON.stringify({ message: { id: 'a', model: 'claude-sonnet-5-5', usage: u } }), // même réponse, comptée une fois
  JSON.stringify({ message: { id: 'b', model: 'claude-sonnet-5-5', usage: last } }),
  'ligne cassée "usage"',
].join('\n'));

const [stop] = record({ hook_event_name: 'SubagentStop', session_id: 's1', agent_id: 'x1', agent_type: 'codeur', agent_transcript_path: tr, last_assistant_message: 'fini\n  ok' });
assert.deepStrictEqual(stop.tokens, { in: 65, out: 14, cache: 1050 });
assert.strictEqual(stop.ctx, 1000); // contexte à la fin = dernière réponse : 20 + 950 + 30
assert.strictEqual(stop.win, 200000);
assert.strictEqual(stop.sid, 's1');
assert.strictEqual(stop.model, 'claude-sonnet-5-5');
assert.strictEqual(stop.msg, 'fini ok');
assert.deepStrictEqual(record({ hook_event_name: 'SubagentStart', agent_id: 'x', agent_type: 'Explore' }), []);
assert.strictEqual(record({ hook_event_name: 'SubagentStart', agent_id: 'x', agent_type: 'patron' })[0].t, 'start');
const [missing] = record({ hook_event_name: 'SubagentStop', agent_id: 'x', agent_type: 'patron', agent_transcript_path: 'introuvable' });
assert.strictEqual(missing.tokens, undefined); // transcript absent : on note quand même la fin

// Skills : /rage ouvre une mission, la fin de la réponse (Stop) la ferme ; un agent tapé en / n'est pas doublé.
assert.ok(skillIds().includes('rage') && !skillIds().includes('patron'), 'le registre liste les skills, pas les agents');
const skills = ['rage', 'lhancien'];
const t0 = new Date('2026-11-24T10:00:00Z');
const [st] = record({ hook_event_name: 'UserPromptSubmit', session_id: 's9', prompt: '  /Rage refais le menu' }, t0, skills);
assert.deepStrictEqual([st.t, st.agent, st.sid, st.kind], ['start', 'rage', 's9', 'skill']);
assert.deepStrictEqual(record({ hook_event_name: 'UserPromptSubmit', session_id: 's9', prompt: '/patron fais ça' }, t0, skills), []);
assert.deepStrictEqual(record({ hook_event_name: 'UserPromptSubmit', session_id: 's9', prompt: 'bonjour /rage' }, t0, skills), []);
assert.deepStrictEqual(record({ hook_event_name: 'Stop', session_id: 'autre' }, t0, skills), []);
const end = record({ hook_event_name: 'Stop', session_id: 's9' }, new Date('2026-11-24T10:05:00Z'), skills);
assert.deepStrictEqual(end.map(r => [r.t, r.id, r.agent]), [['stop', st.id, 'rage']]);
assert.deepStrictEqual(record({ hook_event_name: 'Stop', session_id: 's9' }, t0, skills), []); // déjà fermée
fs.rmSync(process.env.JOURNAL_OUVERTS, { force: true });

// Fenêtre de contexte : un contexte au-delà de 200 k prouve une fenêtre de 1 M.
assert.strictEqual(windowOf('claude-opus-5-5', 265159), 1000000);
assert.strictEqual(windowOf('claude-opus-5-5', 1000), 200000);

// Mode de fonctionnement : lu dans la réponse finale de Martinni (SubagentStop) ou de Claude (Stop).
assert.deepStrictEqual(modeOf('PLAN\n**Mode de fonctionnement :** centralisé — 3 membres sur le même jeu\nfin'), { mode: 'centralise', raison: '3 membres sur le même jeu' });
assert.strictEqual(modeOf('- Mode de fonctionnement : hiérarchique').mode, 'hierarchique');
assert.deepStrictEqual(modeOf('- Mode de fonctionnement : centralisé. Un seul fichier menu.js'), { mode: 'centralise', raison: 'Un seul fichier menu.js' }); // vu au test réel de Martinni
assert.strictEqual(modeOf('je parle du mode de fonctionnement centralisé en général'), null);
const modeFile = process.env.JOURNAL_MODE;
assert.strictEqual(saveMode({ hook_event_name: 'SubagentStop', agent_type: 'codeur', last_assistant_message: 'Mode de fonctionnement : centralisé' }), null); // seul Martinni décide
assert.strictEqual(saveMode({ hook_event_name: 'Stop', session_id: 's1', last_assistant_message: 'ok' }), null);
const saved = saveMode({ hook_event_name: 'SubagentStop', agent_type: 'patron', session_id: 's1', last_assistant_message: 'Mode de fonctionnement : hiérarchique — deux membres en chaîne' });
assert.deepStrictEqual([saved.mode, saved.par], ['hierarchique', 'patron']);
let lu; global.MODE = v => (lu = v); eval(fs.readFileSync(modeFile, 'utf8')); // relu comme le fait le tableau de bord
assert.strictEqual(lu.raison, 'deux membres en chaîne');
fs.rmSync(modeFile, { force: true });

// Rappels automatiques : seulement sur les phrases connues, jamais sur une commande ni un long collage.
assert.match(rappel("j'installe quoi ?"), /règle 15/);
assert.match(rappel('le micro marche toujours pas'), /règle 13/);
assert.match(rappel('désinstalle tout le projet'), /règle 14.*archiver\.js/);
assert.doesNotMatch(rappel('désinstalle tout le projet'), /règle 12/);
assert.match(rappel("c'est nul"), /règle 12/);
assert.match(rappel('arrête on reprend plus tard'), /règle 6/);
assert.strictEqual(rappel('ajoute un bouton pause'), '');
assert.strictEqual(rappel('/cowboy bug'), '');
assert.strictEqual(rappel('bug ' + 'x'.repeat(700)), '');

// Relance « À installer » : une seule fois, seulement pour une vraie livraison d'installable.
const finDe = (msg, actif = false) => finSansInstall({ hook_event_name: 'Stop', last_assistant_message: msg, stop_hook_active: actif });
assert.strictEqual(finDe('APK 0.6.21 compilé : projets/Martinni/MartinniRobot-0.6.21.apk').decision, 'block');
assert.strictEqual(finDe('APK 0.6.21 compilé : MartinniRobot-0.6.21.apk', true), null, 'jamais deux relances');
assert.strictEqual(finDe('APK compilé : MartinniRobot-0.6.21.apk\nÀ installer : MartinniRobot-0.6.21.apk sur le Redmi'), null);
assert.strictEqual(finDe('Export prêt. Rien à installer : le jeu tourne depuis le dossier.exe'), null);
assert.strictEqual(finDe('Le fichier setup.exe de Windows ne sert pas ici.'), null, 'simple mention, pas une livraison');
assert.strictEqual(finDe('Zip créé : entreprise.zip'), null, 'un zip n’est pas un installable');
assert.strictEqual(finSansInstall({ hook_event_name: 'UserPromptSubmit', prompt: 'x.exe compilé' }), null);
console.log('ok');

// Garde-fou : disques et dossiers principaux refusés, gestes sans retour à confirmer, le reste passe.
const H = 'C:\\Users\\moi';
const g = c => (garde(c, H) || {}).decision || null;
for (const c of ['rm -rf /', 'rm -rf ~', 'rm -rf ~/', 'rm -fr "$HOME"', 'rm -rf /c/', 'rm -r /c/Users/moi/Desktop', 'rm -rf C:\\Users\\moi\\.claude',
  'Remove-Item -Recurse -Force C:\\', 'Remove-Item "$env:USERPROFILE\\Desktop" -Recurse -Force', 'rd /s /q %USERPROFILE%', 'cd x && rm -rf ~/*', 'rm -rf / && echo', 'rm -rf build && rm -rf ~'])
  assert.strictEqual(g(c), 'deny', c);
for (const c of ['git push --force origin main', 'git push -f', 'git reset --hard HEAD~1', 'git clean -fdx', 'Clear-RecycleBin -Force', 'format d:'])
  assert.strictEqual(g(c), 'ask', c);
for (const c of ['rm -rf node_modules', 'rm -rf "/c/Users/moi/Desktop/jeu/build"', 'Remove-Item -Recurse -Force .\\dist', 'rm -rf "$H"', 'rm fichier.txt',
  'git push --force-with-lease', 'git status', 'ls ~', 'echo rm -rf est dangereux', 'git clean -n',
  // Bug du 14/12 : « && » nettoyé devenait « » et passait pour la racine /.
  'rm -rf build && mkdir build', 'rm -rf x; ls', 'rm -rf x || true', 'rm -rf x | tee log', '(rm -rf x)', 'rm -rf x & echo fini', 'rm -rf x > log 2>&1',
  "rm -rf x && ls | tr '\\n' ' '", 'echo ~ && rm -rf build', 'rm -rf "$S/gh" && mkdir -p "$S/gh" && cd ~'])
  assert.strictEqual(g(c), null, c);
console.log('ok garde');
