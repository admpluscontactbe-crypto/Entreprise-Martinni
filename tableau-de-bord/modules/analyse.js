// Analyse des requêtes — zéro token, aucune IA, aucun réseau.
// Applique les leçons du terrain (protocole-entreprise/references/lecons-du-terrain.md) aux données
// réelles : contexte trop plein, bug signalé plusieurs fois, comptes rendus pas clairs, travail refusé,
// livraisons en boucle, longues attentes. Même code dans le tableau de bord (window.ANALYSE) et dans
// outils/bilan.js (require).
(function (root) {
  // Phrases de l'utilisateur qui signalent un problème de méthode (français, fautes de frappe comprises).
  const SIGNAUX = {
    statut: /\b(t'?as|tu as|c'est|il est) fini\b|\bje teste quoi\b|\bj'?install(e|é)? quoi\b|\bc'est o[uù]\b|\bemplacement\b|\bchemin d'?acc[eè]s\b|\bdonne.{0,15}che(min|mein)\b|\bje (vois|trouve) pas\b/i,
    refus: /\bc'est nul\b|\bd[ée]s(in)?stall?e tou|\bsupprime tou|\befface tou|\brecommence tout\b|\bpas ce que (j'ai|je)\b|\bc'est pas (bon|[çc]a)\b/i,
    bug: /\bb[ue]+g|\bmarche (toujours |encore )?pas\b|\bfonctionne (toujours |encore )?pas\b|\bplante\b|\bcrash|\blag\b|\btrop lent|\bind[ée]finiment\b|\br[ée]pond (plus|pas)\b|\bd[ée]tecte? (pas|mal)\b/i,
    livraison: /\binstall\w*\b.{0,60}\bcontinu/i,
    arret: /\barr[eê]te\b|\bon (re)?pr?end plus tard\b|\bon s'arr[eê]te\b|\bmets? (sur )?pause\b/i,
  };
  const technique = ask => /^\s*<(task-notification|agent-message|pasted_content|local-command)/.test(ask || '');
  const tok = r => (r.in || 0) + (r.out || 0) + (r.cr || 0) + (r.cw || 0);

  // requests : lignes R({...}) de donnees/requetes.js. opts : { depuis: Date|ms|ISO, titres: Map|objet sid→titre }.
  function analyser(requests, opts = {}) {
    const depuis = opts.depuis ? new Date(opts.depuis).getTime() : 0;
    const titreDe = sid => (opts.titres instanceof Map ? opts.titres.get(sid) : opts.titres && opts.titres[sid]) || '';
    const par = new Map();
    for (const r of requests || []) {
      const t = Date.parse(r.at);
      if (!(t >= depuis)) continue;
      const sid = r.sid || '?';
      let d = par.get(sid);
      if (!d) par.set(sid, d = { sid, titre: titreDe(sid), proj: r.proj || '', ctxAgent: '', n: 0, usd: 0, tok: 0, ms: 0, ctxMax: 0, fond: 0, agents: 0, longues: 0, debut: t, fin: t, signaux: { statut: [], refus: [], bug: [], livraison: [], arret: [] } });
      d.n++; d.usd += r.usd || 0; d.tok += tok(r); d.ms += r.ms || 0;
      if ((r.ctx || 0) > d.ctxMax) { d.ctxMax = r.ctx; d.ctxAgent = r.ag || ''; }
      d.debut = Math.min(d.debut, t); d.fin = Math.max(d.fin, t);
      if ((r.ms || 0) > 20 * 60000) d.longues++;
      if (r.ag) { d.agents++; continue; }
      if (technique(r.ask)) { d.fond++; continue; }
      if (!d.titre) d.titre = (r.ask || '').slice(0, 60);
      for (const [k, re] of Object.entries(SIGNAUX)) if (re.test(r.ask || '')) d.signaux[k].push({ at: r.at, ask: (r.ask || '').slice(0, 120) });
    }
    const discussions = [...par.values()].sort((a, b) => b.usd - a.usd || b.tok - a.tok);
    const alertes = [];
    const add = (niveau, d, titre, detail, regle) => alertes.push({ niveau, sid: d.sid, discussion: d.titre || d.sid.slice(0, 8), titre, detail, regle });
    for (const d of discussions) {
      const s = d.signaux;
      const qui = d.ctxAgent ? ` de l’agent ${d.ctxAgent}` : '';
      if (d.ctxMax >= 100) add('rouge', d, `Contexte${qui} dépassé (${Math.round(d.ctxMax)} %)`, 'La discussion a été compactée et a perdu du fil : découper en missions plus petites, nouvelle session par lot.', 1);
      else if (d.ctxMax >= 80) add('orange', d, `Contexte${qui} à ${Math.round(d.ctxMax)} %`, 'Au-dessus de 80 % : écrire l’état, puis repartir d’une session neuve.', 1);
      if (s.refus.length) add('rouge', d, `Travail refusé (${s.refus.length}×)`, `« ${s.refus[0].ask.slice(0, 60)} » : montrer le premier vrai résultat avant de produire la suite, et annoncer les limites de l’outil.`, 12);
      if (s.bug.length >= 2) add('orange', d, `Bug signalé ${s.bug.length} fois`, 'Écrire un test qui reproduit le bug avant toute nouvelle version ; ne pas livrer « corrigé » sans mesure.', 13);
      if (s.statut.length >= 2) add('orange', d, `« Tu as fini ? / j’installe quoi ? » ${s.statut.length} fois`, 'Comptes rendus pas assez clairs : finir par « À installer : <fichier> sur <appareil> » et quoi tester.', 15);
      if (s.livraison.length >= 4) add('orange', d, `${s.livraison.length} livraisons à la suite`, 'Boucle « installé → continue » : grouper les correctifs et tester une fois par lot.', 4);
      if (d.longues >= 3) add('info', d, `${d.longues} réponses de plus de 20 min`, 'Lancer les tâches longues en arrière-plan et rendre la main ; vérifier qu’aucune ne tourne pour rien (/cowboy).', 5);
    }
    const total = discussions.reduce((t, d) => t + d.usd, 0);
    const top = discussions[0];
    if (top && discussions.length > 1 && total > 0 && top.usd / total > 0.5) add('info', top, `${Math.round(top.usd / total * 100)} % du coût de la période`, 'Une seule discussion porte l’essentiel du coût : vérifier qu’elle avance par lots et non en boucle.', 2);
    const ordre = { rouge: 0, orange: 1, info: 2 };
    alertes.sort((a, b) => ordre[a.niveau] - ordre[b.niveau]);
    return { depuis, discussions, alertes, total: { usd: total, n: discussions.reduce((t, d) => t + d.n, 0), tok: discussions.reduce((t, d) => t + d.tok, 0) } };
  }

  // Cette semaine contre la précédente : coût, requêtes, alertes. Rien si la semaine précédente est vide.
  function tendance(requests, opts = {}) {
    const now = opts.now || Date.now(), sem = 7 * 864e5;
    const tranche = (a, b) => analyser((requests || []).filter(r => { const t = Date.parse(r.at); return t >= a && t < b; }), { titres: opts.titres });
    const cur = tranche(now - sem, now + 1), prev = tranche(now - 2 * sem, now - sem);
    const ecart = (x, y) => (y > 0 ? Math.round((x - y) / y * 100) : null);
    return { cur: { usd: cur.total.usd, n: cur.total.n, alertes: cur.alertes.length }, prev: { usd: prev.total.usd, n: prev.total.n, alertes: prev.alertes.length },
      usdPct: ecart(cur.total.usd, prev.total.usd), nPct: ecart(cur.total.n, prev.total.n), alertesDiff: cur.alertes.length - prev.alertes.length };
  }

  // Rapport Markdown (outils/bilan.js et bouton « Exporter le bilan » du tableau de bord).
  const usd = n => n.toFixed(2).replace('.', ',') + ' $';
  const mtok = n => (n / 1e6).toFixed(1).replace('.', ',') + ' M';
  const duree = ms => { const m = Math.round(ms / 60000); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
  const jour = t => new Date(t).toISOString().slice(0, 10);
  const signe = v => (v > 0 ? '+' : '') + v;
  // Pareto : part du coût portée par les 3 discussions les plus chères (null si trop peu de discussions).
  function pareto(res, n = 3) {
    if (res.discussions.length <= n || !res.total.usd) return null;
    const top = [...res.discussions].sort((a, b) => b.usd - a.usd).slice(0, n);
    return { n, pct: Math.round(top.reduce((s, d) => s + d.usd, 0) / res.total.usd * 100), sur: res.discussions.length, titres: top.map(d => d.titre || d.sid.slice(0, 8)) };
  }

  function rapport(res, libelle, tend) {
    const L = [`# Bilan de l'équipe — ${libelle}`, '',
      `${res.total.n} requêtes · ${usd(res.total.usd)} · ${mtok(res.total.tok)} tokens · ${res.discussions.length} discussions`, ''];
    if (tend && tend.prev.n) L.push(`Tendance (7 derniers jours / 7 précédents) : coût ${usd(tend.cur.usd)} (${tend.usdPct === null ? '—' : signe(tend.usdPct) + ' %'}), requêtes ${tend.cur.n} (${tend.nPct === null ? '—' : signe(tend.nPct) + ' %'}), alertes ${tend.cur.alertes} (${signe(tend.alertesDiff)}).`, '');
    const p = pareto(res);
    if (p) L.push(`Pareto : les ${p.n} discussions les plus chères (sur ${p.sur}) font ${p.pct} % du coût : ${p.titres.join(', ')}. Commencer par elles.`, '');
    L.push('## Alertes (leçons du terrain)', '');
    if (!res.alertes.length) L.push('Aucune : rien à signaler sur la période.');
    for (const a of res.alertes) L.push(`- ${a.niveau === 'rouge' ? '🔴' : a.niveau === 'orange' ? '🟠' : 'ℹ️'} **${a.titre}** — ${a.discussion} : ${a.detail} _(règle ${a.regle})_`);
    L.push('', '## Discussions', '', '| Discussion | Projet | Requêtes | Coût | Tokens | Temps | Contexte max | Retours de fond | Du → au |', '|---|---|---|---|---|---|---|---|---|');
    for (const d of res.discussions) L.push(`| ${(d.titre || d.sid.slice(0, 8)).replace(/\|/g, '/')} | ${d.proj} | ${d.n} | ${usd(d.usd)} | ${mtok(d.tok)} | ${duree(d.ms)} | ${Math.round(d.ctxMax)} % | ${d.fond} | ${jour(d.debut)} → ${jour(d.fin)} |`);
    const vus = res.discussions.filter(d => Object.values(d.signaux).some(x => x.length));
    if (vus.length) {
      L.push('', '## Ce que l’utilisateur a dû redire', '');
      const nom = { statut: 'statut / chemin', refus: 'refus', bug: 'bug', livraison: 'livraison', arret: 'arrêt' };
      for (const d of vus) {
        L.push(`**${d.titre || d.sid.slice(0, 8)}**`);
        for (const [k, l] of Object.entries(d.signaux)) for (const s of l.slice(0, 4)) L.push(`- ${nom[k]} (${s.at.slice(5, 16).replace('T', ' ')}) : « ${s.ask.replace(/\s+/g, ' ')} »`);
        L.push('');
      }
    }
    return L.join('\n') + '\n';
  }

  const api = { analyser, tendance, rapport, pareto, SIGNAUX };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ANALYSE = api;
})(typeof window !== 'undefined' ? window : globalThis);
