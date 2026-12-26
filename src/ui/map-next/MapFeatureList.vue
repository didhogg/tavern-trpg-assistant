<script setup lang="ts">
// 左栏【要素】（设计 D17 + M4 + P8-5A §4 / §12，稿 §5.8）：图层 → 文件夹（作者的分类，几层都行）→ 要素。画、点、键盘、右键在 kit/tree/TreeView.vue，行在 feature-model.ts；这里管勾选、菜单、点了去哪。
//   勾和「只看」都只记在本机（按图），不写存档，只读窗口也能改。先后和分类是地图文件写的，所以不能拖。
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { featuresIn, folderOf, folderPath, foldersOf, type Folder } from '../../core/map/folders'
import { featureKey } from '../../core/map/layer-draw'
import { selectKindOf, type MapLayer, hasFaces } from '../../core/map/layers'
import { missingIcons } from '../../core/map/icon-resolve'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import { hitRanges } from '../../core/map/journal'
import type { MenuItem } from '../kit/MoreMenu.vue'
import TreeTop from '../kit/tree/TreeTop.vue'
import TreeView from '../kit/tree/TreeView.vue'
import type { TreeApi, TreeRow } from '../kit/tree/types'
import { openAddMap } from './add-map'
import { useIconActions } from './icon-actions'
import { useMapTools } from './tools'
import { useRebuild } from './rebuild'
import { useTileTools } from './tile-tools'
import { READ_ONLY_TIP, RO_EDIT } from './texts'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import PointIconImg from '../assets/PointIconImg.vue'
import IssuePopover from '../kit/IssuePopover.vue'
import { hideNode, onlyNode, showNode, withShown } from '../../core/map/visibility'
import { exclusiveSiblings } from '../../core/map/layer-groups'
import { featureHolder } from '../../core/map/note-places'
import { usePickOnMap } from './map-pick'
import { GEOM_ICON, behindOf, catHiddenKey, flatRows, tileRows, type FeatureRow, type FlatRow, type Tri } from './feature-model'
import { tileCorners } from '../../core/map/scene-frame'
import LayerSettingsPage from './LayerSettingsPage.vue'
import { parseSourceLayerId } from '../../core/map/content/views'
import { useSceneRows, type ObjRow } from './scene-rows'
import { VIEW_CATEGORIES, withAll } from '../../core/map/scene-view'
import { wantLayer } from './want-layer'
import FeatureDisplayPage from './FeatureDisplayPage.vue'
import { hoverRow } from './party-hover'
import { openDataTable } from './open-b2'
import { NO_FEATURE_LAYERS } from './texts'
import { useTreeIssues } from './tree-issues'
import { colorMap } from './vector'

const map = useMapStore()
const picks = usePickOnMap()
const tools = useMapTools()
const tt = useTileTools()
const toast = useToastStore()
const iconActs = useIconActions()
const rb = useRebuild()
/** 这一层所属的来源还没读取（缓存不在）：计数位写「待读取」，行前 [!] 小窗说明并给 [重新读取数据]（设计 §13B.1）。 */
const sourceOf = (layerId: string): string | null => { const l = map.allLayers.find((x) => x.id === layerId); return l?.origin?.type === 'source' ? l.origin.source ?? null : null }
const isPending = (layerId: string): boolean => { const s = sourceOf(layerId); return !!s && rb.pending.value.some((e) => e.id === s) }
const issues = useTreeIssues()
const query = ref('')
const folded = ref(false)
const tree = ref<TreeApi | null>(null)
/** 搜索时开过、收过的；换了搜索字就不算了。 */
const found = ref(new Map<string, boolean>())
/** 展开着的图层和文件夹（图层编号 / 「图层编号|文件夹编号」；默认全收起；本机界面态，不记）。 */
const open = reactive(new Set<string>())
/** 正在看哪一层的图层设置页（原位换页；null = 要素列表）。 */
const settingsId = ref<string | null>(null)
const settingsFocus = ref<'name' | 'category' | 'icon' | null>(null)
/** 正在看「要素显示设置」页（D24，本机观看偏好）。 */
const displayOpen = ref(false)

