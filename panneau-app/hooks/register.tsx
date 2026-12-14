import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit, TurnUsage } from 'claude-code'

import { appendRow, boardDir, estimate, excerpt, fmtDur, fmtMin, fmtTok, htmlPath, limName, limReset, missions, nameOf, openCommand, parse, parseSessions, running, TEAM, totals, windowOf, withHistory, withSession } from './data'
import type { Requete } from './data'

// Ce panneau n'appelle jamais le modèle (zéro token). Il recopie ce que l'app mesure déjà :
//  - lit    tableau-de-bord/donnees/activite.js  (missions de l'équipe, écrites par le hook journal-hook.js) ;
//  - écrit  tableau-de-bord/donnees/limites.js   (ta limite 5 h / hebdo et son historique) ;
//           tableau-de-bord/donnees/requetes.js  (chaque requête, de toi ou d'un agent : durée, tokens, contexte) ;
//           tableau-de-bord/donnees/sessions.js  (contexte de chaque discussion, détaillé comme /context).
const PANE = 'equipe'
const journal = atom({ plugin: 'equipe-entreprise', key: 'journal' } as const, { rows: [], now: 0 }, { shape: 'journal-1' })
const limits = atom({ plugin: 'equipe-entreprise', key: 'limits' } as const, { at: '', limits: [] }, { shape: 'limits-1' })
const context = atom({ plugin: 'equipe-entreprise', key: 'context' } as const, { percent: -1, tokens: 0, window: 0 }, { shape: 'context-1' })

const dataFile = ($: EngineInterface, name: string) => `${boardDir($.plugin.root)}/donnees/${name}`
async function readOr($: EngineInterface, file: string) { try { return await $.fs.read(file) } catch { return '' } }

let size = -1
async function refresh($: EngineInterface) {
  const file = dataFile($, 'activite.js')
  const now = await $.clock.now()
  let stat: { size: number }
  try { stat = await $.fs.stat(file) } catch { // pas de fichier (aucune mission, ou données remises à zéro) : on vide
    if (size !== -1) { size = -1; await update($, journal, () => ({ rows: [], now })) }
    return
  }
  const { rows } = await read($, journal)
  // Relire seulement si le fichier a changé ; sinon, ne redessiner que pour faire avancer les durées en cours.
  if (stat.size !== size) {
    size = stat.size
    const text = await $.fs.read(file, { offset: Math.max(0, stat.size - 2_000_000) })
    await update($, journal, () => ({ rows: parse(text), now }))
  } else if (running(missions(rows), now).length) {
    await update($, journal, j => ({ ...j, now }))
  }
}

async function saveLimits($: EngineInterface, list: SessionRateLimit[]) {
  if (!list.length) return // hors abonnement, ou pas encore de mesure : on garde la dernière connue
  const value = { at: new Date(await $.clock.now()).toISOString(), limits: list.map(({ kind, percentUsed, resetsAt }) => ({ kind, percentUsed, resetsAt })) }
  await update($, limits, () => value)
  const file = dataFile($, 'limites.js')
  const hist = withHistory(await readOr($, file), value.at, value.limits)
  await $.fs.write(file, `// Écrit par le panneau de l'app à chaque réponse de Claude (zéro token).\nLIMITES(${JSON.stringify({ ...value, hist })});\n`)
}

// Par tour : ce qui a été demandé, le type d'agent, la dernière réponse du modèle (son contexte = ce qu'il a relu).
let typed = ''
let project = ''
let lastUsd: number | undefined
const turns = new Map<string, { ask: string; ag?: string; last?: TurnUsage | null }>()

async function saveRequest($: EngineInterface, row: Requete) {
  const file = dataFile($, 'requetes.js')
  await $.fs.write(file, appendRow(await readOr($, file), row))
}

// Contexte de cette discussion, détaillé comme /context. « summary » = estimation locale : aucun appel, aucun token.
async function saveSession($: EngineInterface, sid: string, model: string) {
  const u = await $.session.usage({ breakdown: 'summary' })
  const b = u.context.breakdown
  const value = {
    sid, at: new Date(await $.clock.now()).toISOString(), proj: project, model: b?.model || model,
    window: u.context.window, tokens: u.context.tokens ?? b?.totalTokens ?? 0, percent: u.context.percent ?? b?.percentage ?? 0,
    usd: u.cost?.usd,
    categories: (b?.categories ?? []).filter(c => !c.isDeferred && c.tokens > 0).map(({ name, tokens }) => ({ name, tokens })),
    memoire: (b?.memoryFiles ?? []).map(({ path, tokens }) => ({ fichier: path.split(/[\\/]/).slice(-2).join('/'), tokens })),
  }
  await update($, context, () => ({ percent: value.percent, tokens: value.tokens, window: value.window }))
  const file = dataFile($, 'sessions.js')
  await $.fs.write(file, `// Écrit par le panneau de l'app après chaque requête (zéro token). Une entrée par discussion.\nSESSIONS(${JSON.stringify(withSession(await readOr($, file), value))});\n`)
}

