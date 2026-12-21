<script setup lang="ts">
// 画布宿主（P8-3 1B）：画当前图当前层的「图片底图」和「矢量要素（点线面）」，可拖动、缩放、适应窗口，记住镜头。
//   图片底图 → 铺图片；仅数据（没有底图图片的空画布）→ 只画矢量并按数据范围居中留 12% 白；暂不可绘的底图且没有矢量 → 提示卡。
// 矢量只做设计规定的「最小可看」样式；选中、右栏详情、勾选显隐、工具是后面的模块。图的像素坐标 x 向右、y 向下，Leaflet 简单坐标系 y 向上，统一用 [-y, x]。
import L from 'leaflet'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { baseOf } from '../../core/map/base'
import { pluginFlags } from '../../core/map/data'
import { READERS, baseKindOf } from '../../core/map/sources/registry'
import { frameFromGeoref, lngLatToPixel } from '../../core/map/tile-frame'
import { createOnlineLayer, type OnlineLayer } from './online-tile-layer'
import { buildClusterIndex, type ClusterIndex } from '../../core/map/cluster'
import { attachTileLayers, readDirInfo, readTileInfo, type TileLayers } from './tile-layers'
import OverlapCard from './OverlapCard.vue'
import { attachLabels, type LabelLayer } from './label-layer'
import { indexSvg } from '../../core/map/svg-entities'
import { labelMode } from './label-mode'
import { focusKey } from './party-hover'
import { tileFailureNote } from '../../core/map/content/tile-failure'
import { levelTextureNote, sceneTilesOf, sceneRectOf, tileCorners } from '../../core/map/scene-frame'
import { attachSceneTiles, type SceneTilesLayer } from './scene-tiles'
import { attachScenePins, type ScenePinsLayer } from './scene-pins'
import { useToastStore } from '../../stores/toast'
import { createRasterLayer, type RasterLayer } from './raster-layer'
import { rasterModeOf } from '../../core/map/raster-style'
import { openVideoElement, type OpenedVideo } from '../../core/map/video-open'
import { animateMapsOn, mapVideoMode } from '../../core/map/video-playback'
import { videoMimeType } from '../../core/map/media-read'
import { shownBackgroundOf, shownPlayerOf } from '../../core/map/versions'
import type { LevelData, SceneData } from '../../core/map/data'
import { useAppStore } from '../../stores/app'
import { useMapStore } from '../../stores/map'
import { useMapNav } from './nav'
import Icon from '../kit/Icon.vue'
import { THIN_OVER, areaLook, colorMap, extentOf, lineLook, padExtent, pointLook, ringsOf, thin } from './vector'
import { DotCanvas } from './dot-canvas'
import { createIconImages, iconMarker } from './point-icons'
import { iconHitRadius, iconPxOf } from '../../core/map/point-icon'
import { openAddMap } from './add-map'
import { openSettings } from './open-settings'
import { attachToolCanvas, type ToolCanvas } from './tool-canvas'
import { attachPartyCanvas, type PartyCanvas, PIN_H, PIN_W } from './party-canvas'

const props = defineProps<{ scene: SceneData; level: LevelData }>()
const emit = defineEmits<{ zoom: [state: { factor: number; canIn: boolean; canOut: boolean }]; phase: [p: Phase] }>()
type Phase = 'loading' | 'ready' | 'file-missing' | 'net-failed' | 'unsupported'

const map = useMapStore()
const app = useAppStore()
const nav = useMapNav()
const host = ref<HTMLElement | null>(null)
const rootEl = ref<HTMLElement | null>(null)
let toolCanvas: ToolCanvas | null = null
let partyCanvas: PartyCanvas | null = null
const phase = ref<Phase>('loading')
const slow = ref(false)
const overlayOn = ref(false)
const reasons = ref<string[]>([])
let lf: L.Map | null = null
let overlay: L.ImageOverlay | null = null
let vec: L.LayerGroup | null = null
let dots: L.LayerGroup | null = null
let objectUrl: string | null = null
let tileLayers: TileLayers | null = null
let onlineNow: OnlineLayer | null = null
let onlineTimer: ReturnType<typeof setInterval> | undefined
const attribution = ref('')
let rasterNow: RasterLayer | null = null
let labelsNow: LabelLayer | null = null
let drawnPoints: Readonly<typeof map.featureItems.markers> | null = null
let sceneTilesNow: SceneTilesLayer | null = null
let pinsNow: ScenePinsLayer | null = null
let sceneTilesSig = ''
let sceneNoteTimer: ReturnType<typeof setTimeout> | undefined
const notice = ref('')
/** 第一次放大超过最清晰一级的轻提示（设计 §4.6.1，3 秒自动消失；同一张图本次打开只提示一次）。 */
const blurHint = ref('')
let blurShown = false, blurTimer: ReturnType<typeof setTimeout> | undefined, blurOff: (() => void) | undefined
function watchBlur(nativeMax: number): void {
  blurOff?.(); blurShown = false
  if (!lf) return
  const m = lf
  const on = (): void => { if (blurShown || m.getZoom() <= nativeMax + 0.05) return; blurShown = true; blurHint.value = '已超过原图最清晰的一级，再放大会变模糊'; clearTimeout(blurTimer); blurTimer = setTimeout(() => { blurHint.value = '' }, 3000) }
  m.on('zoomend', on); blurOff = () => { m.off('zoomend', on); blurOff = undefined }
}
let videoNow: { opened: OpenedVideo; overlay: L.VideoOverlay } | null = null
/** 视频底图的控制条状态（设计 §8.1）：平时收起只露播放 / 暂停；循环、静音按图记在本机（不写存档）。 */
const videoUi = ref<{ playing: boolean; blocked: boolean; loop: boolean; mute: boolean; expanded: boolean } | null>(null)
let slowTimer: ReturnType<typeof setTimeout> | undefined
let saveTimer: ReturnType<typeof setTimeout> | undefined
let tipTimer: ReturnType<typeof setTimeout> | undefined
let dotsTimer: ReturnType<typeof setTimeout> | undefined
let unbindWheel: (() => void) | null = null
let ro: ResizeObserver | undefined
let home: { bounds: L.LatLngBounds; margin: number } | null = null
let viewSet = false
/** 用户自己动过镜头（拖、滚轮、点放大缩小、跳转）：没动过时，容器大小变了（侧栏收放）就重新适应窗口，不然图会偏到一边。 */
let userTouched = false
/** 每次开始取图 +1；晚到的旧响应看到编号不对就丢弃（快切别的图时不能覆盖新图）。 */
let token = 0
const tip = L.tooltip({ className: 'mn-tip', direction: 'top', offset: [0, -8], opacity: 1 })

