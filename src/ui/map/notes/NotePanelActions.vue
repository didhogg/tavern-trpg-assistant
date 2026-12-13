<script setup lang="ts">
// 左栏 [笔记] 标签栏右侧（骨架 §7.8.2）：[＋] 快捷新建一条（放最外层，原地展开、光标在标题）；[⋯] 新建文件夹 / 导入 FVTT 日志（.json，7b ⑩，U7 决定 3）。
import { ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import { reportError } from '../actions'
import { askName } from './actions'
import { notesUi } from './state'

const map = useMapStore()
async function addNote(): Promise<void> {
  try { notesUi.kind = 'all'; notesUi.tags = []; notesUi.fresh = await map.createNote({}) } catch (e) { reportError(e, '新建笔记没成功') }
}
const file = ref<HTMLInputElement | null>(null)
async function onFile(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  try { const n = await map.importFvttJournal(await f.text()); notesUi.kind = 'all'; useToastStore().success(`已导入 ${n} 条 FVTT 日志`) } catch (err) { reportError(err, '导入 FVTT 日志没成功') }
}
async function onMenu(k: string): Promise<void> {
  if (k === 'fvtt') { if (file.value) { file.value.value = ''; file.value.click() } return }
  if (k !== 'folder') return
  const name = await askName({ title: '新建文件夹', label: '文件夹名' })
  if (name) try { await map.createNoteFolder(name, null) } catch (e) { reportError(e, '新建文件夹没成功') }
}
</script>

<template>
  <span v-if="!map.readOnly" class="map-tabs__action map-notes__acts" data-testid="notes-head">
    <button class="trpg-icon-btn" type="button" aria-label="新建一条笔记" title="新建一条笔记" data-testid="notes-add-note" @click="addNote"><Icon name="plus" :size="16" /></button>
    <MoreMenu label="笔记库" :items="[{ key: 'folder', label: '新建文件夹', icon: 'folder-simple' }, { key: 'fvtt', label: '导入 FVTT 日志（.json）', icon: 'upload-simple' }]" testid="notes-more" @select="onMenu" />
    <input ref="file" type="file" accept=".json,application/json" hidden data-testid="notes-fvtt-file" @change="onFile">
  </span>
</template>
