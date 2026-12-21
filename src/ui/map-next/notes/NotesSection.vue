<script setup lang="ts">
// 对象详情（地图要素、图块、人物、物品、资料条目）里的「笔记」节（P8-5E 设计 E06）：就地新建并挂上、挂上已有、整篇或指定页；右栏只读预览，改一律到弹窗。
//   没内容的节只剩一行；解除挂接不删笔记。读 / 写都走统一入口（原生槽 + map.noteLinks 合并读取）。
import { computed, markRaw, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { entriesText } from '../../../core/map/journal'
import type { HolderRef } from '../../../core/map/refs'
import NewNotePage from './NewNotePage.vue'
import PickNotePage from './PickNotePage.vue'
import { openNote } from './open'
import { useNotesUi } from './use-notes'

const props = defineProps<{ holder: HolderRef; /** 对象的名字（新建笔记的默认名）。 */ title?: string; /** 只读窗口 / 预览位置：不出写操作。 */ readonly?: boolean }>()
const ui = useNotesUi()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const open = ref<Set<string>>(new Set())
const rows = computed(() => map.heldOf(props.holder).flatMap((h) => {
  const n = map.visibleById.get(h.note)
  if (!n) return []
  const pages = h.scope === 'whole' ? n.pages : n.pages.filter((p) => h.scope.includes(p.id))
  const preview = pages.map((p) => (p.entries ? entriesText(p.entries) : p.html ? p.html.replace(/<[^>]*>/g, ' ') : '')).join('\n').replace(/\s+/g, ' ').trim().slice(0, 240)
  return [{ id: n.id, name: n.name, scope: h.scope, pages: pages.map((p) => p.id), scopeText: h.scope === 'whole' ? '整篇' : pages.map((p) => p.name || '未命名页').join('、'), preview }]
}))
const writable = computed(() => !props.readonly && !map.readOnly && ui.full.value)
function toggle(id: string): void { const s = new Set(open.value); if (s.has(id)) s.delete(id); else s.add(id); open.value = s }
function create(): void { modal.open({ key: 'note-new', title: '新建笔记', component: markRaw(NewNotePage), props: { holder: props.holder, name: props.title ?? '' }, variant: 'dialog', width: 460, height: 360 }) }
function pick(): void { modal.open({ key: 'note-pick', title: '挂上已有的笔记', component: markRaw(PickNotePage), props: { holder: props.holder }, variant: 'dialog', width: 560, height: 560 }) }
function detach(id: string): void {
  const was = map.heldOf(props.holder).find((h) => h.note === id)?.scope ?? null
  try { map.attachScope(props.holder, id, null); if (was) toast.push('undo', '已解除挂接', { undo: () => { try { map.attachScope(props.holder, id, was) } catch (e) { toast.push('error', `没能恢复：${e instanceof Error ? e.message : String(e)}`) } } }) } catch (e) { toast.push('error', `没能解除：${e instanceof Error ? e.message : String(e)}`) } }
</script>

<template>
  <section class="nt-sec" data-testid="notes-section">
    <header class="nt-sec__head"><h4>笔记<span v-if="rows.length"> · {{ rows.length }}</span></h4>
      <span v-if="writable" class="nt-sec__acts"><button class="mn-link" type="button" data-testid="notes-new" @click="create">＋ 新建</button><button class="mn-link" type="button" data-testid="notes-pick" @click="pick">挂上已有…</button></span>
    </header>
    <p v-if="!rows.length" class="nt-dlg__muted" data-testid="notes-empty">还没有笔记</p>
    <ul v-else class="nt-sec__list">
      <li v-for="r in rows" :key="r.id" :data-testid="`notes-row-${r.id}`">
        <button class="nt-sec__name" type="button" :aria-expanded="open.has(r.id)" @click="toggle(r.id)">{{ r.name }} <em class="nt-dlg__muted">{{ r.scopeText }}</em></button>
        <p v-if="open.has(r.id)" class="nt-sec__preview" data-testid="notes-preview">{{ r.preview || '（这一页还没有内容）' }}</p>
        <span class="nt-sec__acts"><button class="mn-link" type="button" data-testid="notes-open" @click="openNote({ note: r.id, ...(r.pages[0] ? { page: r.pages[0] } : {}) })">打开</button><button v-if="writable" class="mn-link" type="button" data-testid="notes-detach" @click="detach(r.id)">解除</button></span>
      </li>
    </ul>
  </section>
</template>
