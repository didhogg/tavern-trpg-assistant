// 树拖放的纯判断（设计 C2 / D05 M2-6）：落点三分区 + 能不能放 + 放下去做什么。界面只画指示线、提示和幽灵胶囊。
import type { SceneData } from '../../core/map/data'
import { canSetParent, descendantsOf, effectiveParents } from '../../core/map/tree'
import { siblingParentOf } from '../../core/map/tree-rows'
import { LOOSE_ID } from './tree-model'

export type Zone = 'before' | 'into' | 'after'
/** 上 25% / 中 50% / 下 25%。 */
export function zoneOf(offsetY: number, height: number): Zone {
  if (height <= 0) return 'into'
  const r = offsetY / height
  return r < 0.25 ? 'before' : r > 0.75 ? 'after' : 'into'
}

export type DropTarget = { kind: 'scene'; id: string; atlas: string } | { kind: 'atlas'; id: string }
export type DropPlan =
  | { ok: true; op: 'parent'; parent: string | null; zone: Zone }
  | { ok: true; op: 'atlas'; atlas: string; withChildren: number }
  | { ok: false; why: string }

export const WHY_OTHER_ATLAS = '拖到目标地图集名称上即可移入该集'
export const WHY_LOOSE = '不能拖回「未归类」'
export const WHY_SAME_ATLAS = '已经在这个地图集里'

export interface DropCtx {
  dragId: string
  dragAtlas: string
  /** 某个集里的图（未归类 = LOOSE_ID）。 */
  scenesOf: (atlas: string) => readonly SceneData[]
}

export function planDrop(ctx: DropCtx, target: DropTarget, zone: Zone): DropPlan {
  const mine = ctx.scenesOf(ctx.dragAtlas)
  if (target.kind === 'atlas') {
    if (target.id === LOOSE_ID) return { ok: false, why: WHY_LOOSE }
    if (target.id === ctx.dragAtlas) return { ok: false, why: WHY_SAME_ATLAS }
    return { ok: true, op: 'atlas', atlas: target.id, withChildren: descendantsOf(mine, ctx.dragId).size }
  }
  if (target.atlas !== ctx.dragAtlas) return { ok: false, why: WHY_OTHER_ATLAS }
  if (target.id === ctx.dragId) return { ok: false, why: '就是这张图自己' }
  if (zone === 'into') {
    if (descendantsOf(mine, ctx.dragId).has(target.id)) return { ok: false, why: '不能挂到自己的子地图下' }
    if ((effectiveParents(mine).get(ctx.dragId) ?? null) === target.id) return { ok: false, why: '已经是它的子地图' }
    if (!canSetParent(mine, ctx.dragId, target.id)) return { ok: false, why: '不能挂到自己的子地图下' }
    return { ok: true, op: 'parent', parent: target.id, zone }
  }
  const r = siblingParentOf(mine, ctx.dragId, target.id)
  if ('why' in r) return { ok: false, why: r.why === '不能挂到自己的下级下面' ? '不能挂到自己的子地图下' : r.why }
  return { ok: true, op: 'parent', parent: r.parent, zone }
}
