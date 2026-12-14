// Campus : bureau isométrique (QGOffice) relié aux vraies missions du journal. Un membre n'apparaît à son
// poste que pendant une mission en cours (événement start sans stop, moins de STALE) ; il repart à la fin.
// « Mes Skills » : sélection, recherche, filtre, réaffectation de secteur, copie des commandes.
// Zéro token : on relit seulement le journal déjà chargé par loadData(), au même rythme (pas de second minuteur de données).
const CPS_SEL = 'skillbase_campus_selection_v1';
let cpsSel = new Set();
try { cpsSel = new Set(JSON.parse(localStorage.getItem(CPS_SEL) || '[]')); } catch { cpsSel = new Set(); }
let cpsMounted = false, cpsSig = null, cpsRoomNames = {}, cpsSector = null, cpsQuery = '', cpsFilter = '';
const cpsMembers = () => CAT.membres.filter(m => m.type !== 'commande');
const cpsRunning = () => { const now = Date.now(); return missions().filter(m => counted(m) && m.start && !m.stop && now - m.start < STALE).sort((a, b) => a.start - b.start); };

// Apparence d'un personnage : celle de la maquette pour les 11 membres d'origine, sinon dérivée de son nom (stable).
function cpsLook(id) {
  const p = (window.QGOffice?.presets?.() || []).find(x => x.slug === id);
  if (p) return { skin: p.skin, hair: p.hair, acc: p.acc, hs: p.hs };
  let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const pick = a => a[(h = (h * 1103515245 + 12345) >>> 0) % a.length];
  return { skin: pick(['#e2b48a', '#c98e62', '#e9cfb2', '#8a5a3a', '#d9a070', '#a8704a']), hair: pick(['#2a1d14', '#14121c', '#b8b8c8', '#c0622a', '#7a4a22', '#2b1b3a']), acc: pick(['none', 'glasses', 'cap', 'headset', 'beret', 'bun']), hs: pick([0, 1, 2, 3]) };
}

function cpsSync() {
  if (!cpsMounted) return;
  const run = cpsRunning(), now = Date.now();
  // Panneaux flottants : nombre réel de membres en mission par bureau (un bureau peut accueillir deux secteurs).
  const rooms = new Map();
  for (const s of CAT.secteurs) {
    if (!s.salle) continue;
    const n = run.filter(m => secteurOf(m.agent).id === s.id).length;
    if (s.id === 'a-classer' && !n) continue; // n'apparaît que s'il héberge quelqu'un
    const r = rooms.get(s.salle) || { noms: [], n: 0, ic: s.icone }; r.noms.push(s.nom); r.n += n; rooms.set(s.salle, r);
  }
  for (const [salle, r] of rooms) {
    const name = `${r.noms.join(' + ')} · ${r.n ? r.n + ' en mission' : 'aucun en mission'}`;
    if (cpsRoomNames[salle] !== name) { cpsRoomNames[salle] = name; QGOffice.setRoomState(salle, { name, ic: r.ic }); }
  }
  // Personnages : un par mission en cours ; reconstruits seulement si la liste (ou la minute affichée) change.
  const sig = run.map(m => m.id + secteurOf(m.agent).id + Math.floor((now - m.start) / 60000)).join('|');
  if (sig === cpsSig) return;
  const before = new Set((cpsSig || '').split('|').map(x => x.slice(0, 40))), first = cpsSig === null;
  cpsSig = sig;
  const count = {};
  const specs = run.map(m => { count[m.agent] = (count[m.agent] || 0) + 1; return { slug: m.id, name: `${memberName(m.agent)}${count[m.agent] > 1 ? ' #' + count[m.agent] : ''} · ${fmtDur(now - m.start)}`, room: secteurOf(m.agent).salle, ...cpsLook(m.agent) }; });
  QGOffice.setAgents(specs);
  for (const m of run) QGOffice.setStatus(m.id, 'work');
  if (!first) {
    const arrived = run.filter(m => ![...before].some(b => b.startsWith(m.id)));
    for (const m of arrived) QGOffice.say(m.id, 'au travail', 4000);
    if (arrived.length) sfx('debut');
    if (before.size && [...before].some(b => b && !run.some(m => b.startsWith(m.id)))) sfx('fin');
  }
}