const sceneId = computed(() => props.scene._id)
const size = computed(() => ({ w: props.scene.width ?? 0, h: props.scene.height ?? 0 }))
const kept = computed(() => map.sceneLayers.reduce((n, l) => n + l.features.length, 0))
const hasVector = computed(() => { const i = map.featureItems; return i.regions.length + i.streets.length + i.markers.length > 0 })
const MARGIN = 24

const toLL = (x: number, y: number): L.LatLngExpression => [-y, x]
const clamp = (z: number): number => (lf ? Math.min(lf.getMaxZoom(), Math.max(lf.getMinZoom(), z)) : z)

function report(): void {
  if (!lf) return
  emit('zoom', { factor: 2 ** lf.getZoom(), canIn: lf.getZoom() < lf.getMaxZoom() - 1e-6, canOut: lf.getZoom() > lf.getMinZoom() + 1e-6 })
}
function saveCamera(): void {
  if (!lf || !viewSet) return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    const c = lf!.getCenter(); const local = map.local
    if (local) local.cameras[sceneId.value] = { x: Math.round(c.lng * 100) / 100, y: Math.round(-c.lat * 100) / 100, zoom: Math.round(lf!.getZoom() * 1000) / 1000 }
  }, 250)
}
function fit(animate = true): void { if (lf && home) lf.fitBounds(home.bounds, { padding: [home.margin, home.margin], animate }) }
function zoomIn(): void { userTouched = true; lf?.zoomIn(0.5) }
function zoomOut(): void { userTouched = true; lf?.zoomOut(0.5) }
defineExpose({ zoomIn, zoomOut, fit })

/** 版面还在变（侧栏刚收放、弹窗刚关）时适应窗口会偏：没动过镜头的话，等一下再适应一次。 */
function refitSoon(): void { for (const ms of [120, 600]) setTimeout(() => { if (lf && !userTouched && home) fit(false) }, ms) }
function setPhase(p: Phase): void {
  phase.value = p; emit('phase', p)
  // 读底图失败的层记到导航里：左栏树的 [!] 小窗据此说明原因（只有看过的层才知道）
  if (p === 'file-missing' || p === 'net-failed') nav.setFailure(props.scene._id, props.level._id, p)
  else if (p === 'ready' || p === 'unsupported') nav.setFailure(props.scene._id, props.level._id, null)
}

/** 定下「适应窗口」的范围、缩放上下限；第一次（或没有要保留的视角）时恢复上次镜头或适应窗口；切层 keep = 保持中心和缩放。 */
function setHome(bounds: L.LatLngBounds, margin: number, keep: boolean, range?: (fitZoom: number) => { min: number; max: number }): void {
  if (!lf) return
  lf.invalidateSize({ animate: false, pan: false }) // 先让地图认到容器真实尺寸，再算适应窗口
  home = { bounds, margin }
  if (!(keep && viewSet)) userTouched = false
  const fz = lf.getBoundsZoom(bounds, false, L.point(margin * 2, margin * 2))
  const r = range?.(fz)
  lf.setMinZoom(r ? r.min : fz - 3)
  lf.setMaxZoom(r ? r.max : fz + 7)
  lf.setMaxBounds(bounds.pad(1))
  if (!(keep && viewSet)) {
    const cam = map.local?.cameras[sceneId.value]
    if (cam && Number.isFinite(cam.zoom)) { lf.setView(toLL(cam.x, cam.y), clamp(cam.zoom), { animate: false }); userTouched = true } // 恢复上次镜头：不再自动适应窗口
    else fit(false)
    viewSet = true
  }
  report()
  takeFocus()
}

