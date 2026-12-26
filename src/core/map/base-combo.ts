// 同一层的几份瓦片 / 视频底图的整理（P8-5B0，设计 §4.3 / §4.4）：重叠顺序、拆开成另一层、并进一层、旧数据里误挂成「数据」的改当底图。纯函数，只交回新的地图段。
//   每份底图 = 挂在这一层的底图用途（SourceUse as = base）里的一个底图子层：一份文件可以有好几张（uMap 的底图和叠加层、WMTS）。
//   重叠顺序（0 = 最上面）、是谁的备用（backupOf）记在这个子层的设置上。界面、画布都从 basePartsOn 问，不自己翻用途。
//   关系只按来源编号 / 图 / 层级编号存，改文件名、复制、存回地图库、导出再导入都不会断。
import { levelsOf, mapBlockOf, pluginFlags, backgroundOf, playerImageOf } from './data'
import { versionsOf } from './versions'
import { patchSource, settingOf, useKeyOf, type SourceDoc } from './sources/records'
import type { LayerSetting, SourceUse } from './sources/types'
import { layerPrefix } from './layer-scene'
import { AUTO_GEOREFS } from './content/map-space'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

/** 一份来源里有哪几个底图子层（作者的上下次序）；只有一张的也可以直接给它的编号。 */
export type BaseItems = (s: SourceDoc) => string | readonly string[]
const itemsOf = (f: BaseItems, s: SourceDoc): readonly string[] => { const v = f(s); return typeof v === 'string' ? [v] : v }
/** 一层上全部的底图用途（顶层来源，不含工程的依赖）。 */
export function baseUsesOn(sources: readonly SourceDoc[], scene: string, level: string): Array<{ source: SourceDoc; use: SourceUse }> {
  return sources.filter((s) => !s.parent).flatMap((s) => s.uses.filter((u) => u.as === 'base' && u.scene === scene && u.level === level).map((u) => ({ source: s, use: u })))
}
/**
 * 这一层现有的一张底图。身份 = 来源编号 + 用在哪 + 来源里的子层（id，和对象图层同一种写法 sourceLayerId）；
 * key = 在这一层里指它的短写：来源只有一张底图时就是来源编号，好几张时是「来源#子层」（和导入计划同一种写法）。
 */
export interface BasePart { id: string; key: string; source: SourceDoc; use: SourceUse; item: string; order?: number; /** 它是哪一张（key）的备用。 */ backupOf?: string }
const keyOf = (s: SourceDoc, item: string, items: readonly string[]): string => (items.length > 1 ? `${s.id}#${item}` : s.id)
/** 这一层现有的全部底图，最上面在前；去掉了的不算。备用指的那张不在这一层了（被删、被换掉、绕成圈、指着自己）= 当没写，它重新成为正常底图。 */
export function basePartsOn(sources: readonly SourceDoc[], scene: string, level: string, items: BaseItems): BasePart[] {
  const rows = baseUsesOn(sources, scene, level).flatMap(({ source, use }) => {
    const all = itemsOf(items, source), mine = use.part && all.includes(use.part) ? [use.part] : all
    return mine.map((item) => { const set = settingOf(source, item, useKeyOf(use)); return { set, part: { id: layerPrefix(source.id, use) + encodeURIComponent(item), key: keyOf(source, item, all), source, use, item, ...(typeof set.order === 'number' ? { order: set.order } : {}) } as BasePart } }).filter((x) => !x.set.removed)
  })
  const at = (b: { source: string; item: string }): BasePart | undefined => rows.find((r) => r.part.source.id === b.source && r.part.item === b.item)?.part
  for (const r of rows) {
    const to = r.set.backupOf && at(r.set.backupOf)
    // 只认一层：备用的备用、互相备用都不算
    if (to && to !== r.part && !settingOf(to.source, to.item, useKeyOf(to.use)).backupOf) r.part.backupOf = to.key
  }
  return rows.map((r, i) => ({ p: r.part, i })).sort((a, b) => (a.p.order ?? Infinity) - (b.p.order ?? Infinity) || a.i - b.i).map((x) => x.p)
}
/** 顺序：有 order 的按 order；没有的排在后面，保持来源在存档里的先后。 */
export const orderedBases = (sources: readonly SourceDoc[], scene: string, level: string, items: BaseItems): SourceDoc[] => [...new Map(basePartsOn(sources, scene, level, items).map((p) => [p.source.id, p.source])).values()]

