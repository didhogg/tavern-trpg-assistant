// 模组包接进现有导入流程（单元 3 · B2，执行规划 §4）。包的业务判断都在这里，store 只管存文件、调现有动作。
//   一张地图一条场景来源（读取器 fvtt）；全部日志一条来源；其余资料一条来源（读取器 fvtt-pack，不靠认）。
//   来源里是原文；图片地址、笔记文件夹、撞号换号只在落地时改内存里的副本。
import { importedHp, type TokenRuntime } from '../token-data'
import type { ImportInput } from './import'
import type { FoundryPackage, FoundrySelection, TreeNode } from './foundry-package'
import { selectDocuments } from './foundry-package'
import { packageInputs, packPath } from './foundry-inputs'
import type { PackageFile } from '../sources/readers/foundry-root'
import type { MapRelations, RelEnd } from './relations'
import { docId } from '../ids'
import { marked, type PackRef } from './foundry-relink'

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
  /** `场景编号/棋子编号` → 起始生命值。 */
  tokenHp: Map<string, NonNullable<TokenRuntime['hp']>>
  id: string
  title: string
  version: string
  parts: PackPart[]
  files: Map<string, PackageFile>
  noteTree: TreeNode[]
  mapTree: TreeNode[]
  /** 日志记录号（按笔记来源里的次序）。 */
  notes: string[]
  /** 指向地图和日志的引用，和写着它们的那几条原记录（foundry-relink.ts 用）。 */
  refs: PackRef[]
  values: Map<string, Doc>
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
  const values = new Map([...got.scenes, ...got.notes].map((x) => [x.uid, x.value]))
  const refs: PackRef[] = got.relations.links.flatMap((l): PackRef[] => {
    if (!values.has(l.from)) return []
    const found = l.to ? pkg.records.get(l.to)!.type : /(^|\.)(Scene|JournalEntry)\./.exec(l.raw)?.[2] ?? (/(^|\.)(entryId|journal)$/.test(l.field) ? 'JournalEntry' : '')
    return found === 'Scene' || found === 'JournalEntry' ? [{ from: l.from, field: l.field, raw: l.raw, type: found, ...(l.to ? { to: listed(l.to) } : {}) }] : []
  })
  const media: PackBundle['media'] = new Map()
  for (const a of pkg.assets) {
    if (!noteIds.has(a.from) || !a.path || !selection.files.has(a.path)) continue
    const l = media.get(a.from) ?? []
    l.push({ field: a.field, raw: a.raw, path: a.path }); media.set(a.from, l)
  }
  const kinds = new Map<string, { reason: string; n: number }>()
  for (const i of pkg.issues) { const k = kinds.get(i.code); if (k) k.n++; else kinds.set(i.code, { reason: i.reason, n: 1 }) }
  // 棋子起始生命值：包里的角色有就记下（场景里的棋子只写角色编号）
  const actors = new Map([...pkg.records.values()].filter((r) => r.type === 'Actor' && r.id).map((r) => [r.id, r.value]))
  const tokenHp = new Map(got.scenes.flatMap((s) => (Array.isArray(s.value.tokens) ? s.value.tokens as Doc[] : []).flatMap((t) => { const hp = importedHp(t, actors.get(String(t.actorId ?? ''))); return hp ? [[`${String(s.value._id)}/${String(t._id)}`, hp] as const] : [] })))
  return {
    tokenHp,
    id, title, version: got.package.version, parts, files: pkg.root.files, noteTree: got.relations.noteTree, mapTree: got.relations.mapTree,
    notes: got.notes.map((n) => n.uid), refs, values, media,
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
      const node = end && out.nodes.find((x) => x.end === end)
      if (node) node.order = (i + 1) * 100 // 同一个文件夹里照作者的次序建
      if (end) out.relations.push({ kind: 'folder', from: end, to: up, sure: 'stated', why: '作者的文件夹' })
    })
  }
  walk(bundle.mapTree, top)
}

const setAt = (root: unknown, field: string, swap: (old: unknown) => unknown): void => {
  const path = field.split('.'), last = path.pop()!
  let at: unknown = root
  for (const k of path) at = isDoc(at) || Array.isArray(at) ? (at as Doc)[k] : undefined
  if (isDoc(at) || Array.isArray(at)) { const holder = at as Doc; if (holder[last] !== undefined) holder[last] = swap(holder[last]) }
}

