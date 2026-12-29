/* eslint-disable @typescript-eslint/no-explicit-any -- 测试里的内存文档替身原样存官方数据 */
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { createGiveCommands, runGive, type GiveRequest, type GiveResult } from '../../src/rules/kernel/frame/commands-give'
import type { Operate } from '../../src/rules/kernel/frame/commands-items'
import { KernelPeople } from '../../src/rules/kernel/people'
import type { KernelRuntime } from '../../src/rules/kernel/runtime'
import { KernelSaveService } from '../../src/core/saves/kernel'
import { defaultCampaignLibrary } from '../../src/library/scopes'
import { kernelCampaignSchema } from '../../src/schemas/kernel'
import { settled } from '../../src/rules/kernel/frame/server'
import { OWNER, setup } from '../helpers/harness'
import { makeRegistry, withDb } from '../helpers/fixtures'

// 真内核：从 vendor 的 dnd5e.js 里取出官方的 createWithContents 与 _onDropResetData 原样执行；
// 文档层只做一个够用的内存替身（create / update / delete / deleteContents / 清收藏），不替规则。
const fiveE = readFileSync('vendor/foundry/systems/dnd5e/dnd5e.js', 'utf8')
const cut = (source: string, from: string, to: string) => source.slice(source.indexOf(from), source.indexOf(to, source.indexOf(from) + from.length))
let seq = 0
const foundry = {
  utils: {
    mergeObject(target: Record<string, any>, source: Record<string, unknown>) {
      for (const [path, value] of Object.entries(source)) {
        const parts = path.split('.'); let cur: any = target
        for (let i = 0; i < parts.length - 1; i++) { cur[parts[i]] ??= {}; cur = cur[parts[i]] }
        cur[parts[parts.length - 1]] = value
      }
      return target
    },
    randomID: () => `new${String(++seq).padStart(13, '0')}`.slice(0, 16),
    deleteProperty(target: Record<string, any>, path: string) {
      const parts = path.split('.'); let cur: any = target
      for (let i = 0; i < parts.length - 1; i++) { if (!cur || typeof cur !== 'object') return false; cur = cur[parts[i]] }
      const last = parts[parts.length - 1]
      if (!cur || typeof cur !== 'object' || !(last in cur)) return false
      delete cur[last]
      return true
    },
  },
}
const createWithContentsSrc = cut(fiveE, 'static async createWithContents(', '/* -------------------------------------------- */')
const Item5e = new Function('foundry', 'Item', 'PhysicalItemTemplate', '__name', `return class { ${createWithContentsSrc} }`)(foundry, class Item {}, { MAX_DEPTH: 5 }, (fn: unknown, _name: string) => fn) as { createWithContents: (items: unknown[], opts: Record<string, unknown>) => Promise<any[]> }
const resetSrc = cut(fiveE, '_onDropResetData(event2, itemData) {', '/* -------------------------------------------- */').trim()
const onDropResetData = new Function('foundry', `return ({ ${resetSrc} })._onDropResetData`)(foundry) as (event: unknown, data: any) => void
beforeAll(() => {
  const g = globalThis as Record<string, unknown>
  g.CONFIG = { Item: { documentClass: Item5e }, DND5E: { currencies: { pp: 1, gp: 1, ep: 1, sp: 1, cp: 1 } } }
  g.foundry = foundry
})
afterAll(() => { vi.unstubAllGlobals() })

function setPath(target: Record<string, any>, path: string, value: unknown): void {
  const parts = path.split('.'); let cur: any = target
  for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]]
  cur[parts[parts.length - 1]] = value
}

class LiveItem {
  actor: LiveActor; id: string; _id: string; name: string; type: string; flags: any; _stats: any; system: any; sort: number; effects: any[]
  failDelete = false
  writes: string[] = []
  constructor(actor: LiveActor, data: any) {
    this.actor = actor; this.id = String(data._id); this._id = this.id; this.name = String(data.name); this.type = String(data.type)
    this.flags = structuredClone(data.flags ?? {}); this._stats = structuredClone(data._stats ?? {}); this.system = structuredClone(data.system ?? {})
    this.sort = Number(data.sort ?? 0); this.effects = structuredClone(data.effects ?? [])
    Object.defineProperty(this.system, 'contents', { get: () => actor.list().filter((i) => i.system?.container === this.id), enumerable: false, configurable: true })
  }
  toObject() { return JSON.parse(JSON.stringify({ _id: this.id, name: this.name, type: this.type, flags: this.flags, _stats: this._stats, system: this.system, sort: this.sort, effects: this.effects })) }
  async update(patch: Record<string, unknown>) {
    if (Object.keys(patch).some((k) => k.startsWith('system.'))) this.writes.push(...Object.keys(patch))
    for (const [path, value] of Object.entries(patch)) setPath(this as unknown as Record<string, any>, path, value)
    this.actor.log.push({ action: 'update', type: 'Item', id: this.id, patch })
  }
  async delete(options: { deleteContents?: boolean } = {}) {
    if (this.failDelete) throw Error('原主人删不掉')
    const dependent = this.actor.list().filter((i) => String(i.flags?.dnd5e?.cachedFor ?? '').startsWith(`.Item.${this.id}.Activity.`))
    const mine = [this, ...this.actor.list().filter((i) => this.actor.inside(i.id, this.id)), ...dependent]
    const ids = new Set(mine.map((i) => i.id))
    if (options.deleteContents !== true) { if (ids.size > 1) throw Error('delete without deleteContents should not happen') }
    this.actor.removeItems(ids)
    this.actor.log.push({ action: 'delete', type: 'Item', ids: [...ids] })
  }
}

