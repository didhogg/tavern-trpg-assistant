<script setup lang="ts">
// 阵营的编辑框（背景页用；特征弹窗里同一个下拉，选项同一份 align-choices.ts）：一个框，点开就下拉、打字就匹配，也可以直接写。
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
  <TextPick v-model="model" :label="label" :options="choices" placeholder="点一下选阵营，或直接写" testid="ps-align" />
</template>
