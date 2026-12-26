// 【关联】整块的数据（稿 §5.9.6、§5.9.12）：拿 linksOf 算好的那一份，分到四块，各自排成树；搜、数、停在哪一块、排法、哪几行开着也在这里。
//   限知看不到的在最前面就去掉了，后面的数、搜、排都只认剩下的。这里不写存档。
import { computed, reactive, ref, shallowReactive, watch, type ComputedRef, type Ref } from 'vue'
import type { MapLayer } from '../../../core/map/layers'
import { layersOn } from '../../../core/map/layers'
import { linksOf, mentionersOf, tagsOf, type LinkItem, type LinksCtx } from '../../../core/map/links-of'
import { sceneSecondary } from '../../../core/map/row-info'
import { MAP_FLAG } from '../../../core/map/data'
import { bookOfScene, pickOfBook, type Book } from '../../../core/map/book-origin'
import { alikeName } from '../notes/area-link'
import { extName, isPeople, parseExt, type ExtKind } from '../../../core/map/lineage'
import { parseKey, refKey, type HolderRef, type KeyInfo } from '../../../core/map/refs'
import { sceneTilesOf } from '../../../core/map/scene-frame'
import { parseSourceLayerId } from '../../../core/map/content/views'
import { actorDocName, actorItemName } from '../../../core/map/targets'
import { nameFromHash } from '../../../library/hash-source'
import { libraryFlagHas } from '../../../library/map-identity'
import { SOURCES } from '../../../library/sources'
import { useCampaignStore } from '../../../stores/campaign'
import { useMapStore } from '../../../stores/map'
import { CATEGORIES, categoryOf, isPinned, isTrashed, useRosterStore } from '../../../stores/roster'
import { freshFolds, useFolds, type Folds } from '../../kit/tree/folds'
import { isBook, useRelLibrary, BOOKS } from './rel-library'
import { CATEGORY_ORDER } from '../../libview/registry'
import { useCategoryNames } from '../../libview/useCategoryNames'
import { tileRows } from '../feature-model'
import { useCampaignSpace } from '../manage-space'
import { useNotesUi } from '../notes/use-notes'
import { mapModel } from '../tree-model'
import { byAdded, byName, everyRel, relFilter, relFolds, relRows, tallyOf, withAway, type RelNode, type RelSort } from './rel-tree'
import { cellLine, entryNodes, isMapPart, type EntryFact } from './rows-entry'
import { mapNodes, type MapLink } from './rows-map'
import { otherNodes, type OtherFact } from './rows-other'
import { personNodes } from './rows-person'

export type BlockId = 'entry' | 'person' | 'map' | 'other'
export const BLOCKS: ReadonlyArray<{ id: BlockId; label: string; sorts: readonly [string, string] }> = [
  { id: 'entry', label: '资料', sorts: ['加的先后', '按名称'] }, { id: 'person', label: '人物', sorts: ['手动', '名字'] }, { id: 'map', label: '地图', sorts: ['手动顺序', '按名称'] }, { id: 'other', label: '其他', sorts: ['加的先后', '按名称'] },
]
type EntryKey = Extract<KeyInfo, { kind: 'entry' }>
const AWAY_ICON: Record<ExtKind, string> = { actor: 'user', item: 'flask', scene: 'map-trifold', feature: 'map-pin', note: 'file-text' }

// ───── 记在本机的：停在哪块、每块按什么排、某一类按哪列排 ─────
const read = <T>(key: string, or: T): T => { try { const v = localStorage.getItem(`trpg:rel-${key}`); return v ? JSON.parse(v) as T : or } catch { return or } }
const keep = (key: string, v: unknown): void => { try { localStorage.setItem(`trpg:rel-${key}`, JSON.stringify(v)) } catch (e) { console.warn('[trpg-assistant] 关联的排法没记住', e) } }
const picked = ref<BlockId>(read<BlockId>('block', 'entry')), sorts = reactive<Record<string, RelSort>>(read('sort', {})), colSorts = reactive<Record<string, string>>(read('cols', {}))
/** 收起过的，这次打开插件期间记着：每个东西、每一块各记各的。 */
const folded = new Map<string, Ref<Folds>>()
const foldsOf = (key: string): Ref<Folds> => { let f = folded.get(key); if (!f) { f = ref(freshFolds()); folded.set(key, f) } return f }
/** 去找过的地点：找不到的才说没了。文件、来源变了重新找。 */
const settled = shallowReactive(new Set<string>()), /** 没读出来的（来源打不开）。 */ broken = shallowReactive(new Set<string>()), asked = new Set<string>()
/** 已经补读过书里图钉的来源快照（跨对象详情切换共享，点不同图钉不反复重扫整本书 42 张图）。 */
let readBookKey = ''

