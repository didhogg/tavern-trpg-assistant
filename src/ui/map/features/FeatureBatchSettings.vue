<script setup lang="ts">
// 批量设置图层（P8-F3 前端②，设计 P03-B / M06）：先选层，每项默认「保持不变」，只改动了的项一次写进（setSpatial）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import Checkbox from '../../kit/Checkbox.vue'
import Segmented from '../../kit/Segmented.vue'
import { reportError } from '../actions'
import { drawableLayer } from './layer-info'

const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const layers = computed(() => map.sceneLayers.filter(drawableLayer))
const picked = ref(new Set<string>())
const toggle = (id: string, on: boolean) => { const s = new Set(picked.value); if (on) s.add(id); else s.delete(id); picked.value = s }
const nearby = ref<'keep' | 'on' | 'off' | 'reset'>('keep')
const coords = ref<'keep' | 'data' | 'pixel'>('keep')
const nameField = ref('')
const chosen = computed(() => layers.value.filter((l) => picked.value.has(l.id)))
const hasLegacy = computed(() => chosen.value.some((l) => !l.caps?.coords))
const changed = computed(() => nearby.value !== 'keep' || coords.value !== 'keep' || !!nameField.value.trim())
function apply(): void {
  const ids = chosen.value.map((l) => l.id)
  if (!ids.length || !changed.value) return
  try {
    const patch: Parameters<typeof map.setSpatial>[1] = {}
    if (nearby.value !== 'keep') patch.nearby = nearby.value === 'reset' ? undefined : nearby.value === 'on'
    if (nameField.value.trim()) patch.name = nameField.value.trim()
    if (Object.keys(patch).length || nearby.value === 'reset') map.setSpatial(ids, patch)
    if (coords.value !== 'keep') map.setSpatial(chosen.value.filter((l) => l.caps?.coords).map((l) => l.id), { coords: coords.value === 'pixel' ? 'pixel' : undefined })
    toast.push('success', `已改 ${ids.length} 层`)
    modal.close(true)
  } catch (e) { reportError(e, '批量设置没成功') }
}
</script>

<template>
  <div class="map-form" data-testid="map-batch-settings">
    <div class="map-form__inline">
      <span class="map-form__label">作用范围：本图可显示的图层（{{ layers.length }}）· 已选 {{ picked.size }} 层</span>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="picked = new Set(layers.map((l) => l.id))">全选</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="picked = new Set()">清空</button>
    </div>
    <div class="map-batch-pick">
      <Checkbox v-for="l in layers" :key="l.id" :model-value="picked.has(l.id)" :label="`选「${l.name}」`" data-testid="map-batch-layer" @update:model-value="toggle(l.id, $event)">{{ l.name }}</Checkbox>
    </div>
    <p class="map-pos__hint">下面的设置只改已选的层；选「保持不变」的项不动各层原来的设置。</p>
    <div class="map-form__row"><span class="map-form__label">在「附近」列表里出现</span><Segmented v-model="nearby" :options="[{ value: 'keep', label: '保持不变' }, { value: 'on', label: '出现' }, { value: 'off', label: '不出现' }, { value: 'reset', label: '恢复默认' }]" label="附近" data-testid="map-batch-nearby" /></div>
    <div class="map-form__row"><span class="map-form__label">坐标怎么对到底图上（只改导入的数据层{{ hasLegacy ? '；有的层坐标已按底图存好，不改' : '' }}）</span><Segmented v-model="coords" :options="[{ value: 'keep', label: '保持不变' }, { value: 'data', label: '按数据坐标' }, { value: 'pixel', label: '直接按底图位置' }]" label="坐标" /></div>
    <label class="map-form__row"><span class="map-form__label">显示名字用哪一列（留空 = 保持不变）</span><input v-model="nameField" class="map-input" type="text" maxlength="80" placeholder="例：name_zh"></label>
    <div class="map-actions">
      <button class="trpg-btn" type="button" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="map.readOnly || !picked.size || !changed" data-testid="map-batch-apply" @click="apply">应用到 {{ picked.size }} 层</button>
    </div>
  </div>
</template>
