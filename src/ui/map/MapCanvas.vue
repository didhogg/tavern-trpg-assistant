<script setup lang="ts">
// 地图画布（P8-1）：Leaflet 简单坐标（像素，见 core/map/coords.ts）显示一张底图；缩放按钮、看全图、镜头存本机。
// 只显示：底图地址、镜头、我的位置图钉都由外面给，这里不改存档；放置模式下点图只把像素点交出去（pick）。
// 图钉（驾驶员 12-12）：点一下交出 pin-select（外面记成选中、描边高亮）；选中后可拖，松手交出 pin-move（外面写存档，写不进就弹回原处）。
// 左下胶囊：缩放倍数 + 外面按登记表塞进来的项（slot status）。
// 画布图层（UNIT 3 起，登记表 shell.ts MAP_CANVAS_LAYERS）：换图 / 换层时全部拆掉重装；点画布先从上往下问各层点中了什么 → 交出 select，都没点中 = blank。
// 瓦片底图（UNIT 3）：Leaflet CRS.EPSG3857（P8-1 第 0 步验证过），坐标换算 = coords.ts mercatorProjection；包里的瓦片从图片表取（键 z/y/x，tavern-map 原样），
// 没有的瓦片用在线地址补（tavern-map remoteTemplate 同样做法）。CRS 建好不能换，所以外面按「图 + 底图种类」换整个画布。
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import L from 'leaflet'
import { useAppStore } from '../../stores/app'
import { mercatorFrame, mercatorProjection, pixelProjection, type MapProjection } from '../../core/map/coords'
import type { LayerTileConfig } from '../../core/map/tavern-map/layer-types'
import type { MapCamera } from '../../stores/map-view'
import Icon from '../kit/Icon.vue'
import { MAP_CANVAS_LAYERS, type MapCanvasHandle } from './shell'