const hidden = computed(() => map.hiddenKeys)
/** 收起着的作者分组（分组默认展开）。 */
const closedGroups = reactive(new Set<string>())
/** 场景物件里的图块（官方 Tile）：写了名字用名字，没写用贴图文件名，同名加「#2」；整类显隐记在本机勾选里。 */
const tilesKey = computed(() => `tiles:${map.current?._id ?? ''}`)
const tilesCtx = computed(() => {
  const list = map.sceneTiles
  if (!list.length) return undefined
  const rows = tileRows(list, map.assetNameOf)
  return { hiddenKey: tilesKey.value, rows, missing: map.sceneMissing.srcs.length }
})
/** 场景物件里的笔记图钉：整类展开 / 收起记在本机；点一行 = 选中并居中。 */
const pinsKey = computed(() => `pins:${map.current?._id ?? ''}`)
const pinsCtx = computed(() => {
  const sc = map.current
  const rows = sc ? map.pinsOf(sc._id).map((p) => ({ id: p.id, name: p.name, gone: p.gone })) : []
  return rows.length ? { hiddenKey: pinsKey.value, rows } : undefined
})
function pickPin(id: string): void {
  if (picks.on.value) picks.pin(id); else map.select('pin', id)
  const p = map.current ? map.pinsOf(map.current._id).find((x) => x.id === id) : null
  if (p) map.focusOn({ x: p.x, y: p.y })
}
const colors = computed(() => colorMap(map.sceneLayers))
const searching = computed(() => !!query.value.trim())
watch(query, () => { found.value = new Map() })
/** 早先导入的场景还带着墙、灯、棋子这几层数据：它们就是上面的场景物件，左栏不再列一遍（只改显示）。 */
const listed = computed(() => map.sceneLayers.filter((l) => !/\/(walls|lights|sounds|tokens|regions|tiles)$/.test(parseSourceLayerId(l.id)?.item ?? '')))
const flat = computed<FlatRow[]>(() => (map.base ? flatRows(listed.value, { q: query.value, open, hidden: hidden.value, colors: colors.value, base: map.base, closedGroups, ...(searching.value ? { found: found.value } : {}), ...(tilesCtx.value ? { tiles: tilesCtx.value } : {}), ...(pinsCtx.value ? { pins: pinsCtx.value } : {}) }) : []))
const layerRows = computed(() => flat.value.filter((r): r is Extract<FlatRow, { kind: 'layer' }> => r.kind === 'layer'))
const levelTitle = computed(() => {
  const lv = map.level
  if (!lv) return '数据图层'
  const i = map.levels.findIndex((l) => l._id === lv._id)
  return map.levels.length > 1 ? `第 ${i + 1} 层 · ${lv.name}` : lv.name
})
const layerOf = (id: string): MapLayer | undefined => map.sceneLayers.find((l) => l.id === id)
/** 搜索时 [全显][全隐][组头框] 只作用于筛出来的图层。 */
const shownLayers = layerRows
const layerKeys = computed(() => shownLayers.value.map((v) => v.row.id))
const groupState = computed<Tri>(() => {
  const t = shownLayers.value.map((v) => v.tri)
  return !t.length || t.every((x) => x === 'on') ? 'on' : t.every((x) => x === 'off') ? 'off' : 'mixed'
})
const allOpenKeys = computed(() => { const k: string[] = []; for (const v of layerRows.value) { k.push(v.row.id); const l = layerOf(v.row.id); if (l) for (const f of foldersOf(l).all) k.push(catHiddenKey(l.id, f.id)) } return k })
const everyOpen = computed(() => allOpenKeys.value.length > 0 && allOpenKeys.value.every((k) => open.has(k)))
const changed = computed(() => { const id = map.current?._id; return !!id && !!map.ui && (map.ui.hidden[id] !== undefined || map.ui.behind[id] !== undefined) })

