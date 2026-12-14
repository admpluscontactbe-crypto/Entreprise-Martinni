// Onglet « Système de fonctionnement » : carte vivante de l'organisation, pour un humain. Zéro token :
// un SVG dessiné ici, des lumières en SVG/SMIL, aucune requête. Données déjà chargées : catalogue (secteurs,
// membres), missions() (journal du hook) et donnees/mode.js (dernier mode annoncé par Martinni ou Claude).
let sysMode = null, sysView = null, sysSel = null, sysSig = '';
let sysBase = null, sysZ = { k: 1, cx: 0, cy: 0 }, sysDrag = null, sysMoved = false; // zoom : viewBox de base, facteur, centre
const SYS_COLORS = ['#e3a067', '#c3c8cf', '#c8733a', '#dfe3e8', '#d9a070', '#9aa3ad', '#b86a3d', '#eef1f4', '#a5512a'];
const SYS_NAMES = { hierarchique: 'Hiérarchique', centralise: 'Centralisé' };
const sysCut = (s, n) => (s = String(s || ''), s.length > n ? s.slice(0, n - 1) + '…' : s);
const sysCols = () => CAT.secteurs.filter(s => s.id !== 'tableau' && s.id !== 'a-classer');
const sysRunning = () => { const now = Date.now(); return missions().filter(m => counted(m) && m.start && !m.stop && now - m.start < STALE); };
// État réel : actif = mission ouverte dans le journal ; indisponible = secteur Bêta (l'équipe ne peut pas l'appeler).
const sysState = (id, active) => (active.has(id) ? 'actif' : isBeta(id) ? 'indispo' : 'inactif');
const sysMembers = s => CAT.membres.filter(m => m.type !== 'commande' && m.id !== 'patron' && m.id !== s.responsable && secteurOf(m.id).id === s.id);

function sysLight(pid, color, i, active, reverse) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return '';
  const dur = active ? 1.6 : 4.2, r = active ? 3.2 : 1.7, op = active ? 1 : 0.4;
  const back = reverse ? ' keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : '';
  return `<circle r="${r}" fill="${color}" opacity="${op}" filter="url(#sysGlow)"><animateMotion dur="${dur}s" begin="-${((i * 0.61) % dur).toFixed(2)}s" repeatCount="indefinite"${back}><mpath href="#${pid}"/></animateMotion></circle>`;
}

// Arêtes : { d, a (parent), b (enfant), down, up, dashed } ; lumières « down » dans le sens du tracé, « up » à rebours.
function sysEdgesSVG(edges, active) {
  let paths = '', lights = '';
  edges.forEach((e, i) => {
    const on = active.has(e.a) && active.has(e.b) || active.has(e.b) && e.a === 'claude' || e.hot;
    paths += `<path id="sysE${i}" d="${e.d}" class="sys-edge${on ? ' on' : ''}${e.dashed ? ' dashed' : ''}"/>`;
    if (e.dashed) return;
    if (e.down) lights += sysLight('sysE' + i, e.down, i, on, false);
    if (e.up) lights += sysLight('sysE' + i, e.up, i + 3, on, true);
  });
  return `<g>${paths}</g><g>${lights}</g>`;
}

