// 文件放在哪里 + 对齐位置 + 数据表（P8-4 4B，store 一侧；规则和纯函数见 core/map/file-ops.ts、file-replace.ts、georef.ts）。
//   每个会改存档的动作都是：写之前留一份地图块快照 → 纯函数算出新的地图块 → 逐张交官方类洗 → 一次写入 → 6 秒提示条带 [撤销]（整块原样换回）。
//   失败什么都不写；换文件失败时这一批新存的原件字节清掉。
import type { ComputedRef, ShallowRef } from 'vue'
import { levelsOf, type LevelData, type SceneData } from '../core/map/data'
import { fileFacts, fileRefOf, placeText, putBlocker, putFile, removeBlocker, removeFile, deleteFile, rowKindOf, versionIdOf, type RowKind, type FileFacts, type FileRef, type Place, type PutMode, type PutTarget } from '../core/map/file-ops'
import { defaultDecisions, planReplace, replaceData, type Decisions, type NewItem, type OldItem, type ReplacePlan } from '../core/map/file-replace'
import { georefFromPoints, georefFromRanges, readGeoref, type DataRect, type Georef, type PxRect } from '../core/map/georef'
import { georefFromGdal, placementOf, type ImportAnalysis } from '../core/map/content/import'
import { MAP_FLAG, backgroundOf, pluginFlags } from '../core/map/data'
import { nameFieldOf, parseSourceLayerId, type LoadedSource } from '../core/map/content/views'
import { patchSource, useKeyOf, type SourceDoc } from '../core/map/sources/records'
import { baseUsesOn, combineBlocker, dataUseToBase, levelLeftovers, moveBase, orderedBases, setBaseOrder, type BaseMember } from '../core/map/base-combo'
import type { MapContentService } from '../core/map/content/service'
import { boundsOf } from '../core/map/layers'
import type { Feature } from 'geojson'
import type { MapLayer } from '../core/map/layers'
import { tileFactOf } from '../core/map/content/facts'
import { tileLevelFrame } from '../core/map/content/tile-place'
import { iconPathOf } from '../core/map/icon-resolve'
import { deleteUnreferencedBlobs } from '../core/files/blob-refs'
import { useAppStore } from './app'
import type { useMapImport, PlaceFileTarget } from './map-import'
import type { Feat } from './map-sources'
import { useToastStore } from './toast'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

interface Deps {
  raw: ComputedRef<unknown>
  readOnly: ComputedRef<boolean>
  write: (fn: (map: unknown) => Record<string, unknown>) => void
  /** 把改过的几张图逐张交官方类洗。 */
  settle: (map: Record<string, unknown>, ids: readonly string[]) => Promise<Record<string, unknown>>
  addLevel: (id: string) => Promise<string>
  renameLevel: (id: string, levelId: string, name: string) => Promise<void>
  removeLevel: (id: string, levelId: string) => Promise<void>
  sceneOrThrow: (id: string) => SceneData
  setLevelGeoref: (id: string, levelId: string, g: Georef | null) => Promise<void>
  /** 场景大小 + 这一层的配准一次写入（位置修复用）。 */
  setSceneFrame: (id: string, levelId: string, size: { width: number; height: number }, g: Georef) => Promise<void>
  /** 队伍现在放在这张图（这一层）上吗。 */
  partyOn: (scene: string, level: string) => boolean
  ensureSources: (id: string) => Promise<void>
  importApi: ReturnType<typeof useMapImport>
  svc: () => MapContentService | undefined
  loadedSources: () => ReadonlyMap<string, LoadedSource>
  sources: () => readonly SourceDoc[]
  allLayers: ComputedRef<MapLayer[]>
  sourcePage: (layerId: string, offset: number, limit: number) => Promise<Feat[]>
  openCatalog: (scene: string) => Promise<void>
  dataExtent: (layerIds: readonly string[]) => Promise<{ minX: number; minY: number; maxX: number; maxY: number } | null>
  setSpatial: (layerIds: readonly string[], change: { coords?: 'data' | 'pixel' | undefined }) => void
  /** 对齐预览（不写存档）：当前层的配准暂时换成这一份，画布按它画；null = 没有预览。map.ts 的当前楼层读它。 */
  preview: ShallowRef<AlignPreview | null>
  guide: ShallowRef<Guide | null>
}
export interface AlignPreview { scene: string; level: string; georef: Georef | null }

/**
 * 画布顶部的引导条（设计 B0 规则 10；对点选点、预览对齐、读数值点选共用）：窗口先收起，画布顶部出这一条，做完或取消回到原窗口，已填内容都在。
 * pick 给了 = 画布上点一下就把场景像素位置交给它（引导条期间其他工具暂停，队伍可见不可拖）。
 */
export interface Guide {
  kind: 'pick' | 'preview' | 'read'
  /** 一句话说明（「对点校准 · 第 3 组：先点底图上的位置」「正在预览对齐结果，还没保存 · 平均误差 2.6 像素」）。 */
  text: string
  /** 画布上点一下：交回场景像素位置。 */
  pick?: (p: { x: number; y: number }) => void
  /** 撤销 / 重做（画布上点的点）；不给 = 不显示这两个钮。 */
  undo?: { can: () => boolean; run: () => void }
  redo?: { can: () => boolean; run: () => void }
  /** 右边的按钮：done = 完成 / 应用对齐（主），cancel = 取消 / 返回调整。 */
  done?: { label: string; disabled?: () => boolean; run: () => void }
  cancel?: { label: string; run: () => void }
}

