// 地图库的图放进本战役时怎么落点（P8-3 3A，设计 §5.4 M3）：纯函数，不读存档、不写库。
//   一批图 = 各自独立的一份副本（instantiateDocs：整份换新编号，作者编号 / 哈希原样）；
//   批里的父子关系跟着换成新编号；批外的上级（不在这批里）放到用户选的落点上级（没选 = 集顶层）；
//   落点同一集、同一上级下已有同名图时自动改名「深水城（2）」「深水城（3）」…，不拦截（页签②手动新建仍由界面拦）。
import { isObject } from '../../saves/state'
import { foldersUsed } from '../atlas'
import { MAP_FLAG } from '../data'
import type { BaseDocs, Doc } from '../overlay'
import { notePairs, rekeyLayerRefs, rekeyRefs, rekeySceneIds, type KeyPair } from '../feature-keys'
import { readRelLinks, remapRelLinks } from '../note-links'
import { clonePlain, finishInstance, instanceOf, type PrefixPair } from './docs'
import { planNotes, type NotePlan } from './note-batch'

/** 「名字（2）」：taken 里没有的第一个序号（全角括号，同设计稿）。 */
export function uniqueName(name: string, taken: ReadonlySet<string>): string {
  if (!taken.has(name)) return name
  for (let i = 2; ; i++) { const n = `${name}（${i}）`; if (!taken.has(n)) return n }
}

/** 整批算一次笔记身份表：交回每一件对应的编号对照 + 没能合并的编号。 */
export function planFor(items: readonly PlaceItem[], newId: () => string): { presets: Map<PlaceItem, NotePlan['presets'][number]>; conflicts: string[] } {
  const plan = planNotes(items.map((i) => i.docs), newId)
  return { presets: new Map(items.map((it, k) => [it, plan.presets[k]!])), conflicts: plan.conflicts }
}
export interface PlaceItem { map: string; version: string; docs: BaseDocs }
export interface PlaceTarget {
  /** 本战役的地图集编号。 */ atlas: string
  /** 整批一起处理时，每一件各自落到哪个集（不给 = 都落 atlas）。跨集的关系在整批里一次换号，不再按集拆批各换各的。 */
  atlasOf?: (it: PlaceItem) => string
  /** 每一件放在集里的哪个文件夹（不给 = 直接在集下）。 */
  folderOf?: (it: PlaceItem) => string
  /** 落点上级地图（本战役编号）；null = 集顶层。 */ parent: string | null
}
/** 落点同一集、同一上级下已有的图（查重名用）。 */
export interface Sibling { name: string; atlas: string | null; parent: string | null }
export interface Placed { from: { map: string; version: string }; docs: BaseDocs }

const flagsOf = (scene: Doc): Doc => (isObject(scene.flags) && isObject(scene.flags[MAP_FLAG]) ? scene.flags[MAP_FLAG] as Doc : {})

/**
 * plan = 整批的笔记身份表（先于按地图集分组算好，addCopies 用）；不给 = 就按这一批自己算。
 * 同一批里共用的笔记只落成一份，各图仍指各自挂的页；重复放入每次新建一份表。
 */
