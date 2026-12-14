import type { EquipeRow } from '../types'

export const TEAM: Record<string, string> = {
  patron: 'Manager Martinni', comptable: 'Illir-RMMMG', codeur: 'ParlonsCyber', designeur: 'PablooPicassoo',
  'coop-codeur': 'SMIC-boy', 'coop-designeur': 'Sous-fifre', technicien: 'Lucie DELESCAILLE',
  secucyber: 'Batman', oldguard: 'VeilleGarde', chercheurweb: 'Web smicard', stagiaire: 'slave',
}
export const nameOf = (agent: string) => TEAM[agent] ?? agent
// shortcut: un lancement sans fin depuis 6 h est tenu pour interrompu (session fermée en plein travail)
export const STALE = 6 * 3600e3

// Le dossier tableau-de-bord est à côté de panneau-app ; explorer.exe veut un chemin Windows sans « .. » ni « / ».
// Le dossier tableau-de-bord est à côté de panneau-app. « / » marche partout pour lire et écrire.
export const boardDir = (root: string) => root.replace(/[\\/]+$/, '').replace(/[\\/]panneau-app$/, '').replaceAll('\\', '/') + '/tableau-de-bord'
export const htmlPath = (root: string) => boardDir(root) + '/index.html'
// Commande qui ouvre la page dans le navigateur par défaut, selon le système.
export function openCommand(platform: string | undefined, page: string): string[] {
  if (platform === 'windows') return ['explorer.exe', page.replaceAll('/', '\\')] // explorer veut des « \ »
  if (platform === 'macos') return ['open', page]
  return ['xdg-open', page]
}
// shortcut: fenêtre de contexte d'un agent supposée de 200 k tokens (1 M si le modèle porte « [1m] ») ; l'app ne la donne que pour la session.
// (ou 1 M si le contexte a déjà dépassé 200 k : modèles 1 M sans « [1m] » dans leur nom)
export const windowOf = (model: string, ctx = 0) => (/\[1m\]/i.test(model) || ctx > 200_000 ? 1_000_000 : 200_000)

export type Mission = { id: string; agent: string; start?: number; stop?: number; tokens?: EquipeRow['tokens']; msg?: string }

// Les lignes `J({...});` écrites par tableau-de-bord/hook/journal-hook.js ; une ligne abîmée est ignorée.
export function parse(text: string): EquipeRow[] {
  const rows: EquipeRow[] = []
  for (const line of text.split('\n')) {
    const m = /^J\((.*)\);\s*$/.exec(line)
    if (!m?.[1]) continue
    try { rows.push(JSON.parse(m[1]) as EquipeRow) } catch { /* ligne abîmée */ }
  }
  return rows
}

// Un agent repris par SendMessage garde le même id : chaque reprise est une nouvelle mission, et ses
// tokens (cumulés dans son transcript) sont ramenés à la différence avec la fin précédente.
export function missions(rows: EquipeRow[]): Mission[] {
  const by = new Map<string, Mission>(), cur = new Map<string, string>(), prev = new Map<string, NonNullable<EquipeRow['tokens']>>()
  let k = 0
  for (const r of rows) {
    let key = cur.get(r.id)
    let m = key ? by.get(key) : undefined
    if (!m || (r.t === 'start' && m.stop)) {
      key = m ? `${r.id}#${++k}` : r.id
      m = { id: key, agent: r.agent }
      by.set(key, m)
      cur.set(r.id, key)
    }
    if (r.t === 'start') { m.start = Date.parse(r.at); continue }
    let tokens = r.tokens
    const p = prev.get(r.id)
    if (tokens && p && tokens.in >= p.in && tokens.out >= p.out) tokens = { in: tokens.in - p.in, out: tokens.out - p.out, cache: Math.max(0, tokens.cache - p.cache) }
    if (r.tokens) prev.set(r.id, r.tokens)
    Object.assign(m, { stop: Date.parse(r.at), tokens, msg: r.msg })
  }
  return [...by.values()].sort((a, b) => (b.start ?? b.stop ?? 0) - (a.start ?? a.stop ?? 0))
}

export const running = (list: Mission[], now: number) => list.filter(m => m.start && !m.stop && now - m.start < STALE)

export function totals(list: Mission[]) {
  const t: Record<string, { n: number; tok: number }> = {}
  for (const m of list) {
    const x = (t[m.agent] ??= { n: 0, tok: 0 })
    x.n++
    if (m.tokens) x.tok += m.tokens.in + m.tokens.out
  }
  return Object.entries(t).sort((a, b) => b[1].tok - a[1].tok)
}

