// Organisation : catalogue (secteurs, responsables, Bêta, dates), Équipe par secteur, tokens par secteur,
// onglet « Tokens par discussion », repères du jour et onglet Guide. Tout est calculé ici, à partir des
// fichiers déjà chargés (catalogue/bibliotheque.js, donnees/*.js) : zéro token, aucun réseau.
const CAT = window.CATALOGUE || { secteurs: [], membres: [], dossiers: [], auteur: 'Alexandre Tazerre', version: '?' };
const SECT_KEY = 'skillbase_secteurs_v1'; // affectations locales faites dans le Campus : { membre: secteur }
let sectOvr = {};
try { sectOvr = JSON.parse(localStorage.getItem(SECT_KEY) || '{}'); } catch { sectOvr = {}; }
const membre = id => CAT.membres.find(m => m.id === id);
const secteur = id => CAT.secteurs.find(s => s.id === id) || { id: 'a-classer', nom: 'À classer', icone: 'box', salle: 'box' };
const secteurOf = id => secteur(sectOvr[id] || membre(id)?.secteur || 'a-classer');
const isBeta = id => !!secteurOf(id).beta;
const norm = s => String(s || '').toLocaleLowerCase('fr').normalize('NFD').replace(/[̀-ͯ]/g, ''); // recherche insensible aux accents
const fmtDay = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

// Le catalogue complète la liste des commandes : nouveaux skills, secteur et dates dans le détail.
for (const m of CAT.membres) {
  let c = commands.find(x => x.command === m.commande);
  if (!c) { c = { id: 'sk-' + m.id, type: 'company', command: m.commande, who: m.nom, description: m.description, detail: m.description }; commands.push(c); }
  c.member = m.id;
  const s = secteur(m.secteur);
  c.detail = `${c.detail || c.description} — Secteur : ${s.icone} ${s.nom}${s.responsable === m.id ? ' (responsable)' : ''} · créé le ${fmtDay(m.cree)} · mis à jour le ${fmtDay(m.maj)} · coût habituel : ${m.cout}${m.tokens ? ` · chargement ≈ ${m.tokens >= 1000 ? (m.tokens / 1000).toFixed(1).replace('.', ',') + ' k' : m.tokens} tokens` : ''}${m.beta ? ' · secteur Bêta : activation manuelle seulement' + (m.risques ? ' — ' + m.risques : '') : ''}`;
}

// Équipe entreprise, classée par secteur ; le secteur spécial « Tableau de bord » regroupe /dashboard et /equipe.
function equipeHTML(list) {
  const by = new Map(CAT.secteurs.map(s => [s.id, []]));
  for (const c of list) { const s = secteurOf(c.member || c.command.slice(1)).id; (by.get(s) || by.set(s, []).get(s)).push(c); }
  return [...by].filter(([, cs]) => cs.length).map(([sid, cs]) => {
    const s = secteur(sid), resp = s.responsable && membre(s.responsable);
    return `<div class="ext-sector ${s.beta ? 'beta' : ''}"><h3>${ic(s.icone)} ${esc(s.nom)}</h3>${resp ? `<span class="ext-pill resp">Responsable : ${esc(resp.nom)}</span>` : ''}${s.beta ? '<span class="ext-pill beta">activation manuelle</span>' : ''}<span class="count">${cs.length} membre${cs.length > 1 ? 's' : ''}</span><p>${esc(s.description || '')}</p></div>` +
      (s.beta ? '<div class="ext-beta-note">Ces skills ne sont jamais lancés par le patron, un agent ou une sélection automatique. Tape toi-même leur commande, en connaissant leur coût.</div>' : '') +
      cs.map(c => row(c).replace('<article class="command"', `<article class="command${s.beta ? ' is-beta' : ''}"`)).join('');
  }).join('');
}

