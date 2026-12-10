<script setup lang="ts">
import Checkbox from '../kit/Checkbox.vue'
import { packDownloadable, packKey, packLabel, type PackItem } from './missing-packs'

/** 缺包勾选清单（读档确认页、补包窗共用，P7-7 ⑤）：默认全勾；查不出来源的自制包不能勾。 */
const props = defineProps<{ items: PackItem[]; picks: Record<string, boolean> }>()
const emit = defineEmits<{ pick: [key: string, on: boolean] }>()
const on = (d: PackItem): boolean => packDownloadable(d) && (props.picks[packKey(d)] ?? true)
</script>

<template>
  <Checkbox v-for="d in items" :key="packKey(d)" :model-value="on(d)" :disabled="!packDownloadable(d)" data-testid="missing-pack" @update:model-value="(v: boolean) => emit('pick', packKey(d), v)">{{ packLabel(d) }}<span class="lib-src">（{{ d.refs }} 项用到{{ d.labels.length ? `：${d.labels.slice(0, 2).join('、')}` : '' }}）</span></Checkbox>
</template>
