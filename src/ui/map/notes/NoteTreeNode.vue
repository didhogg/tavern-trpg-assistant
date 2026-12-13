<script setup lang="ts">
// 左栏 [笔记] 的一层（递归）：子文件夹在前（单色文件夹图标 + 名字 + 条数 + [⋯]），笔记在后（条目卡 NoteItem，和右栏同一个）。
// 搜索 / 分流 / 筛标签时：只列有命中的文件夹（自动展开），笔记只列命中的。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import type { Note, NoteFolder } from '../../../core/map/journal'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import { reportError } from '../actions'
import { askName, confirmDeleteFolder, pickFolder } from './actions'
import NoteItem from './NoteItem.vue'
import { notesUi } from './state'

const props = defineProps<{ parent: string | null; depth: number; shown: ReadonlySet<string> | null; hitFolders: ReadonlySet<string> | null }>()
const map = useMapStore()
const ro = computed(() => map.readOnly)
const folders = computed<NoteFolder[]>(() => map.noteFolders.filter((f) => f.parent === props.parent && (!props.hitFolders || props.hitFolders.has(f.id))).sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, 'zh')))
const notes = computed<Note[]>(() => map.notes.filter((n) => n.folder === props.parent && (!props.shown || props.shown.has(n.id))).sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.name.localeCompare(b.name, 'zh')))
/** 文件夹里（含下级）有几条（筛选时只数命中的）。 */
function countIn(id: string): number {
  const ids = new Set([id])
  for (let grew = true; grew;) { grew = false; for (const f of map.noteFolders) if (f.parent && ids.has(f.parent) && !ids.has(f.id)) { ids.add(f.id); grew = true } }
  return map.notes.filter((n) => n.folder && ids.has(n.folder) && (!props.shown || props.shown.has(n.id))).length
}
const isOpen = (id: string) => !!props.hitFolders || notesUi.openFolders.has(id)
function toggle(id: string): void { if (notesUi.openFolders.has(id)) notesUi.openFolders.delete(id); else notesUi.openFolders.add(id) }
const folderMenu = [
  { key: 'note', label: '在这里新建笔记', icon: 'plus' }, { key: 'sub', label: '新建子文件夹', icon: 'folder-simple' },
  { key: 'rename', label: '改名', icon: 'pencil-simple' }, { key: 'move', label: '移到…', icon: 'arrow-elbow-down-right' }, { key: 'delete', label: '删除文件夹', icon: 'trash', danger: true },
]
async function onFolder(f: NoteFolder, k: string): Promise<void> {
  try {
    if (k === 'sub') { const n = await askName({ title: '新建子文件夹', label: '文件夹名' }); if (n) { await map.createNoteFolder(n, f.id); notesUi.openFolders.add(f.id) } }
    else if (k === 'note') { notesUi.fresh = await map.createNote({ folder: f.id }); notesUi.openFolders.add(f.id) }
    else if (k === 'rename') { const n = await askName({ title: '文件夹改名', label: '文件夹名', value: f.name }); if (n) await map.editNoteFolder(f.id, { name: n }) }
    else if (k === 'move') { const to = await pickFolder(`把「${f.name}」移到…`, f.id); if (to !== undefined) await map.editNoteFolder(f.id, { parent: to }) }
    else if (k === 'delete') await confirmDeleteFolder(f.id)
  } catch (e) { reportError(e, '文件夹操作没成功') }
}
</script>

<template>
  <template v-for="f in folders" :key="f.id">
    <div class="map-notes__trow" data-testid="notes-folder">
      <button class="map-notes__tname" type="button" :aria-expanded="isOpen(f.id)" @click="toggle(f.id)"><Icon :name="isOpen(f.id) ? 'caret-down' : 'caret-right'" :size="13" /><Icon name="folder-simple" :size="15" /><span>{{ f.name }}</span><small>{{ countIn(f.id) }}</small></button>
      <MoreMenu v-if="!ro" :label="f.name" :items="folderMenu" testid="notes-folder-menu" @select="(k) => onFolder(f, k)" />
    </div>
    <div v-if="isOpen(f.id)" class="map-notes__sub">
      <NoteTreeNode :parent="f.id" :depth="depth + 1" :shown="shown" :hit-folders="hitFolders" />
    </div>
  </template>
  <div v-if="notes.length" class="map-notes__cards">
    <NoteItem v-for="n in notes" :id="n.id" :key="n.id" :holder="null" :start-editing="notesUi.fresh === n.id" @started="notesUi.fresh = null" />
  </div>
</template>