class LiveActor {
  id: string; name: string; type = 'character'
  private map = new Map<string, LiveItem>()
  /** 官方建物品后补附带法术用：uuid → 原法术模板。 */
  spellTemplates: Record<string, any> = {}
  log: Array<{ action: string; type?: string; id?: string; ids?: string[]; patch?: Record<string, unknown> }> = []
  system: any
  sheet = { _onDropResetData: (event: unknown, data: any) => onDropResetData(event, data) }
  constructor(id: string, name: string, items: any[] = [], enc = { value: 0, max: 150 }, favorites: unknown[] = []) {
    this.id = id; this.name = name
    this.system = { attributes: { encumbrance: { ...enc } }, favorites }
    for (const data of items) this.map.set(String(data._id), new LiveItem(this, data))
  }
  get items() {
    const map = this.map
    return {
      get: (id: string, opts?: { strict?: boolean }) => { if (map.has(id)) return map.get(id); if (opts?.strict) throw Error(`Item ${id} not found`); return undefined },
      find: (fn: (i: LiveItem) => boolean) => [...map.values()].find(fn),
      has: (id: string) => map.has(id), get size() { return map.size },
      values: () => map.values(), forEach: (fn: (i: LiveItem) => void) => { for (const i of map.values()) fn(i) },
      [Symbol.iterator]: () => map.values(),
    }
  }
  list(): LiveItem[] { return [...this.map.values()] }
  inside(childId: string, ancestorId: string): boolean {
    let cur = this.map.get(childId)?.system?.container as string | undefined
    const seen = new Set<string>()
    while (cur && !seen.has(cur)) { if (cur === ancestorId) return true; seen.add(cur); cur = this.map.get(cur)?.system?.container }
    return false
  }
  removeItems(ids: Set<string>) {
    for (const id of ids) this.map.delete(id)
    const fav = this.system.favorites as Array<{ id: string }>
    this.system.favorites = fav.filter((f) => ![...ids].some((id) => f.id === `.Item.${id}` || f.id.endsWith(`.Item.${id}`)))
  }
  async createEmbeddedDocuments(_type: string, datas: any[], _opts: Record<string, unknown> = {}) {
    if ((this as any).failCreate) throw Error('对方建不出来')
    // 作者导入器的拖放钩子（preCreateItem）：带作者编号却没打普通拖放标记的，建不出来。
    const allowed = datas.filter((d) => !(d.flags?.plutonium?.hash && !d.flags.plutonium.isStandardDragDrop && !d.flags.plutonium.isDirectImport))
    const created = allowed.map((d) => { const item = new LiveItem(this, d); this.map.set(item.id, item); return item })
    if (created.length) this.log.push({ action: 'create', type: 'Item', ids: created.map((i) => i.id) })
    for (const item of created) this.scheduleCachedSpells(item)
    return created
  }
  /** 官方 onCreateActivities 不等它完成：建好带 cast 动作的物品后，自己补上 flags.dnd5e.cachedFor 指向它的法术。 */
  scheduleCachedSpells(item: LiveItem): void {
    const acts = item.system?.activities
    const list: any[] = Array.isArray(acts) ? acts : Object.values(acts ?? {})
    const casts = list.filter((a) => a?.type === 'cast' && a?.spell?.uuid && this.spellTemplates[a.spell.uuid])
    if (!casts.length) return
    setTimeout(() => {
      const datas = casts.map((a) => {
        const actId = String(a._id ?? a.id)
        const tpl = structuredClone(this.spellTemplates[a.spell.uuid])
        return {
          ...tpl, _id: tpl._id ?? `sp${String(++seq).padStart(14, '0')}`.slice(0, 16),
          flags: { ...(tpl.flags ?? {}), plutonium: { ...(tpl.flags?.plutonium ?? {}), isStandardDragDrop: true }, dnd5e: { ...(tpl.flags?.dnd5e ?? {}), cachedFor: `.Item.${item.id}.Activity.${actId}` } },
        }
      })
      void this.createEmbeddedDocuments('Item', datas)
    }, 0)
  }
  addItems(datas: any[]): LiveItem[] { return datas.map((d) => { const i = new LiveItem(this, d); this.map.set(i.id, i); return i }) }
  snapshot() { return JSON.stringify(Object.fromEntries(this.list().map((i) => [i.id, i.toObject()]))) }
  restore(snapshot: string) {
    const saved = JSON.parse(snapshot) as Record<string, any>
    this.map.clear()
    for (const [id, data] of Object.entries(saved)) this.map.set(id, new LiveItem(this, data))
  }
}

