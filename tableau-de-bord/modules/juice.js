// Juice et confort : transitions de page, chiffres qui défilent, étincelles à la copie, effet d'appui,
// et raccourcis clavier. Tout est local (CSS + quelques lignes) : zéro token. Coupé par Personnaliser « Animations »
// ou par le réglage système « réduire les animations ».
const juiceOn = () => prefs.juice !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches;
function applyJuice() { document.body.classList.toggle('juice', juiceOn()); }

// Transition à chaque changement de page (on enveloppe showPage sans changer son fonctionnement).
const showPageSansJuice = showPage;
showPage = p => {
  showPageSansJuice(p);
  if (!juiceOn()) return;
  const s = document.querySelector('.page:not([hidden])');
  if (s) { s.classList.remove('jc-in'); void s.offsetWidth; s.classList.add('jc-in'); }
};

// Les chiffres des cartes défilent jusqu'à leur nouvelle valeur (seulement quand elle change).
// Clé = libellé de la carte : les cartes sont redessinées toutes les 5 s, on n'anime que si la valeur change vraiment.
const jcSeen = new Map();
function countUp() {
  if (!juiceOn()) return;
  document.querySelectorAll('.dash-kpi-value,.ext-fact b').forEach(el => {
    const key = el.parentElement.querySelector('.dash-kpi-label,span')?.textContent || '', txt = el.textContent.trim(), before = jcSeen.get(key);
    jcSeen.set(key, txt);
    if (before === txt || !/^\d+$/.test(txt) || !/^\d+$/.test(before ?? '0') || txt === '0') return;
    const to = +txt, from = before === undefined ? 0 : +before, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 600); el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

// Étincelles là où on clique pour copier.
let jcLastClick = { x: innerWidth / 2, y: innerHeight / 2 };
document.addEventListener('pointerdown', e => { jcLastClick = { x: e.clientX, y: e.clientY }; }, true);
function sparkle() {
  if (!juiceOn()) return;
  const colors = ['var(--orange)', 'var(--orange2)', '#dfe3e8', '#aeb4bd', '#ffffff'];
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('i'), a = Math.PI * 2 * i / 14 + Math.random() * .4, d = 30 + Math.random() * 40;
    s.className = 'jc-spark'; s.style.cssText = `left:${jcLastClick.x}px;top:${jcLastClick.y}px;background:${colors[i % colors.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
    document.body.append(s); setTimeout(() => s.remove(), 650);
  }
}
const copyTextSansJuice = copyText;
copyText = text => { copyTextSansJuice(text); sparkle(); };

// Raccourcis : Ctrl+K ou / = recherche ; Alt+1…9 = pages ; ? = aide ; Échap = fermer la recherche.
const JC_PAGES = ['dashboard', 'activite', 'discussions', 'equipe', 'campus', 'generateur', 'guide', 'anthropic', 'favoris'];
document.addEventListener('keydown', e => {
  const typing = e.target.matches?.('input,textarea,select,[contenteditable]');
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' || e.key === '/' && !typing) { e.preventDefault(); const s = $('#search'); s.focus(); s.select(); return; }
  // Touche physique (e.code) et non le caractère : sur un clavier AZERTY, Alt+1 donne « & », pas « 1 ».
  // AltGr (= Ctrl+Alt sous Windows) est exclu : il sert à taper ~ # { [ | dans la recherche.
  const chiffre = (/^(?:Digit|Numpad)([1-9])$/.exec(e.code || '') || [])[1] || (/^[1-9]$/.test(e.key) ? e.key : null);
  if (e.altKey && !e.ctrlKey && !e.metaKey && chiffre) { const p = JC_PAGES[+chiffre - 1]; if (p && !prefs.hidden.includes(p)) { e.preventDefault(); showPage(p); sfx('clic'); } return; }
  if (e.key === '?' && !typing) { toast('Raccourcis : Ctrl+K ou / = rechercher · Alt+1…9 = pages · Échap = fermer'); return; }
  if (e.key === 'Escape' && e.target.id === 'search') { e.target.value = ''; e.target.dispatchEvent(new Event('input', { bubbles: true })); e.target.blur(); }
});
// Numéro du raccourci affiché au survol de chaque page du menu.
document.querySelectorAll('button[data-page]').forEach(b => { const i = JC_PAGES.indexOf(b.dataset.page); if (i >= 0) b.title = `${b.textContent.trim()} · Alt+${i + 1}`; });
$('#search').placeholder = 'Rechercher une commande… (Ctrl+K)';

EXT.push(applyJuice, countUp);
