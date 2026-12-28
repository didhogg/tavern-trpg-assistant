// 资料库的一本书放进战役（整本、点名几张、再导补缺、补墙都走这一条）：
//   要放哪几张（core/map/book-plan.ts）→ 取原件 → 一次写完 → 报实际结果。和战役里现有的图重复怎么办，落地时统一处理（content/again.ts）。
//   都齐了 = 一个字都不写。中途停下、出错 = 退回开始之前，这次新存的原件也清掉。
import type { ComputedRef } from 'vue'
import { cutBook, NOTES_ONLY, type BookCut } from '../core/map/book-cut'
import { bookOfScene, sameBook, type Book } from '../core/map/book-origin'
import { linksDue, outlineOf, planBook, sortsDue, type BookOutline, type PlacedMap } from '../core/map/book-plan'
import { matchAgain, type Coming, type Hit } from '../core/map/content/again'
import type { BookPin } from '../core/map/book-place'
import { atlasOfScene } from '../core/map/atlas'
import { MAP_FLAG, parentOf, type MapView, type SceneData } from '../core/map/data'
import { type ImportAnalysis, type ImportInput } from '../core/map/content/import'
import type { AutoTarget, ImportPlan, Ref } from '../core/map/content/plan'
import { uniqueMapNames } from '../core/map/content/plan-edit'
import type { MapLayer } from '../core/map/layers'
import { noteRefs } from '../core/map/journal'
import type { SourceLocation } from '../core/map/sources/types'
import { corpusForImport, corpusRef, type CorpusProp } from '../library/maps'
import { libraryVehicles, vehicleNote, type LibraryMapDeps } from './map-corpus-source'
import type { PlaceResult } from './map-import'

type Row = Record<string, unknown>
export interface BookAsk { set: string; prop: CorpusProp; corpus: string; maps: readonly string[]; whole?: boolean; /** 和战役里现有的图重复时怎么办。 */ again?: 'copy' | 'overwrite'; auto?: boolean; /** 点下导入那一刻的地图块。 */ since?: unknown }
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
  corpus: LibraryMapDeps
  view: ComputedRef<MapView>
  scenes: ComputedRef<SceneData[]>
  layers: ComputedRef<MapLayer[]>
  byId: ComputedRef<Map<string, SceneData>>
  ensureSources: (scene: string, opts?: { build?: boolean }) => Promise<void>
  edit: (id: string, change: (s: Row) => Row) => Promise<void>
  snapshot: () => Row | undefined
  restore: (map: Row | undefined) => void
  watchEdits: () => () => void; pause: <T>(run: () => Promise<T>) => Promise<T>
  notesDue: (cut: BookCut, opts: { full: boolean; pins: readonly BookPin[] }) => boolean
  importApi: () => {
    analyzeFrom: (at: SourceLocation, onStep?: undefined, signal?: AbortSignal) => Promise<ImportAnalysis>
    buildPlan: (a: ImportAnalysis, target: AutoTarget) => ImportPlan
    validatePlan: (a: ImportAnalysis, plan: ImportPlan) => string[]
    placePlan: (a: ImportAnalysis, plan: ImportPlan, opts: { open?: boolean; signal?: AbortSignal; since?: unknown }) => Promise<PlaceResult>
    discardAnalysis: (a: ImportAnalysis) => Promise<number>
    libraryInputs: (pack: string, ref: string, signal?: AbortSignal) => Promise<ImportInput[]>
  }
}

const mapKey = (s: unknown): string | null => { const m = (s as { flags?: Record<string, { libraryMap?: { map?: unknown } }> } | undefined)?.flags?.[MAP_FLAG]?.libraryMap?.map; return typeof m === 'string' ? m : null }
const refId = (r: Ref): string => ('key' in r ? `new:${r.key}` : r.id)