/** on = 现在要不要算：资料卡没停在【关联】时不算（要把全部笔记里的标签认一遍）。不给 = 一直算。 */
export function useLinks(holder: () => HolderRef, on: () => boolean = () => true) {
  const map = useMapStore(), campaign = useCampaignStore(), roster = useRosterStore(), ui = useNotesUi(), lib = useRelLibrary(), catName = useCategoryNames(), space = useCampaignSpace()
  const nativeOf = (h: HolderRef): Parameters<typeof map.libRefsOf>[0] | null => (h.kind === 'scene' ? { kind: 'scene', id: h.scene } : h.kind === 'feature' ? { kind: 'feature', key: `${h.layer}/${h.feature}` } : null)

  /** 图块、图钉：叫什么、在哪几层；限知下设成秘密的、已经没了的 = null。 */
  const objects = computed(() => {
    const out = new Map<string, { name: string; levels: readonly string[] }>()
    for (const s of map.scenes) {
      const raw = s as unknown as Record<string, unknown>, put = (field: string, id: string, name: string, levels: unknown): void => void out.set(`${s._id}|${field}|${id}`, { name, levels: Array.isArray(levels) ? levels.map(String) : [] })
      const tiles = sceneTilesOf(s as never).filter((t) => t.kind === 'tile' && (ui.full.value || !t.hidden))
      const named = tileRows(tiles, map.assetNameOf)
      tiles.forEach((t, i) => put('tiles', t.id, named[i]!.name, t.levels))
      const docs = new Map((Array.isArray(raw.notes) ? raw.notes as Array<Record<string, unknown>> : []).map((n) => [String(n._id), n]))
      for (const p of map.pinsOf(s._id)) put('notes', p.id, p.name, docs.get(p.id)?.levels)
      for (const field of ['drawings', 'walls', 'regions'] as const) {
        const base = field === 'drawings' ? '手画' : field === 'walls' ? '墙' : '区域'
        for (const x of Array.isArray(raw[field]) ? raw[field] as Array<Record<string, unknown>> : []) {
          if (x && typeof x._id === 'string') put(field, x._id, field === 'regions' && typeof x.name === 'string' && x.name ? x.name : base, x.levels)
        }
      }
    }
    return out
  })
  const layersBy = computed(() => { const m = new Map<string, MapLayer[]>(); for (const l of map.allLayers) { const a = m.get(l.scene); if (a) a.push(l); else m.set(l.scene, [l]) } return m })
  const layerAt = computed(() => new Map(map.allLayers.map((l) => [l.id, l.scene])))
  const sceneOf = (layer: string): string | null => { const at = layerAt.value.get(layer); if (at) return at; const p = parseSourceLayerId(layer), s = p ? map.mapSources.find((x) => x.id === p.source) : undefined; return s?.uses.find((u) => u.scene)?.scene ?? null }

  // 别的图上的地点，数据可能还没读进来：按编号去取那一个
  watch(() => map.mapSources, () => { settled.clear(); broken.clear(); asked.clear(); readBookKey = '' })
  // 那份文件又打得开了（在哪里点的再试都算）：没读出来的跟着重读
  watch(() => map.sourceErrors, (now) => { for (const k of [...broken]) if (!now.has(parseSourceLayerId(k.slice(0, k.indexOf('/')))?.source ?? '')) seek(k, true) })
  function seek(key: string, again = false): void {
    if (asked.has(key) && !again) return
    asked.add(key)
    queueMicrotask(() => { broken.delete(key); void map[again ? 'retryFeature' : 'ensureFeature'](key).then(() => settled.add(key), (e: unknown) => { console.warn('[trpg-assistant] 关联里的地点没读出来', key, e); broken.add(key) }) })
  }
  const visible = (key: string): boolean => {
    if (key.startsWith('url:') || key.startsWith('asset:')) return true
    const i = parseKey(key)
    if (!i) return false
    if (i.kind === 'note' || i.kind === 'page') return !!ui.view(i).name
    if (i.kind === 'entry') return true
    if (i.kind === 'ext') return ui.full.value
    // 限知：找不到的可能是设成了秘密，不说有这一条
    if (i.kind === 'feature') { if (map.featureAnywhere(`${i.layer}/${i.feature}`)) return true; seek(`${i.layer}/${i.feature}`); return ui.full.value }
    if (i.kind === 'embedded') return ui.full.value || objects.value.has(`${i.scene}|${i.field}|${i.id}`)
    return true
  }
  // ───── 书里写的区域链接、地图插图：按区块编号找图钉、按图片找地图，现查不存 ─────
  const areaPins = computed(() => {
    const out = new Map<string, Array<{ key: string; name: string; book: Book | null }>>()
    const scene = new Map(map.scenes.map((s) => [s._id, s]))
    for (const l of map.allLayers) {
      if (!l.meta?.pinOrder) continue
      for (const f of l.features) {
        const ref = (f.properties.libRef ?? (f.properties.flags as Record<string, { libRef?: unknown }> | undefined)?.['trpg-assistant']?.libRef) as { area?: unknown } | undefined
        if (typeof ref?.area !== 'string') continue
        const row = { key: refKey({ kind: 'feature', layer: l.id, feature: String(f.id) }), name: String(f.properties[l.fields.name ?? 'name'] ?? ''), book: bookOfScene(scene.get(l.scene ?? '')) }
        const list = out.get(ref.area); if (list) list.push(row); else out.set(ref.area, [row])
      }
    }
    return out
  })
  const bookMaps = computed(() => {
    const out = new Map<string, Array<{ key: string; book: Book | null }>>()
    for (const s of map.scenes) {
      const lm = (s.flags as Record<string, { libraryMap?: { href?: { path?: string }; players?: Array<{ map?: string }> } }> | undefined)?.['trpg-assistant']?.libraryMap
      for (const path of [lm?.href?.path, ...(lm?.players ?? []).map((p) => p.map?.replace(/^href:/, ''))]) if (path) { const row = { key: refKey({ kind: 'scene', scene: s._id }), book: bookOfScene(s) }, list = out.get(path); if (list) list.push(row); else out.set(path, [row]) }
    }
    return out
  })
  function entryOf(tag: string, note?: string): string | null | undefined {
    const from = note ? map.noteBooks.get(note) ?? null : null
    // 中文版和英文版插图路径一样、几本书区域编号撞号：和点链接用同一个函数认
    if (tag.startsWith('mapimg|')) return pickOfBook(bookMaps.value.get(tag.slice(7)) ?? [], from, () => false)?.key ?? null
    if (!tag.startsWith('area|')) return lib.tagKey(tag)
    const [, label = '', area = ''] = tag.split('|')
    return pickOfBook(areaPins.value.get(area) ?? [], from, (x) => alikeName(x.name, label))?.key ?? null
  }
  /** 这一篇放在图上哪几处；没放的往上找装着它的那一篇（同一本书的小节一层层往外）。 */
  function spotsOf(note: string): Array<{ key: string; scene: string }> {
    const boxes = new Map(map.noteFolders.map((f) => [f.id, f])), seen = new Set<string>()
    for (let n: string | null = note, box = map.visibleById.get(note)?.folder ?? null; ;) {
      if (n) { const at = (map.holders.get(n) ?? []).flatMap((x) => (x.kind === 'feature' ? [{ key: refKey({ kind: 'feature', layer: x.layer.id, feature: x.featureId }), scene: x.scene }] : [])); if (at.length) return at }
      if (!box || seen.has(box)) return []
      seen.add(box)
      const f = boxes.get(box)
      n = f?.note && f.note !== note ? f.note : null; box = f?.parent ?? null
    }
  }
  /** 别的图上的图钉要读进来才认得出：看地点的关联时，把还没读过的书里来的图补读一遍（读过的跳过，不反复重扫整本书）。 */
  let reading = false
  async function readBookMaps(): Promise<void> {
    const key = map.mapSources.map((s) => `${s.id}:${s.files.map((f) => f.hash).join()}`).join('|')
    if (reading || readBookKey === key) return
    reading = true
    try {
      const pendingScenes = new Set(map.allLayers.filter((l) => l.pending && l.origin?.source).map((l) => l.scene))
      const loadedScenes = new Set(map.allLayers.filter((l) => l.origin?.source).map((l) => l.scene))
      for (const s of map.scenes) {
        if (!(s.flags as Record<string, { libraryMap?: unknown }> | undefined)?.['trpg-assistant']?.libraryMap) continue
        if (loadedScenes.has(s._id) && !pendingScenes.has(s._id)) continue
        await map.ensureSources(s._id)
      }
      readBookKey = key
    } catch (e) { console.warn('[trpg-assistant] 关联里有的图这次没读出来', e) } finally { reading = false }
  }
  const ctx = computed<LinksCtx>(() => ({
    full: ui.full.value,
    rels: (h) => map.relsOf(h),
    bound: (h) => { const n = nativeOf(h); return n ? map.libRefsOf(n) : [] },
    originUrls: (h) => map.originUrlsOf(h),
    held: (h) => map.heldOf(h).flatMap((x) => (x.scope === 'whole' ? [{ note: x.note }] : x.scope.map((page) => ({ note: x.note, page })))),
    pages: (note) => map.visibleById.get(note)?.pages.map((p) => p.id) ?? [],
    entries: (note, page) => map.visibleById.get(note)?.pages.find((p) => p.id === page)?.entries ?? null,
    mentioners: (h) => mentionersOf(map.noteIndex, h, entryOf),
    entryOf,
    spotsOf,
    visible,
  }))
  const items = computed<LinkItem[]>(() => {
    if (!on()) return []
    const h = holder()
    if (h.kind === 'entry') { ui.needLib(); for (const t of tagsOf(map.noteIndex)) entryOf(t) }
    else if (h.kind === 'feature' || h.kind === 'scene') void readBookMaps()
    return linksOf(h, ctx.value)
  })
  const parted = computed(() => {
    const out: Record<BlockId, Array<{ item: LinkItem; info: KeyInfo | null }>> = { entry: [], person: [], map: [], other: [] }, away: Partial<Record<BlockId, RelNode[]>> = {}
    for (const item of items.value) {
      const info = item.key.startsWith('[') || item.key.startsWith('ext:') ? parseKey(item.key) : null, k = info?.kind
      const far = info?.kind === 'ext' ? parseExt(info.ext) : null
      if (info?.kind === 'ext') { const b: BlockId = !far || far.kind === 'note' ? 'other' : isPeople(far.kind) ? 'person' : 'map'; (away[b] ??= []).push({ key: item.key, name: extName(far), kids: [], item, icon: far ? AWAY_ICON[far.kind] : 'link-break', gone: map.whyAway(info.ext), away: true }); continue }
      out[k === 'entry' ? 'entry' : k === 'actor' || k === 'item' ? 'person' : k === 'scene' || k === 'feature' || k === 'embedded' ? 'map' : 'other'].push({ item, info })
    }
    return { ...out, away }
  })
  const sortOf = (b: BlockId): RelSort => sorts[b] ?? (b === 'map' ? map.campaignOrder : 'manual')

  // ───── 资料 ─────
  function factOf(item: LinkItem, i: EntryKey): EntryFact {
    const base = { item, set: i.set, prop: i.prop, hash: i.hash, ...(i.part ? { part: i.part } : {}) }, src = (source: string | null | undefined): Partial<EntryFact> => (source ? { source, sourceName: lib.sourceName(i.set, source) } : {}), known = nameFromHash(i.hash)
    if (!SOURCES.some((s) => s.id === i.set)) return { ...base, name: known.name || '资料', state: 'uninstalled', ...src(null), ...(known.source ? { source: known.source } : {}) }
    if (!isBook(i.prop)) {
      const v = ui.entryView(i.set, i.prop, i.hash)
      if (typeof v === 'string') return { ...base, name: known.name || '资料', state: v, ...(known.source ? { source: known.source.toUpperCase() } : {}) }
      const c = lib.cellsOf(i.set, i.prop), line = c && typeof c === 'object' ? cellLine(c.columns.map((x) => ({ sort: x.sort ?? '', text: x.text, ...(x.title ? { title: x.title } : {}) })), c.cells[i.hash]) : ''
      return { ...base, name: v.name, state: 'ok', ...src(v.source), ...(v.closed ? { closed: true } : {}), ...(line ? { cells: line } : {}) }
    }
    const b = lib.bookOf(i.set, i.prop, i.hash), book = b && typeof b === 'object' ? b : null, name = book?.name ?? i.hash, state = b === null ? 'uninstalled' : book ? 'ok' : b as 'pending' | 'failed'
    if (!i.part || !book) return { ...base, name, book: name, state, ...src(book?.source) }
    const p = lib.placeOf(i.set, i.prop, i.hash, i.part), at = p && typeof p === 'object' ? p : null, m = at?.map
    return { ...base, name, book: name, place: at?.name ?? (isMapPart(i.part) ? '书里的地图' : '书里的一节'), state: at ? 'ok' : p === null ? 'failed' : p as 'pending' | 'failed', ...src(book.source), ...(at?.chapter ? { chapter: at.chapter } : {}),
      ...(m ? { map: { regions: m.regions, player: m.players.length > 0, used: map.scenes.some((s) => !!libraryFlagHas(((s as { flags?: Record<string, { libraryMap?: unknown } | undefined> }).flags?.[MAP_FLAG])?.libraryMap, m.map.ref)) } } : {}) }
  }
  const facts = computed(() => parted.value.entry.map((x) => factOf(x.item, x.info as EntryKey)))
  const catOf = (f: EntryFact): string => (isMapPart(f.part) ? 'map' : isBook(f.prop) ? 'book' : f.prop)
  /** 单独给某一类选了排法的：编号 → 第几。 */
  const catRanks = computed(() => new Map(Object.entries(colSorts).flatMap(([cat, by]) => {
    const l = facts.value.filter((f) => catOf(f) === cat)
    if (!l.length || !by) return []
    const line = (cmp: (a: EntryFact, b: EntryFact) => number): Map<string, number> => new Map([...l].sort((a, b) => cmp(a, b) || byAdded(a.item, b.item)).map((f, i) => [f.item.key, i]))
    if (by === 'added') return [[cat, line(() => 0)] as const]
    if (by === 'name') return [[cat, line((a, b) => byName({ name: a.place ?? a.name }, { name: b.place ?? b.name }))] as const]
    if (by === 'source') return [[cat, line((a, b) => (a.source ?? '').localeCompare(b.source ?? ''))] as const]
    const got = new Map([...new Set(l.filter((f) => f.state === 'ok').map((f) => lib.codeOf(f.set)))].map((c) => [c, lib.ranksOf(c, cat, by)] as const))
    const at = (f: EntryFact): number => { const r = f.state === 'ok' ? got.get(lib.codeOf(f.set)) : null; return r && typeof r === 'object' ? r[f.hash] ?? Infinity : Infinity }
    return [[cat, line((a, b) => at(a) - at(b) || 0)] as const]
  })))
  const entryKinds = { isBook, bookLabel: (p: string): string => BOOKS[p] ?? '书', catName, rank: (p: string): number => { const i = CATEGORY_ORDER.indexOf(p); return i < 0 ? CATEGORY_ORDER.length : i } }
  /** 类别行的 ⋯：这一类按什么排。作者没给列的只有先后、名称、来源。 */
  function colsOf(cat: string): Array<{ key: string; label: string; on: boolean }> {
    const f = facts.value.find((x) => catOf(x) === cat && x.state === 'ok'), c = f && cat !== 'map' && cat !== 'book' ? lib.cellsOf(f.set, cat) : null, now = colSorts[cat] || (sortOf('entry') === 'name' ? 'name' : 'added')
    const mid = c && typeof c === 'object' ? c.columns.flatMap((x) => (x.sort && x.sort !== 'name' && x.sort !== 'source' ? [{ key: x.sort, label: x.title || x.text }] : [])) : []
    return [{ key: 'added', label: '加的先后' }, { key: 'name', label: '名称' }, ...mid, { key: 'source', label: '来源' }].map((x) => ({ ...x, on: x.key === now }))
  }
  function sortCat(cat: string, by: string): void { colSorts[cat] = by; keep('cols', colSorts) }

  // 人物列表平时开【人物】页才读：这里关联着人，看到这一块时就去读一次（RelatedView 叫）
  const noRoster = computed(() => parted.value.person.length > 0 && !roster.rows.length)
  function needPeople(): void { if (noRoster.value && !roster.loading) void roster.load() }

  // ───── 四块的树 ─────
  const entry = computed(() => entryNodes(facts.value, entryKinds, { sort: sortOf('entry'), ranks: catRanks.value }))
  const person = computed((): RelNode[] => {
    const l = parted.value.person
    if (!l.length) return []
    const kernel = campaign.workspace?.data?.kernel, idOf = (i: LinkItem): string => (parseKey(i.key) as { actor: string }).actor
    // 名单还没读出来：先写存档里的名字，不说人不在了
    if (noRoster.value && (kernel as { actors?: unknown[] } | undefined)?.actors?.length) return l.map(({ item }) => ({ key: item.key, name: actorDocName(kernel, idOf(item)) ?? '人物', kids: [], item, icon: 'user', state: roster.error ? 'failed' : 'pending' }))
    return personNodes({ person: l.filter((x) => x.info?.kind === 'actor').map((x) => x.item), things: l.flatMap((x) => { if (x.info?.kind !== 'item') return []; const n = actorItemName(kernel, x.info.actor, x.info.item); return [{ item: x.item, actor: x.info.actor, name: n && typeof n === 'object' ? n.name : '一件物品', ...(n === 'gone' ? { gone: true } : {}) }] }) },
      roster.rows.map((r) => ({ id: r.id, name: ui.viewKey(refKey({ kind: 'actor', actor: r.id }))?.name || r.name, group: categoryOf(r), trashed: isTrashed(r), pinned: isPinned(r) })), CATEGORIES, idOf, sortOf('person'))
  })
  const byId = computed(() => new Map(map.scenes.map((s) => [s._id, s])))
  const mapped = computed(() => {
    const l = parted.value.map.map((x): MapLink => ({ item: x.item, to: x.info as MapLink['to'] }))
    if (!l.length) return { nodes: [] as RelNode[], waiting: [] as string[] }
    return mapNodes(l, {
      roots: mapModel({ ...space.value, order: sortOf('map'), inside: 'floors' }), layers: (s) => layersOn(layersBy.value.get(s) ?? [], s, null), sceneOf, settled: (k) => settled.has(k), failed: (k) => broken.has(k),
      object: (s, f, id) => objects.value.get(`${s}|${f}|${id}`) ?? null, levelName: (s, id) => (byId.value.get(s) as { levels?: Array<{ _id: string; name: string }> } | undefined)?.levels?.find((x) => x._id === id)?.name ?? '楼层',
      mapLine: (s) => { const x = byId.value.get(s); return x ? sceneSecondary(x) : '' }, lostName: (k) => map.lostName(k),
    })
  })
  /** 那篇笔记在哪个文件夹（和笔记窗口里写的同一套）；挂在东西上、没放进文件夹的不写。 */
  function folderOf(note: string): string {
    const n = map.visibleById.get(note)
    if (!n) return ''
    const names: string[] = []
    for (let id = n.folder, i = 0; id && i < 20; i++) { const f = map.noteFolders.find((x) => x.id === id); if (!f) break; names.unshift(f.name || '没有名字的文件夹'); id = f.parent }
    return names.length ? ['我的文件夹', ...names].join(' › ') : n.top ? '我的文件夹' : ''
  }
  const other = computed(() => otherNodes(parted.value.other.map(({ item, info }): OtherFact => {
    const to = item.added?.to
    if (to?.kind === 'url') return { item, kind: 'url', name: to.title || to.url }
    if (item.originUrl) return { item, kind: 'url', name: item.originUrl.title || item.originUrl.url }
    if (to?.kind === 'asset') return to.use === 'attachment' ? { item, kind: 'file', name: to.name || '文件' } : { item, kind: 'picture', name: to.name || '图片', thumb: to.src }
    if (item.key.startsWith('asset:')) return { item, kind: 'file', name: '文件' }
    if (!info) return { item, kind: 'note', name: '笔记', gone: '它被删掉了' }
    const v = ui.view(info), folder = info.kind === 'note' || info.kind === 'page' ? folderOf(info.note) : ''
    return { item, kind: 'note', name: v.name, ...(folder ? { folder } : {}), ...(v.state === 'gone' ? { gone: '它被删掉了' } : {}) }
  }), sortOf('other')))
  const trees = computed<Record<BlockId, RelNode[]>>(() => { const a = parted.value.away; return { entry: entry.value, person: withAway('p', person.value, a.person ?? []), map: withAway('m', mapped.value.nodes, a.map ?? []), other: withAway('o', other.value, a.other ?? []) } })
  const counts = computed(() => Object.fromEntries(BLOCKS.map((b) => [b.id, tallyOf(trees.value[b.id])])) as Record<BlockId, number>)
  /** 一共几个东西（页签上的数）。 */
  const count: ComputedRef<number> = computed(() => BLOCKS.reduce((n, b) => n + counts.value[b.id], 0))

  // ───── 停在哪块、搜索、展开 ─────
  const query = ref(''), here = ref<BlockId | null>(null)
  /** 上次点的那一块；它空着、别的有，就停在最左边有的；你这次点到的空块照样停着。 */
  const block = computed<BlockId>(() => here.value ?? (counts.value[picked.value] || !count.value ? (count.value ? picked.value : 'entry') : BLOCKS.find((b) => counts.value[b.id])!.id))
  function go(b: BlockId): void { here.value = b; picked.value = b; keep('block', b) }
  watch(() => refKey(holder()), () => { here.value = null; query.value = '' })
  const found = computed<Record<BlockId, RelNode[]>>(() => Object.fromEntries(BLOCKS.map((b) => [b.id, relFilter(trees.value[b.id], query.value)])) as Record<BlockId, RelNode[]>)
  /** 有东西的（搜索时 = 搜到的）那几块。 */
  const lit = computed(() => new Set(BLOCKS.filter((b) => tallyOf(found.value[b.id])).map((b) => b.id)))
  const state = computed(() => foldsOf(`${refKey(holder())}|${block.value}`)), foldRef = computed({ get: () => state.value.value, set: (v: Folds) => { state.value.value = v } })
  const folds = useFolds(foldRef, { query, first: () => true, all: () => relFolds(found.value[block.value]), stay: () => [] })
  const rows = computed(() => relRows(found.value[block.value], { open: (k) => folds.isOpen(k, true), query: query.value }))
  /** 这一条在哪一块；没有 = null。 */
  const blockOf = (key: string): BlockId | null => BLOCKS.find((b) => everyRel(trees.value[b.id]).some((x) => x.key === key && x.item))?.id ?? null
  /** 把这几条的上级都展开。 */
  function unfold(b: BlockId, keys: readonly string[]): void {
    const want = new Set(keys), ups: string[] = [], walk = (l: readonly RelNode[], up: readonly string[]): void => { for (const x of l) { if (want.has(x.key)) ups.push(...up); walk(x.kids, [...up, x.key]) } }
    walk(trees.value[b], [])
    const f = foldsOf(`${refKey(holder())}|${b}`); f.value = { ...f.value, own: new Map([...f.value.own, ...ups.map((k) => [k, true] as const)]) }
  }
  function setSort(mode: RelSort): void { sorts[block.value] = mode; keep('sort', sorts); if (block.value === 'entry') { for (const k of Object.keys(colSorts)) delete colSorts[k]; keep('cols', colSorts) } }
  function retry(key: string): void { const i = parseKey(key); if (i?.kind === 'actor' || i?.kind === 'item') { void roster.load(); return } if (i?.kind === 'feature') { seek(`${i.layer}/${i.feature}`, true); return } if (i?.kind !== 'entry') return; if (isBook(i.prop)) lib.retry(i.set, i.prop, i.hash, i.part); else ui.retryEntry(i.set, i.prop, i.hash) }
  return { items, trees, count, counts, block, go, query, lit, rows, folds, sort: computed(() => sortOf(block.value)), setSort, blockOf, unfold, colsOf, sortCat, retry, waiting: computed(() => mapped.value.waiting.length), noRoster, needPeople, noteName: (id: string) => map.visibleById.get(id)?.name ?? '笔记' }
}
export type Links = ReturnType<typeof useLinks>
