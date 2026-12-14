// Estimations de temps du tableau de bord, calculées sur ta machine (zéro token).
// UMD : window.ESTIM dans la page, module.exports pour les tests node (outils/outils.test.js).
(function (root) {
  const H = 3600e3;
  const LONGUE = 3 * H; // une mission de plus de 3 h est presque toujours une session restée ouverte : hors calcul

  // Quantile par interpolation linéaire sur une liste triée.
  const q = (s, p) => { if (!s.length) return null; const i = (s.length - 1) * p, a = Math.floor(i); return s[a] + (s[Math.min(a + 1, s.length - 1)] - s[a]) * (i - a); };
  function quartiles(xs) {
    const s = xs.filter(x => Number.isFinite(x)).sort((a, b) => a - b);
    return { n: s.length, p25: q(s, 0.25), med: q(s, 0.5), p75: q(s, 0.75), p90: q(s, 0.9) };
  }

  // Durée d'une mission : quartiles des 15 dernières missions terminées du même membre avant celle-ci.
  // Moins de 3 exemples → on prend l'équipe entière (30 dernières), signalé par source = 'equipe'.
  function mission(list, m) {
    const t = m.start || m.stop || 0;
    const finies = list.filter(x => x !== m && x.start && x.stop && x.stop <= t && x.stop - x.start <= LONGUE).sort((a, b) => a.stop - b.stop);
    const duree = xs => xs.map(x => x.stop - x.start);
    let src = 'membre', d = duree(finies.filter(x => x.agent === m.agent).slice(-15));
    if (d.length < 3) { src = 'equipe'; d = duree(finies.slice(-30)); }
    if (d.length < 3) return null;
    return { ...quartiles(d), source: src };
  }

  // Où en est une mission en cours par rapport à son estimation.
  function avancement(est, ecoule) {
    if (!est) return null;
    if (ecoule < est.med) return { etat: 'normal', reste: est.med - ecoule, pct: Math.min(99, ecoule / est.med * 100) };
    if (ecoule <= est.p75) return { etat: 'bientot', reste: 0, pct: 99 };
    return { etat: 'long', reste: 0, pct: 100, depasse: ecoule - est.p75 };
  }

  // Rythme d'une limite : pente (moindres carrés) des mesures récentes depuis la dernière remise à zéro,
  // puis heure à laquelle 100 % serait atteint à ce rythme, comparée à la réinitialisation.
  function limite(hist, kind, now, resetsAt) {
    const fen = kind === 'five_hour' ? H : 24 * H; // 5 h : la dernière heure ; semaine : les dernières 24 h
    let pts = (hist || []).map(p => ({ t: Date.parse(p.at), v: p[kind] })).filter(p => Number.isFinite(p.t) && typeof p.v === 'number');
    for (let i = pts.length - 1; i > 0; i--) if (pts[i].v < pts[i - 1].v - 3) { pts = pts.slice(i); break; } // remise à zéro
    pts = pts.filter(p => p.t >= now - fen);
    if (pts.length < 3 || pts[pts.length - 1].t - pts[0].t < 10 * 60e3) return null; // pas assez de recul
    const mt = pts.reduce((s, p) => s + p.t, 0) / pts.length, mv = pts.reduce((s, p) => s + p.v, 0) / pts.length;
    const den = pts.reduce((s, p) => s + (p.t - mt) ** 2, 0);
    const pente = den ? pts.reduce((s, p) => s + (p.t - mt) * (p.v - mv), 0) / den : 0; // % par ms
    const der = pts[pts.length - 1], res = { parHeure: pente * H, mesures: pts.length, depuis: pts[0].t };
    if (pente <= 0 || der.v >= 100) return { ...res, eta: der.v >= 100 ? der.t : null, avantReset: der.v >= 100 };
    const eta = der.t + (100 - der.v) / pente;
    const reset = resetsAt ? Date.parse(resetsAt) : NaN;
    return { ...res, eta, avantReset: !Number.isFinite(reset) || eta < reset };
  }

  const api = { quartiles, mission, avancement, limite, LONGUE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ESTIM = api;
})(typeof window !== 'undefined' ? window : globalThis);
