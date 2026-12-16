<script setup lang="ts">
// 画布宿主（P8-3 1B-①）：把当前图当前层的「图片底图」画出来，可拖动、缩放、适应窗口，记住镜头。
// 只负责图片底图这一种；仅数据 / 楼层条 / 工具 / 图钉等是后面的小单元。图的像素坐标 x 向右、y 向下；Leaflet 简单坐标系 y 向上，这里统一用 [-y, x]。
import L from 'leaflet'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { LevelData, SceneData } from '../../core/map/data'
import { useAppStore } from '../../stores/app'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ scene: SceneData; level: LevelData }>()
const emit = defineEmits<{ zoom: [state: { factor: number; canIn: boolean; canOut: boolean }]; phase: [p: Phase] }>()
type Phase = 'loading' | 'ready' | 'file-missing' | 'net-failed'

const map = useMapStore()
const app = useAppStore()
const host = ref<HTMLElement | null>(null)
const phase = ref<Phase>('loading')
const slow = ref(false)
const reasons = ref<string[]>([])
let lf: L.Map | null = null
let overlay: L.ImageOverlay | null = null
let objectUrl: string | null = null
let slowTimer: ReturnType<typeof setTimeout> | undefined
let saveTimer: ReturnType<typeof setTimeout> | undefined
let ro: ResizeObserver | undefined
/** 每次开始取图 +1；晚到的旧响应看到编号不对就丢弃（快切别的图时不能覆盖新图）。 */
let token = 0

const sceneId = computed(() => props.scene._id)
const size = computed(() => ({ w: props.scene.width ?? 0, h: props.scene.height ?? 0 }))
const kept = computed(() => map.sceneLayers.reduce((n, l) => n + l.features.length, 0))
const MARGIN = 24

const toLatLng = (x: number, y: number): L.LatLngExpression => [-y, x]
const boundsOf = (w: number, h: number): L.LatLngBounds => L.latLngBounds([-h, 0], [0, w])

function report(): void {
  if (!lf) return
  emit('zoom', { factor: 2 ** lf.getZoom(), canIn: lf.getZoom() < lf.getMaxZoom() - 1e-6, canOut: lf.getZoom() > lf.getMinZoom() + 1e-6 })
}
function saveCamera(): void {
  if (!lf || phase.value !== 'ready') return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    const c = lf!.getCenter(); const local = map.local
    if (local) local.cameras[sceneId.value] = { x: Math.round(c.lng * 100) / 100, y: Math.round(-c.lat * 100) / 100, zoom: Math.round(lf!.getZoom() * 1000) / 1000 }
  }, 250)
}
function fit(animate = true): void { if (lf && size.value.w) lf.fitBounds(boundsOf(size.value.w, size.value.h), { padding: [MARGIN, MARGIN], animate }) }
function zoomIn(): void { lf?.zoomIn(0.5) }
function zoomOut(): void { lf?.zoomOut(0.5) }
defineExpose({ zoomIn, zoomOut, fit })

function setPhase(p: Phase): void { phase.value = p; emit('phase', p) }

async function show(url: string, w: number, h: number): Promise<void> {
  if (!lf) return
  lf.invalidateSize({ animate: false }) // 先让地图认到容器真实尺寸，再算适应窗口
  overlay?.remove()
  overlay = L.imageOverlay(url, boundsOf(w, h), { interactive: false }).addTo(lf)
  const fitZoom = lf.getBoundsZoom(boundsOf(w, h), false, L.point(MARGIN * 2, MARGIN * 2))
  lf.setMinZoom(fitZoom - 3)
  lf.setMaxZoom(fitZoom + 7)
  lf.setMaxBounds(boundsOf(w, h).pad(1))
  const cam = map.local?.cameras[sceneId.value]
  if (cam && Number.isFinite(cam.zoom)) lf.setView(toLatLng(cam.x, cam.y), Math.min(lf.getMaxZoom(), Math.max(lf.getMinZoom(), cam.zoom)), { animate: false })
  else fit(false)
  report()
}

async function load(): Promise<void> {
  const mine = ++token
  setPhase('loading'); slow.value = false
  clearTimeout(slowTimer)
  slowTimer = setTimeout(() => { if (mine === token) slow.value = true }, 300)
  try {
    const r = await map.levelImage(sceneId.value, props.level._id)
    if (mine !== token) return
    let url: string | null = null
    if (r.state === 'asset') url = await app.svc().assets.url(r.src)
    else if (r.state === 'cached' || r.state === 'fetched') { if (objectUrl) URL.revokeObjectURL(objectUrl); objectUrl = URL.createObjectURL(r.blob); url = objectUrl }
    else if (r.state === 'missing') { reasons.value = r.reasons; clearTimeout(slowTimer); setPhase('net-failed'); return }
    if (mine !== token) return
    clearTimeout(slowTimer); slow.value = false
    if (!url) { setPhase('file-missing'); return }
    let { w, h } = size.value
    if (!w || !h) { const im = new Image(); im.src = url; await im.decode().catch(() => undefined); w = im.naturalWidth; h = im.naturalHeight }
    if (mine !== token) return
    if (!w || !h) { setPhase('file-missing'); return }
    setPhase('ready')
    await show(url, w, h)
  } catch (e) {
    if (mine !== token) return
    clearTimeout(slowTimer); slow.value = false
    reasons.value = [e instanceof Error ? e.message : String(e)]
    setPhase('net-failed')
  }
}

onMounted(() => {
  if (!host.value) return
  lf = L.map(host.value, { crs: L.CRS.Simple, zoomControl: false, attributionControl: false, zoomSnap: 0, zoomDelta: 0.5, minZoom: -20, maxZoom: 20, // 先放宽上下限，适应窗口的缩放级才不会被默认的 0 截住
    wheelPxPerZoomLevel: 140, maxBoundsViscosity: 0.85, doubleClickZoom: true, preferCanvas: true })
  lf.setView([0, 0], 0)
  lf.on('zoom', report)
  lf.on('moveend zoomend', () => { report(); saveCamera() })
  ro = new ResizeObserver(() => { lf?.invalidateSize({ animate: false }); report() })
  ro.observe(host.value)
  void load()
})
watch(() => props.level._id, () => { void load() })
onBeforeUnmount(() => { token++; clearTimeout(slowTimer); clearTimeout(saveTimer); ro?.disconnect(); lf?.remove(); lf = null; if (objectUrl) URL.revokeObjectURL(objectUrl) })
</script>

<template>
  <div class="mn-canvas" :data-phase="phase" :data-scene="sceneId" data-testid="map-canvas">
    <div ref="host" class="mn-canvas__leaflet" />
    <div v-if="phase === 'loading' && slow" class="mn-canvas__loading" role="status" data-testid="map-canvas-loading"><span class="mn-spin" aria-hidden="true" />正在加载地图底图…</div>
    <div v-if="phase === 'file-missing' || phase === 'net-failed'" class="mn-canvas__fail" data-testid="map-canvas-fail" :data-kind="phase">
      <div class="mn-card is-static">
        <Icon name="warning" :size="24" />
        <strong>{{ phase === 'file-missing' ? '底图文件找不到或已损坏' : '底图加载失败' }}</strong>
        <span>{{ phase === 'net-failed' ? '网络已断开或地址暂不可访问' : '请检查文件是否仍在本机' }}{{ kept ? `（本图已存的 ${kept} 个地点与笔记完好）` : '' }}</span>
        <button v-if="phase === 'net-failed'" class="trpg-btn" type="button" data-testid="map-canvas-retry" @click="load">重试加载</button>
      </div>
    </div>
  </div>
</template>
