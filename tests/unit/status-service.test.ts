// P8-6A 验收 7：按指定人物编号改状态 / 疾病，不串到正在打开的那个人。后端用按人分开记账的替身，看落到谁身上。
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStatusService } from '../../src/stores/status-service'
import type { SheetEdit } from '../../src/rules/kernel/frame/commands-sheet'
import type { LibStatus, RawEffect } from '../../src/core/status'

const actors: Record<string, { statuses: Set<string>; effects: RawEffect[] }> = {}
const open = { id: 'a' as string | null, sheet: null as unknown, edit: vi.fn(async (_label: string, edits: SheetEdit[]) => { apply('a', edits); return true }) }
function apply(who: string, edits: SheetEdit[]): void {
  const actor = actors[who]!
  for (const e of edits) {
    if (e.kind === 'status') { if (e.active) actor.statuses.add(e.statusId); else actor.statuses.delete(e.statusId) }
    else if (e.kind === 'effectCreate') actor.effects.push({ id: `${who}-${actor.effects.length}`, disabled: false, mark: (e.data as { flags: Record<string, RawEffect['mark']> }).flags['tavern-trpg'] })
    else if (e.kind === 'effect') actor.effects.find((x) => x.id === e.effectId)!.disabled = Boolean(e.value)
  }
}
const people = {
  edit: async (_key: string, who: string, edits: SheetEdit[]) => { apply(who, edits); return { outcome: { status: 'complete' } } },
  sheet: async (_key: string, who: string) => ({ status: 'complete', result: { effects: actors[who]!.effects } }),
  undo: async () => null,
}
vi.mock('../../src/stores/app', () => ({ useAppStore: () => ({ svc: () => ({ backend: { people } }) }) }))
vi.mock('../../src/stores/campaign', () => ({ useCampaignStore: () => ({ owner: { ownerKey: 'k' }, readOnly: false, backendWrite: (fn: (key: string) => unknown) => fn('k') }) }))
vi.mock('../../src/stores/person', () => ({ usePersonStore: () => open }))
vi.mock('../../src/stores/roster', () => ({ useRosterStore: () => ({ refresh: async () => {} }) }))
vi.mock('../../src/stores/toast', () => ({ useToastStore: () => ({ undoable: () => {}, error: () => {} }) }))

const plague: LibStatus = { prop: 'disease', name: '腐热症', english: 'Sewer Plague', source: 'DMG', refs: [{ set: 's', prop: 'disease', hash: 'h' }] }
beforeEach(() => { for (const id of ['a', 'b']) actors[id] = { statuses: new Set(), effects: [] }; open.id = 'a'; open.sheet = { effects: [] } })

describe('按指定人物改状态', () => {
  it('打开着甲时改乙：只动乙；再回来改甲：只动甲', async () => {
    const service = useStatusService()
    await service.toggleStatus('b', 'prone', '倒地', true)
    await service.toggleEntry('b', plague, true)
    expect([...actors.b!.statuses]).toEqual(['prone'])
    expect(actors.b!.effects).toHaveLength(1)
    expect(actors.a).toEqual({ statuses: new Set(), effects: [] })
    await service.toggleStatus('a', 'poisoned', '中毒', true)
    expect([...actors.a!.statuses]).toEqual(['poisoned'])
    expect([...actors.b!.statuses]).toEqual(['prone'])
  })
  it('乙的疾病停了再开，仍是原来那一条（按乙自己的记录判断）', async () => {
    const service = useStatusService()
    await service.toggleEntry('b', plague, true)
    await service.toggleEntry('b', plague, false)
    await service.toggleEntry('b', plague, true)
    expect(actors.b!.effects).toMatchObject([{ id: 'b-0', disabled: false }])
    expect(actors.a!.effects).toEqual([])
  })
})
