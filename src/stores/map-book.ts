// 资料库的一本书放进战役（整本、点名几张、再导补缺、补墙都走这一条）：
//   整本应该有什么（core/map/book-plan.ts）→ 对照战役里已有的、用户改过删过的、上次没取到的 → 要新建、要补的 → 取原件 → 一次写完 → 报实际结果。
//   都齐了 = 一个字都不写。中途停下、出错 = 退回开始之前，这次新存的原件也清掉。
import type { ComputedRef } from 'vue'
import { cutBook, NOTES_ONLY, type BookCut } from '../core/map/book-cut'
import { playerWalls, wallPlayers } from '../core/map/player-walls'
import { bookOfScene, bookOfSource, sameBook, type Book } from '../core/map/book-origin'
import { linksDue, outlineOf, planBook, sortsDue, type BookHere, type BookOutline, type PlacedMap } from '../core/map/book-plan'
import type { BookPin } from '../core/map/book-place'
import { atlasOfScene } from '../core/map/atlas'
import { MAP_FLAG, parentOf, type MapView, type SceneData } from '../core/map/data'
import { NO_READER, type ImportAnalysis, type ImportInput } from '../core/map/content/import'
import type { AutoTarget, ImportPlan, Ref } from '../core/map/content/plan'
import { uniqueMapNames } from '../core/map/content/plan-edit'
import type { MapContentService } from '../core/map/content/service'
import type { MapLayer } from '../core/map/layers'
import { noteRefs } from '../core/map/journal'
import { parseEditKey, type SourceDoc } from '../core/map/sources/records'
import type { SourceLocation } from '../core/map/sources/types'
import { corpusForImport, corpusRef, type CorpusProp } from '../library/maps'
import { libraryVehicles, vehicleNote, type LibraryMapDeps } from './map-corpus-source'
import type { PlaceResult } from './map-import'

type Row = Record<string, unknown>
export interface BookAsk { set: string; prop: CorpusProp; corpus: string; maps: readonly string[]; whole?: boolean }
export interface BookTarget { atlas: { id: string } | { name: string }; parent: string | null }
export interface BookOutcome {
  /** 存档有没有变（没变 = 都齐了，或什么都没进来）。 */
  changed: boolean
  first: string | null
  atlas: string | null
  /** 新放进来的图（战役编号）；玩家版并在主图上，不另算。 */
  scenes: string[]
  notes: number
  /** 这次要、也进来了的图；要了没给出来的。 */
  landed: string[]
  missing: string[]
  problems: string[]
}

interface Deps {
  content: () => MapContentService | null
  bytes: (asset: string) => Promise<Uint8Array | null>
  corpus: LibraryMapDeps
  view: ComputedRef<MapView>
  scenes: ComputedRef<SceneData[]>
  sources: ComputedRef<SourceDoc[]>
  layers: ComputedRef<MapLayer[]>
  byId: ComputedRef<Map<string, SceneData>>
  ensureSources: (scene: string, opts?: { build?: boolean }) => Promise<void>
  edit: (id: string, change: (s: Row) => Row) => Promise<void>
  write: (fn: (map: unknown) => Row) => void
  snapshot: () => Row | undefined
  restore: (map: Row | undefined) => void
  notesDue: (cut: BookCut, opts: { full: boolean; pins: readonly BookPin[] }) => boolean
  importApi: () => {
    analyzeFrom: (at: SourceLocation, onStep?: undefined, signal?: AbortSignal) => Promise<ImportAnalysis>
    buildPlan: (a: ImportAnalysis, target: AutoTarget) => ImportPlan
    validatePlan: (a: ImportAnalysis, plan: ImportPlan) => string[]
    placePlan: (a: ImportAnalysis, plan: ImportPlan, opts: { open?: boolean; signal?: AbortSignal }) => Promise<PlaceResult>
    discardAnalysis: (a: ImportAnalysis) => Promise<number>
    sweep: (hashes: readonly string[]) => Promise<string[]>
    libraryInputs: (pack: string, ref: string, signal?: AbortSignal) => Promise<ImportInput[]>
  }
}

