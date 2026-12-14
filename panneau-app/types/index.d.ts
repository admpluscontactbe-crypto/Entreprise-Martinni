export type EquipeRow = {
  t: 'start' | 'stop'
  id: string
  agent: string
  at: string
  tokens?: { in: number; out: number; cache: number }
  model?: string
  msg?: string
}
export type EquipeJournal = { rows: EquipeRow[]; now: number }
export type EquipeLimit = { kind: string; percentUsed: number; resetsAt?: string }
export type EquipeLimits = { at: string; limits: EquipeLimit[] }
export type EquipeContext = { percent: number; tokens: number; window: number }

declare module 'claude-code' {
  interface PluginState {
    'equipe-entreprise': { journal: Shaped<EquipeJournal>; limits: Shaped<EquipeLimits>; context: Shaped<EquipeContext> }
  }
}