function cpsSectorsHTML() {
  const run = cpsRunning();
  return CAT.secteurs.filter(s => s.id !== 'a-classer' || run.some(m => secteurOf(m.agent).id === 'a-classer')).map(s => {
    const n = run.filter(m => secteurOf(m.agent).id === s.id).length;
    return `<button type="button" class="cps-sec ${cpsSector === s.id ? 'on' : ''}" data-cps-sec="${s.id}">${ic(s.icone)} ${esc(s.nom)}<em class="${n ? 'on' : ''}">${n ? n + ' en mission' : 'vide'}</em></button>`;
  }).join('');
}
function cpsDetailHTML() {
  const s = cpsSector && secteur(cpsSector);
  if (!s) return '<div class="cps-detail">Clique sur un bureau ou un secteur pour voir ses membres, ses commandes et ses missions.</div>';
  const now = Date.now(), ms = cpsMembers().filter(m => secteurOf(m.id).id === s.id), all = missions().filter(m => counted(m) && secteurOf(m.agent).id === s.id);
  const run = all.filter(m => m.start && !m.stop && now - m.start < STALE), done = all.filter(m => m.stop).slice(0, 4), lost = all.filter(m => m.start && !m.stop && now - m.start >= STALE).slice(0, 2);
  const resp = s.responsable && membre(s.responsable);
  return `<div class="cps-detail"><h4>${ic(s.icone)} ${esc(s.nom)}</h4>${resp ? `<div class="ext-pill resp">Responsable : ${esc(resp.nom)}</div>` : ''}${s.beta ? '<div class="ext-pill beta">activation manuelle</div>' : ''}
   <div style="color:#9a9a9a;margin-top:6px">${esc(s.description || '')}</div>
   <ul>${ms.map(m => `<li><b>${esc(m.commande)}</b> · ${esc(m.nom)}</li>`).join('') || '<li>Aucun membre</li>'}</ul>
   <div style="margin-top:8px"><b>En mission</b></div><ul>${run.map(m => `<li>${esc(memberName(m.agent))} · en mission depuis ${fmtDur(now - m.start)}</li>`).join('') || '<li>Personne</li>'}</ul>
   ${done.length ? `<div style="margin-top:8px"><b>Dernières missions</b></div><ul>${done.map(m => `<li>${esc(memberName(m.agent))} · terminé · ${m.start ? fmtDur(m.stop - m.start) : ''}${missionTok(m).tok ? ' · ' + fmtTok(missionTok(m).tok) + ' tok' : ''}${m.msg ? ' · ' + esc(m.msg.slice(0, 70)) : ''}</li>`).join('')}</ul>` : ''}
   ${lost.length ? `<ul>${lost.map(m => `<li>${esc(memberName(m.agent))} · <span class="act-state off">interrompu</span></li>`).join('')}</ul>` : ''}</div>`;
}
function cpsListHTML() {
  const run = cpsRunning(), q = norm(cpsQuery);
  const list = cpsMembers().filter(m => (!cpsFilter || secteurOf(m.id).id === cpsFilter) && (!q || norm([m.nom, m.commande, m.description, secteurOf(m.id).nom].join(' ')).includes(q)));
  return list.map(m => {
    const s = secteurOf(m.id), busy = run.some(x => x.agent === m.id);
    return `<label class="cps-row ${s.beta ? 'beta' : ''}"><input type="checkbox" data-cps-pick="${m.id}" ${cpsSel.has(m.id) ? 'checked' : ''}><span><span class="cmd">${esc(m.commande)}</span> · ${esc(m.nom)} ${s.beta ? '<span class="ext-pill beta">Bêta</span>' : ''}<small>${esc(m.description)}</small><span class="cps-state ${busy ? 'on' : ''}">${busy ? '<i class="sys-dot on"></i> en mission' : '<i class="sys-dot"></i> inactif'}</span></span>
      <select data-cps-move="${m.id}" aria-label="Secteur de ${esc(m.nom)}">${CAT.secteurs.filter(x => x.id !== 'tableau').map(x => `<option value="${x.id}" ${x.id === s.id ? 'selected' : ''}>${esc(x.nom)}</option>`).join('')}</select></label>`;
  }).join('') || '<div class="empty" style="margin:0">Aucun skill ne correspond.</div>';
}
function cpsRefreshSide() {
  const el = $('#cpsSide'); if (!el) return;
  el.querySelector('.cps-sectors').innerHTML = cpsSectorsHTML();
  el.querySelector('.cps-detail-wrap').innerHTML = cpsDetailHTML();
  const box = $('#cpsList');
  if (box && !box.contains(document.activeElement)) box.innerHTML = cpsListHTML(); // ne ferme pas une liste en cours d'utilisation
  $('#cpsCount').textContent = `${cpsSel.size} sélectionné${cpsSel.size > 1 ? 's' : ''}`;
}
function renderCampus() {
  if (state.page !== 'campus' || !window.QGOffice) return;
  if (!cpsMounted) {
    $('#cpsFilter').innerHTML = '<option value="">Tous les secteurs</option>' + CAT.secteurs.filter(s => s.id !== 'tableau').map(s => `<option value="${s.id}">${esc(s.nom)}</option>`).join('');
    QGOffice.mount('#cpsMap', { floors: 1, tabs: false, panel: false, ambient: false, names: 'all', agents: [] });
    $('#cpsMap').addEventListener('office:room-click', e => { const s = CAT.secteurs.find(x => x.salle === e.detail.room); cpsSector = s ? s.id : null; cpsRefreshSide(); });
    $('#cpsMap').addEventListener('office:agent-click', e => { const m = missions().find(x => x.id === e.detail.agent); if (m) { cpsSector = secteurOf(m.agent).id; cpsRefreshSide(); } });
    cpsMounted = true;
  }
  cpsSync(); cpsRefreshSide();
}
const cpsSave = () => { try { localStorage.setItem(CPS_SEL, JSON.stringify([...cpsSel])); } catch { toast('Sélection non sauvegardée par le navigateur'); } };
document.addEventListener('click', e => {
  const s = e.target.closest('[data-cps-sec]'); if (s) { cpsSector = s.dataset.cpsSec; const sal = secteur(cpsSector).salle; if (sal) QGOffice.focusRoom(sal); cpsRefreshSide(); return; }
  const a = e.target.closest('[data-cps-act]'); if (!a) return;
  const act = a.dataset.cpsAct;
  if (act === 'tout') cpsMembers().filter(m => !secteurOf(m.id).beta).forEach(m => cpsSel.add(m.id));
  if (act === 'aucun') cpsSel.clear();
  if (act === 'copier') {
    const cmds = cpsMembers().filter(m => cpsSel.has(m.id)).map(m => m.commande);
    if (!cmds.length) { toast('Coche d’abord au moins un skill'); return; }
    copyText(cmds.join('\n')); setTimeout(() => toast('Commandes copiées. Tu peux les coller dans Claude Code.'), 60); return;
  }
  cpsSave(); const box = $('#cpsList'); if (box) box.innerHTML = cpsListHTML(); cpsRefreshSide();
});
document.addEventListener('change', e => {
  const p = e.target.closest('[data-cps-pick]');
  if (p) {
    const id = p.dataset.cpsPick, m = membre(id);
    if (p.checked && secteurOf(id).beta && !confirm(`${m.commande} (${m.nom}) est un skill Bêta.\n${m.risques || ''}\nLe sélectionner quand même ?`)) { p.checked = false; return; }
    p.checked ? cpsSel.add(id) : cpsSel.delete(id); cpsSave(); $('#cpsCount').textContent = `${cpsSel.size} sélectionné${cpsSel.size > 1 ? 's' : ''}`; return;
  }
  const mv = e.target.closest('[data-cps-move]');
  if (mv) {
    const id = mv.dataset.cpsMove, orig = membre(id)?.secteur;
    if (mv.value === orig) delete sectOvr[id]; else sectOvr[id] = mv.value;
    try { localStorage.setItem(SECT_KEY, JSON.stringify(sectOvr)); } catch { /* garde l'affectation pour cette visite */ }
    toast(`${membre(id)?.nom || id} → ${secteur(mv.value).nom} (réglage local)`); mv.blur(); cpsSig = null; render(); return;
  }
  if (e.target.id === 'cpsFilter') { cpsFilter = e.target.value; $('#cpsList').innerHTML = cpsListHTML(); }
});
document.addEventListener('input', e => { if (e.target.id === 'cpsSearch') { cpsQuery = e.target.value.trim(); $('#cpsList').innerHTML = cpsListHTML(); } });
EXT.push(renderCampus);
