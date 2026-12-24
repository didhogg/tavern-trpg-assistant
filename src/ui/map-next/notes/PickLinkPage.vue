<script setup lang="ts">
// 完整链接选择页（P8-5E 设计 E04.2）：左边分类树（本战役：人物 / 物品 / 地点 / 笔记；【库】：按类别），右边列表和预览；弹窗内换页，取消回原处。
//   一个页三种用法：插入（正文里放一个药丸）、挂上（把笔记整篇 / 几页挂到对象上）、关联（手动关联到人物 / 物品 / 地点 / 资料）。
//   搜索跨全部种类，结果按种类分组，全部列出靠滚动（不截断）；【库】资料要打字搜（库太大不整份列）。窄屏两层：先选分类，再进列表。
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import Icon from '../../kit/Icon.vue'
import { useAppStore } from '../../../stores/app'
import { useCampaignStore } from '../../../stores/campaign'
import { useLibViewStore } from '../../../stores/libview'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useRosterStore } from '../../../stores/roster'
import { useToastStore } from '../../../stores/toast'
import { hitName } from '../../libview/search-data'
import { useCategoryNames } from '../../libview/useCategoryNames'
import type { ScopedSearchHit } from '../../../library/scoped-search'
import { linkTag } from '../../../core/map/note-tags'
import { flatRows, noteModel } from '../../../core/map/note-rows'
import { actorItems } from '../../../core/map/targets'
import type { HolderRef, TargetRef } from '../../../core/map/refs'

const props = defineProps<{
  mode: 'insert' | 'attach' | 'relate' | 'holder'
  /** 挂到…（mode = holder）：要挂出去的笔记和页（不给页 = 整篇）；选中的对象就是挂接的持有者。 */
  note?: string
  page?: string
  /** 挂上 / 关联的对象。 */
  holder?: HolderRef
  /** 插入：选好交回 {@link …} 原文；取消交回 null。 */
  onAnswer?: (raw: string | null) => void
  /** 只列这些种类（actor / item / place / note / entry）；不给 = 这个用法能用的全部。 */
  kinds?: string[]
  /** 【库】只列这个类别（如随机表 = table）。 */
  libProp?: string
}>()
const app = useAppStore()
const campaign = useCampaignStore()
const lib = useLibViewStore()
const map = useMapStore()
const modal = useModalStore()
const roster = useRosterStore()
const toast = useToastStore()
const catName = useCategoryNames()

type Kind = 'actor' | 'item' | 'place' | 'note' | 'entry'
const KIND_LABEL: Record<Kind, string> = { actor: '人物', item: '物品', place: '地点', note: '笔记', entry: '资料' }
const ICON: Record<Kind, string> = { actor: 'user', item: 'flask', place: 'map-pin', note: 'file-text', entry: 'book-open' }
const allowed = computed<Kind[]>(() => {
  const base: Kind[] = props.mode === 'attach' ? ['note'] : props.mode === 'relate' || props.mode === 'holder' ? ['actor', 'item', 'place', 'entry'] : ['actor', 'item', 'place', 'note', 'entry']
  return props.kinds ? base.filter((k) => props.kinds!.includes(k)) : base
})
interface Row {
  key: string; kind: Kind; label: string; hint: string; indent: number
  /** 笔记行：整篇 / 一页。 */
  note?: string; page?: string
  /** 插入用的原文；关联用的目标。 */
  raw?: string; target?: TargetRef
  header?: boolean
}
const q = ref('')
const node = ref<'all' | Kind | `lib:${string}`>('all')
const step = ref<'cats' | 'list'>('cats')
const picked = ref<Row | null>(null)
const pickedPages = ref<string[]>([])
const hits = ref<ScopedSearchHit[]>([])
const searching = ref(false)
const failure = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
let seq = 0
onBeforeUnmount(() => clearTimeout(timer))
const term = computed(() => q.value.trim())

watch([term, () => allowed.value.includes('entry')], () => {
  clearTimeout(timer)
  if (!term.value || !allowed.value.includes('entry')) { hits.value = []; searching.value = false; return }
  timer = setTimeout(async () => {
    const mine = ++seq
    const c = lib.campaignLib
    if (!c) return
    searching.value = true; failure.value = ''
    try {
      const found = await app.svc().backend.library.scoped.search(c, term.value, { expand: true })
      if (mine === seq) hits.value = found.filter((h) => h.target.kind === 'entry' && (!props.libProp || h.prop === props.libProp))
    } catch (e) { if (mine === seq) failure.value = e instanceof Error ? e.message : String(e) } finally { if (mine === seq) searching.value = false }
  }, 150)
})