// Tokens d'une mission : ceux du transcript pour un agent ; pour un skill (travail dans la discussion),
// la somme des requêtes de cette discussion entre son début et sa fin.
function missionTok(m) {
  if (m.tokens) return { tok: m.tokens.in + m.tokens.out, cache: m.tokens.cache || 0 };
  if (m.kind === 'skill' && m.start && m.stop && m.sid) {
    const rs = requests.filter(r => !r.ag && r.sid === m.sid && Date.parse(r.at) >= m.start - 1000 && Date.parse(r.at) <= m.stop + 5000);
    return { tok: rs.reduce((s, r) => s + reqTok(r), 0), cache: rs.reduce((s, r) => s + r.cr, 0) };
  }
  return { tok: 0, cache: 0 };
}
const sectOrder = id => { const i = CAT.secteurs.findIndex(s => s.id === secteurOf(id).id); return i < 0 ? 99 : i; };

// ── Toutes les discussions ensemble : une ligne par discussion, une colonne par agent ──────────────
// Source : les requêtes mesurées par l'app (r.ag = agent ; sans r.ag = la discussion elle-même, skills compris).
const MX_KEY = 'skillbase_matrice_mesure_v1', MX_COLS = 8;
let mxMesure = 'tok';
try { mxMesure = localStorage.getItem(MX_KEY) || 'tok'; } catch { mxMesure = 'tok'; }
const MX = { tok: ['Tokens', v => v.tok ? fmtTok(v.tok) : '·'], n: ['Requêtes', v => v.n || '·'], ms: ['Temps', v => v.ms ? fmtDur(v.ms) : '·'] };
function matrice(rs) {
  const zero = () => ({ tok: 0, n: 0, ms: 0 }), add = (a, v) => { a.tok += v.tok; a.n += v.n; a.ms += v.ms; };
  const discs = new Map(), ags = new Map();
  for (const r of rs) {
    const k = discKey(r.sid || '?'), a = r.ag || '', v = { tok: reqTok(r), n: 1, ms: r.ms || 0 };
    const d = discs.get(k) || { k, sid: r.sid, last: 0, cells: new Map(), tot: zero(), usd: 0, ctx: 0 };
    if (!d.cells.has(a)) d.cells.set(a, zero());
    add(d.cells.get(a), v); add(d.tot, v); d.usd += r.usd || 0;
    const at = Date.parse(r.at); if (at >= d.last) { d.last = at; d.sid = r.sid; }
    if (!r.ag && (r.ctx || 0) > d.ctx) d.ctx = r.ctx;
    discs.set(k, d);
    if (!ags.has(a)) ags.set(a, zero()); add(ags.get(a), v);
  }
  // Colonnes : la discussion d'abord, puis les agents les plus coûteux ; le reste dans « Autres ».
  const tri = [...ags].filter(([a]) => a).sort((x, y) => y[1].tok - x[1].tok), cols = ['', ...tri.slice(0, MX_COLS).map(([a]) => a)], autres = tri.slice(MX_COLS).map(([a]) => a);
  return { discs: [...discs.values()].sort((a, b) => b.last - a.last), ags, cols, autres };
}
function matriceHTML() {
  const rs = requests.filter(counted); if (!rs.length) return '';
  const { discs, ags, cols, autres } = matrice(rs), [nom, fmt] = MX[mxMesure] || MX.tok;
  const cell = (d, a) => a === '*' ? autres.reduce((s, x) => { const c = d.cells.get(x); if (c) { s.tok += c.tok; s.n += c.n; s.ms += c.ms; } return s; }, { tok: 0, n: 0, ms: 0 }) : d.cells.get(a) || { tok: 0, n: 0, ms: 0 };
  const all = autres.length ? [...cols, '*'] : cols, max = Math.max(1, ...discs.flatMap(d => all.map(a => cell(d, a)[mxMesure])));
  const head = a => a === '' ? 'Discussion (Claude)' : a === '*' ? `Autres (${autres.length})` : memberName(a);
  const td = v => `<td class="n mx-cell" style="--h:${(v[mxMesure] / max).toFixed(3)}" title="${esc(fmtTok(v.tok))} tokens · ${v.n} requête${v.n > 1 ? 's' : ''} · ${esc(fmtDur(v.ms))}">${fmt(v)}</td>`;
  const totAg = a => a === '*' ? autres.reduce((s, x) => { const g = ags.get(x); s.tok += g.tok; s.n += g.n; s.ms += g.ms; return s; }, { tok: 0, n: 0, ms: 0 }) : ags.get(a) || { tok: 0, n: 0, ms: 0 };
  const T = discs.reduce((s, d) => { s.tok += d.tot.tok; s.n += d.tot.n; s.ms += d.tot.ms; s.usd += d.usd; return s; }, { tok: 0, n: 0, ms: 0, usd: 0 });
  const titre = d => discMeta.get(d.sid)?.title || requests.find(r => r.sid === d.sid && !r.ag)?.ask || 'Discussion ' + String(d.sid).slice(0, 8);
  return `<article class="disc-card mx-card"><div class="mx-head"><div><h3>${focusKey ? 'Cette discussion, par agent' : 'Toutes les discussions ensemble'}</h3><div class="sub">${discs.length} discussion${discs.length > 1 ? 's' : ''} · ${fmtTok(T.tok)} tokens · ${T.n} requêtes · ${fmtDur(T.ms)} de travail · ${fmtUsd(T.usd)} mesurés sur la discussion principale</div></div>
    <div class="dash-tabs" role="tablist" aria-label="Mesure affichée">${Object.entries(MX).map(([k, [l]]) => `<button type="button" data-mx="${k}" role="tab" aria-selected="${k === mxMesure}" class="${k === mxMesure ? 'active' : ''}">${l}</button>`).join('')}</div></div>
    <div class="mx-scroll" tabindex="0" role="region" aria-label="Tableau des discussions par agent (défilement horizontal)"><table class="disc-table mx-table"><thead><tr><th>Discussion</th>${all.map(a => `<th class="n">${esc(head(a))}</th>`).join('')}<th class="n">Total</th><th class="n" title="Coût équivalent API mesuré par l’app sur la discussion principale (les agents n’ont pas de coût fourni)">Coût</th><th class="n" title="Contexte le plus rempli de la discussion">Contexte</th></tr></thead><tbody>
    ${discs.slice(0, 40).map(d => `<tr class="${d.k === focusKey ? 'mx-on' : ''}"><th scope="row"><button type="button" class="mx-disc" data-focus="${esc(d.k === focusKey ? '' : d.k)}" title="${d.k === focusKey ? 'Revenir à l’ensemble' : 'Voir seulement cette discussion dans tous les onglets'}">${esc(titre(d))}</button><small>${esc(new Date(d.last).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))}</small></th>${all.map(a => td(cell(d, a))).join('')}<td class="n mx-tot">${fmt(d.tot)}</td><td class="n">${d.usd ? fmtUsd(d.usd) : '—'}</td><td class="n" style="color:${ctxColor(d.ctx)}">${d.ctx ? Math.round(d.ctx) + ' %' : '—'}</td></tr>`).join('')}
    </tbody><tfoot><tr class="tot"><th scope="row">Total</th>${all.map(a => `<td class="n">${fmt(totAg(a))}</td>`).join('')}<td class="n mx-tot">${fmt(T)}</td><td class="n">${fmtUsd(T.usd)}</td><td></td></tr></tfoot></table></div>
    <p class="mx-note">${MX[mxMesure][0]} par discussion et par agent · « Discussion (Claude) » = tes messages et les skills lancés dedans · clique un nom de discussion pour ne voir qu’elle dans tous les onglets${autres.length ? ` · Autres : ${esc(autres.map(memberName).join(', '))}` : ''}.</p></article>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-mx]'); if (!b) return; mxMesure = b.dataset.mx; try { localStorage.setItem(MX_KEY, mxMesure); } catch { /* choix gardé pour la session */ } renderDiscussions(); });

// ── Onglet « Tokens par discussion » ────────────────────────────────────────────────────────
function renderDiscussions() {
  const el = $('#discBody'); if (!el) return;
  const list = missions().filter(m => m.sid && counted(m)), by = new Map();
  // Même regroupement que le menu « Discussions » : les sessions d'une même discussion de l'app (même nom) ne font qu'une.
  for (const m of list) {
    const t = discMeta.get(m.sid)?.title, k = t ? 't:' + t : 's:' + m.sid, d = by.get(k) || { sid: m.sid, ms: [], last: 0 };
    d.ms.push(m); const at = m.start || m.stop || 0; if (at >= d.last) { d.last = at; d.sid = m.sid; } by.set(k, d);
  }
  const discs = [...by.values()].sort((a, b) => b.last - a.last);
  $('#discFoot').textContent = `${discs.length} discussion${discs.length > 1 ? 's' : ''} avec des missions · agents : tokens de leur transcript · skills : requêtes de la discussion pendant leur tour · aucun token consommé.`;
  const mx = matriceHTML(), sep = mx ? '<h3 class="mx-sep">Détail des missions par discussion</h3>' : '';
  if (!discs.length) { el.innerHTML = mx + '<div class="empty" style="margin:0">Aucune mission rattachée à une discussion pour l’instant. Lance /patron, un membre ou un skill : son coût apparaîtra ici.</div>'; return; }
  const colors = ['#c3c8cf', '#55d99a', '#e2a066', '#b86a3d', '#ff7d9c', '#8e9aab', '#e6d35a'];
  el.innerHTML = mx + sep + discs.slice(0, 25).map(d => {
    const per = new Map();
    for (const m of d.ms) { const t = per.get(m.agent) || { n: 0, tok: 0, cache: 0, ms: 0, run: 0 }; const k = missionTok(m); t.n++; t.tok += k.tok; t.cache += k.cache; if (m.start && m.stop) t.ms += m.stop - m.start; else if (m.start && Date.now() - m.start < STALE) t.run++; per.set(m.agent, t); }
    const rows = [...per].sort((a, b) => b[1].tok - a[1].tok), max = Math.max(1, ...rows.map(r => r[1].tok)), tot = rows.reduce((s, r) => s + r[1].tok, 0);
    const title = discMeta.get(d.sid)?.title || requests.find(r => r.sid === d.sid && !r.ag)?.ask || 'Discussion ' + d.sid.slice(0, 8);
    return `<article class="disc-card"><h3>${esc(title)}</h3><div class="sub">${esc(new Date(d.last).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))} · ${d.ms.length} mission${d.ms.length > 1 ? 's' : ''} · ${fmtTok(tot)} tokens</div>
      <table class="disc-table"><tr><th>Membre</th><th>Secteur</th><th class="n">Missions</th><th class="n">Durée</th><th class="n">Tokens</th><th></th></tr>${rows.map(([a, t], i) => `<tr><td>${esc(memberName(a))}${t.run ? ' <span class="act-state">en cours</span>' : ''}</td><td>${ic(secteurOf(a).icone)} ${esc(secteurOf(a).nom)}</td><td class="n">${t.n}</td><td class="n">${t.ms ? fmtDur(t.ms) : '—'}</td><td class="n" title="${esc(fmtTok(t.cache))} relus depuis le cache">${fmtTok(t.tok)}</td><td><div class="disc-bar" style="--c:${colors[i % colors.length]}"><i style="width:${t.tok / max * 100}%"></i></div></td></tr>`).join('')}<tr class="tot"><td>Total</td><td></td><td class="n">${d.ms.length}</td><td></td><td class="n">${fmtTok(tot)}</td><td></td></tr></table></article>`;
  }).join('');
}

// ── Repères du jour (tableau de bord) ─────────────────────────────────────────────────────────
function renderFacts() {
  const el = $('#dashFacts'); if (!el) return;
  const now = Date.now(), d0 = new Date().setHours(0, 0, 0, 0), week = now - 7 * 864e5, all = missions().filter(counted);
  const today = all.filter(m => (m.start || m.stop) >= d0), wk = all.filter(m => (m.start || m.stop) >= week);
  const per = {}; for (const m of wk) { const p = per[m.agent] || (per[m.agent] = { n: 0, tok: 0 }); p.n++; p.tok += missionTok(m).tok; }
  const top = (k) => Object.entries(per).sort((a, b) => b[1][k] - a[1][k])[0];
  const busiest = top('n'), costliest = top('tok'), done = wk.filter(m => m.start && m.stop && m.stop - m.start <= ESTIM.LONGUE), qt = ESTIM.quartiles(done.map(m => m.stop - m.start));
  const discToday = new Set(requests.filter(r => counted(r) && Date.parse(r.at) >= d0).map(r => r.sid)).size;
  const skills = CAT.membres.filter(m => m.type === 'skill'), lastMaj = CAT.membres.map(m => m.maj).sort().pop();
  const facts = [
    ['Missions aujourd’hui', today.length, `${today.filter(m => m.start && !m.stop && now - m.start < STALE).length} en cours`],
    ['Tokens de l’équipe aujourd’hui', fmtTok(today.reduce((s, m) => s + missionTok(m).tok, 0)), 'agents + skills suivis'],
    ['Membre le plus actif (7 j)', busiest ? memberName(busiest[0]) : '—', busiest ? busiest[1].n + ' missions' : 'aucune mission'],
    ['Membre le plus coûteux (7 j)', costliest && costliest[1].tok ? memberName(costliest[0]) : '—', costliest && costliest[1].tok ? fmtTok(costliest[1].tok) + ' tokens' : '—'],
    ['Durée médiane d’une mission', qt.n ? fmtDur(qt.med) : '—', qt.n ? `la moitié entre ${fmtDur(qt.p25)} et ${fmtDur(qt.p75)} · ${qt.n} en 7 j` : '0 terminée en 7 j'],
    ['Discussions actives aujourd’hui', discToday, 'avec au moins une requête'],
    ['Agents · skills · secteurs', `${CAT.membres.filter(m => m.type === 'agent').length} · ${skills.length} · ${CAT.secteurs.length}`, `${skills.filter(m => m.beta).length} skills en Bêta (manuel)`],
    ['Dernière mise à jour du pack', fmtDay(lastMaj), 'catalogue généré le ' + (CAT.genere ? new Date(CAT.genere).toLocaleDateString('fr-FR') : '—')],
    ['Missions interrompues (7 j)', wk.filter(m => m.start && !m.stop && now - m.start >= STALE).length, 'lancées sans fin notée']
  ];
  el.innerHTML = facts.map(([l, v, s]) => `<div class="ext-fact"><span>${esc(l)}</span><b>${esc(v)}</b><small>${esc(s)}</small></div>`).join('');
}

// ── Onglet Guide : le Markdown unique, téléchargeable ─────────────────────────────────────────
function renderGuide() { const el = $('#guideText'); if (!el || typeof guideMarkdown !== 'function') return; const t = guideMarkdown(CAT, new Date()); if (el.textContent !== t) el.textContent = t; } // inchangé = pas de saut de défilement
document.addEventListener('click', e => {
  if (e.target.closest('#guideDl')) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + guideMarkdown(CAT, new Date())], { type: 'text/markdown;charset=utf-8' }));
    a.download = 'GUIDE-SKILLS.md'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Guide téléchargé : GUIDE-SKILLS.md');
  }
  if (e.target.closest('#guideCopy')) copyText(guideMarkdown(CAT, new Date()));
});

EXT.push(renderDiscussions, renderFacts, renderGuide);
