<script setup lang="ts">
// 笔记页（驾驶员 12-08 改版，照 Tidy5e 日志页的「标题 + 正文是一条」，但列表向下展开）：
// 工具条：搜索（标题 + 正文）· 排序 · 筛选 · 全部展开 / 收起 · ＋新建；每条一行（标题 · 日期 · 一行预览 · ⋯ 置顶 / 删除），点一下向下展开，
// 展开后标题和正文一直是能打字的框（没有 ✎ / 保存 / 撤销），打字自动存；删除先弹确认窗。
// 笔记存这个人的个人调整（journal），不改官方字段；页头 ↺ 能撤回，自动存不弹提示条。
import { computed, nextTick, onMounted, ref, shallowRef, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import { askConfirm } from '../kit/confirm'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import AutoText from './AutoText.vue'
import { NOTE_FILTERS, NOTE_SORTS, arrange, dateText, previewOf, titleOf, touched, type Note, type NoteFilter, type NoteSort } from './notes-spec'

const person = usePersonStore()
const ro = computed(() => person.readOnly)
const stored = computed<Note[]>(() => (Array.isArray(person.row?.adjustments.journal) ? person.row!.adjustments.journal as Note[] : []))
/** 页面上用的列表：自己改了立刻生效；连着几次存没落地之前不被重读回来的旧值盖掉（不然快速连改会丢一步）。 */
/** shallowRef：列表要原样交给存档（深层响应式代理克隆不了）。 */
const list = shallowRef<Note[]>([])
let pending = 0
watch(stored, (v) => { if (!pending) list.value = v }, { immediate: true })
async function commit(label: string, next: Note[]): Promise<boolean> {
  list.value = next
  pending++
  try { return await person.adjust(label, { journal: next }, true) } finally { pending--; if (!pending) list.value = stored.value }
}

const query = ref('')
const sort = ref<NoteSort>('recent')
const filter = ref<NoteFilter>('all')
const showFilters = ref(false)
const opened = ref(new Set<string>())
/** 「最近修改」排序用的时间快照：打字时刚改的那条不马上跳到最上面，离开输入框 / 换排序 / 新建 / 置顶 / 删除后再重排。 */
const stamp = ref<Record<string, number>>({})
const settle = (): void => { stamp.value = Object.fromEntries(list.value.map((n) => [n.id, touched(n)])) }
onMounted(settle)
watch([sort, filter, query], settle)
const shown = computed(() => arrange(list.value, { query: query.value, filter: filter.value, sort: sort.value, stamp: stamp.value }))
const filtering = computed(() => !!query.value.trim() || filter.value !== 'all')
const allOpen = computed(() => shown.value.length > 0 && shown.value.every((n) => opened.value.has(n.id)))
const sortLabel = computed(() => NOTE_SORTS.find((s) => s.key === sort.value)?.label ?? '')
const toggle = (id: string): void => { const n = new Set(opened.value); if (n.has(id)) n.delete(id); else n.add(id); opened.value = n }
const toggleAll = (): void => { opened.value = allOpen.value ? new Set() : new Set(shown.value.map((n) => n.id)) }
const clearFilter = (): void => { query.value = ''; filter.value = 'all' }

const titleBoxes = ref<Record<string, InstanceType<typeof AutoText> | null>>({})
const bodyBoxes = ref<Record<string, InstanceType<typeof AutoText> | null>>({})
async function add(): Promise<void> {
  const now = Date.now()
  const n: Note = { id: crypto.randomUUID().slice(0, 8), title: '', date: now, updated: now, text: '' }
  clearFilter()
  opened.value = new Set([...opened.value, n.id])
  const ok = await commit('新建了一条笔记', [n, ...list.value])
  if (!ok) return
  settle()
  await nextTick()
  titleBoxes.value[n.id]?.focus()
}
/** 存一条笔记的一个字段；这条已经被删了就不存（离开页面时的补存不能把删掉的笔记写回来）。 */
function saveField(id: string, patch: Partial<Note>): Promise<boolean> {
  const cur = list.value.find((n) => n.id === id)
  if (!cur) return Promise.resolve(true)
  return commit(`改了笔记「${titleOf({ ...cur, ...patch })}」`, list.value.map((n) => (n.id === id ? { ...n, ...patch, updated: Date.now() } : n)))
}
/** 焦点离开这一条（不是在它的标题和正文之间换）后，「最近修改」才重排。 */
function onFocusOut(e: FocusEvent): void { if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) void nextTick(settle) }
async function pin(n: Note): Promise<void> { await commit(`${n.pinned ? '取消置顶' : '置顶'}笔记「${titleOf(n)}」`, list.value.map((x) => (x.id === n.id ? { ...x, pinned: !x.pinned || undefined } : x))); settle() }
async function remove(n: Note): Promise<void> {
  const sure = await askConfirm({ title: '删除笔记', message: `确定删除笔记「${titleOf(n)}」吗？`, details: n.text.trim() ? [`正文：${previewOf(n).slice(0, 40)}${previewOf(n).length > 40 ? '…' : ''}`, '删除后，页头的 ↺ 可以撤回。'] : ['删除后，页头的 ↺ 可以撤回。'], confirmLabel: '删除', danger: true })
  if (!sure) return
  if (await commit(`删除了笔记「${titleOf(n)}」`, list.value.filter((x) => x.id !== n.id))) settle()
}
function onMenu(n: Note, key: string): void { if (key === 'pin') void pin(n); else if (key === 'remove') void remove(n) }
</script>