export function useMapBook(d: Deps) {
  /** 一张战役图是这本书的哪几张库里的图（主图和并进来的玩家版）。 */
  function libraryKeys(scene: SceneData | undefined, book: Book): string[] {
    const at = bookOfScene(scene), key = mapKey(scene)
    if (!at || !sameBook(at, book)) return []
    const players = (scene!.flags as Record<string, { libraryMap?: { players?: Array<{ map?: unknown }> } }>)[MAP_FLAG]?.libraryMap?.players ?? []
    return [key, ...players.map((p) => p.map)].filter((x): x is string => typeof x === 'string')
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
    const since = ask.since ?? d.snapshot()
    const { head, data } = await corpusForImport(d.corpus.lib(), ask.set, ask.prop, ask.corpus)
    const book: Book = { set: ask.set, prop: ask.prop, corpus: String(head.id) }, whole = !!ask.whole
    const own = outlineOf(data), wantsVehicle = whole || ask.maps.some((m) => !own.order.includes(m) && !own.alias.has(m))
    const vehicles = wantsVehicle ? await libraryVehicles(d.corpus, ask.set, head, data) : { images: [], state: 'none' as const }
    signal?.throwIfAborted()
    const o = vehicles.images.length ? outlineOf([...data, { entries: vehicles.images }]) : own
    const create = planBook(o, { whole, maps: ask.maps })
    const cut = cutBook({ set: book.set, prop: book.prop, corpus: book.corpus, name: String(head.name ?? head.id), data, contents: head.contents })
    const notes = whole && !create.length && d.notesDue(cut, { full: true, pins: await pinsOf(book) })
    const out: BookOutcome = { changed: false, first: null, atlas: null, scenes: [], notes: 0, landed: [], missing: [], problems: [] }
    if (whole && vehicleNote(vehicles.state)) out.problems.push(vehicleNote(vehicles.state)!)
    if (!create.length && !notes) return out

    const api = d.importApi(), before = d.snapshot()
    const stop = d.watchEdits()
    let a: ImportAnalysis | null = null
    try {
      // 先把要的都取齐，再写
      if (create.length || notes) {
        const maps = !create.length ? [NOTES_ONLY] : whole && create.length === o.order.length ? undefined : create
        a = await d.pause(() => api.analyzeFrom({ kind: 'library', pack: book.set, ref: corpusRef(ask.prop, book.corpus, maps) }, undefined, signal))
        if (a.book) a.book = { ...a.book, full: whole }
      }
      const fresh = new Set<string>()
      if (a) {
        const came = Object.values(a.vtt).flatMap((v) => v.scenes.flatMap((s) => (s.library ? [s.library.map] : [])))
        const linked = came.length ? linkPlan(api.buildPlan(a, { mode: 'new', atlas: target.atlas, parent: target.parent, name: '' }), a, book, o) : { plan: { atlases: [], maps: [], levels: [], puts: [] } as ImportPlan, later: [] }
        const plan = { ...uniqueMapNames(linked.plan, d.view.value), ...(ask.again ? { again: ask.again, atlasAuto: ask.auto } : {}) }, bad = api.validatePlan(a, plan)
        if (bad.length) throw new Error(bad.join('；'))
        const res = await api.placePlan(a, plan, { open: false, since, ...(signal ? { signal } : {}) })
        for (const id of Object.values(res.maps)) fresh.add(id)
        for (const [child, up] of linked.later) { const parent = res.maps[up]; if (parent) await d.edit(child, (s) => { const f = (s.flags ?? {}) as Row; return { ...s, flags: { ...f, [MAP_FLAG]: { ...(f[MAP_FLAG] as Row | undefined), parent } } } }) }
        if (fresh.size) await settleOrder(book, o, fresh)
        out.first = res.first; out.atlas = Object.values(res.atlases)[0] ?? null; out.notes = res.notes ?? 0; out.scenes = [...fresh]
        out.landed = create.filter((k) => came.includes(k)); out.missing = create.filter((k) => !came.includes(k))
        out.problems.push(...res.problems, ...(a.problems ?? []))
      }
      signal?.throwIfAborted()
      out.changed = !!a && (out.scenes.length > 0 || out.landed.length > 0 || out.notes > 0 || notes)
      return out
    } catch (e) {
      d.restore(before)
      // 退回以后没人用的才清，别处共用的不动
      if (a) await api.discardAnalysis(a).catch((x: unknown) => console.warn('[trpg-assistant] 退回导入后清理新存的原件没成功', x))
      throw e
    } finally { stop() }
  }
  /** 这次要放的图和战役里现有的哪几张重复（问用户那一页用）。names = 图的身份 → 书里写的名字；atlas = 要放进去的地图集。 */
  async function bookAgain(ask: BookAsk, names: ReadonlyMap<string, string>, atlas: BookTarget['atlas']): Promise<{ hits: Hit[]; total: number; missing?: string }> {
    const { head, data } = await corpusForImport(d.corpus.lib(), ask.set, ask.prop, ask.corpus)
    const o = outlineOf(data), keys = planBook(o, { whole: !!ask.whole, maps: ask.maps })
    // 并在主图上的玩家版不另算一张
    const coming: Coming[] = keys.filter((k) => !keys.includes(o.players.get(k) ?? '')).map((k) => ({ key: k, name: names.get(k) ?? '', atlas, mark: { library: [`${ask.set}|${ask.prop}|${String(head.id).toLowerCase()}|${k}`], pack: null, loose: [], files: [] } }))
    const hits = matchAgain(d.snapshot(), coming)
    return { hits, total: coming.length, missing: coming.find((c) => !hits.some((h) => h.key === c.key))?.name }
  }
  return { placeBook, bookAgain, pinsOf, mapsIn }
}
