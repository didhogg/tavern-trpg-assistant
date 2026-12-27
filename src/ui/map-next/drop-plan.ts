// 地图树里把一行挪到另一行：算什么、写什么字、为什么不行（稿 §5.8.4）。拖动、「移到…」都从这里取，纯函数，不写。
//   看的是完整的树（tree-model.ts），不是看得见的几行；先后只在手动顺序、没在搜索时能排。
import type { SortMode } from '../../core/map/tree'
import { LOOSE_ID, abovesOf, everyNode, kidsOf, type MapNode } from './tree-model'

export type MapMove =
  /** 一张图：放到哪个集、哪张图下面、谁前面。folder = 放在最外层时，进哪个章节（或就是那个集）。 */
  | { do: 'scene'; id: string; atlas: string; parent: string | null; before: string | null; folder?: string; /** 换集，又带着几张子地图：先问带不带走。 */ ask: number }
  | { do: 'atlas'; id: string; before: string | null }
  /** 中间文件夹：放进哪个集或文件夹、谁前面。 */
  | { do: 'folder'; id: string; folder: string; before: string | null }
  | { do: 'floors'; scene: string; order: string[] }
  /** 楼层搬到别的图：只打开确认窗。 */
  | { do: 'level'; scene: string; level: string; to: string }
export type MapPlan = { ok: true; hint: string; move: MapMove; into?: true } | { ok: false; why: string; soft?: true }
type Zone = 'before' | 'into' | 'after'

const no = (why: string, soft = false): MapPlan => ({ ok: false, why, ...(soft ? { soft: true as const } : {}) })
export const HERE = '已经在这里了', SELF = '不能放进自己里面', BY_NAME = '按名称排列中，只能放进去', SEARCHING = '搜索时不能排先后，清空后再拖', TO_LOOSE = '不能拖回「未归类」'
/** 拖着 src 的时候，over 中间那一段算不算「放进去」。 */
export const takes = (src: MapNode, over: MapNode): boolean => (over.kind === 'scene' ? src.kind === 'scene' || src.kind === 'level' : over.kind === 'atlas' || over.kind === 'chapter' || over.kind === 'empty' ? src.kind === 'scene' || (src.kind === 'chapter' && over.id !== LOOSE_ID) : false)
/** 和它排在一起的。 */
export const peers = (n: MapNode, roots: readonly MapNode[]): readonly MapNode[] => (n.up?.kids ?? roots).filter((k) => k.kind === n.kind && k.id !== LOOSE_ID)
const nextOf = (n: MapNode, roots: readonly MapNode[]): MapNode | null => { const l = peers(n, roots); return l[l.indexOf(n) + 1] ?? null }

