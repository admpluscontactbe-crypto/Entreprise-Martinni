// Personnalisation (bouton Personnaliser) et 5 effets sonores créés par le navigateur (Web Audio) : aucun fichier, aucun réseau, zéro token.
// Tout est gardé dans ce navigateur (localStorage) : profil, fond d'écran, couleur, sons, Martinni, pages visibles, catégories de favoris.
const PRS_KEY = 'skillbase_perso_v1';
const PRS_DEF = { sfx: true, vol: 0.5, martinni: true, juice: true, accent: 'orange', wall: 'embleme', wallImg: '', pseudo: '', avatar: 'user', v: 2, hidden: [], cats: [], favCat: {} };
let prefs = { ...PRS_DEF };
try { prefs = { ...PRS_DEF, ...JSON.parse(localStorage.getItem(PRS_KEY) || '{}') }; } catch { prefs = { ...PRS_DEF }; }
// v2.2 : les avatars emoji deviennent des icônes ; l'ancien fond par défaut (« aucun ») passe à l'emblème. Le reste des réglages est gardé.
const AVATARS = { user: 'Profil', robot: 'Robot', hat: 'Majordome', code: 'Code', crown: 'Couronne', shield: 'Bouclier', palette: 'Palette', star: 'Étoile' };
if (prefs.v !== 2) { if (!AVATARS[prefs.avatar]) prefs.avatar = 'user'; if (prefs.wall === 'aucun') prefs.wall = 'embleme'; prefs.v = 2; }
// Si le navigateur refuse (place pleine), on retire l'image de fond au lieu d'échouer à chaque réglage.
function savePrefs() {
  try { localStorage.setItem(PRS_KEY, JSON.stringify(prefs)); return true; } catch {
    if (!prefs.wallImg) { toast('Réglages non sauvegardés par le navigateur'); return false; }
    prefs.wallImg = ''; if (prefs.wall === 'image') prefs.wall = 'aucun';
    try { localStorage.setItem(PRS_KEY, JSON.stringify(prefs)); } catch { /* rien d'autre à alléger */ }
    toast('Image impossible à garder dans le navigateur : choisis-en une autre'); return false;
  }
}
// Réduit une image importée (1920 px de large au plus, JPEG) : une photo de plusieurs Mo tient alors en quelques centaines de Ko.
function shrinkImage(file, done) {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const k = Math.min(1, 1920 / img.width, 1080 / img.height), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    let q = 0.82, out = c.toDataURL('image/jpeg', q);
    while (out.length > 1.5e6 && q > 0.4) out = c.toDataURL('image/jpeg', q -= 0.12); // ≤ ~1,5 Mo stocké
    done(out);
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('Ce fichier n’est pas une image lisible'); };
  img.src = url;
}

// ── Sons : 5 effets synthétisés (clic, copie, début de mission, fin de mission, Martinni) ──────────
let actx = null;
const SFX = {
  clic: [['sine', 880, 880, 0, 0.04, 0.18]],
  copie: [['triangle', 660, 660, 0, 0.07, 0.25], ['triangle', 990, 990, 0.07, 0.11, 0.25]],
  debut: [['triangle', 523, 523, 0, 0.09, 0.22], ['triangle', 659, 659, 0.08, 0.09, 0.22], ['triangle', 784, 784, 0.16, 0.16, 0.24]],
  fin: [['sine', 784, 784, 0, 0.1, 0.22], ['sine', 523, 523, 0.1, 0.22, 0.2]],
  martinni: [['square', 600, 1250, 0, 0.08, 0.08], ['square', 1250, 900, 0.09, 0.07, 0.07]]
};
function sfx(name) {
  if (!prefs.sfx || !SFX[name] || !prefs.vol) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime + 0.01;
    for (const [type, f1, f2, at, dur, gain] of SFX[name]) {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(f1, t0 + at); o.frequency.linearRampToValueAtTime(f2, t0 + at + dur);
      g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(gain * prefs.vol, t0 + at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
      o.connect(g).connect(actx.destination); o.start(t0 + at); o.stop(t0 + at + dur + 0.02);
    }
  } catch { /* son indisponible : on continue sans bruit */ }
}
// Copie réussie = son « copie » (la fonction d'origine garde son message et sa solution de secours).
const copyTextSansSon = copyText;
copyText = text => { copyTextSansSon(text); sfx('copie'); };
document.addEventListener('click', e => { if (e.target.closest('button[data-page],[data-dash-tab],[data-act-tab],[data-req-tab]')) sfx('clic'); }, true);