<template>
  <div class="ps-notes" data-testid="ps-notes">
    <div class="dt-bar" data-testid="ps-notes-bar">
      <span class="dt-search">
        <Icon name="magnifying-glass" :size="14" />
        <input v-model="query" class="trpg-input" type="search" placeholder="搜索笔记的标题和正文" aria-label="搜索笔记" data-testid="ps-notes-search">
        <button v-if="query" class="trpg-icon-btn" type="button" aria-label="清除搜索" @click="query = ''"><Icon name="x" :size="12" /></button>
      </span>
      <MoreMenu label="排序方式" :text="sortLabel" :items="NOTE_SORTS.map((s) => ({ key: s.key, label: s.label }))" testid="ps-notes-sort" @select="sort = $event as NoteSort" />
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-expanded="showFilters" :data-on="filter !== 'all' || undefined" data-testid="ps-notes-filters" @click="showFilters = !showFilters">
        <Icon name="funnel" :size="14" />筛选<b v-if="filter !== 'all'" class="dt-filter-count">1</b>
      </button>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="!shown.length" data-testid="ps-notes-expand" @click="toggleAll">
        <Icon :name="allOpen ? 'arrows-in-line-vertical' : 'arrows-out-line-vertical'" :size="14" />{{ allOpen ? '全部收起' : '全部展开' }}
      </button>
      <span class="dt-bar-gap" />
      <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="ro" data-testid="ps-notes-add" @click="add"><Icon name="plus" :size="14" />新建笔记</button>
      <div v-if="showFilters || filter !== 'all'" class="dt-filters" role="group" aria-label="筛选笔记">
        <button v-for="f in NOTE_FILTERS" :key="f.key" class="dt-filter" type="button" :data-state="filter === f.key ? 'on' : undefined" :aria-pressed="filter === f.key" :data-testid="`ps-notes-filter-${f.key}`" @click="filter = f.key">{{ f.label }}</button>
      </div>
    </div>

    <p v-if="!list.length" class="ps-drawer-note ps-notes-empty" data-testid="ps-notes-empty">还没有笔记。点「新建笔记」，记下这次跑团发生了什么。</p>
    <p v-else-if="!shown.length" class="ps-drawer-note ps-notes-empty" data-testid="ps-notes-none">没有符合的笔记。<button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ps-notes-clear" @click="clearFilter">清除搜索和筛选</button></p>

    <ul v-if="shown.length" class="ps-notes-list" :aria-label="filtering ? '符合的笔记' : '笔记'">
      <li v-for="n in shown" :key="n.id" class="ps-note" :data-open="opened.has(n.id) || undefined" :data-pinned="n.pinned || undefined" data-testid="ps-note" @focusout="onFocusOut">
        <div class="ps-note-head">
          <button class="ps-note-toggle" type="button" :aria-expanded="opened.has(n.id)" :aria-label="`${opened.has(n.id) ? '收起' : '展开'}笔记「${titleOf(n)}」`" data-testid="ps-note-toggle" @click="toggle(n.id)">
            <Icon :name="opened.has(n.id) ? 'caret-down' : 'caret-right'" :size="14" />
            <Icon v-if="n.pinned" name="push-pin-fill" :size="13" class="ps-note-pin" />
            <b class="ps-note-title" :data-blank="!n.title.trim() || undefined">{{ titleOf(n) }}</b>
            <small class="ps-note-date">{{ dateText(touched(n)) }}</small>
            <small v-if="!opened.has(n.id)" class="ps-note-preview" :data-blank="!previewOf(n) || undefined">{{ previewOf(n) || '（还没写正文）' }}</small>
          </button>
          <MoreMenu :label="`笔记「${titleOf(n)}」`" :items="[{ key: 'pin', label: n.pinned ? '取消置顶' : '置顶', disabled: ro }, { key: 'remove', label: '删除', danger: true, disabled: ro }]" testid="ps-note-menu" @select="onMenu(n, $event)" />
        </div>
        <div v-if="opened.has(n.id)" class="ps-note-body">
          <AutoText :ref="(el) => (titleBoxes[n.id] = el as InstanceType<typeof AutoText>)" :text="n.title" :save="(t) => saveField(n.id, { title: t })" single label="笔记标题" placeholder="标题（可以不写）" :read-only="ro" testid="ps-note-title-input" @enter="bodyBoxes[n.id]?.focus()" />
          <AutoText :ref="(el) => (bodyBoxes[n.id] = el as InstanceType<typeof AutoText>)" :text="n.text" :save="(t) => saveField(n.id, { text: t })" label="笔记正文" :min-rows="5" placeholder="这次发生了什么……直接在这里打字。" :read-only="ro" testid="ps-note-body-input" />
          <small class="ps-note-meta">创建 {{ dateText(n.date) }} · 修改 {{ dateText(touched(n)) }}</small>
        </div>
      </li>
    </ul>
  </div>
</template>
