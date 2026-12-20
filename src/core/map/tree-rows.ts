// 地图树每一行要显示的事实（P8-3 B1，设计 v6 D05 / §5.2 / §5.3 C2）：只做计算，界面只排版。
//   ① 一张图的状态（G5）：有底图 / 仅数据（没有底图、有数据）/ 空白（都没有）；缺少原版的图不在场景里，另由 missingPlaceOf 交位置。
//   ② 份数：和地图设置「文件与数据」同一个内容目录（content/catalog.ts）——每层下有几行，整张图共用有几行。
//   ③ 搜索：树里过滤，命中的图连同它的上级一起留下（自动展开路径）。
//   ④ 拖到一行上方 / 下方 = 移到和它同一级：交回新上级，或说清为什么不行（拖放和 [⋯] 菜单用同一个判断）。
import type { MapCatalog } from './content/catalog'
import { isBlank, MAP_FLAG, type MapView, type SceneData } from './data'
import { atlasOfFolder } from './atlas'
import { canSetParent, effectiveParents } from './tree'

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** 有底图 / 仅数据 / 空白。 */
export type SceneState = 'base' | 'data' | 'blank'

export interface SceneRowFacts {
  state: SceneState
  /** 整张图共用的份数（0 = 没有整图数据，树里不出这一行）。 */
  whole: number
  /** 每层的份数：层级编号 → 「文件与数据」里这一层下面有几行（底图、玩家版、数据都算一份）。 */
  levels: Map<string, number>
}

/** 一张图在树里的状态与份数。目录还没有（图刚建好）时按「没有数据」算。 */
export function sceneRowFacts(scene: SceneData, catalog: MapCatalog | null): SceneRowFacts {
  const groups = catalog?.groups ?? []
  const levels = new Map<string, number>()
  let whole = 0
  for (const g of groups) { if (g.level === null) whole = g.entries.length; else levels.set(g.level, g.entries.length) }
  const hasData = groups.some((g) => g.entries.some((e) => e.role === 'data'))
  // 来源记录里挂在某一层上的底图（瓦片、视频：没有图片地址，不在 level.background 里）也算有底图
  const sourceBase = groups.some((g) => g.level !== null && g.entries.some((e) => e.role === 'base' && !!e.source))
  // 官方场景里有图块（纯图块场景，没有背景图）也不算空白图
  const hasTiles = Array.isArray((scene as { tiles?: unknown }).tiles) && ((scene as { tiles?: unknown[] }).tiles?.length ?? 0) > 0
  return { state: !isBlank(scene) || sourceBase || hasTiles ? 'base' : hasData ? 'data' : 'blank', whole, levels }
}

/** 树里搜图名：hits = 名字里有这几个字的图；keep = 命中的图和它们的全部上级（树只留这些、并展开）。空字 = null（不过滤）。 */
export function treeMatches(scenes: readonly SceneData[], text: string): { hits: Set<string>; keep: Set<string> } | null {
  const q = text.trim().toLowerCase()
  if (!q) return null
  const parents = effectiveParents(scenes)
  const hits = new Set(scenes.filter((s) => s.name.toLowerCase().includes(q)).map((s) => s._id))
  const keep = new Set<string>()
  for (const id of hits) { let cur: string | null = id; while (cur && !keep.has(cur)) { keep.add(cur); cur = parents.get(cur) ?? null } }
  return { hits, keep }
}

/**
 * 缺少原版的图排在哪里（驾驶员 12-16 定：不改存档）。存档里只记了它的编号、版本和名字；集和上级在书架原版里，原版不在就不知道。
 * 本战役改过它的集 / 上级（修改记录里有）→ 用改过的；没改过 → atlas = undefined（不知道原来在哪个集，界面放当前集末尾并写明）。
 */
export interface MissingPlace { atlas: string | null | undefined; parent: string | null }
export function missingPlaceOf(view: MapView, scenePatch: unknown): MissingPlace {
  const d = isObject(scenePatch) ? scenePatch : {}
  const atlas = typeof d.folder === 'string' ? atlasOfFolder(view, d.folder) ?? undefined : d.folder === null ? null : undefined
  const flags = isObject(d.flags) && isObject(d.flags[MAP_FLAG]) ? d.flags[MAP_FLAG] : {}
  const parent = typeof flags.parent === 'string' && flags.parent ? flags.parent : null
  return { atlas, parent }
}

/**
 * 拖到 target 这一行的上方 / 下方 = 移到和它同一级（同一个上级）。scenes = 它们所在的那个地图集的图。
 * 同一级里仍按名字排（精确落位等 P8-4 的重排，驾驶员 12-16 定）。已经在这一级、自己、挂到自己下级下面 = 不行。
 */
export function siblingParentOf(scenes: readonly SceneData[], id: string, target: string): { parent: string | null } | { why: string } {
  if (id === target) return { why: '就是这张图自己' }
  if (!scenes.some((s) => s._id === id) || !scenes.some((s) => s._id === target)) return { why: '不在同一个地图集' }
  const parents = effectiveParents(scenes)
  const parent = parents.get(target) ?? null
  if ((parents.get(id) ?? null) === parent) return { why: '已经在这一级' }
  if (!canSetParent(scenes, id, parent)) return { why: '不能挂到自己的下级下面' }
  return { parent }
}