const operate: Operate = async (_points, run) => {
  try {
    const result = await run()
    // 和真命令的 operate 一样：命令结束时等官方「发出去不等」的写入落地。
    await settled()
    return { status: 'complete', result, changes: [] }
  } catch (error) { return { status: 'error', error: error instanceof Error ? error.message : String(error), changes: [] } }
}
const commandsOf = (actors: Record<string, LiveActor>) => createGiveCommands(operate, (id) => {
  const a = actors[id]
  if (!a) throw Error(`Actor ${id} not found`)
  return a
})

const SOURCE = 'Compendium.dnd5e.items.Item.potion0000000001'
const potion = (id: string, quantity: number, over: any = {}) => ({
  _id: id, name: '治疗药水', type: 'consumable', sort: 100,
  _stats: { compendiumSource: SOURCE },
  flags: { core: { sourceId: SOURCE }, plutonium: { source: 'XPHB', hash: 'potion' }, 'tavern-trpg': { named: true, section: '任务道具' } },
  effects: [{ _id: 'fx1', name: '自带效果', disabled: false, changes: [] }],
  system: { type: { value: 'potion' }, quantity, weight: { value: 0.5, units: 'lb' }, price: { value: 50, denomination: 'gp' }, container: null, equipped: false, attuned: false, identified: true, uses: { max: 3, spent: 0, recovery: [] }, description: { value: '<p>红色药水</p>' }, ...over },
})
const sword = (id: string, over: any = {}) => ({
  _id: id, name: '祖传长剑 +1', type: 'weapon', sort: 200,
  _stats: { compendiumSource: 'Compendium.dnd5e.items.Item.longsword000001' },
  flags: { core: { sourceId: 'Compendium.dnd5e.items.Item.longsword000001' }, plutonium: { source: 'DMG', hash: 'sword' }, 'tavern-trpg': { named: true, section: '任务道具' }, dnd5e: { advancementOrigin: 'oldclassid.adv1', advancementRoot: 'oldclassid' } },
  effects: [{ _id: 'fx2', name: '火焰', disabled: false, changes: [] }],
  system: { type: { value: 'martialM', baseItem: 'longsword' }, quantity: 1, weight: { value: 3, units: 'lb' }, container: null, equipped: true, attuned: true, prepared: 1, crew: { value: 1 }, identified: false, unidentified: { name: '未鉴定的剑', description: '<p>看不出门道</p>' }, uses: { max: 3, spent: 1, recovery: [] }, description: { value: '<p>SECRET_ORIGINAL</p>' }, damage: { base: { number: 1, denomination: 8, bonus: '4', types: ['slashing'] } }, ...over },
})
const container = (id: string, name: string, system: any = {}, children: any[] = []) => ({
  _id: id, name, type: 'container', sort: 50, flags: { 'tavern-trpg': { section: '任务道具' } }, effects: [],
  system: { quantity: 1, weight: { value: 5, units: 'lb' }, capacity: { weight: { value: 500, units: 'lb' } }, container: null, equipped: true, attuned: true, prepared: 1, currency: { pp: 0, gp: 0, ep: 0, sp: 0, cp: 0 }, properties: [], description: { value: '<p>次元袋</p>' }, ...system },
  children,
})