/**
 * 笔记来源里读出来的日志 → 交笔记库的样子：同号的后几篇换新号、按作者的文件夹放、图片指到已存的文件。
 * address = 包内路径 → 已存文件的地址。每篇记下来自哪条记录（改指引用时按它找）。
 */
export function packJournal(entries: readonly Doc[], records: readonly string[], bundle: PackBundle, address: (path: string) => string | undefined): { entries: Doc[]; folders: Doc[] } {
  const taken = new Set<string>(), folders: Doc[] = [], place = new Map<string, { folder: string; sort: number }>()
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
    taken.add(id)
    for (const m of bundle.media.get(uid) ?? []) {
      const to = address(m.path)
      if (to) setAt(copy, m.field, (old) => (typeof old === 'string' ? old.split(m.raw).join(to) : old))
    }
    const at = place.get(uid)
    return marked({ ...copy, _id: id, ...(at ? { folder: at.folder, sort: at.sort } : {}) }, bundle.id, uid)
  })
  return { entries: out, folders }
}

/** 场景用到的文件清单（写进来源的原件表时用的路径）。 */
export const sourcePaths = (bundle: PackBundle, part: PackPart): string[] => part.files.map((p) => packPath(bundle.id, p))

type ExtrasJson = { manifest?: unknown; packs: Array<{ decl: { name?: unknown }; entries: Array<[string, unknown]> }> }
/**
 * 这次的「其余资料」是不是每一条都已经存着、内容一样（stored = 同一个包里存过的那几份原文）。
 * 冒险记录只挑了部分时，里面装文档的格子是存过那份的子集，也算存着。
 */
export function extrasCovered(now: ExtrasJson, stored: readonly ExtrasJson[]): boolean {
  const have = new Map<string, unknown[]>(), at = (p: ExtrasJson['packs'][number], key: string): string => `${String(p.decl.name)}|${key}`
  for (const one of stored) for (const p of one.packs) for (const [k, v] of p.entries) have.set(at(p, k), [...(have.get(at(p, k)) ?? []), v])
  const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
  const inside = (a: unknown, b: unknown): boolean => {
    if (same(a, b)) return true
    if (!isDoc(a) || !isDoc(b)) return false
    return Object.entries(a).every(([k, v]) => {
      if (!(k in ADVENTURE_KINDS) || !Array.isArray(v) || !Array.isArray(b[k])) return same(v, b[k])
      const old = new Set((b[k] as unknown[]).map((x) => JSON.stringify(x)))
      return v.every((x) => old.has(JSON.stringify(x)))
    })
  }
  return stored.length > 0 && now.packs.every((p) => p.entries.every(([k, v]) => (have.get(at(p, k)) ?? []).some((old) => inside(v, old))))
}

