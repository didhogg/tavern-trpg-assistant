// 第5批：物品从一张人物卡交给另一张人物卡（界面叫「交给…」）。
// 规则只在这里：previewGive 只算不写，giveItems 真写，两者共用 planGive；
// 真写走官方 Item5e.createWithContents（新编号、keepId: true 建到对方身上）、_onDropResetData、delete({ deleteContents: true })。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */
import type { ActorGetter, Operate } from './commands-items'
import { markStandardDragDrop } from './commands-level'

const g = globalThis as any

export interface GiveEntry { itemId: string; quantity?: number | null }
export interface GiveRequest { from: string; to: string; items: GiveEntry[] }
export interface GiveRow {
  itemId: string; name: string; type: string; quantity: number
  fromBefore: number; fromAfter: number; toBefore: number; toAfter: number
  merged: boolean; whole: boolean
}
export interface GiveContainerInfo { itemId: string; name: string; count: number; hasCoins: boolean }
export interface GiveWeight { unit: string | null; before: number; after: number; max: number | null; over: boolean }
export interface GivePreview {
  from: { id: string; name: string }
  to: { id: string; name: string }
  rows: GiveRow[]
  /** 整件交出的旧编号（含容器里每一件；这些的笔记和关联跟着走）。 */
  wholeIds: string[]
  /** 只给一部分、留在原来那叠上的旧编号。 */
  partialIds: string[]
  willUnequip: boolean
  willUnattune: boolean
  containers: GiveContainerInfo[]
  weight: GiveWeight
}
export interface GiveResult extends GivePreview { /** 旧编号 → 对方那件的编号（含容器里每一件；并进去的指向对方那叠）。 */ mapping: Record<string, string> }

interface PlanRow {
  item: any; itemId: string; name: string; type: string; quantity: number
  fromBefore: number; fromAfter: number; whole: boolean
  mergeWith: any | null; toBefore: number; toAfter: number
  descendants: any[]
}
interface Plan {
  from: any; to: any; rows: PlanRow[]; wholeIds: string[]; partialIds: string[]; containers: GiveContainerInfo[]
  willUnequip: boolean; willUnattune: boolean; weight: GiveWeight; preview: GivePreview
}

const itemsOf = (a: any): any[] => [...(a?.items ?? [])]
const round2 = (n: number): number => Math.round(n * 100) / 100
const num = (v: unknown, fallback = 0): number => { const n = Number(v); return Number.isFinite(n) ? n : fallback }
const isContainer = (item: any): boolean => item?.type === 'container'
const childrenOf = (a: any, id: string): any[] => itemsOf(a).filter((i: any) => i?.system?.container === id)
/** 容器里的每一件（含嵌套，先父后子，和官方 createWithContents 的次序一致）。 */
function descendantsOf(a: any, id: string, seen = new Set<string>()): any[] {
  const out: any[] = []
  if (seen.has(id)) return out
  seen.add(id)
  for (const child of childrenOf(a, id)) {
    out.push(child)
    if (isContainer(child)) out.push(...descendantsOf(a, String(child.id), seen))
  }
  return out
}

const dropSourceOf = (item: any): string | null => item?._stats?.compendiumSource ?? item?.flags?.core?.sourceId ?? null
const indexedSourceOf = (item: any): string | null => item?._stats?.compendiumSource ?? item?.flags?.dnd5e?.sourceId ?? null
const usesSpent = (item: any): boolean => num(item?.system?.uses?.spent) > 0
const identifiedOf = (item: any): boolean => item?.system?.identified !== false
/** 照官方 _onDropStackConsumables，再加一条：两边都没用掉次数、鉴定状态一样才并。 */
function stackTarget(to: any, item: any): any | null {
  const source = dropSourceOf(item)
  if (item?.type !== 'consumable' || !source) return null
  const similar = itemsOf(to).find((i: any) => indexedSourceOf(i) === source && (i.system?.container ?? null) === null && i.name === item.name) ?? null
  if (!similar || similar.type !== 'consumable') return null
  if (usesSpent(similar) || usesSpent(item) || identifiedOf(similar) !== identifiedOf(item)) return null
  return similar
}

/** 一件物品重多少（称不出 / 没写 = 0）。真内核用官方 totalWeightIn；测试里的轻文档按同样的口径算。 */
function weightIn(a: any, item: any, unit: string, seen = new Set<string>()): number {
  const sys = item?.system ?? {}
  if (typeof sys.totalWeightIn === 'function') {
    const got = num(sys.totalWeightIn(unit))
    if (Number.isFinite(got)) return got
  }
  const own = num(sys.weight?.value)
  if (!isContainer(item)) return own * Math.max(1, num(sys.quantity, 1))
  const props = sys.properties
  const weightless = typeof props?.has === 'function' ? props.has('weightlessContents') : Array.isArray(props) ? props.includes('weightlessContents') : false
  const id = String(item.id)
  if (weightless || seen.has(id)) return own
  seen.add(id)
  let total = own
  for (const child of childrenOf(a, id)) total += weightIn(a, child, unit, seen)
  const coins = Object.values(sys.currency ?? {}).reduce<number>((n, v) => n + Math.max(num(v), 0), 0)
  if (coins && g.game?.settings?.get?.('dnd5e', 'currencyWeight')) {
    const per = num(g.CONFIG?.DND5E?.encumbrance?.currencyPerWeight?.imperial, 50)
    if (per > 0) total += coins / per
  }
  return total
}

