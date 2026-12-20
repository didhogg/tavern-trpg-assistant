// 同一层的几份瓦片 / 视频底图的整理（P8-5B0，设计 §4.3 / §4.4）：重叠顺序、拆开成另一层、并进一层、旧数据里误挂成「数据」的改当底图。纯函数，只交回新的地图段。
//   存法没有新字段：每份底图 = 一条挂在这一层的底图用途（SourceUse as = base）；重叠顺序（0 = 最上面）记在这条用途的子层设置 order 上。
//   关系只按来源编号 / 图 / 层级编号存，改文件名、复制、存回地图库、导出再导入都不会断。
import { levelsOf, mapBlockOf, pluginFlags, backgroundOf, playerImageOf } from './data'
import { versionsOf } from './versions'
import { patchSource, settingOf, useKeyOf, type SourceDoc } from './sources/records'
import { baseKindOf } from './sources/registry'
import type { SourceUse } from './sources/types'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

export interface BaseUseRef { source: string; use: string }
/** 一层上全部的底图用途（顶层来源，不含工程的依赖）。 */
export function baseUsesOn(sources: readonly SourceDoc[], scene: string, level: string): Array<{ source: SourceDoc; use: SourceUse }> {
  return sources.filter((s) => !s.parent).flatMap((s) => s.uses.filter((u) => u.as === 'base' && u.scene === scene && u.level === level).map((u) => ({ source: s, use: u })))
}
/** 顺序：有 order 的按 order；没有的排在后面，保持来源在存档里的先后。 */
export function orderedBases(sources: readonly SourceDoc[], scene: string, level: string, itemOf: (s: SourceDoc) => string): SourceDoc[] {
  const rows = baseUsesOn(sources, scene, level).map(({ source, use }, i) => ({ source, i, order: settingOf(source, itemOf(source), useKeyOf(use)).order }))
  return rows.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.i - b.i).map((r) => r.source)
}

/** 一层上的一份底图（reader = 来源的读取器登记名；图片底图写 'image'）。 */
export interface BaseMember { name: string; reader: string }
/**
 * 同一层的底图能不能放在一起：按画布「实际能画几份」判断（MapCanvas.load：瓦片包按重叠顺序全画；在线瓦片服务、视频、地理栅格影像、图片底图每层只画一份，
 * 同层再放别的 = 其中一份会被悄悄忽略）。导入预览、拆开 / 并入、旧数据改底图、往已有层追加底图共用这一条；不能放 = 交回原因，写入之前就拒绝。
 * 只有离线的瓦片包（PMTiles、瓦片目录）能几份叠在一层。
 */
export function combineBlocker(members: readonly BaseMember[]): string | null {
  if (members.length < 2) return null
  const label = (m: BaseMember): string | null => (m.reader === 'image' ? '图片底图' : m.reader === 'video' ? '视频' : m.reader === 'tiles' ? '在线瓦片服务' : baseKindOf(m.reader) === 'raster' ? '地理栅格影像' : null)
  const one = members.find((m) => label(m))
  if (!one) return null
  const others = members.filter((m) => m !== one)
  return `「${one.name}」是${label(one)}，一层只能放它一份，不能和${others.map((o) => `「${o.name}」`).join('、')}叠在同一层（画布一次只画一份${label(one)}，另一份会被忽略）；请放成不同的层`
}

const listOf = (raw: unknown): SourceDoc[] => (isObject(raw) && Array.isArray(raw.sources) ? raw.sources as SourceDoc[] : [])

/** 重叠时谁在上：按给定顺序（来源编号，下标 0 在最上面）写 order。给的必须正好是这一层现有的底图。 */
export function setBaseOrder(raw: unknown, scene: string, level: string, order: readonly string[], itemOf: (s: SourceDoc) => string): Doc {
  const here = baseUsesOn(listOf(raw), scene, level)
  if (order.length !== here.length || !order.every((id) => here.some((h) => h.source.id === id)) || new Set(order).size !== order.length) throw new Error('排序里的底图和这一层现有的对不上')
  let next = isObject(raw) ? raw : {}
  for (const [i, id] of order.entries()) {
    next = patchSource(next, id, (s) => {
      const use = s.uses.find((u) => u.as === 'base' && u.scene === scene && u.level === level)!
      const item = itemOf(s)
      return { ...s, uses: s.uses.map((u) => (u === use ? { ...u, view: { ...(u.view ?? {}), [item]: { ...(u.view?.[item] ?? {}), order: i } } } : u)) }
    })
  }
  return next
}