/** 打开一批图层：层里的文件夹、单个对象跟着全打开；关 = 只记整层。 */
function showLayers(ids: readonly string[]): void { map.setHidden(ids.reduce<string[]>((h, id) => { const l = layerOf(id); return l ? showNode(l, null, h) : withShown(h, [id], true) }, [...hidden.value])) }
function hideLayers(ids: readonly string[]): void { map.setHidden(withShown(hidden.value, ids, false)) }
const toggleGroup = (): void => (groupState.value === 'on' ? hideLayers(layerKeys.value) : showLayers(layerKeys.value))
/** 开一个图层：作者设了互斥组的（QGIS 图层树「同组只开一个」），同组同名的别的图层一起关掉；关一个不影响别的。 */
const onLayerCheck = (v: Extract<FlatRow, { kind: 'layer' }>): void => {
  if (v.tri === 'on') { hideLayers([v.row.id]); return }
  showLayers([v.row.id])
  const others = exclusiveSiblings(map.sceneLayers, v.row.id)
  if (others.length) hideLayers(others)
}
/** 分组框：整组开关。显示时互斥组里每个互斥名只开第一个（同组同名一次只显示一个）；隐藏 = 整组关。 */
function onGroupCheck(g: Extract<FlatRow, { kind: 'group' }>): void {
  if (g.scene) { const ids = g.layerIds; const on = g.tri === 'on'; map.setHidden(withShown(withShown(hidden.value, ids, !on), [tilesKey.value], !on && !!tilesCtx.value)); if (!on) showLayers(ids); return }
  if (g.tri === 'on') { hideLayers(g.layerIds); return }
  const firstOf = new Set<string>(), keep: string[] = [], off: string[] = []
  for (const id of g.layerIds) { const ex = layerOf(id)?.meta?.exclusive; if (ex && firstOf.has(ex)) off.push(id); else { if (ex) firstOf.add(ex); keep.push(id) } }
  showLayers(keep); if (off.length) hideLayers(off)
}
/** 全显 / 全隐连场景物件一起；全显不带头顶。 */
function showAll(on: boolean): void { if (on) showLayers(layerKeys.value); else hideLayers(layerKeys.value); map.setHidden(withAll(map.hiddenKeys, map.sceneObjects.items, on)) }
const onTilesCheck = (on: boolean): void => map.setHidden(withShown(hidden.value, [tilesKey.value], on))
function pickTile(id: string, e?: MouseEvent): void {
  if (!picks.on.value && e && (e.ctrlKey || e.metaKey)) { map.toggleMulti({ kind: 'tile', id }); return }
  const t = map.sceneTiles.find((x) => x.id === id)
  if (picks.on.value) picks.tile(id); else map.select('tile', id)
  if (t) { const c = tileCorners(t); map.focusOn({ x: (c[0]![0] + c[2]![0]) / 2, y: (c[0]![1] + c[2]![1]) / 2 }) }
}
/** 文件夹勾选：它下面的全跟着变；上级是整个关着的，勾一个 = 打开上级、只显示这一个。 */
function onCatCheck(r: Extract<FlatRow, { kind: 'cat' }>): void {
  const l = layerOf(r.layerId), f = folderAt(r)
  if (l && f) map.setHidden(r.tri === 'on' ? hideNode(l, f, hidden.value) : showNode(l, f, hidden.value))
}
const folderAt = (r: Extract<FlatRow, { kind: 'cat' }>): Folder | undefined => { const l = layerOf(r.layerId); return l ? foldersOf(l).all.find((f) => `cat:${catHiddenKey(l.id, f.id)}` === r.key) : undefined }
/** 单个对象开关：只管它自己，不影响同类别的。 */
const onItemCheck = (key: string, on: boolean): void => map.setHidden(withShown(hidden.value, [key], on))
function toggleAll(): void {
  if (!everyOpen.value) { for (const k of allOpenKeys.value) open.add(k); return }
  // 收起时，选中那一行的各级上级留着
  open.clear(); const h = selKey.value ? map.featureAt(selKey.value) : null
  if (h) for (const k of upKeys(h)) open.add(k)
}
const upKeys = (h: { layer: MapLayer; feature: Parameters<typeof folderOf>[1] }): string[] => [h.layer.id, ...folderPath(folderOf(h.layer, h.feature)).map((f) => catHiddenKey(h.layer.id, f.id))]
const layerIssues = (r: FeatureRow) => {
  const out = rowIssues(r)
  const l = layerOf(r.id)
  const src = sourceOf(r.id)
  if (src && rb.pending.value.some((e) => e.id === src)) out.push({ text: map.readOnly ? `这份数据还没读取，内容都在，不用重新导入。${rb.readOnlyWhy}。` : '这份数据还没读取，内容都在，不用重新导入。', actions: map.readOnly ? [] : [{ label: '重新读取数据', run: () => { void rb.go([src]) } }] })
  const miss = l?.meta?.icons ? missingFor(l) : 0
  if (l && miss) out.push({ text: `有 ${miss} 个点的图标文件找不到，这些点改画圆点`, actions: [{ label: '去图层设置', run: () => openSettings(l.id, 'icon') }] })
  return out
}
const missCache = new WeakMap<MapLayer, number>()
const missingFor = (l: MapLayer): number => { let n = missCache.get(l); if (n === undefined) { n = missingIcons(l).length; missCache.set(l, n) } return n }
function rowIssues(r: FeatureRow) {
  const s = map.current, lv = map.level
  if (!s || !lv) return []
  const bad = map.mismatchLevels.get(s._id)?.get(lv._id) ?? []
  return bad.some((b) => b.layer === r.id) ? [...issues.levelIssues(s._id, lv._id, lv.name)] : []
}
function openSettings(id: string, focus: 'name' | 'category' | 'icon' | null = null): void { settingsId.value = id; settingsFocus.value = focus }
watch(wantLayer, (w) => { if (!w) return; wantLayer.value = null; openSettings(w.id, w.focus) }, { immediate: true })
function openTable(l: MapLayer): void { openDataTable(l.id, l.name, !!l.pending, l.origin?.type === 'source' ? l.origin.source ?? null : null) }
/** 点要素行：画布选中 + 平滑居中 + 右栏切详情（和右栏「附近」同一条路）。 */
function pick(key: string, layerId: string, e?: MouseEvent): void {
  if (!picks.on.value && e && (e.ctrlKey || e.metaKey)) { map.toggleMulti({ kind: 'feature', id: key }); return } // Ctrl / ⌘ + 单击 = 加选 / 减选（设计 §4.2）
  const h = map.featureAt(key)
  const p = map.featurePoint(key)
  if (picks.on.value) picks.feature(key); else map.select(h ? selectKindOf(h.layer) : layerId, key)
  if (p) map.focusOn(p)
}
/** 行是不是在「已选一批」里（和单选的高亮同一个样子）。 */
const inMulti = (kind: 'feature' | 'tile', id: string): boolean => map.multi.some((x) => x.kind === kind && x.id === id)
const geomOfKey = (key: string): 'point' | 'line' | 'area' | null => { const g = map.featureAt(key)?.feature.geometry?.type; return g === 'Point' || g === 'MultiPoint' ? 'point' : g === 'LineString' || g === 'MultiLineString' ? 'line' : g === 'Polygon' || g === 'MultiPolygon' ? 'area' : null }
/** 要素行 [⋯]（设计 §12）：编辑 → 图标 → 复制到其他地图 → 加入选择 → 删除；只读窗口只留 [加入选择]。 */
function itemMenu(key: string): MenuItem[] {
  const ro = map.readOnly, why = ro ? RO_EDIT : undefined
  const g = geomOfKey(key)
  const sel = inMulti('feature', key)
  return [
    { key: 'rename', label: '改名', keys: 'F2', disabled: ro, reason: why },
    { key: 'edit', label: '在图上编辑', disabled: ro, reason: why },
    ...(g === 'point' ? [{ key: 'icon', label: '调整图标…', disabled: ro, reason: why }, { key: 'clear-icon', label: '清除图标', disabled: ro, reason: why }] : []),
    { key: 'copy-to', label: '复制到其他地图…', disabled: ro, reason: why },
    { key: 'multi', label: sel ? '取消选择' : '加入选择' },
    { key: 'delete', label: '删除', keys: 'Delete', danger: true, sep: true, disabled: ro, reason: why },
  ]
}
function onItemMenu(key: string, layerId: string, k: string): void {
  try {
    if (k === 'edit') tools.editObject(key)
    else if (k === 'icon') { pick(key, layerId); iconActs.adjust(key) }
    else if (k === 'clear-icon') iconActs.clear(key)
    else if (k === 'copy-to') map.openCopy([{ kind: 'feature', id: key }])
    else if (k === 'multi') map.toggleMulti({ kind: 'feature', id: key })
    else if (k === 'delete') tools.deleteFeature(key)
  } catch (e) { toast.push('error', e instanceof Error ? e.message : String(e)) }
}
function tileMenu(id: string): MenuItem[] {
  const ro = map.readOnly, why = ro ? RO_EDIT : undefined
  return [
    { key: 'edit', label: '在图上编辑', disabled: ro, reason: why },
    { key: 'reuse', label: '再用这张贴图', disabled: ro, reason: why },
    { key: 'multi', label: inMulti('tile', id) ? '取消选择' : '加入选择' },
    { key: 'delete', label: '删除', keys: 'Delete', danger: true, sep: true, disabled: ro, reason: why },
  ]
}
function onTileMenu(id: string, k: string): void {
  try {
    if (k === 'multi') { map.toggleMulti({ kind: 'tile', id }); return }
    pickTile(id)
    if (k === 'edit') tools.editTile(id)
    else if (k === 'reuse') { tools.editTile(id); tt.reuse(id) }
    else if (k === 'delete') { tools.editTile(id); void tt.remove(id) }
  } catch (e) { toast.push('error', e instanceof Error ? e.message : String(e)) }
}
/** 文件夹行 [⋯]（设计 §12）：这一类用图标… / 清除这一类的图标 / 选中这一类 / 只显示这一类（5A §8：一条规则管一类，不逐点摊写）。 */
type CatRow = Extract<FlatRow, { kind: 'cat' }>
/** 只看：画出来当背景。上一层勾了，下面的不用再勾。 */
const behindItem = (at: 'own' | 'above' | null): MenuItem => ({ key: 'behind', label: '只看', ...(at === 'above' ? { disabled: true, reason: '上一层已经是只看' } : { checked: at === 'own', hint: '画出来当背景，在地图上点不中，也不进附近' }) })
const flipBehind = (key: string): void => map.setBehind(key, !map.behindKeys.has(key))
const catHasIcon = (r: CatRow): boolean => !!r.cat.icon
function catMenu(r: CatRow): MenuItem[] {
  const ro = map.readOnly, why = ro ? RO_EDIT : undefined
  const l = layerOf(r.layerId), folder = folderAt(r), point = !!folder && featuresIn(folder).some((f) => f.geometry?.type === 'Point' || f.geometry?.type === 'MultiPoint')
  return [
    ...(point ? [{ key: 'icon', label: '这一类用图标…', disabled: ro, reason: why }, { key: 'clear-icon', label: '清除这一类的图标', disabled: ro || !catHasIcon(r), reason: why }] : []),
    { key: 'select', label: '选中这一类' },
    { key: 'only', label: '只显示这一类' },
    ...(l && folder ? [behindItem(behindOf(l, folder, map.behindKeys))] : []),
  ]
}
function onCatMenu(r: CatRow, k: string): void {
  const l = layerOf(r.layerId), folder = folderAt(r)
  if (!l || !folder) return
  const ruleDone = (msg: string, mark: ReturnType<typeof map.undoMark>): void => { map.undoToast(msg, mark) }
  if (k === 'behind') { flipBehind(catHiddenKey(l.id, folder.id)); return }
  try {
    if (k === 'icon') iconActs.choosePen((ic) => { try { const mark = map.undoMark(); map.setIconRule(l.id, r.cat.id, ic); ruleDone(`「${r.cat.name}」整类已换图标`, mark) } catch (e) { toast.error(`没改成：${e instanceof Error ? e.message : String(e)}`) } })
    else if (k === 'clear-icon') { const mark = map.undoMark(); map.setIconRule(l.id, r.cat.id, null); ruleDone(`已清除「${r.cat.name}」的图标`, mark) }
    else if (k === 'select') { const items = featuresIn(folder).filter((f) => f.geometry).map((f) => ({ kind: 'feature' as const, id: featureKey(l.id, f.id) })); map.setMulti(items.length === 1 ? [] : items); if (items.length === 1) pick(items[0]!.id, l.id) }
    else if (k === 'only') map.setHidden(onlyNode(l, folder, hidden.value))
  } catch (e) { toast.push('error', e instanceof Error ? e.message : String(e)) }
}
function pickDefaultIcon(layerId: string): void {
  iconActs.choosePen((ic) => { try { const mark = map.undoMark(); map.setIconRule(layerId, null, ic); map.undoToast('图层默认图标已设置', mark) } catch (e) { toast.error(`没改成：${e instanceof Error ? e.message : String(e)}`) } })
}
function clearDefaultIcon(layerId: string): void { try { const mark = map.undoMark(); map.setIconRule(layerId, null, null); map.undoToast('已清除图层默认图标', mark) } catch (e) { toast.error(`没改成：${e instanceof Error ? e.message : String(e)}`) } }
function layerMenu(row: { id: string; geom: string | null }): MenuItem[] {
  const l = layerOf(row.id), ro = map.readOnly, why = ro ? RO_EDIT : undefined
  return [
    { key: 'settings', label: '图层设置…' },
    ...(l ? [{ key: 'table', label: '查看数据表…' }] : []),
    ...(row.geom === 'point' ? [{ key: 'icon', label: '默认图标…', disabled: ro, reason: why }] : []),
    ...(row.geom === 'point' && l?.style.defaultIcon ? [{ key: 'clear-icon', label: '清除默认图标', disabled: ro, reason: why }] : []),
    ...(l ? [behindItem(behindOf(l, null, map.behindKeys))] : []),
    // 有面的图层才有
    ...(l && hasFaces(l.features) ? [{ key: 'region', label: '当作区域', checked: !!l.spatial?.chain, hint: '笔记按它分组，右栏的所在也用它', disabled: ro, reason: why }] : []),
  ]
}
function onLayerMenu(id: string, k: string): void {
  if (k === 'settings') openSettings(id)
  else if (k === 'table') openTable(layerOf(id)!)
  else if (k === 'icon') pickDefaultIcon(id)
  else if (k === 'clear-icon') clearDefaultIcon(id)
  else if (k === 'region') flipRegions(id)
  else if (k === 'behind') flipBehind(id)
}
function flipRegions(layerId: string): void {
  const l = layerOf(layerId)
  if (!l) return
  const on = !l.spatial?.chain
  try { const mark = map.undoMark(); map.setAsRegions(layerId, on); map.undoToast(on ? `「${l.name}」当作区域了` : `「${l.name}」不当作区域了`, mark) } catch (e) { toast.error(`没改成：${e instanceof Error ? e.message : String(e)}`) }
}
onBeforeUnmount(() => { hoverRow.key = null })