const props = defineProps<{
  /** 图片底图地址（瓦片底图时 = null）。 */
  src: string | null; width: number; height: number; camera: MapCamera | null; sceneKey: string
  /** 瓦片底图（tavern-map 瓦片配置 + 包里瓦片在图片表的地址）。 */
  tiles?: (LayerTileConfig & { files?: Record<string, string> }) | null
  /** 当前图、层（交给画布图层）。 */
  sceneId: string; levelId: string | null
  /** 我的位置图钉（像素点；不在这张图这层 = null）。 */
  marker?: { x: number; y: number } | null
  /** 图钉选中了（描边高亮）；能拖（选中、且没在放置 / 用工具、不是只读）。 */
  pinSelected?: boolean
  pinDraggable?: boolean
  /** 放置模式：点图交出像素点。 */
  picking?: boolean
  /** 要居中到的点（n 变了就移过去）。 */
  focus?: { x: number; y: number; n: number } | null
}>()
const emit = defineEmits<{ camera: [value: MapCamera]; missing: []; pick: [point: { x: number; y: number }]; focused: []; 'pin-select': []; 'pin-move': [point: { x: number; y: number }]; blank: []; select: [hit: { kind: string; id: string }]; bounds: [box: { minX: number; minY: number; maxX: number; maxY: number }] }>()
const app = useAppStore()
const host = ref<HTMLElement | null>(null)
const map = shallowRef<L.Map | null>(null)
const zoom = ref(0)
const zoomBounds = ref<[number, number]>([0, 0])
const missing = ref(false)
let overlay: L.ImageOverlay | L.TileLayer | null = null
/** 这张画布的坐标换算（建好不变：底图种类变了外面会换整个画布）。 */
const proj: MapProjection = props.tiles ? mercatorProjection(mercatorFrame(props.tiles)) : pixelProjection
const toLatLng = (x: number, y: number) => proj.toLatLng(x, y)
const toPixel = (ll: L.LatLng) => proj.toPixel(ll)
const boundsOf = (w: number, h: number) => L.latLngBounds(toLatLng(0, h), toLatLng(w, 0))
const cameraOf = (center: L.LatLng, z: number) => ({ ...toPixel(center), zoom: z })
const centerOf = (m: L.Map) => cameraOf(m.getCenter(), m.getZoom())
/** 画布视野（场景像素），给批量清单「只看视野内」。 */
function emitBounds(): void {
  const m = map.value
  if (!m) return
  const b = m.getBounds(), a = toPixel(b.getNorthWest()), c = toPixel(b.getSouthEast())
  emit('bounds', { minX: Math.min(a.x, c.x), minY: Math.min(a.y, c.y), maxX: Math.max(a.x, c.x), maxY: Math.max(a.y, c.y) })
}
/** 瓦片：包里的从图片表取，没有的用在线地址；都没有 = 空白。 */
function tileLayer(t: LayerTileConfig & { files?: Record<string, string> }, bounds: L.LatLngBounds): L.TileLayer {
  const Layer = L.TileLayer.extend({
    createTile(coords: L.Coords, done: L.DoneCallback): HTMLElement {
      const img = document.createElement('img')
      img.alt = ''
      const local = t.files?.[`${coords.z}/${coords.y}/${coords.x}`]
      const remote = t.remoteTemplate || t.template
      const url = local ? app.svc().assets.url(local) : Promise.resolve(remote ? L.Util.template(remote, { ...coords, s: 'a' }) : null)
      void url.then((u) => {
        if (!u) { done(new Error('没有这张瓦片'), img); return }
        img.onload = () => done(undefined, img)
        img.onerror = () => done(new Error('瓦片读不出来'), img)
        img.src = u
      })
      return img
    },
  })
  const Ctor = Layer as unknown as new (url: string, options: L.TileLayerOptions) => L.TileLayer
  return new Ctor('', { bounds, minNativeZoom: t.minZoom, maxNativeZoom: t.maxZoom, minZoom: 0, maxZoom: 30, noWrap: true, keepBuffer: 2 })
}
let pin: L.Marker | null = null
/** 图钉样子：和右栏「我的位置」同一个图标，颜色用主题令牌（map.css .map-pin）。 */
const pinIcon = L.divIcon({ className: 'map-pin', html: '<svg viewBox="0 0 24 34" aria-hidden="true"><path d="M12 1C6.5 1 2 5.5 2 11c0 7.6 10 22 10 22s10-14.4 10-22c0-5.5-4.5-10-10-10Z"/><circle cx="12" cy="11" r="3.4"/></svg>', iconSize: [24, 34], iconAnchor: [12, 33] })
function syncPin(): void {
  const m = map.value
  if (!m) return
  const p = props.marker
  if (!p) { pin?.remove(); pin = null; return }
  if (!pin) {
    pin = L.marker(toLatLng(p.x, p.y), { icon: pinIcon, interactive: true, keyboard: false, title: '我的位置' }).addTo(m)
    pin.on('click', (e) => { L.DomEvent.stopPropagation(e); emit('pin-select') })
    const el = pin.getElement()
    el?.addEventListener('pointerdown', onPinDown)
    el?.addEventListener('pointermove', onPinMove)
    el?.addEventListener('pointerup', onPinUp)
    el?.addEventListener('pointercancel', onPinUp)
  } else if (!drag) pin.setLatLng(toLatLng(p.x, p.y))
  syncPinState()
}
/** 选中描边、能不能拖（拖动自己按指针事件做，见下）。 */
function syncPinState(): void {
  if (!pin) return
  const el = pin.getElement()
  el?.classList.toggle('map-pin--selected', !!props.pinSelected)
  el?.classList.toggle('map-pin--draggable', !!props.pinDraggable)
}
// 拖图钉：照 tavern-map 拖「我的位置」图章（layer-map.ts onUserStampDown / Move / Up）——按下抓住指针，按位移挪，松开交出新点，被打断就回原处。
// 不用 Leaflet 自带的标记拖动：它全局一次只放一个拖动，真机上卡过一次（一个拖动没收尾，之后谁都拖不动）。
let drag: { id: number; startX: number; startY: number; origin: L.Point; moved: boolean } | null = null
function onPinDown(e: PointerEvent): void {
  const m = map.value
  if (!m || !pin || drag || !props.pinDraggable || e.button !== 0) return
  e.preventDefault(); e.stopPropagation() // 不让地图跟着平移
  drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, origin: m.latLngToContainerPoint(pin.getLatLng()), moved: false }
  ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
  pin.getElement()?.classList.add('map-pin--dragging')
}
function onPinMove(e: PointerEvent): void {
  const m = map.value
  if (!m || !pin || !drag || e.pointerId !== drag.id) return
  e.preventDefault()
  const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY
  if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 3) return
  drag.moved = true
  pin.setLatLng(m.containerPointToLatLng(drag.origin.add([dx, dy])))
}
function onPinUp(e: PointerEvent): void {
  const d = drag
  if (!pin || !d || e.pointerId !== d.id) return
  drag = null
  const el = e.currentTarget as Element
  if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
  pin.getElement()?.classList.remove('map-pin--dragging')
  if (!d.moved) return
  if (e.type === 'pointercancel') { syncPin(); return }
  emit('pin-move', toPixel(pin.getLatLng()))
  // 写进去了 = marker 变成新点；没写进去（拖到图外、只读）= 弹回原处
  void nextTick(syncPin)
}
/** 居中到要求的点，用掉就告诉外面（外面清掉，免得以后换图又居中一次）。 */
function centerOn(f: { x: number; y: number } | null | undefined): void { if (!f || !map.value) return; map.value.panTo(toLatLng(f.x, f.y), { animate: false }); emit('focused') }
let seq = 0
let ro: ResizeObserver | null = null
let handles: MapCanvasHandle[] = []
function unmountLayers(): void { for (const h of handles) h.dispose(); handles = [] }
/** 按登记表装上全部画布图层（先登记的在下面）。 */
function mountLayers(): void {
  const m = map.value
  unmountLayers()
  if (!m) return
  handles = MAP_CANVAS_LAYERS.map((l) => l.mount({ map: m, proj, sceneId: props.sceneId, levelId: props.levelId }))
}

