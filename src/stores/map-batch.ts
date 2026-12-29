// 地图的「选一批」与「批量写入 / 复制到其他地图」（P8-5D 步骤 5，设计 §11 / §11A；执行规划 §6.1、§6.2）。
//   选择：multi = 选中的一批（要素键 / 图块编号），只在本机内存里，换图、换层、换战役清空；
//   批量写入：改类型 / 外观 / 图标、换图层、删除，都是「一次校验、一次提交、一步撤销、失败整批退回」（commitMany / batchStep 在 map.ts）；
//   复制到其他地图：点、线、面可以，图块只能在同一张图复制；复制出的是目标图里独立的一份，一次提交、一步撤销。
import { computed, nextTick, ref, shallowRef, watch, type ComputedRef, type Ref } from 'vue'
import type { Feature, Geometry } from 'geojson'
import { addItems, planBatch, toggleItem, type BatchPlan, type MultiItem, type SelFact } from '../core/map/batch'
import { effectiveIcon, ORIGIN_DEFAULT_SIZE } from '../core/map/icon-resolve'
import { alignColumns, boundsOf, copiedFeature, mapPx, plain, planCopy, relationOf, type CopyDisplay, type CopyGeom, type CopyItem, type CopyPlan, type Frame, type Pt, type Relation } from '../core/map/copy-plan'
import { toScenePx, type MapBase } from '../core/map/base'
import { cellSizeOf, gridOf } from '../core/map/grid'
import { addFeatures, FEATURE_STYLE_KEY, mergeFeatureStyle, putLayers, type LayerKind, type MapLayer } from '../core/map/layers'
import { categoryName, categoryRaw, featureCategory, featureName, layersOn, type FeatureStyle, type DrawItems } from '../core/map/layers'
import { levelsOf, type LevelData, type SceneData } from '../core/map/data'
import { deleteFeatures, rawFeature, setFeatureProps } from '../core/map/content/write'
import { rowsForCopies, type RelEnv } from '../core/map/rel-edit'
import { parseSourceLayerId } from '../core/map/content/views'
import { docId } from '../core/map/ids'
import { uniqueIds, type KeyPair } from '../core/map/feature-keys'
import { groupOf, type DrawStep } from '../core/map/draw-history'
import { WriteError, unchanged, written, type WriteResult } from '../core/map/write-result'
import type { PointIcon } from '../core/map/point-icon'
import type { Guide } from './map-files'

interface Deps {
  readOnly: Ref<boolean>
  current: Ref<SceneData | null>
  level: Ref<LevelData | null>
  scenes: Ref<SceneData[]>
  base: Ref<MapBase | null>
  allLayers: Ref<MapLayer[]>
  featureItems: ComputedRef<DrawItems>
  raw: Ref<Record<string, unknown> | undefined>
  featureAt(key: string): { layer: MapLayer; feature: MapLayer['features'][number] } | null | undefined
  tileOf(id: string): Record<string, unknown> | null
  /** 限知下：秘密的图块不在选择、批量范围里。 */
  limited(): boolean
  /** 贴图的名字（图库里的哈希文件名对来源原件表）；没有 = 不给。 */
  assetNameOf?(src: string): string | null
  deleteTiles(ids: readonly string[], opts?: { withNotes?: boolean }): Promise<WriteResult>
  relEnv: RelEnv
  commitMany(groups: ReadonlyArray<{ layerId: string; ids: readonly string[]; run: (map: unknown, layer: string) => Record<string, unknown> }>, opts?: { rekey?: ReadonlyArray<KeyPair>; withNotes?: boolean }): WriteResult
  batchStep<T>(run: () => Promise<T> | T): Promise<T>
  write(fn: (map: unknown) => Record<string, unknown>): void
  rememberStep(step: DrawStep | null): void
  clearSelection(): void
  select(kind: string, id: string): void
  selected: ComputedRef<{ kind: string; id: string } | null>
  open(sceneId: string): void
  openLevel(levelId: string): void
  guide: Ref<Guide | null>
  setGuide(g: Guide | null): void
  /** 复制成功后：切到目标图、选中新对象、出提示条（[撤销][回原图]）。 */
  afterCopy(o: { keys: string[]; label: string; origin: { scene: string; level: string | null }; count: number; mark: DrawStep | null }): void
  /** 做之前的最近一步（撤销提示条只认自己那一步）。 */
  undoMark(): DrawStep | null
}

