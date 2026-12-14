// Panneau « Conseils » du tableau de bord : les leçons du terrain appliquées à tes requêtes — zéro token.
// Le calcul est dans modules/analyse.js (le même que outils/bilan.js) ; ici, seulement l'affichage.
const CS_KEY = 'skillbase_conseils_periode_v1';
let csJours = Number(localStorage.getItem(CS_KEY) ?? 7);
if (![1, 7, 30, 0].includes(csJours)) csJours = 7;

function csAnalyse(jours = csJours) {
  if (!window.ANALYSE) return null;
  return ANALYSE.analyser(requests.filter(counted), { depuis: jours ? Date.now() - jours * 864e5 : 0, titres: csTitres() });
}

const csTitres = () => new Map([...discMeta].filter(([, m]) => m && m.title).map(([s, m]) => [s, m.title]));
const csPct = v => v === null ? '' : ` <span class="${v > 0 ? 'up' : v < 0 ? 'down' : ''}">(${v > 0 ? '+' : ''}${v} %)</span>`;

// « Cette semaine : 12 $ (−30 %) · 40 requêtes (+5 %) · 3 alertes (+1) » — hausse de coût = up, baisse = down.
function renderTendance() {
  const box = $('#dashTendance');
  if (!box || !window.ANALYSE) return;
  const t = ANALYSE.tendance(requests.filter(counted), { titres: csTitres() });
  if (!t.cur.n && !t.prev.n) { box.innerHTML = ''; return; }
  const d = t.alertesDiff;
  box.innerHTML = `Cette semaine : <b>${fmtUsd(t.cur.usd)}</b>${csPct(t.usdPct)} · <b>${t.cur.n}</b> requêtes${csPct(t.nPct)} · <b>${t.cur.alertes}</b> alerte${t.cur.alertes > 1 ? 's' : ''}${t.prev.n ? ` <span class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">(${d > 0 ? '+' : ''}${d})</span>` : ''}${t.prev.n ? ' <small>par rapport aux 7 jours précédents</small>' : ' <small>(pas de semaine précédente à comparer)</small>'}`;
}

// Bilan Markdown de la période affichée : même contenu que node outils/bilan.js, sans réseau (fichier généré dans le navigateur).
function exportBilan() {
  if (!window.ANALYSE) return;
  const depuis = csJours ? Date.now() - csJours * 864e5 : 0, all = requests.filter(counted);
  const res = ANALYSE.analyser(all, { depuis, titres: csTitres() });
  const texte = ANALYSE.rapport(res, csJours ? `${csJours === 1 ? '24 dernières heures' : csJours + ' derniers jours'}` : 'tout l’historique', ANALYSE.tendance(all, { titres: csTitres() }));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([texte], { type: 'text/markdown;charset=utf-8' }));
  a.download = `bilan-entreprise-${new Date().toISOString().slice(0, 10)}.md`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Bilan téléchargé');
}

function renderConseils() {
  renderTendance();
  const box = $('#dashConseils');
  if (!box) return;
  document.querySelectorAll('[data-cs-j]').forEach(b => { const on = Number(b.dataset.csJ) === csJours; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
  const res = csAnalyse();
  if (!res) { box.innerHTML = '<p class="cs-ok">Module d’analyse absent : relancer node installer.js.</p>'; return; }
  if (!res.total.n) { box.innerHTML = '<p class="cs-ok cs-vide">Aucune requête sur la période.</p>'; return; }
  const items = res.alertes.slice(0, 6).map(a => `<div class="cs-item cs-${a.niveau}"><div><b>${esc(a.titre)}</b><span class="cs-disc">${esc(a.discussion)}</span></div><p>${esc(a.detail)} <span class="cs-regle">règle ${a.regle}</span></p></div>`).join('');
  box.innerHTML = (items || '<p class="cs-ok">Rien à signaler : les leçons du terrain sont respectées sur la période.</p>')
    // Pareto plutôt que les totaux, déjà dans la ligne de tendance.
    + `<p class="cs-more">${(p => p ? `Pareto : ${p.n} discussions sur ${p.sur} font ${p.pct} % du coût` : `${res.total.n} requêtes · ${fmtUsd(res.total.usd)}`)(window.ANALYSE.pareto(res))}${res.alertes.length > 6 ? ` · ${res.alertes.length - 6} autre(s) alerte(s)` : ''} · rapport complet : <code>node outils/bilan.js</code></p>`;
}

// Utilisé par Martinni (« des conseils ? ») : les trois alertes les plus graves des 7 derniers jours.
window.CONSEILS = () => {
  const res = csAnalyse(7);
  if (!res) return null;
  return res.alertes.length ? 'Sur 7 jours, d’après les leçons du terrain :\n' + res.alertes.slice(0, 3).map(a => `• ${a.titre} (${a.discussion}) — ${a.detail}`).join('\n') : 'Sur 7 jours, rien à signaler : tes missions respectent les leçons du terrain.';
};

EXT.push(renderConseils);
document.addEventListener('click', e => {
  if (e.target.closest('#csExport')) { exportBilan(); return; }
  const b = e.target.closest('[data-cs-j]');
  if (!b) return;
  csJours = Number(b.dataset.csJ);
  try { localStorage.setItem(CS_KEY, String(csJours)); } catch { toast('Choix non sauvegardé par le navigateur'); }
  renderConseils();
});
