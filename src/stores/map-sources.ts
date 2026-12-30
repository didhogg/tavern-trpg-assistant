// 新来源的读取一侧（P8-F F3 收尾，store）：打开、按需读、按编号取、搜索、按页 / 按编号访问、原生值、移除与还原、内容盘点。
//   读取规则（驾驶员 12-14）：
//     打开只读目录；缓存不在不偷偷重建（rebuildSource 才建）；
//     整层读：显示着的、参与位置链的、参与附近的子层（显示、附近、位置链各管各的，谁要用谁读）；
//     其余子层只按编号取几个：被修改过的、挂了笔记 / 关联的（都记在 edits 里）、被位置指着的——
//     所以笔记、关联、跨图跳转、位置所在地点不受「这层恰好读没读」影响；搜索按页扫缓存，也不受影响。
//   数量：目录里的真实数量；读取器报不出 = null（未知），不显示成 0。
import { attachPinAreas } from '../core/map/pin-areas'
import type { LngLatBox, TileId } from '../core/map/content/tiles'
import { pageHint, type PageHint } from '../core/map/content/page-read'
import { computed, shallowRef, watch, type ComputedRef } from 'vue'
import type { useAppStore } from './app'
import { boundsOf, featureName, type Bounds, type MapLayer } from '../core/map/layers'
import { withNestedName } from '../core/map/sources/readers/name-column'
import { levelPicture, sceneRectOf } from '../core/map/scene-frame'
import { editIdsOf, legacyViews, parseSourceLayerId, sourceViews, type LoadedSource, type SceneFacts } from '../core/map/content/views'
import { NeedsBuild } from '../core/map/content/service'
import { liveExtra, tableUse, tableViews } from '../core/map/content/tables'
import { recordLists } from '../core/map/sources/readers/record-lists'
import { settleGone } from '../core/map/cut'
import { mapCatalog, mapCatalogs, type MapCatalog } from '../core/map/content/catalog'
import { READERS } from '../core/map/sources/registry'
import { purgeLayer as purgeLayerOp, restoreLayer as restoreLayerOp } from '../core/map/content/write'
import { DELETED, editKey, patchSource, putSources, readSources, type SourceDoc } from '../core/map/sources/records'
import { normalizeWikiBase } from '../core/map/rich-text'
import type { LayerSetting, SourceObject } from '../core/map/sources/types'
import { clone, isObject, mergeDiff } from '../core/saves/state'
import { levelsOf, type PositionData, type SceneData } from '../core/map/data'
import { extraRecords, type ExtraGroup } from '../core/map/content/foundry-import'

const FIXED = new Map(READERS.map((r) => [r.id, r.fixedItems ?? []]))
const fixedOf = (reader: string): readonly string[] => FIXED.get(reader) ?? []

interface Deps {
  /** 现在是限知。 */
  limited: () => boolean
  app: ReturnType<typeof useAppStore>
  raw: ComputedRef<unknown>
  /** 要读的图：当前图 + 位置所在的图和它的上级（位置链）。 */
  wanted: ComputedRef<string[]>
  positions: ComputedRef<readonly PositionData[]>
  scenes: ComputedRef<readonly SceneData[]>
  write: (fn: (map: unknown) => Record<string, unknown>) => void
  readOnly: ComputedRef<boolean>
  /** 查一本书里几个小节的标题（library/maps.ts areasInCorpus）。 */
  areas: (pack: string, prop: string, corpus: string, areas: string[]) => Promise<{ state: 'ok'; found: Record<string, { name: string | null }> } | { state: string }>
}

export type Feat = { id: string; geometry: unknown; properties: Record<string, unknown>; /** 附属资料里说同一个东西的内容。 */ extra?: SourceObject['extra'] }

export interface FeatureHit { key: string; label: string; layer: string; layerName: string; scene: string; /** 场景物件在哪一层楼（地点跟着图层走，不用这个）。 */ level?: string }

