<script setup lang="ts">
// 地图画布（P8-1）：Leaflet 简单坐标（像素，见 core/map/coords.ts）显示一张底图；缩放按钮、看全图、镜头存本机。
// 只显示：底图地址和镜头都由外面给，这里不改存档。
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import L from 'leaflet'
import { useAppStore } from '../../stores/app'
import { boundsOf, cameraOf, centerOf, toLatLng } from '../../core/map/coords'
import type { MapCamera } from '../../stores/map-view'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ src: string; width: number; height: number; camera: MapCamera | null; sceneKey: string }>()
const emit = defineEmits<{ camera: [value: MapCamera]; missing: [] }>()
const app = useAppStore()
const host = ref<HTMLElement | null>(null)
const map = shallowRef<L.Map | null>(null)
const zoom = ref(0)
const zoomBounds = ref<[number, number]>([0, 0])
const missing = ref(false)
let overlay: L.ImageOverlay | null = null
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
  void show()
  // 容器大小变了（收放边栏、换屏宽）要告诉 Leaflet
  ro = new ResizeObserver(() => m.invalidateSize({ animate: false }))
  ro.observe(host.value)
})
onBeforeUnmount(() => { seq++; ro?.disconnect(); map.value?.remove(); map.value = null })

watch(() => [props.src, props.sceneKey, props.width, props.height], () => void show())

const zoomIn = () => map.value?.zoomIn(0.5)
const zoomOut = () => map.value?.zoomOut(0.5)
/** 显示用：Leaflet 简单坐标里缩放级 z = 原图的 2^z 倍。 */
const scaleText = (z: number) => `${Number((2 ** z).toFixed(2))}×`
defineExpose({ fit, center: () => (map.value ? centerOf(map.value) : null) })
</script>

<template>
  <div class="map-leaflet" data-testid="map-canvas">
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
      <span class="map-status" data-testid="map-zoom-text">{{ scaleText(zoom) }}</span>
    </div>
  </div>
</template>
