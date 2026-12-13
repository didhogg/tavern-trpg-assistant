<script setup lang="ts">
// 地图编辑 · [关联]：和实体 [关联] 同一套子页签（相关地点 / 绑定库内容 / 网页链接 / 参考图）。
import { computed } from 'vue'
import type { Holder } from '../../../core/map/relations'
import RelationsTab from '../relations/RelationsTab.vue'

const props = defineProps<{ id: string }>()
const holder = computed<Holder>(() => ({ kind: 'scene', id: props.id }))
</script>

<template>
  <RelationsTab :holder="holder" />
</template>