const hit = (s: string): boolean => !term.value || s.toLowerCase().includes(term.value.toLowerCase())
const held = computed(() => new Map((props.holder ? map.heldOf(props.holder) : []).map((h) => [h.note, h.scope])))
const noteSection = computed<Row[]>(() => {
  const books = new Set(map.visibleNotes.filter((n) => n.pages.length > 1).map((n) => n.id)), none = { maps: [], people: [], items: [], entries: [] }
  const mine = noteModel({ groups: none, notes: map.visibleNotes, folders: map.noteFolders, books, placed: new Set(), order: 'manual', limited: map.local?.sight === 'limited' }).roots.at(-1)!
  return flatRows([mine], { open: () => true, query: term.value, notes: map.visibleById }).flatMap((r): Row[] => {
    const at = { label: r.name, indent: r.depth - 1, kind: 'note' as const }, u = r.node.unit
    if (r.kind === 'group') return []
    if (r.kind === 'folder') return [{ ...at, key: `f:${r.node.at}`, hint: '', header: true }]
    if (!u) return [{ ...at, key: `n:${r.node.at}`, hint: `${r.node.count} 篇`, note: r.node.at!, raw: linkTag(r.name, { kind: 'note', note: r.node.at! }) }]
    return [{ ...at, key: u.page ? `p:${u.note}/${u.page}` : `n:${u.note}`, hint: '', note: u.note, ...(u.page ? { page: u.page } : {}), raw: linkTag(r.name, { kind: 'note', note: u.note, ...(u.page ? { page: u.page } : {}) }) }]
  })
})
const actorSection = computed<Row[]>(() => roster.rows.filter((r) => hit(r.name)).map((r) => ({ key: `a:${r.id}`, kind: 'actor', label: r.name, hint: '本战役人物', indent: 0, raw: linkTag(r.name, { kind: 'person', person: r.id }), target: { kind: 'actor', actor: r.id } })))
const itemSection = computed<Row[]>(() => actorItems(campaign.workspace?.data?.kernel).filter((i) => hit(i.name) || hit(i.actorName)).map((i) => ({ key: `i:${i.actor}/${i.item}`, kind: 'item', label: `${i.name} · ${i.actorName}`, hint: '物品', indent: 0, raw: linkTag(i.name, { kind: 'item', actor: i.actor, item: i.item }), target: { kind: 'item', actor: i.actor, item: i.item } })))
const placeSection = computed<Row[]>(() => {
  const out: Row[] = []
  for (const s of map.scenes) {
    const sceneHit = hit(s.name)
    if (sceneHit) out.push({ key: `s:${s._id}`, kind: 'place', label: s.name, hint: '地图', indent: 0, raw: `{@area ${s.name.replace(/[|{}]/g, '')}|scene:${s._id}}`, target: { kind: 'scene', scene: s._id } })
  }
  for (const l of map.allLayers) for (const f of l.features) {
    const name = map.featureLabel(`${l.id}/${f.id}`) ?? ''
    if (name && term.value && hit(name)) out.push({ key: `f:${l.id}/${f.id}`, kind: 'place', label: name, hint: `${map.scenes.find((s) => s._id === l.scene)?.name ?? ''} › ${l.name}`, indent: 0, raw: `{@area ${name.replace(/[|{}]/g, '')}|${l.id}/${f.id}}`, target: { kind: 'feature', layer: l.id, feature: String(f.id) } })
  }
  return out
})
/** 【库】命中按类别分组。 */
const libGroups = computed(() => {
  const by = new Map<string, Row[]>()
  for (const h of hits.value) {
    const name = hitName(h)
    const rows = by.get(h.prop) ?? []
    rows.push({ key: `e:${h.ref.set}|${h.ref.prop}|${h.ref.hash}`, kind: 'entry', label: name, hint: catName(h.prop), indent: 0, raw: linkTag(name, { kind: 'entry', set: h.ref.set, prop: h.ref.prop, hash: h.ref.hash }), target: { kind: 'entry', set: h.ref.set, prop: h.ref.prop, hash: h.ref.hash } })
    by.set(h.prop, rows)
  }
  return [...by].map(([prop, rows]) => ({ prop, label: catName(prop), rows })).sort((a, b) => b.rows.length - a.rows.length)
})
const sectionOf = (k: Kind): Row[] => (k === 'actor' ? actorSection.value : k === 'item' ? itemSection.value : k === 'place' ? placeSection.value : k === 'note' ? noteSection.value : libGroups.value.flatMap((g) => g.rows))
const count = (k: Kind): number => (k === 'note' ? noteSection.value.filter((r) => !r.header && !r.page).length : sectionOf(k).length)