const geomOf = (g: Geometry | null | undefined): CopyGeom | null => (!g ? null : g.type === 'Point' || g.type === 'MultiPoint' ? 'point' : g.type === 'LineString' || g.type === 'MultiLineString' ? 'line' : g.type === 'Polygon' || g.type === 'MultiPolygon' ? 'area' : null)
const catField = (kind: LayerKind): string => (kind === 'road' || kind === 'river' ? 'type' : 'category')
const failText = (e: unknown): string => (e instanceof Error ? e.message : String(e))
/** 图层种类 → 它收的几何（自定义层什么都收）。 */
const classOfKind = (k: LayerKind | undefined): CopyGeom | 'any' => (k === 'place' ? 'point' : k === 'road' || k === 'river' ? 'line' : k === 'region' || k === 'terrain' ? 'area' : 'any')
const newLayerKind = (g: CopyGeom): LayerKind => (g === 'point' ? 'place' : g === 'line' ? 'road' : 'region')

export function useMapBatch(d: Deps) {
  // ───────── 选一批 ─────────
  const multi = shallowRef<MultiItem[]>([])
  const clearMulti = (): void => { if (multi.value.length) multi.value = [] }
  watch(() => `${d.current.value?._id ?? ''}|${d.level.value?._id ?? ''}`, clearMulti)
  /** 现在的单选（右栏正在看的那一个）：第一次加选时把它并进去，Shift + 单击不会把原来选的丢了。 */
  function seedItem(): MultiItem | null {
    const s = d.selected.value
    if (!s || s.kind === 'party' || s.kind === 'svg') return null
    if (s.kind === 'object') return s.id.startsWith('walls:') ? { kind: 'wall', id: s.id.slice(6) } : null
    return s.kind === 'tile' ? { kind: 'tile', id: s.id } : s.id.includes('/') ? { kind: 'feature', id: s.id } : null
  }
  /** 加选 / 减选一件（Shift + 单击、左栏 Ctrl/⌘ + 单击、[加入选择]）。 */
  function toggleMulti(item: MultiItem): void {
    const seed = !multi.value.length ? seedItem() : null
    multi.value = toggleItem(seed ? [seed] : multi.value, item)
    const only = multi.value.length === 1 ? multi.value[0]! : null
    if (only) { if (only.kind === 'wall') d.select('object', `walls:${only.id}`); else d.select(only.kind, only.id) }
  }
  /** 框选的结果并进已选。 */
  function addMulti(items: readonly MultiItem[]): void {
    const seed = !multi.value.length ? seedItem() : null
    multi.value = addItems(seed ? [seed] : multi.value, items)
  }
  const setMulti = (items: readonly MultiItem[]): void => { multi.value = [...items] }
  const inMulti = (kind: MultiItem['kind'], id: string): boolean => multi.value.some((x) => x.kind === kind && x.id === id)

  // ───────── 事实与计划 ─────────
  const visibleTile = (id: string): Record<string, unknown> | null => { const t = d.tileOf(id); return t && !(d.limited() && t.hidden === true) ? t : null }
  const facts = computed<SelFact[]>(() => multi.value.flatMap((item): SelFact[] => {
    if (item.kind === 'tile') return visibleTile(item.id) ? [{ item, geom: 'tile', hasCategory: false, imported: false }] : []
    if (item.kind === 'wall') return (d.current.value as { walls?: Array<{ _id: string }> } | null)?.walls?.some((w) => w._id === item.id) ? [{ item, geom: 'wall', hasCategory: false, imported: false }] : []
    const h = d.featureAt(item.id)
    const g = h ? geomOf(h.feature.geometry) : null
    return h && g ? [{ item, geom: g, layerId: h.layer.id, layerName: h.layer.name, hasCategory: !!h.layer.fields.category, imported: !!parseSourceLayerId(h.layer.id) }] : []
  }))
  /** 已经不在图上的（被撤销 / 另一窗口删了）自动从选择里去掉，数量刷新。 */
  watch(facts, (f) => { if (f.length !== multi.value.length) multi.value = f.map((x) => x.item) })

  /** 换图层能去的图层（选中的可换图层的对象必须同一种几何；只列这张图这一层里同几何、手画 / 旧导入、像素坐标的层）。 */
  const moveTargets = computed<Array<{ id: string; name: string }>>(() => {
    const s = d.current.value
    if (!s) return []
    const movable = facts.value.filter((f) => f.geom !== 'tile' && f.geom !== 'wall' && !f.imported)
    const geoms = new Set(movable.map((f) => f.geom))
    if (geoms.size !== 1) return []
    const g = [...geoms][0] as CopyGeom
    const from = new Set(movable.map((f) => f.layerId))
    return layersOn(d.allLayers.value, s._id, d.level.value?._id ?? null)
      .filter((l) => !parseSourceLayerId(l.id) && l.space === 'px' && !!l.fields.name && [g, 'any'].includes(classOfKind(l.kind)) && !(from.size === 1 && from.has(l.id)))
      .map((l) => ({ id: l.id, name: l.name }))
  })
  const plan = computed<BatchPlan>(() => {
    const p = planBatch(facts.value)
    const movable = facts.value.filter((f) => f.geom !== 'tile' && !f.imported)
    if (movable.length && new Set(movable.map((f) => f.geom)).size > 1) return { ...p, move: { n: 0, why: [...p.move.why, '选的点线面不是同一种，换图层一次只能处理同一种'] } }
    return p
  })

  // ───────── 批量写入（一次提交、一步撤销、失败整批退回） ─────────
  const byLayer = (items: readonly SelFact[]): Map<string, string[]> => {
    const out = new Map<string, string[]>()
    for (const f of items) { if (!f.layerId) continue; const id = f.item.id.slice(f.layerId.length + 1); out.set(f.layerId, [...(out.get(f.layerId) ?? []), id]) }
    return out
  }
  const gate = (): void => { if (d.readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能修改') }
  /** 改类型 / 分类（只改所在图层有分类列的；结果 = 改了几个）。 */
  function batchCategory(name: string): WriteResult {
    gate()
    const items = facts.value.filter((f) => f.geom !== 'tile' && f.hasCategory)
    const groups = [...byLayer(items)].map(([layerId, ids]) => { const l = d.allLayers.value.find((x) => x.id === layerId)!, field = l.fields.category!; return { layerId, ids, run: (m: unknown, lid: string) => setFeatureProps(m, lid, ids, { [field]: categoryRaw(l, name) }) } })
    if (!groups.length) throw new WriteError('invalid', '选的东西里没有能改类型的')
    return d.commitMany(groups)
  }
  /** 改外观 / 换图标：每一个对象各自在自己现有的外观上合并（不把第一个的整份外观复制给其余）。onlyPoints = 只改点（图标）。 */
  function batchStyle(patch: Partial<FeatureStyle> | { icon: PointIcon | undefined }, onlyPoints = false): WriteResult {
    gate()
    const items = facts.value.filter((f) => f.geom !== 'tile' && (!onlyPoints || f.geom === 'point'))
    const groups = [...byLayer(items)].map(([layerId, ids]) => ({ layerId, ids, run: (m: unknown, lid: string) => ids.reduce((acc, id) => {
      const h = d.featureAt(`${layerId}/${id}`)
      const merged = mergeFeatureStyle(h?.feature.properties[FEATURE_STYLE_KEY], patch as Record<string, unknown>)
      return setFeatureProps(acc, lid, [id], { [FEATURE_STYLE_KEY]: merged }) as unknown
    }, m as unknown) as Record<string, unknown> }))
    if (!groups.length) throw new WriteError('invalid', '选的东西里没有能改的')
    return d.commitMany(groups)
  }
  /**
   * 换图层（只有手画 / 旧导入的、同一种几何的能换）。换过去的对象保留外观和属性；编号：目标里已有的、或这一批里自己撞了的，
   * 重新分配一个新编号（两个对象绝不共用一个身份）；存档里写着旧要素键的关联 / 笔记提及 / 队伍位置同一次提交里换成新键，撤销一起换回。
   */
  function batchMoveToLayer(targetId: string): WriteResult {
    gate()
    if (!moveTargets.value.some((t) => t.id === targetId)) throw new WriteError('invalid', '这个图层不能放选中的对象')
    const items = facts.value.filter((f) => f.geom !== 'tile' && !f.imported && f.layerId !== targetId)
    const rows: Array<{ from: string; id: string; raw: Record<string, unknown> }> = []
    for (const [layerId, ids] of byLayer(items)) for (const id of ids) { const r = rawFeature(d.raw.value, layerId, id); if (r) rows.push({ from: layerId, id, raw: r }) }
    if (!rows.length) throw new WriteError('invalid', '选的东西里没有能换图层的')
    const target = d.allLayers.value.find((l) => l.id === targetId)
    const taken = new Set((target?.features ?? []).map((f) => String(f.id)))
    const nextIds = uniqueIds(rows.map((r) => r.id), taken, docId)
    const toFields = { name: target?.fields.name ?? 'name', category: target?.fields.category }
    const feats = rows.map((r, i) => {
      const from = d.allLayers.value.find((l) => l.id === r.from)
      const props = r.raw.properties && typeof r.raw.properties === 'object' ? alignColumns(r.raw.properties as Record<string, unknown>, { name: from?.fields.name ?? 'name', category: from?.fields.category }, toFields) : r.raw.properties
      return { ...r.raw, id: nextIds[i]!, properties: props }
    })
    const pairs: KeyPair[] = rows.map((r, i) => [`${r.from}/${r.id}`, `${targetId}/${nextIds[i]!}`])
    const groups = [
      ...[...byLayer(items)].map(([layerId, ids]) => ({ layerId, ids, run: (m: unknown, lid: string) => deleteFeatures(m, lid, ids) })),
      { layerId: targetId, ids: nextIds, run: (m: unknown, lid: string) => addFeatures(m, lid, feats as never) },
    ]
    const r = d.commitMany(groups, { rekey: pairs })
    // 换了图层，对象的键跟着变：选择跟过去，批量页不丢
    const to = new Map(pairs)
    multi.value = multi.value.map((it) => (it.kind === 'feature' && to.has(it.id) ? { kind: 'feature' as const, id: to.get(it.id)! } : it))
    return r
  }
  /** 删除所选（要素和图块一起：一次提交、一步撤销；图块写失败 = 要素还没写、整批没动；要素提交前核对不过 = 已写的图块换回）。 */
  async function batchDelete(opts: { withNotes?: boolean } = {}): Promise<WriteResult> {
    gate()
    if (facts.value.some((f) => f.geom === 'wall')) throw new WriteError('invalid', '墙和别的一起选着：先点 [只留墙] 或 [只留要素]')
    const feats = facts.value.filter((f) => f.geom !== 'tile')
    const tiles = facts.value.filter((f) => f.geom === 'tile').map((f) => f.item.id)
    const sceneId = d.current.value?._id
    const groups = [...byLayer(feats)].map(([layerId, ids]) => ({ layerId, ids, run: (m: unknown, lid: string) => deleteFeatures(m, lid, ids) }))
    // 先做会等待、也最可能失败的图块（官方场景类校验后一次写入），再做同步的要素；要素这一步提交前再核对一遍目标还对应，
    // 不对应 = 抛错，已经写的图块只按「撤销」的办法换回（batchStep 补偿，只动这一批写过的图块，不整份覆盖别的修改）
    const r = await d.batchStep(async () => {
      const t = tiles.length ? await d.deleteTiles(tiles, opts) : null
      if (tiles.length && d.current.value?._id !== sceneId) throw new WriteError('invalid', '删除途中切换了地图，这次整批没有删')
      for (const g of groups) for (const id of g.ids) if (!rawFeature(d.raw.value, g.layerId, id)) throw new WriteError('notFound', '有对象已经不在图上了，这次整批没有删')
      return groups.length ? d.commitMany(groups, opts) : t ?? unchanged()
    })
    clearMulti(); d.clearSelection()
    return r
  }

  // ───────── 复制到其他地图 ─────────
  const frameOf = (scene: SceneData, level: string | null): Frame => {
    const g = gridOf(scene)
    return { scene: scene._id, level, w: Number(scene.width) || 0, h: Number(scene.height) || 0, grid: g && g.calibrated && g.type !== 0 ? cellSizeOf(g) : null }
  }
  /** 来源这一头（现在开着的图）。 */
  const sourceFrame = computed<Frame | null>(() => (d.current.value ? frameOf(d.current.value, d.level.value?._id ?? null) : null))
  /** 把一批选中的东西变成「能复制的快照」（形状换成场景像素；图块和别的不能复制的写进 excluded，逐条原因）。 */
  function snapshotOf(items: readonly MultiItem[]): { snap: CopyItem[]; excluded: Array<{ name: string; why: string }> } {
    const snap: CopyItem[] = [], excluded: Array<{ name: string; why: string }> = []
    for (const item of items) {
      if (item.kind === 'tile') { const t = d.tileOf(item.id); excluded.push({ name: tileName(t), why: '图块只能在同一张图复制；要在别的图用这张贴图，用「再用这张贴图」。' }); continue }
      const h = d.featureAt(item.id)
      const g = h ? geomOf(h.feature.geometry) : null
      if (!h || !g || !h.feature.geometry || !d.base.value) { excluded.push({ name: item.id, why: '这个对象已经不在图上了。' }); continue }
      const to = toScenePx(d.base.value, h.layer)
      const cat = featureCategory(h.layer, h.feature)
      snap.push({ key: item.id, geom: g, name: featureName(h.layer, h.feature) || '未命名', category: cat ? categoryName(h.layer, cat) ?? cat : null, props: plain(h.feature.properties), px: to ? mapGeom(h.feature.geometry, to) : null, srcLayerName: h.layer.name, srcLayerId: h.layer.id, display: displayOf(h.layer, h.feature, g) })
    }
    return { snap, excluded }
  }
  /** 来源图层 / 分类 / 地图自带带来的图标和颜色（副本不再属于来源图层，这些规则不跟过去，所以写进副本自己的外观）。 */
  function displayOf(layer: MapLayer, feature: MapLayer['features'][number], g: CopyGeom): CopyDisplay | undefined {
    const out: CopyDisplay = {}
    if (g === 'point') {
      const eff = effectiveIcon(layer, feature)
      if (eff && eff.level !== 'point') { out.icon = plain(eff.icon); if (eff.level === 'origin') out.pointSize = ORIGIN_DEFAULT_SIZE }
    }
    const color = (layer.style as { color?: unknown } | undefined)?.color
    if (typeof color === 'string' && color) out.color = color
    return Object.keys(out).length ? out : undefined
  }
  /** 图块的名字（排除清单、提示里用）：图库里的贴图文件名是一长串哈希，用已有的贴图起名（来源原件表按文件内容对），对不上写「图库里的图」。 */
  const tileName = (t: Record<string, unknown> | null): string => {
    const src = typeof (t?.texture as { src?: unknown } | undefined)?.src === 'string' ? (t!.texture as { src: string }).src : ''
    const file = (src.split('/').pop() ?? '').replace(/\.[a-z0-9]+$/i, '')
    return /^[0-9a-f]{32,}$/i.test(file) ? d.assetNameOf?.(src) ?? '图库里的图' : file || '图块'
  }
  /** 目标楼层：带不带楼层编号按场景有几层（和手画层同一规则：单层图不记楼层）。 */
  const levelKey = (scene: SceneData, level: string | null): string | null => (levelsOf(scene).length > 1 ? level : null)
  /** 目标楼层里能放这种几何的现有图层（手画 / 旧导入、像素坐标、有名称列）。 */
  function targetLayers(sceneId: string, level: string | null, g: CopyGeom): Array<{ id: string; name: string }> {
    const sc = d.scenes.value.find((s) => s._id === sceneId)
    if (!sc) return []
    return layersOn(d.allLayers.value, sceneId, levelKey(sc, level))
      .filter((l) => !parseSourceLayerId(l.id) && l.space === 'px' && !!l.fields.name && [g, 'any'].includes(classOfKind(l.kind)))
      .map((l) => ({ id: l.id, name: l.name }))
  }
  const dstFrame = (sceneId: string, level: string | null): Frame | null => { const sc = d.scenes.value.find((s) => s._id === sceneId); return sc ? frameOf(sc, level) : null }

  /** 复制到其他地图的这一次会话（右栏专项单页 + 画布引导条共用；界面态，不存）。 */
  interface CopyFlow {
    items: MultiItem[]; snap: CopyItem[]; excluded: Array<{ name: string; why: string }>; src: Frame
    /** 从哪来（取消 / 回原图回到这里）。 */
    origin: { scene: string; level: string | null }
    stage: 'choose' | 'place'
    target: { scene: string; level: string } | null
    size: 'grid' | 'px'
    /** 每种几何放进哪个图层（图层编号，或 'new'）。 */
    layers: Partial<Record<CopyGeom, string>>
    /** 对不上时点下的落点。 */
    at: Pt | null
    /** 鼠标现在在哪（预览跟着走；只在 place 阶段）。 */
    hover: Pt | null
    busy: boolean
    error: string
  }
  const copyFlow = ref<CopyFlow | null>(null)
  /** 打开复制页：现在选中的这一个 / 这一批。 */
  function openCopy(items: readonly MultiItem[]): void {
    const src = sourceFrame.value
    if (!src || !items.length) return
    if (d.readOnly.value) throw new WriteError('readOnly', '这个窗口只能查看，不能复制')
    const { snap, excluded } = snapshotOf(items)
    copyFlow.value = { items: [...items], snap, excluded, src, origin: { scene: src.scene, level: src.level }, stage: 'choose', target: null, size: 'px', layers: {}, at: null, hover: null, busy: false, error: '' }
  }
  const copyGeoms = computed<CopyGeom[]>(() => (['point', 'line', 'area'] as const).filter((g) => copyFlow.value?.snap.some((x) => x.geom === g)))
  const copyRelation = computed<Relation | null>(() => { const f = copyFlow.value; const t = f?.target ? dstFrame(f.target.scene, f.target.level) : null; return f && t ? relationOf(f.src, t) : null })
  /** 现在的计划（预览用：对不上时没点落点就跟着鼠标走）。 */
  const copyPreview = computed<CopyPlan | null>(() => {
    const f = copyFlow.value, t = f?.target ? dstFrame(f.target.scene, f.target.level) : null
    if (!f || !t) return null
    return planCopy(f.snap, f.src, t, { size: f.size, at: f.at ?? f.hover })
  })
  /** 能提交的计划（对不上时必须点过落点）。 */
  const copyPlanNow = computed<CopyPlan | null>(() => {
    const f = copyFlow.value, t = f?.target ? dstFrame(f.target.scene, f.target.level) : null
    return f && t ? planCopy(f.snap, f.src, t, { size: f.size, at: f.at }) : null
  })
  function chooseCopyTarget(scene: string, level: string): void {
    const f = copyFlow.value
    if (!f) return
    const t = dstFrame(scene, level)
    const rel = t ? relationOf(f.src, t) : null
    f.target = { scene, level }; f.at = null; f.hover = null; f.error = ''
    if (rel && !rel.sizes.includes(f.size)) f.size = rel.sizes[0]!
    f.layers = Object.fromEntries(copyGeoms.value.map((g) => { const have = targetLayers(scene, level, g); return [g, have[0]?.id ?? 'new'] }))
  }
  const whereLabel = (): string => {
    const f = copyFlow.value
    const sc = d.scenes.value.find((s) => s._id === f?.target?.scene)
    const lv = sc ? levelsOf(sc).find((l) => l._id === f?.target?.level) : null
    return `「${sc?.name ?? ''}${sc && lv && levelsOf(sc).length > 1 ? ` · ${lv.name ?? ''}` : ''}」`
  }
  const placeText = (): string => {
    const f = copyFlow.value
    const n = f?.snap.filter((x) => x.px).length ?? 0
    return copyRelation.value?.same ? `复制 ${n} 个到${whereLabel()} · 按原坐标放好了` : `复制 ${n} 个到${whereLabel()} · ${f?.at ? '已放下，可再点别处改位置' : '点图放下'}`
  }
  const makeGuide = (text?: string): Guide => ({
    kind: 'pick', text: text ?? placeText(),
    pick: (p) => { if (copyFlow.value && !copyRelation.value?.same) { copyFlow.value.at = p; d.setGuide(makeGuide()) } },
    done: { label: '复制', disabled: () => !!copyFlow.value?.busy || !copyPlanNow.value || copyPlanNow.value.needsPoint || !!copyPlanNow.value.blocked || !copyPlanNow.value.planned.length, run: () => { void commitCopy() } },
    cancel: { label: '取消', run: () => backToChoose() },
  })
  /** 第二步：画布切到目标图，预览出现；同一个场景的另一楼层按原坐标，不同的图要点一下落点。 */
  function startCopyPlace(): void {
    const f = copyFlow.value
    if (!f?.target) return
    if (!d.scenes.value.some((s) => s._id === f.target!.scene)) { f.error = '目标地图已经不在了'; f.target = null; return }
    f.stage = 'place'; f.error = ''
    d.open(f.target.scene); d.openLevel(f.target.level)
    d.setGuide(makeGuide())
  }
  /** 取消预览：回原图、原楼层、原选择，复制页留在第一步（选项保留）。 */
  function backToChoose(): void {
    const f = copyFlow.value
    if (!f) return
    d.setGuide(null)
    f.stage = 'choose'; f.at = null; f.hover = null
    d.open(f.origin.scene); if (f.origin.level) d.openLevel(f.origin.level)
    // 回到原来选的那一批（换图会清掉选择，等清完再放回去）
    const items = f.items
    void nextTick(() => { if (copyFlow.value && d.current.value?._id === f.origin.scene && items.length >= 2) multi.value = [...items] })
  }
  /** 关掉复制页（什么都不写）：在预览中就先回原图。 */
  function closeCopy(): void {
    if (copyFlow.value?.stage === 'place') backToChoose()
    d.setGuide(null)
    copyFlow.value = null
  }
  const copiedKeys = shallowRef<string[]>([])
  async function commitCopy(): Promise<void> {
    const f = copyFlow.value, plan = copyPlanNow.value
    if (!f?.target || !plan || f.busy) return
    f.busy = true; f.error = ''
    try {
      const target = f.target
      if (!d.scenes.value.some((s) => s._id === target.scene)) throw new WriteError('notFound', '目标地图已经不在了，这次没有复制')
      const mark = d.undoMark()
      const r = copyTo(target.scene, target.level, plan, f.layers)
      d.setGuide(null)
      const origin = f.origin, label = whereLabel()
      copyFlow.value = null
      copiedKeys.value = r.keys
      d.afterCopy({ keys: r.keys, label, origin, count: r.keys.length, mark })
    } catch (e) {
      f.busy = false
      f.error = e instanceof Error ? e.message : String(e)
      // 目标已失效（被删 / 变只读）：回第一步，目标清空
      if (e instanceof WriteError && (e.status === 'notFound' || e.status === 'readOnly')) { d.setGuide(null); f.stage = 'choose'; f.target = null; f.at = null }
      else if (f.stage === 'place') d.setGuide(makeGuide(`没复制成：${f.error}`))
    }
  }
  /** 跟着画布走：预览中换了图 / 层 = 取消预览，回第一步。 */
  watch(() => `${d.current.value?._id ?? ''}|${d.level.value?._id ?? ''}`, () => {
    const f = copyFlow.value
    if (!f || f.stage !== 'place' || !f.target) return
    const here = d.current.value?._id === f.target.scene && (levelsOf(d.current.value!).length < 2 || d.level.value?._id === f.target.level)
    if (!here) { d.setGuide(null); f.stage = 'choose'; f.at = null; f.hover = null }
  })
  /**
   * 提交复制：layers = 每种几何放进哪个图层（图层编号，或 'new' = 新建「复制 · 来源图层名」）。
   * 一次写入、一步撤销（撤销连同为此新建的图层一起去掉）；任何一步算不出 = 一个都不写。交回新对象的键。
   */
  function copyTo(sceneId: string, level: string | null, plan: CopyPlan, layers: Partial<Record<CopyGeom, string>>): WriteResult & { keys: string[] } {
    gate()
    const sc = d.scenes.value.find((s) => s._id === sceneId)
    if (!sc) throw new WriteError('notFound', '目标地图已经不在了，这次没有复制')
    if (plan.blocked || plan.needsPoint || !plan.planned.length) throw new WriteError('invalid', plan.blocked ?? '还没有定好落点')
    const parts: DrawStep[] = []
    const keys: string[] = []
    let map: unknown = d.raw.value ?? {}
    try {
      // 先给每一件定好新身份（图层 + 新编号），建旧键 → 新键的对应：这次一起复制的对象之间的关联，指向各自的副本
      const where = new Map<string, { layer: string; fid: string }>()
      const newIds = new Map<CopyGeom, string>()
      const targetOf = (g: CopyGeom): string => { const pick = layers[g] ?? 'new'; if (pick !== 'new') return pick; if (!newIds.has(g)) newIds.set(g, docId()); return newIds.get(g)! }
      for (const g of ['point', 'line', 'area'] as const) {
        const list = plan.planned.filter((p) => p.item.geom === g)
        if (!list.length) continue
        const layer = targetOf(g)
        const taken = new Set((d.allLayers.value.find((l) => l.id === layer)?.features ?? []).map((f) => String(f.id)))
        const ids = uniqueIds(list.map(() => docId()), taken, docId)
        list.forEach((p, i) => where.set(p.item.key, { layer, fid: ids[i]! }))
      }
      const rel = new Map([...where].map(([old, w]) => [old, `${w.layer}/${w.fid}`] as const))
      for (const g of ['point', 'line', 'area'] as const) {
        const list = plan.planned.filter((p) => p.item.geom === g)
        if (!list.length) continue
        const pick = layers[g] ?? 'new'
        const build = (into: { name: string; category?: string }): Feature[] => list.map((p) => {
          const w = where.get(p.item.key)!
          keys.push(`${w.layer}/${w.fid}`)
          return copiedFeature(p.item, p.geometry, w.fid, into, dropFields(p.item.srcLayerId), { rel, bake: p.item.srcLayerId !== w.layer })
        })
        if (pick === 'new') {
          const id = targetOf(g)
          const kind = newLayerKind(g)
          const features = build({ name: 'name', category: catField(kind) })
          const lv = levelKey(sc, level)
          map = putLayers(map, [{ id, scene: sceneId, ...(lv ? { level: lv } : {}), name: `复制 · ${list[0]!.item.srcLayerName}`, kind, space: 'px', fields: { name: 'name', category: catField(kind) }, data: { type: 'FeatureCollection', features }, source: { kind: 'drawn', key: `copy:${id}`, label: '复制' } }])
          const doc = ((map as { layers: Array<Record<string, unknown>> }).layers).find((l) => l.id === id)!
          parts.push({ target: { type: 'layer-doc', id }, before: null, after: plain(doc) })
        } else {
          const layer = d.allLayers.value.find((l) => l.id === pick)
          if (!layer || layer.scene !== sceneId) throw new WriteError('notFound', '选的图层已经不在目标地图里了，这次没有复制')
          const features = build({ name: layer.fields.name ?? 'name', ...(layer.fields.category ? { category: layer.fields.category } : {}) })
          map = addFeatures(map, pick, features)
          for (const f of features) parts.push({ target: { type: 'feature', layer: pick, id: String(f.id) }, before: null, after: rawFeature(map, pick, String(f.id)) })
        }
      }
      // 手动关联里两头任一头是它们的，副本也各有一行（说明、秘密一起）
      const copies = rowsForCopies((d.raw.value ?? {}) as Record<string, unknown>, d.relEnv, rel)
      if (copies.length) { const was = (map as Record<string, unknown>).relLinks, rows = [...(Array.isArray(was) ? was : []), ...copies]; map = { ...(map as Record<string, unknown>), relLinks: rows }; parts.push({ target: { type: 'rels' }, before: { relLinks: was }, after: { relLinks: rows } }) }
      const next = map as Record<string, unknown>
      try { d.write(() => next) } catch (e) { throw new WriteError('failed', `没写进去，什么都没有复制：${failText(e)}`) }
      d.rememberStep(groupOf(parts))
      return { ...written(keys[0]), keys }
    } catch (e) {
      if (e instanceof WriteError) throw e
      throw new WriteError('invalid', failText(e))
    }
  }
  /**
   * 同一张图里复制（[⋯] 复制、Ctrl/⌘+D）：原地偏移一格（没校准 = 20 像素）；放进来源图层本身（手画 / 旧导入、像素坐标才行），
   * 否则放进这一层里同几何的第一个手画层，再没有就新建「复制 · 来源图层名」。一次写入、一步撤销，交回新对象的键。图块不在这里（图块有自己的复制）。
   */
  function duplicate(items: readonly MultiItem[]): WriteResult & { keys: string[] } {
    gate()
    const src = sourceFrame.value, sc = d.current.value
    if (!src || !sc) throw new WriteError('notFound', '先打开一张地图')
    const { snap } = snapshotOf(items.filter((i) => i.kind === 'feature'))
    if (!snap.length) throw new WriteError('invalid', '没有可以复制的对象')
    const base = planCopy(snap, src, src, { size: 'px', at: null })
    const off = src.grid ?? 20
    const shifted = (k: number): CopyPlan => ({ ...base, planned: base.planned.map((p) => ({ item: p.item, geometry: mapPx(p.geometry, (x, y) => [x + k * off, y + k * off]) })) })
    const fits = (pl: CopyPlan): boolean => { const b = boundsOf(pl.planned.map((p) => p.geometry)); return !!b && b.x0 >= 0 && b.y0 >= 0 && b.x1 <= src.w && b.y1 <= src.h }
    const plan = [shifted(1), shifted(-1)].find(fits)
    if (!plan) throw new WriteError('invalid', '偏移后会超出地图边界，这次没有复制')
    const layers: Partial<Record<CopyGeom, string>> = {}
    for (const g of copyGeomsOf(plan)) {
      const from = new Set(plan.planned.filter((p) => p.item.geom === g).map((p) => p.item.srcLayerId))
      const own = from.size === 1 ? [...from][0]! : null
      const writable = (id: string): boolean => targetLayers(src.scene, src.level, g).some((l) => l.id === id)
      layers[g] = own && writable(own) ? own : targetLayers(src.scene, src.level, g)[0]?.id ?? 'new'
    }
    return copyTo(src.scene, src.level, plan, layers)
  }
  const copyGeomsOf = (plan: CopyPlan): CopyGeom[] => (['point', 'line', 'area'] as const).filter((g) => plan.planned.some((p) => p.item.geom === g))

  /** 来源图层里的名称列 / 分类列（复制到目标层的名称 / 类型列时，来源原来的这两列不再带）。 */
  function dropFields(layerId: string): string[] {
    const l = d.allLayers.value.find((x) => x.id === layerId)
    return [l?.fields.name, l?.fields.category].filter((x): x is string => !!x)
  }
  return { multi, clearMulti, toggleMulti, addMulti, setMulti, inMulti, facts, plan, moveTargets, batchCategory, batchStyle, batchMoveToLayer, batchDelete, sourceFrame, targetLayers, copyFlow, copyGeoms, copyRelation, copyPreview, copyPlanNow, openCopy, closeCopy, chooseCopyTarget, startCopyPlace, backToChoose, commitCopy, copiedKeys, duplicate }
}

function mapGeom(g: Geometry, to: (x: number, y: number) => [number, number]): Geometry | null {
  try {
    const rec = (n: unknown): unknown => (Array.isArray(n) && typeof n[0] === 'number' ? (() => { const [x, y] = to(n[0] as number, n[1] as number); if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('bad'); return [x, y, ...(n as number[]).slice(2)] })() : Array.isArray(n) ? n.map(rec) : n)
    if (g.type === 'GeometryCollection') return { ...g, geometries: g.geometries.map((m) => mapGeom(m, to)).filter((m): m is Geometry => !!m) }
    return { ...g, coordinates: rec(g.coordinates) } as Geometry
  } catch { return null }
}
