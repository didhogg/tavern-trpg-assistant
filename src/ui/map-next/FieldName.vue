<script setup lang="ts">
// 作者的字段名：照原件一字不改、写全；太长就在大小写交界、下划线这些地方换行，不断在一个词中间（openingTimes_openHour → openingTimes_ / openHour）。
import { computed } from 'vue'

const props = defineProps<{ name: string }>()
const parts = computed(() => props.name.split(/(?<=[\p{Ll}\p{N}])(?=\p{Lu})|(?<=[_\-./:])/u))
</script>

<template><template v-for="(p, i) in parts" :key="i"><wbr v-if="i" />{{ p }}</template></template>
