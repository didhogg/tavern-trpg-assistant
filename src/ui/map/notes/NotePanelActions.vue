<script setup lang="ts">
// 左栏 [笔记] 标签栏右侧（骨架 §7.8.2）：[＋] 快捷新建一条（放最外层，原地展开、光标在标题）；[⋯] 新建文件夹（7b 再加「导入 FVTT 日志」）。
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import { reportError } from '../actions'
import { askName } from './actions'
import { notesUi } from './state'

const map = useMapStore()
async function addNote(): Promise<void> {
  try { notesUi.kind = 'all'; notesUi.tags = []; notesUi.fresh = await map.createNote({}) } catch (e) { reportError(e, '新建笔记没成功') }
}
async function onMenu(k: string): Promise<void> {
  if (k !== 'folder') return
  const name = await askName({ title: '新建文件夹', label: '文件夹名' })
  if (name) try { await map.createNoteFolder(name, null) } catch (e) { reportError(e, '新建文件夹没成功') }
}
</script>

<template>
  <span v-if="!map.readOnly" class="map-tabs__action map-notes__acts" data-testid="notes-head">
    <button class="trpg-icon-btn" type="button" aria-label="新建一条笔记" title="新建一条笔记" data-testid="notes-add-note" @click="addNote"><Icon name="plus" :size="16" /></button>
    <MoreMenu label="笔记库" :items="[{ key: 'folder', label: '新建文件夹', icon: 'folder-simple' }]" testid="notes-more" @select="onMenu" />
  </span>
</template>
