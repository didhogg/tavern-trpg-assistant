<script setup lang="ts">
// 详情 [笔记]（骨架 §7.8.1）：这个实体挂着的笔记（③ = 要素 properties.note）。
//   顶行：[搜本实体笔记…] [＋]（原地快捷新建一条，光标在标题，回车跳正文）[⋯]（关联已有笔记）；
//   最多 1 层小分组折叠（组名存在笔记自己身上，没分组时不显示分组头）；每条 = 条目卡 NoteItem（和左栏同一个）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { arrangeHeld, matchNote, noteRefs, type Note } from '../../../core/map/journal'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import { reportError } from '../actions'
import { pickNote } from './actions'
import NoteItem from './NoteItem.vue'

const props = defineProps<{ id: string }>()
const map = useMapStore()
const ro = computed(() => map.readOnly)
const hit = computed(() => map.featureAt(props.id))
const refs = computed(() => (hit.value ? noteRefs(hit.value.feature.properties.note) : []))
const held = computed(() => refs.value.map((r) => map.noteById.get(r)).filter((n): n is Note => !!n))
const q = ref('')
const groups = computed(() => arrangeHeld(held.value.filter((n) => matchNote(n, q.value))))
const hasGroups = computed(() => groups.value.some((g) => g.group !== null))
const fresh = ref<string | null>(null)
const linked = ref<string | null>(null)
const closedGroups = ref(new Set<string>())
const toggleGroup = (g: string) => { const s = new Set(closedGroups.value); if (s.has(g)) s.delete(g); else s.add(g); closedGroups.value = s }

async function create(): Promise<void> {
  try { q.value = ''; fresh.value = await map.createNote({ attach: props.id }) } catch (e) { reportError(e, '新建笔记没成功') }
}
async function onMenu(k: string): Promise<void> {
  if (k !== 'link') return
  const id = await pickNote(refs.value)
  if (!id) return
  try { map.attachNote(props.id, id); linked.value = id } catch (e) { reportError(e, '关联笔记没成功') }
}
</script>

<template>
  <div class="map-notes" data-testid="note-held-tab">
    <div class="map-notes__top">
      <input v-model="q" class="map-input" type="search" placeholder="搜本实体笔记…" aria-label="搜本实体笔记" data-testid="note-held-search">
      <template v-if="!ro">
        <button class="trpg-icon-btn" type="button" aria-label="新建一条笔记" title="新建一条笔记" data-testid="note-add" @click="create"><Icon name="plus" :size="16" /></button>
        <MoreMenu label="笔记" :items="[{ key: 'link', label: '关联已有笔记…', icon: 'scroll' }]" testid="note-held-more" @select="onMenu" />
      </template>
    </div>
    <template v-for="g in groups" :key="g.group ?? ''">
      <button v-if="hasGroups && g.group" class="map-notes__group" type="button" :aria-expanded="!closedGroups.has(g.group)" data-testid="note-group" @click="toggleGroup(g.group)">
        <Icon :name="closedGroups.has(g.group) ? 'caret-right' : 'caret-down'" :size="14" /><Icon name="folder-simple" :size="14" />{{ g.group }} <small>{{ g.notes.length }}</small>
      </button>
      <template v-if="!g.group || !closedGroups.has(g.group)">
        <NoteItem v-for="n in g.notes" :id="n.id" :key="n.id" :holder="id" :grouped="hasGroups && !!g.group" :start-editing="fresh === n.id" :start-open="linked === n.id" @started="fresh = null" />
      </template>
    </template>
    <div v-if="!held.length" class="map-empty">暂无笔记</div>
    <div v-else-if="!groups.length" class="map-empty">没有找到</div>
  </div>
</template>