export function planMove(c: { order: SortMode; searching: boolean; roots: readonly MapNode[] }, src: MapNode, over: MapNode, zone: Zone): MapPlan {
  if (src === over) return no('就是它自己', true)
  const side = zone === 'before' ? '之前' : '之后', before = zone === 'before' ? over : nextOf(over, c.roots), same = before === src || (src.up === over.up && before === nextOf(src, c.roots))
  if (src.kind === 'atlas') {
    if (over.kind !== 'atlas') return no('地图集只能放在别的地图集之前或之后')
    if (over.id === LOOSE_ID) return no('不能放到「未归类」旁边')
    if (c.searching) return no(SEARCHING, true)
    if (c.order === 'name') return no('按名称排列中，先切到手动顺序', true)
    return same ? no(HERE, true) : { ok: true, hint: `放在「${over.name}」${side}`, move: { do: 'atlas', id: src.id, before: before?.id ?? null } }
  }
  if (src.kind === 'level') {
    if (over.kind === 'level' && over.scene === src.scene) {
      if (c.searching) return no(SEARCHING, true)
      if (same) return no(HERE, true)
      const rest = peers(src, c.roots).filter((l) => l !== src).map((l) => l.id), at = before ? rest.indexOf(before.id) : rest.length
      return { ok: true, hint: `放在「${over.name}」${side}`, move: { do: 'floors', scene: src.scene!, order: [...rest.slice(0, at), src.id, ...rest.slice(at)] } }
    }
    const to = over.kind === 'scene' ? over : over.scene ? abovesOf(over).find((n) => n.kind === 'scene')! : null
    if (!to) return no('楼层要拖到某张地图上才能搬过去')
    return to.id === src.scene ? no('已经在这张图里', true) : { ok: true, into: true, hint: `搬到「${to.name}」…（松手后确认）`, move: { do: 'level', scene: src.scene!, level: src.id, to: to.id } }
  }
  if (src.kind === 'chapter') {
    if (over === src || abovesOf(over).includes(src)) return no(SELF)
    if (over.atlas === LOOSE_ID) return no(TO_LOOSE)
    const box = over.kind === 'empty' ? over.up! : over
    if (over.kind === 'chapter' && zone !== 'into') {
      if (c.searching) return no(SEARCHING, true)
      if (c.order === 'name') return no(BY_NAME, true)
      if (same) return no(HERE, true)
      return { ok: true, hint: `放在「${over.name}」${side}`, move: { do: 'folder', id: src.id, folder: over.up!.id, before: before?.id ?? null } }
    }
    if (over.kind === 'atlas' && zone !== 'into') return no('不能变成最外层的地图集')
    if (box.kind !== 'atlas' && box.kind !== 'chapter') return no('文件夹要拖到地图集或文件夹上')
    return src.up === box ? no(HERE, true) : { ok: true, into: true, hint: `放进「${box.name}」里面`, move: { do: 'folder', id: src.id, folder: box.id, before: null } }
  }
  if (src.kind !== 'scene') return no('这一行不能拖')
  // ───── 一张图 ─────
  const ask = over.atlas === src.atlas ? 0 : kidsOf(src), move = (at: Pick<Extract<MapMove, { do: 'scene' }>, 'parent' | 'before' | 'folder'>): MapMove => ({ do: 'scene', id: src.id, atlas: over.atlas, ask, ...at })
  if (over.atlas === LOOSE_ID && src.atlas !== LOOSE_ID) return no(TO_LOOSE)
  if (over.kind === 'atlas' || over.kind === 'chapter' || over.kind === 'empty') {
    const box = over.kind === 'empty' ? over.up! : over
    if (src.up === box) return no(HERE, true)
    return { ok: true, into: true, hint: box.atlas !== src.atlas ? `移到「${box.name}」` : box.kind === 'chapter' ? `放进「${box.name}」里面` : `放到「${box.name}」的最外层`, move: move({ parent: null, before: null, ...(box.id === LOOSE_ID ? {} : { folder: box.id }) }) }
  }
  if (over.kind !== 'scene') return no('地图要拖到地图或地图集上')
  if (abovesOf(over).includes(src)) return no(SELF)
  if (zone === 'into') return src.up === over ? no('已经是它的子地图', true) : { ok: true, hint: `成为「${over.name}」的子地图`, move: move({ parent: over.id, before: null }) }
  if (c.searching) return no(SEARCHING, true)
  if (c.order === 'name') return no(BY_NAME, true)
  if (same) return no(HERE, true)
  const up = over.up!, top = up.kind !== 'scene'
  return { ok: true, hint: `放在「${over.name}」${side}`, move: move({ parent: top ? null : up.id, before: before?.id ?? null, ...(top && up.id !== LOOSE_ID ? { folder: up.id } : {}) }) }
}

// ───── 移到…（稿 §5.8.7）：选地图集、章节 = 放在它的最外层；选地图 = 成为它的子地图 ─────
export interface MapChoice { key: string; label: string; depth: number; icon: string; here?: boolean; why?: string; node: MapNode }
export function moveChoices(roots: readonly MapNode[], src: MapNode): MapChoice[] {
  return everyNode(roots).flatMap((n) => {
    if ((n.kind !== 'atlas' && n.kind !== 'chapter' && n.kind !== 'scene') || (n.atlas === LOOSE_ID && src.atlas !== LOOSE_ID)) return []
    if (src.kind === 'chapter' && (n.kind === 'scene' || n.atlas === LOOSE_ID)) return []
    return [{ key: n.key, label: n.name, depth: n.depth, icon: n.kind === 'scene' ? 'map-trifold' : 'folder-simple', node: n, ...(n === src.up ? { here: true } : n === src || abovesOf(n).includes(src) ? { why: SELF } : {}) }]
  })
}
