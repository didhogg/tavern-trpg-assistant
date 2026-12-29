/* eslint-disable @typescript-eslint/no-explicit-any -- 内核与存档换成记录调用的台子 */
// 建人物时把要带的改动在写进存档之前套上（P8-6A §5 快审返工 1）：一次写入、一步撤销；套不上 = 什么都没建。
import { describe, expect, it } from 'vitest'
import { KernelPeople } from '../../src/rules/kernel/people'

function table(editStatus = 'complete') {
  const log: string[] = []
  const session = { call: async (fn: string, ...args: any[]) => { log.push(`${fn}:${args[0]}`); return fn === 'edit' ? { status: editStatus, error: '套不上', changes: [] } : { status: 'complete' } } }
  const runtime = {
    session: async () => ({ session }),
    createActors: async () => ({ status: 'complete', actors: [{ id: 'k1' }], names: ['地精'] }),
    buildCharacter: async () => ({ status: 'complete', id: 'k1' }),
    compact: async () => { log.push('compact'); return [{ id: 'k1' }] },
    noteEdit: async () => { log.push('noteEdit') },
    restore: async (_o: string, id: string, actor: unknown) => { log.push(`restore:${id}:${actor === null ? '删掉' : '退回'}`); return null },
  }
  const saves = { read: async () => ({ actors: [], revision: 1 }), addActors: async () => { log.push('addActors'); return { kernel: { actors: [{ id: 'k1' }] } } } }
  return { people: new KernelPeople({ runtime, saves } as any), log }
}
const edits = [{ kind: 'set' as const, path: 'system.attributes.hp.value', value: 3 }]
const writes = (log: string[]) => log.filter((x) => x === 'addActors').length

describe.each([
  ['资料库怪物', (p: KernelPeople) => p.fromTemplate('o', { set: 's', prop: 'monster', hash: 'h' }, 1, {}, edits)],
  ['空白人物', (p: KernelPeople) => p.build('o', { name: '临时', items: [] }, {}, edits)],
])('%s', (_name, make) => {
  it('改动在拆存档之前套上，只写一次', async () => {
    const t = table()
    expect((await make(t.people)).kernel).toBeTruthy()
    expect(t.log.indexOf('edit:k1')).toBeLessThan(t.log.indexOf('compact'))
    expect(writes(t.log)).toBe(1)
  })
  it('套不上：不写存档，小窗里那个人删掉', async () => {
    const t = table('error')
    expect((await make(t.people)).kernel).toBeNull()
    expect(writes(t.log)).toBe(0)
    expect(t.log).toContain('restore:k1:删掉')
  })
})
