// Martinni, assistant du tableau de bord — MODE LOCAL : aucune IA, aucun réseau, zéro token.
// Il répond avec les données réellement chargées (catalogue, journal des missions, requêtes, limite) et
// des règles écrites ici ; il le dit clairement. Il ne modifie aucune donnée : il peut seulement ouvrir une page.
// Brancher une IA plus tard : définir window.MartinniIA = async (question, contexte) => texte, servi par un
// serveur LOCAL qui garde la clé (jamais de clé dans cette page). Tant qu'elle n'existe pas, le mode local répond.
const MT_KEY = 'skillbase_martinni_v1';
let mtLog = [];
try { mtLog = JSON.parse(sessionStorage.getItem(MT_KEY) || '[]'); } catch { mtLog = []; }
const mtSeen = () => localStorage.getItem('skillbase_martinni_vu') === '1';
const MT_SUGG = ['Des conseils sur ma façon de travailler ?', 'Explique-moi ce dashboard.', 'Quel agent dois-je utiliser ?', 'Aide-moi à créer une mission.', 'Explique mes statistiques de tokens.', 'Quels sont mes skills disponibles ?', 'Aide-moi à résoudre un problème.'];
const MT_PAGES = { dashboard: 'Tableau de bord', activite: 'Activité en direct', discussions: 'Tokens par discussion', equipe: 'Équipe entreprise', campus: 'Campus', generateur: 'Générateur de missions', guide: 'Guide', anthropic: 'Anthropic', favoris: 'Favoris' };

function mtFace(expr) { document.querySelectorAll('.masc-avatar').forEach(a => { a.classList.remove('happy', 'surprised', 'sad', 'think'); if (expr && expr !== 'normal') { void a.offsetWidth; a.classList.add(expr); } }); }
function martinniVisible(v) { const d = $('#martinniDock'); if (d) d.classList.toggle('hidden', !v); if (!v) $('#mtPanel')?.setAttribute('hidden', ''); }
const mtAvatar = () => '<span class="masc-face" aria-hidden="true"><span class="masc-eyes"><span class="masc-eye"></span><span class="masc-eye"></span></span><span class="masc-mouth"></span></span><span class="masc-antenna" aria-hidden="true"></span>';