// Début d'une réponse : la discussion est notée « en cours » tout de suite, sans attendre la fin du tour
// (une longue réponse laissait le tableau figé sur la requête précédente). La mesure de fin efface « busy ».
async function markBusy($: EngineInterface, sid: string) {
  const file = dataFile($, 'sessions.js'), prev = parseSessions(await readOr($, file)).find(x => x.sid === sid)
  const value = { ...(prev ?? { proj: project }), sid, at: new Date(await $.clock.now()).toISOString(), busy: true }
  await $.fs.write(file, `// Écrit par le panneau de l'app après chaque requête (zéro token). Une entrée par discussion.
SESSIONS(${JSON.stringify(withSession(await readOr($, file), value))});
`)
}

// Nom de chaque discussion dans l'app et existence : une discussion supprimée n'a plus de <id>.jsonl.
// Les historiques sont rangés dans <dossier des projets>/<projet>/<id>.jsonl ; le nom, dans <id>/custom-title.json.
async function syncDiscussions($: EngineInterface) {
  // Toutes les discussions vues : celles de sessions.js et celles des requêtes (une discussion fermée avant sa mesure).
  const reqSids = [...(await readOr($, dataFile($, 'requetes.js'))).matchAll(/"sid":"([^"]+)"/g)].map(m => m[1] ?? '')
  const known = [...new Set([...parseSessions(await readOr($, dataFile($, 'sessions.js'))).map(x => x.sid), ...reqSids])].filter(Boolean).map(sid => ({ sid }))
  if (!known.length) return
  const own = (await $.session.info()).transcriptPath
  if (!own) return
  const root = own.replace(/[\\/][^\\/]+[\\/][^\\/]+$/, '')
  const where = new Map<string, string>()
  for (const d of await $.fs.list(root)) {
    if (d.kind !== 'dir') continue
    for (const f of await $.fs.list(`${root}/${d.name}`)) if (f.name.endsWith('.jsonl')) where.set(f.name.slice(0, -6), `${root}/${d.name}`)
  }
  const out = []
  for (const s of known) {
    const at = where.get(s.sid)
    let title: string | undefined
    if (at) { try { title = (JSON.parse(await $.fs.read(`${at}/${s.sid}/custom-title.json`)) as { customTitle?: string }).customTitle } catch { /* pas encore de nom */ } }
    out.push({ sid: s.sid, live: !!at, ...(title ? { title } : {}) })
  }
  // « at » à chaque passage : la page sait ainsi que la vérification tourne encore.
  const at = new Date(await $.clock.now()).toISOString()
  await $.fs.write(dataFile($, 'discussions.js'), `// Écrit par le panneau de l'app (zéro token) : nom et existence de chaque discussion.\nDISCUSSIONS(${JSON.stringify(out)}, ${JSON.stringify(at)});\n`)
}

