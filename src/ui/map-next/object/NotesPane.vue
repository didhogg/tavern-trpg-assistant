<script setup lang="ts">
// 【笔记】（稿 §5.1.5）：放在这个东西上的，一篇一块，全文直接显示。地图右栏、人物页、物品卡、资料卡、地图设置同一个。
import { MAP_PANE, placeSource, refOfPill } from '../token/place-source'
import { startDrag, type PlaceSource } from '../token/placing'
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { hitRanges } from '../../../core/map/journal'
import { foldKey, noteOpen, paneHits, paneMove, paneNotes, pinnedNote, pinsAt, type NoteFolds, type PaneNote } from '../../../core/map/note-pane'
import { refKey, type HolderRef } from '../../../core/map/refs'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import { askMoveTo } from '../../kit/tree/ask'
import TreeTop from '../../kit/tree/TreeTop.vue'
import { pieces, type Drop, type TreeRow, type Zone } from '../../kit/tree/types'
import { useDrag } from '../../kit/tree/use-drag'
import NoteRead from '../notes/NoteRead.vue'
import { useNoteOps } from '../notes/note-ops'
import { opened, openNote } from '../notes/open'
import { landedNotes } from '../notes/pick-notes'
import { useNotesUi } from '../notes/use-notes'
import { isMac, keyText } from '../notes/layers'
import { RO_EDIT } from '../texts'
import { showBook } from '../notes/tree-state'
import { ADD_NOTE, useAddNote, writingOn } from './add-note'
import { usePinOps } from './pin-ops'
import type { ObjectModel } from './object-model'

const props = defineProps<{ /** null = 没有自己编号的（底图里的图形），写第一篇就在 spot 插图钉。 */ holder: HolderRef | null; spot?: { scene: string; x: number; y: number }; /** 它自己就是图钉。 */ pin?: ObjectModel['pin']; /** 这个东西叫什么。 */ title: string; readonly?: boolean }>()
const ui = useNotesUi(), map = ui.map, ops = useNoteOps(ui), add = useAddNote(() => props.holder ?? props.spot!, () => props.title), pins = usePinOps()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined), root = ref<HTMLElement | null>(null), me = computed(() => (props.holder ? refKey(props.holder) : ''))
const writable = computed(() => !props.readonly && !map.readOnly), off = computed(() => (writable.value ? {} : { disabled: true, reason: RO_EDIT }))
const held = computed(() => (props.holder ? paneNotes(map.heldRowsOf(props.holder), map.noteById, map.visibleById) : []))
/** 图钉插着的那一篇排在最上面；以前的版本能在图钉上再挂别的，照样列在下面。 */
const own = computed(() => (props.pin ? pinnedNote(props.pin, map.noteById, map.visibleById) : null)), isOwn = (n: PaneNote): boolean => n === own.value?.own
const all = computed(() => (own.value ? [own.value.own, ...held.value.filter((n) => n.key !== own.value!.own.key)] : held.value)), many = computed(() => all.value.length > 1)

/** 底图里的图形：从它这里插过的图钉。限知下看不到的，pinsOf 本来就不给。 */
const stuck = computed(() => (!props.holder && props.spot ? pinsAt(map.pinsOf(props.spot.scene), props.spot) : []))

