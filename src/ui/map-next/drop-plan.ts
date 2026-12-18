// 树拖放的纯判断（设计 C2 / D05 M2-6，P8-4 A2 修订）：落点三分区 + 能不能放 + 放下去做什么。界面只画指示线、提示和幽灵胶囊。
//   拖什么：地图 / 地图集 / 楼层。手动顺序下，地图行上 / 下 25% = 同级精确插入，中 50% = 成为子地图；
//   按名称或搜索时不画横线（提示说明为什么），中 50% 和拖到集名照常。
import type { SceneData } from '../../core/map/data'
import { siblingsUnder } from '../../core/map/order'
import { canSetParent, descendantsOf, effectiveParents, type SortMode } from '../../core/map/tree'
import { LOOSE_ID } from './tree-model'

export type Zone = 'before' | 'into' | 'after'
/** 上 25% / 中 50% / 下 25%。 */
export function zoneOf(offsetY: number, height: number): Zone {
  if (height <= 0) return 'into'
  const r = offsetY / height
  return r < 0.25 ? 'before' : r > 0.75 ? 'after' : 'into'
}
/** 集行没有「中 50%」：上半 = 之前，下半 = 之后。 */
export const halfOf = (offsetY: number, height: number): 'before' | 'after' => (height > 0 && offsetY / height >= 0.5 ? 'after' : 'before')

export type DropTarget = { kind: 'scene'; id: string; atlas: string } | { kind: 'atlas'; id: string }
export type DropPlan =
  | { ok: true; op: 'place'; parent: string | null; before: string | null; zone: 'before' | 'after'; hint: string }
  | { ok: true; op: 'into'; parent: string; zone: 'into'; hint: string }
  | { ok: true; op: 'atlas'; atlas: string; withChildren: number; hint: '' }
  /** soft = 不是错，只是这个位置现在放不了（按名称 / 搜索 / 原地）：不画红色禁放。 */
  | { ok: false; why: string; soft?: boolean }

export const WHY_OTHER_ATLAS = '拖到目标地图集名称上即可移入该集'
export const WHY_LOOSE = '不能拖回「未归类」'
export const WHY_SAME_ATLAS = '已经在这个地图集里'
export const WHY_NAME_ORDER = '按名称排列中，只能挂成子地图或移到其他集'
export const WHY_SEARCHING = '搜索时不能调整顺序，清空搜索后再拖'
export const WHY_HERE = '已经在这个位置'

export interface DropCtx {
  dragId: string
  dragAtlas: string
  /** 某个集里的图（未归类 = LOOSE_ID）。 */
  scenesOf: (atlas: string) => readonly SceneData[]
  /** 现在怎么排；不给 = 按名称（旧调用方）。 */
  order?: SortMode
  /** 搜索框有字。 */
  searching?: boolean
}

export function planDrop(ctx: DropCtx, target: DropTarget, zone: Zone): DropPlan {
  const mine = ctx.scenesOf(ctx.dragAtlas)
  if (target.kind === 'atlas') {
    if (target.id === LOOSE_ID) return { ok: false, why: WHY_LOOSE }
    if (target.id === ctx.dragAtlas) return { ok: false, why: WHY_SAME_ATLAS }
    return { ok: true, op: 'atlas', atlas: target.id, withChildren: descendantsOf(mine, ctx.dragId).size, hint: '' }
  }
  if (target.atlas !== ctx.dragAtlas) return { ok: false, why: WHY_OTHER_ATLAS }
  if (target.id === ctx.dragId) return { ok: false, why: '就是这张图自己' }
  const name = mine.find((s) => s._id === target.id)?.name ?? ''
  if (zone === 'into') {
    if (descendantsOf(mine, ctx.dragId).has(target.id)) return { ok: false, why: '不能挂到自己的子地图下' }
    if ((effectiveParents(mine).get(ctx.dragId) ?? null) === target.id) return { ok: false, why: '已经是它的子地图', soft: true }
    if (!canSetParent(mine, ctx.dragId, target.id)) return { ok: false, why: '不能挂到自己的子地图下' }
    return { ok: true, op: 'into', parent: target.id, zone, hint: `成为「${name}」的子地图` }
  }
  if (ctx.searching) return { ok: false, why: WHY_SEARCHING, soft: true }
  if ((ctx.order ?? 'name') === 'name') return { ok: false, why: WHY_NAME_ORDER, soft: true }
  const parent = effectiveParents(mine).get(target.id) ?? null
  if (!canSetParent(mine, ctx.dragId, parent)) return { ok: false, why: '不能挂到自己的子地图下' }
  // 放在目标同级之前 / 之后：算「放在谁之前」（去掉被拖的这张后）
  const rest = siblingsUnder(mine, parent).filter((s) => s._id !== ctx.dragId)
  const at = rest.findIndex((s) => s._id === target.id)
  const before = zone === 'before' ? target.id : rest[at + 1]?._id ?? null
  const cur = siblingsUnder(mine, parent)
  const same = (effectiveParents(mine).get(ctx.dragId) ?? null) === parent && cur.findIndex((s) => s._id === ctx.dragId) === (before === null ? cur.length - 1 : rest.findIndex((s) => s._id === before))
  if (same) return { ok: false, why: WHY_HERE, soft: true }
  return { ok: true, op: 'place', parent, before, zone, hint: `放在「${name}」${zone === 'before' ? '之前' : '之后'}` }
}

