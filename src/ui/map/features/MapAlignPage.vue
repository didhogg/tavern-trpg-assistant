<script setup lang="ts">
// 对齐数据与底图位置（P8-F3 前端②，设计 P04）：数据坐标和底图对不上时，用户明确指定怎么对（不按数值大小猜）。
//   ① 直接按底图位置：这一层的坐标就是底图像素（setSpatial coords = pixel，只改这一层）；
//   ② 按范围对齐：数据范围 ↔ 底图区域（setLevelGeorefByRanges，改这一层楼的配准，同楼层的其他数据一起用）；
//   ③ 对点校准：至少 3 组不在一条直线上的对应点，最小二乘（setLevelGeorefByPoints，交回每点偏差）。
//   在图上点选：先把弹窗收起来，点完自动回到这一页（草稿留在 alignDraft）。[清除对齐] = 去掉楼层配准、这一层回到按数据坐标。
import { computed, onMounted, reactive, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { levelsOf } from '../../../core/map/data'
import Segmented from '../../kit/Segmented.vue'
import Checkbox from '../../kit/Checkbox.vue'
import { reportError } from '../actions'
import { alignDraft, openAlign } from './align'

const props = defineProps<{ layerId: string }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const layer = computed(() => map.allLayers.find((l) => l.id === props.layerId) ?? map.removedLayers.find((l) => l.id === props.layerId) ?? null)
const scene = computed(() => (layer.value ? map.scenes.find((s) => s._id === layer.value!.scene) ?? null : null))
const level = computed(() => { const s = scene.value; if (!s) return null; const ls = levelsOf(s); return ls.find((l) => l._id === layer.value?.level) ?? ls.find((l) => l._id === map.level?._id) ?? ls[0] ?? null })
const draw = computed(() => (layer.value ? map.layerDraw(layer.value) : null))
const reason = computed(() => (draw.value?.state === 'mismatch' ? draw.value.reason : null))
const isSource = computed(() => !!map.allLayers.find((l) => l.id === props.layerId)?.caps?.coords)
const d = alignDraft(props.layerId, () => ({ mode: 'ranges', data: { minX: 0, minY: 0, maxX: 0, maxY: 0 }, px: { x: 0, y: 0, width: scene.value?.width ?? 0, height: scene.value?.height ?? 0 }, yDown: false, crs: '', points: [] }))
const draft = reactive(d)
const extent = ref<{ minX: number; minY: number; maxX: number; maxY: number } | null>(null)
async function autoFill(): Promise<void> {
  try { extent.value = await map.dataExtent([props.layerId]); if (extent.value) draft.data = { ...extent.value } ; else toast.push('info', '这一层还读不出数据范围，请手动填') } catch (e) { reportError(e, '读数据范围没成功') }
}
onMounted(() => { if (!draft.data.maxX && !draft.data.maxY) void autoFill() })
const fill = () => { draft.px = { x: 0, y: 0, width: scene.value?.width ?? 0, height: scene.value?.height ?? 0 } }
const busy = ref(false)
const residuals = ref<number[] | null>(null)
const pointsOk = computed(() => draft.points.filter((p) => p.px && Number.isFinite(p.data.x) && Number.isFinite(p.data.y)).length >= 3)
const rangesOk = computed(() => draft.data.maxX > draft.data.minX && draft.data.maxY > draft.data.minY && draft.px.width > 0 && draft.px.height > 0)
const canApply = computed(() => !busy.value && !map.readOnly && !!scene.value && !!level.value && (draft.mode === 'pixel' ? isSource.value : draft.mode === 'ranges' ? rangesOk.value : pointsOk.value))
async function apply(): Promise<void> {
  const s = scene.value, lv = level.value
  if (!s || !lv || !canApply.value) return
  busy.value = true
  try {
    if (draft.mode === 'pixel') map.setSpatial([props.layerId], { coords: 'pixel' })
    else {
      if (isSource.value) map.setSpatial([props.layerId], { coords: undefined })
      if (draft.mode === 'ranges') await map.setLevelGeorefByRanges(s._id, lv._id, draft.data, draft.px, draft.yDown, draft.crs.trim() || undefined)
      else residuals.value = await map.setLevelGeorefByPoints(s._id, lv._id, draft.points.filter((p) => p.px).map((p) => ({ px: p.px!, data: p.data })), draft.crs.trim() || undefined)
    }
    toast.push('success', '已对齐')
    if (draft.mode !== 'points') modal.close(true)
  } catch (e) { reportError(e, '对齐没成功') } finally { busy.value = false }
}
async function clear(): Promise<void> {
  const s = scene.value, lv = level.value
  if (!s || !lv) return
  try { await map.setLevelGeoref(s._id, lv._id, null); if (isSource.value) map.setSpatial([props.layerId], { coords: undefined }); toast.push('success', '已清除对齐'); residuals.value = null } catch (e) { reportError(e, '清除没成功') }
}
const addPoint = () => draft.points.push({ px: null, data: { x: NaN, y: NaN } })
/** 在图上点一个底图位置：收起弹窗 → 点画布 → 回到这一页。 */
function pickOn(i: number): void {
  if (map.current?._id !== scene.value?._id) map.open(scene.value!._id)
  modal.close(true)
  map.startPicking({ hint: `在底图上点第 ${i + 1} 个对应点的位置（Esc 取消）`, accept: (p) => { draft.points[i]!.px = { x: Math.round(p.x), y: Math.round(p.y) }; openAlign(props.layerId); return true }, cancel: () => openAlign(props.layerId) })
}
const MODES = [{ value: 'pixel', label: '直接按底图位置' }, { value: 'ranges', label: '按范围对齐' }, { value: 'points', label: '对点校准（至少 3 点）' }]
</script>

<template>
  <div v-if="layer && scene" class="map-form" data-testid="map-align">
    <p v-if="reason" class="map-wb__banner" data-tone="warn" role="status">图层「{{ layer.name }}」的坐标和底图对不上，暂时没画出来：{{ reason }}</p>
    <p class="map-pos__hint">底图：{{ scene.name }}<template v-if="level"> · {{ level.name }}</template> · {{ scene.width }}×{{ scene.height }}<template v-if="extent"> ｜ 数据范围：横 {{ extent.minX }} 到 {{ extent.maxX }}，纵 {{ extent.minY }} 到 {{ extent.maxY }}</template></p>
    <Segmented v-model="draft.mode" :options="MODES.map((m) => ({ ...m, disabled: m.value === 'pixel' && !isSource, hint: '这一层的坐标已按底图存好' }))" label="对齐方式" data-testid="map-align-mode" />
    <template v-if="draft.mode === 'pixel'">
      <p class="map-pos__hint">适合按图片尺寸生成的数据（例：奇幻地图生成器导出的）：直接把这一层的坐标当成底图上的位置来画，不影响其他图层。</p>
    </template>
    <template v-else-if="draft.mode === 'ranges'">
      <p class="map-pos__hint">把数据的边界对应到底图的一块区域。会改这一层楼的对齐，同一层楼上的其他数据也按它画。</p>
      <div class="map-form__inline">数据范围
        <label>左 <input v-model.number="draft.data.minX" class="map-input" type="number" style="width:7em"></label>
        <label>右 <input v-model.number="draft.data.maxX" class="map-input" type="number" style="width:7em"></label>
        <label>下 <input v-model.number="draft.data.minY" class="map-input" type="number" style="width:7em"></label>
        <label>上 <input v-model.number="draft.data.maxY" class="map-input" type="number" style="width:7em"></label>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-align-auto" @click="autoFill">自动填入</button>
      </div>
      <div class="map-form__inline">底图区域
        <label>左 <input v-model.number="draft.px.x" class="map-input" type="number" style="width:6em"></label>
        <label>上 <input v-model.number="draft.px.y" class="map-input" type="number" style="width:6em"></label>
        <label>宽 <input v-model.number="draft.px.width" class="map-input" type="number" style="width:6em"></label>
        <label>高 <input v-model.number="draft.px.height" class="map-input" type="number" style="width:6em"></label>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="fill">铺满整张底图</button>
      </div>
      <Checkbox v-model="draft.yDown">纵向坐标从上往下增加（和图片方向一致；经纬度地图一般不勾）</Checkbox>
      <p v-if="!rangesOk" class="map-error" role="alert">范围要右大于左、上大于下，底图区域宽高要大于 0</p>
    </template>
    <template v-else>
      <p class="map-pos__hint">在图上点至少 3 个位置，各填上它在数据里的坐标；三点不能在同一条直线上。</p>
      <table class="map-table">
        <thead><tr><th>点</th><th>底图位置</th><th>数据坐标 X</th><th>数据坐标 Y</th><th v-if="residuals">偏差</th><th /></tr></thead>
        <tbody>
          <tr v-for="(p, i) in draft.points" :key="i" data-testid="map-align-point">
            <td>#{{ i + 1 }}</td>
            <td>{{ p.px ? `${p.px.x}, ${p.px.y}` : '未选' }} <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="!!map.placeBlocker" :title="map.placeBlocker ?? undefined" @click="pickOn(i)">在图上点选</button></td>
            <td><input v-model.number="p.data.x" class="map-input" type="number" style="width:7em"></td>
            <td><input v-model.number="p.data.y" class="map-input" type="number" style="width:7em"></td>
            <td v-if="residuals">{{ residuals[i]?.toFixed(3) ?? '' }}</td>
            <td><button class="trpg-icon-btn" type="button" aria-label="删掉这一点" @click="draft.points.splice(i, 1)">×</button></td>
          </tr>
        </tbody>
      </table>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-align-add" @click="addPoint">＋ 添加一组对应点</button>
    </template>
    <label class="map-form__row"><span class="map-form__label">坐标系备注（选填）</span><input v-model="draft.crs" class="map-input" type="text" maxlength="200"></label>
    <p class="map-pos__hint">对齐只用于把数据贴到底图上，不改原始文件；暂不支持不同投影之间的换算。</p>
    <div class="map-actions">
      <button class="trpg-btn trpg-btn--quiet" type="button" :disabled="map.readOnly" data-testid="map-align-clear" @click="clear">清除对齐</button>
      <button class="trpg-btn" type="button" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canApply" data-testid="map-align-apply" @click="apply">应用对齐</button>
    </div>
  </div>
  <div v-else class="map-empty-note">这一层已经不在了。</div>
</template>