describe('交给…：真内核命令 previewGive / giveItems', () => {
  it('整件、一部分、多件：数量对、总数前后不变；超量、小数、0、容器拆开都拒绝', async () => {
    const source = new LiveActor('alice', '爱丽丝', [potion('p1', 5)])
    const target = new LiveActor('bonnie', '邦妮', [])
    const cmd = commandsOf({ alice: source, bonnie: target })
    // 预览不写
    const preview = await cmd.previewGive({ from: 'alice', to: 'bonnie', items: [{ itemId: 'p1' }] })
    expect(preview.status).toBe('complete')
    expect(preview.result.rows).toEqual([{ itemId: 'p1', name: '治疗药水', type: 'consumable', quantity: 5, fromBefore: 5, fromAfter: 0, toBefore: 0, toAfter: 5, merged: false, whole: true }])
    expect(source.list().map((i) => i.writes.length)).toEqual([0])
    expect(target.list()).toHaveLength(0)
    // 一部分：5 给 2
    const part = await cmd.giveItems({ from: 'alice', to: 'bonnie', items: [{ itemId: 'p1', quantity: 2 }] })
    expect(part.status).toBe('complete')
    const partResult = part.result as GiveResult
    expect(partResult.rows[0]).toMatchObject({ quantity: 2, fromBefore: 5, fromAfter: 3, whole: false })
    expect(partResult.wholeIds).toEqual([])
    expect(partResult.partialIds).toEqual(['p1'])
    expect(source.items.get('p1')?.system.quantity).toBe(3)
    expect(target.list()).toHaveLength(1)
    expect(target.list()[0]!.system.quantity).toBe(2)
    expect(target.list()[0]!.system.container).toBeNull()
    expect(partResult.mapping.p1).toBe(target.list()[0]!.id)
    // 多件（另外再拿两件）
    source.addItems([sword('s1'), potion('p2', 4)])
    const multi = await cmd.giveItems({ from: 'alice', to: 'bonnie', items: [{ itemId: 'p1' }, { itemId: 's1' }, { itemId: 'p2', quantity: 1 }] })
    expect(multi.status).toBe('complete')
    expect((multi.result as GiveResult).rows).toHaveLength(3)
    expect(source.items.get('p1')).toBeUndefined()
    expect(source.items.get('p2')?.system.quantity).toBe(3)
    expect(target.list().map((i) => [i.name, i.system.quantity]).sort()).toEqual([['治疗药水', 6], ['祖传长剑 +1', 1]])
    const total = (a: LiveActor) => a.list().reduce((n, i) => n + Number(i.system.quantity), 0)
    expect(total(source) + total(target)).toBe(10)
    // 拒绝
    for (const bad of [{ itemId: 'p2', quantity: 0 }, { itemId: 'p2', quantity: 4 }, { itemId: 'p2', quantity: 1.5 }, { itemId: 'gone' }, { itemId: 'p2', quantity: -1 }]) {
      const out = await cmd.giveItems({ from: 'alice', to: 'bonnie', items: [bad] })
      expect(out.status).toBe('error')
    }
    const csource = new LiveActor('alice', '爱丽丝', [container('bag', '次元袋')])
    const ctarget = new LiveActor('bonnie', '邦妮', [])
    const ccmd = commandsOf({ alice: csource, bonnie: ctarget })
    const split = await ccmd.giveItems({ from: 'alice', to: 'bonnie', items: [{ itemId: 'bag', quantity: 0 }] })
    expect(split.status).toBe('error')
    const same = await ccmd.giveItems({ from: 'alice', to: 'alice', items: [{ itemId: 'bag' }] })
    expect(same.status).toBe('error')
  })

  it('容器带嵌套容器、物品和钱币：全到对方那边，一件不少不重，里外关系对', async () => {
    const bag = container('bag', '次元袋', { currency: { pp: 0, gp: 12, ep: 0, sp: 3, cp: 0 } })
    const pouch = container('pouch', '小皮袋', { container: 'bag', equipped: false, attuned: false, prepared: 0, currency: { pp: 1, gp: 0, ep: 0, sp: 0, cp: 0 } })
    const ring = sword('ring', { container: 'pouch', equipped: false, attuned: false, prepared: 0 })
    const rope = { _id: 'rope', name: '麻绳', type: 'tool', flags: {}, _stats: {}, effects: [], system: { quantity: 2, weight: { value: 5, units: 'lb' }, container: 'bag', equipped: false, attuned: false, prepared: 0 } }
    const source = new LiveActor('alice', '爱丽丝', [bag, pouch, ring, rope], undefined, [{ type: 'item', id: '.Item.bag' }])
    const target = new LiveActor('bonnie', '邦妮', [], { value: 0, max: 150 })
    const cmd = commandsOf({ alice: source, bonnie: target })
    const preview = (await cmd.previewGive({ from: 'alice', to: 'bonnie', items: [{ itemId: 'bag' }] })).result
    expect(preview.containers).toEqual([{ itemId: 'bag', name: '次元袋', count: 4, hasCoins: true }])
    expect(preview.wholeIds.sort()).toEqual(['bag', 'pouch', 'ring', 'rope'])
    expect(preview.willUnequip).toBe(true)
    expect(preview.willUnattune).toBe(true)
    const out = await cmd.giveItems({ from: 'alice', to: 'bonnie', items: [{ itemId: 'bag' }, { itemId: 'ring' }] })
    expect(out.status).toBe('complete')
    const result = out.result as GiveResult
    expect(result.rows).toHaveLength(1)
    expect(result.mapping.bag && result.mapping.pouch && result.mapping.ring && result.mapping.rope).toBeTruthy()
    expect(source.list()).toHaveLength(0)
    const got = target.list()
    expect(got).toHaveLength(4)
    const byName = (name: string) => got.find((i) => i.name === name)!
    const newBag = byName('次元袋'), newPouch = byName('小皮袋'), newRing = byName('祖传长剑 +1'), newRope = byName('麻绳')
    expect(newBag.id).toBe(result.mapping.bag)
    expect(newPouch.system.container).toBe(newBag.id)
    expect(newRing.system.container).toBe(newPouch.id)
    expect(newRope.system.container).toBe(newBag.id)
    expect(newRing.system.quantity).toBe(1)
    expect(newRope.system.quantity).toBe(2)
    expect(newBag.system.currency).toEqual({ pp: 0, gp: 12, ep: 0, sp: 3, cp: 0 })
    expect(newPouch.system.currency).toEqual({ pp: 1, gp: 0, ep: 0, sp: 0, cp: 0 })
    expect(got.every((i) => (i.system.equipped ?? false) === false && (i.system.attuned ?? false) === false && (i.system.prepared ?? 0) === 0)).toBe(true)
    expect(newBag.system.container).toBeNull()
    expect(new Set(got.map((i) => i.id)).size).toBe(4)
    expect(source.system.favorites).toEqual([])
    expect(JSON.stringify(got)).not.toContain('任务道具')
    expect(JSON.stringify(got)).not.toContain('advancementOrigin')
  })

  it('装备着的一叠只给一部分：自己留下的照样装备着，不提示会卸下', async () => {
    const source = new LiveActor('alice', '爱丽丝', [sword('sw')]), target = new LiveActor('bonnie', '邦妮', [])
    await source.items.get('sw')!.update({ 'system.quantity': 3 })
    const cmd = commandsOf({ alice: source, bonnie: target }), request = { from: 'alice', to: 'bonnie', items: [{ itemId: 'sw', quantity: 1 }] }
    const preview = (await cmd.previewGive(request)).result
    expect([preview.willUnequip, preview.willUnattune]).toEqual([false, false])
    expect((await cmd.giveItems(request)).status).toBe('complete')
    expect([source.list()[0]!.system.quantity, source.list()[0]!.system.equipped]).toEqual([2, true])
  })

  it('装备着又同调的：到对方那里都没了，次数、改名、未鉴定、库引用、说明、自带效果还在', async () => {
    const source = new LiveActor('alice', '爱丽丝', [sword('sw')])
    const target = new LiveActor('bonnie', '邦妮', [])
    const cmd = commandsOf({ alice: source, bonnie: target })
    const preview = (await cmd.previewGive({ from: 'alice', to: 'bonnie', items: [{ itemId: 'sw' }] })).result
    expect(preview.willUnequip).toBe(true)
    expect(preview.willUnattune).toBe(true)
    const out = await cmd.giveItems({ from: 'alice', to: 'bonnie', items: [{ itemId: 'sw' }] })
    expect(out.status).toBe('complete')
    const item = target.list()[0]!
    expect(item.system.equipped).toBeUndefined()
    expect(item.system.attuned).toBeUndefined()
    expect(item.system.prepared).toBeUndefined()
    expect(item.system.crew?.value).toBeUndefined()
    expect(item.name).toBe('祖传长剑 +1')
    expect(item.system.quantity).toBe(1)
    expect(item.system.uses).toEqual({ max: 3, spent: 1, recovery: [] })
    expect(item.system.identified).toBe(false)
    expect(item.system.unidentified).toEqual({ name: '未鉴定的剑', description: '<p>看不出门道</p>' })
    expect(item.system.description.value).toContain('SECRET_ORIGINAL')
    expect(item.flags.plutonium).toEqual({ source: 'DMG', hash: 'sword', isStandardDragDrop: true })
    expect(item.flags['tavern-trpg'].named).toBe(true)
    expect(item.flags['tavern-trpg'].section).toBeUndefined()
    expect(item.flags.dnd5e?.advancementOrigin).toBeUndefined()
    expect(item.flags.dnd5e?.advancementRoot).toBeUndefined()
    expect(item._stats.compendiumSource).toBe('Compendium.dnd5e.items.Item.longsword000001')
    expect(item.effects).toEqual([{ _id: 'fx2', name: '火焰', disabled: false, changes: [] }])
    expect(item.sort).toBe(0)
  })

  it('并成一叠：消耗品、同一出处、同名、都在随身、次数都没用、鉴定一样才并；不然分开放', async () => {
    const mk = (sourceSpent: number, targetSpent: number, sourceId: boolean, targetId: boolean) => {
      const s = new LiveActor('alice', '爱丽丝', [potion('p1', 5, { uses: { max: 3, spent: sourceSpent, recovery: [] }, identified: sourceId })])
      const t = new LiveActor('bonnie', '邦妮', [potion('t1', 1, { uses: { max: 3, spent: targetSpent, recovery: [] }, identified: targetId })])
      return { s, t, cmd: commandsOf({ alice: s, bonnie: t }) }
    }
    // 并：给 2 加到对方那叠上
    const a = mk(0, 0, true, true)
    const merged = await a.cmd.giveItems({ from: 'alice', to: 'bonnie', items: [{ itemId: 'p1', quantity: 2 }] })
    expect(merged.status).toBe('complete')
    expect((merged.result as GiveResult).rows[0]).toMatchObject({ merged: true, toBefore: 1, toAfter: 3 })
    expect((merged.result as GiveResult).mapping.p1).toBe('t1')
    expect(a.s.items.get('p1')?.system.quantity).toBe(3)
    expect(a.t.list()).toHaveLength(1)
    expect(a.t.items.get('t1')?.system.quantity).toBe(3)
    // 整叠并：对方那叠还在，旧编号指过去
    const whole = await a.cmd.giveItems({ from: 'alice', to: 'bonnie', items: [{ itemId: 'p1' }] })
    expect(whole.status).toBe('complete')
    expect((whole.result as GiveResult).mapping.p1).toBe('t1')
    expect((whole.result as GiveResult).wholeIds).toEqual(['p1'])
    expect(a.s.list()).toHaveLength(0)
    expect(a.t.items.get('t1')?.system.quantity).toBe(6)
    // 不并：一边用过次数
    for (const cfg of [[1, 0, true, true], [0, 1, true, true], [0, 0, false, true]] as const) {
      const b = mk(cfg[0], cfg[1], cfg[2], cfg[3])
      const out = await b.cmd.giveItems({ from: 'alice', to: 'bonnie', items: [{ itemId: 'p1', quantity: 2 }] })
      expect(out.status).toBe('complete')
      const res = out.result as GiveResult
      expect(res.rows[0]).toMatchObject({ merged: false, toBefore: 0, toAfter: 2 })
      expect(res.mapping.p1).not.toBe('t1')
      expect(b.t.list()).toHaveLength(2)
      expect(b.t.items.get('t1')?.system.quantity).toBe(1)
      expect(b.t.items.get(res.mapping.p1!)?.system.quantity).toBe(2)
      expect(b.t.items.get(res.mapping.p1!)?.system.uses.spent).toBe(cfg[0])
    }
  })


  it('库里来的物品（带作者编号）：打普通拖放标记后能交，容器里的也过；附带法术跟着走、源删了齐走', async () => {
    const castAct = (id: string, uuid: string) => ({ _id: id, type: 'cast', name: '施法', spell: { uuid } })
    const staff = {
      _id: 'staff1', name: 'Staff of Fire', type: 'weapon', sort: 300,
      flags: { plutonium: { propDroppable: 'item', source: 'DMG', hash: 'staff-of-fire' } }, _stats: {}, effects: [],
      system: {
        quantity: 1, weight: { value: 4, units: 'lb' }, container: null, equipped: true, attuned: true, attunement: 'required', identified: true,
        uses: { max: 10, spent: 0, recovery: [{ period: 'dawn', type: 'recoverAll' }] },
        activities: { cast1: castAct('cast1', 'spell:fireball'), cast2: castAct('cast2', 'spell:burning') },
      },
    }
    const cached = (id: string, ownerId: string, actId: string, name: string) => ({
      _id: id, name, type: 'spell', flags: { dnd5e: { cachedFor: `.Item.${ownerId}.Activity.${actId}` }, plutonium: { propDroppable: 'spell', source: 'XPHB', hash: name.toLowerCase() } }, _stats: {}, effects: [],
      system: { level: 3, uses: { max: 0, spent: 0, recovery: [] } },
    })
    const source = new LiveActor('alice', '爱丽丝', [staff, cached('spFire', 'staff1', 'cast1', 'Fireball'), cached('spBurning', 'staff1', 'cast2', 'Burning Hands')])
    const target = new LiveActor('bonnie', '邦妮', [])
    target.spellTemplates = {
      'spell:fireball': { name: 'Fireball', type: 'spell', flags: { plutonium: { propDroppable: 'spell', source: 'XPHB', hash: 'fireball' } }, system: { level: 3 } },
      'spell:burning': { name: 'Burning Hands', type: 'spell', flags: { plutonium: { propDroppable: 'spell', source: 'XPHB', hash: 'burning-hands' } }, system: { level: 1 } },
    }
    const cmd = commandsOf({ alice: source, bonnie: target })
    const out = await cmd.giveItems({ from: 'alice', to: 'bonnie', items: [{ itemId: 'staff1' }] })
    expect(out.status).toBe('complete')
    expect(source.list()).toHaveLength(0)
    const got = target.list()
    const newStaff = got.find((i) => i.type === 'weapon')!
    expect(newStaff).toBeTruthy()
    expect(newStaff.flags.plutonium.isStandardDragDrop).toBe(true)
    const spells = got.filter((i) => i.type === 'spell')
    expect(spells.map((i) => i.name).sort()).toEqual(['Burning Hands', 'Fireball'])
    expect(spells.every((i) => String(i.flags.dnd5e?.cachedFor).startsWith(`.Item.${newStaff.id}.Activity.`))).toBe(true)
    expect(got).toHaveLength(3)
    // 容器里的库物品也过
    const bag = container('bag', '次元袋', {}, [])
    const potionInBag = { ...potion('p1', 1), system: { ...potion('p1', 1).system, container: 'bag' } }
    const cs = new LiveActor('carol', '卡罗', [bag, potionInBag])
    const ct = new LiveActor('dave', '戴夫', [])
    const cout = await commandsOf({ carol: cs, dave: ct }).giveItems({ from: 'carol', to: 'dave', items: [{ itemId: 'bag' }] })
    expect(cout.status).toBe('complete')
    expect(ct.list().map((i) => i.name)).toHaveLength(2)
    expect(ct.list().map((i) => i.name)).toEqual(expect.arrayContaining(['治疗药水', '次元袋']))
    expect(ct.list().every((i) => i.flags.plutonium?.isStandardDragDrop === true)).toBe(true)
  })
  it('队伍、NPC、敌人两两互给走同一个函数，结果一致', async () => {
    const cases = [['party', 'npc'], ['npc', 'enemy'], ['enemy', 'party']] as const
    const results: unknown[] = []
    for (const [fromCat, toCat] of cases) {
      const from = new LiveActor(fromCat, fromCat, [sword('sw'), potion('p1', 5), container('bag', '次元袋', { currency: { pp: 0, gp: 2, ep: 0, sp: 0, cp: 0 } })])
      const to = new LiveActor(toCat, toCat, [], { value: 10, max: 150 })
      const cmd = commandsOf({ [fromCat]: from, [toCat]: to })
      const req: GiveRequest = { from: fromCat, to: toCat, items: [{ itemId: 'sw' }, { itemId: 'p1', quantity: 2 }, { itemId: 'bag' }] }
      const preview = (await cmd.previewGive(req)).result
      const out = await cmd.giveItems(req)
      expect(out.status).toBe('complete')
      const got = to.list().map((i) => ({ name: i.name, qty: i.system.quantity, equipped: i.system.equipped ?? null, attuned: i.system.attuned ?? null, container: i.system.container === null ? null : 'inside' })).sort((a, b) => a.name.localeCompare(b.name))
      const shared = { ...preview, from: { id: 'from', name: 'from' }, to: { id: 'to', name: 'to' } }
      results.push({ shared, got, left: from.list().map((i) => [i.name, i.system.quantity]).sort(), mappingKeys: Object.keys((out.result as GiveResult).mapping).sort() })
    }
    expect(results[1]).toEqual(results[0])
    expect(results[2]).toEqual(results[0])
  })

  it('中途失败：目标已建出一半后源删除报错，存档层把两边都退回写之前', async () => {
    const source = new LiveActor('alice', '爱丽丝', [potion('p1', 5)])
    const target = new LiveActor('bonnie', '邦妮', [])
    // 直接在真命令上让「原主人删除」失败，确认命令报错且两边确实被碰了一半（再由存档层整批退回验证）
    ;(source.items.get('p1') as LiveItem).failDelete = true
    const cmd = commandsOf({ alice: source, bonnie: target })
    const out = await cmd.giveItems({ from: 'alice', to: 'bonnie', items: [{ itemId: 'p1' }] })
    expect(out.status).toBe('error')
    expect(out.error).toContain('删不掉')
    expect(target.list()).toHaveLength(1)
    // 存档层（actMany）的退回合同已在 people-act-many.test.ts 用真存档服务验证；这里验证同一请求失败不改原主人
    expect(source.items.get('p1')?.system.quantity).toBe(5)
    // 另起一份：目标建不出来时两边不动
    const s2 = new LiveActor('alice', '爱丽丝', [potion('p1', 5)])
    const t2 = new LiveActor('bonnie', '邦妮', [])
    ;(t2 as any).failCreate = true
    const before = [s2.snapshot(), t2.snapshot()]
    const cmd2 = commandsOf({ alice: s2, bonnie: t2 })
    const out2 = await cmd2.giveItems({ from: 'alice', to: 'bonnie', items: [{ itemId: 'p1' }] })
    expect(out2.status).toBe('error')
    expect([s2.snapshot(), t2.snapshot()]).toEqual(before)
  })

  it('存档层 actMany：目标已建出来、源删除失败时，两边和存档都退回写之前', async () => withDb(async (db) => {
    const { campaign, clock } = await setup(db)
    await campaign.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: '交给失败退回' })
    const saves = new KernelSaveService({ db, campaign, rules: makeRegistry(), now: clock, checkRefs: async () => [] })
    await saves.bind(OWNER.ownerKey, kernelCampaignSchema.parse({
      rule: 'dnd5e2014', kernelVersion: 1, library: defaultCampaignLibrary('dnd5e2014', 'cn'),
      actors: [{ id: 'alice', name: '爱丽丝', state: {} }, { id: 'bonnie', name: '邦妮', state: {} }],
    }))
    const source = new LiveActor('alice', '爱丽丝', [potion('p1', 5)])
    const target = new LiveActor('bonnie', '邦妮', [])
    ;(source.items.get('p1') as LiveItem).failDelete = true
    const before = [source.snapshot(), target.snapshot()], beforeKernel = await saves.read(OWNER.ownerKey)
    const live = { alice: source, bonnie: target }
    const cmd = commandsOf(live)
    let calls = 0
    const runtime = {
      session: async () => ({ session: { call: async (fn: string, ...args: any[]) => {
        if (fn === 'presentActorIds') return ['alice', 'bonnie']
        if (fn === 'giveItems') { calls++; return cmd.giveItems(args[0]) }
        throw Error(`不认识的命令：${fn}`)
      } } }),
      restore: async (_key: string, id: string, saved: unknown) => {
        if (!saved) return
        if (id === 'alice') source.restore(before[0]!)
        if (id === 'bonnie') target.restore(before[1]!)
      },
    } as unknown as KernelRuntime
    const people = new KernelPeople({ runtime, saves })
    const out = await people.giveItems(OWNER.ownerKey, { from: 'alice', to: 'bonnie', items: [{ itemId: 'p1' }] })
    expect(calls).toBe(1)
    expect(out.outcome.status).toBe('error')
    expect(out.kernel).toBeNull()
    expect([source.snapshot(), target.snapshot()]).toEqual(before)
    expect(await saves.read(OWNER.ownerKey)).toEqual(beforeKernel)
  }))
})

