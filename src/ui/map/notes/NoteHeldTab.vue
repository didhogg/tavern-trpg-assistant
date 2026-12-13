<script setup lang="ts">
// 详情 [📝 笔记]（UNIT 7，骨架 §7.8.1；执行文档 §2 ③）：这个实体挂着的笔记（③ = 要素 properties.note）。
//   顶行：[🔍 搜本实体笔记] [＋关联已有] [＋新建]；最多 1 层小分组折叠（组名存在笔记自己身上，决定 5）；
//   每行：标题 · 📌 · 来源角标 · 一行预览 · [⋯]（置顶 / 放大阅读 / 归入小分组 / 取消挂接 / 彻底删除）；点一行向下展开（NoteCard）。
//   [🙈][👁] 不在这里（UNIT 9）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { arrangeHeld, matchNote, noteRefs, type Note } from '../../../core/map/journal'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import { reportError } from '../actions'
import { askName, confirmDeleteNote, openNote, pickNote } from './actions'
import NoteCard from './NoteCard.vue'

const props = defineProps<{ id: string }>()
const map = useMapStore()
const ro = computed(() => map.readOnly)
const hit = computed(() => map.featureAt(props.id))
const refs = computed(() => (hit.value ? noteRefs(hit.value.feature.properties.note) : []))
const held = computed(() => refs.value.map((r) => map.noteById.get(r)).filter((n): n is Note => !!n))
const q = ref('')
const groups = computed(() => arrangeHeld(held.value.filter((n) => matchNote(n, q.value))))
const hasGroups = computed(() => groups.value.some((g) => g.group !== null))
const open = ref(new Set<string>())
const fresh = ref<string | null>(null)
const closedGroups = ref(new Set<string>())
const toggle = (id: string) => { const s = new Set(open.value); if (s.has(id)) s.delete(id); else s.add(id); open.value = s }
const toggleGroup = (g: string) => { const s = new Set(closedGroups.value); if (s.has(g)) s.delete(g); else s.add(g); closedGroups.value = s }
const preview = (n: Note) => n.text.slice(n.name.length).trim().split('\n')[0]?.slice(0, 60) ?? ''

async function create(): Promise<void> {
  try { const id = await map.createNote({ attach: props.id }); fresh.value = id; open.value = new Set([...open.value, id]) } catch (e) { reportError(e, '新建笔记没成功') }
}
async function linkExisting(): Promise<void> {
  const id = await pickNote(refs.value)
  if (!id) return
  try { map.attachNote(props.id, id); open.value = new Set([...open.value, id]) } catch (e) { reportError(e, '关联笔记没成功') }
}
const menu = (n: Note) => [
  { key: 'pin', label: n.pinned ? '取消置顶' : '📌 置顶' },
  { key: 'read', label: '🔍 放大阅读 / 编辑' },
  { key: 'group', label: '📁 归入小分组' },
  { key: 'detach', label: '🔗 取消挂接到这里（不删笔记）' },
  { key: 'delete', label: '🗑 彻底删除', danger: true },
]
const allGroups = computed(() => [...new Set(map.notes.map((n) => n.group).filter((g): g is string => !!g))])
async function onMenu(n: Note, k: string): Promise<void> {
  try {
    if (k === 'pin') map.setNotePinned(n.id, !n.pinned)
    else if (k === 'read') openNote(n.id)
    else if (k === 'group') {
      const g = await askName({ title: '归入小分组', label: '小分组名（留空 = 不分组）', value: n.group ?? '', suggest: allGroups.value.filter((x) => x !== n.group), allowEmpty: true })
      if (g !== null) map.setNoteGroup(n.id, g || null)
    } else if (k === 'detach') map.detachNote(props.id, n.id)
    else if (k === 'delete') await confirmDeleteNote(n.id)
  } catch (e) { reportError(e, '操作没成功') }
}
</script>

<template>
  <div class="map-notes" data-testid="note-held-tab">
    <div class="map-notes__top">
      <input v-model="q" class="map-input" type="search" placeholder="搜本实体笔记…" aria-label="搜本实体笔记" data-testid="note-held-search">
      <template v-if="!ro">
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="note-link-existing" @click="linkExisting">＋关联已有</button>
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="note-add" @click="create">＋新建</button>
      </template>
    </div>
    <template v-for="g in groups" :key="g.group ?? ''">
      <button v-if="hasGroups && g.group" class="map-notes__group" type="button" :aria-expanded="!closedGroups.has(g.group)" data-testid="note-group" @click="toggleGroup(g.group)">
        <Icon :name="closedGroups.has(g.group) ? 'caret-right' : 'caret-down'" :size="14" />📁 {{ g.group }} <small>{{ g.notes.length }}</small>
      </button>
      <template v-if="!g.group || !closedGroups.has(g.group)">
        <article v-for="n in g.notes" :key="n.id" class="map-notes__item" :class="{ 'is-grouped': hasGroups && g.group }" data-testid="feature-note">
          <div class="map-notes__row">
            <button class="map-notes__head" type="button" :aria-expanded="open.has(n.id)" @click="toggle(n.id)">
              <Icon :name="open.has(n.id) ? 'caret-down' : 'caret-right'" :size="14" />
              <strong v-if="!open.has(n.id)">{{ n.name || '（无标题）' }}</strong>
              <Icon v-if="n.pinned" name="push-pin-fill" :size="13" aria-label="已置顶" />
              <small v-if="n.source" class="map-notes__source">来源 · {{ n.source }}</small>
              <span v-if="!open.has(n.id) && preview(n)" class="map-notes__preview">{{ preview(n) }}</span>
            </button>
            <MoreMenu v-if="!ro" :label="n.name || '笔记'" :items="menu(n)" testid="note-menu" @select="(k) => onMenu(n, k)" />
          </div>
          <NoteCard v-if="open.has(n.id)" :id="n.id" :start-editing="fresh === n.id" />
        </article>
      </template>
    </template>
    <div v-if="!held.length" class="map-empty">暂无笔记</div>
    <div v-else-if="!groups.length" class="map-empty">没有找到</div>
  </div>
</template>