// ── Apparence ─────────────────────────────────────────────────────────────────────────────
const ACCENTS = { orange: ['#c8733a', '#e3a067', '#3a2416'], argent: ['#aeb4bd', '#dfe3e8', '#2a2d31'], bleu: ['#5b8def', '#8fb0f5', '#22304d'], vert: ['#4fb37a', '#86d3a6', '#1f3a2b'], violet: ['#9b7bf0', '#bba6f7', '#2f2547'], rose: ['#e0628f', '#f094b4', '#45202f'] };
const WALLS = {
  embleme: 'linear-gradient(180deg,#0a0a0bb3,#0a0a0be6),url("catalogue/fond.jpg")',
  aucun: '',
  aurore: 'linear-gradient(135deg,#1f1c2c 0%,#2c2140 45%,#3b2a2a 100%)',
  nuit: 'radial-gradient(circle at 20% 10%,#1d2b4a 0%,#0f1320 55%,#0a0b10 100%)',
  campus: 'linear-gradient(180deg,#cdbcf0 0%,#e9d9f5 40%,#f2e6cf 100%)',
  logo: 'radial-gradient(circle at 70% 20%,#16346b 0%,#0a1022 50%,#05070d 100%)'
};
function applyPrefs() {
  const [o, o2, ob] = ACCENTS[prefs.accent] || ACCENTS.orange, r = document.documentElement.style;
  r.setProperty('--orange', o); r.setProperty('--orange2', o2); r.setProperty('--orange-bg', ob);
  const bg = prefs.wall === 'image' && prefs.wallImg ? `url("${prefs.wallImg}")` : WALLS[prefs.wall] || '';
  document.body.style.backgroundImage = bg; document.body.classList.toggle('has-wall', !!bg);
  document.querySelectorAll('button[data-page]').forEach(b => { b.hidden = prefs.hidden.includes(b.dataset.page); });
  const chip = $('#profileChip');
  if (chip) { chip.hidden = !prefs.pseudo; chip.innerHTML = `<b>${ic(AVATARS[prefs.avatar] ? prefs.avatar : 'user')}</b>${esc(prefs.pseudo)}`; }
  if (typeof martinniVisible === 'function') martinniVisible(prefs.martinni);
}