export const fmtTok = (n: number) => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace('.', ',') + ' k' : String(n)
export const fmtDur = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000))
  return s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min` : `${Math.floor(s / 3600)} h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}`
}
export const fmtMin = (ms: number) => {
  const m = Math.max(1, Math.round(ms / 60000))
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`
}

// Temps estimé : médiane des 15 dernières missions du même membre (sinon de l'équipe), missions de plus de 3 h
// écartées ; même calcul que tableau-de-bord/modules/estimation.js (zéro token).
export function estimate(list: Mission[], m: Mission): number | null {
  const t = m.start ?? m.stop ?? 0
  const finies = list.filter(x => x !== m && x.start && x.stop && x.stop <= t && x.stop - x.start <= 3 * 3600e3)
    .sort((a, b) => (a.stop ?? 0) - (b.stop ?? 0))
  const dur = (xs: Mission[]) => xs.map(x => (x.stop ?? 0) - (x.start ?? 0)).sort((a, b) => a - b)
  let d = dur(finies.filter(x => x.agent === m.agent).slice(-15))
  if (d.length < 3) d = dur(finies.slice(-30))
  if (d.length < 3) return null
  const i = (d.length - 1) / 2, a = Math.floor(i)
  return d[a] + (d[Math.min(a + 1, d.length - 1)] - d[a]) * (i - a)
}

// Une requête faite à Claude (un tour de la conversation principale), telle que l'app la mesure.
// sid : la discussion (session) ; ag : le type d'agent quand c'est un agent qui a travaillé, pas toi ;
// ctx : contexte rempli en % à la fin de la requête ; ctxTok : le même en tokens.
export type Requete = {
  at: string; ms: number; ask: string; model: string; in: number; out: number; cr: number; cw: number
  usd?: number; ctx?: number; ctxTok?: number; ab?: true; proj?: string; sid?: string; ag?: string
}
// Ajoute une ligne R({...}) au fichier et n'en garde que les `max` dernières.
// shortcut: deux sessions qui finissent dans la même milliseconde peuvent perdre une ligne ; passer à un hook en ajout si ça gêne.
export function appendRow(text: string, row: Requete, max = 3000): string { // 3000 ≈ 2 à 3 semaines : la tendance compare 14 jours
  // Une ligne coupée (deux écritures en même temps) casserait tout le <script> du tableau : on ne garde que les lignes complètes.
  const lines = text.split('\n').map(l => l.trimEnd()).filter(l => l.startsWith('R(') && l.endsWith(');'))
  lines.push(`R(${JSON.stringify(row)});`)
  return `// Écrit par le panneau de l'app après chaque requête (zéro token). ${max} dernières requêtes.\n${lines.slice(-max).join('\n')}\n`
}
// Détail du contexte par discussion (sessions.js) : la dernière mesure de chacune, les `max` plus récentes.
export type SessionCtx = { sid: string; at: string; [k: string]: unknown }
export function parseSessions(text: string): SessionCtx[] {
  try { return JSON.parse(/SESSIONS\((.*)\);/.exec(text)?.[1] ?? '[]') as SessionCtx[] } catch { return [] } // fichier abîmé : on repart
}
export function withSession(prevText: string, value: SessionCtx, max = 40): SessionCtx[] {
  const list = parseSessions(prevText)
  return [...list.filter(x => x.sid !== value.sid), value].slice(-max)
}

export const excerpt = (s: string, n = 90) => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t }

// Historique de la limite pour la courbe : un point par mesure, les 2000 derniers.
export type LimPoint = { at: string; [kind: string]: number | string }
export function withHistory(prevText: string, at: string, limits: { kind: string; percentUsed: number }[], max = 2000): LimPoint[] {
  let hist: LimPoint[] = []
  try { hist = (JSON.parse(/LIMITES\((.*)\);/.exec(prevText)?.[1] ?? '{}').hist as LimPoint[] | undefined) ?? [] } catch { /* fichier abîmé : on repart */ }
  const point: LimPoint = { at }
  for (const l of limits) point[l.kind] = l.percentUsed
  return [...hist, point].slice(-max)
}

export const limName = (kind: string) => kind === 'five_hour' ? 'Limite de 5 heures' : kind === 'seven_day' ? 'Hebdomadaire' : kind
export function limReset(resetsAt: string | undefined, now: number) {
  if (!resetsAt) return ''
  const d = new Date(resetsAt)
  if (d.getTime() < now) return 'remise à zéro passée'
  const t = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  return d.toDateString() === new Date(now).toDateString() ? `réinit. à ${t}` : `réinit. ${d.toLocaleDateString('fr-FR', { weekday: 'short' })} ${t}`
}
