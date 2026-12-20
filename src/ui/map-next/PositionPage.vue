<script setup lang="ts">
// 「位置与尺寸」单页（5D 设计 §7.2，右栏原地换页）：点 = 位置 X Y；线、面 = 整体中心，改它 = 整体平移（顶点精确值以后拓展）。
//   单位：网格已校准 = 格；没校准 = 像素。Enter / 失焦生效（一次写入、一步撤销），Esc 还原这一格；非数字 / 超出地图范围：格子标红写原因、不写。
//   坐标对不回原图（这一层的坐标换不回去）= 整页只读，顶部写原因（设计 §5.3）。
import { computed, ref, watch } from 'vue'
import type { Geometry } from 'geojson'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import { useMapTools } from './tools'
import { pxShape, shifted } from './tool-select'

const props = defineProps<{ featureKey: string }>()
const emit = defineEmits<{ back: [] }>()
const map = useMapStore()
const tools = useMapTools()
const toast = useToastStore()

const frame = computed(() => tools.selFrame(props.featureKey))
/** 对象在场景像素里的位置：点 = 它自己；线、面 = 外框中心。 */
const centre = computed<{ x: number; y: number } | null>(() => {
  const f = frame.value
  if (!f) return null
  const parts = pxShape(f.geometry, f.toPx).parts.flat()
  if (!parts.length) return null
  const xs = parts.map((p) => p.x), ys = parts.map((p) => p.y)
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
})
/** 经纬度图层（设计 §7.2「经纬度图层写经纬度」）：位置按层自己的经度 / 纬度显示和输入，换算由图层的坐标换算负责，用户不手算。 */
const geo = computed(() => map.featureAt(props.featureKey)?.layer.space === 'lnglat')
const cell = computed(() => (geo.value ? null : map.cellPx))
const unit = computed(() => (geo.value ? '经纬度' : cell.value ? '格' : '像素'))
const k = computed(() => cell.value ?? 1)
const isPoint = computed(() => { const t = frame.value?.geometry.type; return t === 'Point' })
const fmt = (v: number): string => String(Math.round((v / k.value) * 100) / 100)
const x = ref(''), y = ref('')
const err = ref('')
/** 显示用：经纬度 = 把场景像素换回图层的经度 / 纬度（保留 6 位小数 ≈ 0.1 米）。 */
const show = (c: { x: number; y: number }): [string, string] => {
  if (geo.value && frame.value?.fromPx) { const [lng, lat] = frame.value.fromPx(c.x, c.y); return [String(Math.round(lng * 1e6) / 1e6), String(Math.round(lat * 1e6) / 1e6)] }
  return [fmt(c.x), fmt(c.y)]
}
const reset = (): void => { const c = centre.value; [x.value, y.value] = c ? show(c) : ['', '']; err.value = '' }
watch([centre, cell, geo], reset, { immediate: true })
const blocked = computed(() => (map.readOnly ? '只读窗口不能修改' : !frame.value ? '这个对象现在找不到' : !frame.value.fromPx ? '坐标对不回原图，暂时不能移动' : ''))

function commit(): void {
  const f = frame.value, c = centre.value
  if (!f || !c || !f.fromPx || blocked.value) return
  const nx = Number(x.value), ny = Number(y.value)
  if (x.value.trim() === '' || y.value.trim() === '' || !Number.isFinite(nx) || !Number.isFinite(ny)) { err.value = '请填数字'; return }
  const w = map.current?.width ?? 0, h = map.current?.height ?? 0
  if (geo.value && (nx < -180 || nx > 180 || ny < -90 || ny > 90)) { err.value = '经度要在 -180 到 180，纬度要在 -90 到 90'; return }
  const [px, py] = geo.value ? f.toPx(nx, ny) : [nx * k.value, ny * k.value]
  if (!Number.isFinite(px) || !Number.isFinite(py)) { err.value = '这个经纬度换算不到这张图上'; return }
  // 目标不能跑到地图外面去；但对象本来就在地图外（作者把图例放在图的边上）时不拦，免得它永远挪不回来
  const inside = (a: number, b: number): boolean => a >= 0 && b >= 0 && a <= w && b <= h
  if (w && h && inside(c.x, c.y) && !inside(px, py)) { err.value = geo.value ? '这个经纬度落在这张图的范围外' : `超出地图范围（0 到 ${fmt(w)} × 0 到 ${fmt(h)} ${unit.value}）`; return }
  err.value = ''
  if (Math.abs(px - c.x) < 1e-6 && Math.abs(py - c.y) < 1e-6) return
  try {
    const g: Geometry = shifted(f.geometry, px - c.x, py - c.y, f.toPx, f.fromPx)
    const r = map.reshapeFeature(props.featureKey, g)
    for (const n of r.notes) toast.push('info', n)
  } catch (e) { err.value = e instanceof Error ? e.message : String(e); reset() }
}
function onKey(e: KeyboardEvent): void {
  if (e.key === 'Enter') { e.preventDefault(); commit(); (e.target as HTMLElement).blur() }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); reset(); (e.target as HTMLElement).blur() }
}
</script>

<template>
  <section class="mn-detail mn-pos" data-testid="map-pos-page">
    <div class="mn-detail__bar">
      <button class="trpg-btn mn-small" type="button" data-testid="map-pos-back" @click="emit('back')">‹ 详情</button>
      <strong class="mn-detail__name">位置与尺寸</strong>
    </div>
    <p v-if="blocked" class="trpg-field__hint" data-testid="map-pos-blocked">{{ blocked }}</p>
    <dl class="mn-detail__rows">
      <div class="mn-detail__row"><dt>单位</dt><dd data-testid="map-pos-unit">{{ geo ? '经纬度（经度 X、纬度 Y）' : cell ? '格（网格已校准）' : '像素' }}</dd></div>
      <div class="mn-detail__row">
<dt>{{ isPoint ? '位置' : '中心' }}</dt><dd class="mn-pos__xy">
        <label>X <input v-model="x" class="trpg-input mn-pos__in" inputmode="decimal" :disabled="!!blocked" aria-label="X" data-testid="map-pos-x" @keydown="onKey" @blur="commit"></label>
        <label>Y <input v-model="y" class="trpg-input mn-pos__in" inputmode="decimal" :disabled="!!blocked" aria-label="Y" data-testid="map-pos-y" @keydown="onKey" @blur="commit"></label>
      </dd>
</div>
    </dl>
    <p v-if="err" class="trpg-field__err" role="alert" data-testid="map-pos-err">{{ err }}</p>
    <p v-if="!isPoint && !blocked" class="trpg-field__hint">改中心 = 整体平移；顶点的精确位置以后再做。</p>
  </section>
</template>