const listOf = (raw: unknown): SourceDoc[] => (isObject(raw) && Array.isArray(raw.sources) ? raw.sources as SourceDoc[] : [])
/** 改一张底图的子层设置；改完一项都不剩就去掉。 */
export function patchBase(raw: unknown, part: Pick<BasePart, 'item'> & { source: { id: string }; use: SourceUse }, change: Partial<LayerSetting>): Doc {
  const uk = useKeyOf(part.use)
  return patchSource(raw, part.source.id, (s) => ({ ...s, uses: s.uses.map((u) => {
    if (useKeyOf(u) !== uk) return u
    const view = { ...(u.view ?? {}) }, own: Record<string, unknown> = { ...(view[part.item] ?? {}), ...change }
    for (const k of Object.keys(own)) if (own[k] === undefined) delete own[k]
    if (Object.keys(own).length) view[part.item] = own as LayerSetting; else delete view[part.item]
    const { view: _v, ...rest } = u
    return Object.keys(view).length ? { ...rest, view } : rest
  }) }))
}

/** 重叠时谁在上：按给定顺序（下标 0 在最上面）写 order。给的必须正好是这一层现有的底图（备用的不参加，跟着它备的那张）。 */
export function setBaseOrder(raw: unknown, scene: string, level: string, order: readonly string[], items: BaseItems): Doc {
  const here = basePartsOn(listOf(raw), scene, level, items), shown = here.filter((p) => !p.backupOf)
  if (order.length !== shown.length || !order.every((k) => shown.some((h) => h.key === k)) || new Set(order).size !== order.length) throw new Error('排序里的底图和这一层现有的对不上')
  return order.reduce<Doc>((next, k, i) => patchBase(next, shown.find((h) => h.key === k)!, { order: i }), isObject(raw) ? raw : {})
}

/**
 * 把一份底图加进一层的顺序里：目标层现有的几份先按它们现在的先后（没写 order 的排在写了的后面、保持存档先后）排好，
 * 新的一份插在第 at 位（0 = 最上面；超过就是最下面），然后整层按 0、1、2… 重写 order。
 * 不这样做的话，目标层原来没写 order 的底图会被「写了 order 的新成员」排到下面（没写 = 排最后）。
 */
export function insertInOrder(raw: unknown, key: string, to: { scene: string; level: string }, at: number, items: BaseItems): Doc {
  const keys = basePartsOn(listOf(raw), to.scene, to.level, items).filter((p) => !p.backupOf).map((x) => x.key).filter((k) => k !== key)
  keys.splice(Math.max(0, Math.min(at, keys.length)), 0, key)
  return setBaseOrder(raw, to.scene, to.level, keys, items)
}

/** 从这一层拿掉一张底图：同一份文件里还有别的底图、或这份文件在这里还有别的用处 = 只记「去掉」；这处用途一张底图都不剩 = 整处用途去掉。 */
export function dropBase(raw: unknown, part: BasePart, items: BaseItems): Doc {
  const others = basePartsOn(listOf(raw), part.use.scene!, part.use.level!, items).some((p) => p.source.id === part.source.id && p.item !== part.item)
  if (others) return patchBase(raw, part, { removed: true, purged: true, order: undefined, backupOf: undefined })
  const uk = useKeyOf(part.use), sources: SourceDoc[] = []
  for (const s of listOf(raw)) {
    if (s.id !== part.source.id) { sources.push(s); continue }
    const uses = s.uses.filter((u) => useKeyOf(u) !== uk)
    if (uses.length) sources.push({ ...s, uses })
  }
  return { ...(isObject(raw) ? raw : {}), sources }
}
/**
 * 一份文件里几套底图换一套画。换下的那套是别人的备用时（本地底图的链接备用），换上的是另一张图：连本地那份一起收起，不混着画；
 * 换回来的那套原来备着谁（设置里记着），把那一张一起请回来。
 */