/** 右边列表：选了某一类 = 只列那一类；全部 = 按种类分组全列。 */
const shown = computed<Array<{ title: string; rows: Row[] }>>(() => {
  const n = node.value
  if (n.startsWith('lib:')) { const g = libGroups.value.find((x) => x.prop === n.slice(4)); return g ? [{ title: g.label, rows: g.rows }] : [] }
  if (n !== 'all') return [{ title: KIND_LABEL[n as Kind], rows: sectionOf(n as Kind) }]
  const out = allowed.value.filter((k) => k !== 'entry').map((k) => ({ title: KIND_LABEL[k], rows: sectionOf(k) })).filter((s) => s.rows.length)
  for (const g of libGroups.value) out.push({ title: `资料 · ${g.label}`, rows: g.rows })
  return out
})
const total = computed(() => shown.value.reduce((s, x) => s + x.rows.filter((r) => !r.header).length, 0))

const already = (r: Row): string => {
  if (props.mode !== 'attach' || !r.note) return ''
  const s = held.value.get(r.note)
  return s === 'whole' ? '已挂在这里' : r.page && Array.isArray(s) && s.includes(r.page) ? '已挂在这里' : ''
}
function choose(r: Row): void {
  if (r.header) return
  if (props.mode === 'attach' && r.note) {
    if (already(r)) return
    if (r.page) { const cur = new Set(pickedPages.value); if (cur.has(r.page)) cur.delete(r.page); else cur.add(r.page); pickedPages.value = [...cur]; picked.value = pickedPages.value.length ? r : null; return }
    pickedPages.value = []
  }
  picked.value = r
}
const isPicked = (r: Row): boolean => (props.mode === 'attach' && r.page ? pickedPages.value.includes(r.page) && picked.value?.note === r.note : picked.value?.key === r.key)
const excerpt = computed(() => {
  const r = picked.value
  if (!r?.note) return ''
  const n = map.visibleById.get(r.note)
  return n ? n.text.replace(/\s+/g, ' ').slice(0, 140) : ''
})
const confirmLabel = computed(() => (props.mode === 'insert' ? '插入' : props.mode === 'attach' || props.mode === 'holder' ? '挂上' : '关联'))
async function confirm(): Promise<void> {
  const r = picked.value
  if (!r) return
  try {
    if (props.mode === 'insert') { props.onAnswer?.(r.raw ?? null); return }
    if (props.mode === 'holder') {
      if (props.note && r.target && r.target.kind !== 'ext') { map.attachScope(r.target as HolderRef, props.note, props.page ? [props.page] : 'whole'); toast.push('success', '已挂上', { ms: 2500 }); modal.done() }
      return
    }
    if (!props.holder) return
    if (props.mode === 'attach' && r.note) { map.attachScope(props.holder, r.note, pickedPages.value.length ? pickedPages.value : 'whole'); toast.push('success', '已挂上', { ms: 2500 }); modal.done(); return }
    if (props.mode === 'relate' && r.target) { await map.addEntity(props.holder, r.target); toast.push('success', '已关联', { ms: 2500 }); modal.done() }
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) }
}
function cancel(): void { if (props.mode === 'insert') props.onAnswer?.(null); else modal.done() }
function goNode(n: 'all' | Kind | `lib:${string}`): void { node.value = n; step.value = 'list' }
</script>

