<script setup lang="ts">
// 大窗标题栏右上 [⋯]（骨架 §7.8.3）：置顶 · 归入小分组… · 粘贴文字自动整理为正文 · 查看 / 编辑源码 · 彻底删除。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import { openEntriesPaste } from '../../libview/entry-blocks'
import { reportError } from '../actions'
import { askName, confirmDeleteNote } from './actions'
import { drawerState } from './drawer-state'

const props = defineProps<{ id: string; holder: string | null }>()
const map = useMapStore()
const note = computed(() => map.noteById.get(props.id) ?? null)
const st = computed(() => drawerState(props.id))
const items = computed<MenuItem[]>(() => [
  { key: 'pin', label: note.value?.pinned ? '取消置顶' : '置顶', icon: note.value?.pinned ? 'push-pin-slash' : 'push-pin' },
  { key: 'group', label: '归入小分组…', icon: 'folder-simple' },
  { key: 'paste', label: '粘贴文字自动整理为正文', icon: 'clipboard-text', disabled: st.value.source },
  { key: 'source', label: st.value.source ? '回到写作框' : '查看 / 编辑源码', icon: 'text-aa' },
  { key: 'delete', label: '彻底删除', icon: 'trash', danger: true },
])
async function onMenu(k: string): Promise<void> {
  const n = note.value
  if (!n) return
  try {
    if (k === 'pin') map.setNotePinned(n.id, !n.pinned)
    else if (k === 'group') {
      const g = await askName({ title: '归入小分组', label: '小分组名（留空 = 不分组）', value: n.group ?? '', suggest: [...new Set(map.notes.map((x) => x.group).filter((x): x is string => !!x && x !== n.group))], allowEmpty: true })
      if (g !== null) map.setNoteGroup(n.id, g || null)
    } else if (k === 'paste') { const blocks = await openEntriesPaste('cn'); if (blocks?.length) st.value.append = blocks }
    else if (k === 'source') st.value.source = !st.value.source
    else if (k === 'delete' && await confirmDeleteNote(n.id)) useModalStore().close()
  } catch (e) { reportError(e, '操作没成功') }
}
</script>

<template>
  <MoreMenu v-if="!map.readOnly && note" :label="note.name || '笔记'" :items="items" testid="note-drawer-menu" @select="onMenu" />
</template>
