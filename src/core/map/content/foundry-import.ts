// 模组包接进现有导入流程（单元 3 · B2，执行规划 §4）。包的业务判断都在这里，store 只管存文件、调现有动作。
//   一张地图一条场景来源（读取器 fvtt）；全部日志一条来源；其余资料一条来源（读取器 fvtt-pack，不靠认）。
//   来源里是原文；图片地址、笔记文件夹、撞号换号只在落地时改内存里的副本。
import type { ImportInput } from './import'
import type { FoundryPackage, FoundrySelection, TreeNode } from './foundry-package'
import { selectDocuments } from './foundry-package'
import { packageInputs, packPath } from './foundry-inputs'
import type { PackageFile } from '../sources/readers/foundry-root'
import type { MapRelations, RelEnd } from './relations'
import type { SourceDoc } from '../sources/records'
import { docId } from '../ids'

type Doc = Record<string, unknown>
const isDoc = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

export interface PackPart {
  kind: 'scene' | 'notes' | 'extras'
  /** 来源入口（批内唯一）和内容。 */
  entry: string
  json: string
  name: string
  /** A 的记录号（场景才有）。 */
  uid?: string
  /** 它用到的包内文件。 */
  files: string[]
  /** 原文里写的引用 → 包内路径。 */
  refs: Record<string, string>
}
export interface PackBundle {
  id: string
  title: string
  version: string
  parts: PackPart[]
  files: Map<string, PackageFile>
  noteTree: TreeNode[]
  mapTree: TreeNode[]
  /** 日志记录号（按笔记来源里的次序）。 */
  notes: string[]
  /** 场景记录号 → 图钉序号 → 指着的日志记录号。 */
  pins: Map<string, Map<number, string>>
  /** 日志记录号 → 里面写着图片地址的字段和要换成的文件。 */
  media: Map<string, Array<{ field: string; raw: string; path: string }>>
  /** 没读成、没接上的事，按种类合并。 */
  problems: string[]
}

export function packBundle(pkg: FoundryPackage, selection: FoundrySelection = selectDocuments(pkg, { maps: 'all' })!): PackBundle {
  const got = packageInputs(pkg, selection), id = got.package.id, title = got.package.title
  const at = (name: string): string => `modules/${id}/@import/${name.replace(/[\\/]/g, '_')}.json`
  const parts: PackPart[] = got.scenes.map((s) => ({ kind: 'scene', entry: at(s.uid), json: JSON.stringify(s.value), name: String(s.value.name ?? s.uid), uid: s.uid, files: s.files, refs: s.refs }))
  if (got.notes.length) parts.push({ kind: 'notes', entry: at('notes'), json: notesJson(title, got.notes), name: `${title} 日志`, files: [...new Set(got.notes.flatMap((n) => n.files))], refs: {} })
  parts.push({ kind: 'extras', entry: at('pack'), json: JSON.stringify(got.extras), name: `${title} 其余资料`, files: got.files, refs: {} })

  const noteIds = new Set(got.notes.map((n) => n.uid)), listed = (u: string): string => pkg.copies.get(u) ?? u
  const pins: PackBundle['pins'] = new Map()
  for (const l of got.relations.links) {
    const n = /^notes\.(\d+)\.entryId$/.exec(l.field)
    if (!n || !l.to || !noteIds.has(listed(l.to))) continue
    const mine = pins.get(l.from) ?? new Map<number, string>()
    mine.set(Number(n[1]), listed(l.to)); pins.set(l.from, mine)
  }
  const media: PackBundle['media'] = new Map()
  for (const a of pkg.assets) {
    if (!noteIds.has(a.from) || !a.path || !selection.files.has(a.path)) continue
    const l = media.get(a.from) ?? []
    l.push({ field: a.field, raw: a.raw, path: a.path }); media.set(a.from, l)
  }
  const kinds = new Map<string, { reason: string; n: number }>()
  for (const i of pkg.issues) { const k = kinds.get(i.code); if (k) k.n++; else kinds.set(i.code, { reason: i.reason, n: 1 }) }
  return {
    id, title, version: got.package.version, parts, files: pkg.root.files, noteTree: got.relations.noteTree, mapTree: got.relations.mapTree,
    notes: got.notes.map((n) => n.uid), pins, media,
    problems: [...kinds.values()].map(({ reason, n }) => `「${title}」${reason}${n > 1 ? `（同类共 ${n} 处）` : ''}`),
  }
}

