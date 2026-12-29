/* eslint-disable @typescript-eslint/no-explicit-any -- 测试里的内存替身照官方钩子行为 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { createItemCommands, type Operate } from '../../src/rules/kernel/frame/commands-items'

const g = globalThis as any
let seq = 0
class FakeItem {
  actor: FakeActor; id: string; name: string; type: string; flags: any; _stats: any; system: any
  constructor(actor: FakeActor, data: any) {
    this.actor = actor; this.id = String(data._id); this.name = String(data.name); this.type = String(data.type)
    this.flags = structuredClone(data.flags ?? {}); this._stats = structuredClone(data._stats ?? {}); this.system = structuredClone(data.system ?? {})
  }
  toObject() { return JSON.parse(JSON.stringify({ _id: this.id, name: this.name, type: this.type, flags: this.flags, _stats: this._stats, system: this.system })) }
  async clone(update: Record<string, unknown>, opts: { save?: boolean } = {}) {
    if (this.actor.failCreate) return null
    const data = this.toObject()
    for (const [path, value] of Object.entries(update ?? {})) {
      const parts = path.split('.'); let cur: any = data
      for (let i = 0; i < parts.length - 1; i++) cur = (cur[parts[i]] ??= {})
      cur[parts[parts.length - 1]] = value
    }
    if (!opts.save) return new FakeItem(this.actor, data)
    const created = await this.actor.createEmbeddedDocuments('Item', [{ ...data, _id: `c${++seq}` }])
    return created[0] ?? null
  }
}
class FakeActor {
  id = 'alice'; name = '爱丽丝'; map = new Map<string, FakeItem>(); failCreate = false; system = { attributes: {} }
  constructor(items: any[] = []) { for (const d of items) this.map.set(String(d._id), new FakeItem(this, d)) }
  get items() { const m = this.map; return { get: (id: string) => m.get(id), [Symbol.iterator]: () => m.values() } }
  async createEmbeddedDocuments(_type: string, datas: any[]) {
    if (this.failCreate) return []
    // 作者拖放钩子：带 flags.plutonium.hash 又没打标记的建不出来
    const allowed = datas.filter((d) => !(d.flags?.plutonium?.hash && !d.flags.plutonium.isStandardDragDrop))
    const created = allowed.map((d) => { const item = new FakeItem(this, d); this.map.set(item.id, item); return item })
    return created
  }
}
const operate: Operate = async (_points, run) => {
  try { return { status: 'complete', result: await run(), changes: [] } }
  catch (e) { return { status: 'error', error: e instanceof Error ? e.message : String(e), changes: [] } }
}
const libSpell = () => ({ _id: 'sp1', name: 'Fireball', type: 'spell', flags: { plutonium: { propDroppable: 'spell', source: 'XPHB', hash: 'fireball' } }, _stats: {}, system: { level: 3 } })
const libRing = () => ({ _id: 'ring1', name: 'Ring of Jumping', type: 'equipment', flags: { plutonium: { propDroppable: 'item', source: 'DMG', hash: 'ring-of-jumping' } }, _stats: {}, system: { quantity: 1 } })

beforeAll(() => { g.CONFIG = { Item: { documentClass: { createScrollFromSpell: async (item: any) => ({ toObject: () => ({ _id: 'scroll1', name: `卷轴：${item.name}`, type: 'consumable', flags: structuredClone(item.flags), _stats: {}, system: { quantity: 1 } }) }) } } } })
afterAll(() => { vi.unstubAllGlobals() })

describe('物品命令：库里来的物品能复制、能做卷轴', () => {
  it('duplicateItem 给 clone 打标记、真建出副本；建不出来时报“没能复制这件物品”', async () => {
    const actor = new FakeActor([libRing()])
    const cmd = createItemCommands(operate, () => actor)
    const out = await cmd.duplicateItem('alice', 'ring1', '跳跃戒指（副本）')
    expect(out.status).toBe('complete')
    const copy = actor.map.get(out.result.created)
    expect(copy?.name).toBe('跳跃戒指（副本）')
    expect(copy?.flags.plutonium.isStandardDragDrop).toBe(true)
    expect(copy?.flags['tavern-trpg'].named).toBe(true)
    actor.failCreate = true
    const bad = await cmd.duplicateItem('alice', 'ring1', '跳跃戒指（副本）')
    expect(bad.status).toBe('error')
    expect(bad.error).toBe('没能复制这件物品')
  })

  it('createScroll 对库里来的法术打标记后能建出卷轴', async () => {
    const actor = new FakeActor([libSpell()])
    const cmd = createItemCommands(operate, () => actor)
    const out = await cmd.createScroll('alice', 'sp1', '法术卷轴：火球术')
    expect(out.status).toBe('complete')
    expect(out.result.created).toHaveLength(1)
    const scroll = actor.map.get(out.result.created[0])
    expect(scroll?.name).toBe('法术卷轴：火球术')
    expect(scroll?.flags.plutonium.isStandardDragDrop).toBe(true)
  })
})
