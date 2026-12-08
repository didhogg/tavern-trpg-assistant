<script setup lang="ts">
// 身高 / 体重的编辑框：数字 + 单位（单位取官方登记表）；写回一段文字（如「70 千克」，只拼字不换算）。
// 原来的文字读不懂（5'10"、约七十）时直接给文字框原样保留，点「改用数字和单位」才换。
import { computed, ref, watch } from 'vue'
import SelectField from '../kit/SelectField.vue'
import { formatMeasure, parseMeasure, type UnitChoice } from './bio-spec'

const props = defineProps<{ label: string; units: UnitChoice[] }>()
const model = defineModel<string>({ required: true })
const first = parseMeasure(model.value, props.units)
const raw = ref(first === null)
const num = ref(first?.num ?? '')
const unit = ref(first?.unit || props.units[0]?.value || '')
const out = computed(() => (raw.value ? model.value : formatMeasure(num.value, unit.value, props.units)))
watch([num, unit, raw], () => { if (!raw.value) model.value = out.value })
const toNumbers = (): void => { raw.value = false; num.value = ''; model.value = '' }
</script>

<template>
  <div class="ps-measure">
    <template v-if="!raw">
      <input v-model="num" class="trpg-input ps-measure-num" type="text" inputmode="decimal" :aria-label="`${label}的数字`" :data-testid="`ps-measure-num`" placeholder="数字">
      <SelectField v-model="unit" :label="`${label}的单位`" :options="units" data-testid="ps-measure-unit" />
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" @click="raw = true">自己写</button>
    </template>
    <template v-else>
      <input v-model="model" class="trpg-input" :aria-label="label" data-testid="ps-measure-raw">
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" @click="toNumbers">改用数字和单位</button>
    </template>
  </div>
</template>