// ── Catégories de favoris ─────────────────────────────────────────────────────────────────
function favHTML(favs) {
  if (!prefs.cats.length) return favs.map(row).join('');
  const groups = [...prefs.cats, 'Sans catégorie'];
  const sel = c => `<select class="fav-cat-select" data-favcat="${esc(c.id)}" aria-label="Catégorie de ${esc(c.command)}">${groups.map(g => `<option ${(prefs.favCat[c.id] || 'Sans catégorie') === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>`;
  return groups.map(g => {
    const items = favs.filter(c => (prefs.cats.includes(prefs.favCat[c.id]) ? prefs.favCat[c.id] : 'Sans catégorie') === g);
    return items.length ? `<div class="ext-group-head"><span>${esc(g)}</span><span>${items.length}</span></div>` + items.map(c => row(c).replace('<div class="actions">', `<div class="actions">${sel(c)}`)).join('') : '';
  }).join('');
}
document.addEventListener('change', e => {
  const s = e.target.closest('[data-favcat]'); if (!s) return;
  prefs.favCat[s.dataset.favcat] = s.value; savePrefs(); render();
});

// ── Fenêtre Personnaliser ────────────────────────────────────────────────────────────────────────────
const PAGE_NAMES = () => [...document.querySelectorAll('button[data-page]')].map(b => [b.dataset.page, b.textContent.trim()]);
function persoForm() {
  return `<div class="prs"><h2>${ic('gear')} Personnaliser le tableau de bord</h2>
  <section><h3>Profil</h3><div class="prs-row"><input type="text" id="prsPseudo" maxlength="30" placeholder="Ton pseudo" value="${esc(prefs.pseudo)}" style="max-width:220px">
   <select id="prsAvatar" style="width:auto">${Object.entries(AVATARS).map(([a, lab]) => `<option value="${a}" ${a === prefs.avatar ? 'selected' : ''}>${lab}</option>`).join('')}</select></div></section>
  <section><h3>Couleur</h3><div class="prs-row">${Object.entries(ACCENTS).map(([k, c]) => `<button type="button" class="prs-swatch ${k === prefs.accent ? 'on' : ''}" data-accent="${k}" style="background:${c[0]}" title="${k}" aria-label="Couleur ${k}"></button>`).join('')}</div></section>
  <section><h3>Fond d'écran</h3><div class="prs-row">${Object.entries(WALLS).map(([k, w]) => `<button type="button" class="prs-wall ${k === prefs.wall ? 'on' : ''}" data-wall="${k}" style="background:${w || '#0b0b0c'}">${k}</button>`).join('')}
   <label class="soft-btn" style="padding:6px 10px">Image…<input type="file" id="prsWallFile" accept="image/*" hidden></label>${prefs.wallImg ? `<button type="button" class="prs-wall ${prefs.wall === 'image' ? 'on' : ''}" data-wall="image" style="background-image:url('${prefs.wallImg}')">image</button>` : ''}</div></section>
  <section><h3>Sons (5 effets)</h3><div class="prs-row"><label><input type="checkbox" id="prsSfx" ${prefs.sfx ? 'checked' : ''}> Sons activés</label>
   <label>Volume <input type="range" id="prsVol" min="0" max="1" step="0.05" value="${prefs.vol}"></label></div>
   <div class="prs-row" style="margin-top:6px">${Object.keys(SFX).map(s => `<button type="button" class="soft-btn" data-test-sfx="${s}">${ic('play')} ${s}</button>`).join('')}</div></section>
  <section><h3>Martinni</h3><div class="prs-row"><label><input type="checkbox" id="prsMartinni" ${prefs.martinni ? 'checked' : ''}> Afficher Martinni</label></div></section>
  <section><h3>Animations et raccourcis</h3><div class="prs-row"><label><input type="checkbox" id="prsJuice" ${prefs.juice !== false ? 'checked' : ''}> Animations (juice)</label></div><div style="color:#9a958d;font-size:12px;margin-top:6px">Ctrl+K ou / : rechercher · Alt+1…9 : changer de page · ? : aide · Échap : fermer</div></section>
  <section><h3>Pages visibles</h3><div class="prs-row">${PAGE_NAMES().filter(([p]) => p !== 'dashboard').map(([p, n]) => `<label><input type="checkbox" data-hide-page="${p}" ${prefs.hidden.includes(p) ? '' : 'checked'}> ${esc(n)}</label>`).join('')}</div></section>
  <section><h3>Catégories de favoris</h3><div class="prs-cats">${prefs.cats.map(c => `<span>${esc(c)}<button type="button" data-del-cat="${esc(c)}" aria-label="Supprimer ${esc(c)}">${ic('x')}</button></span>`).join('') || '<span style="border:0;color:#888">Aucune catégorie</span>'}</div>
   <div class="prs-row" style="margin-top:8px"><input type="text" id="prsNewCat" maxlength="24" placeholder="Nouvelle catégorie (ex. Jeux)" style="max-width:240px"><button type="button" class="soft-btn" id="prsAddCat">Créer</button></div></section>
  </div><div class="prs-foot"><button type="button" class="soft-btn" id="prsReset">Réinitialiser</button><button type="button" class="soft-btn active" id="prsClose">Fermer</button></div>`;
}
function openPerso() {
  let d = $('#persoDlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'persoDlg'; d.setAttribute('aria-label', 'Personnaliser'); document.body.append(d); }
  d.innerHTML = persoForm(); if (!d.open) d.showModal();
}
function persoChanged() { savePrefs(); applyPrefs(); openPerso(); }
document.addEventListener('click', e => {
  if (e.target.closest('#persoBtn')) { openPerso(); return; }
  if (!e.target.closest('#persoDlg')) return;
  const a = e.target.closest('[data-accent]'); if (a) { prefs.accent = a.dataset.accent; persoChanged(); return; }
  const w = e.target.closest('[data-wall]'); if (w) { prefs.wall = w.dataset.wall; persoChanged(); return; }
  const t = e.target.closest('[data-test-sfx]'); if (t) { const was = prefs.sfx; prefs.sfx = true; sfx(t.dataset.testSfx); prefs.sfx = was; return; }
  const dc = e.target.closest('[data-del-cat]'); if (dc) { prefs.cats = prefs.cats.filter(c => c !== dc.dataset.delCat); persoChanged(); render(); return; }
  if (e.target.id === 'prsAddCat') { const v = $('#prsNewCat').value.trim(); if (v && !prefs.cats.includes(v) && v !== 'Sans catégorie') { prefs.cats.push(v); persoChanged(); render(); } return; }
  if (e.target.id === 'prsReset') { if (confirm('Remettre toutes les personnalisations par défaut ?')) { prefs = { ...PRS_DEF, hidden: [], cats: [], favCat: {} }; persoChanged(); render(); } return; }
  if (e.target.id === 'prsClose') $('#persoDlg').close();
});
document.addEventListener('change', e => {
  if (!e.target.closest('#persoDlg')) return;
  const id = e.target.id;
  if (id === 'prsPseudo') prefs.pseudo = e.target.value.trim();
  else if (id === 'prsAvatar') prefs.avatar = e.target.value;
  else if (id === 'prsSfx') prefs.sfx = e.target.checked;
  else if (id === 'prsVol') prefs.vol = +e.target.value;
  else if (id === 'prsMartinni') prefs.martinni = e.target.checked;
  else if (id === 'prsJuice') { prefs.juice = e.target.checked; if (typeof applyJuice === 'function') applyJuice(); }
  else if (e.target.dataset.hidePage) { const p = e.target.dataset.hidePage; prefs.hidden = e.target.checked ? prefs.hidden.filter(x => x !== p) : [...prefs.hidden, p]; if (!e.target.checked && state.page === p) showPage('dashboard'); }
  else if (id === 'prsWallFile') {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 40e6) { toast('Image trop lourde (40 Mo maximum)'); return; }
    shrinkImage(f, data => { prefs.wallImg = data; prefs.wall = 'image'; if (savePrefs()) toast('Fond d’écran appliqué'); applyPrefs(); openPerso(); }); return;
  } else return;
  savePrefs(); applyPrefs();
  if (id === 'prsMartinni' || e.target.dataset.hidePage) openPerso();
});
