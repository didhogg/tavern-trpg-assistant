<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RestPeriod } from '../../rules/kernel/rest'
import SelectField from '../kit/SelectField.vue'

defineProps<{ available: RestPeriod[]; disabled: boolean }>()
const duration = defineModel<number>('duration', { default: 0 })
const periods = defineModel<RestPeriod[]>('periods', { required: true })
const periodNames = { dawn: '黎明', dusk: '黄昏', day: '换日' }
const units = [{ value: '1', label: '分钟' }, { value: '60', label: '小时' }, { value: '1440', label: '天' }]
const unit = ref(duration.value % 60 ? '1' : '60')
const beginning = ref('')
const dawn = ref('')
const dusk = ref('')
const minutes = (t: string): number | null => {
  const m = /^(\d{2}):(\d{2})$/.exec(t)
  return m && Number(m[1]) < 24 && Number(m[2]) < 60 ? Number(m[1]) * 60 + Number(m[2]) : null
}
const clock = computed(() => ({ dawn: minutes(dawn.value), dusk: minutes(dusk.value) }))
const canFill = (p: 'dawn' | 'dusk') => minutes(beginning.value) !== null && clock.value[p] !== null
const fromText = (e: Event) => Math.max(0, Math.round(Number((e.target as HTMLInputElement).value) * Number(unit.value)))
function setPeriod(p: RestPeriod, on: boolean) {
  periods.value = on ? [...new Set([...periods.value, p])] : periods.value.filter(x => x !== p)
}
function fill(p: 'dawn' | 'dusk') {
  const start = minutes(beginning.value), end = clock.value[p]
  if (start === null || end === null) return
  duration.value = (end + 1440 - start) % 1440 || 1440
  unit.value = duration.value % 60 ? '1' : '60'
  setPeriod(p, true)
}
</script>

<template>
  <details class="rest-section">
    <summary>本次时间 <small>{{ duration % 60 ? `${duration} 分钟` : `${duration / 60} 小时` }}<template v-if="periods.length"> · {{ periods.map(p => periodNames[p]).join('、') }}</template></small></summary>
    <div class="rest-fields">
      <label>时长 <input type="number" class="trpg-input rest-number" min="0" :step="unit === '1' ? '1' : '0.25'" :disabled="disabled" :value="duration / Number(unit)" @change="duration = fromText($event)"></label>
      <SelectField v-model="unit" label="时长单位" :disabled="disabled" :options="units" />
    </div>
    <div v-if="available.length" class="rest-fields">
      <span>本次经过</span>
      <label v-for="p in available" :key="p"><input type="checkbox" :checked="periods.includes(p)" :disabled="disabled" @change="setPeriod(p, ($event.target as HTMLInputElement).checked)">{{ periodNames[p] }}</label>
    </div>
    <div v-if="available.includes('dawn') || available.includes('dusk')" class="rest-fields rest-times">
      <label>起始时刻 <input v-model="beginning" type="time" class="trpg-input" :disabled="disabled"></label>
      <template v-if="available.includes('dawn')">
        <label>黎明 <input v-model="dawn" type="time" class="trpg-input" :disabled="disabled"></label>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="disabled || !canFill('dawn')" @click="fill('dawn')">填到下次黎明</button>
      </template>
      <template v-if="available.includes('dusk')">
        <label>黄昏 <input v-model="dusk" type="time" class="trpg-input" :disabled="disabled"></label>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="disabled || !canFill('dusk')" @click="fill('dusk')">填到下次黄昏</button>
      </template>
    </div>
    <p class="ps-drawer-note">这些时间只用于本次结算。黎明、黄昏、换日按勾选分别触发。</p>
  </details>
</template>