/**
 * 日志来源的内容。几本冒险里常有同号的日志，一份来源里不许重号：后面的换一个固定的号（同一个包每次一样），原号记在 ids 里。
 */
function notesJson(name: string, notes: ReadonlyArray<{ uid: string; value: Doc }>): string {
  const taken = new Set<string>(), ids: Record<string, unknown> = {}
  const journal = notes.map((n, i) => {
    const own = typeof n.value._id === 'string' ? n.value._id : ''
    if (own && !taken.has(own)) { taken.add(own); return n.value }
    ids[i] = n.value._id ?? null
    const id = `same${String(i).padStart(12, '0')}`
    taken.add(id)
    return { ...n.value, _id: id }
  })
  return JSON.stringify({ name, records: notes.map((n) => n.uid), ids, journal })
}

/** 存下的日志来源 → 记录号 → 原文（换过的号换回去）。 */
export function storedNotes(raw: { records: string[]; ids?: Record<string, unknown>; journal: Doc[] }): Map<string, Doc> {
  return new Map(raw.records.map((uid, i) => {
    const value = raw.journal[i]!
    if (!raw.ids || !(i in raw.ids)) return [uid, value]
    const { _id, ...rest } = value
    return [uid, raw.ids[i] === null ? rest : { ...value, _id: raw.ids[i] }]
  }))
}

export const packInputs = (b: PackBundle): ImportInput[] => b.parts.map((p) => ({ path: p.entry, file: new Blob([p.json], { type: 'application/json' }) }))

/** 一份来源对应包里的哪一部分。 */
export interface PackSourceRef { bundle: PackBundle; part: PackPart }

/** 作者的地图树接进关系清单：最外层是模组名（= 地图集），下面照作者的分组、合集、冒险、文件夹。 */
export function packRelations(out: MapRelations, bundle: PackBundle, sourceOf: (entry: string) => string): void {
  const scenes = new Map(bundle.parts.filter((p) => p.kind === 'scene').map((p) => [p.uid!, sourceOf(p.entry)]))
  const extras = sourceOf(bundle.parts.find((p) => p.kind === 'extras')!.entry), mine = new Set([...scenes.values(), extras])
  // 其余资料不上图、也不算「读不了」；场景一个一条来源，跨图的通道读取器认不出，按 A 的关系另看
  if (out.left) out.left = out.left.filter((x) => x.end.source !== extras)
  out.nodes = out.nodes.filter((x) => x.end.source !== extras)
  out.relations = out.relations.filter((r) => r.from.source !== extras && !(r.kind === 'link' && mine.has(r.from.source) && !r.to.source))
  if (!scenes.size) return
  const endOf = new Map(out.nodes.filter((n) => n.role === 'map').map((n) => [n.end.source, n.end]))
  const folder = (key: string, name: string, order: number, up: RelEnd | null): RelEnd => {
    const end = { source: extras, item: `tree:${key}` }
    out.nodes.push({ end, role: 'folder', name, order })
    if (up) out.relations.push({ kind: 'folder', from: end, to: up, sure: 'stated', why: '作者的文件夹' })
    return end
  }
  const has = (n: TreeNode): boolean => (n.kind === 'doc' ? scenes.has(n.record!) : n.children.some(has))
  const top = folder(`${bundle.id}`, bundle.title, 0, null)
  const walk = (list: readonly TreeNode[], up: RelEnd): void => {
    list.forEach((n, i) => {
      if (!has(n)) return
      if (n.kind !== 'doc') { walk(n.children, folder(`${bundle.id}/${n.key}`, n.name, (i + 1) * 100, up)); return }
      const end = endOf.get(scenes.get(n.record!)!)
      if (end) out.relations.push({ kind: 'folder', from: end, to: up, sure: 'stated', why: '作者的文件夹' })
    })
  }
  walk(bundle.mapTree, top)
}