// ───── 记在本机的：哪几篇开着、怎么排 ─────
const read = <T>(k: string, or: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T ?? or } catch { return or } }
const save = (k: string, v: unknown): void => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* 记不住只影响下次打开的样子 */ } }
const folds = ref(read<NoteFolds>('trpg:np-open', {})), order = ref(read<'manual' | 'name'>('trpg:np-order', 'manual'))
const limited = computed(() => map.local?.sight === 'limited')
/** 排在最前的那一篇（全知下默认展开它）。 */
const firstKey = computed(() => (order.value === 'name' ? [...all.value].sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN', { numeric: true })) : all.value)[0]?.key)
const unfolded = (key: string): boolean => noteOpen(folds.value, limited.value, key, key === firstKey.value)
/** 只记用户动过的；别的东西上记下的不动。 */
function setOpen(keys: readonly string[], open: boolean): void {
  folds.value = { ...read<NoteFolds>('trpg:np-open', {}), ...Object.fromEntries(keys.map((k) => [foldKey(limited.value, k), open])) }
  save('trpg:np-open', folds.value)
}
const flip = (k: string): void => setOpen([k], !unfolded(k))
const allOpen = computed(() => all.value.every((n) => unfolded(n.key)))
const toggleAll = (): void => setOpen(all.value.map((n) => n.key), !allOpen.value)
function setOrder(m: 'manual' | 'name'): void { order.value = m; save('trpg:np-order', m) }

// ───── 搜：只留搜到的几篇，字标出来，回车下一处 ─────
const query = ref(''), only = ref<string | null>(null), finding = ref(false), top = ref<InstanceType<typeof TreeTop> | null>(null), q = computed(() => query.value.trim())
const list = computed(() => {
  const l = paneHits(only.value && q.value ? all.value.filter((n) => n.key === only.value) : all.value, q.value)
  return order.value === 'name' ? [...l].sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN', { numeric: true })) : l
})
const isOpen = (n: PaneNote): boolean => !!q.value || unfolded(n.key)
const bodies = new Map<string, InstanceType<typeof NoteRead>>(), at = ref(0), total = ref(0)
const take = (k: string) => (el: unknown): void => { if (el) bodies.set(k, el as InstanceType<typeof NoteRead>); else bodies.delete(k) }
/** 标题里中的在前，接着是正文里的，一篇一篇往下数。 */
const titleHits = (n: PaneNote): number => (q.value ? hitRanges(n.name, q.value).length : 0)
const starts = computed(() => { let i = 0; return new Map(list.value.map((n) => { const from = i; i += titleHits(n) + (inBody.value.get(n.key) ?? 0); return [n.key, from] as const })) })
const inBody = ref<ReadonlyMap<string, number>>(new Map())
async function mark(go: boolean): Promise<void> {
  await nextTick()
  const s = q.value, count = new Map(list.value.map((n) => [n.key, bodies.get(n.key)?.find(s, -1) ?? 0]))
  inBody.value = count; total.value = list.value.reduce((k, n) => k + titleHits(n) + (count.get(n.key) ?? 0), 0)
  if (!s || !total.value) { at.value = 0; return }
  at.value = ((at.value % total.value) + total.value) % total.value
  for (const n of list.value) {
    const i = at.value - starts.value.get(n.key)! - titleHits(n)
    if (i >= 0 && i < (count.get(n.key) ?? 0)) bodies.get(n.key)!.find(s, i)
  }
  if (go) { await nextTick(); (root.value?.querySelector<HTMLElement>('.np-name .tv-hit.is-now') ?? [...bodies.values()].map((b) => b.now()).find(Boolean))?.scrollIntoView({ block: 'center' }) }
}
watch(q, () => { at.value = 0; void mark(false) }, { flush: 'post' })
watch(list, () => { if (q.value) void mark(false) }, { flush: 'post' })
function step(back?: boolean): void { at.value += back ? -1 : 1; void mark(true) }
function stop(): void { finding.value = false; only.value = null; query.value = ''; root.value?.focus({ preventScroll: true }) }
/** Ctrl+F，或某一篇的 在这篇里找。 */
function find(key?: string): void { if (!all.value.length) return; only.value = key ?? null; finding.value = true; void nextTick(() => top.value?.focus()) }
const keep = { save: () => scroller()?.scrollTop ?? 0, back: (v: unknown) => void nextTick(() => scroller()?.scrollTo({ top: v as number })) }
function scroller(): HTMLElement | null { for (let e = root.value?.parentElement; e; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY)) return e; return null }
function key(e: KeyboardEvent): void { if (!e.isComposing && (isMac ? e.metaKey : e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'f' && all.value.length) { e.preventDefault(); e.stopPropagation(); find() } }

// ───── 每篇的 ⋯、换先后 ─────
const alive = computed(() => all.value.filter((n) => !n.gone && !isOwn(n)))
function menu(n: PaneNote): MenuItem[] {
  const swap = [{ key: 'swap', label: '换成别的笔记…', ...off.value }, { key: 'unpin', label: '从地图上拿掉', ...off.value }]
  if (isOwn(n)) return n.gone ? swap : [{ key: 'edit', label: '编辑', ...off.value }, { key: 'find', label: '在这篇里找', keys: keyText('Ctrl+F') }, ...swap, { key: 'delete', label: '删除笔记', danger: true, sep: true, ...off.value }]
  if (n.gone) return [{ key: 'off', label: `从「${props.title}」拿掉`, ...off.value }]
  const i = alive.value.indexOf(n), end = alive.value.length - 1, why = order.value === 'name' ? { disabled: true, reason: '按名称排列中，先切到手动顺序' } : null
  const it = (k: string, label: string, stop: boolean): MenuItem => ({ key: k, label, ...(why ?? (stop ? { disabled: true } : {})) })
  return [
    { key: 'edit', label: '编辑', ...off.value }, { key: 'find', label: '在这篇里找', keys: keyText('Ctrl+F') }, { key: 'off', label: `从「${props.title}」拿掉`, ...off.value },
    ...(alive.value.length > 1 ? [{ key: 'arrange', label: '整理位置', sep: true, ...off.value, children: [it('m:up', '上移', i <= 0), it('m:down', '下移', i === end), it('m:first', '移到最前', i <= 0), it('m:last', '移到最后', i === end), it('m:at', '移到指定位置…', false)] }] : []),
    { key: 'delete', label: '删除笔记', danger: true, sep: true, ...off.value },
  ]
}
const at_ = (n: PaneNote): { note: string; page?: string } => ({ note: n.unit.note, ...(n.unit.page ? { page: n.unit.page } : {}) })
function move(n: PaneNote, to: number): void { const l = paneMove(alive.value, n.key, to); if (l) ops.undoToast('已调整位置', map.orderHeldAt(props.holder!, l)) }
async function run(k: string, n: PaneNote): Promise<void> {
  const i = alive.value.indexOf(n)
  try {
    if (k === 'edit') openNote({ ...at_(n), edit: true })
    else if (k === 'find') find(n.key)
    else if (k === 'off') await ops.takeOff(n.unit, { name: props.title, holder: props.holder })
    else if (k === 'swap') pins.swap(props.pin!.scene, props.pin!.id)
    else if (k === 'unpin') await pins.takeOff(props.pin!.scene, props.pin!.id, map.scenes.find((s) => s._id === props.pin!.scene)?.name ?? props.title, n.unit)
    else if (k === 'delete') await ops.removeNote(n.unit)
    else if (k === 'm:at') {
      const rest = alive.value.filter((x) => x !== n), got = await askMoveTo({ title: '移到指定位置', lead: `把「${n.name}」放到哪里`, choices: [{ key: '0', label: '最前面', ...(i === 0 ? { here: true } : {}) }, ...rest.map((x, j) => ({ key: String(j + 1), label: `「${x.name}」后面`, ...(i === j + 1 ? { here: true } : {}) }))] })
      if (got) move(n, Number(got.key))
    } else if (k.startsWith('m:')) move(n, { 'm:up': i - 1, 'm:down': i + 1, 'm:first': 0 }[k] ?? alive.value.length - 1)
  } catch (e) { ops.fail('没能完成', e) }
}
const rowOf = (k: string): TreeRow | undefined => { const n = all.value.find((x) => x.key === k); return n && !n.gone && !isOwn(n) ? { key: n.key, name: n.name, kind: 'note', depth: 0, path: n.name } : undefined }
function drop(s: { key: string }, over: TreeRow, z: Zone): Drop {
  const l = alive.value, from = l.findIndex((n) => n.key === s.key), i = l.findIndex((n) => n.key === over.key) + (z === 'after' ? 1 : 0), to = i > from ? i - 1 : i
  return to === from ? { ok: false, why: '已经在这里', soft: true } : { ok: true, hint: to === 0 ? '放到最前面' : `放到「${l.filter((n) => n.key !== s.key)[to - 1]!.name}」后面`, run: () => move(l[from]!, to) }
}
const { drag, pressed, begin, wasDrag, zoneOn } = useDrag({ root, scroller, rowOf, drop, expand: () => undefined, failed: (e) => ops.fail('没能调整', e) })
function press(e: PointerEvent, n: PaneNote): void { pressed(); if (many.value && writable.value && order.value === 'manual' && !q.value && !n.gone && !isOwn(n)) begin(e, { key: n.key, name: n.name, icon: 'file-text' }, (e.currentTarget as HTMLElement).getBoundingClientRect()) }
const hint = computed(() => { const p = drag.value?.live ? drag.value.plan : null; return p ? (p.ok ? p.hint : p.why) : '' })
const see = (n: PaneNote): void => { if (!wasDrag()) openNote({ ...at_(n), ...(q.value && n.text.toLowerCase().includes(q.value.toLowerCase()) ? { find: q.value } : {}) }) }

// ───── 刚放上来、刚写好的：滚到那一篇，闪一下 ─────
const lit = ref<ReadonlySet<string>>(new Set()); let dim: ReturnType<typeof setTimeout> | undefined
function flash(keys: string[]): void {
  if (!keys.length) return
  lit.value = new Set(keys); clearTimeout(dim); dim = setTimeout(() => { lit.value = new Set() }, 1200)
  void nextTick(() => root.value?.querySelector('.np-note.is-lit')?.scrollIntoView({ block: 'nearest' }))
}
watch(landedNotes, (l) => { if (l?.holder !== me.value) return; landedNotes.value = null; flash(all.value.filter((n) => l.notes.includes(n.unit.note)).map((n) => n.key)) }, { immediate: true })
let had = new Set<string>()
watch(writingOn, (w) => { if (w === me.value) had = new Set(all.value.map((n) => n.key)) })
watch(opened, (on) => { if (on || writingOn.value !== me.value) return; writingOn.value = null; flash(all.value.filter((n) => !had.has(n.key)).map((n) => n.key)) })
onBeforeUnmount(() => clearTimeout(dim))
defineExpose({ find })

// ───── 正文里的名字拖上图（P8-6A §5.9）：只有地图右栏里看正文时给 ─────
const pane = inject(MAP_PANE, null)
function markDraggable(el: HTMLElement): void { el.title = '按住拖到地图上'; el.style.cursor = 'grab' }
function pillSource(e: Event): { el: HTMLElement; source: PlaceSource } | null {
  const el = pane ? (e.target as HTMLElement).closest<HTMLElement>('.nw-pill[data-raw]') : null
  // 作者标签第一次指上去才认：认好了补上手形和提示
  const source = el ? placeSource(refOfPill(el.dataset.raw ?? '', () => { const got = placeSource(refOfPill(el.dataset.raw ?? ''), { keep: true }); if (got) markDraggable(el) }), { keep: true }) : null
  return el && source ? { el, source } : null
}
function pillDown(e: PointerEvent): void { const got = pillSource(e); if (got) startDrag(e, got.source, () => {}) }
function pillOver(e: PointerEvent): void { const got = pillSource(e); if (got) markDraggable(got.el) }
</script>

<template>
  <div ref="root" class="np" :class="{ 'has-top': many || finding }" tabindex="-1" data-testid="notes-pane" @keydown="key" @pointerdown="pillDown" @pointerover="pillOver" @dragstart="(e) => { if (pillSource(e)) e.preventDefault() }">
    <TreeTop
      v-if="many || finding" ref="top" v-model:query="query" class="np-top" :placeholder="only || !many ? '在这篇里找…' : '搜标题和正文…'" :sort="many ? order : undefined" :all-open="allOpen" :no-all="!many" testid="np" :keep="keep"
      :hits="q ? (total ? `${at + 1}/${total}` : '没找到') : ''" :closable="finding" @sort="setOrder" @all="toggleAll" @enter="step" @close="stop"
    />
    <div v-if="!all.length" class="np-empty" data-testid="notes-empty">
      <template v-if="stuck.length"><button v-for="p in stuck" :key="p.id" class="np-book" type="button" data-testid="np-stuck" @click="map.select('pin', p.id, 'pane')"><Icon name="push-pin-fill" :size="14" /><span>{{ p.name }}</span><Icon name="caret-right" :size="14" /></button></template>
      <p v-else>还没有笔记。</p>
      <template v-if="writable">
        <p class="np-soft">{{ holder ? '写下跑到这里时要看的东西，下次点它就直接看到。' : stuck.length ? '再写一篇，会再插一个图钉。' : '会在这里插一个图钉。' }}</p>
        <div class="np-btns"><button v-for="a in ADD_NOTE" :key="a.key" class="trpg-btn trpg-btn--small" type="button" :data-testid="`notes-empty-${a.key}`" @click="add(a.key)">{{ a.label }}</button></div>
      </template>
    </div>
    <div v-else-if="q && !list.length" class="np-empty"><p>没有写着「{{ q }}」的。</p><button class="trpg-btn trpg-btn--small" type="button" @click="stop">清空搜索</button></div>
    <article v-for="n in list" :key="n.key" class="np-note" :class="{ 'is-open': n.gone ? isOwn(n) && writable : isOpen(n), 'is-lit': lit.has(n.key), 'is-before': zoneOn(n.key) === 'before', 'is-after': zoneOn(n.key) === 'after' }" :data-tv="n.key" :data-testid="`np-${n.unit.note}`">
      <header class="np-head">
        <button v-if="!n.gone" class="np-tog" type="button" :aria-expanded="isOpen(n)" :aria-label="isOpen(n) ? `收起「${n.name}」` : `展开「${n.name}」`" :disabled="!!q" @click="flip(n.key)"><Icon :name="isOpen(n) ? 'caret-down' : 'caret-right'" :size="12" /></button>
        <span v-if="n.gone" class="np-lost">{{ isOwn(n) ? '这个图钉的笔记已经不在了' : n.name ? `《${n.name}》里的这一篇已经不在了` : '这篇笔记已经不在了' }}</span>
        <Icon v-if="!n.gone" :name="n.secret ? 'lock' : 'file-text'" :size="16" class="np-icon" :aria-label="n.secret ? '秘密' : undefined" />
        <button v-if="!n.gone" class="np-name" type="button" data-testid="np-open" @pointerdown="press($event, n)" @click="see(n)"><template v-for="(p, i) in pieces(n.name, q ? hitRanges(n.name, q) : [])" :key="i"><mark v-if="p.hit" class="tv-hit" :class="{ 'is-now': at === starts.get(n.key)! + pieces(n.name, hitRanges(n.name, q)).slice(0, i).filter((x) => x.hit).length }">{{ p.t }}</mark><template v-else>{{ p.t }}</template></template></button>
        <MoreMenu v-if="!(n.gone && isOwn(n) && writable)" :label="n.name || '这篇笔记'" :items="menu(n)" :testid="`np-menu-${n.unit.note}`" @select="run($event, n)" />
      </header>
      <div v-if="n.gone ? isOwn(n) && writable : isOpen(n)" class="np-body">
        <NoteRead v-if="!n.gone" :ref="take(n.key)" :note="n.unit.note" :page="n.page" :readonly="readonly" :on="holder ? { holder, name: title } : undefined" />
        <div v-if="n.gone" class="np-btns"><button v-for="m in menu(n)" :key="m.key" class="trpg-btn trpg-btn--small" type="button" @click="run(m.key, n)">{{ m.label }}</button></div>
        <button v-if="isOwn(n) && own!.whole" class="np-book" type="button" data-testid="np-book" @click="showBook(n.unit.note)"><span>整本 {{ own!.whole }} 篇</span><Icon name="caret-right" :size="14" /></button>
      </div>
    </article>
    <Teleport :to="portalTarget" :disabled="!portalTarget">
      <div v-if="drag?.live" class="tv-ghost" :style="{ left: `${drag.x - drag.dx}px`, top: `${drag.y + 8}px`, width: `${drag.w}px`, height: `${drag.h}px` }">
        <span class="tv-ghost__box"><Icon name="file-text" :size="16" /><span class="tv-ghost__name">{{ drag.src.name }}</span></span><span v-if="hint" class="tv-ghost__hint">{{ hint }}</span>
      </div>
    </Teleport>
  </div>
</template>
