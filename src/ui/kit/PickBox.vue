<script setup lang="ts">
// 挑东西时一行前面的框：勾不了的是灰的，原因写在行尾（PickWhy）。点框是勾，不会顺带打开这一行。
import { computed } from 'vue'
import { usePickStore, type Picked } from '../../stores/pick'
import Checkbox from './Checkbox.vue'

const props = defineProps<{ pick: Picked | null; /** 这一行本身勾不了的原因（没有编号……）。 */ no?: string }>()
const store = usePickStore(), why = computed(() => props.no || (props.pick ? store.why(props.pick.key) : '勾不了'))
</script>

<template>
  <span class="pk-box" :title="why || undefined" @click.stop @dblclick.stop><Checkbox :model-value="!!pick && store.keys.has(pick.key)" :disabled="!!why" :label="`勾 ${pick?.name ?? ''}`" @update:model-value="pick && store.toggle(pick)" /></span>
</template>
