<script setup lang="ts">
// 地图画布（P8-1）：Leaflet 简单坐标（像素，见 core/map/coords.ts）显示一张底图；缩放按钮、看全图、镜头存本机。
// 只显示：底图地址、镜头、我的位置图钉都由外面给，这里不改存档；放置模式下点图只把像素点交出去（pick）。
// 图钉（驾驶员 12-12）：点一下交出 pin-select（外面记成选中、描边高亮）；选中后可拖，松手交出 pin-move（外面写存档，写不进就弹回原处）。
// 左下胶囊：缩放倍数 + 外面按登记表塞进来的项（slot status）。
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import L from 'leaflet'
import { useAppStore } from '../../stores/app'
import { boundsOf, cameraOf, centerOf, toLatLng, toPixel } from '../../core/map/coords'
import type { MapCamera } from '../../stores/map-view'
import Icon from '../kit/Icon.vue'

const props = defineProps<{
  src: string; width: number; height: number; camera: MapCamera | null; sceneKey: string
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
const emit = defineEmits<{ camera: [value: MapCamera]; missing: []; pick: [point: { x: number; y: number }]; focused: []; 'pin-select': []; 'pin-move': [point: { x: number; y: number }]; blank: [] }>()
const app = useAppStore()
const host = ref<HTMLElement | null>(null)
const map = shallowRef<L.Map | null>(null)
const zoom = ref(0)
const zoomBounds = ref<[number, number]>([0, 0])
const missing = ref(false)
let overlay: L.ImageOverlay | null = null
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

function fit(): void {
  const m = map.value
  if (!m) return
  m.fitBounds(boundsOf(props.width, props.height), { animate: false })
}

/** 换图：先设镜头（Leaflet 有镜头之前不加图层），再放底图。 */
async function show(): Promise<void> {
  const m = map.value
  if (!m) return
  const n = ++seq
  missing.value = false
  const url = await app.svc().assets.url(props.src)
  if (n !== seq) return
  overlay?.remove(); overlay = null
  const bounds = boundsOf(props.width, props.height)
  // 最小缩放 = 整张图放得下再小两级；最大 = 原图 4 倍
  m.setMinZoom(-20)
  const fitZoom = m.getBoundsZoom(bounds, false)
  m.setMinZoom(Math.floor(fitZoom) - 2)
  m.setMaxZoom(2)
  m.setMaxBounds(bounds.pad(0.5))
  zoomBounds.value = [m.getMinZoom(), m.getMaxZoom()]
  if (props.camera) m.setView(toLatLng(props.camera.x, props.camera.y), props.camera.zoom, { animate: false })
  else fit()
  if (props.focus) centerOn(props.focus)
  syncPin()
  if (!url) { missing.value = true; emit('missing'); return }
  overlay = L.imageOverlay(url, bounds, { interactive: false }).addTo(m)
  emit('camera', cameraOf(m.getCenter(), m.getZoom()))
  overlay.once('error', () => { if (n === seq) { missing.value = true; emit('missing') } })
}

onMounted(() => {
  if (!host.value) return
  const m = L.map(host.value, { crs: L.CRS.Simple, zoomControl: false, attributionControl: false, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 120, preferCanvas: true })
  map.value = m
  m.on('zoomend', () => { zoom.value = m.getZoom() })
  m.on('moveend', () => { if (overlay || missing.value) emit('camera', cameraOf(m.getCenter(), m.getZoom())) })
  m.on('click', (e: L.LeafletMouseEvent) => {
    // 点在图钉上不算「点空白」（按实际点到的元素判断，不留状态：拖完图钉浏览器还会补一次点击）
    if ((e.originalEvent.target as Element | null)?.closest?.('.map-pin')) return
    if (!props.picking) { emit('blank'); return }
    const p = toPixel(e.latlng)
    if (p.x < 0 || p.y < 0 || p.x > props.width || p.y > props.height) return
    emit('pick', p)
  })
  void show()
  // 容器大小变了（收放边栏、换屏宽）要告诉 Leaflet
  ro = new ResizeObserver(() => m.invalidateSize({ animate: false }))
  ro.observe(host.value)
})
onBeforeUnmount(() => { seq++; ro?.disconnect(); map.value?.remove(); map.value = null })

watch(() => [props.src, props.sceneKey, props.width, props.height], () => void show())
watch(() => props.marker, syncPin, { deep: true })
watch(() => [props.pinSelected, props.pinDraggable], syncPinState)
watch(() => props.focus?.n, () => centerOn(props.focus))

const zoomIn = () => map.value?.zoomIn(0.5)
const zoomOut = () => map.value?.zoomOut(0.5)
/** 显示用：Leaflet 简单坐标里缩放级 z = 原图的 2^z 倍。 */
const scaleText = (z: number) => `${Number((2 ** z).toFixed(2))}×`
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
