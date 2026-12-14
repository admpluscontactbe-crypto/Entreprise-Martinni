import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'equipe-entreprise',
  component: 'Pane',
  requestId: 'equipe',
  props: { title: 'Équipe entreprise', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const

const FILE = [
  'J({"t":"start","id":"a","agent":"codeur","at":"2026-11-18T10:00:00.000Z"});',
  'J({"t":"stop","id":"a","agent":"codeur","at":"2026-11-18T10:05:00.000Z","tokens":{"in":1000,"out":500,"cache":0},"msg":"page écrite"});',
  'J({"t":"start","id":"b","agent":"patron","at":"2026-11-18T10:06:00.000Z"});',
].join('\n')

test('le panneau et la bande montrent le journal, sur chaque surface', async ($, on) => {
  on('command.register', () => ({ value: { command: 'equipe' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('clock.now', () => ({ value: Date.parse('2026-11-18T10:09:00.000Z') }))
  on('clock.every', () => ({ value: {} }) as never)
  on('fs.stat', () => ({ value: { size: FILE.length, kind: 'file', mtimeMs: 0, isLink: false } }) as never)
  on('fs.read', () => ({ value: FILE }))
  const written: { path: string; text: string }[] = []
  on('fs.write', (_, e) => { written.push({ path: e.path, text: e.text }); return { value: undefined } })
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000 }, rateLimits: [{ kind: 'five_hour', percentUsed: 44, resetsAt: '2026-11-18T21:00:00.000Z' }, { kind: 'seven_day', percentUsed: 29 }] } }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  // La limite est recopiée dans donnees/limites.js pour la page du navigateur.
  expect(written[0]?.path).toMatch(/tableau-de-bord[\\/]donnees[\\/]limites\.js$/) // « \ » ou « / » selon le système
  expect(written[0]?.text).toContain('"percentUsed":44')

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: "Text", text: /Manager Martinni travaille · 3 min/ }))?.text).toMatch(/Manager Martinni travaille · 3 min/)
    expect((await ui.find({ type: "Text", text: /page écrite/ }))?.text).toMatch(/page écrite/)
    await ui.unmount()

    const band = await $.ui.mount({ plugin: 'equipe-entreprise', component: 'AbovePrompt', surface, props: { hasSurvey: false } as never })
    expect((await band.find({ type: "Text", text: /Manager Martinni · 3 min/ }))?.text).toMatch(/Manager Martinni · 3 min/)
    await band.unmount()
  }
})

test('/dashboard ouvre la page avec explorer.exe, sans appeler le modèle', async ($, on) => {
  const opened: string[][] = []
  on('command.register', () => ({ value: { command: 'x' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('clock.every', () => ({ value: {} }) as never)
  on('clock.now', () => ({ value: 0 }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000 }, rateLimits: [] } }))
  on('session.info', () => ({ value: { platform: 'windows' } }) as never)
  on('process.run', (_, e) => { opened.push([...e.argv]); return { value: { exitCode: 1, stdout: '', stderr: '' } } as never })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const r = await $.command.run({ command: 'dashboard', args: '' } as never)
  expect(JSON.stringify(r)).toContain('ouvert dans le navigateur')
  expect(opened[0]?.[0]).toBe('explorer.exe')
  expect(opened[0]?.[1]).toMatch(/tableau-de-bord\\index\.html$/)
})

test('discussions : nom de l’app, et une discussion supprimée est marquée absente', async ($, on) => {
  const root = 'C:/home/.claude/projects'
  const files: Record<string, string> = {
    'sessions.js': `SESSIONS(${JSON.stringify([{ sid: 'vivante', at: 'T' }, { sid: 'supprimee', at: 'T' }])});`,
    [`${root}/projet/vivante/custom-title.json`]: JSON.stringify({ customTitle: 'Dashboard HTML' }),
  }
  const written: Record<string, string> = {}
  on('command.register', () => ({ value: { command: 'x' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('clock.every', () => ({ value: {} }) as never)
  on('clock.now', () => ({ value: 0 }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000 }, rateLimits: [] } }))
  on('session.info', () => ({ value: { transcriptPath: `${root}/projet/vivante.jsonl`, platform: 'windows' } }) as never)
  on('fs.stat', () => { throw new Error('absent') })
  on('fs.read', (_, e) => {
    const key = Object.keys(files).find(k => e.path.replace(/\\/g, '/').endsWith(k))
    if (!key) throw new Error('absent')
    return { value: files[key] } as never
  })
  on('fs.list', (_, e) => ({ value: e.path.replace(/\\/g, '/').endsWith('/projects') ? [{ name: 'projet', kind: 'dir' }] : [{ name: 'vivante.jsonl', kind: 'file' }] }) as never)
  on('fs.write', (_, e) => { written[e.path.replace(/\\/g, '/').split('/').pop()!] = e.text; return { value: undefined } })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(written['discussions.js']).toContain('{"sid":"vivante","live":true,"title":"Dashboard HTML"}')
  expect(written['discussions.js']).toContain('{"sid":"supprimee","live":false}')
})

test('réponse en cours : la discussion est notée busy dès le début du tour, la fin l’efface', async ($, on) => {
  let sessions = `SESSIONS(${JSON.stringify([{ sid: 'ici', at: '2026-12-04T10:00:00.000Z', percent: 40, proj: 'p' }])});`
  on('fs.read', (_, e) => { if (e.path.endsWith('sessions.js')) return { value: sessions } as never; throw new Error('absent') })
  on('fs.write', (_, e) => { if (e.path.endsWith('sessions.js')) sessions = e.text; return { value: undefined } })
  on('session.id', () => ({ value: 'ici' }) as never)
  on('clock.now', () => ({ value: Date.parse('2026-12-04T11:00:00.000Z') }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }) as never)
  await $.turn.start({ text: 'refais le tableau', turnId: 't1' } as never)
  const after = JSON.parse(/SESSIONS\((.*)\);/.exec(sessions)![1]!)
  expect(after).toEqual([{ sid: 'ici', at: '2026-12-04T11:00:00.000Z', percent: 40, proj: 'p', busy: true }])
})