function planGive(request: GiveRequest, from: any, to: any): Plan {
  if (!request || !Array.isArray(request.items) || !request.items.length) throw Error('请先选要交出的物品')
  if (!from) throw Error('找不到交出物品的人物')
  if (!to) throw Error('找不到要交给的人物')
  if (from.id === to.id) throw Error('不能把物品交给自己')
  const byId = new Map(itemsOf(from).map((i: any) => [String(i.id), i]))
  const seen = new Set<string>()
  const chosen: Array<{ item: any; quantity: number }> = []
  for (const entry of request.items) {
    const id = String(entry?.itemId ?? '')
    if (!id || seen.has(id)) continue
    seen.add(id)
    const item = byId.get(id)
    if (!item) throw Error('找不到要交出的物品')
    if (!('container' in (item.system ?? {}))) throw Error(`「${item.name}」不能交给别人`)
    const current = num(item.system?.quantity, 1)
    if (!Number.isInteger(current) || current < 1) throw Error(`「${item.name}」的数量不对`)
    const quantity = entry.quantity == null ? current : entry.quantity
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > current) throw Error(`「${item.name}」的数量要在 1 到 ${current} 之间`)
    if (item.type === 'container' && quantity !== current) throw Error('容器不能拆开交')
    chosen.push({ item, quantity })
  }
  // 同时选了容器和它里面的东西：只按容器搬一次
  const underChosen = (item: any): boolean => {
    const guard = new Set<string>()
    let parent = item?.system?.container ? String(item.system.container) : ''
    while (parent && !guard.has(parent)) {
      if (seen.has(parent)) return true
      guard.add(parent)
      parent = byId.get(parent)?.system?.container ? String(byId.get(parent)!.system.container) : ''
    }
    return false
  }
  const roots = chosen.filter(({ item }) => !underChosen(item))
  const targetQty = new Map<string, number>()
  const rows: PlanRow[] = roots.map(({ item, quantity }) => {
    const fromBefore = num(item.system.quantity, 1)
    const whole = quantity === fromBefore
    const descendants = isContainer(item) ? descendantsOf(from, String(item.id)) : []
    const mergeWith = stackTarget(to, item)
    const mergeId = mergeWith ? String(mergeWith.id) : ''
    const toBefore = mergeWith ? targetQty.get(mergeId) ?? Math.max(1, num(mergeWith.system?.quantity, 1)) : 0
    if (mergeWith) targetQty.set(mergeId, toBefore + quantity)
    return {
      item, itemId: String(item.id), name: String(item.name ?? ''), type: String(item.type ?? ''), quantity, fromBefore, fromAfter: fromBefore - quantity,
      whole, mergeWith, toBefore, toAfter: mergeWith ? toBefore + quantity : quantity, descendants,
    }
  })
  const wholeIds: string[] = [], partialIds: string[] = []
  let willUnequip = false, willUnattune = false
  for (const row of rows) {
    // 只给一部分：留下的那叠装备、同调都不变，不提示
    const moved = row.whole ? [row.item, ...row.descendants] : []
    for (const item of moved) {
      if (item.system?.equipped) willUnequip = true
      if (item.system?.attuned) willUnattune = true
    }
    if (row.whole) { wholeIds.push(row.itemId); for (const d of row.descendants) wholeIds.push(String(d.id)) }
    else partialIds.push(row.itemId)
  }
  const containers: GiveContainerInfo[] = rows.filter(r => isContainer(r.item)).map((row) => {
    const all = [row.item, ...row.descendants]
    return {
      itemId: row.itemId, name: row.name,
      count: row.descendants.reduce((n, d) => n + Math.max(1, num(d.system?.quantity, 1)), 0),
      hasCoins: all.some((i: any) => isContainer(i) && Object.values(i.system?.currency ?? {}).some((v: unknown) => num(v) > 0)),
    }
  })
  const unit = roots[0]?.item?.system?.weight?.units ? String(roots[0].item.system.weight.units) : null
  const weightUnit = unit ?? 'lb'
  let delta = 0
  for (const row of rows) delta += row.whole ? weightIn(from, row.item, weightUnit) : num(row.item.system?.weight?.value) * row.quantity
  const enc = to.system?.attributes?.encumbrance
  const before = round2(num(enc?.value))
  const maxRaw = num(enc?.max, NaN)
  const max = Number.isFinite(maxRaw) ? round2(maxRaw) : null
  const after = round2(before + delta)
  const weight: GiveWeight = { unit, before, after, max, over: max !== null && after > max }
  const preview: GivePreview = {
    from: { id: String(from.id), name: String(from.name ?? '') },
    to: { id: String(to.id), name: String(to.name ?? '') },
    rows: rows.map(r => ({ itemId: r.itemId, name: r.name, type: r.type, quantity: r.quantity, fromBefore: r.fromBefore, fromAfter: r.fromAfter, toBefore: r.toBefore, toAfter: r.toAfter, merged: !!r.mergeWith, whole: r.whole })),
    wholeIds, partialIds, willUnequip, willUnattune, containers, weight,
  }
  return { from, to, rows, wholeIds, partialIds, containers, willUnequip, willUnattune, weight, preview }
}