// ── Mode 1 : organigramme vertical ─────────────────────────────────────────────────────────
function sysHierarchy(active) {
  const cols = sysCols(), W = 1180, cw = W / cols.length, pw = Math.min(126, cw - 12), nodes = [], edges = [];
  const DOWN = '#e3a067', UP = '#dfe3e8', mid = W / 2;
  const top = [['user', 'Utilisateur', 'décide et autorise', 34], ['claude', 'Claude', 'seul à parler à l’utilisateur', 100], ['patron', 'Manager Martinni', 'chef de cabinet · décide', 166]];
  for (const [id, t, sub, y] of top) nodes.push({ id, x: mid, y, w: 210, h: 40, t, sub, c: id === 'patron' ? SYS_COLORS[0] : '#a9adb4' });
  edges.push({ d: `M${mid},54 V80`, a: 'user', b: 'claude', down: DOWN, up: UP, hot: active.size > 0 });
  edges.push({ d: `M${mid},120 V146`, a: 'claude', b: 'patron', down: DOWN, up: UP });
  let maxY = 300;
  cols.forEach((s, i) => {
    const x = cw * (i + 0.5), c = s.beta ? '#ff8a6a' : SYS_COLORS[i % SYS_COLORS.length], resp = s.responsable && membre(s.responsable);
    const boxId = s.responsable === 'patron' || !s.responsable ? 'sec-' + s.id : s.responsable;
    nodes.push({ id: boxId, sec: s.id, x, y: 262, w: pw, h: 46, t: sysCut(s.nom, 20), sub: s.beta ? 'l’utilisateur seul' : 'Resp. ' + sysCut(resp ? resp.nom : '—', 15), c, box: true, beta: s.beta });
    if (s.beta) edges.push({ d: `M${mid + 105},34 H${x} V239`, a: 'user', b: boxId, dashed: true });
    else edges.push({ d: `M${mid},186 V214 H${x} V239`, a: 'patron', b: boxId, down: DOWN, up: UP });
    const bus = x - pw / 2 - 1;
    sysMembers(s).forEach((m, j) => {
      const y = 330 + j * 34; maxY = Math.max(maxY, y + 30);
      nodes.push({ id: m.id, x: x + 5, y, w: pw - 10, h: 26, t: sysCut(m.nom, 18), sub: m.commande, c, small: true });
      edges.push({ d: `M${x},285 V296 H${bus} V${y} H${x + 5 - (pw - 10) / 2}`, a: boxId, b: m.id, down: s.beta ? '' : DOWN, up: s.beta ? '' : UP, dashed: s.beta });
    });
  });
  // Une boîte de secteur dirigée par le patron s'allume quand un de ses membres travaille.
  const act = new Set(active);
  cols.forEach(s => { if (sysMembers(s).some(m => active.has(m.id)) || s.responsable !== 'patron' && active.has(s.responsable)) act.add(s.responsable === 'patron' || !s.responsable ? 'sec-' + s.id : s.responsable); });
  const svg = sysEdgesSVG(edges, act) + nodes.map(n => {
    const st = n.id === 'user' || n.id === 'claude' ? (active.size ? 'actif' : 'inactif') : n.beta ? 'indispo' : act.has(n.id) ? 'actif' : sysState(n.id, active);
    return `<g class="sys-node st-${st}${sysSel === n.id ? ' sel' : ''}" data-sys-id="${esc(n.id)}" tabindex="0" role="button" aria-label="${esc(n.t)} : ${st}" transform="translate(${n.x - n.w / 2},${n.y - n.h / 2})">
      <rect width="${n.w}" height="${n.h}" rx="${n.small ? 8 : 11}" style="--c:${n.c}"/>${n.box || !n.small ? `<rect class="sys-bar" width="4" height="${n.h - 14}" x="6" y="7" rx="2" fill="${n.c}"/>` : ''}
      <text x="${n.small ? 10 : 16}" y="${n.small ? 11 : 17}" class="t">${esc(n.t)}</text><text x="${n.small ? 10 : 16}" y="${n.small ? 21 : 32}" class="s">${esc(n.sub)}</text><title>${esc(n.t)} — ${st}</title></g>`;
  }).join('');
  return { svg, vb: `0 0 1180 ${maxY + 10}` };
}