function fit(): void {
  const m = map.value
  if (!m) return
  m.fitBounds(boundsOf(props.width, props.height), { animate: false })
}

/** 画布还没有大小（插件窗口收着时地图页仍在、只是被藏起来）：先不排版，等有了大小再 show（否则算出的缩放级是 −22 一类的怪数，还会被存成镜头）。 */
let waitingSize = false
// 看容器本身的大小，不问 Leaflet：Leaflet 在还没设过镜头时会把第一次量到的 0×0 记住不再重量
const sized = (_m: L.Map) => !!host.value && host.value.clientWidth > 0 && host.value.clientHeight > 0
/** 换图：先设镜头（Leaflet 有镜头之前不加图层），再放底图。 */
async function show(): Promise<void> {
  const m = map.value
  if (!m) return
  if (!sized(m)) { waitingSize = true; return }
  waitingSize = false
  const n = ++seq
  missing.value = false
  const url = props.src ? await app.svc().assets.url(props.src) : null
  if (n !== seq) return
  overlay?.remove(); overlay = null
  const bounds = boundsOf(props.width, props.height)
  // 最小缩放 = 整张图放得下再小两级；最大 = 图片原图 4 倍 / 瓦片最细一级再放大一级
  m.setMinZoom(-20)
  m.setMaxZoom(30)
  const fitZoom = m.getBoundsZoom(bounds, false)
  m.setMinZoom(Math.floor(fitZoom) - 2)
  m.setMaxZoom(props.tiles ? props.tiles.maxZoom + 1 : 2)
  m.setMaxBounds(bounds.pad(0.5))
  zoomBounds.value = [m.getMinZoom(), m.getMaxZoom()]
  // 存下的镜头比现在能缩到的最小还小（以前在没大小时存的坏镜头）= 不用它，看全图
  if (props.camera && props.camera.zoom >= m.getMinZoom()) m.setView(toLatLng(props.camera.x, props.camera.y), props.camera.zoom, { animate: false })
  else fit()
  if (props.focus) centerOn(props.focus)
  zoom.value = m.getZoom()
  mountLayers()
  syncPin()
  if (props.tiles) {
    if (host.value) host.value.style.background = props.tiles.backgroundColor ?? ''
    overlay = tileLayer(props.tiles, bounds).addTo(m)
    emit('camera', cameraOf(m.getCenter(), m.getZoom()))
    emitBounds()
    return
  }
  if (!url) { missing.value = true; emit('missing'); return }
  overlay = L.imageOverlay(url, bounds, { interactive: false }).addTo(m)
  emit('camera', cameraOf(m.getCenter(), m.getZoom()))
  emitBounds()
  overlay.once('error', () => { if (n === seq) { missing.value = true; emit('missing') } })
}

