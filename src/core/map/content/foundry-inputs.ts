// 模组识别结果 → 导入材料（单元 3 · B2，执行规划 §4）。包的业务判断只在这里，Vue 和 store 不写。纯函数。
//   一张地图一份场景原文；每一篇日志一份（变笔记）；其余记录原样收进一份「包内其余资料」，已经单独成来源的原位只留 { $record }。
import { ADVENTURE_DOCS } from '../vendor/foundry-cli/hierarchy'
import type { FoundryAsset, FoundryLink, FoundryPackage, FoundrySelection, TreeNode } from './foundry-package'
import { insidePath } from '../sources/readers/foundry-root'

type Doc = Record<string, unknown>
const isDoc = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

/** 一份单独成来源的场景 / 日志。 */
export interface PackSource {
  /** A 的记录号：其余资料里的 $record、树、关系都用它。 */
  uid: string
  value: Doc
  /** 它用到的包内文件（A 解好的路径）。 */
  files: string[]
  /** 原文里写的引用 → 包内文件（只有唯一对上的）。 */
  refs: Record<string, string>
}
export interface PackExtras { manifest: Doc; packs: Array<{ decl: Doc; entries: Array<[string, unknown]> }> }
export interface PackInputs {
  package: { id: string; title: string; version: string }
  scenes: PackSource[]
  notes: PackSource[]
  extras: PackExtras
  /** 没有任何场景、日志用到的文件，只列在「包内其余资料」那一条里。 */
  files: string[]
  relations: { mapTree: TreeNode[]; noteTree: TreeNode[]; links: FoundryLink[] }
}

const pathsOf = (a: FoundryAsset): readonly string[] => a.path ? [a.path] : a.paths ?? a.maybe ?? []
/** 场景和日志在其余资料里只留一个指向。 */
const pointer = (uid: string): Doc => ({ $record: uid })

export function packageInputs(pkg: FoundryPackage, selection: FoundrySelection): PackInputs {
  const assets = new Map<string, FoundryAsset[]>()
  for (const a of pkg.assets) { const l = assets.get(a.from); if (l) l.push(a); else assets.set(a.from, [a]) }
  /** 记录号（列出的那条或它的副本）→ 单独成来源的那一条。 */
  const own = new Map<string, string>()
  const source = (uid: string): PackSource => {
    const mine = assets.get(uid) ?? [], refs: Record<string, string> = {}
    for (const a of mine) if (a.path) refs[a.raw] = a.path
    return { uid, value: pkg.records.get(uid)!.value, files: [...new Set(mine.flatMap(pathsOf))].filter((p) => selection.files.has(p)), refs }
  }
  // 同一篇放在几处的，不管这次挑到的是哪一处，都认合并好的那个编号：分几次挑不会多出一篇
  const take = (items: FoundryPackage['maps']): PackSource[] => items.flatMap((item) => {
    const all = [item.record, ...item.also].filter((u) => selection.records.has(u))
    if (!all.length) return []
    for (const u of all) own.set(u, item.record)
    return [source(item.record)]
  })
  const scenes = take(selection.maps), notes = take(pkg.notes), listed = new Set([...scenes, ...notes].map((x) => x.uid))

  const value = (uid: string): unknown => {
    if (own.has(uid)) return pointer(own.get(uid)!)
    const r = pkg.records.get(uid)!
    if (r.type !== 'Adventure') return r.value
    return Object.fromEntries(Object.entries(r.value).map(([k, v]) => [k, (ADVENTURE_DOCS as readonly string[]).includes(k) && Array.isArray(v)
      // 冒险里的东西按原来的先后；只选部分时没选中的不在
      ? v.flatMap((x, i) => { const at = `${uid}/${k}/${i}`; if (!pkg.records.has(at)) return [x]; return selection.records.has(at) ? [own.has(at) ? pointer(own.get(at)!) : x] : [] })
      : v]))
  }
  const byPack = new Map<string, Array<[string, unknown]>>()
  for (const r of pkg.records.values()) {
    if (r.parent || !selection.records.has(r.uid)) continue
    const l = byPack.get(r.pack) ?? []
    l.push([r.key, value(r.uid)]); byPack.set(r.pack, l)
  }
  const owned = new Set([...scenes, ...notes].flatMap((s) => s.files))
  return {
    package: { id: pkg.root.id, title: pkg.root.title, version: pkg.root.version },
    scenes, notes,
    extras: { manifest: pkg.root.manifest, packs: pkg.root.packs.flatMap((d) => (byPack.has(d.name) ? [{ decl: d.raw, entries: byPack.get(d.name)! }] : [])) },
    files: [...selection.files].filter((p) => !owned.has(p)),
    relations: { mapTree: pkg.mapTree, noteTree: pkg.noteTree, links: pkg.links.filter((l) => selection.records.has(l.from) || listed.has(l.from)) },
  }
}

/** 包内路径在来源里的写法：和场景里写的引用一字不差的那种。 */
export const packPath = (id: string, path: string): string => `modules/${id}/${path}`
/** 引用是不是指着本包里的这份文件。 */
export const refersTo = (id: string, ref: string, path: string): boolean => insidePath({ id }, ref) === path

/** 存下的东西 → 原记录（和 selectedOriginals 交出的一样）。 */
export function restorePackage(extras: PackExtras, sources: ReadonlyMap<string, Doc>): unknown[] {
  const back = (v: unknown): unknown => (isDoc(v) && typeof v.$record === 'string' && Object.keys(v).length === 1 ? sources.get(v.$record) : v)
  return extras.packs.flatMap((p) => p.entries.map(([, v]) => {
    const got = back(v)
    return isDoc(got) && got === v ? Object.fromEntries(Object.entries(got).map(([k, x]) => [k, (ADVENTURE_DOCS as readonly string[]).includes(k) && Array.isArray(x) ? x.map(back) : x])) : got
  }))
}