export function placeCopies(items: readonly PlaceItem[], target: PlaceTarget, existing: readonly Sibling[], newId: () => string, plan?: Map<PlaceItem, NotePlan['presets'][number]>): Placed[] {
  const own = plan ?? planFor(items, newId).presets
  // 整图固定编号先按整批定好：整图和从它拆出的几张一起放入时，仍然对得上；同一张放两次各有各的
  const rootsOf = (d: BaseDocs): string[] => d.sources.flatMap((x) => (Array.isArray(x.uses) ? x.uses as Array<{ instance?: unknown }> : []).flatMap((u) => (typeof u.instance === 'string' ? [u.instance] : [])))
  const fresh = items.map((it) => new Map(rootsOf(it.docs).map((old) => [old, newId()])))
  const batch = new Map<string, string>([...fresh].reverse().flatMap((m) => [...m]))
  const parts = items.map((it, n) => ({ it, x: instanceOf(clonePlain(it.docs) as BaseDocs, newId, { preset: own.get(it), instances: new Map([...batch, ...fresh[n]!]) }) }))
  // 来源对象的用途前缀（src.<来源>.<用途键>.）：一份来源挂在同一批的几张图上时，每张图里各带一份记录、各自换成不同的新来源编号。
  // 图 A 里写着指向图 B 的来源对象的关联，要换成 B 那份的新前缀：按「旧前缀只属于一张图」来认，分不清（同一张图放了几份）的不跨图换
  const owned = new Map<string, number[]>()
  parts.forEach((p, n) => p.x.uses.forEach(([a]) => owned.set(a, [...(owned.get(a) ?? []), n])))
  const made = parts.map((p, n) => {
    const foreign: PrefixPair[] = []
    parts.forEach((q, k) => { if (k !== n) q.x.uses.forEach((pair) => { if (owned.get(pair[0])!.length === 1 && !p.x.uses.some(([a]) => a === pair[0])) foreign.push(pair) }) })
    return { it: p.it, docs: finishInstance(p.x, foreign) }
  })
  // 图层整份换了新编号：写着「旧图层编号/要素编号」的手动关联、笔记里的 {@area} 跟着换成新键（本图的和同一批里别的图的都对得上；
  // 同一张图在这一批里放了几份时，旧编号分不清指哪份，只按各自这份内部换）
  const owners = new Map<string, number[]>()
  made.forEach((c, n) => c.it.docs.layers.forEach((l) => owners.set(String(l.id), [...(owners.get(String(l.id)) ?? []), n])))
  // 场景的新旧编号对照（整批；同一张图在一批里放了几份时分不清指哪份，不跨图换）
  const sceneOwners = new Map<string, number[]>()
  made.forEach((c, n) => { const k = String(c.it.docs.scene._id ?? c.it.map); sceneOwners.set(k, [...(sceneOwners.get(k) ?? []), n]) })
  const scenes = new Map<string, string>()
  made.forEach((c) => { const old = String(c.it.docs.scene._id ?? c.it.map); if (sceneOwners.get(old)!.length === 1) scenes.set(old, String(c.docs.scene._id)) })
  const scenePairs: KeyPair[] = [...scenes].map(([a, b]) => [`scene:${a}`, `scene:${b}`])
  const copies = made.map((c, n) => {
    const ids = new Map<string, string>()
    const add = (k: number): void => made[k]!.it.docs.layers.forEach((l, i) => { const old = String(l.id), nid = String(made[k]!.docs.layers[i]?.id ?? ''); if (nid && nid !== old) ids.set(old, nid) })
    made.forEach((_m, k) => { if (k !== n && made[k]!.it.docs.layers.every((l) => owners.get(String(l.id))!.length === 1)) add(k) })
    add(n) // 这份自己的图层最后加，同编号时以自己的为准
    // 日志指日志的链接：同一篇在几张图里各成一份时，先认自己这份
    const notes = [...made.filter((m) => m !== c), c].flatMap((m) => notePairs(m.it.docs, m.docs))
    const keyed = rekeyRefs(ids.size ? rekeyLayerRefs(c.docs, ids) as BaseDocs : c.docs, [...scenePairs, ...notes])
    const rels = keyed.links?.rels.length ? { ...keyed, links: { notes: keyed.links.notes, rels: remapRelLinks(readRelLinks(keyed.links.rels), { scenes, layers: ids }) as unknown as Doc[] } } : keyed
    const scene = rekeySceneIds(rels.scene, scenes)
    return rels === c.docs && scene === rels.scene ? c : { it: c.it, docs: { ...rels, scene } as BaseDocs }
  })
  const renamed = new Map(copies.map((c) => [String(c.it.docs.scene._id ?? c.it.map), String(c.docs.scene._id)]))
  const taken = new Map<string, Set<string>>()
  const key = (atlas: string | null, parent: string | null): string => `${atlas ?? ''}|${parent ?? ''}`
  for (const s of existing) { const k = key(s.atlas, s.parent); taken.set(k, (taken.get(k) ?? new Set()).add(s.name.trim())) }
  const atlasOf = (it: PlaceItem): string => target.atlasOf?.(it) ?? target.atlas
  const atlasByOld = new Map(copies.map((c) => [String(c.it.docs.scene._id ?? c.it.map), atlasOf(c.it)]))
  return copies.map(({ it, docs }) => {
    const oldParent = flagsOf(it.docs.scene).parent
    const atlas = atlasOf(it)
    // 上级在这一批里、而且落在同一个集里才跟着换；上级落在别的集 = 放到落点上级（图和上级必须同集）
    const parent = typeof oldParent === 'string' && renamed.has(oldParent) && atlasByOld.get(oldParent) === atlas ? renamed.get(oldParent)! : target.parent
    const { parent: _p, ...pf } = flagsOf(docs.scene)
    const k = key(atlas, parent)
    const set = taken.get(k) ?? new Set<string>()
    const name = uniqueName(String(docs.scene.name ?? '').trim() || '新地图', set)
    set.add(name); taken.set(k, set)
    const flags = isObject(docs.scene.flags) ? docs.scene.flags : {}
    const scene = { ...docs.scene, name, folder: target.folderOf?.(it) ?? atlas, flags: { ...flags, [MAP_FLAG]: { ...pf, ...(parent ? { parent } : {}) } } }
    return { from: { map: it.map, version: it.version }, docs: { ...docs, scene } }
  })
}