export function pickPart(raw: unknown, now: BasePart, item: string, items: BaseItems): Doc {
  const { scene, level } = { scene: now.use.scene!, level: now.use.level! }, hide = { removed: true, purged: true, order: undefined }, show = { removed: undefined, purged: undefined }
  const main = now.backupOf ? basePartsOn(listOf(raw), scene, level, items).find((p) => p.key === now.backupOf) : undefined
  const to = settingOf(now.source, item, useKeyOf(now.use)).backupOf
  let out = patchBase(patchBase(raw, { ...now, item }, { ...show, ...(now.order !== undefined ? { order: now.order } : {}) }), now, hide)
  if (main) out = patchBase(out, main, hide)
  const back = to && baseUsesOn(listOf(out), scene, level).find((x) => x.source.id === to.source)
  return back ? patchBase(out, { item: to.item, source: back.source, use: back.use }, show) : out
}
/**
 * 换掉一张底图：next 已经挂在这一层上了，接替 old 的位置（old 是谁的备用，next 就接着当谁的备用）。same = 比过内容、是同一张图（old 留作备用），否则 old 拿掉；old 自己原来的备用一起拿掉。
 */
export function replaceBase(raw: unknown, old: BasePart, next: { source: string; item: string }, same: boolean, items: BaseItems): Doc {
  const { scene, level } = { scene: old.use.scene!, level: old.use.level! }
  const now = (): BasePart[] => basePartsOn(listOf(out), scene, level, items)
  let out = raw as Doc
  if (old.backupOf) {
    const main = now().find((p) => p.key === old.backupOf), mine = now().find((p) => p.source.id === next.source && p.item === next.item), was = now().find((p) => p.key === old.key)
    if (!mine) throw new Error('新的底图没挂到这一层上')
    if (main) { out = patchBase(out, mine, { backupOf: { source: main.source.id, item: main.item }, order: undefined }); return was ? dropBase(out, was, items) : out }
  }
  const place = now().filter((p) => !p.backupOf).findIndex((p) => p.key === old.key)
  for (const b of now().filter((p) => p.backupOf === old.key)) out = dropBase(out, b, items)
  const mine = now().find((p) => p.source.id === next.source && p.item === next.item)
  if (!mine) throw new Error('新的底图没挂到这一层上')
  out = insertInOrder(out, mine.key, { scene, level }, Math.max(0, place), items)
  const was = now().find((p) => p.source.id === old.source.id && p.item === old.item)
  if (was) out = same ? patchBase(out, was, { backupOf: { source: next.source, item: next.item }, order: undefined }) : dropBase(out, was, items)
  const left = now().filter((p) => !p.backupOf)
  // 只剩一张又没有备用：不需要顺序
  return left.length === 1 && now().length === 1 ? patchBase(out, left[0]!, { order: undefined }) : setBaseOrder(out, scene, level, left.map((p) => p.key), items)
}

/** 把一张底图换到另一层（拆开成新的一层 / 并进别的层）。order 给了 = 插在目标层的这一位（目标层原有的先规范成 0、1、2…），不给 = 去掉（单独一份不需要顺序）。 */
export function moveBase(raw: unknown, key: string, from: { scene: string; level: string }, to: { scene: string; level: string }, items: BaseItems, order?: number): Doc {
  const part = basePartsOn(listOf(raw), from.scene, from.level, items).find((p) => p.key === key)
  const name = part?.source.name ?? listOf(raw).find((s) => s.id === key)?.name ?? key
  if (!part) throw new Error(`「${name}」不在这一层上`)
  const all = itemsOf(items, part.source), uk = useKeyOf(part.use)
  const there = basePartsOn(listOf(raw), to.scene, to.level, items)
  if (there.some((p) => p.source.id === part.source.id && p.item === part.item)) throw new Error(`「${name}」已经在目标这一层上了`)
  // 它的备用跟着走
  const tail = basePartsOn(listOf(raw), from.scene, from.level, items).filter((p) => p.backupOf === key)
  const own: Record<string, unknown> = { ...(part.use.view?.[part.item] ?? {}) }
  delete own.order; delete own.backupOf
  let next = patchSource(raw, part.source.id, (s) => {
    const existing = s.uses.find((u) => u.as === 'base' && u.scene === to.scene && u.level === to.level)
    // 同一份来源里没搬走的那几张，在新的一处都记「去掉」
    const view: Record<string, LayerSetting> = existing ? { ...(existing.view ?? {}) } : Object.fromEntries(all.filter((i) => i !== part.item).map((i) => [i, { removed: true, purged: true }]))
    if (Object.keys(own).length) view[part.item] = own as LayerSetting; else delete view[part.item]
    const was = s.uses.find((u) => useKeyOf(u) === uk)?.origin, origin = was && to.scene !== from.scene ? 'attachment' as const : was
    const moved: SourceUse = { as: 'base', scene: to.scene, level: to.level, ...(origin ? { origin } : {}), ...(Object.keys(view).length ? { view } : {}) }
    const stay = basePartsOn([s], from.scene, from.level, items).some((p) => p.item !== part.item)
    const uses = existing ? s.uses.map((u) => (u === existing ? moved : u)) : stay ? [...s.uses, moved] : s.uses.map((u) => (useKeyOf(u) === uk ? moved : u))
    return { ...s, uses: existing && !stay ? uses.filter((u) => useKeyOf(u) !== uk) : uses }
  })
  if (all.length > 1) { const still = listOf(next).find((s) => s.id === part.source.id)?.uses.find((u) => useKeyOf(u) === uk); if (still) next = patchBase(next, { item: part.item, source: part.source, use: still }, { removed: true, purged: true, order: undefined }) }
  for (const b of tail) next = moveBase(next, b.key, from, to, items)
  if (order !== undefined) next = insertInOrder(next, key, to, order, items)
  for (const b of tail) { const p = basePartsOn(listOf(next), to.scene, to.level, items).find((x) => x.key === b.key); if (p) next = patchBase(next, p, { backupOf: { source: part.source.id, item: part.item }, order: undefined }) }
  return next
}

