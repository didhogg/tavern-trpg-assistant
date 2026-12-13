<script setup lang="ts">
// 左栏 [笔记] 的一层（递归）：子文件夹在前、笔记在后；文件夹行 [⋯]（＋子文件夹 / ＋笔记 / 改名 / 移到… / 删除），笔记行 [⋯]（放大阅读 / 移到文件夹… / 彻底删除）。
// 搜索或筛标签时：只列有命中的文件夹（自动展开），笔记只列命中的。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import type { Note, NoteFolder } from '../../../core/map/journal'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import { reportError } from '../actions'
import { askName, confirmDeleteFolder, confirmDeleteNote, openNote, pickFolder } from './actions'
import { notesUi } from './state'

const props = defineProps<{ parent: string | null; depth: number; shown: ReadonlySet<string> | null; hitFolders: ReadonlySet<string> | null }>()
const map = useMapStore()
const ro = computed(() => map.readOnly)
const folders = computed<NoteFolder[]>(() => map.noteFolders.filter((f) => f.parent === props.parent && (!props.hitFolders || props.hitFolders.has(f.id))).sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, 'zh')))
const notes = computed<Note[]>(() => map.notes.filter((n) => n.folder === props.parent && (!props.shown || props.shown.has(n.id))).sort((a, b) => a.name.localeCompare(b.name, 'zh')))
const isOpen = (id: string) => !!props.hitFolders || notesUi.openFolders.has(id)
function toggle(id: string): void { if (notesUi.openFolders.has(id)) notesUi.openFolders.delete(id); else notesUi.openFolders.add(id) }
const pad = computed(() => ({ paddingLeft: `${8 + props.depth * 14}px` }))
const folderMenu = [
  { key: 'sub', label: '＋子文件夹' }, { key: 'note', label: '＋笔记' }, { key: 'rename', label: '改名' }, { key: 'move', label: '移到…' }, { key: 'delete', label: '删除文件夹', danger: true },
]
const noteMenu = [{ key: 'read', label: '🔍 放大阅读 / 编辑' }, { key: 'move', label: '📁 移到文件夹…' }, { key: 'delete', label: '🗑 彻底删除', danger: true }]
async function onFolder(f: NoteFolder, k: string): Promise<void> {
  try {
    if (k === 'sub') { const n = await askName({ title: '新建子文件夹', label: '文件夹名' }); if (n) { await map.createNoteFolder(n, f.id); notesUi.openFolders.add(f.id) } }
    else if (k === 'note') { const id = await map.createNote({ folder: f.id }); notesUi.openFolders.add(f.id); openNote(id) }
    else if (k === 'rename') { const n = await askName({ title: '文件夹改名', label: '文件夹名', value: f.name }); if (n) await map.editNoteFolder(f.id, { name: n }) }
    else if (k === 'move') { const to = await pickFolder(`把「${f.name}」移到…`, f.id); if (to !== undefined) await map.editNoteFolder(f.id, { parent: to }) }
    else if (k === 'delete') await confirmDeleteFolder(f.id)
  } catch (e) { reportError(e, '文件夹操作没成功') }
}
async function onNote(n: Note, k: string): Promise<void> {
  try {
    if (k === 'read') openNote(n.id)
    else if (k === 'move') { const to = await pickFolder(`把「${n.name || '笔记'}」移到…`); if (to !== undefined) map.moveNoteTo(n.id, to) }
    else if (k === 'delete') await confirmDeleteNote(n.id)
  } catch (e) { reportError(e, '笔记操作没成功') }
}
</script>

<template>
  <template v-for="f in folders" :key="f.id">
    <div class="map-notes__trow" :style="pad" data-testid="notes-folder">
      <button class="map-notes__tname" type="button" :aria-expanded="isOpen(f.id)" @click="toggle(f.id)"><Icon :name="isOpen(f.id) ? 'caret-down' : 'caret-right'" :size="13" /><Icon name="folder-simple" :size="15" />{{ f.name }}</button>
      <MoreMenu v-if="!ro" :label="f.name" :items="folderMenu" testid="notes-folder-menu" @select="(k) => onFolder(f, k)" />
    </div>
    <NoteTreeNode v-if="isOpen(f.id)" :parent="f.id" :depth="depth + 1" :shown="shown" :hit-folders="hitFolders" />
  </template>
  <div v-for="n in notes" :key="n.id" class="map-notes__trow" :style="pad" data-testid="notes-row">
    <button class="map-notes__tname" type="button" @click="openNote(n.id)"><Icon name="scroll" :size="15" />{{ n.name || '（无标题）' }}<small v-for="t in n.tags.slice(0, 2)" :key="t">#{{ t }}</small></button>
    <MoreMenu v-if="!ro" :label="n.name || '笔记'" :items="noteMenu" testid="notes-row-menu" @select="(k) => onNote(n, k)" />
  </div>
</template>
