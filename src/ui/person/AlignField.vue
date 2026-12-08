<script setup lang="ts">
// 阵营的编辑框（背景页用；特征弹窗里同一个下拉，选项同一份 align-choices.ts）：直接写，或从库里的阵营里搜一个。
import { computed } from 'vue'
import TextPick from './TextPick.vue'
import { alignChoices } from './align-choices'
import { useTraitOptions } from './trait-options'

defineProps<{ label: string }>()
const model = defineModel<string>({ required: true })
const { options } = useTraitOptions()
const choices = computed(() => alignChoices(options.value?.align ?? {}))
</script>

<template>
  <TextPick v-model="model" :label="label" :options="choices" placeholder="写一个阵营，或从下拉里选" pick-label="从库里选阵营" pick-placeholder="搜阵营，如 守序善良…" testid="ps-align" />
</template>