// ───── 行交给 TreeView ─────
type Item = Extract<FlatRow, { kind: 'item' }>
type Row = TreeRow & { flat: FlatRow | null; tri?: Tri; obj?: ObjRow }
const HEAD = 'head', selKey = computed(() => { const s = map.selected; return s && s.kind !== 'party' ? s.id : null }), headOpen = computed(() => (searching.value ? found.value.get(HEAD) ?? true : !folded.value))
/** 展开没展开记在哪个键上。 */
const foldKey = (r: FlatRow): string => (r.kind === 'layer' ? r.row.id : r.kind === 'cat' ? catHiddenKey(r.layerId, r.cat.id) : r.kind === 'tiles' ? tilesKey.value : r.kind === 'pins' ? pinsKey.value : r.key)
function look(r: FlatRow): Omit<Row, 'key' | 'kind' | 'depth' | 'path' | 'flat'> {
  switch (r.kind) {
    case 'group': return { name: r.name, icon: r.scene ? 'cube' : 'folder-simple', open: r.open, tri: r.tri, ...(r.exclusive ? { hint: '一次只显示一个' } : {}) }
    case 'layer': { const l = layerOf(r.row.id), only = l ? behindOf(l, null, map.behindKeys) : null; return { name: r.row.name, open: r.open, tri: r.tri, ...(r.row.count !== null && !isPending(r.row.id) ? { count: r.row.count } : {}), ...(isPending(r.row.id) ? { hint: rb.run.busy ? '读取中…' : '待读取' } : {}), ...(only ? { state: '只看' } : {}), menu: () => layerMenu(r.row) } }
    case 'cat': return { name: r.cat.name, open: r.open, tri: r.tri, count: r.cat.count, ...(map.behindKeys.has(foldKey(r)) ? { state: '只看' } : {}), menu: () => catMenu(r) }
    case 'item': return { name: r.item.name, ...(r.item.text ? { text: r.item.text } : {}), leaf: true, ...(map.readOnly ? {} : { rename: true }), ...((selKey.value === r.item.key && map.multi.length < 2) || inMulti('feature', r.item.key) ? { current: true } : {}), menu: () => itemMenu(r.item.key) }
    case 'tiles': return { name: '图块', icon: 'image', open: r.open, tri: r.on ? 'on' : 'off', count: r.count, ...(map.behindKeys.has(tilesKey.value) ? { state: '只看' } : {}), ...(r.missing ? { hint: `${r.missing} 张贴图读不到` } : {}), menu: () => [behindItem(map.behindKeys.has(tilesKey.value) ? 'own' : null)] }
    case 'tile': return { name: r.name, icon: 'image', leaf: true, ...((map.selected?.kind === 'tile' && map.selected.id === r.id && map.multi.length < 2) || inMulti('tile', r.id) ? { current: true } : {}), menu: () => tileMenu(r.id) }
    case 'pins': return { name: '笔记图钉', icon: 'push-pin-fill', open: r.open, count: r.count }
    case 'pin': return { name: r.name, icon: 'push-pin-fill', leaf: true, ...(r.gone ? { hint: '笔记已删' } : {}), ...(map.selected?.kind === 'pin' && map.selected.id === r.id ? { current: true } : {}) }
    case 'empty': return { name: r.text }
  }
}
/** 正在挑：这一行选了没有。 */
const chosen = (r: FlatRow): boolean => (r.kind === 'item' ? picks.has(featureHolder(r.item.key)) : r.kind === 'tile' ? picks.has(picks.embedded('tiles', r.id)) : r.kind === 'pin' && picks.has(picks.embedded('notes', r.id)))
const objects = useSceneRows()
/** 原来树里「场景物件」组的那几行（图块、图钉、绘图层）挪进上面那一处；别的行原样。没分组的数据图层外面那层「数据图层」组头一起去掉。 */
const split = computed(() => {
  let rest = [...flat.value]
  const scene: FlatRow[] = []
  const at = rest.findIndex((r) => r.kind === 'group' && r.scene)
  if (at >= 0) {
    const group = rest[at] as Extract<FlatRow, { kind: 'group' }>
    let end = at + 1
    while (end < rest.length && (rest[end]!.kind === 'empty' || (rest[end] as { ind: number }).ind > group.ind)) end++
    scene.push(...rest.splice(at, end - at).slice(1).map((r) => (r.kind === 'empty' ? r : { ...r, ind: r.ind - group.ind - 1 })))
    const data = rest.findIndex((r) => r.kind === 'group' && r.name === '数据图层')
    if (data >= 0) rest = rest.flatMap((r, n) => (n === data ? [] : [n > data && r.kind !== 'empty' ? { ...r, ind: r.ind - 1 } : r]))
  }
  return { scene, rest }
})
const rows = computed((): Row[] => {
  const q = query.value.trim(), out: Row[] = []
  const unfolded = (key: string): boolean => open.has(key)
  const toRows = (list: readonly FlatRow[], base: number, above: string[]): void => {
    let last = base - 1
    for (const r of list) {
      const depth = r.kind === 'empty' ? last + 1 : r.ind + base, x = look(r), hits = q && r.kind !== 'empty' ? hitRanges(x.name, q) : []
      if (r.kind !== 'empty') last = depth
      above.length = depth; above[depth] = x.name
      out.push({ key: r.key, kind: r.kind, depth, path: above.join(' › '), flat: r, ...x, ...(picks.on.value ? { current: chosen(r) } : {}), ...(hits.length ? { hits } : q && x.open ? { dim: true } : {}) })
    }
  }
  // 场景物件：分类照设计的次序，原来的图块、图钉、绘图行插在图块那个位置；头顶单独一组
  const cats = (head: boolean): Row[] => VIEW_CATEGORIES.filter((c) => (c.id === 'head') === head).flatMap((c): Row[] => {
    if (c.id === 'tile' || c.id === 'pin' || (c.id === 'drawing' && map.drawingsHaveLayer)) return []
    return objects.block(c, q, unfolded).map((r) => ({ ...r, flat: null }))
  })
  const things = cats(false), overhead = cats(true)
  if (things.length || split.value.scene.length) {
    out.push({ key: 'objs', kind: 'title', depth: 0, name: '场景物件', path: '场景物件', flat: null })
    const at = things.findIndex((r) => !['door', 'window', 'secret', 'token'].includes(r.obj!.category))
    out.push(...things.slice(0, at < 0 ? things.length : at))
    toRows(split.value.scene, 1, ['场景物件'])
    if (at >= 0) out.push(...things.slice(at))
  }
  if (overhead.length) out.push({ key: 'objs-head', kind: 'title', depth: 0, name: '头顶', path: '头顶', flat: null }, ...overhead)
  if (split.value.rest.length || !out.length) {
    out.push({ key: HEAD, kind: 'head', depth: 0, name: levelTitle.value, path: levelTitle.value, open: headOpen.value, tri: groupState.value, flat: null })
    if (headOpen.value) toRows(split.value.rest, 1, [levelTitle.value])
  }
  return out
})
function fold(r: Row): void {
  const on = !r.open
  if (r.obj) { if (on) open.add(r.key); else open.delete(r.key); return }
  if (searching.value) { found.value = new Map(found.value).set(r.flat ? foldKey(r.flat) : HEAD, on); return }
  if (!r.flat) folded.value = !on
  else { const k = foldKey(r.flat), set = r.flat.kind === 'group' ? closedGroups : open; if (on === (r.flat.kind === 'group')) set.delete(k); else set.add(k) }
}
function openRow(r: Row, e?: MouseEvent): void {
  if (r.obj?.item) { objects.focus(r.obj.item); return }
  const f = r.flat
  if (f?.kind === 'item') pick(f.item.key, f.layerId, e); else if (f?.kind === 'tile') pickTile(f.id, e); else if (f?.kind === 'pin') pickPin(f.id); else if (r.open !== undefined) fold(r)
}
function check(r: Row, on: boolean): void {
  if (r.obj) { objects.check(r.obj, on); return }
  if (r.key !== HEAD && !r.flat) return
  const f = r.flat
  if (!f) toggleGroup(); else if (f.kind === 'group') onGroupCheck(f); else if (f.kind === 'layer') onLayerCheck(f); else if (f.kind === 'cat') onCatCheck(f); else if (f.kind === 'tiles') onTilesCheck(on); else if (f.kind === 'item') onItemCheck(f.item.key, on)
}
function onMenu(k: string, r: Row | null): void {
  const f = r?.flat
  if (!r) openAddMap({ atlas: map.atlasId }); else if (f?.kind === 'layer') onLayerMenu(f.row.id, k); else if (f?.kind === 'cat') onCatMenu(f, k); else if (f?.kind === 'item') onItemMenu(f.item.key, f.layerId, k); else if (f?.kind === 'tile') onTileMenu(f.id, k); else if (f?.kind === 'tiles') flipBehind(tilesKey.value)
}
function rename(r: Row, name: string): void { const f = r.flat; if (f?.kind !== 'item') return; try { const mark = map.undoMark(); map.renameFeature(f.item.key, name); map.undoToast('已改名', mark) } catch (e) { toast.error(`没改成：${e instanceof Error ? e.message : String(e)}`) } }
const blank = (x: number, y: number): void => tree.value?.openMenu(x, y, [{ key: 'add', label: '添加地图…', ...(map.readOnly ? { disabled: true, reason: READ_ONLY_TIP } : {}) }])
const hover = (r: Row | null): void => { hoverRow.key = r?.flat?.kind === 'item' ? r.flat.item.key : null }
const keep = { save: () => tree.value?.scroll.get() ?? 0, back: (v: unknown) => void nextTick(() => tree.value?.scroll.set(v as number)) }
const first = (): void => { const r = rows.value.find((x) => x.flat && x.hits); if (r) openRow(r) }
const item = (r: Row): Item | null => (r.flat?.kind === 'item' ? r.flat : null), layer = (r: Row): Extract<FlatRow, { kind: 'layer' }> | null => (r.flat?.kind === 'layer' ? r.flat : null), cat = (r: Row): CatRow | null => (r.flat?.kind === 'cat' ? r.flat : null)
// 画布上选了场景物件、图块、图钉：左栏展开到那一行
watch(() => (map.selected?.kind === 'object' || map.selected?.kind === 'tile' || map.selected?.kind === 'pin' ? `${map.selected.kind} ${map.selected.id}` : ''), (k) => {
  const [kind, ...rest] = k.split(' '), id = rest.join(' ')
  if (!k) return
  if (kind === 'object') { const i = map.sceneObjects.items.find((x) => x.key === id); if (!i) return; for (const key of objects.keysFor(i)) open.add(key); void nextTick(() => tree.value?.reveal(`obj:${id}`, false)); return }
  open.add(kind === 'tile' ? tilesKey.value : pinsKey.value)
  void nextTick(() => tree.value?.reveal(`${kind}:${id}`, false))
}, { immediate: true })
watch(selKey, (k) => { // 画布上选了要素，所在层展开着：各级文件夹打开，这一行滚进视野
  const h = k ? map.featureAt(k) : null
  if (!h || !open.has(h.layer.id)) return
  for (const x of upKeys(h)) open.add(x)
  tree.value?.reveal(k!, false)
})
</script>

