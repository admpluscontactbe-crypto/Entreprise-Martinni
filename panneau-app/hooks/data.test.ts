import { expect, test } from 'claude-code/testing'

import { appendRow, estimate, excerpt, htmlPath, missions, openCommand, parse, running, totals, windowOf, withHistory, withSession } from './data'

test('lit le journal et regroupe les missions', async () => {
  const text = [
    '// en-tête',
    'J({"t":"start","id":"a","agent":"codeur","at":"2026-11-18T10:00:00.000Z"});',
    'J({"t":"stop","id":"a","agent":"codeur","at":"2026-11-18T10:05:00.000Z","tokens":{"in":100,"out":20,"cache":900}});',
    'J({"t":"start","id":"b","agent":"patron","at":"2026-11-18T10:06:00.000Z"});',
    'J({abîmée',
  ].join('\n')
  const list = missions(parse(text))
  expect(list.length).toBe(2)
  const now = Date.parse('2026-11-18T10:07:00.000Z')
  expect(running(list, now).map(m => m.agent)).toEqual(['patron'])
  expect(running(list, now + 7 * 3600e3).length).toBe(0) // trop vieux : interrompu
  expect(totals(list)[0]).toEqual(['codeur', { n: 1, tok: 120 }])
})

test('un agent repris (même id) compte une mission par reprise, sans doubler ses tokens', async () => {
  const text = [
    'J({"t":"start","id":"p","agent":"patron","at":"2026-11-18T10:00:00.000Z"});',
    'J({"t":"stop","id":"p","agent":"patron","at":"2026-11-18T10:05:00.000Z","tokens":{"in":100,"out":20,"cache":50}});',
    'J({"t":"start","id":"p","agent":"patron","at":"2026-11-18T10:06:00.000Z"});',
    'J({"t":"stop","id":"p","agent":"patron","at":"2026-11-18T10:08:00.000Z","tokens":{"in":130,"out":25,"cache":80}});',
    'J({"t":"start","id":"p","agent":"patron","at":"2026-11-18T10:09:00.000Z"});',
  ].join('\n')
  const list = missions(parse(text))
  expect(list.length).toBe(3)
  expect(totals(list)[0]).toEqual(['patron', { n: 3, tok: 155 }]) // 120 + 35, pas 120 + 155
  expect(running(list, Date.parse('2026-11-18T10:10:00.000Z')).length).toBe(1) // la reprise en cours est vue
})

test('chemin de la page et commande d’ouverture, selon le système', async () => {
  const want = 'C:/x/entreprise/tableau-de-bord/index.html'
  expect(htmlPath(String.raw`C:\x\entreprise\panneau-app`)).toBe(want)
  expect(htmlPath('C:/x/entreprise/panneau-app/')).toBe(want)
  expect(openCommand('windows', want)).toEqual(['explorer.exe', String.raw`C:\x\entreprise\tableau-de-bord\index.html`])
  expect(openCommand('macos', '/a/index.html')).toEqual(['open', '/a/index.html'])
  expect(openCommand('linux', '/a/index.html')).toEqual(['xdg-open', '/a/index.html'])
})

test('contexte par discussion : une entrée par session, la plus récente remplace l’ancienne', async () => {
  const one = withSession('', { sid: 'a', at: 'T1', percent: 10 })
  const text = `SESSIONS(${JSON.stringify(withSession(`SESSIONS(${JSON.stringify(one)});`, { sid: 'b', at: 'T2', percent: 5 }))});`
  const list = withSession(text, { sid: 'a', at: 'T3', percent: 30 }, 2)
  expect(list.map(s => `${s.sid}:${String(s.percent)}`)).toEqual(['b:5', 'a:30'])
  expect(withSession('SESSIONS([abîmé);', { sid: 'z', at: 'T' }).length).toBe(1)
  expect(windowOf('claude-opus-5-5')).toBe(200_000)
  expect(windowOf('claude-opus-5-5[1m]')).toBe(1_000_000)
  expect(windowOf('claude-opus-5-5', 265_159)).toBe(1_000_000)
})

test('temps estimé : médiane des missions passées du même membre', async () => {
  const at = (min: number) => new Date(Date.UTC(2026, 10, 18, 10, min)).toISOString()
  const rows = [[0, 4], [10, 20], [30, 36]].flatMap(([a, b], i) => [
    { t: 'start' as const, id: 'c' + i, agent: 'codeur', at: at(a!) },
    { t: 'stop' as const, id: 'c' + i, agent: 'codeur', at: at(b!) },
  ])
  rows.push({ t: 'start', id: 'n', agent: 'codeur', at: at(40) }, { t: 'start', id: 'p', agent: 'patron', at: at(41) })
  const list = missions(rows)
  expect(estimate(list, list.find(m => m.id === 'n')!)).toBe(6 * 60000) // durées 4, 10, 6 → médiane 6 min
  expect(estimate(list, list.find(m => m.id === 'p')!)).toBe(null) // pas d'historique pour le patron
  expect(estimate(list, list.find(m => m.id === 'c0')!)).toBe(null) // rien avant la toute première
})

test('requêtes : ajout en fin de fichier, 1000 dernières gardées', async () => {
  const row = (i: number) => ({ at: '2026-11-18T10:00:00.000Z', ms: i, ask: 'q' + i, model: 'm', in: 1, out: 2, cr: 3, cw: 4 })
  let text = ''
  for (let i = 0; i < 5; i++) text = appendRow(text, row(i), 3)
  const lines = text.split('\n').filter(l => l.startsWith('R('))
  expect(lines.length).toBe(3)
  expect(lines[2]).toContain('"ask":"q4"')
  expect(lines[0]).toContain('"ask":"q2"')
  expect(appendRow('R({"a":1});\nR({"at":"coup', row(9)).split('\n').filter(l => l.startsWith('R(')).length).toBe(2) // ligne coupée retirée
  expect(excerpt('  bonjour\n  le   monde ')).toBe('bonjour le monde')
  expect(excerpt('x'.repeat(200), 10).length).toBe(10)
})

test('historique de la limite : ajoute un point, repart si le fichier est abîmé', async () => {
  const first = withHistory('', 'T1', [{ kind: 'five_hour', percentUsed: 10 }])
  expect(first).toEqual([{ at: 'T1', five_hour: 10 }])
  const text = `LIMITES(${JSON.stringify({ at: 'T1', limits: [], hist: first })});`
  const two = withHistory(text, 'T2', [{ kind: 'five_hour', percentUsed: 12 }, { kind: 'seven_day', percentUsed: 30 }], 2)
  expect(two).toEqual([{ at: 'T1', five_hour: 10 }, { at: 'T2', five_hour: 12, seven_day: 30 }])
  expect(withHistory('LIMITES({abîmé);', 'T3', []).length).toBe(1)
})