<template>
  <div class="nt-lp" :data-step="step" data-testid="link-picker">
    <label class="mn-search nt-lp__search"><Icon name="magnifying-glass" :size="14" /><input v-model="q" type="text" :placeholder="mode === 'attach' ? '搜笔记…' : '搜人物、物品、地点、笔记、资料…'" aria-label="搜索" data-testid="link-picker-search" autocomplete="off" /><button v-if="q" class="mn-iconbtn" type="button" aria-label="清除搜索" @click="q = ''"><Icon name="x" :size="12" /></button></label>
    <div class="nt-lp__body">
      <nav class="nt-lp__cats" aria-label="分类" data-testid="link-picker-cats">
        <button class="nt-lp__cat" :class="{ 'is-on': node === 'all' }" type="button" data-testid="link-cat-all" @click="goNode('all')">全部<em>{{ allowed.filter((k) => k !== 'entry').reduce((s, k) => s + count(k), 0) + hits.length }}</em></button>
        <h5 v-if="allowed.some((k) => k !== 'entry')">本战役</h5>
        <button v-for="k in allowed.filter((x) => x !== 'entry')" :key="k" class="nt-lp__cat" :class="{ 'is-on': node === k }" type="button" :data-testid="`link-cat-${k}`" @click="goNode(k)"><Icon :name="ICON[k]" :size="13" />{{ KIND_LABEL[k] }}<em>{{ count(k) }}</em></button>
        <template v-if="allowed.includes('entry')">
          <h5>【库】</h5>
          <p v-if="!term" class="nt-dlg__muted nt-lp__hint" data-testid="link-lib-hint">输入关键字搜资料</p>
          <p v-else-if="searching" class="nt-dlg__muted nt-lp__hint">正在搜…</p>
          <button v-for="g in libGroups" :key="g.prop" class="nt-lp__cat" :class="{ 'is-on': node === `lib:${g.prop}` }" type="button" :data-testid="`link-cat-lib-${g.prop}`" @click="goNode(`lib:${g.prop}`)"><Icon name="book-open" :size="13" />{{ g.label }}<em>{{ g.rows.length }}</em></button>
        </template>
      </nav>
      <section class="nt-lp__list" data-testid="link-picker-list">
        <button class="mn-link nt-lp__back" type="button" data-testid="link-picker-back" @click="step = 'cats'"><Icon name="arrow-left" :size="12" /> 分类</button>
        <p v-if="failure" class="nt-dlg__fail" role="alert" data-testid="link-picker-failure">{{ failure }}</p>
        <p v-if="!total && !searching" class="nt-dlg__muted" data-testid="link-picker-none">没有找到</p>
        <template v-for="s in shown" :key="s.title">
          <h5 class="nt-lp__group">{{ s.title }}</h5>
          <ul class="nt-lp__rows">
            <li v-for="r in s.rows" :key="r.key" :class="{ 'is-head': r.header, 'is-on': isPicked(r), 'is-done': !!already(r) }" :style="{ paddingLeft: `${8 + r.indent * 14}px` }">
              <span v-if="r.header" class="nt-lp__folder"><Icon name="folder-simple" :size="13" /> {{ r.label }}</span>
              <button v-else type="button" class="nt-lp__row" :disabled="!!already(r)" :data-testid="`link-pick-${r.key}`" @click="choose(r)" @dblclick="choose(r); void confirm()">
                <input v-if="mode === 'attach' && r.page" type="checkbox" :checked="isPicked(r)" tabindex="-1" aria-hidden="true" />
                <Icon :name="r.page ? 'file' : ICON[r.kind]" :size="13" />
                <span class="nt-lp__name">{{ r.label }}</span><em class="nt-dlg__muted">{{ already(r) || r.hint }}</em>
              </button>
            </li>
          </ul>
        </template>
      </section>
    </div>
    <footer class="nt-lp__foot">
      <p class="nt-lp__sel" data-testid="link-picker-selected">
        <template v-if="picked"><strong>{{ picked.label }}</strong><template v-if="mode === 'attach' && pickedPages.length"> · 只挂选中的 {{ pickedPages.length }} 页</template><template v-else-if="mode === 'attach'"> · 整篇</template><span v-if="excerpt" class="nt-dlg__muted"> — {{ excerpt }}</span></template>
        <span v-else class="nt-dlg__muted">还没有选</span>
      </p>
      <button class="trpg-btn" type="button" data-testid="link-picker-cancel" @click="cancel">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!picked" data-testid="link-picker-ok" @click="confirm">{{ confirmLabel }}</button>
    </footer>
  </div>
</template>