const clone = <T>(v: T): T => structuredClone(v)

/** 换文件窗里要用的一次分析结果（确认前不写任何东西；取消 / 失败 = 这批新存的原件清掉）。 */
export interface ReplaceDraft {
  id: number
  kind: 'data' | 'image'
  analysis: ImportAnalysis
  fileName: string
  /** 旧文件 / 新文件的显示名。 */
  oldName: string
  newName: string
  plan: ReplacePlan | null
  decisions: Decisions
  /** 图片：新旧尺寸。 */
  size: { from: { width: number; height: number } | null; to: { width: number; height: number } | null } | null
  /** 数据：新文件有哪些子层、新旧坐标范围是不是对得上（黄色提醒）。 */
  coordsChanged: boolean
}

export function useMapFiles(d: Deps) {
  const toast = useToastStore()
  const writable = (what: string): void => { if (d.readOnly.value) throw new Error(`只读模式下无法${what}（另一个窗口正在使用助手）`) }
  const snapshotOf = (): Record<string, unknown> => clone(d.raw.value) as Record<string, unknown>
  const undo = (msg: string, snapshot: Record<string, unknown>, after?: () => void): void => {
    toast.undoable(msg, () => { if (d.readOnly.value) return; try { d.write(() => snapshot); after?.() } catch (e) { toast.error(`撤销没成功：${e instanceof Error ? e.message : String(e)}`) } })
  }
  const place = (p: Place): string => placeText(d.raw.value, p)

  // ───────── 放到哪 ─────────
  /** 这一步做不了的原因（确认窗里直接显示）；能 = null。 */
  function blockerOf(key: string, at: Place, to: PutTarget, mode: PutMode): string | null {
    const ref = fileRefOf(key)
    if (!ref) return '认不出这一行是什么文件'
    return putBlocker(d.raw.value, ref, at, to, mode)
  }
  /** 移到 / 同时放到：一次写入，一步撤销。as = 'level' 时先建出新楼层。 */
  async function putTo(key: string, at: Place, to: PutTarget, mode: PutMode, name: string): Promise<{ scene: string; level: string | null }> {
    writable(mode === 'move' ? '移动文件' : '放置文件')
    const ref = fileRefOf(key)
    if (!ref) throw new Error('认不出这一行是什么文件')
    const snapshot = snapshotOf()
    let target = to
    try {
      if (to.as === 'level') {
        const why = putBlocker(d.raw.value, ref, at, to, mode)
        if (why) throw new Error(why)
        const lv = await d.addLevel(to.scene)
        const stem = name.replace(/\.[^.]+$/, '').trim()
        if (stem) await d.renameLevel(to.scene, lv, stem)
        target = { scene: to.scene, level: lv, as: 'base' }
      }
      const next = putFile(d.raw.value, ref, at, target, mode, name)
      const settled = await d.settle(next as Record<string, unknown>, [...new Set([at.scene, target.scene])])
      d.write(() => settled)
    } catch (e) {
      d.write(() => snapshot)
      throw e
    }
    void d.ensureSources(target.scene)
    const where = place({ scene: target.scene, level: target.level })
    undo(mode === 'move' ? `已把「${name}」移到「${where}」` : `已把「${name}」同时放到「${where}」`, snapshot)
    return { scene: target.scene, level: target.level }
  }

  // ───────── 从这一层移除 ─────────
  const rowKindOfKey = (key: string, at: Place): RowKind => { const ref = fileRefOf(key); return ref ? rowKindOf(d.raw.value, ref, at) : 'data' }
  const removeBlockerOf = (key: string, at: Place): string | null => { const ref = fileRefOf(key); return ref ? removeBlocker(d.raw.value, ref, at) : '认不出这一行是什么文件' }
  const factsOf = (key: string): FileFacts => { const ref = fileRefOf(key); return ref ? fileFacts(d.raw.value, ref) : { others: [], everywhere: [], last: true, edited: 0 } }
  async function removeFrom(key: string, at: Place, name: string): Promise<void> {
    writable('移除文件')
    const ref = fileRefOf(key)
    if (!ref) throw new Error('认不出这一行是什么文件')
    const snapshot = snapshotOf()
    try {
      const next = removeFile(d.raw.value, ref, at)
      const settled = await d.settle(next as Record<string, unknown>, [at.scene])
      d.write(() => settled)
    } catch (e) { d.write(() => snapshot); throw e }
    undo(`已从「${place(at)}」移除「${name}」`, snapshot)
  }
  /** 删除：这份数据从本战役整个去掉（它放过的每一处、修改一起走）。 */
  async function deleteFrom(key: string, at: Place, name: string): Promise<void> {
    writable('删除')
    const ref = fileRefOf(key)
    if (!ref) throw new Error('认不出这一行是什么文件')
    const snapshot = snapshotOf()
    const scenes = new Set<string>([at.scene])
    if (ref.kind === 'source') for (const p of fileFacts(d.raw.value, ref).everywhere) scenes.add(p.scene)
    try {
      const next = deleteFile(d.raw.value, ref, at)
      const settled = await d.settle(next as Record<string, unknown>, [...scenes])
      d.write(() => settled)
    } catch (e) { d.write(() => snapshot); throw e }
    undo(`已删除「${name}」`, snapshot)
  }

  // ───────── 换成别的文件 ─────────
  let draftSeq = 0
  const drafts = new Map<number, ReplaceDraft & { ref: FileRef; at: Place; source?: { old: SourceDoc; use: string }; items: string[] }>()

  /** 子层的尺寸签名：栅格 = 宽×高；矢量 = 外框取整（读取器报了就用它的，没报就读这一层的对象自己算）；读不出 = null（读不出就证明不了一致，不自动接）。 */
  async function sizeSig(l: LoadedSource | undefined, it: { key: string; kind: string; detail: Record<string, unknown> }): Promise<string | null> {
    const size = it.detail.size
    if (Array.isArray(size) && size.length >= 2 && size.every((n) => typeof n === 'number')) return `${size[0]}x${size[1]}`
    const g = Array.isArray(it.detail.geometryFields) ? it.detail.geometryFields as Array<{ extent?: unknown }> : []
    const e = g.map((x) => x.extent).find((x): x is number[] => Array.isArray(x) && x.length >= 4 && x.every((n) => typeof n === 'number'))
    const round = (a: readonly number[]): string => a.slice(0, 4).map((n) => Math.round(n * 1000) / 1000).join(',')
    if (e) return round(e)
    if (!l || !d.svc() || it.kind === 'raster') return null
    const full = await d.svc()!.withItem(l, it.key)
    const b = boundsOf((full.objects.get(it.key) ?? []).map((o) => (o.value as { geometry?: Feature['geometry'] } | null)).filter((v): v is { geometry: Feature['geometry'] } => !!v?.geometry).map((v) => ({ geometry: v.geometry })) as never)
    return b ? round([b.minX, b.minY, b.maxX, b.maxY]) : null
  }
  const objectName = (f: { id: string; properties?: Record<string, unknown> }, field: string | undefined): string => {
    const v = f.properties?.[field ?? 'name']
    return typeof v === 'string' && v ? v : f.id
  }

  /**
   * 换文件第一步：把新文件读进来（只读，不写存档），对号，交给确认窗。
   * 数据文件：只认作者编号 + 尺寸都一致的自动接上；图片：只比尺寸。
   */
  async function prepareReplace(key: string, at: Place, file: File, oldName: string): Promise<ReplaceDraft> {
    writable('换文件')
    const ref = fileRefOf(key)
    if (!ref) throw new Error('认不出这一行是什么文件')
    const a = await d.importApi.analyzeFiles([{ path: file.name, file }])
    const id = ++draftSeq
    try {
      if (ref.kind === 'layer') throw new Error('旧版导入或手画的数据不能换文件')
      const isImage = ref.kind !== 'source' || sourceUse(ref)?.as === 'base'
      if (isImage) {
        const img = placementOf(a).levels[0]
        if (!img) { const st = a.states[0]; throw new Error(st && !st.read.ok ? `「${file.name}」${st.read.reason}` : `「${file.name}」不是能当底图显示的图片`) }
        const sc = d.sceneOrThrow(at.scene)
        const draft: ReplaceDraft & { ref: FileRef; at: Place; items: string[] } = { id, kind: 'image', analysis: a, fileName: file.name, oldName, newName: file.name, plan: null, decisions: {}, size: { from: sc.width && sc.height ? { width: sc.width, height: sc.height } : null, to: { width: img.image.width, height: img.image.height } }, coordsChanged: false, ref, at, items: [] }
        drafts.set(id, draft)
        return draft
      }
      const top = a.docs.filter((x) => !x.parent)
      if (top.length !== 1) throw new Error(`这次选的文件读出了 ${top.length} 份，一次只能换成一份文件`)
      const p = placementOf(a)
      if (p.levels.some((x) => x.source === top[0]!.id) || p.scenes.includes(top[0]!.id) || p.journal.includes(top[0]!.id)) throw new Error(`「${file.name}」是底图、场景或日志，不能换成数据文件`)
      const old = d.sources().find((s) => s.id === ref.source)!
      const oldLoaded = d.loadedSources().get(old.id)
      const loaded = a.loaded[top[0]!.id]
      const newItems: NewItem[] = []
      const editedItems = new Set(Object.keys(old.edits ?? {}).map((k) => { try { return (JSON.parse(k) as string[])[0]! } catch { return '' } }))
      for (const it of loaded?.items.filter((x) => x.family === 'data') ?? []) {
        let objects: Array<{ id: string; name: string }> = []
        if (editedItems.has(it.key) && loaded && d.svc()) {
          const l = await d.svc()!.withItem(loaded, it.key)
          const field = nameFieldOf(top[0]!, it)
          objects = (l.objects.get(it.key) ?? []).map((o) => { const v = o.value as { properties?: Record<string, unknown> } | null; return { id: o.id, name: objectName({ id: o.id, ...(v?.properties ? { properties: v.properties } : {}) }, field) } })
        }
        newItems.push({ key: it.key, kind: it.kind, size: editedItems.has(it.key) || it.kind === 'raster' ? await sizeSig(loaded, it) : null, objects })
      }
      const oldItems: OldItem[] = []
      for (const it of (oldLoaded?.items ?? []).filter((x) => x.family === 'data')) oldItems.push({ key: it.key, kind: it.kind, size: editedItems.has(it.key) || it.kind === 'raster' ? await sizeSig(oldLoaded, it) : null })
      const names: Record<string, string> = {}
      for (const k of Object.keys(old.edits ?? {})) {
        try {
          const [item, oid] = JSON.parse(k) as string[]
          const layer = d.allLayers.value.find((l) => { const q = parseSourceLayerId(l.id); return q?.source === old.id && q.item === item && q.use === ref.use })
          const f = layer ? (await d.sourcePage(layer.id, 0, 1e9)).find((x) => x.id === oid) : null
          if (f) names[k] = objectName(f as never, layer?.fields.name)
        } catch { /* 读不出名字就用编号 */ }
      }
      const plan = planReplace({ edits: old.edits, items: oldItems, names }, newItems)
      const draft: ReplaceDraft & { ref: FileRef; at: Place; items: string[] } = { id, kind: 'data', analysis: a, fileName: file.name, oldName, newName: file.name, plan, decisions: defaultDecisions(plan), size: null, coordsChanged: plan.resized.length > 0, ref, at, items: newItems.map((x) => x.key) }
      drafts.set(id, draft)
      return draft
    } catch (e) { await d.importApi.discardAnalysis(a).catch((err: unknown) => console.warn('[trpg-assistant] 清理没用上的文件没成功', err)); throw e }
  }
  const sourceUse = (ref: { source: string; use: string }) => d.sources().find((s) => s.id === ref.source)?.uses.find((u) => useKeyOf(u) === ref.use)

  /** 换文件第二步：写入（一次写入，一步撤销）。失败 = 地图退回、原件清掉、窗口不关（再点就是重试）。 */
  async function commitReplace(draftId: number, decisions: Decisions): Promise<void> {
    writable('换文件')
    const dr = drafts.get(draftId)
    if (!dr) throw new Error('这次换文件已经取消了')
    const snapshot = snapshotOf()
    const ref = dr.ref
    try {
      if (dr.kind === 'image') {
        const vid = versionIdOf(d.raw.value, ref, dr.at)
        const t: PlaceFileTarget = ref.kind === 'player' ? { scene: dr.at.scene, level: dr.at.level, as: 'player', ...(ref.version ? { version: ref.version } : {}) }
          : vid ? { scene: dr.at.scene, level: dr.at.level, as: 'base', version: vid }
            : { scene: dr.at.scene, level: dr.at.level, as: 'base' }
        await d.importApi.placeAnalyzedImage(dr.analysis, dr.fileName, t)
      } else {
        if (ref.kind !== 'source') throw new Error('这一行不能换数据文件')
        const a = dr.analysis
        const docs = a.docs.map((x) => ({ ...x, uses: [] })) as SourceDoc[]
        const next = replaceData(d.raw.value, ref, docs, dr.plan!, decisions, dr.items)
        d.write(() => next)
      }
    } catch (e) {
      d.write(() => snapshot)
      await d.importApi.discardAnalysis(dr.analysis).catch((err: unknown) => console.warn('[trpg-assistant] 清理没用上的文件没成功', err))
      throw e
    }
    drafts.delete(draftId)
    void d.ensureSources(dr.at.scene)
    undo(`已把「${dr.oldName}」换成「${dr.newName}」（${place(dr.at)}）`, snapshot)
  }
  /** 不换掉旧的：把新文件同时放到这一处（两份都留）。数据 = 再挂一份；图片 = 加成新版本（整图共用 = 新楼层）。 */
  async function commitAlso(draftId: number): Promise<void> {
    writable('放置文件')
    const dr = drafts.get(draftId)
    if (!dr) throw new Error('这次换文件已经取消了')
    const snapshot = snapshotOf()
    try {
      if (dr.kind === 'data') {
        const top = dr.analysis.docs.filter((x) => !x.parent)
        await d.importApi.placePlan(dr.analysis, { atlases: [], maps: [], levels: [], puts: top.map((t) => ({ source: t.id, as: 'data' as const, map: { id: dr.at.scene }, level: dr.at.level ? { id: dr.at.level } : null })) }, { open: false })
      } else {
        await d.importApi.placeAnalyzedImage(dr.analysis, dr.fileName, dr.at.level ? { scene: dr.at.scene, level: dr.at.level, as: 'version' } : { scene: dr.at.scene, level: null, as: 'add' })
      }
    } catch (e) {
      d.write(() => snapshot)
      await d.importApi.discardAnalysis(dr.analysis).catch((err: unknown) => console.warn('[trpg-assistant] 清理没用上的文件没成功', err))
      throw e
    }
    drafts.delete(draftId)
    void d.ensureSources(dr.at.scene)
    undo(`已把「${dr.newName}」同时放到「${place(dr.at)}」`, snapshot)
  }
  /** 取消换文件：这一批新存的原件清掉，什么都不留。 */
  async function cancelReplace(draftId: number): Promise<void> {
    const dr = drafts.get(draftId)
    if (!dr) return
    drafts.delete(draftId)
    await d.importApi.discardAnalysis(dr.analysis)
  }

  // ───────── 对齐位置 ─────────
  const alignPreview = d.preview
  /** 这一层现在的对齐、受影响的数据、场景尺寸。 */
  function alignInfo(scene: string, levelId: string): { georef: Georef | null; size: { width: number; height: number } | null; layers: Array<{ id: string; name: string; coords: 'data' | 'pixel' }>; levelName: string; sceneName: string } {
    const sc = d.sceneOrThrow(scene)
    const lv = levelsOf(sc).find((l) => l._id === levelId)
    if (!lv) throw new Error('这一层不存在')
    const layers = d.allLayers.value.filter((l) => l.scene === scene && (l.level === levelId || !l.level) && l.caps?.coords).map((l) => ({ id: l.id, name: l.name, coords: l.space === 'px' ? 'pixel' as const : 'data' as const }))
    return { georef: readGeoref(pluginFlags(lv).georef), size: sc.width && sc.height ? { width: sc.width, height: sc.height } : null, layers, levelName: lv.name ?? '', sceneName: sc.name }
  }
  const dataExtentOf = (layerIds: readonly string[]) => d.dataExtent(layerIds)

  type AlignInput =
    | { method: 'range'; data: DataRect; px: PxRect; yDown: boolean; crs?: string }
    | { method: 'points'; pairs: ReadonlyArray<{ px: { x: number; y: number }; data: { x: number; y: number } }>; crs?: string }
  /** 算出这次对齐的配准（预览和真应用是同一次计算；不对就抛原因）。points 同时交回每个点的误差。 */
  function alignResult(i: AlignInput): { georef: Georef; residuals: number[] } {
    if (i.method === 'range') return { georef: georefFromRanges(i.data, i.px, i.yDown, i.crs), residuals: [] }
    return georefFromPoints(i.pairs, i.crs)
  }
  /** 应用对齐：替换现有的（按原始坐标重算，不在原来的基础上再缩放）；一次写入，一步撤销。 */
  async function applyAlign(scene: string, levelId: string, i: AlignInput): Promise<void> {
    writable('对齐位置')
    const { georef } = alignResult(i)
    const snapshot = snapshotOf()
    const info = alignInfo(scene, levelId)
    try { await d.setLevelGeoref(scene, levelId, georef) } catch (e) { d.write(() => snapshot); throw e }
    alignPreview.value = null
    const n = info.layers.filter((l) => l.coords === 'data').length
    undo(`已对齐「${info.levelName}」，${n} 份数据已按新位置显示`, snapshot)
  }
  /** 直接按底图位置：只改选中的这一份数据（其他数据不动）。 */
  function applyPixel(scene: string, levelId: string, layerId: string): void {
    writable('对齐位置')
    const snapshot = snapshotOf()
    const name = alignInfo(scene, levelId).layers.find((l) => l.id === layerId)?.name ?? '这份数据'
    d.setSpatial([layerId], { coords: 'pixel' })
    undo(`已让「${name}」直接按底图位置显示`, snapshot)
  }
  /** 清除对齐：数据回到对不上的状态，数据本身不删。 */
  async function clearAlign(scene: string, levelId: string): Promise<void> {
    writable('清除对齐')
    const snapshot = snapshotOf()
    const info = alignInfo(scene, levelId)
    try { await d.setLevelGeoref(scene, levelId, null) } catch (e) { d.write(() => snapshot); throw e }
    alignPreview.value = null
    undo(`已清除「${info.levelName}」的对齐`, snapshot)
  }
  const setAlignPreview = (p: { scene: string; level: string; georef: Georef | null } | null): void => { alignPreview.value = p }
  /** 预览用：把一层的配准换成预览里的那一份（当前层的 computed 用）。 */
  function withPreview(scene: string, lv: LevelData | null): LevelData | null {
    const p = alignPreview.value
    if (!p || !lv || p.scene !== scene || p.level !== lv._id) return lv
    const flags = isObject(lv.flags) ? lv.flags : {}
    const mine: Doc = { ...(isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Doc : {}) }
    if (p.georef) mine.georef = p.georef; else delete mine.georef
    return { ...lv, flags: { ...flags, [MAP_FLAG]: mine } } as LevelData
  }


  // ───────── 位置修复（执行规划 §2.3 C）：以前导入时被「数据范围」覆盖了底图位置的图，按底图自己的位置重新算 ─────────
  //   只在能证明的情况下提：这一层的配准来源是 data-extent（插件按数据范围算的，不是作者 / 用户给的），而这一层有瓦片 / 栅格底图，底图头里有可靠范围。
  //   用户手动对齐过的（来源是别的）不碰。有手画的像素对象 / 队伍放在这张图上时，位置没法随框架无损搬，保持现值、说明原因，不擅自挪。
  //   先试算（repairPlan，不写），用户在确认窗里看到前后差别，确认后 applyRepair 一次写入、整块快照可撤销、失败整体退回；修好后来源变成 tiles，重复执行不会再平移。
  interface RepairPlan {
    scene: string; level: string; sceneName: string; levelName: string
    before: { size: { width: number; height: number } | null; georef: Georef | null }
    after: { size: { width: number; height: number }; georef: Georef }
    /** 随坐标自动落到新位置的数据层数（经纬度 / 投影坐标的数据，原始坐标不改）。 */
    dataLayers: number
    /** 手画 / 像素坐标的层（位置没法无损随框架搬）。 */
    pixelLayers: Array<{ id: string; name: string; count: number }>
    partyHere: boolean
    /** 不能修的原因；能 = null。 */
    blocker: string | null
  }
  /** 一组底图来源按各自头里的范围算出的场景大小和配准（和导入落地同一个算法；有来源还没读到 = null）。 */
  function frameOfSources(ids: readonly string[]): ReturnType<typeof tileLevelFrame> {
    const loaded: Record<string, LoadedSource> = {}, facts: Record<string, unknown> = {}
    for (const id of ids) { const l = d.loadedSources().get(id); if (!l) return null; loaded[id] = l; const tile = tileFactOf(l.items); if (tile) facts[id] = { tile } }
    return tileLevelFrame({ loaded, facts } as unknown as ImportAnalysis, { bases: [...ids] })
  }
  function repairPlan(scene: string, levelId: string): RepairPlan | null {
    const sc = d.sceneOrThrow(scene)
    const lv = levelsOf(sc).find((l) => l._id === levelId)
    if (!lv) return null
    const g = readGeoref(pluginFlags(lv).georef)
    if (!g || g.source !== 'data-extent') return null
    const bases = basesOn(scene, levelId)
    if (!bases.length) return null
    const f = frameOfSources(bases.map((s) => s.id))
    if (!f?.georef) return null
    const cur = sc.width && sc.height ? { width: sc.width, height: sc.height } : null
    const size = levelsOf(sc).length > 1 && cur ? { width: Math.max(f.width, cur.width), height: Math.max(f.height, cur.height) } : { width: f.width, height: f.height }
    const mine = d.allLayers.value.filter((l) => l.scene === scene && (l.level === levelId || !l.level))
    const pixelLayers = mine.filter((l) => l.space === 'px' && l.features.some((x) => x.geometry)).map((l) => ({ id: l.id, name: l.name, count: l.features.filter((x) => x.geometry).length }))
    const partyHere = d.partyOn(scene, levelId)
    const blocker = pixelLayers.length ? `这一层有 ${pixelLayers.length} 份按像素位置放的内容（${pixelLayers.map((x) => `「${x.name}」${x.count} 个`).join('、')}），改框架会让它们离开原来的地方，所以这次不自动修；位置保持现状` : partyHere ? '队伍现在放在这张图上，改框架会让队伍落到别的位置；请先把队伍清除再修复，位置保持现状' : null
    return { scene, level: levelId, sceneName: sc.name, levelName: lv.name ?? '', before: { size: cur, georef: g }, after: { size, georef: f.georef }, dataLayers: mine.filter((l) => l.space !== 'px' && l.caps?.coords).length, pixelLayers, partyHere, blocker }
  }
  async function applyRepair(scene: string, levelId: string): Promise<void> {
    writable('修复位置')
    const plan = repairPlan(scene, levelId)
    if (!plan) throw new Error('这一层现在不需要修复（位置依据已经变了），没有改动')
    if (plan.blocker) throw new Error(plan.blocker)
    const snapshot = snapshotOf()
    try { await d.setSceneFrame(scene, levelId, plan.after.size, plan.after.georef) } catch (e) { d.write(() => snapshot); throw e }
    void d.ensureSources(scene)
    undo(`已按底图重新定位「${plan.levelName || plan.sceneName}」，${plan.dataLayers} 份数据跟着换到新位置`, snapshot)
  }

  // ───────── 同一层的几份瓦片 / 视频底图（5B0，设计 §4.3 / §4.4）：重叠顺序、拆开、并入、旧数据改当底图。一次写入，6 秒可撤销（整块原样换回） ─────────
  /** 一份底图来源的子层编号（瓦片 / 视频包里那一项底图）；读不到目录时按瓦片约定。 */
  const itemOf = (s: SourceDoc): string => d.loadedSources().get(s.id)?.items.find((i) => i.family === 'base')?.key ?? 'tiles'
  /** 这一层现在的底图，按重叠顺序（最上面在前）。 */
  const basesOn = (scene: string, level: string): SourceDoc[] => orderedBases(d.sources(), scene, level, itemOf)
  async function reorderBases(scene: string, level: string, order: readonly string[]): Promise<void> {
    writable('调整底图顺序')
    const snapshot = snapshotOf()
    d.write(() => setBaseOrder(snapshot, scene, level, order, itemOf) as Record<string, unknown>)
    undo('已调整底图顺序', snapshot)
  }
  const memberOf = (s: SourceDoc): BaseMember => ({ name: s.name, reader: s.reader })
  /** 这一层现在已经放着的底图（图片底图也算一份），再加上 extra 之后能不能放在一起；能 = null。导入、拆开、并入、改当底图共用 combineBlocker。 */
  function combineWhy(scene: string, level: string, sourceId: string): string | null {
    const extra = d.sources().find((s) => s.id === sourceId)
    if (!extra) return null
    const lv = levelsOf(d.sceneOrThrow(scene)).find((l) => l._id === level)
    return combineBlocker([...(lv && backgroundOf(lv) ? [{ name: '这一层的图片底图', reader: 'image' }] : []), ...basesOn(scene, level).filter((s) => s.id !== extra.id).map(memberOf), memberOf(extra)])
  }
  /** 把一层没有位置依据时按它的底图头补上：场景大小只增不减（不动别的层和内容）；已经有配准（含手调）的不碰，修复走位置修复预览。 */
  async function settleFrame(scene: string, level: string): Promise<void> {
    const sc = d.sceneOrThrow(scene)
    const lv = levelsOf(sc).find((l) => l._id === level)
    if (!lv || readGeoref(pluginFlags(lv).georef) || backgroundOf(lv)) return
    const f = frameOfSources(basesOn(scene, level).map((s) => s.id))
    if (!f?.georef) return
    await d.setSceneFrame(scene, level, { width: Math.max(f.width, sc.width ?? 0), height: Math.max(f.height, sc.height ?? 0) }, f.georef)
  }
  /** 拆开：这一份放到这张图的新一层（层名 = 文件名），原来那一层留下其余的。新一层沿用原来那一层的位置依据（同一张图里各层位置对得上）；原来没有就按这一份自己的头算。 */
  async function splitBase(scene: string, level: string, source: string, name: string): Promise<string> {
    writable('拆开底图组合')
    const snapshot = snapshotOf()
    try {
      const from = readGeoref(pluginFlags(levelsOf(d.sceneOrThrow(scene)).find((l) => l._id === level) ?? ({} as LevelData)).georef)
      const created = await d.addLevel(scene)
      const stem = name.replace(/\.[^.]+$/, '').trim()
      if (stem) await d.renameLevel(scene, created, stem)
      const next = moveBase(d.raw.value, source, { scene, level }, { scene, level: created }, itemOf)
      d.write(() => next as Record<string, unknown>)
      if (from) await d.setLevelGeoref(scene, created, from)
      else await settleFrame(scene, created)
      undo(`已拆开「${name}」，放成这张图的新一层`, snapshot)
      return created
    } catch (e) { d.write(() => snapshot); throw e }
  }
  /** 并入：这一份换到另一层（排在最下面），腾空的那一层去掉。 */
  async function joinBase(scene: string, from: string, to: string, source: string, name: string): Promise<void> {
    writable('组合底图')
    const why = combineWhy(scene, to, source)
    if (why) throw new Error(why)
    const snapshot = snapshotOf()
    try {
      const n = baseUsesOn(d.sources(), scene, to).length
      const next = moveBase(d.raw.value, source, { scene, level: from }, { scene, level: to }, itemOf, n)
      d.write(() => next as Record<string, unknown>)
      // 原来那一层腾空了（没有底图、没有数据）就去掉；还有别的内容就留着
      if (!levelLeftovers(d.raw.value, scene, from).length) await d.removeLevel(scene, from)
    } catch (e) { d.write(() => snapshot); throw e }
    undo(`已把「${name}」和这一层的底图组合`, snapshot)
  }
  /**
   * 补上图标文件（5A §4A 图标列统计「N 个找不到」→ [补上图标文件…]）：把用户挑的图片放进这份数据的原件表和依赖里，图标列写的相对路径就找得到了。
   * 对应：先按完整路径（来源目录 + 相对路径）对，再按路径结尾对（选了整个文件夹），最后按文件名对（只在没有第二个同名的缺口时）；对不上的不收（不留孤件）。
   * 一次写入，可撤销；写入失败 = 地图退回、这次新存的原件字节清掉。交回收进来几个、哪些写法还是找不到。
   */
  async function attachFiles(sourceId: string, picked: ReadonlyArray<{ path: string; file: File }>, hrefs: readonly string[]): Promise<{ added: number; stillMissing: string[] }> {
    writable('补上图标文件')
    const s = d.sources().find((x) => x.id === sourceId)
    const svc = d.svc()
    if (!s || !svc) throw new Error('找不到这份数据的来源')
    const dir = s.entry.split('/').slice(0, -1).join('/')
    const want = [...new Set(hrefs)].map((href) => ({ href, path: iconPathOf(dir, href) }))
    const have = new Set(s.files.map((f) => f.path.toLowerCase()))
    const base = (p: string): string => p.split('/').pop()!.toLowerCase()
    const take = new Map<string, { path: string; file: File }>()
    for (const p of picked) {
      const low = p.path.replace(/\\/g, '/').toLowerCase()
      // 一层一层放宽，每一层都必须只对上一处缺口（对上两处 = 不猜，这个文件不收）
      const tiers = [
        want.filter((w) => w.path.toLowerCase() === low),
        want.filter((w) => w.path.toLowerCase().endsWith(`/${low}`) || low.endsWith(`/${w.path.toLowerCase()}`)),
        want.filter((w) => base(w.path) === base(low)),
      ]
      const hit = tiers.find((t) => t.length > 0)?.length === 1 ? tiers.find((t) => t.length > 0)![0] : undefined
      if (hit && !have.has(hit.path.toLowerCase())) take.set(hit.path, { path: hit.path, file: p.file })
    }
    const left = (): string[] => want.filter((w) => !have.has(w.path.toLowerCase()) && !take.has(w.path)).map((w) => w.href)
    if (!take.size) return { added: 0, stillMissing: left() }
    const snapshot = snapshotOf()
    const { files, added } = await svc.reader().ingest([...take.values()])
    try {
      const next = patchSource(d.raw.value, sourceId, (x) => ({
        ...x,
        files: [...x.files, ...files.filter((f) => !x.files.some((y) => y.path === f.path))],
        deps: [...x.deps, ...files.map((f) => f.path).filter((p) => p !== x.entry && !x.deps.includes(p))],
      }))
      d.write(() => next as Record<string, unknown>)
    } catch (e) {
      d.write(() => snapshot)
      await deleteUnreferencedBlobs(useAppStore().svc().db, added).catch((u: unknown) => console.warn('[trpg-assistant] 补图标失败后清理新存的原件没成功', u))
      throw e
    }
    undo(`已补上 ${files.length} 个图标文件`, snapshot)
    return { added: files.length, stillMissing: left() }
  }
  /**
   * 一个文件里有好几张栅格（GeoPackage 栅格表）时，这一层画哪一张：选中的目录项记在这一层的底图用途上（part；第一张 = 不记）。
   * 位置跟着换：这一层的位置依据是自动来的（GDAL 读出的 / 瓦片头 / 数据范围）才按新表自己的尺寸和地理变换重算（场景大小只增不减）；用户手动对齐过的不碰。一次写入，可撤销。
   */
  async function setBaseItem(scene: string, level: string, source: string, item: string, name: string): Promise<void> {
    writable('换这一层画的栅格')
    const s = d.sources().find((x) => x.id === source)
    const it = d.loadedSources().get(source)?.items.find((i) => i.key === item && i.kind === 'raster')
    if (!s || !it) throw new Error('这个文件里没有这张栅格（可能还没读取，先打开一次文件）')
    const cur = s.uses.find((u) => u.as === 'base' && u.scene === scene && u.level === level)
    if (!cur) throw new Error(`「${s.name}」不是这一层的底图`)
    if ((cur.part ?? 'raster') === item) return
    const snapshot = snapshotOf()
    try {
      const next = patchSource(d.raw.value, source, (x) => ({ ...x, uses: x.uses.map((u) => { if (useKeyOf(u) !== useKeyOf(cur)) return u; const { part: _drop, ...rest } = u; return item === 'raster' ? rest : { ...rest, part: item } }) }))
      d.write(() => next as Record<string, unknown>)
      const gi = it.detail as { size?: number[]; geoTransform?: unknown; coordinateSystem?: { wkt?: string } }
      const g = georefFromGdal(gi.geoTransform, gi.coordinateSystem?.wkt)
      const sc = d.sceneOrThrow(scene)
      const lv = levelsOf(sc).find((l) => l._id === level)
      const old = lv ? readGeoref(pluginFlags(lv).georef) : null
      const auto = !old || ['gdal', 'tiles', 'data-extent'].includes(String(old.source))
      if (g && gi.size?.[0] && gi.size?.[1] && auto) await d.setSceneFrame(scene, level, { width: Math.max(gi.size[0], sc.width ?? 0), height: Math.max(gi.size[1], sc.height ?? 0) }, g)
    } catch (e) { d.write(() => snapshot); throw e }
    void d.ensureSources(scene)
    undo(`这一层改画「${name}」`, snapshot)
  }
  /** 旧数据里误挂成「数据 · 瓦片」的：就地改成这一层的底图用途（修改、引用、原件都不动），不用重导。 */
  async function adoptAsBase(source: string, at: { scene: string; level: string }, name: string): Promise<void> {
    writable('改当底图')
    const why = combineWhy(at.scene, at.level, source)
    if (why) throw new Error(why)
    const snapshot = snapshotOf()
    const n = baseUsesOn(d.sources(), at.scene, at.level).length
    try {
      d.write(() => dataUseToBase(snapshot, source, at, itemOf, n > 0 ? n : undefined) as Record<string, unknown>)
      await settleFrame(at.scene, at.level) // 这一层原来没有位置依据：按这份底图的头补上
    } catch (e) { d.write(() => snapshot); throw e }
    undo(`已把「${name}」改成这一层的底图`, snapshot)
  }

  return { attachFiles, setBaseItem, combineWhy, repairPlan, applyRepair, blockerOf, putTo, rowKindOfKey, removeBlockerOf, factsOf, removeFrom, deleteFrom, prepareReplace, commitReplace, commitAlso, cancelReplace, alignPreview, alignInfo, alignResult, applyAlign, applyPixel, clearAlign, setAlignPreview, withPreview, dataExtentOf, placeTextOf: place, basesOn, reorderBases, splitBase, joinBase, adoptAsBase }
}