describe('同一个计算函数：预览与真写结果一致', () => {
  it('runGive 预览不改人物，真写结果逐项等于预览（整件 / 部分 / 容器 / 并叠）', async () => {
    const mk = () => ({
      a: new LiveActor('alice', '爱丽丝', [potion('p1', 5), sword('sw'), container('bag', '次元袋', { currency: { pp: 0, gp: 3, ep: 0, sp: 0, cp: 0 } }), { _id: 'rope', name: '麻绳', type: 'tool', flags: {}, _stats: {}, effects: [], system: { quantity: 1, weight: { value: 1, units: 'lb' }, container: 'bag', equipped: false } }]),
      b: new LiveActor('bonnie', '邦妮', [potion('t1', 1)], { value: 20, max: 50 }),
    })
    const f = mk()
    const req: GiveRequest = { from: 'alice', to: 'bonnie', items: [{ itemId: 'p1', quantity: 2 }, { itemId: 'sw' }, { itemId: 'bag' }] }
    const preview = await runGive(req, (id) => (id === 'alice' ? f.a : id === 'bonnie' ? f.b : undefined), false)
    expect(f.a.log).toEqual([])
    expect(f.b.log).toEqual([])
    const result = await runGive(req, (id) => (id === 'alice' ? f.a : id === 'bonnie' ? f.b : undefined), true) as GiveResult
    expect({ ...result, mapping: undefined }).toEqual({ ...preview, mapping: undefined })
    expect(result.mapping.p1).toBe('t1')
    expect(f.b.items.get('t1')?.system.quantity).toBe(3)
    expect(f.a.items.get('p1')?.system.quantity).toBe(3)
    expect(f.b.system.attributes.encumbrance.value).toBe(20)
  })
})
