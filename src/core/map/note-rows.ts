// 左栏【笔记】的行（稿 §5.3，单元 2 指令 §4）：自动的四组（note-places.ts 排好的）和「我的文件夹」合成一棵树，再按展开、搜索摊平成一行行。只算不写。
//   一篇 = 一行：好几页的日志显示成文件夹，每页是一篇。交进来的笔记已经按全知 / 限知过滤过，看不见的不在里面，也不算数。
import { hitRanges, pageHit, type Note, type NoteFolder } from './journal'
import { unitKey, type PlaceGroups, type PlaceKind, type PlaceNode, type PlacedNote } from './note-places'
import type { SortMode } from './tree'

export type NoteRowKind = 'group' | PlaceKind | 'folder' | 'book' | 'note'
export interface Unit { note: string; page: string | null }
export interface NoteNode {
  key: string; kind: NoteRowKind; name: string; icon?: string; hint?: string; pending?: boolean
  /** 自动那几组里是什么东西（refKey，或 folder:编号）；我的文件夹里是文件夹、日志的编号。 */
  at?: string
  unit?: Unit; via?: PlacedNote['via']; /** 同一处的别的几个图钉。 */ more?: string[]; secret?: boolean; bad?: boolean
  /** 这一行写的是地点名（地点只有一篇原件笔记，合成一行）：点它先过去。 */
  spot?: string
  /** 几篇照资料出的合成一行（一栋建筑一行，稿 §10.9）。 */
  units?: Unit[]
  /** 这一篇带着下级：装下级的那个文件夹。 */
  box?: string
  kids: NoteNode[]; count: number; depth: number; path: string; up?: NoteNode
}
export interface NoteTreeRow {
  key: string; kind: NoteRowKind; depth: number; name: string; icon?: string; hint?: string; count?: number; countTip?: string; open?: boolean; current?: boolean; dim?: boolean; path: string
  hits?: Array<[number, number]>; line?: { text: string; hits: Array<[number, number]> }; leaf?: boolean
  node: NoteNode
}
export interface NoteModelInput {
  groups: PlaceGroups
  notes: readonly Note[]; folders: readonly NoteFolder[]
  /** 好几页的日志（按存档里实际有几页，不按现在看得见几页）。 */
  books: ReadonlySet<string>
  /** 放在哪个东西上了的笔记，包括那个东西现在看不见的。 */
  placed: ReadonlySet<string>
  order: SortMode
  /** 原件笔记（没动过的）：只挂着它一篇的地点合成一行；不进我的文件夹。 */
  original?: (note: string) => boolean
  /** 照资料出的那一篇（改过但没改名也算）：在地点下面不另起名字，写地点的。 */
  data?: (note: Note) => boolean
  /** 限知：里面一篇都看不见的文件夹整个不列，免得名字漏出来。 */
  limited: boolean
  /** 有这么一篇（看不看得见都算）：限知下看不见的那一篇带着下级时，下级提到上一层。 */
  exists?: (note: string) => boolean
}
export interface NoteModel { roots: NoteNode[]; /** 每一篇放在哪几处（不含我的文件夹）。 */ where: ReadonlyMap<string, ReadonlyArray<{ node: NoteNode; via: PlacedNote['via'] }>> }

const GROUPS: ReadonlyArray<{ key: keyof PlaceGroups; name: string }> = [{ key: 'maps', name: '地图上的笔记' }, { key: 'people', name: '人物身上的笔记' }, { key: 'items', name: '物品上的笔记' }, { key: 'entries', name: '资料条目上的笔记' }]
export const MINE = 'g:mine'
const ICON: Partial<Record<NoteRowKind, string>> = { layer: 'stack', atlas: 'folder-simple', chapter: 'folder-simple', folder: 'folder-simple', book: 'folder-simple', scene: 'map-trifold', area: 'polygon', spot: 'map-pin', person: 'user', item: 'flask', entry: 'book-open' }
const byName = (a: { name: string }, b: { name: string }): number => a.name.localeCompare(b.name, 'zh-Hans-CN')