export function useMapSources(d: Deps) {
  const svc = () => d.app.svc().mapContent
  const rawSources = computed(() => isObject(d.raw.value) ? d.raw.value.sources : undefined)
  const sourceRead = computed(() => readSources({ sources: rawSources.value }))
  const sources = computed(() => sourceRead.value.sources)
  const loadedSources = shallowRef(new Map<string, LoadedSource>())
  /** 读不出来的来源（编号 → 原因；needsBuild = 读取缓存不在了，要用户点「重新读取」才从原件重建）。 */
  const sourceErrors = shallowRef(new Map<string, { message: string; needsBuild: boolean }>())
  // 来源坐标只依赖底图几何。棋子、队伍、迷雾变化不应重新展开整份要素。
  const dataScenes = computed(() => new Set(sources.value.flatMap((s) =>
    s.uses.flatMap((u) => u.as === 'data' && u.scene ? [u.scene] : []))))
  const frames = computed<Map<string, SceneFacts>>((prev) => {
    const next = new Map<string, SceneFacts>()
    for (const sc of d.scenes.value) {
      if (!dataScenes.value.has(sc._id) || typeof sc.width !== 'number' || typeof sc.height !== 'number') continue
      const r = sceneRectOf(sc as never), first = levelsOf(sc)[0]
      next.set(sc._id, { width: sc.width, height: sc.height, origin: { x: r.x, y: r.y }, ...(first ? { picture: levelPicture(sc as never, first._id) } : {}) })
    }
    if (prev && prev.size === next.size && [...next].every(([id, frame]) => JSON.stringify(frame) === JSON.stringify(prev.get(id)))) return prev
    return next
  })
  const sceneOf = (scene: string): SceneFacts | null => frames.value.get(scene) ?? null
  /** 作者区块对应的正文标题（资料库里那本书的小节名）：打开图时按书一次查齐，记在内存里；资料没装 = 没有。 */
  const areaTitles = shallowRef(new Map<string, string>())
  const areaKey = (r: { pack: string; prop: string; corpus: string; area: string }): string => `${r.pack}|${r.prop}|${r.corpus.toLowerCase()}|${r.area}`
  const refOf = (s: SourceDoc, ref: unknown): { pack: string; prop: string; corpus: string; area: string } | null => (s.location?.kind === 'library' && isObject(ref) && typeof ref.corpus === 'string' && typeof ref.area === 'string' && ref.area && typeof ref.prop === 'string' ? { pack: s.location.pack, prop: ref.prop, corpus: ref.corpus, area: ref.area } : null)
  const titleOf = (s: SourceDoc, ref: unknown): string | undefined => { const r = refOf(s, ref); return r ? areaTitles.value.get(areaKey(r)) : undefined }
  async function loadTitles(s: SourceDoc, l: LoadedSource): Promise<void> {
    const want = new Map<string, { pack: string; prop: string; corpus: string; areas: Set<string> }>()
    for (const it of l.items) if (it.kind === 'mapRegions') for (const o of l.objects.get(it.key) ?? []) {
      const r = refOf(s, (o.value as { properties?: { libRef?: unknown } } | null)?.properties?.libRef)
      if (!r || areaTitles.value.has(areaKey(r))) continue
      const k = `${r.pack}|${r.prop}|${r.corpus}`, w = want.get(k) ?? { pack: r.pack, prop: r.prop, corpus: r.corpus, areas: new Set<string>() }
      w.areas.add(r.area); want.set(k, w)
    }
    for (const w of want.values()) {
      const got = await d.areas(w.pack, w.prop, w.corpus, [...w.areas])
      if (!('found' in got)) continue // 资料没装 / 没解析：没有标题可用，名字显示「未命名」，资料装回来再打开就有
      const next = new Map(areaTitles.value)
      for (const [area, x] of Object.entries(got.found)) if (x.name) next.set(areaKey({ ...w, area }), x.name)
      areaTitles.value = next
    }
  }
  const viewsOf = (s: SourceDoc, l: LoadedSource) => sourceViews(s, l, fixedOf(s.reader), sceneOf, titleOf, (host, x) => liveExtra(sources.value, host, x))
  const paired = computed(() => attachPinAreas(sources.value.flatMap((s) => { const l = loadedSources.value.get(s.id); return l ? viewsOf(s, l) : [] })))
  const sourceLayerViews = computed(() => paired.value.layers)
  const areaAlias = computed(() => paired.value.alias)
  /** 资料表（画布和要素树不列；改格子、笔记、关联认得它）。features 里只有改过的、挂了东西的那几行。 */
  const tableLayers = computed(() => sources.value.flatMap((s) => { const l = tableUse(s) ? loadedSources.value.get(s.id) : undefined; return l ? tableViews(s, l, fixedOf(s.reader)) : [] }))
  const setError = (id: string, e: { message: string; needsBuild: boolean } | null): void => {
    if (!e && !sourceErrors.value.has(id)) return
    const m = new Map(sourceErrors.value)
    if (e) m.set(id, e); else m.delete(id)
    sourceErrors.value = m
  }
  /** 位置指着的要素（at = 要素键）：按图层编号分组。 */
  const positionKeys = computed(() => {
    const m = new Map<string, string[]>()
    for (const p of d.positions.value) { const at = p.at; const i = at ? at.indexOf('/') : -1; if (at && i > 0) m.set(at.slice(0, i), [...(m.get(at.slice(0, i)) ?? []), at.slice(i + 1)]) }
    return m
  })

  /** 一份来源的原件（入口和依赖）换过、添过：读好的那份要按新的再打开一次。 */
  const signs = new WeakMap<object, string>(), signOf = (s: SourceDoc): string => { let v = signs.get(s.files); if (v === undefined) { v = s.files.map((f) => f.hash).join(); signs.set(s.files, v) } return v }
  const openedAs = new Map<string, string>()
  const same = (s: SourceDoc): LoadedSource | undefined => { const l = loadedSources.value.get(s.id), as = openedAs.get(s.id); return l && (as === undefined || as === signOf(s)) ? l : undefined }
  /** 打不开新的（缓存还没按新依赖建）：先用着原来那份，不让图上的东西一下没了。 */
  async function reopen(s: SourceDoc, open: () => Promise<LoadedSource>): Promise<LoadedSource> {
    const sign = signOf(s), old = loadedSources.value.get(s.id)
    try { const l = await open(); openedAs.set(s.id, sign); return l } catch (e) { if (old && e instanceof NeedsBuild) return old; throw e }
  }

  /** 和这张图同一次导入的「包内其余资料」；没有，再列同一个包、同一版本的（一份来源一组，不合并）。限知什么都不给。 */
  function packExtrasOf(sceneId: string): Array<{ id: string; title: string; version: string; name: string }> {
    if (d.limited()) return []
    const mine = sources.value.filter((s) => s.uses.some((u) => u.scene === sceneId) && s.package)
    const all = sources.value.filter((s) => s.reader === 'fvtt-pack' && s.package)
    const same = all.filter((s) => mine.some((m) => m.batch === s.batch && m.package!.id === s.package!.id))
    return (same.length ? same : all.filter((s) => mine.some((m) => m.package!.id === s.package!.id && m.package!.version === s.package!.version))).map((s) => ({ id: s.id, title: s.package!.title ?? s.package!.id, version: s.package!.version ?? '', name: s.name }))
  }
  async function packRecords(sourceId: string): Promise<ExtraGroup[]> {
    const s = svc(), doc = sources.value.find((x) => x.id === sourceId)
    if (!s || !doc || d.limited()) return []
    let l = await s.open(doc, sources.value)
    for (const item of l.items) l = await s.withItem(l, item.key)
    return extraRecords(l.items.map((i) => ({ key: i.key, name: i.name, type: i.kind, records: l.objects.get(i.key) ?? [] })))
  }

  /** 打开一张图上挂着的来源：目录 → 要整层用的子层整层读 → 其余子层按编号取被修改 / 挂接 / 被位置指着的对象。 */
  // 一份来源挂在好几张图上时（一批导入多张图），每张图各读各的子层；几处同时读会互相覆盖已读好的内容，所以排队一个一个读
  let ensureChain: Promise<void> = Promise.resolve()
  function ensureSources(sceneId: string, opts: { build?: boolean; hints?: Record<string, PageHint> } = {}): Promise<void> {
    const run = (): Promise<void> => ensureSourcesNow(sceneId, opts)
    ensureChain = ensureChain.then(run, run)
    return ensureChain
  }
  async function ensureSourcesNow(sceneId: string, opts: { build?: boolean; hints?: Record<string, PageHint> } = {}): Promise<void> {
    const s0 = svc()
    if (!s0) return
    const all = sources.value
    for (const s of all.filter((x) => x.uses.some((u) => u.scene === sceneId) && !x.parent)) {
      try {
        let l = same(s) ?? await reopen(s, () => s0.open(s, all, { ...(opts.build ? { build: true } : {}), ...(opts.hints?.[s.id] ? { hints: opts.hints[s.id]! } : {}) }))
        for (const v of viewsOf(s, l)) {
          if (v.scene !== sceneId || !v.pending) continue
          const item = v.origin!.item!
          if (v.visible || v.spatial?.chain || v.spatial?.nearby || v.meta?.regionOf || v.meta?.readerKind === 'mapRegions') l = await s0.withItem(l, item)
          else { const ids = [...editIdsOf(s, item), ...(positionKeys.value.get(v.id) ?? [])]; if (ids.length) l = await s0.withObjects(l, item, ids) }
        }
        l = await tablePins(s, l)
        await loadTitles(s, l)
        if (loadedSources.value.get(s.id) !== l) loadedSources.value = new Map(loadedSources.value).set(s.id, l)
        setError(s.id, null)
      } catch (error) {
        setError(s.id, { message: error instanceof Error ? error.message : String(error), needsBuild: error instanceof NeedsBuild })
      }
    }
  }
  /** 表里改过的、挂了笔记和关联的那几行，按编号取出来。 */
  async function tablePins(s: SourceDoc, l: LoadedSource): Promise<LoadedSource> {
    for (const v of tableUse(s) ? tableViews(s, l) : []) l = await svc()!.withObjects(l, v.origin!.item!, editIdsOf(s, v.origin!.item!))
    return l
  }
  /**
   * 不在要读的图上、但有修改 / 被位置指着的来源：只开目录、按编号取这几个对象（笔记、关联、跨图跳转、位置所在地点在任何图上都找得到），不整层读。
   */
  async function ensurePins(s: SourceDoc): Promise<void> {
    const s0 = svc()
    if (!s0 || s.parent) return
    try {
      let l = same(s) ?? await reopen(s, () => s0.open(s, sources.value))
      for (const v of viewsOf(s, l)) {
        if (!v.pending) continue
        const ids = [...editIdsOf(s, v.origin!.item!), ...(positionKeys.value.get(v.id) ?? [])]
        if (ids.length) l = await s0.withObjects(l, v.origin!.item!, ids)
      }
      l = await tablePins(s, l)
      if (loadedSources.value.get(s.id) !== l) loadedSources.value = new Map(loadedSources.value).set(s.id, l)
      setError(s.id, null)
    } catch (error) {
      setError(s.id, { message: error instanceof Error ? error.message : String(error), needsBuild: error instanceof NeedsBuild })
    }
  }
  /** 用户点「重新读取」：从原件重建这条来源的读取缓存（只有这里和导入时会建）。 */
  async function rebuildSource(id: string): Promise<void> {
    const s = sources.value.find((x) => x.id === id)
    if (!s) throw new Error('找不到这条来源')
    // SVG 形状、视频尺寸、WMTS 说明只有界面线程读得到：重读也要先读好带过去，不然读完就少了
    const hint = await pageHint(s, async (path) => { const f = s.files.find((x) => x.path === path), b = f ? await d.app.svc().assets.bytes(f.asset) : null; return b ? new Blob([b as BlobPart], { type: f!.mime }) : null })
    await svc()?.open(s, sources.value, { build: true, ...(hint ? { hints: hint } : {}) })
    for (const sc of new Set(s.uses.map((u) => u.scene).filter((x): x is string => !!x))) await ensureSources(sc, { build: true, ...(hint ? { hints: { [id]: hint } } : {}) })
    if (!s.uses.some((u) => u.scene)) await ensurePins(s)
    await bringTables(id)
  }
  /**
   * 以前导入的图，附属资料只留在依赖里（没挂上的列表看不到）：用户点了「重新读取」，就把它们也读成表。
   * 只多出表，已有的笔记、修改、关联、已经列着的层都不动；已经有了的不重复加。
   */
  async function bringTables(id: string): Promise<void> {
    const s = sources.value.find((x) => x.id === id)
    if (!s || d.readOnly.value || s.parent) return
    const scene = s.uses.find((u) => u.scene)?.scene, hashOf = (x: SourceDoc, path: string): string | undefined => x.files.find((f) => f.path === path)?.hash
    const tables: SourceDoc[] = []
    if (s.reader === 'records' && !tableUse(s)) {
      // 自己就是附属资料：原来列着的照旧，多出来的列表当表看
      const had = new Set(loadedSources.value.get(id)?.items.map((i) => i.key)), next: SourceDoc = { ...s, open: { ...s.open, tables: true } }, l = await svc()!.open(next, sources.value.map((x) => (x.id === id ? next : x)), { build: true })
      const hide = Object.fromEntries(l.items.filter((i) => !had.has(i.key)).map((i) => [i.key, { removed: true, purged: true }]))
      const uses: SourceDoc['uses'] = [...s.uses.map((u) => (u.as === 'data' ? { ...u, view: { ...(u.view ?? {}), ...hide } } : u)), { as: 'table', ...(scene ? { scene } : {}) }]
      d.write((map) => patchSource(map, id, (x) => ({ ...x, open: next.open, uses })))
      loadedSources.value = new Map(loadedSources.value).set(id, l)
      return
    }
    for (const path of s.deps.filter((p) => /\.json$/i.test(p))) {
      const f = s.files.find((x) => x.path === path)!
      if (sources.value.some((x) => tableUse(x) && x.batch === s.batch && hashOf(x, x.entry) === f.hash)) continue
      const twin = sources.value.find((x) => x.reader === 'records' && x.batch === s.batch && hashOf(x, x.entry) === f.hash)
      if (twin) { await bringTables(twin.id); continue }
      const bytes = await d.app.svc().assets.bytes(f.asset)
      let raw: unknown
      try { raw = bytes ? JSON.parse(new TextDecoder().decode(bytes)) : null } catch { raw = null } // 不是 JSON：不是附属资料
      if (recordLists(raw).tables.length) tables.push({ id: crypto.randomUUID(), reader: 'rows', entry: path, deps: [], open: {}, uses: [{ as: 'table', ...(scene ? { scene } : {}) }], view: {}, name: f.name, batch: s.batch, files: [f] })
    }
    for (const t of tables) await svc()!.open(t, [...sources.value, t], { build: true })
    if (tables.length) d.write((map) => putSources(map, tables))
  }
  // 要读的图有来源就打开；显示 / 附近 / 位置链 / 修改 / 位置一变，要用的对象就补读
  watch(() => {
    const want = d.wanted.value.filter((id) => sources.value.some((x) => x.uses.some((u) => u.scene === id)))
    const need = sourceLayerViews.value.filter((v) => want.includes(v.scene) && v.pending).map((v) => `${v.id}:${+!!v.visible}${+!!v.spatial?.chain}${+!!v.spatial?.nearby}`)
    const edits = sources.value.map((s) => Object.keys(s.edits ?? {}).length).join(',')
    return [...want, '#', ...need, '#', edits, '#', sources.value.map(signOf).join('/'), '#', [...positionKeys.value.values()].flat().join(',')].join('|')
  }, (key) => {
    const want = key.split('#')[0]!.split('|').filter(Boolean)
    for (const id of want) void ensureSources(id)
    const ats = new Set(positionKeys.value.keys())
    for (const s of sources.value) {
      if (s.uses.some((u) => u.scene && want.includes(u.scene))) continue
      if (Object.keys(s.edits ?? {}).length || [...ats].some((lid) => parseSourceLayerId(lid)?.source === s.id)) void ensurePins(s)
    }
  }, { immediate: true })

  /** 一个来源图层的来源记录和读取结果（不在 = null）。 */
  function layerSource(layerId: string): { s: SourceDoc; l: LoadedSource; item: string } | null {
    const p = parseSourceLayerId(layerId)
    const s = p ? sources.value.find((x) => x.id === p.source) : undefined
    const l = s ? loadedSources.value.get(s.id) : undefined
    return p && s && l ? { s, l, item: p.item } : null
  }
  /** 缓存对象 → 叠上修改的要素（删掉的 = null）。 */
  function composed(s: SourceDoc, item: string, o: SourceObject): Feat | null {
    const e = (s.edits ?? {})[editKey(item, o.id)]
    if (e?.[DELETED]) return null
    const v = o.value as { type?: string; geometry?: unknown; properties?: Record<string, unknown> } | null
    const f = v?.type === 'Feature' ? { id: o.id, geometry: v.geometry ?? null, properties: v.properties ?? {} } : { id: o.id, geometry: null, properties: (isObject(v) ? v : {}) as Record<string, unknown> }
    if (o.extra) (f as Feat).extra = o.extra
    f.properties = withNestedName(loadedSources.value.get(s.id)?.items.find((i) => i.key === item)?.detail.naming, f.properties)
    if (!e) return f
    const c = clone(f) as unknown as Record<string, unknown>
    mergeDiff(c, e)
    if ('note' in f.properties) (c.properties as Record<string, unknown>).note = f.properties.note // 作者自己的 note 列照原文显示，不换成插件的笔记挂接
    return c as unknown as typeof f
  }

  /**
   * 一层数据的统一读法（P8-1 架构 §3 第 2、11 条）：存档里直接存的图层（旧导入、手画）和来源子层（读取缓存 + 本战役修改）
   * 的差别只在这里；按页、按编号、按条件找、量范围都走它，调用方不分新旧。不在 = null（来源子层的目录还没打开）。
   */
  interface LayerReader { page(offset: number, limit: number): Promise<Feat[]>; get(id: string): Promise<Feat | null>; find(match: (f: Feat) => boolean, limit: number): Promise<Feat[]>; extent(): Promise<Bounds | null> }
  function readerOf(layerId: string): LayerReader | null {
    if (!parseSourceLayerId(layerId)) {
      const own = legacyViews(d.raw.value).layers.find((l) => l.id === layerId)
      if (!own) return null
      const all = own.features.map((f) => ({ id: f.id, geometry: f.geometry, properties: f.properties }))
      return {
        page: async (o, n) => all.slice(o, o + n),
        get: async (id) => all.find((f) => f.id === id) ?? null,
        find: async (m, n) => all.filter(m).slice(0, n),
        extent: async () => boundsOf(own.features),
      }
    }
    const x = layerSource(layerId)
    if (!x) return null
    const s0 = svc()!
    const det = x.l.items.find((i) => i.key === x.item)?.detail ?? {}
    return {
      page: async (o, n) => (await s0.page(x.l, x.item, o, n)).map((r) => composed(x.s, x.item, r)).filter((f): f is Feat => !!f),
      get: async (id) => { const r = await s0.get(x.l, x.item, id); return r ? composed(x.s, x.item, r) : null },
      find: async (m, n) => (await s0.find(x.l, x.item, (r) => { const f = composed(x.s, x.item, r); return !!f && m(f) }, n)).map((r) => composed(x.s, x.item, r)!),
      extent: async () => {
        // 读取器报了外框的用它（GDAL 图层外框）；工程图层 / 没报的读出这一层再算
        const tgt = isObject(det.target)
        const gf = Array.isArray(det.geometryFields) ? det.geometryFields as Array<{ extent?: number[] }> : []
        const e = gf.map((g) => g.extent).find((v) => Array.isArray(v) && v.length >= 4)
        if (e && !tgt) return { minX: e[0]!, minY: e[1]!, maxX: e[2]!, maxY: e[3]! }
        const l = await s0.withItem(x.l, x.item)
        loadedSources.value = new Map(loadedSources.value).set(x.s.id, l)
        return boundsOf((l.objects.get(x.item) ?? []).map((o) => composed(x.s, x.item, o)).filter((f): f is Feat => !!f).map((f) => ({ geometry: f.geometry as never })))
      },
    }
  }
  const readerOrThrow = (layerId: string): LayerReader => { const r = readerOf(layerId); if (!r) throw new Error('这一层还没打开'); return r }
  /** 一层的一页对象（列表、属性预览：按页读，叠上修改；删掉的不出）。 */
  const sourcePage = (layerId: string, offset: number, limit: number): Promise<Feat[]> => readerOrThrow(layerId).page(offset, limit)
  /** 按原编号取一个对象（叠上修改）。 */
  const sourceObject = (layerId: string, id: string): Promise<Feat | null> => readerOrThrow(layerId).get(id)
  /**
   * 一层数据从哪来（给界面直接用，不用再自己去翻来源记录）：来源（名字、读取器、入口、原件、位置）、这份来源当数据挂在哪几张图上、
   * 读取出错、下载原件要交给 exportEntryOriginals 的那一项。存档里直接存的图层：source = null，原件指向在 originals.refs。
   */
  function layerInfo(l: MapLayer) {
    const p = parseSourceLayerId(l.id)
    const s = p ? sources.value.find((x) => x.id === p.source) : undefined
    return {
      source: s ? { id: s.id, name: s.name, reader: s.reader, entry: s.entry, deps: s.deps, files: s.files, location: s.location ?? { kind: 'asset' as const } } : null,
      sharedOn: s ? [...new Set(s.uses.filter((u) => u.as === 'data' && u.scene).map((u) => u.scene!))] : [l.scene],
      error: s ? sourceErrors.value.get(s.id) ?? null : null,
      originals: { name: s?.name ?? l.source?.label ?? l.name, source: s ? { id: s.id } : null, refs: l.source },
    }
  }
  /** 一层用到的原件（导出 / 下载原文件；来源子层 = 来源的原件表；存档图层的原件在目录 refs 里，这里交 null）。 */
  const layerFiles = (layerId: string) => { const p = parseSourceLayerId(layerId); const s = p ? sources.value.find((x) => x.id === p.source) : undefined; return s ? s.files : null }
  /** 原生几何（坐标原值，从原件读；现在只接了 GeoPackage，其余交回 unsupported）。 */
  async function nativeGeometry(layerId: string, id: string) {
    const x = layerSource(layerId)
    if (!x) throw new Error('这一层还没打开')
    const det = x.l.items.find((i) => i.key === x.item)?.detail ?? {}
    const target = isObject(det.target) ? det.target as { key: string; item: string } : null
    // 工程图层：原生几何在它指向的数据文件来源里（同一批、指回这个工程、入口 = 工程图层的数据文件）
    const dep = target ? sources.value.find((t) => t.parent === x.s.id && t.batch === x.s.batch && det.file === t.entry) : undefined
    if (target && !dep) return { unsupported: '找不到这个工程图层指向的数据文件来源' }
    return svc()!.native(dep ?? x.s, sources.value, target ? target.item : x.item, id)
  }
  /** 栅格像素原值（一个窗口；高度图、DEM 等按原值读，不经浏览器 8 位解码）。 */
  async function rasterWindow(ref: string, x: number, y: number, w = 1, h = 1, band = 1) {
    return svc()!.raster(rasterSource(ref), sources.value, x, y, w, h, band)
  }
  /**
   * 栅格引用：来源编号；一个文件里有好几张栅格（GeoPackage 栅格表）时再加 `@@目录项键`。画布取块、波段信息、点读、读数窗全走这一个写法：
   * 选中的那一项（目录里 detail.openOptions，例如 TABLE=表名）在这里变成这次读取的打开选项，同一份来源记录和缓存都不用改，子数据集的身份只在这一处决定。
   */
  const rasterRefOf = (sourceId: string, item?: string | null): string => (item && item !== 'raster' ? `${sourceId}@@${item}` : sourceId)
  function rasterSource(ref: string): SourceDoc {
    const [id, item] = ref.split('@@')
    const s = sources.value.find((t) => t.id === id)
    if (!s) throw new Error('找不到这条来源')
    const open = item ? (loadedSources.value.get(s.id)?.items.find((i) => i.key === item)?.detail as { openOptions?: string[] } | undefined)?.openOptions : undefined
    return open ? { ...s, open: { ...s.open, openOptions: open } } : s
  }
  const rasterBandInfo = (ref: string) => svc()!.rasterInfo(rasterSource(ref), sources.value)
  const rasterRenderTile = (ref: string, win: { x: number; y: number; w: number; h: number }, out: { w: number; h: number }, bands: number[], nearest?: boolean) => svc()!.rasterTile(rasterSource(ref), sources.value, win, out, bands, nearest)
  /** 在线瓦片服务按范围取瓦片（content/service.ts serviceTiles）：只取要的几块，已缓存的不联网；offline = 只看缓存。 */
  async function serviceTiles(sourceId: string, view: LngLatBox, z: number, opts: { item?: string; offline?: boolean; signal?: AbortSignal } = {}) {
    const s = sources.value.find((t) => t.id === sourceId)
    if (!s) throw new Error('找不到这条来源')
    return svc()!.serviceTiles(s, sources.value, view, z, opts)
  }
  /** 链接底图的一块（画布按瓦片号要）。 */
  async function serviceTile(sourceId: string, item: string, t: TileId, opts: { offline?: boolean; signal?: AbortSignal } = {}) {
    const s = sources.value.find((x) => x.id === sourceId)
    if (!s) throw new Error('找不到这条来源')
    return svc()!.serviceTile(s, sources.value, item, t, opts)
  }

  /**
   * 搜要素：按名称（名称字段的值；没定名称字段 = 原编号）找，scope = 这张图 / 全部图。
   * 每层都走同一个读法（readerOf）：没整层读出的按页扫读取缓存——结果不受「这层恰好读没读」影响。
   */
  /** scene = 只搜这张图；scenes = 只搜这些图（例：一个地图集里的全部图，P8-3 A1）；都不给 = 全部地图。 */
  async function searchFeatures(text: string, opts: { scene?: string | null; scenes?: readonly string[] | null; limit?: number; /** 限知：没探到的不出。 */ keep?: (layer: MapLayer, geometry: { type: string; coordinates?: unknown } | null) => boolean } = {}): Promise<FeatureHit[]> {
    const q = text.trim().toLowerCase()
    if (!q) return []
    const limit = opts.limit ?? 200
    const out: FeatureHit[] = []
    const only = opts.scenes ? new Set(opts.scenes) : null
    const inScope = (scene: string) => (!opts.scene || scene === opts.scene) && (!only || only.has(scene))
    // 要搜的来源先打开目录（只读目录，不整层读）
    for (const s of sources.value) {
      if (s.parent || s.reader === 'none' || loadedSources.value.has(s.id) || !s.uses.some((u) => u.scene && inScope(u.scene))) continue
      try { const l = await svc()?.open(s, sources.value); if (l && !loadedSources.value.has(s.id)) loadedSources.value = new Map(loadedSources.value).set(s.id, l) } catch (error) { setError(s.id, { message: error instanceof Error ? error.message : String(error), needsBuild: error instanceof NeedsBuild }) }
    }
    const layers = [...legacyViews(d.raw.value).layers, ...sourceLayerViews.value].filter((l) => inScope(l.scene))
    for (const l of layers) {
      if (out.length >= limit) break
      const r = readerOf(l.id)
      if (!r) continue
      const nameOf = (f: Feat): string => featureName(l, f as never)
      for (const f of await r.find((f) => nameOf(f).toLowerCase().includes(q) && (opts.keep?.(l, f.geometry as never) ?? true), limit - out.length)) out.push({ key: `${l.id}/${f.id}`, label: nameOf(f), layer: l.id, layerName: l.name, scene: l.scene })
    }
    return out.slice(0, limit)
  }
  /** 确保一个要素在视图里（跨图跳转、搜索结果打开前）：没整层读的按编号取出来。同一微任务里并发要多个要素时合并按来源和子层一次读齐、只更新一次视图，避免并发互相覆盖缓存和反复重算整棵树。 */
  type PendingBatch = { items: Map<string, Map<string, Set<string>>>; waiters: Map<string, Array<{ ok: () => void; fail: (e: unknown) => void }>> }
  let featureBatch: PendingBatch | null = null
  function ensureFeature(key: string): Promise<void> {
    const i = key.indexOf('/')
    const p = i > 0 ? parseSourceLayerId(key.slice(0, i)) : null
    if (!p) return Promise.resolve()
    const fid = key.slice(i + 1)
    if (!featureBatch) {
      featureBatch = { items: new Map(), waiters: new Map() }
      queueMicrotask(() => {
        const batch = featureBatch!
        featureBatch = null
        const run = (): Promise<void> => flushFeatureBatch(batch)
        ensureChain = ensureChain.then(run, run)
      })
    }
    let byItem = featureBatch.items.get(p.source)
    if (!byItem) { byItem = new Map(); featureBatch.items.set(p.source, byItem) }
    let ids = byItem.get(p.item)
    if (!ids) { ids = new Set(); byItem.set(p.item, ids) }
    ids.add(fid)
    return new Promise<void>((ok, fail) => {
      const list = featureBatch!.waiters.get(p.source)
      if (list) list.push({ ok, fail }); else featureBatch!.waiters.set(p.source, [{ ok, fail }])
    })
  }
  async function flushFeatureBatch(batch: PendingBatch): Promise<void> {
    const s0 = svc()
    const updated = new Map<string, LoadedSource>()
    const okWaiters: Array<() => void> = []
    for (const [sourceId, byItem] of batch.items) {
      const waiters = batch.waiters.get(sourceId) ?? []
      try {
        const s = sources.value.find((t) => t.id === sourceId)
        if (!s || s.parent || !s0) { okWaiters.push(...waiters.map((w) => w.ok)); continue }
        if (!loadedSources.value.has(s.id)) {
          await ensurePins(s)
          if (!loadedSources.value.has(s.id)) throw new Error(sourceErrors.value.get(s.id)?.message || '这份地图数据现在读不了')
        }
        const start = updated.get(s.id) ?? loadedSources.value.get(s.id)
        if (!start) { okWaiters.push(...waiters.map((w) => w.ok)); continue }
        let l = start
        for (const [item, idSet] of byItem) {
          if (idSet.size) l = await s0.withObjects(l, item, [...idSet])
        }
        if (l !== start) updated.set(s.id, l)
        okWaiters.push(...waiters.map((w) => w.ok))
      } catch (e) {
        waiters.forEach((w) => w.fail(e))
      }
    }
    if (updated.size) {
      const m = new Map(loadedSources.value)
      for (const [id, l] of updated) m.set(id, l)
      loadedSources.value = m
    }
    for (const ok of okWaiters) ok()
  }
  /** 用户点 [再试]：读取缓存不在了的，先从原件重建，不然再读多少次都一样。 */
  async function retryFeature(key: string): Promise<void> {
    const id = parseSourceLayerId(key.slice(0, Math.max(0, key.indexOf('/'))))?.source
    if (id && sourceErrors.value.get(id)?.needsBuild) await rebuildSource(id)
    await ensureFeature(key)
  }

  /**
   * 几层数据的范围（数据自己的坐标）：读取器报了外框的用它（GDAL 图层外框），没报的读出这一层再算；全都没有坐标 = null。
   * 给「数据范围映射到图上」用；只量范围，不改数据。
   */
  async function dataExtent(layerIds: readonly string[]): Promise<{ minX: number; minY: number; maxX: number; maxY: number } | null> {
    const boxes: Bounds[] = []
    for (const id of layerIds) { const b = await readerOf(id)?.extent(); if (b) boxes.push(b) }
    if (!boxes.length) return null
    return { minX: Math.min(...boxes.map((b) => b.minX)), minY: Math.min(...boxes.map((b) => b.minY)), maxX: Math.max(...boxes.map((b) => b.maxX)), maxY: Math.max(...boxes.map((b) => b.maxY)) }
  }

  /** 这张图上删掉（移除）的图层：旧数据 + 新来源，都能还原。 */
  const removedLayers = computed(() => [
    ...legacyViews(d.raw.value).removed,
    ...sources.value.flatMap((s) => { const l = loadedSources.value.get(s.id); return l ? removedOf(s, l) : [] }),
  ])
  function removedOf(s: SourceDoc, l: LoadedSource): MapLayer[] {
    // 把删除标记临时去掉算一遍视图，挑出本来被删掉的那些（同一份视图规则，不另写一套）
    // 彻底删除的（purged）不回收站里列，照样带着删除标记
    const un = (v: LayerSetting): LayerSetting => (v.purged ? v : { ...v, removed: undefined })
    const unmarked: SourceDoc = { ...s, uses: s.uses.map((u) => ({ ...u, ...(u.view ? { view: Object.fromEntries(Object.entries(u.view).map(([k, v]) => [k, un(v)])) } : {}) })), view: Object.fromEntries(Object.entries(s.view).map(([k, v]) => [k, un(v)])) }
    const shown = new Set(viewsOf(s, l).map((v) => v.id))
    return viewsOf(unmarked, l).filter((v) => !shown.has(v.id))
  }
  function restoreLayer(layerId: string): void {
    if (d.readOnly.value) throw new Error('只读')
    d.write((map) => restoreLayerOp(map, layerId))
  }
  /** 回收站里彻底删除一层（不能还原；原件和别处都不动，见 write.ts purgeLayer）。 */
  function purgeLayer(layerId: string): void {
    if (d.readOnly.value) throw new Error('只读')
    d.write((map) => settleGone(map, purgeLayerOp(map, layerId)))
  }

  // ───────── 整张图的内容目录（数据地基修复：所有页面只从这里问「这张图有什么」） ─────────
  /** 打开一张图上全部来源的读取目录（只读目录，不读对象；缓存不在不偷偷重建）。任何一张图都能开，不限当前图。 */
  async function openCatalog(sceneId: string): Promise<void> {
    const s0 = svc()
    if (!s0) return
    const all = sources.value
    for (const s of all.filter((x) => !x.parent && x.reader !== 'none' && x.uses.some((u) => u.scene === sceneId))) {
      if (loadedSources.value.has(s.id)) continue
      try {
        const l = await s0.open(s, all)
        if (!loadedSources.value.has(s.id)) loadedSources.value = new Map(loadedSources.value).set(s.id, l)
        setError(s.id, null)
      } catch (error) {
        setError(s.id, { message: error instanceof Error ? error.message : String(error), needsBuild: error instanceof NeedsBuild })
      }
    }
  }
  /** 本战役全部图的内容目录（同步，按已打开的目录算；没打开的来源 state = closed）。左栏树的份数 / 状态和「文件与数据」都读这一份。 */
  const catalogs = computed(() => mapCatalogs({ scenes: d.scenes.value, layers: isObject(d.raw.value) ? d.raw.value.layers : undefined, sources: sources.value, loaded: (id) => loadedSources.value.get(id), error: (id) => sourceErrors.value.get(id), fixedOf }))
  /** 本战役里一张图的内容目录。 */
  const catalog = (sceneId: string): MapCatalog | null => catalogs.value.get(sceneId) ?? null
  // 书架某一版：用那一版自己的文档；读取目录按「版本|来源」分开记，不和本战役、别的版本串
  const versionLoaded = shallowRef(new Map<string, LoadedSource>())
  const versionErrors = shallowRef(new Map<string, { message: string; needsBuild: boolean }>())
  async function openVersionCatalog(version: string, docs: { sources?: unknown }): Promise<void> {
    const s0 = svc()
    if (!s0) return
    const { sources: list } = readSources(docs)
    for (const s of list.filter((x) => !x.parent && x.reader !== 'none')) {
      const k = `${version}|${s.id}`
      if (versionLoaded.value.has(k)) continue
      try { const l = await s0.open(s, list); versionLoaded.value = new Map(versionLoaded.value).set(k, l) }
      catch (error) { versionErrors.value = new Map(versionErrors.value).set(k, { message: error instanceof Error ? error.message : String(error), needsBuild: error instanceof NeedsBuild }) }
    }
  }
  function versionCatalog(version: string, docs: { scene: unknown; layers?: unknown; sources?: unknown }): MapCatalog {
    const scene = docs.scene as SceneData
    return mapCatalog({ scene, scenes: [scene], layers: docs.layers, sources: readSources(docs).sources, loaded: (id) => versionLoaded.value.get(`${version}|${id}`), error: (id) => versionErrors.value.get(`${version}|${id}`), fixedOf })
  }

  /** 设置或清除一份来源的词条根地址（open.wikiBase），供无域名的相对百科词条拼成可点外链。 */
  function setSourceWikiBase(id: string, rawUrl: string): void {
    if (d.readOnly.value) return
    const trimmed = rawUrl.trim()
    const nextBase = trimmed ? normalizeWikiBase(trimmed) : null
    if (trimmed && !nextBase) throw new Error('网址格式不对，请粘贴以 http:// 或 https:// 开头的百科页面地址')
    d.write((map) => patchSource(map, id, (s) => {
      const open = { ...(s.open ?? {}) }
      if (nextBase) open.wikiBase = nextBase
      else delete open.wikiBase
      return { ...s, open }
    }))
  }

  return { bringTables, layerInfo, layerFiles, catalog, catalogs, areaAlias, openCatalog, versionCatalog, openVersionCatalog, dataExtent, sources, loadedSources, sourceErrors, sourceLayerViews, tableLayers, ensureSources, rebuildSource, sourcePage, sourceObject, nativeGeometry, rasterWindow, rasterBandInfo, rasterRenderTile, rasterRefOf, serviceTiles, serviceTile, searchFeatures, ensureFeature, retryFeature, removedLayers, restoreLayer, purgeLayer, setSourceWikiBase, packExtrasOf, packRecords }
}
