<script setup lang="ts">
// 左栏 [笔记] 头部（骨架 §7.8.3）：[＋文件夹] [＋笔记]（新的放最外层；放进文件夹用行 [⋯]）。
import { useMapStore } from '../../../stores/map'
import { reportError } from '../actions'
import { askName, openNote } from './actions'

const map = useMapStore()
async function addFolder(): Promise<void> {
  const name = await askName({ title: '新建文件夹', label: '文件夹名' })
  if (name) try { await map.createNoteFolder(name, null) } catch (e) { reportError(e, '新建文件夹没成功') }
}
async function addNote(): Promise<void> {
  try { openNote(await map.createNote({})) } catch (e) { reportError(e, '新建笔记没成功') }
}
</script>

<template>
  <div v-if="!map.readOnly" class="map-notes__top" data-testid="notes-head">
    <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="notes-add-folder" @click="addFolder">＋文件夹</button>
    <button class="trpg-btn trpg-btn--small" type="button" data-testid="notes-add-note" @click="addNote">＋笔记</button>
  </div>
</template>