const mapKey = (s: unknown): string | null => { const m = (s as { flags?: Record<string, { libraryMap?: { map?: unknown } }> } | undefined)?.flags?.[MAP_FLAG]?.libraryMap?.map; return typeof m === 'string' ? m : null }
const why = (e: unknown): string => (e instanceof Error ? e.message : String(e))
const refId = (r: Ref): string => ('key' in r ? `new:${r.key}` : r.id)

export function useMapBook(d: Deps) {
  /** 一张战役图是这本书的哪几张库里的图（主图和并进来的玩家版）。 */
  function libraryKeys(scene: SceneData | undefined, book: Book): string[] {
    const at = bookOfScene(scene), key = mapKey(scene)
    if (!at || !sameBook(at, book)) return []
    const players = (scene!.flags as Record<string, { libraryMap?: { players?: Array<{ map?: unknown }> } }>)[MAP_FLAG]?.libraryMap?.players ?? []
    return [key, ...players.map((p) => p.map)].filter((x): x is string => typeof x === 'string')
  }
  const sourcesOf = (book: Book): SourceDoc[] => d.sources.value.filter((s) => { const b = bookOfSource(s); return !!b && sameBook(b, book) })
  const parsed = async (s: SourceDoc): Promise<{ file: SourceDoc['files'][number]; data: unknown } | null> => {
    const file = s.files.find((f) => f.path === s.entry), bytes = file ? await d.bytes(file.asset) : null
    return file && bytes ? { file, data: JSON.parse(new TextDecoder().decode(bytes)) as unknown } : null
  }
  const saidNoWalls = (data: unknown): string[] | undefined => (data as { 'trpg-book'?: { noWalls?: string[] } })['trpg-book']?.noWalls

  /** 这本书在本战役里有过哪些图（现在有的、导过又删了的），上次哪些没取到墙。 */
  async function hereOf(book: Book): Promise<BookHere> {
    const mine = sourcesOf(book), scenes = new Map<string, string[]>(), noWalls = new Set<string>()
    for (const s of d.scenes.value) if (libraryKeys(s, book).length) { const k = mapKey(s)!; scenes.set(k, [...(scenes.get(k) ?? []), s._id]) }
    for (const s of mine) if (s.entry.endsWith('.book.json')) for (const k of saidNoWalls((await parsed(s))?.data ?? {}) ?? []) noWalls.add(k)
    const known = new Set([...d.scenes.value.flatMap((s) => libraryKeys(s, book)), ...mine.flatMap((s) => Object.keys(s.notes ?? {}).flatMap((k) => { const at = parseEditKey(k); return at?.item === 'map' ? [at.id] : [] }))])
    const merged = new Set(d.scenes.value.flatMap((s) => libraryKeys(s, book).slice(1)))
    return { scenes, known, merged, noWalls: [...noWalls] }
  }

  /** 这本书在本战役里的全部图钉（资料、种类、编号三样都对才算：中文版、英文版是两本）。 */
  async function pinsOf(book: Book, also: Iterable<string> = []): Promise<BookPin[]> {
    const mine = (id: string): boolean => { const b = bookOfScene(d.byId.value.get(id)); return !!b && sameBook(b, book) }
    for (const id of new Set([...also, ...d.scenes.value.filter((s) => mine(s._id)).map((s) => s._id)])) await d.ensureSources(id, { build: true }) // 换了机器、清过缓存：主动导入就从原件重读，不然认不出已有的图钉
    return d.layers.value.flatMap((l) => (!l.meta?.pinOrder || !l.scene || !mine(l.scene) ? [] : l.features.flatMap((f) => {
      // 图上没有区块层的（作者把玩家版标成普通图的那种）：区块编号记在图钉原件自己身上
      const ref = (f.properties.libRef ?? (f.properties.flags as Record<string, { libRef?: unknown }> | undefined)?.[MAP_FLAG]?.libRef) as { area?: unknown } | undefined
      return typeof ref?.area === 'string' ? [{ scene: l.scene!, layer: l.id, feature: f.id, area: ref.area, notes: noteRefs(f.properties.note) }] : []
    })))
  }
  const mapsIn = (scenes: Iterable<string>, book: Book): Array<{ map: string; scene: string }> => [...scenes].flatMap((id) => libraryKeys(d.byId.value.get(id), book).map((map) => ({ map, scene: id })))

  // ───── 补墙：只填空着的 ─────
  interface Walls { fresh: Map<string, Row>; keys: string[]; files: Map<string, SourceDoc['files']>; stored: string[]; filled: Set<string>; left: number }
  /** 空着的那一项才填：用户自己画过、改过的不动。 */
  function fill<T extends object>(s: T, from: Row | undefined): T | null {
    const add: Row = {}
    for (const k of ['walls', 'lights', 'regions']) { const v = from?.[k] as unknown[] | undefined; if (v?.length && !((s as Row)[k] as unknown[] | undefined)?.length) add[k] = v }
    return Object.keys(add).length ? { ...s, ...add } : null
  }
  /** 取回墙和灯，把要换的原件备好（玩家版的墙只在原件里）。这一步不写存档。 */
  async function fetchWalls(book: Book, keys: readonly string[], stored: string[], signal?: AbortSignal): Promise<Walls> {
    const got = await d.importApi().libraryInputs(book.set, corpusRef(book.prop as CorpusProp, book.corpus, keys), signal)
    const read = async (end: string): Promise<unknown> => { const f = got.find((x) => x.path.endsWith(end))?.file; return f ? JSON.parse(await (f instanceof Blob ? f : new Blob([f as BlobPart])).text()) : null }
    const fresh = new Map(((await read('.scenes.json')) as Row[] | null ?? []).flatMap((s) => { const k = mapKey(s); return k ? [[k, s] as const] : [] }))
    // 没给出来的图 = 也还没取到
    const still = new Set([...(saidNoWalls(await read('.book.json') ?? {}) ?? []), ...keys.filter((k) => !fresh.has(k))])
    const out: Walls = { fresh, keys: [...keys], files: new Map(), stored, filled: new Set(), left: keys.filter((k) => still.has(k)).length }
    await rewrite(book, out, still, signal)
    return out
  }
  /** 把存着的原件里空着的墙和灯也填上（以后重建读得到）；这一步不写存档。 */
  async function rewrite(book: Book, out: Walls, still: ReadonlySet<string>, signal?: AbortSignal): Promise<void> {
    const content = d.content(), keys = out.keys, { fresh, stored } = out
    if (!content) throw new Error('地图读取器没起来')
    for (const s of sourcesOf(book)) {
      const own = await parsed(s)
      if (!own) continue
      let next: unknown = null
      if (own.file.path.endsWith('.scenes.json') && Array.isArray(own.data)) {
        const rows = own.data.map((x: Row) => { const k = mapKey(x), f = k && keys.includes(k) ? fill(x, fresh.get(k)) : null; if (f) out.filled.add(k!); return f ?? x })
        if (rows.some((x, i) => x !== (own.data as unknown[])[i])) next = rows
      } else if (own.file.path.endsWith('.book.json')) {
        const said = saidNoWalls(own.data), left = said?.filter((k) => !keys.includes(k) || still.has(k))
        if (said && left!.length !== said.length) { const { noWalls: _n, ...rest } = (own.data as { 'trpg-book': Row })['trpg-book']; next = { ...(own.data as Row), 'trpg-book': { ...rest, ...(left!.length ? { noWalls: left } : {}) } } }
      }
      if (!next) continue
      const saved = await content.reader().ingest([{ path: own.file.path, file: new Blob([JSON.stringify(next)], { type: 'application/json' }) }]), record = saved.files[0]
      stored.push(...saved.added)
      if (!record) throw new Error(`「${s.name}」补上墙以后没存成`)
      // 换了原件，读取缓存跟着重建；先建好再写，图钉不会有一刻读不出来
      const files = s.files.map((f) => (f.path === own.file.path ? { ...record } : f)), after = { ...s, files }
      if (s.reader !== NO_READER) await content.open(after, d.sources.value.map((x) => (x.id === s.id ? after : x)), { build: true })
      signal?.throwIfAborted()
      out.files.set(s.id, files)
    }
  }
  /** 这本书存着的作者场景原件里的全部场景。 */
  async function storedScenes(book: Book): Promise<Row[]> {
    const rows: Row[] = []
    for (const s of sourcesOf(book)) if (s.entry.endsWith('.scenes.json')) { const got = (await parsed(s))?.data; if (Array.isArray(got)) rows.push(...(got as Row[])) }
    return rows
  }
  /** 墙写在玩家版上、主图还空着的（以前漏接的）：原件里有玩家版就地换算，没有的要去取。只看这次要的那些图。 */
  async function borrowedFor(book: Book, data: unknown, scope: ReadonlySet<string> | null): Promise<{ local: Walls['fresh']; fetch: string[]; unaligned: string[] }> {
    const empty = d.scenes.value.flatMap((s) => { const k = libraryKeys(s, book)[0]; return k && (!scope || scope.has(k)) && (['walls', 'lights', 'regions'] as const).some((f) => !(s as unknown as Partial<Record<typeof f, unknown[]>>)[f]?.length) ? [{ k, s }] : [] })
    const theirs = empty.filter(({ k }) => wallPlayers(data, [k]).length > 0)
    const local: Walls['fresh'] = new Map(), fetch: string[] = [], unaligned: string[] = []
    if (!theirs.length) return { local, fetch, unaligned }
    const rows = await storedScenes(book), got = playerWalls(rows, data)
    const has = new Set(rows.map((r) => mapKey(r)))
    for (const { k, s } of theirs) {
      const from = got.fill.get(k)
      if (from) { if (fill(s, from as Row)) local.set(k, from as Row) } else if (wallPlayers(data, [k]).some((p) => !has.has(p))) fetch.push(k)
    }
    return { local, fetch, unaligned: got.unaligned }
  }
  async function putWalls(book: Book, w: Walls): Promise<void> {
    for (const s of [...d.scenes.value]) {
      const k = mapKey(s)
      if (!k || !w.keys.includes(k) || !libraryKeys(s, book).includes(k) || !fill(s, w.fresh.get(k))) continue
      await d.edit(s._id, (now) => fill(now, w.fresh.get(k)) ?? now)
      w.filled.add(k)
    }
    if (w.files.size) d.write((map) => ({ ...(map as Row), sources: ((map as { sources?: Array<{ id: string }> }).sources ?? []).map((s) => (w.files.has(s.id) ? { ...s, files: w.files.get(s.id) } : s)) }))
  }

  // ───── 上下级、先后 ─────
  const placed = (book: Book): PlacedMap[] => d.scenes.value.flatMap((s) => { const k = libraryKeys(s, book)[0]; return k ? [{ id: s._id, key: k, atlas: atlasOfScene(d.view.value, s), parent: parentOf(s) }] : [] })
  /** 计划里的新图接到该接的上级（同批的、战役里已有的同一条规矩）。交回：已有的图里要接到新图下面的。 */
  function linkPlan(plan: ImportPlan, a: ImportAnalysis, book: Book, o: BookOutline): { plan: ImportPlan; later: Array<[string, string]> } {
    const own = (m: ImportPlan['maps'][number]): string | null => (m.fvtt ? a.vtt[m.fvtt.source]?.scenes.find((s) => s.id === m.fvtt!.scene)?.library?.map ?? null : null)
    const rows = plan.maps.flatMap((m): PlacedMap[] => { const k = own(m); return k ? [{ id: `new:${m.key}`, key: k, atlas: refId(m.atlas), parent: null }] : [] })
    const due = linksDue(o, [...placed(book), ...rows], new Set(rows.map((r) => r.id)))
    const up = new Map(due), ref = (id: string): Ref => (id.startsWith('new:') ? { key: id.slice(4) } : { id })
    return { plan: { ...plan, maps: plan.maps.map((m) => { const p = up.get(`new:${m.key}`); return p ? { ...m, parent: ref(p) } : m }) }, later: due.filter(([c]) => !c.startsWith('new:')).map(([c, p]) => [c, p.slice(4)]) }
  }
  async function settleOrder(book: Book, o: BookOutline, fresh: ReadonlySet<string>): Promise<void> {
    const key = new Map(placed(book).map((x) => [x.id, x.key])), groups = new Map<string, SceneData[]>()
    for (const s of d.scenes.value) { const at = `${atlasOfScene(d.view.value, s) ?? ''}|${parentOf(s) ?? ''}`; groups.set(at, [...(groups.get(at) ?? []), s]) }
    for (const list of groups.values()) {
      if (!list.some((s) => fresh.has(s._id))) continue
      const due = sortsDue(o.order, list.map((s) => ({ id: s._id, key: key.get(s._id) ?? null, sort: s.sort ?? 0 })), fresh)
      for (const [id, sort] of due) if (d.byId.value.get(id)?.sort !== sort) await d.edit(id, (s) => ({ ...s, sort }))
    }
  }

  /** 放一本书。失败抛错（存档已退回开始之前）。 */
  async function placeBook(ask: BookAsk, target: BookTarget, signal?: AbortSignal): Promise<BookOutcome> {
    const { head, data } = await corpusForImport(d.corpus.lib(), ask.set, ask.prop, ask.corpus)
    const book: Book = { set: ask.set, prop: ask.prop, corpus: String(head.id) }, whole = !!ask.whole
    const own = outlineOf(data), wantsVehicle = whole || ask.maps.some((m) => !own.order.includes(m) && !own.alias.has(m))
    const vehicles = wantsVehicle ? await libraryVehicles(d.corpus, ask.set, head, data) : { images: [], state: 'none' as const }
    signal?.throwIfAborted()
    const o = vehicles.images.length ? outlineOf([...data, { entries: vehicles.images }]) : own
    const todo = planBook(o, await hereOf(book), { whole, maps: ask.maps })
    const cut = cutBook({ set: book.set, prop: book.prop, corpus: book.corpus, name: String(head.name ?? head.id), data, contents: head.contents })
    const notes = whole && !todo.create.length && d.notesDue(cut, { full: true, pins: await pinsOf(book) })
    const out: BookOutcome = { changed: false, first: null, atlas: null, scenes: [], notes: 0, landed: [], missing: [], problems: [] }
    const borrowed = await borrowedFor(book, data, whole ? null : new Set([...ask.maps, ...ask.maps.flatMap((m) => o.players.get(m) ?? [])]))
    const refill = [...new Set([...todo.refill, ...borrowed.fetch])]
    out.problems.push(...borrowed.unaligned.map((name) => `「${name}」：玩家版的墙没有对齐依据，没放上`))
    if (whole && vehicleNote(vehicles.state)) out.problems.push(vehicleNote(vehicles.state)!)
    if (todo.unsure.length) out.problems.push(`有 ${todo.unsure.length} 张玩家版没有自动放：它的主图在战役里不止一张`)
    if (todo.apart.length) out.problems.push(`有 ${todo.apart.length} 张玩家版没有自动放：它已经单独是一张图，没有并到主图上`)
    if (!todo.create.length && !notes && !refill.length && !borrowed.local.size) return out

    const api = d.importApi(), before = d.snapshot(), stored: string[] = []
    let a: ImportAnalysis | null = null
    try {
      // 先把要的都取齐，再写
      if (todo.create.length || notes) {
        const maps = !todo.create.length ? [NOTES_ONLY] : whole && todo.create.length === o.order.length ? undefined : todo.create
        a = await api.analyzeFrom({ kind: 'library', pack: book.set, ref: corpusRef(ask.prop, book.corpus, maps) }, undefined, signal)
        if (a.book) a.book = { ...a.book, full: whole }
      }
      let walls: Walls | null = null, own: Walls | null = null
      if (refill.length) {
        try { walls = await fetchWalls(book, refill, stored, signal) } catch (e) { if (signal?.aborted) throw e; out.problems.push(`墙、灯、区域这次没补上：${why(e)}`) }
      }
      const fresh = new Set<string>()
      if (a) {
        const came = Object.values(a.vtt).flatMap((v) => v.scenes.flatMap((s) => (s.library ? [s.library.map] : [])))
        // 补的图进这本书原来在的地图集（选了现成的集照选的放）
        const home = whole && 'name' in target.atlas ? placed(book).find((x) => x.atlas)?.atlas : null
        const linked = came.length ? linkPlan(api.buildPlan(a, { mode: 'new', atlas: home ? { id: home } : target.atlas, parent: target.parent, name: '' }), a, book, o) : { plan: { atlases: [], maps: [], levels: [], puts: [] } as ImportPlan, later: [] }
        const plan = uniqueMapNames(linked.plan, d.view.value), bad = api.validatePlan(a, plan)
        if (bad.length) throw new Error(bad.join('；'))
        const res = await api.placePlan(a, plan, { open: false, ...(signal ? { signal } : {}) })
        for (const id of Object.values(res.maps)) fresh.add(id)
        for (const [child, up] of linked.later) { const parent = res.maps[up]; if (parent) await d.edit(child, (s) => { const f = (s.flags ?? {}) as Row; return { ...s, flags: { ...f, [MAP_FLAG]: { ...(f[MAP_FLAG] as Row | undefined), parent } } } }) }
        if (fresh.size) await settleOrder(book, o, fresh)
        out.first = res.first; out.atlas = Object.values(res.atlases)[0] ?? home ?? null; out.notes = res.notes ?? 0; out.scenes = [...fresh]
        out.landed = todo.create.filter((k) => came.includes(k)); out.missing = todo.create.filter((k) => !came.includes(k))
        out.problems.push(...res.problems, ...(a.problems ?? []))
      }
      signal?.throwIfAborted()
      // 原件里已经有的（玩家版上的墙）不用取，就地补
      if (borrowed.local.size) {
        own = { fresh: borrowed.local, keys: [...borrowed.local.keys()], files: new Map(), stored, filled: new Set(), left: 0 }
        await rewrite(book, own, new Set(), signal)
      }
      const filled = new Set<string>()
      for (const w of [walls, own]) if (w) { await putWalls(book, w); for (const k of w.filled) filled.add(k) }
      if (filled.size) out.problems.push(`补上了 ${filled.size} 张图的墙和灯`)
      if (walls?.left) out.problems.push(`还有 ${walls.left} 张图的墙、灯、区域没取到，联网后再导一次会补`)
      signal?.throwIfAborted()
      out.changed = !!a && (out.scenes.length > 0 || out.landed.length > 0 || out.notes > 0 || notes) || filled.size > 0 || [walls, own].some((w) => !!w?.files.size)
      return out
    } catch (e) {
      d.restore(before)
      // 退回以后没人用的才清，别处共用的不动
      if (a) await api.discardAnalysis(a).catch((x: unknown) => console.warn('[trpg-assistant] 退回导入后清理新存的原件没成功', x))
      if (stored.length) await api.sweep(stored).catch((x: unknown) => console.warn('[trpg-assistant] 退回补墙后清理新存的原件没成功', x))
      throw e
    }
  }
  return { placeBook, pinsOf, mapsIn }
}