onMounted(() => {
  if (!host.value) return
  const m = L.map(host.value, { crs: props.tiles ? L.CRS.EPSG3857 : L.CRS.Simple, zoomControl: false, attributionControl: false, zoomSnap: 0, zoomDelta: 0.5, scrollWheelZoom: false, preferCanvas: true })
  map.value = m
  // 滚轮缩放照 tavern-map（layer-map.ts onWheel / zoomAt）：每次滚轮按 exp(−deltaY × 0.0015) 连续缩放、不吸附、不排动画。
  // Leaflet 自带的滚轮缩放在动画进行中会丢掉后来的滚轮（又慢又一顿一顿），所以关掉自带的；同一帧里的滚轮合成一次。
  // 走 Leaflet 双指缩放（TouchZoom）同一条路：开始 _moveStart、过程中 _move(…, { pinch: true })、停手 0.2 秒 _moveEnd。
  // 不能用 setZoomAround(animate: false)：那条路每次都发 viewprereset，瓦片层会整层清空重载（缩放时瓦片一闪一闪，12-13 驾驶员报）；
  // pinch 这条路旧瓦片留着跟着拉伸，新一级加载好才替掉。
  type Gesture = { _stop(): void; _moveStart(zoomChanged: boolean, noMoveStart: boolean): unknown; _move(center: L.LatLng, zoom: number, data?: object): unknown; _moveEnd(zoomChanged: boolean): unknown }
  const g = m as unknown as Gesture
  let wheelDelta = 0, wheelAt: L.Point | null = null, wheelFrame = 0, wheeling = false
  let wheelEnd: ReturnType<typeof setTimeout> | undefined
  host.value.addEventListener('wheel', (e: WheelEvent) => {
    e.preventDefault()
    wheelDelta += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1)
    wheelAt = m.mouseEventToContainerPoint(e)
    if (wheelFrame) return
    wheelFrame = requestAnimationFrame(() => {
      wheelFrame = 0
      if (map.value !== m || !wheelAt) return
      const z = Math.max(m.getMinZoom(), Math.min(m.getMaxZoom(), m.getZoom() - (wheelDelta * 0.0015) / Math.LN2))
      wheelDelta = 0
      if (z === m.getZoom()) return
      if (!wheeling) { g._stop(); g._moveStart(true, false); wheeling = true }
      // 以指针为中心缩放（Leaflet setZoomAround 的算法）
      const half = m.getSize().divideBy(2)
      const center = m.containerPointToLatLng(half.add(wheelAt.subtract(half).multiplyBy(1 - 1 / m.getZoomScale(z))))
      g._move(center, z, { pinch: true, round: false })
      clearTimeout(wheelEnd)
      wheelEnd = setTimeout(() => { wheeling = false; if (map.value === m) g._moveEnd(true) }, 200)
    })
  }, { passive: false })
  m.on('zoomend', () => { zoom.value = m.getZoom() })
  m.on('moveend', () => { if ((overlay || missing.value) && sized(m)) { emit('camera', cameraOf(m.getCenter(), m.getZoom())); emitBounds() } })
  m.on('click', (e: L.LeafletMouseEvent) => {
    // 点在图钉上不算「点空白」（按实际点到的元素判断，不留状态：拖完图钉浏览器还会补一次点击）
    if ((e.originalEvent.target as Element | null)?.closest?.('.map-pin')) return
    const p = toPixel(e.latlng)
    if (!props.picking) {
      const c = e.containerPoint
      for (let i = handles.length - 1; i >= 0; i--) {
        const hit = handles[i]!.hit?.(p, { x: c.x, y: c.y })
        if (hit === 'consumed') return
        if (hit) { emit('select', hit); return }
      }
      emit('blank'); return
    }
    if (p.x < 0 || p.y < 0 || p.x > props.width || p.y > props.height) return
    emit('pick', p)
  })
  void show()
  // 容器大小变了（收放边栏、换屏宽）要告诉 Leaflet
  ro = new ResizeObserver(() => { m.invalidateSize({ animate: false }); if (waitingSize && sized(m)) void show() })
  ro.observe(host.value)
})
onBeforeUnmount(() => { seq++; ro?.disconnect(); unmountLayers(); map.value?.remove(); map.value = null })

watch(() => [props.src, props.sceneKey, props.width, props.height, props.tiles], () => void show())
watch(() => props.marker, syncPin, { deep: true })
watch(() => MAP_CANVAS_LAYERS.map((l) => l.id).join('|'), () => { if (map.value && (overlay || missing.value)) mountLayers() })
watch(() => [props.pinSelected, props.pinDraggable], syncPinState)
watch(() => props.focus?.n, () => centerOn(props.focus))

const zoomIn = () => map.value?.zoomIn(0.5)
const zoomOut = () => map.value?.zoomOut(0.5)
/** 显示用：图片 = 原图的 2^z 倍；瓦片 = 瓦片级。 */
const scaleText = (z: number) => (props.tiles ? `z${Number(z.toFixed(2))}` : `${Number((2 ** z).toFixed(2))}×`)
defineExpose({ fit, center: () => (map.value ? centerOf(map.value) : null) })
</script>

<template>
  <div class="map-leaflet" data-testid="map-canvas" :data-picking="picking ? 'true' : undefined">
    <div ref="host" class="map-leaflet map-leaflet__map" />
    <div v-if="missing" class="map-center" data-testid="map-missing">
      <div class="map-center__box">
        <div class="map-center__title">底图找不到了</div>
        <div class="map-center__hint">这张图的图片不在本机图片库里（可能清理过浏览器数据）。地图本身和楼层都还在。</div>
        <slot name="missing" />
      </div>
    </div>
    <div class="map-corner map-corner--tr">
      <div class="map-zoom">
        <button type="button" aria-label="放大" :disabled="zoom >= zoomBounds[1]" @click="zoomIn"><Icon name="plus" /></button>
        <button type="button" aria-label="缩小" :disabled="zoom <= zoomBounds[0]" @click="zoomOut"><Icon name="minus" /></button>
        <button type="button" aria-label="看全图" data-testid="map-fit" @click="fit"><Icon name="corners-out" /></button>
      </div>
    </div>
    <div class="map-corner map-corner--bl">
      <span class="map-status" data-testid="map-status"><span data-testid="map-zoom-text">{{ scaleText(zoom) }}</span><slot name="status" /></span>
    </div>
  </div>
</template>