// Choisit les membres dont la description ressemble le plus à la tâche (mots en commun).
function mtSuggest(q) {
  const words = norm(q).split(/[^a-z0-9]+/).filter(w => w.length > 3 && !['pour', 'avec', 'dans', 'quel', 'quelle', 'agent', 'faire', 'mon', 'mes', 'doit', 'dois', 'utiliser', 'besoin'].includes(w));
  if (!words.length) return [];
  return CAT.membres.filter(m => m.type !== 'commande').map(m => { const t = norm([m.nom, m.commande, m.description, m.personnalite, secteur(m.secteur).nom].join(' ')); return [m, words.filter(w => t.includes(w.slice(0, Math.max(4, w.length - 2)))).length]; })
    .filter(x => x[1]).sort((a, b) => b[1] - a[1] || a[0].beta - b[0].beta).slice(0, 3).map(x => x[0]);
}
// Réponses locales : { t: texte, go: page à ouvrir, e: expression }.
function mtAnswer(q) {
  const n = norm(q), now = Date.now();
  const run = missions().filter(m => counted(m) && m.start && !m.stop && now - m.start < STALE);
  const named = CAT.membres.find(m => n.includes(norm(m.commande)) || (m.nom.length > 3 && n.includes(norm(m.nom))));
  if (/^(salut|bonjour|coucou|hello|yo)\b/.test(n)) return { t: `Salut${prefs.pseudo ? ' ' + prefs.pseudo : ''} ! Pose-moi une question sur tes agents, tes skills, tes tokens ou une page du tableau de bord.`, e: 'happy' };
  if (named && !/quel|lequel|choisir/.test(n)) {
    const s = secteur(named.secteur);
    return { t: `${named.commande} — ${named.nom}\n${named.description}\nSecteur : ${s.nom}${s.responsable === named.id ? ' (responsable)' : ''} · coût habituel : ${named.cout} · mis à jour le ${fmtDay(named.maj)}.${named.beta ? '\nSecteur Bêta : à lancer seulement toi-même. ' + (named.risques || '') : ''}${run.some(m => m.agent === named.id) ? '\nIl est en mission en ce moment.' : ''}`, go: 'equipe', e: 'happy' };
  }
  if (/qui travaille|en cours|en mission|occupe/.test(n)) return run.length ? { t: 'En mission maintenant :\n' + run.map(m => `• ${memberName(m.agent)} — depuis ${fmtDur(now - m.start)}`).join('\n'), go: 'campus', e: 'happy' } : { t: 'Personne ne travaille en ce moment : les bureaux du Campus sont vides.', go: 'campus' };
  if (/token|cout|budget|limite|statisti|conso|depense/.test(n)) {
    const d0 = new Date().setHours(0, 0, 0, 0), reqs = requests.filter(r => counted(r) && Date.parse(r.at) >= d0), tok = reqs.reduce((s, r) => s + reqTok(r), 0), cache = reqs.reduce((s, r) => s + r.cr, 0);
    const per = {}; missions().filter(m => counted(m) && (m.start || m.stop) >= d0).forEach(m => per[m.agent] = (per[m.agent] || 0) + missionTok(m).tok);
    const top = Object.entries(per).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const lim = (limits?.limits || []).map(l => `${l.kind === 'five_hour' ? 'limite 5 h' : 'hebdomadaire'} ${Math.round(l.percentUsed)} %`).join(' · ');
    return { t: `Aujourd'hui : ${reqs.length} requêtes, ${fmtTok(tok)} tokens (+ ${fmtTok(cache)} relus depuis le cache, beaucoup moins chers).${lim ? '\nTa limite : ' + lim + '.' : ''}${top.length ? '\nMembres les plus coûteux : ' + top.map(([a, t]) => `${memberName(a)} ${fmtTok(t)}`).join(', ') + '.' : ''}\nDétail par discussion dans « Tokens par discussion ». Pour estimer une mission avant de la lancer : /comptable ou /taxetokens.`, go: 'discussions' };
  }
  if (/\bconseils?\b|alerte|lecon|gaspill|ce qui (va|marche) pas|ameliorer ma (methode|facon)/.test(n) && window.CONSEILS) { const c = CONSEILS(); if (c) return { t: c + '\nDétail dans le panneau « Conseils » du tableau de bord.', go: 'dashboard', e: 'think' }; }
  if (/quel (agent|skill|membre)|qui (dois|doit|peut)|lequel|choisir|conseill/.test(n)) {
    const s = mtSuggest(q);
    if (s.length) return { t: 'Pour ça, je verrais :\n' + s.map(m => `• ${m.commande} — ${m.nom} : ${m.description}${m.beta ? ' (Bêta : à lancer toi-même)' : ''}`).join('\n') + '\nSi la tâche touche plusieurs métiers, passe plutôt par /patron.', go: 'equipe', e: 'happy' };
    return { t: 'Dis-moi la tâche en une phrase (ex. « quel agent pour un menu de jeu Godot ? »). Par défaut, /patron compose lui-même l\'équipe.', e: 'think' };
  }
  if (/mission|prompt|consigne|bloc|generat/.test(n)) return { t: 'Pour préparer une mission :\n1. Ouvre le Générateur de missions.\n2. Coche les instructions, les membres, les skills et les protocoles utiles.\n3. Remplis les chemins et l\'objectif.\n4. Clique « COPIER LE BLOC COMPLET » et colle-le dans Claude Code.\nTu peux enregistrer ta sélection pour tes prochains projets.', go: 'generateur', e: 'happy' };
  if (/skill|competence|commande/.test(n)) {
    const sk = CAT.membres.filter(m => m.type === 'skill'), by = {};
    sk.forEach(m => { const s = secteur(m.secteur).nom; (by[s] = by[s] || []).push(m.commande); });
    return { t: `Tu as ${sk.length} skills et ${CAT.membres.filter(m => m.type === 'agent').length} agents.\n` + Object.entries(by).map(([s, l]) => `• ${s} : ${l.join(', ')}`).join('\n') + '\nLes skills Bêta ne se lancent qu\'à la main.', go: 'equipe' };
  }
  if (/une (seule )?discussion|par discussion|vue|ensemble|par agent|matrice|toutes les discussions/.test(n)) return { t: 'Deux façons de regarder tes discussions :\n• Menu « Vue » en haut : « Ensemble » cumule toutes les discussions cochées ; choisis une discussion et TOUS les onglets ne montrent plus qu\'elle (ta limite reste globale).\n• Page « Tokens par discussion » : le tableau « Toutes les discussions ensemble », une ligne par discussion et une colonne par agent (tokens, requêtes ou temps). Clique le nom d\'une discussion pour ne voir qu\'elle.', go: 'discussions' };
  if (/probleme|bug|marche pas|fonctionne pas|bloque|erreur|vide|rien ne/.test(n)) return { t: 'Les pannes courantes :\n• Données figées → clique « Actualiser » ; si l\'alerte rouge parle du panneau, tape /reload-plugins dans Claude.\n• Campus vide → normal si personne n\'est en mission.\n• Missions ou skills absents → relance « node installer.js » dans le dossier entreprise, puis ouvre une nouvelle session Claude.\n• Contrôle complet sans token → « node outils/verifier.js ».', e: 'think' };
  if (/dashboard|tableau|page|onglet|explique|aide|ou trouver|comment/.test(n)) return { t: 'Le tableau de bord, page par page (aucun token consommé) :\n' + Object.entries(MT_PAGES).map(([, v]) => '– ' + v).join('\n') + '\nLe bouton Personnaliser (roue dentée, en haut à droite) règle les sons, le fond, ton profil, les pages visibles et moi.', go: 'dashboard', e: 'happy' };
  const page = Object.entries(MT_PAGES).find(([, v]) => n.includes(norm(v)));
  if (page) return { t: `Je t'ouvre « ${page[1]} ».`, go: page[0], e: 'happy' };
  return { t: 'Je n\'ai pas trouvé de réponse fiable à ça. Je fonctionne en mode local, sans IA : je connais tes agents, tes skills, tes tokens et les pages du tableau de bord. Essaie une des suggestions ci-dessous.', e: 'surprised' };
}

