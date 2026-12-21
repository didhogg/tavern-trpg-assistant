<script setup lang="ts">
// 左栏「笔记」页签（P8-5E 设计 E02）：全战役笔记的目录，没建地图也能用。和地图树同一套行语法：文件夹 → 笔记 → 页，搜索、置顶、折叠、`⋯` 菜单；
//   点笔记 = 打开弹窗（阅读态），点页 = 停在那一页。整理位置走菜单（触屏同一套）。限知下只列看得见的笔记。
import { computed, markRaw, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import { askConfirm } from '../../kit/confirm'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { noteKey } from '../../../core/map/note-index'
import { noteRows, type NoteRow } from '../../../core/map/note-tree'
import NewNotePage from './NewNotePage.vue'
import { openNote } from './open'

const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const query = ref('')
const unattachedOnly = ref(false)
const closedFolders = ref<Set<string>>(new Set())
const openNotes = ref<Set<string>>(new Set())
/** 每篇笔记现在挂在几处（按视角过滤后的来源）。 */
const attached = computed(() => {
  const m = new Map<string, number>()
  for (const n of map.visibleNotes) {
    const src = new Set<string>()
    for (const c of [...map.noteIndex.incoming(noteKey(n.id)), ...n.pages.flatMap((p) => map.noteIndex.incoming(noteKey(n.id, p.id)))]) if (c.reason === 'attach') src.add(c.source)
    m.set(n.id, src.size)
  }
  return m
})
const rows = computed<NoteRow[]>(() => noteRows(map.visibleNotes, map.noteFolders, { query: query.value, unattachedOnly: unattachedOnly.value, attached: attached.value, closedFolders: closedFolders.value, openNotes: openNotes.value }))
const writable = computed(() => !map.readOnly)
const flip = (s: ReadonlySet<string>, id: string): Set<string> => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n }
const toggleFolder = (id: string): void => { closedFolders.value = flip(closedFolders.value, id) }
const toggleNote = (id: string): void => { openNotes.value = flip(openNotes.value, id) }
const renaming = ref<string | null>(null)
const draft = ref('')
const fail = (what: string, e: unknown): void => { toast.push('error', `${what}：${e instanceof Error ? e.message : String(e)}`) }

function newNote(folder: string | null = null): void { modal.open({ key: 'note-new', title: '新建笔记', component: markRaw(NewNotePage), props: { folder }, variant: 'dialog', width: 460, height: 360 }) }
async function newFolder(parent: string | null = null): Promise<void> {
  try { const id = await map.createNoteFolder('新文件夹', parent); renaming.value = `f:${id}`; draft.value = '新文件夹' } catch (e) { fail('没能新建文件夹', e) }
}
function startRename(r: NoteRow): void { if (r.kind === 'page') return; renaming.value = r.key; draft.value = r.name }
async function commitRename(r: NoteRow): Promise<void> {
  if (renaming.value !== r.key) return
  renaming.value = null
  const name = draft.value.trim()
  if (!name || name === r.name) return
  try { if (r.kind === 'folder') await map.editNoteFolder(r.id, { name }); else if (r.kind === 'note') map.renameNoteAt(r.id, name) } catch (e) { fail('没能改名', e) }
}
const folderTargets = computed(() => map.noteFolders.map((f) => ({ id: f.id, name: f.name || '未命名文件夹' })))
function menuOf(r: NoteRow): MenuItem[] {
  if (r.kind === 'page') return []
  const ro = (reason = '只读，不能改') => (writable.value ? {} : { disabled: true, reason })
  if (r.kind === 'folder') return [
    { key: 'new-note', label: '在这里新建笔记', ...ro() }, { key: 'new-folder', label: '新建子文件夹', ...ro() }, { key: 'rename', label: '重命名', ...ro() },
    { key: 'del-folder', label: '删除文件夹（里面的移到上一级）', danger: true, sep: true, ...ro() },
  ]
  return [
    { key: 'open', label: '打开' }, { key: 'rename', label: '重命名', ...ro() }, { key: 'pin', label: r.pinned ? '取消置顶' : '置顶', ...ro() },
    { key: 'move', label: '整理位置', ...ro(), children: [{ key: 'move:', label: '放到最外层' }, ...folderTargets.value.map((f) => ({ key: `move:${f.id}`, label: f.name }))] },
    { key: 'del-note', label: '删除这篇笔记', danger: true, sep: true, ...ro() },
  ]
}
async function onMenu(r: NoteRow, key: string): Promise<void> {
  try {
    if (key === 'open' && r.kind === 'note') openNote({ note: r.id })
    else if (key === 'rename') startRename(r)
    else if (key === 'new-note' && r.kind === 'folder') newNote(r.id)
    else if (key === 'new-folder' && r.kind === 'folder') await newFolder(r.id)
    else if (key === 'pin' && r.kind === 'note') map.setNotePinned(r.id, !r.pinned)
    else if (key.startsWith('move:') && r.kind === 'note') map.moveNoteTo(r.id, key.slice(5) || null)
    else if (key === 'del-folder' && r.kind === 'folder') { if (await askConfirm({ title: `删除文件夹「${r.name}」`, message: '里面的笔记和子文件夹会移到上一级，不会删笔记。', confirmLabel: '删除文件夹', danger: true })) map.deleteNoteFolder(r.id) }
    else if (key === 'del-note' && r.kind === 'note') { if (await askConfirm({ title: `删除「${r.name}」`, message: `会同时摘掉它的所有挂接（${r.attached} 处）。正文里别处写着的链接保留成失效引用。`, confirmLabel: '删除', danger: true })) { const undo = map.deleteNoteUndoable(r.id); toast.push('undo', `已删除「${r.name}」`, { undo: () => { try { undo() } catch (e) { fail('没能恢复', e) } } }) } }
  } catch (e) { fail('没能完成', e) }
}
const imp = ref<HTMLInputElement | null>(null)
async function onFile(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  ;(e.target as HTMLInputElement).value = ''
  if (!f) return
  try { const n = await map.importFvttJournal(await f.text()); toast.push('success', `导入了 ${n} 篇笔记`, { ms: 3000 }) } catch (err) { fail('没能导入', err) }
}
const topMenu = computed<MenuItem[]>(() => [{ key: 'note', label: '新建笔记', ...(writable.value ? {} : { disabled: true, reason: '只读，不能改' }) }, { key: 'folder', label: '新建文件夹', ...(writable.value ? {} : { disabled: true, reason: '只读，不能改' }) }, { key: 'import', label: '导入笔记文件（FVTT 日志 .json）…', ...(writable.value ? {} : { disabled: true, reason: '只读，不能改' }) }])
function onTop(key: string): void { if (key === 'note') newNote(); else if (key === 'folder') void newFolder(); else if (key === 'import') imp.value?.click() }
const rowStyle = (depth: number) => ({ paddingLeft: `${8 + depth * 14}px` })
</script>