<template>
  <LayerSettingsPage v-if="settingsId" :layer-id="settingsId" :focus="settingsFocus" @back="settingsId = null" />
  <FeatureDisplayPage v-else-if="displayOpen" @back="displayOpen = false" />
  <div v-show="!settingsId && !displayOpen" class="mn-feat" data-testid="map-feat">
    <TreeTop v-model:query="query" placeholder="搜图层、分类或要素…" :all-open="everyOpen" testid="map-feat" :keep="keep" @all="toggleAll" @down="tree?.focus(true)" @enter="first">
      <button class="mn-iconbtn" type="button" aria-label="要素显示设置" title="要素显示设置" data-testid="map-feat-display" @click="displayOpen = true"><Icon name="gear" :size="16" /></button>
    </TreeTop>
    <div class="mn-feat__bar">
      <button class="mn-ghost mn-small" type="button" data-testid="map-feat-all" @click="showAll(true)">全显</button>
      <button class="mn-ghost mn-small" type="button" data-testid="map-feat-none" @click="showAll(false)">全隐</button>
      <span class="mn-feat__sp" />
      <button class="mn-feat__reset" type="button" :disabled="!changed" title="回到数据原样的勾选" data-testid="map-feat-reset" @click="map.resetHidden()"><Icon name="arrow-counter-clockwise" :size="13" />恢复默认</button>
    </div>
    <div class="mn-left__scroll">
      <p v-if="!flat.length && !searching && !map.sceneObjects.items.length" class="mn-left__none" data-testid="map-feat-none-text">{{ NO_FEATURE_LAYERS }}</p>
      <div v-else-if="searching && !flat.length && !rows.some((r) => r.obj)" class="tv-none" data-testid="map-feat-nomatch"><p>没有找到「{{ query.trim() }}」</p><button class="trpg-btn trpg-btn--small" type="button" @click="query = ''">清空搜索</button></div>
      <TreeView v-else ref="tree" :rows="rows" label="要素" testid="map-feat-tree" @open="openRow" @toggle="fold" @menu="onMenu" @rename="rename" @blank="blank" @hover="hover">
        <template #before="{ row }">
          <IssuePopover v-if="layer(row) && layerIssues(layer(row)!.row).length" :title="row.name" :issues="layerIssues(layer(row)!.row)" :test-id="`map-feat-issue-${layer(row)!.row.id}`" :size="13" />
          <IssuePopover v-else-if="row.flat?.kind === 'tiles' && row.flat.missing" title="图块" :issues="[{ text: `有 ${map.sceneMissing.tiles} 个图块的 ${row.flat.missing} 张贴图读不到，画成虚线框，其余照常显示。读不到的贴图：${map.sceneMissing.srcs.join('、') || '（没有写路径）'}` }]" test-id="map-feat-tiles-issue" :size="13" />
          <input v-if="layer(row)?.exclusive" class="mn-feat__radio" type="radio" tabindex="-1" :checked="row.tri === 'on'" :aria-label="`只显示${row.name}`" :data-testid="`map-feat-check-${row.key}`" @click.prevent="check(row, true)" />
          <Checkbox v-else-if="row.obj" :model-value="row.obj.item ? row.obj.item.checked : row.tri === 'on'" :indeterminate="row.tri === 'mixed'" :label="row.obj.item ? row.name : `${row.name}整类显示`" :data-testid="row.obj.item ? `map-objs-item-${row.obj.item.key}` : `map-objs-check-${row.obj.sub ? row.key : row.obj.category}`" @update:model-value="check(row, $event)" />
          <Checkbox v-else-if="row.tri" :model-value="row.tri === 'on'" :indeterminate="row.tri === 'mixed'" :label="row.flat ? row.name : `${row.name}整组显示`" :data-testid="`map-feat-check-${row.key}`" @update:model-value="check(row, $event)" />
          <Checkbox v-else-if="item(row)" :model-value="item(row)!.on" :disabled="!item(row)!.can" :label="item(row)!.can ? row.name : '所在的图层或文件夹关着，先打开它'" :data-testid="`map-feat-check-${row.key}`" @update:model-value="check(row, $event)" />
        </template>
        <template #icon="{ row }">
          <Icon v-if="layer(row)?.row.geom" :name="GEOM_ICON[layer(row)!.row.geom!]" :size="14" class="tv-icon" :style="{ color: layer(row)!.row.color }" />
          <PointIconImg v-else-if="cat(row)?.cat.icon ?? item(row)?.item.icon" :icon="(cat(row)?.cat.icon ?? item(row)?.item.icon)!" :color="cat(row)?.color ?? item(row)?.item.color ?? colors.get(item(row)?.layerId ?? '')" :size="14" class="tv-icon" />
          <i v-else-if="cat(row) || item(row)" class="mn-feat__dot" :style="{ background: cat(row)?.color ?? item(row)?.item.color ?? colors.get(item(row)?.layerId ?? '') }" aria-hidden="true" />
          <Icon v-else-if="row.icon" :name="row.icon" :size="14" class="tv-icon" />
        </template>
      </TreeView>
    </div>
  </div>
</template>