/**
 * 把一份底图加进一层的顺序里：目标层现有的几份先按它们现在的先后（没写 order 的排在写了的后面、保持存档先后）排好，
 * 新的一份插在第 at 位（0 = 最上面；超过就是最下面），然后整层按 0、1、2… 重写 order。
 * 不这样做的话，目标层原来没写 order 的底图会被「写了 order 的新成员」排到下面（没写 = 排最后）。
 */
function insertInOrder(raw: unknown, source: string, to: { scene: string; level: string }, at: number, itemOf: (s: SourceDoc) => string): Doc {
  const ids = orderedBases(listOf(raw), to.scene, to.level, itemOf).map((x) => x.id).filter((id) => id !== source)
  ids.splice(Math.max(0, Math.min(at, ids.length)), 0, source)
  return setBaseOrder(raw, to.scene, to.level, ids, itemOf)
}

/** 把一份底图的用途换到另一层（拆开成新的一层 / 并进别的层）。from 这一层上那条底图用途改指 to；order 给了 = 插在目标层的这一位（目标层原有的先规范成 0、1、2…），不给 = 去掉（单独一份不需要顺序）。 */
export function moveBase(raw: unknown, source: string, from: { scene: string; level: string }, to: { scene: string; level: string }, itemOf: (s: SourceDoc) => string, order?: number): Doc {
  const moved = patchSource(raw, source, (s) => {
    const use = s.uses.find((u) => u.as === 'base' && u.scene === from.scene && u.level === from.level)
    if (!use) throw new Error(`「${s.name}」不在这一层上`)
    if (s.uses.some((u) => u !== use && u.as === 'base' && u.scene === to.scene && u.level === to.level)) throw new Error(`「${s.name}」已经在目标这一层上了`)
    const item = itemOf(s)
    const view = { ...(use.view ?? {}) }
    const own = { ...(view[item] ?? {}) }
    delete own.order
    if (Object.keys(own).length) view[item] = own; else delete view[item]
    const next: SourceUse = { as: 'base', scene: to.scene, level: to.level, ...(Object.keys(view).length ? { view } : {}) }
    return { ...s, uses: s.uses.map((u) => (u === use ? next : u)) }
  })
  return order === undefined ? moved : insertInOrder(moved, source, to, order, itemOf)
}

/** 旧数据里误挂成「数据」的底图来源（原用途能核实 = 读取器登记它能当底图）：这条数据用途改成同一层的底图用途。order 给了 = 插在这一层的这一位（原有的先规范顺序）。 */
export function dataUseToBase(raw: unknown, source: string, at: { scene: string; level: string }, itemOf: (s: SourceDoc) => string, order?: number): Doc {
  const changed = patchSource(raw, source, (s) => {
    const use = s.uses.find((u) => u.as === 'data' && u.scene === at.scene && (u.level ?? null) === at.level)
    if (!use) throw new Error(`「${s.name}」不是挂在这一层上的数据`)
    if (s.uses.some((u) => u.as === 'base' && u.scene === at.scene && u.level === at.level)) throw new Error(`「${s.name}」已经是这一层的底图了`)
    const { view: _drop, part: _part, ...rest } = use
    return { ...s, uses: s.uses.map((u) => (u === use ? { ...rest, as: 'base' as const, scene: at.scene, level: at.level } : u)) }
  })
  return order === undefined ? changed : insertInOrder(changed, source, at, order, itemOf)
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
  if (versionsOf(lv).length) out.push('几个版本')
  // 位置依据是读底图自己的头 / 数据范围自动算出来的（拆开时新层沿用同一份）不算用户的内容；手动对齐过的才算「对齐设置」，不能随着腾空的层一起丢
  if (flags.georef != null && !(isObject(flags.georef) && ['tiles', 'gdal', 'data-extent'].includes(String(flags.georef.source)))) out.push('对齐设置')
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
