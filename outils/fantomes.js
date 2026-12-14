// Tâches fantômes (règle Formation 5, /cowboy) — liste, ne ferme JAMAIS rien.
//   node outils/fantomes.js          → programmes de développement encore ouverts (jeu, serveur, Python, Godot…)
//   node outils/fantomes.js --json
// Claude, ses connecteurs MCP et la chaîne qui a lancé ce script sont marqués « protégé » : ne jamais les fermer.
const { execFileSync } = require('child_process');

// Programmes que l'équipe lance (tests, serveurs, générations, téléphone) ; les shells et l'app sont ignorés.
const DEV = /^(godot\S*|node|bun|deno|python[\d.]*|pythonw|py|ffmpeg|ffprobe|blender|adb|java|javaw|gradle\S*|llama\S*|ollama|uvx?|expo|vite|esbuild|electron|unity|unity hub|unrealeditor\S*|dotnet|cargo|php|ruby|emulator\S*|qemu\S*|wan2gp)(\.exe)?$/i;

function depuisWindows(json) {
  const list = [].concat(JSON.parse(json || '[]') || []);
  return list.map(p => ({ pid: p.ProcessId, ppid: p.ParentProcessId, nom: p.Name || '', debut: p.Debut ? Date.parse(p.Debut) : NaN, ram: p.WorkingSetSize || 0, cmd: p.CommandLine || '' }));
}
function depuisUnix(text, now = Date.now()) {
  return text.split('\n').map(l => /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(.*)$/.exec(l)).filter(Boolean)
    .map(([, pid, ppid, et, rss, args]) => ({ pid: +pid, ppid: +ppid, nom: (args.split(' ')[0].split('/').pop() || ''), debut: now - et * 1000, ram: rss * 1024, cmd: args }));
}

// Garde les programmes de développement ; marque comme protégés ce script, ses parents et Claude.
function filtrer(list, selfPid, now = Date.now()) {
  const par = new Map(list.map(p => [p.pid, p]));
  const proteges = new Set();
  for (let p = par.get(selfPid), n = 0; p && n < 50; p = par.get(p.ppid), n++) proteges.add(p.pid);
  return list.filter(p => DEV.test(p.nom) && p.pid !== selfPid)
    .map(p => ({ ...p, age: Number.isNaN(p.debut) ? null : now - p.debut,
      protege: proteges.has(p.pid) ? 'lance ce script' : /\bmcp\b|mcp[-_]|[-_]mcp/i.test(p.cmd) ? 'connecteur MCP de Claude' : /claude|anthropic/i.test(p.cmd) ? 'Claude' : '' }))
    .sort((a, b) => (b.age || 0) - (a.age || 0));
}

function lister() {
  if (process.platform === 'win32') {
    const ps = "Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,Name,WorkingSetSize,CommandLine,@{n='Debut';e={if($_.CreationDate){$_.CreationDate.ToString('o')}}} | ConvertTo-Json -Compress";
    return depuisWindows(execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { encoding: 'utf8', maxBuffer: 64 << 20, windowsHide: true }));
  }
  return depuisUnix(execFileSync('ps', ['-eo', 'pid=,ppid=,etimes=,rss=,args='], { encoding: 'utf8', maxBuffer: 64 << 20 }));
}

const age = ms => ms == null ? '?' : ms < 3600e3 ? Math.round(ms / 60000) + ' min' : ms < 864e5 ? (ms / 3600e3).toFixed(1).replace('.', ',') + ' h' : Math.round(ms / 864e5) + ' j';
const mo = b => Math.round(b / 1048576) + ' Mo';

if (require.main === module) {
  const res = filtrer(lister(), process.pid);
  if (process.argv.includes('--json')) { console.log(JSON.stringify(res, null, 1)); return; }
  if (!res.length) { console.log('Aucun programme de développement ouvert. FINI.'); return; }
  const stop = process.platform === 'win32' ? id => `Stop-Process -Id ${id}` : id => `kill ${id}`;
  const libres = res.filter(p => !p.protege).length;
  console.log(`${libres} à vérifier, ${res.length - libres} protégé(s) — du plus ancien au plus récent :\n`);
  for (const p of res) console.log(`${p.protege ? `🔒 protégé (${p.protege}) ` : '   '}PID ${p.pid}  ${p.nom}  ${age(p.age)}  ${mo(p.ram)}\n      ${(p.cmd || '').replace(/\s+/g, ' ').slice(0, 140)}${p.protege ? '' : `\n      pour fermer : ${stop(p.pid)}`}`);
  if (!libres) console.log('\nAucune tâche fantôme : seuls Claude et ses connecteurs tournent. FINI.');
  else console.log('\nRien n’a été fermé. Fermer seulement ce qui ne sert plus, après accord si l’utilisateur l’a lancé lui-même.');
}
module.exports = { depuisWindows, depuisUnix, filtrer, DEV };