/** 旧数据里误挂成「数据」的底图来源（原用途能核实 = 读取器登记它能当底图）：这条数据用途改成同一层的底图用途。order 给了 = 插在这一层的这一位（原有的先规范顺序）。 */
export function dataUseToBase(raw: unknown, source: string, at: { scene: string; level: string }, items: BaseItems, order?: number): Doc {
  const changed = patchSource(raw, source, (s) => {
    const use = s.uses.find((u) => u.as === 'data' && u.scene === at.scene && (u.level ?? null) === at.level)
    if (!use) throw new Error(`「${s.name}」不是挂在这一层上的数据`)
    if (s.uses.some((u) => u.as === 'base' && u.scene === at.scene && u.level === at.level)) throw new Error(`「${s.name}」已经是这一层的底图了`)
    const { view: _drop, part: _part, ...rest } = use
    return { ...s, uses: s.uses.map((u) => (u === use ? { ...rest, as: 'base' as const, scene: at.scene, level: at.level } : u)) }
  })
  const key = basePartsOn(listOf(changed), at.scene, at.level, items).find((p) => p.source.id === source)?.key ?? source
  return order === undefined ? changed : insertInOrder(changed, key, at, order, items)
}

/**
 * 这一层上还留着什么（并入后判断原层能不能去掉）：只要还有任何一样就不能删——图片 / 瓦片底图、玩家版、几个版本、对齐设置、
 * 场景物件（墙、灯、棋子…，官方 level 或 levels 含这一层）、手画 / 要素图层、位置、挂在这一层的任何来源用途（含笔记）。
 * 空的 = 返回空数组。写成「留着什么」而不是 true / false，给提示用。
 */
export function levelLeftovers(raw: unknown, scene: string, level: string): string[] {
  const { block } = mapBlockOf(raw)
  const sc = block.scenes.find((x) => isObject(x) && x._id === scene) as Doc | undefined
  const lv = sc ? levelsOf(sc as never).find((l) => l._id === level) : undefined
  if (!sc || !lv) return []
  const out: string[] = []
  const flags = pluginFlags(lv)
  if (backgroundOf(lv)) out.push('底图图片')
  if (isObject(flags.tiles)) out.push('瓦片底图')
  if (playerImageOf(lv)) out.push('玩家版')
  if (versionsOf(lv).length >= 2) out.push('几个版本')
  // 位置依据是读底图自己的头 / 数据范围自动算出来的（拆开时新层沿用同一份）不算用户的内容；手动对齐过的才算「对齐设置」，不能随着腾空的层一起丢
  if (flags.georef != null && !(isObject(flags.georef) && AUTO_GEOREFS.includes(String(flags.georef.source)))) out.push('对齐设置')
  for (const [k, v] of Object.entries(sc)) {
    if (k === 'levels' || !Array.isArray(v)) continue
    if (v.some((o) => isObject(o) && (o.level === level || (Array.isArray(o.levels) && o.levels.includes(level))))) out.push(`场景物件（${k}）`)
  }
  const on = (x: unknown): boolean => isObject(x) && x.scene === scene && x.level === level
  if (block.layers.some(on)) out.push('手画 / 要素图层')
  if (block.positions.some(on)) out.push('位置')
  if (listOf(raw).some((s) => s.uses.some((u) => u.scene === scene && u.level === level))) out.push('来源用途')
  return out
}
