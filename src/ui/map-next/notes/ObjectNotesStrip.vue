<script setup lang="ts">
// 【库】条目弹窗顶部那一条「本战役笔记 1 [展开]」（P8-5E 设计 E06.3）：原资料不改；关联在下面那排页签里。
import { computed, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import { useMapStore } from '../../../stores/map'
import type { HolderRef } from '../../../core/map/refs'
import MoreMenu from '../../kit/MoreMenu.vue'
import { ADD_NOTE, useAddNote } from '../object/add-note'
import NotesPane from '../object/NotesPane.vue'

const props = defineProps<{ holder: HolderRef; title?: string; readonly?: boolean }>()
const map = useMapStore()
const open = ref(false), add = useAddNote(() => props.holder, () => props.title ?? '')
const notes = computed(() => map.heldOf(props.holder).filter((h) => map.visibleById.has(h.note)).length)
</script>

<template>
  <div class="nt-strip" data-testid="notes-strip">
    <button class="nt-strip__bar" type="button" :aria-expanded="open" data-testid="notes-strip-toggle" @click="open = !open">
      <Icon name="file-text" :size="14" /><span>本战役笔记 {{ notes }}</span><span class="nt-strip__go">{{ open ? '收起' : '展开' }}<Icon :name="open ? 'caret-up' : 'caret-down'" :size="12" /></span>
    </button>
    <MoreMenu v-if="open && !readonly && !map.readOnly" label="笔记" text="＋ 笔记" :items="ADD_NOTE" testid="notes-add" @select="add" />
    <NotesPane v-if="open" :holder="holder" :title="title ?? ''" :readonly="readonly" />
  </div>
</template>
