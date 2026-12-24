// 结算小窗自动发号不和存档撞。人物、物品、效果共用一个计数：
// 驾驶员 2026-11-23 真机：刷新后第一次从模板加入失败“存档里已经有这个人物：kernel0000000010”；
// 2026-12-24：重开以后往人物身上加东西，新物品拿到旧物品的号，把旧的顶掉（稿 §9.2 第 39 条）。
import { describe, expect, it, vi } from 'vitest'
import { createServer } from '../../src/rules/kernel/frame/server'
import { lastIssued } from '../../src/core/saves/issued-ids'

const id = (n: number): string => `kernel${String(n).padStart(10, '0')}`

function server() {
  const socket = { emit: vi.fn() }
  const s = createServer(socket, { userId: 'test', worldTime: 0, readPack: async () => [], readText: async () => '' })
  const send = (request: Record<string, unknown>) => new Promise<{ result: Array<{ _id: string }> }>((resolve) => { socket.emit('modifyDocument', request, resolve) })
  const create = (data: Record<string, unknown>, keepId = false, more: Record<string, unknown> = {}) => send({ action: 'create', type: 'Actor', operation: { data: [data], keepId, ...more } })
  const next = async (): Promise<string> => (await create({ name: '新来的' }, false, { parentUuid: 'Actor.a' })).result[0]._id
  return { s, send, create, next }
}

describe('发号', () => {
  it('登记过的号之后再发：新人不拿存档里已有（还没装回小窗）的编号', async () => {
    const { s, create, next } = server()
    s.reserve(12)
    s.reserve(9)
    expect(await next()).toBe(id(13))
    // 读档装回旧编号照常保留，之后接着往后发
    expect((await create({ _id: id(20), name: '旧人' }, true)).result[0]._id).toBe(id(20))
    expect(await next()).toBe(id(21))
  })

  it('装回一个人：他身上的物品、效果、物品里的效果带着的号都算发过，新东西不拿它们的号', async () => {
    const { create, next } = server()
    await create({ _id: id(1), name: '杜兰', items: [{ _id: id(4), name: '旧匕首', effects: [{ _id: id(9) }] }, { _id: 'phbDagger0000000' }], effects: [{ _id: id(6) }] }, true)
    expect(await next()).toBe(id(10))
  })

  it('不带自己号的人（从库里的模板来）：身上东西带着的号也算；后来改进去的也算', async () => {
    const { send, create, next } = server()
    const made = (await create({ _id: id(3), name: '模板', items: [{ _id: id(7) }] })).result[0]
    expect(made._id).toBe(id(8))
    await send({ action: 'update', type: 'Actor', operation: { updates: [{ _id: made._id, items: [{ _id: id(30), name: '换上的' }] }] } })
    expect(await next()).toBe(id(31))
  })
})

describe('存档里发过的最大号', () => {
  const doc = (n: number, more: Record<string, unknown> = {}) => ({ _id: id(n), name: `人${n}`, items: [], effects: [], ...more })
  it.each<[string, unknown, number]>([
    ['人物', { kernel: { actors: [{ id: id(5), doc: doc(5) }] } }, 5],
    ['身上的物品', { kernel: { actors: [{ id: id(5), doc: doc(5, { items: [{ _id: id(8) }] }) }] } }, 8],
    ['身上的效果、物品里的效果', { kernel: { actors: [{ id: id(5), doc: doc(5, { effects: [{ _id: id(9) }], items: [{ _id: id(6), effects: [{ _id: id(11) }] }] }) }] } }, 11],
    ['只记差别的旧人物：号写在键上', { kernel: { actors: [{ id: id(1), state: { items: { [id(14)]: { name: '改名' } }, itemRemoved: [id(13)] } }] } }, 14],
    ['留着的完整数据', { kernel: { actors: [], bases: { [id(3)]: doc(3, { items: [{ _id: id(17) }] }) } } }, 17],
    ['撤销里留着的', { kernel: { actors: [], undo: [{ actorIds: [id(2)], before: { [id(2)]: { doc: doc(2, { items: [{ _id: id(21) }] }) } } }] } }, 21],
    ['回收站里的人', { kernel: { actors: [{ id: id(1), adjustments: { deletedAt: 1 }, doc: doc(1, { items: [{ _id: id(22) }] }) }] } }, 22],
    ['笔记、关联指着的（东西已经删了也算，不然旧笔记会挂到新东西上）', { map: { noteLinks: [{ holder: { kind: 'item', actor: id(1), item: id(25) } }], journal: [{ pages: [{ text: `{@link 旧匕首|trpg:item/${id(1)}/${id(26)}}` }] }] } }, 26],
    ['一个都没有', { map: { notes: '作者自己的号 phbDagger0000000 不算' }, n: 9999999999, none: null }, 0],
  ])('%s', (_, data, last) => { expect(lastIssued(data)).toBe(last) })

  it('地图上的坐标、二进制这些不慢吞吞地走；界面用的只读对象也认', () => {
    const big = { map: { bin: new Uint8Array(20_000_000), layers: Object.freeze([Object.freeze({ at: id(2) })]) } }
    const t = performance.now()
    expect(lastIssued(big)).toBe(2)
    expect(performance.now() - t).toBeLessThan(200)
  })
})