// ───────── 地图集（集行没有「中 50%」）─────────
export type AtlasDropPlan = { ok: true; before: string | null; zone: 'before' | 'after'; hint: string } | { ok: false; why: string; soft?: boolean }
export function planAtlasDrop(ctx: { dragId: string; atlases: ReadonlyArray<{ id: string; name: string }>; order: SortMode; searching: boolean }, targetId: string, zone: 'before' | 'after'): AtlasDropPlan {
  if (targetId === LOOSE_ID) return { ok: false, why: '不能放到「未归类」旁边' }
  if (targetId === ctx.dragId) return { ok: false, why: '就是这个集自己' }
  if (ctx.searching) return { ok: false, why: WHY_SEARCHING, soft: true }
  if (ctx.order === 'name') return { ok: false, why: '按名称排列中，先切到手动顺序再调地图集的先后', soft: true }
  const ids = ctx.atlases.map((a) => a.id)
  const rest = ids.filter((x) => x !== ctx.dragId)
  const at = rest.indexOf(targetId)
  if (at < 0) return { ok: false, why: '目标地图集不在列表里' }
  const before = zone === 'before' ? targetId : rest[at + 1] ?? null
  const to = before === null ? rest.length : rest.indexOf(before)
  if (ids.indexOf(ctx.dragId) === to) return { ok: false, why: WHY_HERE, soft: true }
  const name = ctx.atlases.find((a) => a.id === targetId)?.name ?? ''
  return { ok: true, before, zone, hint: `放在集「${name}」${zone === 'before' ? '之前' : '之后'}` }
}

// ───────── 楼层：同一张图里调高低（松手即写）；拖到别的地图行上 = 打开「搬到其他地图」确认窗，不直接写 ─────────
export type LevelDropPlan =
  | { ok: true; op: 'order'; order: string[]; zone: 'before' | 'after'; hint: string }
  | { ok: true; op: 'move'; scene: string; hint: string }
  | { ok: false; why: string; soft?: boolean }
export type LevelTarget = { kind: 'level'; scene: string; id: string } | { kind: 'scene'; id: string } | { kind: 'atlas'; id: string }
export function planLevelDrop(ctx: { scene: string; level: string; sceneName: string; levelName: string; levels: ReadonlyArray<{ id: string; name: string }>; nameOf: (scene: string) => string }, target: LevelTarget, zone: Zone): LevelDropPlan {
  if (target.kind === 'atlas') return { ok: false, why: '楼层要拖到某张地图上才能搬过去' }
  if (target.kind === 'level' && target.scene === ctx.scene) {
    if (target.id === ctx.level) return { ok: false, why: '就是这一层自己' }
    const z = zone === 'after' ? 'after' : 'before'
    const rest = ctx.levels.map((l) => l.id).filter((x) => x !== ctx.level)
    const at = rest.indexOf(target.id)
    if (at < 0) return { ok: false, why: '目标楼层不在这张图里' }
    const order = [...rest.slice(0, z === 'before' ? at : at + 1), ctx.level, ...rest.slice(z === 'before' ? at : at + 1)]
    if (order.every((x, i) => x === ctx.levels[i]!.id)) return { ok: false, why: WHY_HERE, soft: true }
    return { ok: true, op: 'order', order, zone: z, hint: `放在「${ctx.levels.find((l) => l.id === target.id)?.name ?? ''}」${z === 'before' ? '之前' : '之后'}` }
  }
  const scene = target.kind === 'level' ? target.scene : target.id
  if (scene === ctx.scene) return { ok: false, why: '已经在这张图里', soft: true }
  return { ok: true, op: 'move', scene, hint: `搬到「${ctx.nameOf(scene)}」…（松手后确认）` }
}
