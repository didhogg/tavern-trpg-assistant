<script setup lang="ts">
// 对象详情（地图要素、图块、图钉、人物、物品、资料条目）里的「笔记」页签内容（P8-5E 设计 E06）：挂着的笔记做成卡片，可就地展开只读（药丸、骰式能点），改一律到弹窗；
//   [＋ ▾]：写一篇新的 / 放已有的…（去笔记那棵树里挑，稿 §5.5.7）；卡片 ⋯：打开 / 复制成独立一份… / 看它挂在哪 / 解除挂接。
//   写操作只看只读窗口（限知照常：改的都是看得见的部分）；挂的页没了、笔记没了都有明确说法，不乱跳页。
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import { askConfirm } from '../../kit/confirm'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { refKey, type HolderRef } from '../../../core/map/refs'
import { entriesText } from '../../../core/map/journal'
import { noteKey } from '../../../core/map/note-index'
import { openDraft, openNote } from './open'
import { landedNotes, usePutNotes } from './pick-notes'
import NoteInline from './NoteInline.vue'
import { useNotesUi } from './use-notes'

const props = defineProps<{ holder: HolderRef; /** 对象的名字（新建笔记的默认名）。 */ title?: string; /** 只读窗口 / 预览位置：不出写操作。 */ readonly?: boolean; /** 放在页签里时不画自己的标题行。 */ bare?: boolean }>()
const ui = useNotesUi()
const map = useMapStore()
const toast = useToastStore()
const memKey = computed(() => `trpg:nt-open:${refKey(props.holder)}`)
const readMem = (): Set<string> => { try { return new Set(JSON.parse(localStorage.getItem(memKey.value) ?? '[]') as string[]) } catch { return new Set() } }
const open = ref<Set<string>>(readMem())
function toggle(id: string): void {
  const s = new Set(open.value); if (s.has(id)) s.delete(id); else s.add(id); open.value = s
  try { localStorage.setItem(memKey.value, JSON.stringify([...s])) } catch { /* 记不住只影响下次展开状态 */ }
}
interface Card {
  id: string; name: string; pinned: boolean; scope: 'whole' | string[]
  /** 这一处挂的页里读得到的页（限知只含看得见的）。 */
  pages: string[]; pageNames: string
  state: 'ok' | 'page-gone' | 'note-gone'
  others: string[]
  preview: string
}
const cards = computed<Card[]>(() => {
  const raw = (Array.isArray(map.rawJournal) ? map.rawJournal : []) as Array<{ _id?: string; pages?: Array<{ _id?: string }> }>
  const out: Card[] = []
  for (const h of map.heldOf(props.holder)) {
    const rawNote = raw.find((j) => j._id === h.note)
    if (!rawNote) { out.push({ id: h.note, name: '', pinned: false, scope: h.scope, pages: [], pageNames: '', state: 'note-gone', others: [], preview: '' }); continue }
    const n = map.visibleById.get(h.note)
    if (!n) continue // 限知看不到的篇：连存在性都不给
    const rawIds = new Set((rawNote.pages ?? []).map((p) => String(p._id ?? '')))
    const wantPages = h.scope === 'whole' ? n.pages.map((p) => p.id) : h.scope
    const shown = n.pages.filter((p) => wantPages.includes(p.id))
    if (h.scope !== 'whole' && h.scope.every((p) => !rawIds.has(p))) { out.push({ id: n.id, name: n.name, pinned: n.pinned, scope: h.scope, pages: [], pageNames: '', state: 'page-gone', others: [], preview: '' }); continue }
    if (!shown.length) continue // 挂的页都被限知隐藏了
    const others = [...new Set([...ui.map.noteIndex.incoming(noteKey(n.id)), ...n.pages.flatMap((p) => ui.map.noteIndex.incoming(noteKey(n.id, p.id)))].filter((c) => c.reason === 'attach' && c.source !== refKey(props.holder)).map((c) => ui.describeKey(c.source)?.name ?? '').filter(Boolean))]
    out.push({ id: n.id, name: n.name, pinned: n.pinned, scope: h.scope, pages: shown.map((p) => p.id), pageNames: h.scope === 'whole' ? '整篇' : shown.map((p) => p.name || '未命名页').join('、'), state: 'ok', others, preview: shown.map((p) => entriesText(p.entries ?? [])).join(' ').replace(/\s+/g, ' ').trim().slice(0, 80) })
  }
  return out.sort((a, b) => Number(b.pinned) - Number(a.pinned))
})
const writable = computed(() => !props.readonly && !map.readOnly)
const addMenu: MenuItem[] = [{ key: 'new', label: '写一篇新的' }, { key: 'pick', label: '放已有的…' }], put = usePutNotes(ui)
function onAdd(k: string): void { if (k === 'new') openDraft({ holder: props.holder, name: props.title ?? '' }); else put.onto(props.holder, props.title ?? '') }
/** 刚放上来的亮一下。 */
const root = ref<HTMLElement | null>(null), lit = ref<ReadonlySet<string>>(new Set())
let dim: ReturnType<typeof setTimeout> | undefined
watch(landedNotes, (l) => {
  if (l?.holder !== refKey(props.holder)) return
  landedNotes.value = null; lit.value = new Set(l.notes); clearTimeout(dim); dim = setTimeout(() => { lit.value = new Set() }, 1200)
  void nextTick(() => root.value?.querySelector('.nt-card.is-lit')?.scrollIntoView({ block: 'nearest' }))
}, { immediate: true })
onBeforeUnmount(() => clearTimeout(dim))
function cardMenu(c: Card): MenuItem[] {
  if (c.state !== 'ok') return [{ key: 'detach', label: c.state === 'note-gone' ? '清除' : '解除挂接', ...(writable.value ? {} : { disabled: true, reason: '只读，不能改' }) }]
  const ro = writable.value ? {} : { disabled: true, reason: '只读，不能改' }
  return [{ key: 'open', label: '打开' }, { key: 'dup', label: '复制成独立一份…', ...ro }, { key: 'where', label: '看它挂在哪' }, { key: 'detach', label: '解除挂接', sep: true, ...ro }]
}
const where = ref<string | null>(null)
async function onCard(c: Card, k: string): Promise<void> {
  try {
    if (k === 'open') openNote({ note: c.id, ...(c.pages[0] && c.scope !== 'whole' ? { page: c.pages[0] } : {}) })
    else if (k === 'where') where.value = where.value === c.id ? null : c.id
    else if (k === 'dup') {
      if (!(await askConfirm({ title: '复制成独立一份', message: `会复制出《${c.name}（副本）》，这里改挂副本，其他 ${c.others.length} 处仍挂原文。`, confirmLabel: '复制并改挂' }))) return
      const r = map.duplicateNote(c.id, props.holder)
      toast.push('undo', '已复制并改挂副本', { undo: () => { try { r.undo() } catch (e) { toast.push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`) } } })
    } else if (k === 'detach') {
      const undo = map.detachUndoable(props.holder, c.id)
      toast.push('undo', c.state === 'note-gone' ? '已清除' : '已解除挂接', undo ? { undo: () => { try { undo() } catch (e) { toast.push('error', `没能恢复：${e instanceof Error ? e.message : String(e)}`) } } } : { ms: 2500 })
    }
  } catch (e) { toast.push('error', `没能完成：${e instanceof Error ? e.message : String(e)}`) }
}
function seeWhole(c: Card): void {
  try { map.attachScope(props.holder, c.id, 'whole') } catch (e) { toast.push('error', `没能改成整篇：${e instanceof Error ? e.message : String(e)}`) }
}
defineExpose({ count: computed(() => cards.value.length) })
</script>

<template>
  <section ref="root" class="nt-sec" data-testid="notes-section">
    <header class="nt-sec__head"><h4 v-if="!bare">笔记<span v-if="cards.length"> · {{ cards.length }}</span></h4><span v-else class="nt-dlg__muted">{{ cards.length ? `${cards.length} 篇` : '' }}</span>
      <MoreMenu v-if="writable" label="新建或挂上笔记" text="＋ 笔记" :items="addMenu" testid="notes-add" @select="onAdd" />
    </header>
    <p v-if="!cards.length" class="nt-dlg__muted" data-testid="notes-empty">还没有笔记</p>
    <ul v-else class="nt-sec__cards">
      <li v-for="c in cards" :key="c.id" class="nt-card" :class="{ 'is-bad': c.state !== 'ok', 'is-lit': lit.has(c.id) }" :data-testid="`notes-row-${c.id}`">
        <div class="nt-card__head">
          <template v-if="c.state === 'ok'">
            <button class="nt-card__title" type="button" :aria-expanded="open.has(c.id)" data-testid="notes-toggle" @click="toggle(c.id)"><Icon :name="open.has(c.id) ? 'caret-down' : 'caret-right'" :size="12" /><Icon name="file-text" :size="14" /><span>{{ c.name }}</span><Icon v-if="c.pinned" name="push-pin-fill" :size="12" /></button>
            <button class="nt-card__open" type="button" aria-label="在弹窗里打开" title="在弹窗里打开" data-testid="notes-open" @click="openNote({ note: c.id, ...(c.pages[0] && c.scope !== 'whole' ? { page: c.pages[0] } : {}) })"><Icon name="corners-out" :size="14" /></button>
          </template>
          <span v-else class="nt-card__title"><Icon name="warning" :size="14" /><span>{{ c.state === 'note-gone' ? '这篇笔记已经不存在了' : `《${c.name}》挂的那一页已经不在了` }}</span></span>
          <MoreMenu :label="c.name || '笔记'" :items="cardMenu(c)" :testid="`notes-menu-${c.id}`" @select="onCard(c, $event)" />
        </div>
        <template v-if="c.state === 'ok'">
          <p class="nt-card__sub nt-dlg__muted">{{ c.pageNames }}<template v-if="c.others.length"> · 也挂在：{{ c.others.slice(0, 3).join('、') }}<template v-if="c.others.length > 3">…等 {{ c.others.length }} 处</template></template></p>
          <p v-if="where === c.id" class="nt-card__sub" data-testid="notes-where">挂在：{{ [ui.describe({ kind: 'note', note: c.id })?.name && '这里', ...c.others].filter(Boolean).join('、') }}</p>
          <p v-if="!open.has(c.id)" class="nt-card__peek" data-testid="notes-peek">{{ c.preview || '（还没有内容）' }}</p>
          <NoteInline v-else :note="c.id" :pages="c.pages" :readonly="readonly" />
        </template>
        <p v-else-if="c.state === 'page-gone'" class="nt-card__sub"><button class="mn-link" type="button" data-testid="notes-see-whole" @click="openNote({ note: c.id })">看整篇</button><template v-if="writable"> · <button class="mn-link" type="button" data-testid="notes-whole" @click="seeWhole(c)">改挂整篇</button></template></p>
      </li>
    </ul>
  </section>
</template>
