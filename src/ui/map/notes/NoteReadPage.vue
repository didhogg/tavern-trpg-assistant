<script setup lang="ts">
// 放大阅读 / 编辑（骨架 §7.8.1 [⋯]→放大阅读；左栏点笔记也开这页）：宽屏里整条笔记（同一个 NoteCard），底部 [移到文件夹…] [彻底删除]。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { reportError } from '../actions'
import { confirmDeleteNote, pickFolder } from './actions'
import NoteCard from './NoteCard.vue'

const props = defineProps<{ id: string }>()
const map = useMapStore()
const note = computed(() => map.noteById.get(props.id) ?? null)
const folder = computed(() => (note.value?.folder ? map.noteFolders.find((f) => f.id === note.value!.folder)?.name ?? null : null))
const fresh = computed(() => !!note.value && note.value.pages.length === 1 && (note.value.pages[0]?.entries ?? ['']).every((x) => x === ''))
async function move(): Promise<void> {
  const to = await pickFolder('移到文件夹…')
  if (to !== undefined) try { map.moveNoteTo(props.id, to) } catch (e) { reportError(e, '移动没成功') }
}
async function remove(): Promise<void> { if (await confirmDeleteNote(props.id)) useModalStore().pop() }
</script>

<template>
  <div class="map-note-read" data-testid="note-read-page">
    <template v-if="note">
      <NoteCard :id="id" full :start-editing="fresh" />
      <div v-if="!map.readOnly" class="map-note-read__foot">
        <span>📁 {{ folder ?? '最外层' }}</span>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="note-read-move" @click="move">移到文件夹…</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--danger" type="button" data-testid="note-read-delete" @click="remove">彻底删除</button>
      </div>
    </template>
    <p v-else class="map-empty">这条笔记已经删掉了</p>
  </div>
</template>