/**
 * 地图包默认「按包里原来的地图集」放入（P8-5B0，设计 §3）：包里用到的每个地图集在本战役里新建一个同名的集（重名 = 「名（2）」），里面的多级文件夹照原样重建，图挂回原来那一级。
 *   绝不并进本战役已有的集 —— 哪怕编号相同（同一份包再导一次、从本战役导出又导回来）：编号一律换新，名字撞了换名。
 *   into 给了 = 用户指定放进这个已有的集：包里的集不新建，集下面的文件夹在它里面重建。
 * picked = 要放入的图（带包里原来的场景）；from = 包里的地图块；existing = 本战役现有的场景文件夹（名字查重用）。
 * 交回：新建的文件夹（要写进存档）、包里原文件夹编号 → 新编号、原文件夹编号 → 落在哪个集（没写明集 / 找不到集文件夹的图不在里面，仍放在「未归类」）。
 */
export function placeAtlases(picked: readonly PlaceItem[], from: Doc, existing: ReadonlyArray<{ name: string; folder?: string | null }>, newId: () => string, into?: string): { folders: Doc[]; renamed: Map<string, string>; atlases: Map<string, string> } {
  const used = foldersUsed((Array.isArray(from.folders) ? from.folders : []).filter(isObject) as Doc[], picked.map((it) => it.docs.scene.folder))
  const byId = new Map(used.map((f) => [String(f._id ?? ''), f]))
  const taken = new Map<string, Set<string>>()
  const namesIn = (up: string | null): Set<string> => { const k = up ?? ''; if (!taken.has(k)) taken.set(k, new Set(existing.filter((x) => (x.folder ?? null) === up).map((x) => x.name.trim()))); return taken.get(k)! }
  const renamed = new Map<string, string>(), atlases = new Map<string, string>()
  const folders: Doc[] = []
  const visit = (old: string, trail: readonly string[] = []): void => {
    if (renamed.has(old)) return
    const src = byId.get(old)!
    const up = typeof src.folder === 'string' && byId.has(src.folder) && !trail.includes(src.folder) ? src.folder : null
    if (up) visit(up, [...trail, old])
    if (!up && into) { renamed.set(old, into); atlases.set(old, into); return }
    const folder = up ? renamed.get(up)! : null
    const name = uniqueName(String(src.name ?? '').trim() || '地图集', namesIn(folder))
    namesIn(folder).add(name)
    const id = newId()
    renamed.set(old, id); atlases.set(old, up ? atlases.get(up)! : id)
    folders.push({ ...clonePlain(src), _id: id, name, folder })
  }
  for (const f of used) visit(String(f._id ?? ''))
  return { folders, renamed, atlases }
}