// ── Mode 2 : réseau centralisé (cerveau) ───────────────────────────────────────────────────
function sysNetwork(active) {
  const cols = sysCols(), beta = cols.filter(s => s.beta), ring = [{ id: 'claude' }, ...beta, ...cols.filter(s => !s.beta)];
  const cx = 590, cy = 330, RX = 400, RY = 250, nodes = [], edges = [], UP = '#dfe3e8', DOWN = '#e3a067';
  const curve = (x1, y1, x2, y2, bend) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1; return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${(mx - dy * bend).toFixed(1)},${(my + dx * bend).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`; };
  nodes.push({ id: 'patron', x: cx, y: cy, r: 34, t: 'Centre de coordination', sub: 'FIL CENTRAL · Martinni', c: SYS_COLORS[0], center: true });
  ring.forEach((s, k) => {
    const a = (-90 + k * 360 / ring.length) * Math.PI / 180, hx = cx + RX * Math.cos(a), hy = cy + RY * Math.sin(a);
    const i = cols.indexOf(s), c = s.id === 'claude' ? '#a9adb4' : s.beta ? '#ff8a6a' : SYS_COLORS[i % SYS_COLORS.length];
    if (s.id === 'claude') {
      nodes.push({ id: 'claude', x: hx, y: hy, r: 15, t: 'Claude', sub: 'lien avec l’utilisateur', c });
      edges.push({ d: curve(hx, hy, cx, cy - 34, 0.12), a: 'claude', b: 'patron', up: UP, down: DOWN, hot: active.size > 0 });
      const ux = hx, uy = hy - 58; nodes.push({ id: 'user', x: ux, y: uy, r: 9, t: 'Utilisateur', sub: '', c, leaf: true });
      edges.push({ d: curve(hx, hy - 15, ux, uy + 9, 0), a: 'claude', b: 'user', up: DOWN, down: UP, hot: active.size > 0 });
      return;
    }
    const resp = s.responsable && membre(s.responsable), hubId = s.responsable === 'patron' || !s.responsable ? 'sec-' + s.id : s.responsable;
    nodes.push({ id: hubId, sec: s.id, x: hx, y: hy, r: 15, t: sysCut(s.nom, 22), sub: s.beta ? 'isolé · l’utilisateur seul' : 'Resp. ' + sysCut(resp ? resp.nom : '—', 16), c, beta: s.beta });
    if (s.beta) edges.push({ d: curve(hx, hy, nodes[2].x, nodes[2].y, 0.15), a: 'user', b: hubId, dashed: true });
    else edges.push({ d: curve(hx, hy, cx, cy, 0.18), a: hubId, b: 'patron', up: UP, down: DOWN });
    const ms = sysMembers(s), spread = Math.min(150, 36 * Math.max(1, ms.length - 1));
    ms.forEach((m, j) => {
      const b = a + (ms.length > 1 ? (-spread / 2 + j * spread / (ms.length - 1)) : 0) * Math.PI / 180, rr = 78 + (j % 2) * 34;
      const mx = hx + rr * Math.cos(b), my = hy + rr * 0.8 * Math.sin(b);
      nodes.push({ id: m.id, x: mx, y: my, r: 8, t: sysCut(m.nom, 15), sub: '', c, leaf: true, beta: s.beta });
      edges.push({ d: curve(mx, my, hx, hy, 0.1), a: m.id, b: hubId, up: s.beta ? '' : UP, down: s.beta ? '' : DOWN, dashed: s.beta });
    });
  });
  const act = new Set(active);
  for (const n of nodes) if (n.sec && (sysMembers(secteur(n.sec)).some(m => active.has(m.id)))) act.add(n.id);
  if ([...active].length) act.add('patron');
  // Dans le réseau, une lumière remonte dès que le membre (a) travaille : on allume l'arête si a ou b est actif.
  const hot = edges.map(e => ({ ...e, hot: e.hot || act.has(e.a) && (act.has(e.b) || e.b === 'patron') }));
  const svg = `<ellipse cx="${cx}" cy="${cy}" rx="${RX - 60}" ry="${RY - 40}" class="sys-halo"/>` + sysEdgesSVG(hot, act) + nodes.map(n => {
    const st = n.id === 'user' || n.id === 'claude' ? (active.size ? 'actif' : 'inactif') : n.beta ? 'indispo' : act.has(n.id) ? 'actif' : sysState(n.id, active);
    const right = n.x >= cx, lx = n.leaf ? 0 : (right ? n.r + 7 : -(n.r + 7)), anchor = n.leaf || n.center ? 'middle' : right ? 'start' : 'end';
    const ly = n.leaf ? n.r + 13 : n.center ? n.r + 18 : -1;
    return `<g class="sys-node net st-${st}${sysSel === n.id ? ' sel' : ''}" data-sys-id="${esc(n.id)}" tabindex="0" role="button" aria-label="${esc(n.t)} : ${st}" transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})">
      <circle r="${n.r}" style="--c:${n.c}"/>${n.center ? `<circle r="${n.r - 11}" class="core"/>` : ''}
      <text x="${lx}" y="${ly}" text-anchor="${anchor}" class="t">${esc(n.t)}</text>${n.sub ? `<text x="${lx}" y="${ly + 12}" text-anchor="${anchor}" class="s">${esc(n.sub)}</text>` : ''}<title>${esc(n.t)} — ${st}</title></g>`;
  }).join('');
  // Cadrage sur le contenu (étiquettes comprises) : le réseau remplit la carte au lieu de flotter au milieu.
  const xs = nodes.map(n => n.x), ys = nodes.map(n => n.y), x0 = Math.min(...xs) - 120, y0 = Math.min(...ys) - 30;
  return { svg, vb: `${x0.toFixed(0)} ${y0.toFixed(0)} ${(Math.max(...xs) + 120 - x0).toFixed(0)} ${(Math.max(...ys) + 40 - y0).toFixed(0)}` };
}

function sysDetail(active, run) {
  if (!sysSel) return '<p class="sys-muted">Clique sur un membre ou un secteur du schéma pour voir son rôle, son responsable et son état.</p>';
  if (sysSel === 'user') return '<b>Utilisateur</b><p>Donne les missions, choisit le budget, tranche les désaccords et autorise tout ce qui est irréversible. Seul à lancer le secteur Bêta.</p>';
  if (sysSel === 'claude') return '<b>Claude</b><p>Fait le lien : pose les questions (une seule fenêtre), lance Martinni, recopie son compte rendu. Choisit le mode si Martinni est absent.</p>';
  const s = sysSel.startsWith('sec-') ? secteur(sysSel.slice(4)) : null, m = s ? null : membre(sysSel);
  if (s) { const ms = sysMembers(s); return `<b>${ic(s.icone)} ${esc(s.nom)}</b><p>${esc(s.description || '')}</p><p>Responsable : ${s.beta ? 'l’utilisateur seul' : 'Manager Martinni'} · ${ms.length} membre${ms.length > 1 ? 's' : ''}</p>`; }
  if (!m) return '';
  const sec = secteurOf(m.id), resp = sec.responsable && membre(sec.responsable), st = sysState(m.id, active);
  const last = missions().filter(x => x.agent === m.id).sort((a, b) => (b.start || b.stop) - (a.start || a.stop))[0];
  const lab = { actif: '<i class="sys-dot on"></i> en mission', inactif: '<i class="sys-dot"></i> disponible, inactif', indispo: '<i class="sys-dot off"></i> indisponible pour l’équipe (Bêta)' }[st];
  return `<b>${esc(m.nom)}</b> <code>${esc(m.commande)}</code><p>${esc(m.description || '')}</p>
    <p>Secteur : ${ic(sec.icone)} ${esc(sec.nom)}<br>Responsable : ${m.id === sec.responsable ? 'lui-même → Manager Martinni' : esc(resp ? resp.nom : '—')}<br>État : ${lab}<br>Dernière mission : ${last ? new Date(last.start || last.stop).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'aucune notée'}</p>`;
}

// « Pourquoi ce mode ? » : on recompte, dans le journal, les membres lancés pendant la session du choix,
// et on montre quelle règle du protocole s'applique. Rien d'inventé : sans session connue, on le dit.
function sysWhy(md) {
  if (!md) return '<p class="sys-muted">Le raisonnement s’affichera après la prochaine mission annoncée.</p>';
  const ag = [...new Set(missions().filter(m => md.sid && m.sid === md.sid).map(m => m.agent))], n = ag.length;
  const rule = n >= 3 ? 'centralise' : 'hierarchique', same = md.mode === rule;
  const li = (on, txt) => `<li class="${on ? 'ok' : ''}">${ic(on ? 'check' : 'dot')}<span>${txt}</span></li>`;
  return `<ol class="sys-why">${li(rule === 'hierarchique', '1 ou 2 membres, chaîne simple, périmètres séparés → <b>Hiérarchique</b>')}${li(rule === 'centralise', '3 membres ou plus, ou même livrable / mêmes fichiers → <b>Centralisé</b>')}</ol>
    <p>${md.sid ? `Session du choix : <b>${n} membre${n > 1 ? 's' : ''}</b> lancé${n > 1 ? 's' : ''}${n ? ' (' + ag.map(a => esc(memberName(a))).join(', ') + ')' : ' (Claude seul)'}.` : 'Session du choix inconnue.'}</p>
    <p class="sys-verdict ${same ? 'ok' : 'warn'}">${same ? 'Choix conforme à la règle du nombre de membres.' : 'Choix différent de la règle du nombre : la raison écrite (même livrable, fichiers partagés…) l’emporte.'}</p>
    ${sysView !== md.mode ? `<p class="sys-muted">Tu regardes le mode ${SYS_NAMES[sysView]} : c’est un aperçu du chemin prévu, pas la dernière mission.</p>` : ''}`;
}

function renderSysteme() {
  if (state.page !== 'systeme') return;
  const run = sysRunning(), active = new Set(run.map(m => m.agent));
  if (!sysView) sysView = sysMode?.mode || 'hierarchique';
  const sig = [sysView, sysSel, sysMode?.at, [...active].sort().join(), missions().length].join('|');
  if (sig === sysSig) return; // rien n'a changé : on ne redessine pas (les lumières continuent sans à-coup)
  sysSig = sig;
  document.querySelectorAll('[data-sys-view]').forEach(b => b.classList.toggle('active', b.dataset.sysView === sysView));
  const { svg, vb } = sysView === 'centralise' ? sysNetwork(active) : sysHierarchy(active);
  const base = vb.split(' ').map(Number);
  if (!sysBase || base.join() !== sysBase.join()) { sysBase = base; sysZ = { k: 1, cx: base[0] + base[2] / 2, cy: base[1] + base[3] / 2 }; }
  $('#sysMap').innerHTML = `<svg viewBox="${vb}" class="sys-svg ${sysView}" role="group" aria-label="Schéma ${SYS_NAMES[sysView]} de l’entreprise"><defs><filter id="sysGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>${svg}</svg>`;
  const md = sysMode, when = md && new Date(md.at).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  $('#sysModeNow').innerHTML = md
    ? `<span class="sys-badge ${md.mode}">${SYS_NAMES[md.mode] || esc(md.mode)}</span><p>${md.raison ? esc(md.raison) : 'Sans raison écrite.'}</p><small>Choisi par ${md.par === 'patron' ? 'Manager Martinni' : 'Claude (Martinni absent)'} · ${esc(when)}</small>${md.mode !== sysView ? '<small class="sys-warn">Tu regardes l’autre mode : ce schéma n’est pas celui en cours.</small>' : ''}`
    : '<span class="sys-badge none">Aucun mode annoncé</span><p>Martinni (ou Claude) écrira « Mode de fonctionnement : … » à la prochaine mission ; il s’affichera ici tout seul.</p>';
  $('#sysWhy').innerHTML = sysWhy(md);
  $('#sysRun').innerHTML = run.length
    ? run.map(m => { const sec = secteurOf(m.agent), resp = sec.responsable && membre(sec.responsable); return `<li><i class="sys-dot on"></i><b>${esc(memberName(m.agent))}</b> <span>${ic(sec.icone)} ${esc(sec.nom)}</span><small>Responsable de la mission : ${esc(m.agent === 'patron' ? 'Manager Martinni' : resp && resp.id !== m.agent ? resp.nom + ' → Martinni' : 'Manager Martinni')} · depuis ${fmtMin(Date.now() - m.start)}</small></li>`; }).join('')
    : '<li class="sys-muted">Personne en mission en ce moment (d’après le journal).</li>';
  $('#sysHow').innerHTML = sysView === 'centralise'
    ? '<li>Les <b style="color:#dfe3e8">lumières argent</b> remontent les câbles : chaque membre envoie ses résultats au centre.</li><li>Les <b style="color:#e3a067">lumières orange</b> repartent : le centre ne renvoie à chacun que ce qui sert sa mission.</li><li>Le FIL CENTRAL note ce qui est fait ou en cours : une seule vérification par livrable, pas de recherche en double.</li><li>Martinni garde la décision. Le secteur Bêta reste isolé.</li>'
    : '<li>Les <b style="color:#e3a067">lumières orange</b> descendent : les décisions vont du patron aux responsables, puis aux membres.</li><li>Les <b style="color:#dfe3e8">lumières argent</b> remontent : les comptes rendus vont aux responsables, puis à Martinni, puis à Claude.</li><li>Chacun reste dans son secteur ; le responsable de secteur résume pour le patron.</li><li>Le secteur Bêta ne dépend que de l’utilisateur (trait pointillé).</li>';
  $('#sysDetail').innerHTML = sysDetail(active, run);
  sysApplyZoom();
}