const newId = (): string => typeof g.foundry?.utils?.randomID === 'function'
  ? String(g.foundry.utils.randomID())
  : Math.random().toString(36).slice(2).padEnd(16, '0').slice(0, 16)

/** 预览和真正写入共用的唯一入口：apply = false 只交回算好的结果，true 才按同一份计划真写。 */
export async function runGive(request: GiveRequest, resolve: (id: string) => any, apply = false): Promise<GivePreview | GiveResult> {
  const from = resolve(request?.from), to = resolve(request?.to)
  const plan = planGive(request, from, to)
  if (!apply) return plan.preview
  const Item5e = g.CONFIG?.Item?.documentClass ?? g.Item5e
  if (typeof Item5e?.createWithContents !== 'function') throw Error('官方 Item5e.createWithContents 不可用')
  const sheet = to.sheet
  if (typeof sheet?._onDropResetData !== 'function') throw Error('收到物品的人物没有官方人物表单实例')
  const mapping: Record<string, string> = {}
  for (const row of plan.rows) {
    if (row.mergeWith) {
      await row.mergeWith.update({ 'system.quantity': row.toAfter })
      mapping[row.itemId] = String(row.mergeWith.id)
    } else {
      const transformAll = async (sourceItem: any, options: any) => {
        const data = typeof sourceItem?.toObject === 'function' ? sourceItem.toObject() : structuredClone(sourceItem)
        const oldId = String(data._id ?? sourceItem?.id ?? '')
        data._id = newId()
        // 不带过去：排序、自定义分组、指回原主人（职业 / 种族 / 背景给的）的编号；收藏和置顶在人物身上，删除时官方会清掉收藏
        delete data.sort
        if (data.flags?.['tavern-trpg']) delete data.flags['tavern-trpg'].section
        if (data.flags?.dnd5e) { delete data.flags.dnd5e.advancementOrigin; delete data.flags.dnd5e.advancementRoot }
        sheet._onDropResetData({}, data)
        if (num(options?.depth) === 0 && data.system) data.system.quantity = row.quantity
        // 作者导入器的拖放钩子会拦下带作者编号的物品再次创建：交给对方的是普通拖放。
        const marked = markStandardDragDrop(data)
        mapping[oldId] = marked._id
        return marked
      }
      const toCreate = await Item5e.createWithContents([row.item], { keepId: true, transformAll })
      if (!Array.isArray(toCreate) || !toCreate.length) throw Error(`没能把「${row.name}」交出去`)
      await to.createEmbeddedDocuments('Item', toCreate, { keepId: true })
    }
    if (row.whole) await row.item.delete({ deleteContents: true })
    else await row.item.update({ 'system.quantity': row.fromAfter })
  }
  // 实际结果要和计划一致（和钱币一样：有出入就报错，让存档层把两边退回）
  const finalQty = new Map<string, number>()
  for (const row of plan.rows) {
    if (row.fromAfter > 0) {
      const still = from.items.get(row.itemId)
      if (!still || num(still.system?.quantity) !== row.fromAfter) throw Error('交出后原主人的数量不对')
    } else if (from.items.get(row.itemId)) throw Error('交出后原主人的物品还在')
    const id = mapping[row.itemId]
    if (!id) throw Error('交出的物品编号不完整')
    finalQty.set(id, row.toAfter)
  }
  for (const [id, qty] of finalQty) {
    const got = to.items.get(id)
    if (!got || Math.max(1, num(got.system?.quantity, 1)) !== qty) throw Error('交到新主人那里后数量不对')
  }
  if (plan.wholeIds.some(id => !mapping[id]) || plan.partialIds.some(id => !mapping[id])) throw Error('交出的物品编号不完整')
  return { ...plan.preview, mapping } as GiveResult
}

export function createGiveCommands(operate: Operate, actor: ActorGetter) {
  const resolve = (id: string): any => actor(id)
  return {
    previewGive: (request: GiveRequest) => operate([], () => runGive(request, resolve, false)),
    giveItems: (request: GiveRequest) => operate([], () => runGive(request, resolve, true), [...new Set([request.from, request.to])]),
  }
}
