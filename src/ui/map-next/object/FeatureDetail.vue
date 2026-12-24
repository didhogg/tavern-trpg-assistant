<script setup lang="ts">
// 数据表里看一条：和右栏【详情】同一块，不带名字那一段和页签。
import DetailPane from './DetailPane.vue'
import { useFeatureModel } from './feature'
const props = defineProps<{ featureKey: string }>(), model = useFeatureModel(props.featureKey)
defineEmits<{ edited: [] }>()
</script>

<template><DetailPane v-if="model" :model="model" plain @edited="$emit('edited')" /></template>