// ── Zoom et déplacement : molette (vers le pointeur), boutons + / − / ⟲, glisser pour se déplacer ──
function sysApplyZoom() {
  const svg = $('#sysMap svg'); if (!svg || !sysBase) return;
  const [x, y, w, h] = sysBase, W = w / sysZ.k, H = h / sysZ.k;
  sysZ.cx = Math.min(Math.max(sysZ.cx, x + W / 2), x + w - W / 2); sysZ.cy = Math.min(Math.max(sysZ.cy, y + H / 2), y + h - H / 2);
  svg.setAttribute('viewBox', `${(sysZ.cx - W / 2).toFixed(1)} ${(sysZ.cy - H / 2).toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}`);
  const pct = $('#sysZoomPct'); if (pct) pct.textContent = Math.round(sysZ.k * 100) + ' %';
  $('#sysMap').classList.toggle('zoomed', sysZ.k > 1);
}
// fx, fy : position du point fixe dans la carte (0 à 1) ; centre par défaut.
function sysZoomBy(f, fx = 0.5, fy = 0.5) {
  if (!sysBase) return;
  const k = Math.min(5, Math.max(1, sysZ.k * f)), [, , w, h] = sysBase, W = w / sysZ.k, H = h / sysZ.k;
  const px = sysZ.cx - W / 2 + fx * W, py = sysZ.cy - H / 2 + fy * H, W2 = w / k, H2 = h / k;
  sysZ = { k, cx: px - fx * W2 + W2 / 2, cy: py - fy * H2 + H2 / 2 };
  sysApplyZoom();
}
const sysMapEl = document.getElementById('sysMap');
if (sysMapEl) {
  // À 100 %, la molette vers le bas fait défiler la page au lieu d'être bloquée.
  sysMapEl.addEventListener('wheel', e => { if (e.deltaY > 0 && sysZ.k <= 1) return; e.preventDefault(); const r = sysMapEl.querySelector('svg').getBoundingClientRect(); sysZoomBy(e.deltaY < 0 ? 1.2 : 1 / 1.2, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, { passive: false });
  sysMapEl.addEventListener('pointerdown', e => { if (sysZ.k <= 1 || e.button !== 0) return; sysDrag = { x: e.clientX, y: e.clientY, cx: sysZ.cx, cy: sysZ.cy }; sysMoved = false; });
  addEventListener('pointermove', e => {
    if (!sysDrag) return;
    const r = sysMapEl.querySelector('svg').getBoundingClientRect(), s = sysBase[2] / sysZ.k / r.width, dx = e.clientX - sysDrag.x, dy = e.clientY - sysDrag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) { sysMoved = true; sysMapEl.classList.add('dragging'); }
    sysZ.cx = sysDrag.cx - dx * s; sysZ.cy = sysDrag.cy - dy * s; sysApplyZoom();
  });
  addEventListener('pointerup', () => { sysDrag = null; sysMapEl.classList.remove('dragging'); });
}
document.addEventListener('keydown', e => { if (state.page !== 'systeme' || e.target.closest('input,textarea')) return; if (e.key === '+' || e.key === '=') sysZoomBy(1.25); if (e.key === '-') sysZoomBy(0.8); if (e.key === '0') { sysZ.k = 1; sysApplyZoom(); } });

document.addEventListener('click', e => {
  const z = e.target.closest('[data-sys-zoom]'); if (z) { const a = z.dataset.sysZoom; if (a === 'reset') { sysZ.k = 1; sysApplyZoom(); } else sysZoomBy(a === 'in' ? 1.25 : 0.8); return; }
  if (sysMoved && e.target.closest('#sysMap')) { sysMoved = false; return; } // fin d'un glisser : pas un clic
  const v = e.target.closest('[data-sys-view]'); if (v) { sysView = v.dataset.sysView; renderSysteme(); return; }
  const n = e.target.closest('[data-sys-id]'); if (n) { sysSel = sysSel === n.dataset.sysId ? null : n.dataset.sysId; renderSysteme(); }
});
document.addEventListener('keydown', e => { const n = e.target.closest?.('[data-sys-id]'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); n.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
EXT.push(renderSysteme);
