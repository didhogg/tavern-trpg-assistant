<script setup lang="ts">
// 图块的「位置与尺寸」单页（5D 设计 §7.2，右栏原地换页）：中心 X Y、大小 W H、旋转。单位：网格已校准 = 格，没校准 = 像素。
//   每一格 Enter / 失焦生效（一次写入、一步撤销），Esc 还原这一格；非数字 / 不是正数标红写原因、不写。
import { computed, ref, watch } from 'vue'
import { centerOf } from '../../core/map/tile-edit'
import { useMapStore } from '../../stores/map'
import { useTileTools } from './tile-tools'

const props = defineProps<{ tileId: string }>()
const emit = defineEmits<{ back: [] }>()
const map = useMapStore()
const tt = useTileTools()
const tile = computed(() => map.sceneTiles.find((t) => t.id === props.tileId) ?? null)
const cell = computed(() => map.cellPx)
const k = computed(() => cell.value ?? 1)
const fmt = (v: number): string => String(Math.round((v / k.value) * 100) / 100)
type Key = 'x' | 'y' | 'w' | 'h' | 'rot'
const vals = ref<Record<Key, string>>({ x: '', y: '', w: '', h: '', rot: '' })
const err = ref('')
const reset = (): void => {
  const t = tile.value
  if (!t) return
  const [cx, cy] = centerOf(t)
  vals.value = { x: fmt(cx), y: fmt(cy), w: fmt(t.width), h: fmt(t.height), rot: String(t.rotation) }
  err.value = ''
}
watch([tile, cell], reset, { immediate: true })
const blocked = computed(() => (map.readOnly ? '只读窗口不能修改' : !tile.value ? '这个图块现在找不到' : ''))

async function commit(key: Key): Promise<void> {
  const t = tile.value
  if (!t || blocked.value) return
  const n = Number(vals.value[key])
  if (vals.value[key].trim() === '' || !Number.isFinite(n)) { err.value = '请填数字'; return }
  if ((key === 'w' || key === 'h') && !(n > 0)) { err.value = '大小要大于 0'; return }
  err.value = ''
  const [cx, cy] = centerOf(t)
  const same = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6
  if (key === 'x') { if (!same(n * k.value, cx)) await tt.setCentre(n * k.value, cy) }
  else if (key === 'y') { if (!same(n * k.value, cy)) await tt.setCentre(cx, n * k.value) }
  else if (key === 'w') { if (!same(n * k.value, t.width)) await tt.setSizeOf(n * k.value, t.height) }
  else if (key === 'h') { if (!same(n * k.value, t.height)) await tt.setSizeOf(t.width, n * k.value) }
  else if (!same(n, t.rotation)) await tt.setRot(n)
  reset()
}
function onKey(e: KeyboardEvent, key: Key): void {
  if (e.key === 'Enter') { e.preventDefault(); void commit(key); (e.target as HTMLElement).blur() }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); reset(); (e.target as HTMLElement).blur() }
}
</script>

<template>
  <section class="mn-detail mn-pos" data-testid="map-tilepos-page">
    <div class="mn-detail__bar">
      <button class="trpg-btn mn-small" type="button" data-testid="map-tilepos-back" @click="emit('back')">‹ 详情</button>
      <strong class="mn-detail__name">位置与尺寸</strong>
    </div>
    <p v-if="blocked" class="trpg-field__hint" data-testid="map-tilepos-blocked">{{ blocked }}</p>
    <dl class="mn-detail__rows">
      <div class="mn-detail__row"><dt>单位</dt><dd>{{ cell ? '格（网格已校准）' : '像素' }}</dd></div>
      <div class="mn-detail__row"><dt>中心</dt><dd class="mn-pos__xy">
        <label>X <input v-model="vals.x" class="trpg-input mn-pos__in" inputmode="decimal" :disabled="!!blocked" aria-label="中心 X" data-testid="map-tilepos-x" @keydown="onKey($event, 'x')" @blur="commit('x')"></label>
        <label>Y <input v-model="vals.y" class="trpg-input mn-pos__in" inputmode="decimal" :disabled="!!blocked" aria-label="中心 Y" data-testid="map-tilepos-y" @keydown="onKey($event, 'y')" @blur="commit('y')"></label>
      </dd></div>
      <div class="mn-detail__row"><dt>大小</dt><dd class="mn-pos__xy">
        <label>宽 <input v-model="vals.w" class="trpg-input mn-pos__in" inputmode="decimal" :disabled="!!blocked" aria-label="宽" data-testid="map-tilepos-w" @keydown="onKey($event, 'w')" @blur="commit('w')"></label>
        <label>高 <input v-model="vals.h" class="trpg-input mn-pos__in" inputmode="decimal" :disabled="!!blocked" aria-label="高" data-testid="map-tilepos-h" @keydown="onKey($event, 'h')" @blur="commit('h')"></label>
      </dd></div>
      <div class="mn-detail__row"><dt>旋转</dt><dd class="mn-pos__xy">
        <label><input v-model="vals.rot" class="trpg-input mn-pos__in" inputmode="decimal" :disabled="!!blocked" aria-label="旋转角度" data-testid="map-tilepos-rot" @keydown="onKey($event, 'rot')" @blur="commit('rot')"> °</label>
      </dd></div>
    </dl>
    <p v-if="err" class="trpg-field__err" role="alert" data-testid="map-tilepos-err">{{ err }}</p>
    <p v-if="!blocked" class="trpg-field__hint">改中心 = 整件平移；改大小、旋转都绕图块中心，不改叠放。</p>
  </section>
</template>