function mtRender() {
  const log = $('#mtLog'); if (!log) return;
  log.innerHTML = mtLog.map(m => `<div class="mt-msg ${m.me ? 'me' : 'bot'}">${esc(m.t)}${m.go ? `<br><button type="button" class="mt-go" data-mt-go="${m.go}">Ouvrir « ${esc(MT_PAGES[m.go] || m.go)} »</button>` : ''}</div>`).join('');
  log.scrollTop = log.scrollHeight;
}
async function mtAsk(q) {
  q = q.trim(); if (!q) return;
  mtLog.push({ me: true, t: q.slice(0, 500) }); mtRender(); mtFace('think');
  const thinking = document.createElement('div'); thinking.className = 'mt-thinking'; thinking.textContent = 'Martinni regarde tes données…'; $('#mtLog').append(thinking);
  let a;
  try {
    if (typeof window.MartinniIA === 'function') {
      // shortcut: contexte minimal envoyé à une éventuelle IA locale (pages + membres), jamais les messages ni les chemins.
      const ctx = { pages: Object.values(MT_PAGES), membres: CAT.membres.map(m => ({ commande: m.commande, nom: m.nom, secteur: m.secteur, beta: m.beta })) };
      const t = await Promise.race([window.MartinniIA(q, ctx), new Promise((_, r) => setTimeout(() => r(new Error('délai dépassé')), 20000))]);
      a = { t: String(t || '').slice(0, 4000) || 'Réponse vide.', e: 'happy' };
    } else a = mtAnswer(q);
  } catch (err) { a = { t: 'Oups, je rencontre un problème : ' + (err?.message || 'erreur inconnue') + '. Je repasse en mode local.', e: 'sad' }; }
  thinking.remove();
  mtLog.push({ t: a.t, go: a.go }); mtLog = mtLog.slice(-60);
  try { sessionStorage.setItem(MT_KEY, JSON.stringify(mtLog)); } catch { /* historique gardé en mémoire seulement */ }
  mtRender(); mtFace(a.e || 'normal'); sfx('martinni');
}
function mtOpen() {
  let p = $('#mtPanel');
  if (!p) {
    p = document.createElement('section'); p.id = 'mtPanel'; p.className = 'mt-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Discussion avec Martinni');
    p.innerHTML = `<div class="mt-head"><span class="masc-avatar" aria-hidden="true">${mtAvatar()}</span><div class="mt-title"><b>Martinni</b><small>${typeof window.MartinniIA === 'function' ? 'IA locale branchée' : 'Mode local · sans IA · 0 token'}</small></div><button type="button" class="mt-close" id="mtClose" aria-label="Fermer">${ic('x')}</button></div>
      <div class="mt-log" id="mtLog" aria-live="polite"></div><div class="mt-sugg">${MT_SUGG.map(s => `<button type="button" data-mt-ask="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <form class="mt-form" id="mtForm"><textarea id="mtInput" maxlength="500" placeholder="Pose ta question à Martinni…" aria-label="Message pour Martinni"></textarea><button type="submit">Envoyer</button></form>`;
    document.body.append(p);
  }
  p.hidden = false;
  if (!mtLog.length) { mtLog.push({ t: mtSeen() ? `Re${prefs.pseudo ? ' ' + prefs.pseudo : ''} ! Qu'est-ce que je regarde pour toi ?` : 'Salut ! Moi, c\'est Martinni. Je suis ton assistant du dashboard. Tu peux me demander de l\'aide sur tes projets, tes agents, tes skills ou tes tokens.' }); localStorage.setItem('skillbase_martinni_vu', '1'); }
  mtRender(); mtFace('happy'); sfx('martinni'); setTimeout(() => $('#mtInput')?.focus(), 30);
}
function mtMount() {
  const dock = $('#martinniDock'); if (!dock || dock.dataset.ready) return; dock.dataset.ready = 1;
  dock.innerHTML = `<div class="mascotte"><button type="button" class="masc-avatar" id="mascAvatar" aria-label="Ouvrir la discussion avec Martinni">${mtAvatar()}</button><button type="button" class="masc-bubble" id="mascBubble">${mtSeen() ? 'Besoin d\'un coup de main ?' : 'Salut, c\'est Martinni !'}</button></div>`;
  martinniVisible(prefs.martinni);
}
document.addEventListener('click', e => {
  if (e.target.closest('#mascAvatar,#mascBubble')) { mtOpen(); return; }
  if (e.target.closest('#mtClose')) { $('#mtPanel').hidden = true; mtFace('normal'); $('#mascAvatar')?.focus(); return; }
  const s = e.target.closest('[data-mt-ask]'); if (s) { mtAsk(s.dataset.mtAsk); return; }
  const g = e.target.closest('[data-mt-go]'); if (g) { showPage(g.dataset.mtGo); }
});
document.addEventListener('submit', e => { if (e.target.id !== 'mtForm') return; e.preventDefault(); const i = $('#mtInput'); const q = i.value; i.value = ''; mtAsk(q); });
document.addEventListener('keydown', e => {
  if (e.target.id === 'mtInput' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#mtForm').requestSubmit(); }
  if (e.key === 'Escape' && $('#mtPanel') && !$('#mtPanel').hidden) { $('#mtPanel').hidden = true; $('#mascAvatar')?.focus(); }
});
EXT.push(mtMount);