// ───────── 矢量（最小可看样式：设计 a5fe6510 M1-1）─────────
function bindName(layer: L.Path, name: string): void {
  // 悬停：80ms 后线宽 / 点圈微微加粗（微高亮），180ms 后出轻名牌；移开立刻还原
  const o = layer.options as L.PathOptions
  const w = o.weight ?? 1
  let hl: ReturnType<typeof setTimeout> | undefined
  layer.on('mouseover', (e: L.LeafletMouseEvent) => {
    clearTimeout(hl)
    hl = setTimeout(() => layer.setStyle({ weight: w + 1.5 }), 80)
    if (!name) return
    clearTimeout(tipTimer)
    tipTimer = setTimeout(() => { const el = document.createElement('span'); el.textContent = name; tip.setLatLng(e.latlng).setContent(el); if (lf) tip.addTo(lf) }, 180)
  })
  layer.on('mouseout', () => { clearTimeout(hl); layer.setStyle({ weight: w }); clearTimeout(tipTimer); tip.remove() })
}
/** 点多到这个数就聚合显示（挨得近的合成一个数字圆，放大拆开；只改显示，不改原对象）；再少的原样画。 */
const CLUSTER_MIN = 30
let clusterIdx: { src: unknown; idx: ClusterIndex } | null = null
let clusterLayer: L.LayerGroup | null = null
/** 当前画着的聚合圆（场景像素 + 直径）：标注避让要绕开它们。 */
let clusterBoxes: Array<{ x: number; y: number; d: number }> = []
const iconImages = createIconImages((src) => app.svc().assets.url(src), () => drawDots())
/** 文字标注（D22 / D23）：一块盖在画布上的 canvas，排队避让在 core/map/labels.ts；视野 / 数据 / 选中 / 悬停变了就重排。 */
/** 标注要绕开的屏幕外框：队伍图钉（图标锚点在底边中央）和聚合圆。 */
function blockedBoxes(): Array<{ minX: number; minY: number; maxX: number; maxY: number }> {
  if (!lf) return []
  const out: Array<{ minX: number; minY: number; maxX: number; maxY: number }> = []
  for (const c of clusterBoxes) { const p = lf.latLngToContainerPoint(toLL(c.x, c.y)); out.push({ minX: p.x - c.d / 2, minY: p.y - c.d / 2, maxX: p.x + c.d / 2, maxY: p.y + c.d / 2 }) }
  const pm = map.partyMarker
  if (pm) { const p = lf.latLngToContainerPoint(toLL(pm.x, pm.y)); out.push({ minX: p.x - PIN_W / 2, minY: p.y - PIN_H, maxX: p.x + PIN_W / 2, maxY: p.y }) }
  return out
}
function ensureLabels(): void {
  if (!lf) return
  if (!labelsNow) labelsNow = attachLabels(lf, { pane: 'mn-tools', mode: () => labelMode.value, blocked: blockedBoxes, items: () => map.featureItems, points: () => drawnPoints, selected: () => (map.selected && map.selected.kind !== 'party' ? map.selected.id : null), hover: () => focusKey(), toLL, onDraw: (p) => { if (rootEl.value) rootEl.value.dataset.labels = JSON.stringify(p.map((x) => [x.kind, x.text, Math.round(x.x), Math.round(x.y), ...(x.px ? [x.px, x.color ?? ''] : [])])) } })
  labelsNow.refresh()
}
/** SVG 底图的实体索引（只用来点选和量外框；画面还是那张 <img>）。离开 / 换底图时放掉。 */
let svgSel: L.Rectangle | null = null
function dropSvg(): void { map.svgIndex?.dispose(); map.svgIndex = null; svgSel?.remove(); svgSel = null }
async function buildSvg(src: string, w: number, h: number, mine: number): Promise<void> {
  try {
    if (!/\.svg(\?|#|$)/i.test(src)) return // 普通图片不为判断是不是 SVG 去读整份原件
    const bytes = await app.svc().assets.bytes(src)
    if (!bytes || mine !== token || !rootEl.value) return
    const text = new TextDecoder().decode(bytes)
    if (!/<svg[\s>]/i.test(text.slice(0, 4096))) return
    const idx = indexSvg(text, { width: w, height: h }, rootEl.value)
    if (mine !== token) { idx?.dispose(); return }
    dropSvg()
    if (idx && idx.entities.length) { map.svgIndex = idx; rootEl.value.dataset.svgEntities = String(idx.entities.length) } else { idx?.dispose(); rootEl.value.dataset.svgEntities = '0' }
  } catch { /* 量不出来 = 只当底图，不影响显示 */ }
}
watch(() => (map.selected?.kind === 'svg' ? map.selected.id : null), (id) => {
  svgSel?.remove(); svgSel = null
  const e = id ? map.svgIndex?.entities.find((x) => x.id === id) : null
  if (e && lf) svgSel = L.rectangle([[-e.box.y, e.box.x], [-(e.box.y + e.box.h), e.box.x + e.box.w]], { pane: 'mn-tools', interactive: false, color: '#E0A526', weight: 2, fillColor: '#E0A526', fillOpacity: 0.12, dashArray: '5 4' }).addTo(lf)
})
function dropLabels(): void { labelsNow?.destroy(); labelsNow = null }
watch(() => [map.selected, focusKey()], () => labelsNow?.refresh())
watch(() => map.partyMarker, () => labelsNow?.refresh())
watch(labelMode, () => { ensureLabels(); labelsNow?.refresh() })
function drawDots(): void {
  if (!lf) return
  dots?.remove()
  const items = map.featureItems
  const colors = colorMap(map.sceneLayers)
  clusterLayer?.remove(); clusterLayer = null; clusterBoxes = []
  let pts: readonly (typeof items.markers)[number][]
  let bubbles: Array<{ x: number; y: number; count: number; key: number; rep: string }> = []
  if (items.markers.length >= CLUSTER_MIN) {
    if (clusterIdx?.src !== items.markers) clusterIdx = { src: items.markers, idx: buildClusterIndex(items.markers.map((m, i) => ({ id: String(i), x: m.x, y: m.y, rank: m.icon ? 0 : 1 })), { width: size.value.w, height: size.value.h }) }
    const got = clusterIdx.idx.at({ minX: -Infinity, minY: -Infinity, maxX: Infinity, maxY: Infinity }, lf.getZoom())
    pts = got.flatMap((g) => (g.kind === 'point' ? [items.markers[Number(g.id)]!] : []))
    bubbles = got.flatMap((g) => (g.kind === 'cluster' ? [{ x: g.x, y: g.y, count: g.count, key: g.key, rep: items.markers[Number(g.rep)]?.name ?? '' }] : []))
  } else pts = thin(items.markers, 2 ** lf.getZoom())
  if (bubbles.length) {
    clusterLayer = L.layerGroup().addTo(lf)
    const idx = clusterIdx!.idx
    for (const b of bubbles) {
      const d = Math.min(44, 22 + Math.log10(b.count) * 10)
      clusterBoxes.push({ x: b.x, y: b.y, d })
      const mk = L.marker(toLL(b.x, b.y), { icon: L.divIcon({ className: 'mn-cluster', html: `<span>${b.count}</span>`, iconSize: [d, d] }), keyboard: false, title: b.rep ? `${b.count} 个地点（含「${b.rep}」），点一下放大` : `${b.count} 个地点，点一下放大` })
      mk.on('click', () => lf?.setView(toLL(b.x, b.y), Math.min(lf.getMaxZoom(), idx.expansionZoom(b.key) + 0.25), { animate: true }))
      clusterLayer.addLayer(mk)
    }
  }
  drawnPoints = pts
  labelsNow?.refresh()
  dots = L.layerGroup().addTo(lf)
  for (const m of pts) {
    const c = colors.get(m.layerId) ?? '#8A3529'
    // 自定义图标（P8-ASSET-1）：图读到了就画图标（屏幕大小固定），画布上留一个透明的点接鼠标（点选、悬停提示照旧）；读不到 / 还在取就画原来的圆点
    const img = m.icon ? iconImages.get(m.icon) : null
    if (m.icon && img) {
      const px = iconPxOf(m.style, m.iconLevel)
      const hit = L.circleMarker(toLL(m.x, m.y), { ...pointLook(c, m.style, m.opacity), radius: iconHitRadius(px), opacity: 0, fillOpacity: 0, stroke: false })
      bindName(hit, m.name)
      dots.addLayer(hit)
      dots.addLayer(iconMarker(toLL(m.x, m.y), m.icon, img, px, m.style?.color ?? c, m.opacity))
      continue
    }
    const d = L.circleMarker(toLL(m.x, m.y), pointLook(c, m.style, m.opacity))
    bindName(d, m.name)
    dots.addLayer(d)
  }
}
/** 场景图块（官方 Tile）：位置、大小、旋转、透明度照作者原值；贴图读不到画虚线框并在左上说一句；限知时作者隐藏的完全不画。签名没变就不重画。 */
function syncSceneTiles(): void {
  if (!lf) return
  const limited = map.local?.sight === 'limited'
  const classOff = map.hiddenKeys.has(`tiles:${props.scene._id}`) // 左栏「图块」整类取消勾选
  const tiles = classOff ? sceneTilesOf(props.scene as never).filter((t) => t.kind === 'foreground') : sceneTilesOf(props.scene as never)
  const texNote = levelTextureNote(props.scene as never, props.level._id)
  if (texNote && !notice.value) notice.value = texNote
  const sig = `${props.scene._id}|${props.level._id}|${limited}|${classOff}|${tiles.map((t) => `${t.id}:${t.src}`).join(',')}`
  if (sig === sceneTilesSig && sceneTilesNow) { sceneTilesNow.update(tiles); return } // 图块和贴图都没变，只是位置 / 大小 / 旋转 / 透明度 / 叠放变了：就地更新，不重建图片（视频不从头播）
  dropSceneTiles(); sceneTilesSig = sig
  if (!tiles.length) return
  sceneTilesNow = attachSceneTiles(lf, tiles, { level: props.level._id, limited, pane: 'mn-scene', resolve: (src) => (/^(trpg-asset\/|https?:|data:|blob:)/.test(src) ? app.svc().assets.url(src) : Promise.resolve(null)) })
  const layer = sceneTilesNow
  layer.select(map.selected?.kind === 'tile' ? map.selected.id : null)
  sceneNoteTimer = setTimeout(() => { if (sceneTilesNow === layer && layer.missingTiles) { map.sceneMissing = { tiles: layer.missingTiles, srcs: [...layer.missing] }; notice.value = `这个场景有 ${layer.missingTiles} 个图块的贴图读不到（${layer.missing.length} 种），画成虚线框，其余照常显示。` } }, 1500)
}
function dropSceneTiles(): void { clearTimeout(sceneNoteTimer); map.sceneMissing = { tiles: 0, srcs: [] }; sceneTilesNow?.destroy(); sceneTilesNow = null; sceneTilesSig = '' }
/** 笔记图钉：按视角过滤后的标记；点选 = 右栏出图钉详情；选中且可写时可以拖着搬位置（松手才写，提示条可撤销）。 */
function syncPins(): void {
  if (!lf) return
  const list = map.pinsOf(props.scene._id).map((p) => ({ id: p.id, x: p.x, y: p.y, name: p.name, gone: p.gone }))
  const selId = map.selected?.kind === 'pin' ? map.selected.id : null
  if (!pinsNow) pinsNow = attachScenePins(lf, list, { onSelect: (id) => map.select('pin', id), onMove: (id, at) => movePinTo(id, at) })
  else pinsNow.update(list)
  pinsNow.select(selId, !map.readOnly)
}
/** 拖完松手：写新位置，提示条 [撤销] 搬回原位；写不成（只读、换了战役…）说明原因，标记弹回。 */
async function movePinTo(id: string, at: { x: number; y: number }): Promise<boolean> {
  const sceneId = props.scene._id
  const was = map.pinsOf(sceneId).find((p) => p.id === id)
  try {
    await map.movePin(sceneId, id, at)
    if (was) useToastStore().push('undo', '图钉已搬动', { undo: () => { void map.movePin(sceneId, id, { x: was.x, y: was.y }).catch((e: unknown) => useToastStore().push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`)) } })
    return true
  } catch (e) { useToastStore().push('error', `没能搬动图钉：${e instanceof Error ? e.message : String(e)}`); return false }
}
function dropPins(): void { pinsNow?.destroy(); pinsNow = null }
function drawVector(): void {
  if (!lf) return
  syncSceneTiles()
  syncPins()
  vec?.remove()
  const items = map.featureItems
  const colors = colorMap(map.sceneLayers)
  vec = L.layerGroup().addTo(lf)
  for (const r of items.regions) {
    const c = colors.get(r.layerId) ?? '#8A3529'
    const polys = ringsOf(r.geometry).map((rings) => rings.map((ring) => ring.map(([x, y]) => toLL(x, y))))
    if (!polys.length) continue
    const p = L.polygon(polys as L.LatLngExpression[][][], { ...areaLook(c, r.style), fillRule: 'evenodd' })
    bindName(p, r.name)
    vec.addLayer(p)
  }
  for (const s of items.streets) {
    const c = colors.get(s.layerId) ?? '#8A3529'
    const l = L.polyline(s.points.map(([x, y]) => toLL(x, y)), lineLook(c, s.style, s.opacity))
    bindName(l, s.name)
    vec.addLayer(l)
  }
  drawDots()
  ensureLabels()
}

/** 没有底图图片时（仅数据 / 暂不可绘的底图）：按数据范围居中，四周留 12%。 */
function applyData(keep: boolean): void {
  const kind = baseOf(props.level).kind
  overlay?.remove(); overlay = null; overlayOn.value = false
  const ext = extentOf(map.featureItems)
  // 只有图块、没有背景图的场景（纯图块场景，不算空图）：按场景尺寸，没有尺寸就按图块合起来的范围
  const st = !ext ? sceneTilesOf(props.scene as never) : []
  if (!ext && st.length) {
    const r = sceneRectOf(props.scene as never)
    let b = L.latLngBounds([-Math.max(r.height, 1), 0], [0, Math.max(r.width, 1)])
    if (!(r.width > 0 && r.height > 0)) b = L.latLngBounds([0, 0], [0, 0])
    for (const t of st) for (const [cx, cy] of tileCorners(t)) b.extend([-cy, cx])
    setPhase('ready')
    setHome(b, MARGIN, keep)
    drawVector()
    return
  }
  if (!ext) { if (kind === 'canvas') setPhase('ready'); else setPhase('unsupported'); return }
  const padded = padExtent(ext)
  setPhase('ready')
  setHome(L.latLngBounds([-padded.maxY, padded.minX], [-padded.minY, padded.maxX]), 0, keep)
  drawVector()
}

async function show(url: string, w: number, h: number, keep: boolean): Promise<void> {
  if (!lf) return
  overlay?.remove()
  const b = L.latLngBounds([-h, 0], [0, w])
  overlay = L.imageOverlay(url, b, { interactive: false, pane: 'mn-base' }).addTo(lf)
  overlayOn.value = true
  setHome(b, MARGIN, keep)
  drawVector()
}

/** 这一层挂着的本地栅格 / 矢量瓦片底图（读取器登记 baseAs = tiles），按用户设的重叠顺序（最上面的在前）。 */
const tileBasesNow = () => map.basesOn(sceneId.value, props.level._id).filter((s) => READERS.find((r) => r.id === s.reader)?.baseAs === 'tiles')
const videoBasesNow = () => map.basesOn(sceneId.value, props.level._id).filter((s) => READERS.find((r) => r.id === s.reader)?.baseAs === 'video')
/** 这一层显示的底图是不是 GDAL 才能读的栅格（GeoTIFF 等，浏览器放不了）：找原件对得上的来源。 */
const rasterSourceNow = () => map.basesOn(sceneId.value, props.level._id).find((s) => baseKindOf(s.reader) === 'raster')
/** 这一层画的是哪一张栅格：来源上这一层的底图用途记着选的目录项（part；好几张栅格表的 GeoPackage），没记 = 第一张。栅格引用贯穿取块、波段、点读。 */
const rasterRefNow = (s: NonNullable<ReturnType<typeof rasterSourceNow>>): string => map.rasterRefOf(s.id, s.uses.find((u) => u.as === 'base' && u.scene === sceneId.value && u.level === props.level._id)?.part)
function dropRaster(): void { rasterNow?.destroy(); rasterNow = null; notice.value = '' }
async function loadRaster(s: NonNullable<ReturnType<typeof rasterSourceNow>>, keep: boolean, mine: number): Promise<void> {
  overlay?.remove(); overlay = null; overlayOn.value = false
  setPhase('loading')
  slowTimer = setTimeout(() => { if (mine === token) slow.value = true }, 300)
  try {
    const ref = rasterRefNow(s)
    const info = await map.rasterBandInfo(ref)
    if (mine !== token) return
    const mode = rasterModeOf(info.bands)
    const [w, h] = info.size
    clearTimeout(slowTimer); slow.value = false
    if (!mode || !w || !h) { reasons.value = ['这张影像的波段读不出来']; setPhase('unsupported'); return }
    const layer = await createRasterLayer(lf!, { width: w, height: h, mode, pane: 'mn-base', render: (win, out, bands, nearest) => map.rasterRenderTile(ref, win, out, bands, nearest) })
    if (mine !== token) { layer.destroy(); return }
    rasterNow = layer
    overlayOn.value = true
    notice.value = mode.kind === 'gray' && mode.note ? mode.note : ''
    setPhase('ready')
    setHome(L.latLngBounds([-h, 0], [0, w]), MARGIN, keep)
    refitSoon()
    drawVector()
  } catch (e) {
    if (mine !== token) return
    clearTimeout(slowTimer); slow.value = false
    reasons.value = [e instanceof Error ? e.message : String(e)]
    setPhase('net-failed')
  }
}
function dropVideo(): void {
  document.removeEventListener('visibilitychange', applyVideoMode)
  if (videoNow) { videoNow.overlay.remove(); videoNow.opened.release(); videoNow = null }
  videoUi.value = null
}
/** 谁看得见才播：Atlas 的 mapVideoMode（窗口不可见 / 减弱动效时停在当前帧）。 */
function applyVideoMode(): void {
  const v = videoNow?.opened.element
  if (!v || !videoUi.value) return
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const mode = mapVideoMode({ animate: animateMapsOn(null, reduced), loading: false, contextLost: false, viewShown: document.visibilityState === 'visible' && !!host.value?.isConnected, shownToPlayers: false })
  if (mode === 'play') { void v.play().then(() => { if (videoUi.value) { videoUi.value.playing = true; videoUi.value.blocked = false } }).catch(() => { if (videoUi.value) { videoUi.value.playing = false; videoUi.value.blocked = true } }) }
  else { v.pause(); if (videoUi.value) videoUi.value.playing = false }
}
function videoToggle(what: 'play' | 'loop' | 'mute' | 'open'): void {
  const v = videoNow?.opened.element, u = videoUi.value
  if (!v || !u) return
  if (what === 'open') { u.expanded = !u.expanded; return }
  if (what === 'play') { if (v.paused) void v.play().then(() => { u.playing = true; u.blocked = false }).catch(() => { u.blocked = true }); else { v.pause(); u.playing = false }; return }
  if (what === 'loop') { u.loop = !u.loop; v.loop = u.loop } else { u.mute = !u.mute; v.muted = u.mute }
  const local = map.local
  if (local) local.video[sceneId.value] = { loop: u.loop, mute: u.mute }
}
/** 视频底图：Atlas 的 openVideoElement（解出第一帧才算打开，release 归还内存）+ Leaflet 的 videoOverlay；播不了 = 「这台设备播不了」。 */
async function loadVideo(s: ReturnType<typeof videoBasesNow>[number], keep: boolean, mine: number): Promise<void> {
  overlay?.remove(); overlay = null; overlayOn.value = false
  setPhase('loading')
  slowTimer = setTimeout(() => { if (mine === token) slow.value = true }, 300)
  try {
    const file = s.files.find((f) => f.path === s.entry) ?? s.files[0]
    const bytes = file ? await app.svc().assets.bytes(file.asset) : null
    if (mine !== token) return
    clearTimeout(slowTimer); slow.value = false
    if (!bytes) { reasons.value = [`「${s.name}」的原件读不到`]; setPhase('file-missing'); return }
    let opened: OpenedVideo
    try { opened = await openVideoElement(document, bytes as BlobPart, videoMimeType(s.name)) } catch (e) { if (mine !== token) return; reasons.value = [`这个视频这台设备播不了（${e instanceof Error ? e.message : String(e)}）`]; setPhase('unsupported'); return }
    if (mine !== token) { opened.release(); return }
    const w = opened.element.videoWidth, h = opened.element.videoHeight
    const b = L.latLngBounds([-h, 0], [0, w])
    const ov = L.videoOverlay(opened.element, b, { interactive: false, pane: 'mn-base', autoplay: false, loop: true, muted: true }).addTo(lf!)
    videoNow = { opened, overlay: ov }
    const pref = map.local?.video[sceneId.value] ?? { loop: true, mute: true }
    opened.element.loop = pref.loop; opened.element.muted = pref.mute
    videoUi.value = { playing: false, blocked: false, loop: pref.loop, mute: pref.mute, expanded: false }
    document.addEventListener('visibilitychange', applyVideoMode)
    overlayOn.value = true
    setPhase('ready')
    setHome(b, MARGIN, keep)
    refitSoon()
    drawVector()
    applyVideoMode()
  } catch (e) {
    if (mine !== token) return
    clearTimeout(slowTimer); slow.value = false
    reasons.value = [e instanceof Error ? e.message : String(e)]
    setPhase('net-failed')
  }
}
const onOnlineBack = (): void => { onlineNow?.retry() }
function dropTiles(): void { blurOff?.(); clearTimeout(blurTimer); blurHint.value = ''; tileLayers?.destroy(); tileLayers = null; onlineNow?.destroy(); onlineNow = null; clearInterval(onlineTimer); window.removeEventListener('online', onOnlineBack); attribution.value = ''; app.svc().assets.releaseBytes() }
/** 瓦片底图：读各份的头 → 按这一层保存的配准定框架 → 挂官方库的瓦片层（只取视野里的块）；框架读不出来（用户改过对齐、别的投影）= 不硬画，写明原因。 */
/** 在线瓦片服务：框架同本地瓦片；取块走读取缓存（离线时缓存里有的照画）；署名随图显示；读不到的块不画、说一句。 */
async function loadOnline(s: ReturnType<typeof tileBasesNow>[number], frame: ReturnType<typeof frameFromGeoref>, keep: boolean, mine: number): Promise<void> {
  clearTimeout(slowTimer); slow.value = false
  let service = (map.sourceItems(s.id)?.[0]?.detail as { service?: { minzoom: number; maxzoom: number; bounds: [number, number, number, number]; attribution: string | null } } | undefined)?.service
  if (!service) { await map.ensureSources(sceneId.value); service = (map.sourceItems(s.id)?.[0]?.detail as { service?: typeof service } | undefined)?.service }
  if (mine !== token) return
  if (!service) { reasons.value = [`「${s.name}」的服务描述读不出来`]; setPhase('net-failed'); return }
  if (!frame) { reasons.value = ['这一层的位置设置和瓦片对不上，暂时不画']; setPhase('unsupported'); return }
  const nw = lngLatToPixel(frame, service.bounds[0], service.bounds[3]), se = lngLatToPixel(frame, service.bounds[2], service.bounds[1])
  const bounds = L.latLngBounds([-se[1], nw[0]], [-nw[1], se[0]])
  setPhase('ready')
  onlineNow = createOnlineLayer(lf!, { frame, minzoom: service.minzoom, maxzoom: service.maxzoom, pane: 'mn-base', bounds, fetchTile: (box, z, signal) => map.serviceTiles(s.id, box, z, { ...(signal ? { signal } : {}) }).then((r) => r.tiles.map((t) => ({ state: t.state, ...('bytes' in t && t.bytes ? { bytes: t.bytes } : {}), ...('reason' in t && t.reason ? { reason: t.reason } : {}) }))) })
  attribution.value = service.attribution ?? ''
  setHome(bounds, MARGIN, keep, (fz) => ({ min: fz, max: Math.max(fz, Math.min(service!.maxzoom, frame.zRef) - frame.zRef + 2) }))
  watchBlur(Math.min(service.maxzoom, frame.zRef) - frame.zRef)
  let lastRetry = Date.now(), lastTileNote = ''
  onlineTimer = setInterval(() => {
    const st = onlineNow?.stats
    if (!st) return
    const note = tileFailureNote(st.kinds, st.shown)
    if (note) { notice.value = note; lastTileNote = note } else if (lastTileNote && notice.value === lastTileNote) { notice.value = ''; lastTileNote = '' } // 重试成功了：不再挂着旧提示
    // 限流 / 断网：隔 20 秒自动重取一次读不到的块（已缓存的不联网）；联网事件也触发
    if ((st.kinds.limited || st.kinds.offline) && Date.now() - lastRetry > 20_000) { lastRetry = Date.now(); onlineNow?.retry() }
  }, 3000)
  window.addEventListener('online', onOnlineBack)
  drawVector()
}
async function loadTiles(bases: ReturnType<typeof tileBasesNow>, keep: boolean, mine: number): Promise<void> {
  overlay?.remove(); overlay = null; overlayOn.value = false
  setPhase('loading')
  slowTimer = setTimeout(() => { if (mine === token) slow.value = true }, 300)
  try {
    const frame = frameFromGeoref(pluginFlags(props.level).georef)
    const online = bases.find((s) => s.reader === 'tiles')
    if (online) { await loadOnline(online, frame, keep, mine); return }
    const loaded = await Promise.all(bases.map(async (s, order) => {
      if (s.reader === 'tiledir') return { s, order, info: await readDirInfo(s, (a) => app.svc().assets.bytes(a)) }
      const file = s.files.find((f) => f.path === s.entry) ?? s.files[0]
      const bytes = file ? await app.svc().assets.bytes(file.asset) : null
      return bytes ? { s, order, info: await readTileInfo({ id: s.id, name: s.name, bytes, order }) } : { s, order, info: null }
    }))
    if (mine !== token) return
    clearTimeout(slowTimer); slow.value = false
    if (loaded.some((x) => !x.info)) { reasons.value = loaded.filter((x) => !x.info).map((x) => `「${x.s.name}」的原件读不到`); setPhase('file-missing'); return }
    const infos = loaded.map((x) => ({ ...x.info!, order: x.order }))
    if (!infos.some((i) => i.raster)) { reasons.value = ['这是矢量瓦片，这个版本还不画']; setPhase('unsupported'); return }
    if (!frame) { reasons.value = ['这一层的位置设置和瓦片对不上（可能手动改过对齐），暂时不画']; setPhase('unsupported'); return }
    // 范围：各份瓦片头里的经纬度范围换成场景像素的并集（没写范围 = 整个世界里框架那一块）
    let b: L.LatLngBounds | null = null
    for (const i of infos.filter((x) => x.raster)) {
      const h = i.header
      const nw = lngLatToPixel(frame, h.minLon, h.maxLat), se = lngLatToPixel(frame, h.maxLon, h.minLat)
      const r = L.latLngBounds([-se[1], nw[0]], [-nw[1], se[0]])
      b = b ? b.extend(r) : r
    }
    const bounds = b ?? L.latLngBounds([-size.value.h, 0], [0, size.value.w])
    setPhase('ready')
    tileLayers = attachTileLayers(lf!, frame, infos, { pane: 'mn-base', bounds })
    // 缩放：缩小最多到整张图刚好放进画布；放大最多比最清晰的一级再大 2 级（设计 §4.6.1，具体级数实测后记在登记里）
    const nativeMax = tileLayers.maxNative - frame.zRef
    setHome(bounds, MARGIN, keep, (fz) => ({ min: fz, max: Math.max(fz, nativeMax + 2) }))
    watchBlur(nativeMax)
    refitSoon()
    tileLayers.refresh()
    const report = (): void => { const c = tileLayers?.counters(); const el = rootEl.value; if (c && el) { el.dataset.tilesShown = String(c.shown); el.dataset.tilesFailed = String(c.failed); el.dataset.tilesError = c.lastError } }
    lf!.on('moveend', report); setTimeout(report, 1500)
    drawVector()
  } catch (e) {
    if (mine !== token) return
    clearTimeout(slowTimer); slow.value = false
    reasons.value = [e instanceof Error ? e.message : String(e)]
    setPhase('net-failed')
  }
}

async function load(keep = false): Promise<void> {
  const mine = ++token
  clearTimeout(slowTimer); slow.value = false
  dropTiles(); dropVideo(); dropRaster(); dropSceneTiles(); dropPins(); dropSvg()
  const tb = tileBasesNow()
  if (tb.length) { await loadTiles(tb, keep, mine); return }
  const vb = videoBasesNow()
  if (vb.length) { await loadVideo(vb[0]!, keep, mine); return }
  const rs = rasterSourceNow()
  if (rs) { await loadRaster(rs, keep, mine); return }
  if (baseOf(props.level).kind !== 'image') { applyData(keep); return }
  setPhase('loading')
  slowTimer = setTimeout(() => { if (mine === token) slow.value = true }, 300)
  const failed = (p: Phase, why: string[] = []): void => { clearTimeout(slowTimer); slow.value = false; reasons.value = why; setPhase(p); if (hasVector.value) { const e = extentOf(map.featureItems); if (e) { const x = padExtent(e); setHome(L.latLngBounds([-x.maxY, x.minX], [-x.minY, x.maxX]), 0, keep); drawVector() } } else { const st = sceneTilesOf(props.scene as never); if (st.length) { const r = sceneRectOf(props.scene as never); const b = L.latLngBounds([-Math.max(r.height, 1), 0], [0, Math.max(r.width, 1)]); for (const t of st) for (const [cx, cy] of tileCorners(t)) b.extend([-cy, cx]); setHome(b, MARGIN, keep); drawVector() } } }
  try {
    const r = await map.levelImage(sceneId.value, props.level._id, { player: wantPlayer() })
    if (mine !== token) return
    let url: string | null = null
    if (r.state === 'asset') url = await app.svc().assets.url(r.src)
    else if (r.state === 'cached' || r.state === 'fetched') { if (objectUrl) URL.revokeObjectURL(objectUrl); objectUrl = URL.createObjectURL(r.blob); url = objectUrl }
    else if (r.state === 'missing') { failed('net-failed', r.reasons); return }
    if (mine !== token) return
    if (!url) { failed('file-missing'); return }
    let { w, h } = size.value
    if (!w || !h) { const im = new Image(); im.src = url; await im.decode().catch(() => undefined); w = im.naturalWidth; h = im.naturalHeight }
    if (mine !== token) return
    if (!w || !h) { failed('file-missing'); return }
    clearTimeout(slowTimer); slow.value = false
    setPhase('ready')
    await show(url, w, h, keep)
    if (r.state === 'asset') void buildSvg(r.src, w, h, mine)
  } catch (e) {
    if (mine !== token) return
    failed('net-failed', [e instanceof Error ? e.message : String(e)])
  }
}

/**
 * 滚轮 / 触控板缩放（照 043a10e0 旧版 onWheel / zoomAt）：关掉 Leaflet 自带滚轮（它在缩放动画进行中会丢掉后来的滚轮——实测 12 格只放大 ×1.09），
 * 每次滚轮按 exp(−deltaY × 0.0015) 连续缩放、同一帧里的合成一次、围着指针缩、不排动画。触控板双指捏合（ctrl + 滚轮）的 deltaY 很小，放大 10 倍。
 */
function bindWheel(m: L.Map, el: HTMLElement): void {
  let delta = 0, at: L.Point | null = null, frame = 0
  const onWheel = (e: WheelEvent): void => {
    e.preventDefault()
    userTouched = true
    delta += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1)
    at = m.mouseEventToContainerPoint(e)
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (lf !== m) return
      const z = Math.max(m.getMinZoom(), Math.min(m.getMaxZoom(), m.getZoom() - (delta * 0.0015) / Math.LN2))
      delta = 0
      if (at && z !== m.getZoom()) m.setZoomAround(at, z, { animate: false })
    })
  }
  el.addEventListener('wheel', onWheel, { passive: false })
  unbindWheel = () => { cancelAnimationFrame(frame); el.removeEventListener('wheel', onWheel) }
}

onMounted(() => {
  if (!host.value) return
  lf = L.map(host.value, { crs: L.CRS.Simple, zoomControl: false, attributionControl: false, zoomSnap: 0, zoomDelta: 0.5, minZoom: -20, maxZoom: 20, // 先放宽上下限，适应窗口的缩放级才不会被默认的 0 截住
    scrollWheelZoom: false, maxBoundsViscosity: 0.85, doubleClickZoom: true, preferCanvas: true, renderer: new DotCanvas({ padding: 0.5, tolerance: 12 }) })
  lf.setView([0, 0], 0)
  bindWheel(lf, host.value)
  toolCanvas = attachToolCanvas(lf, rootEl.value ?? host.value, () => sceneTilesNow)
  partyCanvas = attachPartyCanvas(lf, rootEl.value ?? host.value)
  lf.on('zoom', report)
  // 连续缩放时每一帧都有 zoomend：疏点重画合并到「停手 120ms 后」一次，不在每帧重建几千个点
  lf.on('zoomend', () => { if (map.featureItems.markers.length <= THIN_OVER && map.featureItems.markers.length < CLUSTER_MIN) return; clearTimeout(dotsTimer); dotsTimer = setTimeout(drawDots, 120) })
  lf.on('moveend zoomend', () => { report(); saveCamera(); if (rootEl.value && lf) { const c = lf.getCenter(); rootEl.value.dataset.view = `${Math.round(c.lng * 10) / 10},${Math.round(-c.lat * 10) / 10},${Math.round(lf.getZoom() * 100) / 100}` } })
  lf.on('dragstart', () => { userTouched = true })
  ro = new ResizeObserver(() => { lf?.invalidateSize({ animate: false, pan: !!userTouched }); if (!userTouched && home && viewSet) fit(false); report() })
  ro.observe(host.value)
  void load()
})
// 换层：不重建画布，只换内容，保持中心与缩放
// 换层、或这一层显示的底图换了（层级版本切换、换底图）：不重建画布，只换内容，保持中心与缩放
// 限知 + 这一层（当前版本）设了玩家底图 = 画布显示玩家底图（设计 §4.3 限知轻提示）；没设就仍显示原底图，顶栏 [i] 如实说明
const wantPlayer = (): boolean => map.local?.sight === 'limited' && !!shownPlayerOf(props.level)
watch(() => `${props.level._id}|${tileBasesNow().map((x) => x.id).join(',')}|${(() => { const r = rasterSourceNow(); return r ? rasterRefNow(r) : '' })()}|${videoBasesNow().map((x) => x.id).join(',')}|${wantPlayer() ? 'p:' + shownPlayerOf(props.level) : 'b:' + (shownBackgroundOf(props.level) ?? '')}`, () => { void load(true) })
// 数据读出来 / 变了：重画矢量；还没定下视角（例如来源是后读完的）就按数据定
watch(() => map.featureItems, () => {
  if (!lf) return
  if (tileBasesNow().length || videoBasesNow().length || rasterSourceNow()) { if (viewSet && phase.value === 'ready') drawVector(); return } // 瓦片底图：视角由瓦片范围定，数据只负责重画
  const kind = baseOf(props.level).kind
  if (kind !== 'image' && (!viewSet || phase.value === 'unsupported')) { applyData(false); return }
  if (kind === 'image' && phase.value !== 'loading') drawVector()
  else if (kind !== 'image') drawVector()
})
watch(() => map.selected?.kind === 'tile' ? map.selected.id : null, (id) => sceneTilesNow?.select(id))
// 图钉被放 / 搬 / 删（撤销也走这里）、选中变了、视角切了、笔记变了
watch(() => [map.selected?.kind === 'pin' ? map.selected.id : null, map.readOnly, map.local?.sight, (props.scene as { notes?: unknown }).notes, map.visibleNotes], () => syncPins())
watch(() => (props.scene as { tiles?: unknown }).tiles, () => syncSceneTiles()) // 图块被改了 / 放了 / 删了（撤销也走这里）
watch(() => [map.local?.sight, map.hiddenKeys.has(`tiles:${props.scene._id}`)], () => syncSceneTiles()) // 全知 / 限知切换：作者隐藏的图块立刻出现 / 消失（不闪现）
// 历史：离开前读当前镜头；同一张图内后退 / 前进恢复镜头；顶栏搜索选中后居中
const readCamera = (): { x: number; y: number; zoom: number } | null => { if (!lf || !viewSet) return null; const c = lf.getCenter(); return { x: Math.round(c.lng * 100) / 100, y: Math.round(-c.lat * 100) / 100, zoom: Math.round(lf.getZoom() * 1000) / 1000 } }
watch(() => nav.cameraRequest?.n, () => { const r = nav.cameraRequest; if (lf && r && Number.isFinite(r.zoom)) userTouched = true; if (lf && r && Number.isFinite(r.zoom)) lf.setView(toLL(r.x, r.y), clamp(r.zoom), { animate: false }) })
watch(() => nav.retryN, () => { if (phase.value === 'net-failed') void load() })
function takeFocus(): void {
  const f = nav.pendingFocus
  if (!lf || !viewSet || !f || f.scene !== sceneId.value) return
  nav.pendingFocus = null
  lf.setView(toLL(f.x, f.y), lf.getZoom(), { animate: true })
}
watch(() => nav.pendingFocus, takeFocus)
watch(() => map.focus?.n, () => { const f = map.focus; if (lf && f) lf.panTo(toLL(f.x, f.y), { animate: true }) })
onMounted(() => { nav.cameraGetter = readCamera })
onBeforeUnmount(() => { if (nav.cameraGetter === readCamera) nav.cameraGetter = null })
onBeforeUnmount(() => { token++; dropPins(); dropSvg(); dropLabels(); clusterLayer?.remove(); clusterLayer = null; dropTiles(); dropVideo(); dropRaster(); dropSceneTiles(); clearTimeout(slowTimer); clearTimeout(saveTimer); clearTimeout(tipTimer); clearTimeout(dotsTimer); unbindWheel?.(); unbindWheel = null; ro?.disconnect(); tip.remove(); partyCanvas?.destroy(); partyCanvas = null; toolCanvas?.destroy(); toolCanvas = null; lf?.remove(); lf = null; if (objectUrl) URL.revokeObjectURL(objectUrl) })
</script>

<template>
  <div ref="rootEl" class="mn-canvas" :class="{ 'is-data': !overlayOn }" :data-phase="phase" :data-scene="sceneId" :data-vector="hasVector ? 'true' : 'false'" data-testid="map-canvas">
    <div ref="host" class="mn-canvas__leaflet" />
    <div v-if="attribution" class="mn-canvas__attr" data-testid="map-canvas-attribution" :title="attribution">{{ attribution }}</div>
    <OverlapCard />
    <div v-if="blurHint" class="mn-canvas__hint" role="status" data-testid="map-blur-hint">{{ blurHint }}</div>
    <div v-if="notice" class="mn-canvas__note" role="status" data-testid="map-canvas-note"><Icon name="info" :size="14" /><span>{{ notice }}</span><button type="button" aria-label="关闭这条说明" data-testid="map-canvas-note-close" @click="notice = ''"><Icon name="x" :size="12" /></button></div>
    <div v-if="videoUi" class="mn-vctl" :class="{ 'is-open': videoUi.expanded }" role="group" aria-label="视频底图控制" data-testid="map-video-ctl">
      <template v-if="videoUi.expanded">
        <button class="mn-vctl__btn mn-vctl__toggle" type="button" :aria-pressed="videoUi.loop" :title="videoUi.loop ? '循环播放：开' : '循环播放：关'" aria-label="循环播放" data-testid="map-video-loop" @click="videoToggle('loop')"><Icon name="repeat" :size="16" /><i class="mn-vctl__dot" aria-hidden="true" /></button>
        <button class="mn-vctl__btn mn-vctl__toggle" type="button" :aria-pressed="!videoUi.mute" :title="videoUi.mute ? '声音：关' : '声音：开'" aria-label="声音" data-testid="map-video-mute" @click="videoToggle('mute')"><Icon :name="videoUi.mute ? 'speaker-slash' : 'speaker-high'" :size="16" /><i class="mn-vctl__dot" aria-hidden="true" /></button>
        <span class="mn-vctl__sep" aria-hidden="true" />
      </template>
      <button class="mn-vctl__btn mn-vctl__play" :class="{ 'is-blocked': videoUi.blocked, 'is-sound': !videoUi.mute && videoUi.playing }" type="button" :title="videoUi.blocked ? '点一下开始播放' : videoUi.playing ? '暂停' : '播放'" :aria-label="videoUi.playing ? '暂停' : '播放'" data-testid="map-video-play" @click="videoToggle('play')"><Icon :name="videoUi.playing ? 'pause' : 'play'" :size="16" /></button>
      <button class="mn-vctl__btn" type="button" :aria-label="videoUi.expanded ? '收起' : '展开'" :aria-expanded="videoUi.expanded" data-testid="map-video-open" @click="videoToggle('open')"><Icon :name="videoUi.expanded ? 'caret-right' : 'caret-left'" :size="14" /></button>
    </div>
    <div v-if="phase === 'loading' && slow" class="mn-canvas__loading" role="status" data-testid="map-canvas-loading"><span class="mn-spin" aria-hidden="true" />正在加载地图底图…</div>
    <div v-if="phase === 'file-missing' || phase === 'net-failed'" class="mn-canvas__fail" data-testid="map-canvas-fail" :data-kind="phase">
      <div class="mn-card is-static">
        <Icon name="warning" :size="24" />
        <strong>{{ phase === 'file-missing' ? '底图文件找不到或已损坏' : '底图加载失败' }}</strong>
        <span>{{ phase === 'net-failed' ? '网络已断开或地址暂不可访问' : '请检查文件是否仍在本机' }}{{ kept ? `（本图已存的 ${kept} 个地点与笔记完好）` : '' }}</span>
        <div class="mn-card__acts">
          <button v-if="phase === 'net-failed'" class="trpg-btn" type="button" data-testid="map-canvas-retry" @click="load()">重试加载</button>
          <button class="trpg-btn" type="button" data-testid="map-canvas-change-base" @click="openSettings({ scene: props.scene._id, level: props.level._id })">更换底图…</button>
        </div>
      </div>
    </div>
    <div v-if="phase === 'unsupported'" class="mn-canvas__fail" data-testid="map-canvas-unsupported">
      <div class="mn-card is-static">
        <Icon name="stack" :size="24" />
        <strong>暂不支持在画布直接显示</strong>
        <span>原始文件已完整保留</span>
        <div class="mn-card__acts">
          <button class="trpg-btn" type="button" data-testid="map-canvas-view-files" @click="openSettings({ scene: props.scene._id, level: props.level._id, tab: 'files' })">查看文件与数据…</button>
          <button class="trpg-btn" type="button" :disabled="map.readOnly" data-testid="map-canvas-add-base" @click="openAddMap({ scene: props.scene._id, level: props.level._id })">添加底图…</button>
        </div>
      </div>
    </div>
  </div>
</template>
