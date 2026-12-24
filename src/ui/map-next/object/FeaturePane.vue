<script setup lang="ts">
import ObjectPane from './ObjectPane.vue'
import { useFeatureModel } from './feature'
const props = defineProps<{ featureKey: string }>(), model = useFeatureModel(props.featureKey)
</script>

<template><ObjectPane v-if="model" :model="model" /></template>