/** 落地前的场景草稿：图钉按 A 的关系指到那一篇（不按编号猜）。 */
export function repinScene(data: Doc, pins: ReadonlyMap<number, string> | undefined, idOf: ReadonlyMap<string, string>): Doc {
  if (!pins || !Array.isArray(data.notes)) return data
  return { ...data, notes: (data.notes as unknown[]).map((n, i) => { const to = idOf.get(pins.get(i) ?? ''); return to && isDoc(n) ? { ...n, entryId: to } : n }) }
}

const setAt = (root: unknown, field: string, swap: (old: unknown) => unknown): void => {
  const path = field.split('.'), last = path.pop()!
  let at: unknown = root
  for (const k of path) at = isDoc(at) || Array.isArray(at) ? (at as Doc)[k] : undefined
  if (isDoc(at) || Array.isArray(at)) { const holder = at as Doc; if (holder[last] !== undefined) holder[last] = swap(holder[last]) }
}

/**
 * 笔记来源里读出来的日志 → 交笔记库的样子：同号的后几篇换新号、按作者的文件夹放、图片指到已存的文件。
 * address = 包内路径 → 已存文件的地址。交回的 idOf = 记录号 → 这一篇现在的编号（给图钉用）。
 */
export function packJournal(entries: readonly Doc[], records: readonly string[], bundle: PackBundle, address: (path: string) => string | undefined, taken: Set<string> = new Set()): { entries: Doc[]; folders: Doc[]; idOf: Map<string, string> } {
  const idOf = new Map<string, string>(), folders: Doc[] = [], place = new Map<string, { folder: string; sort: number }>()
  const has = (n: TreeNode): boolean => (n.kind === 'doc' ? records.includes(n.record!) : n.children.some(has))
  const walk = (list: readonly TreeNode[], parent: string | null): void => {
    list.forEach((n, i) => {
      if (!has(n)) return
      const sort = (i + 1) * 100_000
      if (n.kind === 'doc') { if (parent) place.set(n.record!, { folder: parent, sort }); return }
      const id = docId()
      folders.push({ _id: id, type: 'JournalEntry', name: n.name, folder: parent, sort })
      walk(n.children, id)
    })
  }
  walk(bundle.noteTree, null)
  const out = entries.map((entry, i) => {
    const uid = records[i]!, copy = structuredClone(entry), own = typeof copy._id === 'string' ? copy._id : ''
    const id = own && !taken.has(own) ? own : docId()
    taken.add(id); idOf.set(uid, id)
    for (const m of bundle.media.get(uid) ?? []) {
      const to = address(m.path)
      if (to) setAt(copy, m.field, (old) => (typeof old === 'string' ? old.split(m.raw).join(to) : old))
    }
    const at = place.get(uid)
    return { ...copy, _id: id, ...(at ? { folder: at.folder, sort: at.sort } : {}) }
  })
  return { entries: out, folders, idOf }
}

/** 场景用到的文件清单（写进来源的原件表时用的路径）。 */
export const sourcePaths = (bundle: PackBundle, part: PackPart): string[] => part.files.map((p) => packPath(bundle.id, p))

/**
 * 同一份内容已经导过（同一个模组、同样的入口原文）：日志和其余资料沿用原来那条，不再写一遍。
 * hasNotes = 那条来源的笔记还在。
 */
export function alreadyThere(doc: SourceDoc, existing: readonly SourceDoc[], as: 'notes' | 'pack', hasNotes: (source: string) => boolean): boolean {
  const hash = (d: SourceDoc): string | undefined => d.files.find((f) => f.path === d.entry)?.hash
  return existing.some((x) => x.package?.id === doc.package?.id && x.uses.some((u) => u.as === as) && hash(x) === hash(doc) && (as !== 'notes' || hasNotes(x.id)))
}
