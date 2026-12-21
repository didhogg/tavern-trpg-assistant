<script setup lang="ts">
// 【库】条目弹窗顶部那一条「本战役笔记 1 · 相关 3 [展开]」（P8-5E 设计 E06.3）：原资料不改；展开就是「笔记」「相关」两个页签，同一个弹窗里。
import { computed, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import { useMapStore } from '../../../stores/map'
import type { HolderRef } from '../../../core/map/refs'
import ObjectNotesTabs from './ObjectNotesTabs.vue'
import { useRelated } from './use-related'

const props = defineProps<{ holder: HolderRef; title?: string; readonly?: boolean }>()
const map = useMapStore()
const open = ref(false)
const rel = useRelated(() => props.holder)
const notes = computed(() => map.heldOf(props.holder).filter((h) => map.visibleById.has(h.note)).length)
</script>

<template>
  <div class="nt-strip" data-testid="notes-strip">
    <button class="nt-strip__bar" type="button" :aria-expanded="open" data-testid="notes-strip-toggle" @click="open = !open">
      <Icon name="file-text" :size="14" /><span>本战役笔记 {{ notes }} · 相关 {{ rel.count.value }}</span><span class="nt-strip__go">{{ open ? '收起' : '展开' }}<Icon :name="open ? 'caret-up' : 'caret-down'" :size="12" /></span>
    </button>
    <ObjectNotesTabs v-if="open" :holder="holder" :title="title" :readonly="readonly" />
  </div>
</template>
