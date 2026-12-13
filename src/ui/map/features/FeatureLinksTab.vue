<script setup lang="ts">
// 要素详情 [关联]（7b）：交给通用的关联页（relations/RelationsTab，每类一个子页签）。
import { computed } from 'vue'
import type { Holder } from '../../../core/map/relations'
import RelationsTab from '../relations/RelationsTab.vue'

const props = defineProps<{ id: string }>()
const holder = computed<Holder>(() => ({ kind: 'feature', key: props.id }))
</script>

<template>
  <RelationsTab :holder="holder" />
</template>