export function noteModel(i: NoteModelInput): NoteModel {
  const notes = new Map(i.notes.map((n) => [n.id, n])), where = new Map<string, Array<{ node: NoteNode; via: PlacedNote['via'] }>>()
  const cmp = (a: { name: string; sort: number }, b: { name: string; sort: number }): number => (i.order === 'name' ? 0 : a.sort - b.sort) || byName(a, b)
  const node = (kind: NoteRowKind, key: string, name: string, more: Partial<NoteNode> = {}): NoteNode => ({ key, kind, name, ...(ICON[kind] ? { icon: ICON[kind]! } : {}), kids: [], count: 0, depth: 0, path: '', ...more })
  /** 一篇：名字、锁、读不读得出。 */
  function leaf(u: Unit, under: string, via?: PlacedNote['via']): NoteNode | null {
    const n = notes.get(u.note), at = u.page === null ? 0 : n?.pages.findIndex((p) => p.id === u.page) ?? -1, p = n?.pages[at]
    if (!n || (u.page !== null && !p)) return null
    const secret = n.secret || !!p?.secret
    return node('note', `n:${unitKey(u)}@${under}`, (u.page === null ? n.name : p!.name) || (u.page === null ? '没有名字的笔记' : `第 ${at + 1} 页`), { icon: secret ? 'lock' : 'file-text', unit: { note: u.note, page: u.page }, secret, bad: u.page === null ? n.pages.some((x) => !x.readable) : !p!.readable, ...(via ? { via } : {}) })
  }
  // ───── 自动的几组 ─────
  const note = (u: Unit, node: NoteNode, via: PlacedNote['via']): void => { const k = unitKey(u), a = where.get(k); if (a) a.push({ node, via }); else where.set(k, [{ node, via }]) }
  /** 地点上照资料出的那几篇合成的一行：写地点名；一篇 = 点开就是它（在地点下面时），几篇 = 点它过去看右栏。 */
  function dataRow(x: PlaceNode, data: readonly PlacedNote[], key: string): NoteNode | null {
    if (data.length === 1) {
      const l = leaf(data[0]!, key, data[0]!.via)
      if (!l) return null
      const row: NoteNode = { ...l, name: x.name, at: x.key }
      note(data[0]!, row, data[0]!.via)
      return row
    }
    const l = data.flatMap((r) => leaf(r, key, r.via) ?? [])
    if (!l.length) return null
    const row = node('spot', `${key}+`, x.name, { at: x.key, spot: x.key, icon: 'map-pin', units: l.map((n) => n.unit!), ...(l.every((n) => n.secret) ? { secret: true } : {}) })
    for (const r of data) note(r, row, r.via)
    return row
  }
  const place = (x: PlaceNode, group: string): NoteNode => {
    const data = x.kind === 'spot' ? x.notes.filter((r) => { const n = notes.get(r.note); return !!n && !!i.data?.(n) }) : []
    // 地点上只有照资料出的那几篇：地点本身就是一行
    if (data.length && data.length === x.notes.length && !x.kids.length) {
      const row = dataRow(x, data, `p:${x.key}`)
      if (row) return data.length === 1 ? { ...row, icon: 'map-pin', spot: x.key } : row
    }
    const me = node(x.kind, `p:${x.key}`, x.name, { at: x.key, ...(x.hint ? { hint: x.hint } : {}), ...(x.pending ? { pending: true } : {}) })
    if (data.length) { const row = dataRow(x, data, me.key); if (row) me.kids.push(row) }
    for (const r of x.notes) { if (data.includes(r)) continue; const l = leaf(r, me.key, r.via); if (!l) continue; if (r.more) l.more = r.more; me.kids.push(l); note(r, me, r.via) }
    if (i.order === 'name') me.kids.sort(byName)
    me.kids.push(...x.kids.map((k) => place(k, group)))
    return me
  }
  const roots = GROUPS.flatMap((g) => { const l = i.groups[g.key].map((x) => place(x, g.key)); return l.length ? [node('group', `g:${g.key}`, g.name, { kids: l })] : [] })
  // ───── 我的文件夹 ─────
  const ids = new Set(i.folders.map((f) => f.id)), home = (id: string | null): string | null => (id && ids.has(id) ? id : null)
  // 上级绕成一圈的文件夹当最外层，不会丢
  const parents = new Map(i.folders.map((f) => [f.id, f.parent]))
  const up = new Map(i.folders.map((f) => { const seen = new Set([f.id]); let p = home(f.parent); while (p && !seen.has(p)) { seen.add(p); p = home(parents.get(p) ?? null) } return [f.id, p ? null : home(f.parent)] }))
  // 各层里有什么，分一次组（几千篇、上千个文件夹时不反复扫全表）
  const group = <T>(rows: readonly T[], at: (x: T) => string | null): Map<string | null, T[]> => { const m = new Map<string | null, T[]>(); for (const x of rows) { const k = at(x), l = m.get(k); if (l) l.push(x); else m.set(k, [x]) } return m }
  const subFolders = group(i.folders, (f) => up.get(f.id) ?? null), homed = group(i.notes, (n) => home(n.folder))
  /** 带下级的那一篇：文件夹编号 → 笔记。 */
  const heads = new Map(i.folders.flatMap((f) => { const n = f.note ? notes.get(f.note) : undefined; return n && n.folder === f.id && !i.books.has(n.id) ? [[f.id, n] as const] : [] }))
  const inside = (folder: string | null): NoteNode[] => {
    const here = folder ? `f:${folder}` : MINE, boxes: Array<{ name: string; sort: number; make: () => NoteNode[] }> = [], own: Array<{ name: string; sort: number; make: () => NoteNode[] }> = []
    const note = (n: Note): { name: string; sort: number; make: () => NoteNode[] } => ({ name: n.name, sort: n.sort, make: () => { const l = leaf({ note: n.id, page: null }, here); return l ? [l] : [] } })
    /** 一层里的：这个文件夹自己的，加上限知下看不见的那一篇底下提上来的。 */
    const gather = (at: string | null): void => {
      for (const f of subFolders.get(at) ?? []) {
        const head = heads.get(f.id)
        if (i.limited && f.note && !notes.has(f.note) && i.exists?.(f.note)) gather(f.id)
        else if (head) own.push({ name: head.name, sort: f.sort, make: () => { const l = leaf({ note: head.id, page: null }, here); return l ? [{ ...l, box: f.id, at: f.id, kids: inside(f.id) }] : [] } })
        else boxes.push({ name: f.name, sort: f.sort, make: () => [node('folder', `f:${f.id}`, f.name || '没有名字的文件夹', { at: f.id, kids: inside(f.id) })] })
      }
      for (const n of homed.get(at) ?? []) {
        if (i.books.has(n.id)) boxes.push({ name: n.name, sort: n.sort, make: () => [node('book', `b:${n.id}`, n.name || '没有名字的日志', { at: n.id, secret: n.secret, ...(n.secret ? { icon: 'lock' } : {}), kids: n.pages.flatMap((p) => leaf({ note: n.id, page: p.id }, `b:${n.id}`) ?? []) })] })
        else if (!i.original?.(n.id) && heads.get(at ?? '')?.id !== n.id && (at !== null || n.top || !i.placed.has(n.id))) own.push(note(n))
      }
    }
    gather(folder)
    return [...boxes.sort(cmp), ...own.sort(cmp)].flatMap((b) => b.make())
  }
  roots.push(node('group', MINE, '我的文件夹', { kids: inside(null) }))
  // ───── 数、深浅、路径、灰字 ─────
  const finish = (x: NoteNode, depth: number, path: string, up?: NoteNode): Set<string> => {
    if (up) x.up = up
    x.depth = depth; x.path = path ? `${path} › ${x.name}` : x.name
    const all = new Set<string>((x.unit ? [x.unit] : x.units ?? []).map(unitKey))
    x.kids = x.kids.filter((k) => { const s = finish(k, depth + 1, x.path, x); if (i.limited && !s.size && (k.kind === 'folder' || k.kind === 'book')) return false; for (const u of s) all.add(u); return true })
    x.count = all.size
    if (x.unit) { const hint = hintOf(x, where.get(unitKey(x.unit)) ?? []); if (hint) x.hint = hint }
    return all
  }
  for (const r of roots) finish(r, 0, '')
  return { roots, where }
}
/** 灰字：在一个东西下面，写还放在别处几处；在我的文件夹里，写放在哪。 */
function hintOf(x: NoteNode, at: ReadonlyArray<{ node: NoteNode; via: PlacedNote['via'] }>): string {
  if (x.via) { const more = at.length - 1; return [x.via.kind === 'pin' ? '图钉' : '', more > 0 ? `另有 ${more} 处` : ''].filter(Boolean).join(' · ') }
  if (!at.length) return ''
  const first = at[0]!, name = first.via.kind === 'pin' ? '图钉' : first.node.name
  return at.length > 1 ? `${name} 等 ${at.length} 处` : name
}

