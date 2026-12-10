// P7-7 ⑤：存档缺包按「存档版本 + 库版本」记住；两边都没变直接用，任一变了重查。
import { describe, expect, it } from 'vitest'
import { SaveMissingPacks } from '../../src/core/saves/missing-packs'
import type { TrpgDatabase } from '../../src/core/db'

function setup() {
  const meta = new Map<string, unknown>()
  const db = { getMeta: async (k: string) => meta.get(k), setMeta: async (k: string, v: unknown) => { meta.set(k, v) } } as unknown as TrpgDatabase
  let library = 'v1'
  let checks = 0
  const packs = new SaveMissingPacks({
    db,
    checkSave: async () => { checks++; return { plan: { download: [{ set: 'cn-official', kind: 'official', refs: 1, labels: ['x'] }], gone: [], closed: [], versionChanged: false } } },
    libraryVersion: async () => library,
  })
  return { packs, setLibrary: (v: string) => { library = v }, checks: () => checks }
}

describe('存档缺包记录', () => {
  it('同一存档、同一库版本只查一次；库或存档变了重查', async () => {
    const t = setup()
    const save = { id: 's1', updatedAt: 1 }
    expect((await t.packs.get(save)).download).toHaveLength(1)
    await t.packs.get(save)
    expect(t.checks()).toBe(1)
    t.setLibrary('v2')
    expect(await t.packs.peek(save)).toBeNull()
    await t.packs.get(save)
    expect(t.checks()).toBe(2)
    expect(await t.packs.peek({ id: 's1', updatedAt: 2 })).toBeNull()
  })
})
