// 左栏【要素】里场景物件的那些行（单元 3A，设计 §2）：分类、墙的小类、逐条列。画在左栏那一棵树里（树只画看得见的行）。
//   显示什么只读 map.sceneObjects（core/map/scene-view.ts）；勾只记在本机。图块、图钉两类点开、右键沿用它们自己的做法（MapFeatureList）。
import { centreOf, VIEW_CATEGORIES, withCategory, withItem, type ViewCategory, type ViewItem } from '../../core/map/scene-view'
import { useMapStore } from '../../stores/map'
import type { TreeRow } from '../kit/tree/types'
import { useMapNav } from './nav'
import { WALL_SUB_NAMES } from '../../core/map/wall-props'

export interface ObjRow { category: ViewCategory; /** 整类（或墙的一小类）的这些件。 */ all: ViewItem[]; /** 单件。 */ item?: ViewItem; /** 墙的小类只能整组勾单件。 */ sub?: boolean }
export type SceneRow = TreeRow & { obj?: ObjRow; tri?: 'on' | 'off' | 'mixed' }

const WALL_SUBS = (['plain', 'terrain', 'oneway', 'ethereal'] as const).map((id) => [id, WALL_SUB_NAMES[id]] as const)
export const catKey = (c: string): string => `objcat:${c}`
const subKey = (s: string): string => `objsub:${s}`
const state = (rows: readonly ViewItem[]): 'on' | 'off' | 'mixed' => (rows.every((r) => r.checked) ? 'on' : rows.some((r) => r.checked) ? 'mixed' : 'off')

export function useSceneRows() {
  const map = useMapStore(), nav = useMapNav()
  /** 一类的行块；open = 这个键展开着没有。 */
  function block(c: (typeof VIEW_CATEGORIES)[number], query: string, open: (key: string) => boolean): SceneRow[] {
    const all = map.sceneObjects.items.filter((i) => i.category === c.id)
    const q = query.trim().toLowerCase()
    const hits = q && !c.label.includes(q) ? all.filter((i) => i.name.toLowerCase().includes(q)) : all
    if (!all.length || !hits.length) return []
    const key = catKey(c.id), shown = !!q || open(key)
    const picked = map.pickedThing
    const leaf = (i: ViewItem, depth: number): SceneRow => ({ key: `obj:${i.key}`, kind: 'obj', depth, name: i.name, path: `场景物件 › ${c.label} › ${i.name}`, leaf: true, ...(picked === i.key ? { current: true } : {}), ...(i.unplaced || i.off || i.secret ? { hint: [i.unplaced ? '未归层' : '', i.off ? '关着' : '', i.secret ? '秘密' : ''].filter(Boolean).join(' · ') } : {}), obj: { category: c.id, all: [i], item: i } })
    const out: SceneRow[] = [{ key, kind: 'objcat', depth: 1, name: c.label, path: `场景物件 › ${c.label}`, open: shown, count: all.length, tri: state(all), obj: { category: c.id, all } }]
    if (!shown) return out
    if (c.id !== 'wall') { for (const i of hits) out.push(leaf(i, 2)); return out }
    for (const [sub, label] of WALL_SUBS) {
      const mine = hits.filter((i) => (i.kind ?? 'plain') === sub)
      if (!mine.length) continue
      const sk = subKey(sub), unfolded = !!q || open(sk)
      out.push({ key: sk, kind: 'objcat', depth: 2, name: label, path: `场景物件 › 墙 › ${label}`, open: unfolded, count: mine.length, tri: state(mine), obj: { category: c.id, all: mine, sub: true } })
      if (unfolded) for (const i of mine) out.push(leaf(i, 3))
    }
    return out
  }
  /** 整类：类的记号和这一类里单件的记号一起归位；小类 = 逐件勾。 */
  function check(o: ObjRow, on: boolean): void {
    const marks = map.hiddenKeys
    if (o.item || o.sub) { map.setHidden(o.all.reduce<string[]>((m, i) => withItem(new Set(m), i, on), [...marks])); return }
    const own = new Set(o.all.flatMap((i) => [i.mark, `+${i.mark}`]))
    map.setHidden(withCategory(new Set([...marks].filter((k) => !own.has(k))), o.category, on, map.level?._id))
  }
  /** 点名字：不改勾选，定位过去并临时高亮这一件。 */
  function focus(i: ViewItem): void {
    map.openThing(i.key)
    const at = centreOf(i)
    if (at && map.current) nav.pendingFocus = { ...at, scene: map.current._id }
  }
  /** 这一件那一行要露出来，得展开哪几个键。 */
  const keysFor = (i: ViewItem): string[] => [catKey(i.category), ...(i.category === 'wall' ? [subKey(i.kind ?? 'plain')] : [])]
  return { block, check, focus, keysFor }
}