export interface FlatInput { open: (n: NoteNode) => boolean; query?: string; /** 选中的行；打开着的那一篇，几处都是选中的样子。 */ selected?: string | null; unit?: string | null; notes?: ReadonlyMap<string, Note>; books?: ReadonlySet<string> }
export function flatRows(roots: readonly NoteNode[], f: FlatInput): NoteTreeRow[] {
  const q = f.query?.trim() ?? '', out: NoteTreeRow[] = []
  const row = (x: NoteNode, more: Partial<NoteTreeRow>): NoteTreeRow => ({
    key: x.key, kind: x.kind, depth: x.depth, name: x.name, path: x.path, node: x, ...(x.icon ? { icon: x.icon } : {}), ...(x.hint ? { hint: x.hint } : {}),
    ...((x.unit || x.units) && !x.box ? { leaf: true } : { count: x.count, countTip: `${x.count} 篇笔记` }), ...(x.key === f.selected || (x.unit ? [x.unit] : x.units ?? []).some((u) => unitKey(u) === f.unit) ? { current: true } : {}), ...more,
  })
  if (!q) {
    const walk = (x: NoteNode): void => { const open = x.kids.length || x.kind === 'group' || x.kind === 'folder' || x.kind === 'book' ? f.open(x) : undefined; out.push(row(x, open === undefined ? {} : { open })); if (open) x.kids.forEach(walk) }
    roots.forEach(walk)
    return out
  }
  /** held = 上级的名字已经搜到：下面的全部留着。交回这一枝要不要留。 */
  const find = (x: NoteNode, held: boolean, into: NoteTreeRow[]): boolean => {
    const own = x.kind === 'group' ? [] : hitRanges(x.name, q)
    const units = x.unit ? [x.unit] : x.units
    if (units) {
      let hit: ReturnType<typeof pageHit> = null
      for (const u of units) { const n = f.notes?.get(u.note), p = n?.pages.find((y) => y.id === u.page) ?? n?.pages[0] ?? null; hit = n ? pageHit(n, p, q, u.page !== null) : null; if (hit) break }
      const at = into.length, below: NoteTreeRow[] = []
      for (const k of x.kids) find(k, held || own.length > 0, below)
      if (!hit && !own.length && !held && !below.length) return false
      const r = row(x, { ...(own.length ? { hits: own } : {}), ...(hit?.by === 'text' && !own.length ? { line: lineOf(hit.text!) } : {}), ...(!hit && !own.length && !held ? { dim: true } : {}), ...(x.kids.length ? { open: f.open(x) } : {}) })
      if (r.dim) { delete r.count; delete r.countTip }
      into.splice(at, 0, r, ...(r.open ? below : []))
      return true
    }
    const at = into.length, below: NoteTreeRow[] = [], hit = own.length > 0
    for (const k of x.kids) find(k, held || hit, below)
    if (!below.length && !hit && !held) return false
    const dim = !hit && !held, r = row(x, { ...(hit ? { hits: own } : {}), ...(dim ? { dim: true } : {}), open: f.open(x) })
    if (dim) { delete r.count; delete r.countTip }
    into.splice(at, 0, r, ...(r.open ? below : []))
    return true
  }
  for (const r of roots) find(r, false, out)
  return out
}
const lineOf = (t: { before: string; hit: string; after: string }): { text: string; hits: Array<[number, number]> } => ({ text: t.before + t.hit + t.after, hits: [[t.before.length, t.before.length + t.hit.length]] })

/** 能展开的行（全部展开、收起用）。 */
export function folds(roots: readonly NoteNode[]): NoteNode[] { const out: NoteNode[] = []; const walk = (x: NoteNode): void => { if (x.kids.length) out.push(x); x.kids.forEach(walk) }; roots.forEach(walk); return out }
/** 走到这一行要经过的各级（不含自己）。 */
export function chainTo(roots: readonly NoteNode[], hit: (n: NoteNode) => boolean): { node: NoteNode; above: NoteNode[] } | null {
  const walk = (x: NoteNode, above: NoteNode[]): { node: NoteNode; above: NoteNode[] } | null => { if (hit(x)) return { node: x, above }; for (const k of x.kids) { const r = walk(k, [...above, x]); if (r) return r } return null }
  for (const r of roots) { const x = walk(r, []); if (x) return x }
  return null
}