/** 挑图那棵树的一行：作者的分组 / 合集 / 冒险 / 文件夹，或一张图（map = 场景记录号）。只留带地图的枝。 */
export interface PickNode { key: string; name: string; map?: string; levels: number; pins: number; notes: number; children: PickNode[] }
export function packTree(pkg: FoundryPackage): PickNode[] {
  const maps = new Set(pkg.maps.map((m) => m.record))
  const walk = (list: readonly TreeNode[]): PickNode[] => list.flatMap((n): PickNode[] => {
    if (n.kind === 'doc') {
      const uid = n.record ? pkg.copies.get(n.record) ?? n.record : ''
      if (!maps.has(uid)) return []
      const v = pkg.records.get(uid)!.value, pins = (Array.isArray(v.notes) ? v.notes : []).filter(isDoc)
      return [{ key: n.key, name: n.name, map: uid, levels: Array.isArray(v.levels) && v.levels.length ? v.levels.length : 1, pins: pins.length, notes: new Set(pins.map((p) => p.entryId).filter(Boolean)).size, children: [] }]
    }
    const children = walk(n.children)
    return children.length ? [{ key: n.key, name: n.name, levels: 0, pins: 0, notes: 0, children }] : []
  })
  return walk(pkg.mapTree)
}
/** 同一批重新读过（补了文件）：改过的勾选按模组和场景编号带到新读出来的那份上。 */
export function carryPicks(from: ReadonlyArray<{ pkg: FoundryPackage; bundle: PackBundle }>, picks: ReadonlyMap<FoundryPackage, { off: ReadonlySet<string>; extras: boolean }>, to: ReadonlyArray<{ pkg: FoundryPackage; bundle: PackBundle }>): Map<FoundryPackage, { off: Set<string>; extras: boolean }> {
  const sceneId = (pkg: FoundryPackage, record: string): unknown => pkg.records.get(record)?.value._id
  return new Map(to.flatMap((next) => {
    const was = from.find((x) => x.bundle.title === next.bundle.title), pick = was && picks.get(was.pkg)
    if (!pick) return []
    const off = new Set([...pick.off].map((r) => sceneId(was.pkg, r)))
    return [[next.pkg, { off: new Set(next.pkg.maps.filter((m) => off.has(sceneId(next.pkg, m.record))).map((m) => m.record)), extras: pick.extras }] as const]
  }))
}
/** 记录的类型叫什么（挑图的余料行、其余资料页共用）。 */
export const DOC_LABELS: Record<string, string> = { JournalEntry: '日志', Actor: '角色', Item: '物品', Macro: '宏', RollTable: '随机表', Playlist: '歌单', Cards: '牌组', Scene: '场景', Adventure: '冒险', Combat: '战斗', Folder: '文件夹', ChatMessage: '聊天记录', ActiveEffect: '效果' }
export const docLabel = (type: string): string => DOC_LABELS[type] ?? type
/** 只挑了 maps 这几张时，没带上的东西有哪些：「日志 3 · 角色 2」。 */
export function leftoverLine(pkg: FoundryPackage, maps: readonly string[]): string {
  const got = selectDocuments(pkg, { maps: [...maps] })
  return got ? Object.entries(got.leftovers).map(([k, n]) => `${docLabel(k)} ${n}`).join(' · ') : ''
}
/** 已经在笔记库里的那几篇（同一模组、同一条记录、原文一样）：分几次挑图时不重复放。have = 记录号 → 原文。 */
export function newEntries(entries: readonly Doc[], records: readonly string[], values: ReadonlyMap<string, Doc>, have: ReadonlyMap<string, string>): { entries: Doc[]; records: string[] } {
  const keep = records.map((_, i) => i).filter((i) => have.get(records[i]!) !== JSON.stringify(values.get(records[i]!)))
  return { entries: keep.map((i) => entries[i]!), records: keep.map((i) => records[i]!) }
}

/** 「包内其余资料」页的一条记录和它所在的合集。 */
export interface ExtraGroup { key: string; name: string; rows: Array<{ key: string; name: string; type: string; value: unknown }> }
/**
 * 存着的合集记录 → 页面上列的：已经变成地图、笔记的（只剩 { $record } 指向）不重复列；冒险里嵌着的角色、物品等逐条列。
 */
export function extraRecords(packs: ReadonlyArray<{ key: string; name: string; type: string; records: ReadonlyArray<{ id: string | number; value: unknown }> }>): ExtraGroup[] {
  const pointed = (v: unknown): boolean => isDoc(v) && typeof v.$record === 'string' && Object.keys(v).length === 1
  const called = (v: unknown, fallback: string): string => (isDoc(v) && typeof v.name === 'string' && v.name ? v.name : isDoc(v) && typeof v._id === 'string' ? v._id : fallback)
  return packs.flatMap((p) => {
    const rows = p.records.flatMap(({ id, value }) => {
      if (pointed(value)) return []
      const key = `${p.key}|${id}`
      if (p.type !== 'Adventure' || !isDoc(value)) return [{ key, name: called(value, String(id)), type: p.type, value }]
      const kids = Object.entries(ADVENTURE_KINDS).flatMap(([field, type]) => (Array.isArray(value[field]) ? (value[field] as unknown[]).flatMap((x, i) => (pointed(x) ? [] : [{ key: `${key}/${field}/${i}`, name: called(x, `${i + 1}`), type, value: x }])) : []))
      const own = Object.fromEntries(Object.entries(value).filter(([k]) => !(k in ADVENTURE_KINDS)))
      return [{ key, name: called(value, String(id)), type: p.type, value: own }, ...kids]
    })
    return rows.length ? [{ key: p.key, name: p.name, rows }] : []
  })
}
/** 冒险记录里装着文档的那几格 → 类型。 */
const ADVENTURE_KINDS: Record<string, string> = { actors: 'Actor', combats: 'Combat', items: 'Item', journal: 'JournalEntry', scenes: 'Scene', tables: 'RollTable', macros: 'Macro', cards: 'Cards', playlists: 'Playlist', folders: 'Folder' }
