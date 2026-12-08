<script setup lang="ts">
// 「写或从库里选」的输入：上面是一个文字框（直接写），下面是可搜索的下拉（边输边匹配，选中就把名字填进文字框、同时通知外面）。
// 信仰（神祇）和阵营共用；选项由外面给，这里不认识任何具体条目。
import { ref, watch } from 'vue'
import Combobox, { type ComboOption } from '../kit/Combobox.vue'

const props = defineProps<{ label: string; options: ComboOption[]; placeholder?: string; pickLabel: string; pickPlaceholder?: string; hint?: string; testid?: string }>()
const model = defineModel<string>({ required: true })
const emit = defineEmits<{ pick: [label: string] }>()
const picked = ref('')
watch(picked, (value) => {
  if (!value) return
  const hit = props.options.find((o) => o.value === value)
  if (hit) { model.value = hit.label; emit('pick', hit.label) }
  picked.value = ''
})
</script>

<template>
  <div class="ps-textpick">
    <input v-model="model" class="trpg-input" :aria-label="label" :placeholder="placeholder" :data-testid="testid ? `${testid}-input` : undefined">
    <Combobox v-if="options.length" v-model="picked" :label="pickLabel" :options="options" :placeholder="pickPlaceholder ?? '搜索…'" :data-testid="testid ? `${testid}-pick` : undefined" />
    <small v-if="hint" class="ps-text-hint">{{ hint }}</small>
  </div>
</template>