<template>
  <div class="nt-panel" data-testid="notes-panel">
    <div class="mn-left__find">
      <label class="mn-search mn-search--tree"><Icon name="magnifying-glass" :size="14" /><input v-model="query" type="text" placeholder="搜笔记…" aria-label="搜笔记" data-testid="notes-search" autocomplete="off" /><button v-if="query" class="mn-iconbtn" type="button" aria-label="清除搜索" @click="query = ''"><Icon name="x" :size="12" /></button></label>
      <MoreMenu label="新建与导入" :items="topMenu" icon="plus" testid="notes-top-menu" @select="onTop" />
    </div>
    <label class="nt-panel__filter"><input v-model="unattachedOnly" type="checkbox" data-testid="notes-filter-unattached" /> 只看没挂在任何地方的</label>
    <input ref="imp" type="file" accept=".json,application/json" hidden data-testid="notes-import-file" @change="onFile" />
    <div class="mn-left__scroll">
      <p v-if="!rows.length" class="mn-left__none" data-testid="notes-none">{{ query || unattachedOnly ? '没有找到匹配的笔记' : '还没有笔记' }}</p>
      <div v-else class="mn-tree" role="tree" data-testid="notes-tree">
        <div v-for="r in rows" :key="r.key" class="mn-tree__row" :class="`is-${r.kind}`" role="treeitem" :data-testid="`notes-row-${r.key}`" :style="rowStyle(r.depth)">
          <template v-if="r.kind === 'folder'">
            <button class="mn-tree__main" type="button" :title="r.name" @click="toggleFolder(r.id)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /><Icon name="folder-simple" :size="16" />
              <input v-if="renaming === r.key" v-model="draft" class="nt-panel__rename" maxlength="80" aria-label="文件夹名" @click.stop @blur="commitRename(r)" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" @keydown.esc.prevent="renaming = null" />
              <span v-else class="mn-tree__name">{{ r.name }}</span><em class="mn-tree__meta">{{ r.count }}</em></button>
          </template>
          <template v-else-if="r.kind === 'note'">
            <button v-if="r.expandable" class="mn-tree__tog" type="button" :aria-label="r.open ? '收起页' : '展开页'" @click="toggleNote(r.id)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button><span v-else class="mn-tree__tog is-blank" />
            <button class="mn-tree__main" type="button" :title="r.name" :data-testid="`notes-open-${r.id}`" @click="openNote({ note: r.id })"><Icon name="file-text" :size="16" />
              <input v-if="renaming === r.key" v-model="draft" class="nt-panel__rename" maxlength="80" aria-label="笔记名" @click.stop @blur="commitRename(r)" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" @keydown.esc.prevent="renaming = null" />
              <span v-else class="mn-tree__name" :class="{ 'is-hit': r.hit }">{{ r.name }}</span>
              <em v-if="r.pinned" class="mn-left__tag">置顶</em><em v-if="r.pages > 1" class="mn-tree__meta">{{ r.pages }}页</em><em v-if="!r.attached" class="mn-tree__meta" title="没有挂在任何地方">未挂接</em></button>
          </template>
          <template v-else>
            <span class="mn-tree__tog is-blank" />
            <button class="mn-tree__main" type="button" :data-testid="`notes-page-${r.id}`" @click="openNote({ note: r.note, page: r.id })"><span class="mn-tree__name" :class="{ 'is-hit': r.hit }">{{ r.name }}</span></button>
          </template>
          <MoreMenu v-if="r.kind !== 'page'" :label="`${r.name} 的更多操作`" :items="menuOf(r)" :testid="`notes-menu-${r.key}`" @select="onMenu(r, $event)" />
        </div>
      </div>
    </div>
  </div>
</template>