export const register: Register = on => {
  on('prompt.submit', async ($, e, next) => {
    typed = e.command ? `/${e.command.name} ${e.command.args}` : e.text
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId) {
      const ag = (await $.agent.list()).find(a => a.id === e.agentId)?.type ?? 'agent'
      turns.set(e.turnId, { ask: excerpt(e.text) || '(suite)', ag })
    } else {
      turns.set(e.turnId, { ask: excerpt(typed || e.text) || '(suite, sans nouveau message)' })
      typed = ''
      await markBusy($, await $.session.id()).catch(() => {})
    }
    return next(e)
  })

  // Chaque appel au modèle d'un tour : on garde le dernier, dont l'entrée est le contexte relu à ce moment-là.
  on('turn.step', async function* ($, e, next) {
    const res = yield* next(e)
    const t = turns.get(e.turnId)
    if (t && res.usage) t.last = res.usage
    return res
  })

  // Chaque requête, la tienne ou celle d'un agent : durée, tokens, coût et contexte tels que l'app les a mesurés.
  on('turn.complete', async ($, e, next) => {
    const r = await next(e)
    const t = turns.get(e.turnId)
    turns.delete(e.turnId)
    if (!t) return r
    const sid = await $.session.id()
    const model = e.usage?.model ?? t.last?.model ?? ''
    const lastCtx = t.last ? t.last.input_tokens + t.last.cache_read_input_tokens + t.last.cache_creation_input_tokens : undefined
    const row: Requete = {
      at: new Date((await $.clock.now()) - e.durationMs).toISOString(), ms: e.durationMs, ask: t.ask, model,
      in: e.usage?.input_tokens ?? 0, out: e.usage?.output_tokens ?? 0,
      cr: e.usage?.cache_read_input_tokens ?? 0, cw: e.usage?.cache_creation_input_tokens ?? 0,
      sid, ...(project ? { proj: project } : {}), ...(e.isAborted ? { ab: true as const } : {}),
    }
    if (t.ag) {
      row.ag = t.ag
      if (lastCtx !== undefined) Object.assign(row, { ctxTok: lastCtx, ctx: Math.round(lastCtx / windowOf(model, lastCtx) * 1000) / 10 })
    } else {
      const u = await $.session.usage()
      if (u.cost?.usd !== undefined && lastUsd !== undefined) row.usd = Math.max(0, u.cost.usd - lastUsd)
      lastUsd = u.cost?.usd
      if (u.context.percent !== undefined) row.ctx = u.context.percent
      if (u.context.tokens !== undefined) row.ctxTok = u.context.tokens
    }
    await saveRequest($, row)
    if (!t.ag) await saveSession($, sid, model)
    return r
  })

  on('session.start', async ($, e, next) => {
    project = e.cwd.replace(/[\\/]+$/, '').split(/[\\/]/).pop() ?? ''
    await $.command.register({ name: 'equipe', description: "Panneau de l'équipe entreprise (missions, tokens, limite, contexte) — zéro token" })
    await $.command.register({ name: 'dashboard', description: "Ouvre le tableau de bord dans le navigateur, en temps réel — zéro token" })
    await refresh($)
    await syncDiscussions($).catch(() => {})
    $.clock.every(5000, async () => { await refresh($); await syncDiscussions($).catch(() => {}) })
    const r = await next(e)
    const u = await $.session.usage()
    lastUsd = u.cost?.usd
    await saveLimits($, u.rateLimits)
    return r
  })

  // L'app mesure la session après chaque réponse et quand une limite bouge d'un point : on recopie, sans token.
  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) await saveLimits($, e.rateLimits)
    if (e.changed.includes('context') && e.context.percent !== undefined) {
      await update($, context, () => ({ percent: e.context.percent ?? 0, tokens: e.context.tokens ?? 0, window: e.context.window }))
    }
    return next(e)
  })

  on('command.run', { command: 'equipe' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Équipe entreprise' })
    return { text: 'Panneau Équipe ouvert.' }
  })

  // Ouvert par le panneau lui-même, dans le navigateur par défaut : le modèle n'est jamais appelé.
  on('command.run', { command: 'dashboard' }, async $ => {
    const page = htmlPath($.plugin.root)
    try {
      await $.process.run(openCommand((await $.session.info()).platform, page)) // explorer rend souvent le code 1 même quand tout va bien
      return { text: 'Tableau de bord ouvert dans le navigateur.' }
    } catch {
      return { text: `Impossible d'ouvrir le navigateur. Ouvre à la main : ${page}` }
    }
  })

  // Un membre de l'équipe démarre ou finit : on relit tout de suite au lieu d'attendre le prochain passage.
  on('classic.SubagentStart', async ($, e, next) => {
    const r = await next(e)
    if (TEAM[e.agent_type]) $.clock.after(300, () => refresh($))
    return r
  })
  on('classic.SubagentStop', async ($, e, next) => {
    const r = await next(e)
    if (TEAM[e.agent_type]) $.clock.after(300, () => refresh($))
    return r
  })

  // Bande au-dessus du prompt, comme Ponytail : visible seulement quand quelqu'un travaille.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const { rows, now } = await read($, journal)
    const ctx = await read($, context)
    const list = missions(rows)
    const busy = running(list, now)
    // Leçon du terrain n° 1 : au-dessus de 80 % de contexte, écrire l'état et repartir d'une session neuve.
    const full = ctx.percent >= 80
    if ((!busy.length && !full) || e.props.hasSurvey) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const line = busy.map(m => {
      const est = estimate(list, m)
      return `${nameOf(m.agent)} · ${fmtDur(now - (m.start ?? now))}${est ? ` / ~${fmtMin(est)}` : ''}`
    }).join('  ')
    return (
      <Box flexDirection="column">
        {full && (
          <Text color={ctx.percent >= 95 ? 'error' : 'warning'}>
            ▲ Contexte à {Math.round(ctx.percent)} % : fais écrire l'état du travail, puis ouvre une nouvelle session (règle 1).
          </Text>
        )}
        {busy.length > 0 && (
          <Box>
            <Text color="success">● </Text>
            <Text>{line} </Text>
            <Button key="open" label="Équipe" onPress={() => void $.ui.open({ id: PANE, title: 'Équipe entreprise' })} />
          </Box>
        )}
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Progress } = $.ui.resolve(e)
    const { rows, now } = await read($, journal)
    const lim = await read($, limits)
    const ctx = await read($, context)
    const list = missions(rows)
    const busy = running(list, now)
    const tot = totals(list)
    const max = Math.max(1, ...tot.map(([, t]) => t.tok))
    const room = Math.max(3, (e.viewport?.rows ?? 30) - tot.length - busy.length - lim.limits.length - 12)
    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="column">
          <Text bold>Contexte de cette discussion</Text>
          {ctx.percent >= 0
            ? <Progress label="Mémoire de conversation" value={Math.min(100, ctx.percent)} max={100}
                valueText={`${Math.round(ctx.percent)} % · ${fmtTok(ctx.tokens)} / ${fmtTok(ctx.window)}`}
                color={ctx.percent >= 85 ? 'error' : ctx.percent >= 60 ? 'warning' : 'success'} />
            : <Text dimColor>Affiché après la prochaine réponse de Claude.</Text>}
        </Box>
        <Box flexDirection="column">
          <Text bold>Ta limite</Text>
          {lim.limits.length ? lim.limits.map(l => (
            <Progress label={limName(l.kind)} value={Math.min(100, l.percentUsed)} max={100}
              valueText={`${Math.round(l.percentUsed)} %${l.resetsAt ? ' · ' + limReset(l.resetsAt, now || Date.parse(lim.at)) : ''}`}
              color={l.percentUsed >= 90 ? 'error' : l.percentUsed >= 70 ? 'warning' : 'suggestion'} />
          )) : <Text dimColor>Affichée après la prochaine réponse de Claude.</Text>}
        </Box>
        <Box flexDirection="column">
          <Text bold>En cours</Text>
          {busy.length ? busy.map(m => {
            const est = estimate(list, m)
            const spent = now - (m.start ?? now)
            return est
              ? <Progress label={`${nameOf(m.agent)} travaille · ${fmtDur(spent)}`} value={Math.min(spent, est)} max={est} valueText={spent > est ? `plus long que d'habitude (~${fmtMin(est)})` : `estimé ~${fmtMin(est)}`} color="success" />
              : <Text color="success">● {nameOf(m.agent)} travaille · {fmtDur(spent)} · pas encore d'estimation</Text>
          }) : <Text dimColor>Personne ne travaille en ce moment.</Text>}
        </Box>
        {tot.length > 0 && (
          <Box flexDirection="column">
            <Text bold>Tokens par membre</Text>
            {tot.map(([agent, t]) => (
              <Progress label={`${nameOf(agent)} · ${t.n} mission${t.n > 1 ? 's' : ''}`} value={t.tok} max={max} valueText={fmtTok(t.tok)} />
            ))}
          </Box>
        )}
        <Box flexDirection="column">
          <Text bold>Dernières missions</Text>
          {list.length ? list.slice(0, room).map(m => {
            const when = new Date(m.start ?? m.stop ?? 0).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
            const est = estimate(list, m)
            const state = m.stop ? `${fmtDur(m.stop - (m.start ?? m.stop))}${est ? ` (est. ~${fmtMin(est)})` : ''}${m.tokens ? ' · ' + fmtTok(m.tokens.in + m.tokens.out) + ' tok' : ''}`
              : busy.includes(m) ? 'en cours' : 'interrompu'
            return <Text maxLines={1}>{when}  {nameOf(m.agent)}  <Text dimColor>{state}{m.msg ? ' — ' + m.msg : ''}</Text></Text>
          }) : <Text dimColor>Aucune mission notée. Lance /patron ou un membre : il apparaîtra ici tout seul.</Text>}
        </Box>
        <Text dimColor>/dashboard ouvre la version navigateur · zéro token</Text>
      </Box>
    )
  })
}
