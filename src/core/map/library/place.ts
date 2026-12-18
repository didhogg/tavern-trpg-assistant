// 地图库的图放进本战役时怎么落点（P8-3 3A，设计 §5.4 M3）：纯函数，不读存档、不写库。
//   一批图 = 各自独立的一份副本（instantiateDocs：整份换新编号，作者编号 / 哈希原样）；
//   批里的父子关系跟着换成新编号；批外的上级（不在这批里）放到用户选的落点上级（没选 = 集顶层）；
//   落点同一集、同一上级下已有同名图时自动改名「深水城（2）」「深水城（3）」…，不拦截（页签②手动新建仍由界面拦）。
import { isObject } from '../../saves/state'
import { MAP_FLAG } from '../data'
import type { BaseDocs, Doc } from '../overlay'
import { clonePlain, instantiateDocs } from './docs'

/** 「名字（2）」：taken 里没有的第一个序号（全角括号，同设计稿）。 */
export function uniqueName(name: string, taken: ReadonlySet<string>): string {
  if (!taken.has(name)) return name
  for (let i = 2; ; i++) { const n = `${name}（${i}）`; if (!taken.has(n)) return n }
}

export interface PlaceItem { map: string; version: string; docs: BaseDocs }
export interface PlaceTarget { /** 本战役的地图集编号。 */ atlas: string; /** 落点上级地图（本战役编号）；null = 集顶层。 */ parent: string | null }
/** 落点同一集、同一上级下已有的图（查重名用）。 */
export interface Sibling { name: string; atlas: string | null; parent: string | null }
export interface Placed { from: { map: string; version: string }; docs: BaseDocs }

const flagsOf = (scene: Doc): Doc => (isObject(scene.flags) && isObject(scene.flags[MAP_FLAG]) ? scene.flags[MAP_FLAG] as Doc : {})

export function placeCopies(items: readonly PlaceItem[], target: PlaceTarget, existing: readonly Sibling[], newId: () => string): Placed[] {
  const copies = items.map((it) => ({ it, docs: instantiateDocs(clonePlain(it.docs) as BaseDocs, newId) }))
  // 书架图编号（场景编号）→ 新编号：批里的子图指向批里的父图
  const renamed = new Map(copies.map((c) => [String(c.it.docs.scene._id ?? c.it.map), String(c.docs.scene._id)]))
  const taken = new Map<string, Set<string>>()
  const key = (atlas: string | null, parent: string | null): string => `${atlas ?? ''}|${parent ?? ''}`
  for (const s of existing) { const k = key(s.atlas, s.parent); taken.set(k, (taken.get(k) ?? new Set()).add(s.name.trim())) }
  return copies.map(({ it, docs }) => {
    const oldParent = flagsOf(it.docs.scene).parent
    const parent = typeof oldParent === 'string' && renamed.has(oldParent) ? renamed.get(oldParent)! : target.parent
    const { parent: _p, ...pf } = flagsOf(docs.scene)
    const k = key(target.atlas, parent)
    const set = taken.get(k) ?? new Set<string>()
    const name = uniqueName(String(docs.scene.name ?? '').trim() || '新地图', set)
    set.add(name); taken.set(k, set)
    const flags = isObject(docs.scene.flags) ? docs.scene.flags : {}
    const scene = { ...docs.scene, name, folder: target.atlas, flags: { ...flags, [MAP_FLAG]: { ...pf, ...(parent ? { parent } : {}) } } }
    return { from: { map: it.map, version: it.version }, docs: { ...docs, scene } }
  })
}
