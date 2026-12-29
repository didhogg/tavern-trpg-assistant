<script setup lang="ts" generic="R extends TreeRow">
// 全插件同一种树（稿 §5.8，单元 2 指令 §3）：行、点、右键、键盘、拖、原地打字、只画看得见的都在这里。它不认识拖的是地图还是笔记：有哪些行、哪行能做什么、落下去怎样，全由用它的那边给。
//   滚动容器是外面最近的那个能滚的（左栏、弹窗），树自己只占高度。菜单整棵树只有一份，右键、⋯、长按、键盘打开的都是它。
import { DropdownMenuContent, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui'
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import Icon from '../Icon.vue'
import MenuBody from '../MenuBody.vue'
import type { MenuItem } from '../MoreMenu.vue'
import { hush } from '../hush-keys'
import { useToastStore } from '../../../stores/toast'
import { STEP, abovesOf, heightOf, indentOf, isDeep, moveBy, pieces, rowAt, topsOf, typeTo, windowOf, type Drop, type TreeRow, type Zone } from './types'
import { useDrag, type DragSrc } from './use-drag'

const props = defineProps<{
  rows: readonly R[]
  /** 念给读屏的名字。 */
  label: string
  testid?: string
  /** 拖着 src 停在 over 的这一段上：能不能放、松手做什么。不给 = 不能拖。 */
  drop?: (src: DragSrc, over: R, zone: Zone) => Drop
  /** 拖着 src 时，中间那一段算不算放进这一行（拖的东西不同答案不同）。不给 = 看 row.into。 */
  takes?: (src: DragSrc, over: R) => boolean
  /** 拖到树外面（画布）。 */
  outside?: (e: PointerEvent, src: DragSrc) => Drop | null
  /** 这个名字为什么不行；null = 可以。 */
  named?: (row: R | null, name: string) => string | null
  /** 正在新建的空格子：排在哪一行后面（空串 = 最前）。 */
  draft?: { after: string; depth: number; icon: string; hint: string } | null
  /** 行高不定、会折行：先按估的高度排，画出来再换成量到的。 */
  measure?: boolean
  /** 这棵树自己要用的键（落在正走到的那一行上）；返回 true = 用掉了。 */
  keys?: (e: KeyboardEvent, row: R) => boolean
}>()
const emit = defineEmits<{ /** e = 鼠标点的那一下（看有没有按着 Ctrl / ⌘）。 */ open: [row: R, e?: MouseEvent]; hover: [row: R | null]; toggle: [row: R]; menu: [key: string, row: R | null]; blank: [x: number, y: number]; rename: [row: R, name: string]; create: [name: string | null]; drag: [on: boolean] }>()
defineSlots<{ before?(p: { row: R }): unknown; icon?(p: { row: R }): unknown; mark?(p: { row: R }): unknown; after?(p: { row: R }): unknown; body?(p: { row: R }): unknown }>()

const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined), toast = useToastStore()
const root = ref<HTMLElement | null>(null), uid = `tv${Math.random().toString(36).slice(2, 8)}`
const coarse = typeof matchMedia === 'function' ? matchMedia('(pointer: coarse)') : null, touch = ref(!!coarse?.matches)
const onCoarse = (): void => { touch.value = !!coarse?.matches }
const at = computed(() => new Map(props.rows.map((r, i) => [r.key, i])))
const rowOf = (key: string): R | undefined => props.rows[at.value.get(key) ?? -1]
const aboves = computed(() => abovesOf(props.rows))

// ───── 只画看得见的 ─────
let box: HTMLElement | null = null, raf = 0, ro: ResizeObserver | null = null
const top = ref(0), view = ref(600), measured = shallowRef(new Map<string, number>())
/** 新建的空格子插在第几行前面。 */
const draftAt = computed(() => (props.draft ? (props.draft.after ? (at.value.get(props.draft.after) ?? -1) + 1 : 0) : -1))
const base = computed(() => props.rows.map((r) => (props.measure ? measured.value.get(r.key) : undefined) ?? heightOf(r, touch.value)))
const tops = computed(() => topsOf(base.value)), win = computed(() => windowOf(tops.value, top.value, view.value))
const shown = computed(() => props.rows.slice(win.value.start, win.value.end))
const above = computed(() => tops.value[win.value.start] ?? 0), below = computed(() => (tops.value.at(-1) ?? 0) - (tops.value[win.value.end] ?? 0))
function scrollerOf(el: HTMLElement | null): HTMLElement | null { for (let e = el?.parentElement ?? null; e; e = e.parentElement) if (/(auto|scroll)/.test(getComputedStyle(e).overflowY)) return e; return null }
function look(): void {
  raf = 0
  if (!root.value || !box) return
  top.value = box.getBoundingClientRect().top + box.clientTop - root.value.getBoundingClientRect().top; view.value = box.clientHeight || 600
}
const soon = (): void => { raf ||= requestAnimationFrame(look) }
// 量到的高度换掉估的：在看着的那一行上面的变了多少，滚动跟着补多少，看着的不跳
let sizes: ResizeObserver | null = null
const pending = new Map<string, number>()
function settle(): void {
  const first = rowAt(tops.value, Math.max(0, top.value))
  let shift = 0; const next = new Map(measured.value)
  for (const [k, h] of pending) { const i = at.value.get(k); if (i === undefined) continue; if (i < first) shift += h - base.value[i]!; next.set(k, h) }
  pending.clear(); measured.value = next
  if (shift && box) { box.scrollTop += shift; soon() }
}
function sized(el: unknown, key: string): void { if (props.measure && el instanceof HTMLElement && sizes) { el.dataset.tvSize = key; sizes.observe(el) } }
onMounted(() => {
  coarse?.addEventListener('change', onCoarse)
  box = scrollerOf(root.value); box?.addEventListener('scroll', soon, { passive: true }); ro = new ResizeObserver(soon); if (box) ro.observe(box)
  if (props.measure) { sizes = new ResizeObserver((l) => { for (const e of l) { const k = (e.target as HTMLElement).dataset.tvSize!, h = e.borderBoxSize[0]?.blockSize ?? e.contentRect.height; if (e.target.isConnected && h && Math.abs(h - (measured.value.get(k) ?? 0)) > 0.5) pending.set(k, h) } if (pending.size) requestAnimationFrame(settle) }) }
  look()
})
onBeforeUnmount(() => { coarse?.removeEventListener('change', onCoarse); box?.removeEventListener('scroll', soon); ro?.disconnect(); sizes?.disconnect(); cancelAnimationFrame(raf); clearTimeout(press); clearTimeout(flashing) })
watch(() => props.rows, () => soon(), { flush: 'post' })

/** 把第 i 行滚进来（贴着最近的边）。 */
function show(i: number): void {
  if (!box || !root.value || i < 0) return
  look()
  const a = tops.value[i]!, b = tops.value[i + 1]!
  if (a < top.value) box.scrollTop -= top.value - a; else if (b > top.value + view.value) box.scrollTop += b - top.value - view.value
  look()
}

// ───── 键盘走到哪 ─────
const walk = ref(''), focused = ref(false)
const walkAt = computed(() => at.value.get(walk.value) ?? -1)
function step(i: number): void { const r = props.rows[i]; if (r) { walk.value = r.key; show(i) } }
/** 焦点是鼠标、手指点来的：不滚。按下时列表自己一动，松手底下就换了一行，这一下点击就丢了。 */
let pointed = false
function byMouse(): void { pointed = true; setTimeout(() => { pointed = false }) }
function onFocus(): void {
  focused.value = true
  if (walkAt.value >= 0) return
  const i = Math.max(0, props.rows.findIndex((r) => r.current))
  if (pointed) walk.value = props.rows[i]?.key ?? ''; else step(i)
}
// 正走到的那一行没了（删了、收起来了）：走到原来那个位置上的那一行
watch(() => props.rows, (now, old) => { if (!walk.value || at.value.has(walk.value) || !old) return; const i = old.findIndex((r) => r.key === walk.value); walk.value = now[Math.min(Math.max(0, i), now.length - 1)]?.key ?? '' })
function onKeys(e: KeyboardEvent): void {
  if (e.isComposing || e.keyCode === 229 || (e.target as HTMLElement).closest('input, textarea')) return
  const i = walkAt.value, r = props.rows[i], mod = e.ctrlKey || e.metaKey
  const done = (): void => { e.preventDefault(); e.stopPropagation() }
  if (r && !mod && !e.altKey && props.keys?.(e, r)) { done(); return }
  if ((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu') { done(); if (r) openAtRow(r) ; return }
  if (e.key === 'Delete' || (e.key === 'Backspace' && e.metaKey)) { const x = r?.menu?.().find((m) => m.key === 'delete'); if (r && x) { done(); if (!x.disabled) emit('menu', 'delete', r); else if (x.reason) toast.push('info', x.reason, { ms: 3000 }) } return }
  if (mod || e.altKey) return
  if (e.key === 'Enter') { done(); if (r) emit('open', r); return }
  if (e.key === 'F2') { if (r?.rename) { done(); startRename(r.key); return } const x = r?.menu?.().find((m) => m.keys === 'F2'); if (r && x) { done(); if (!x.disabled) emit('menu', x.key, r); else if (x.reason) toast.push('info', x.reason, { ms: 3000 }) } return }
  const m = moveBy(e.key, props.rows, i)
  if (m) { done(); if ('to' in m) step(m.to); else emit('toggle', props.rows[m.toggle]!); return }
  if (e.key.length === 1 && e.key !== ' ') { const j = typeTo(props.rows, i, e.key); if (j >= 0) { done(); step(j) } }
}

// ───── 点、右键、长按 ─────
let press: ReturnType<typeof setTimeout> | undefined, pressAt: { x: number; y: number } | null = null, eaten = false
const free = (t: EventTarget | null): boolean => !(t as HTMLElement | null)?.closest('button, input, textarea, a, label, [data-tv-own]')
function down(e: PointerEvent, r: R): void {
  eaten = false; pressed()
  if (e.pointerType === 'touch') { pressAt = { x: e.clientX, y: e.clientY }; clearTimeout(press); press = setTimeout(() => { eaten = true; openMenu(e.clientX, e.clientY, r) }, 500); return }
  if (props.drop && r.drag && free(e.target)) begin(e, { key: r.key, name: r.name, icon: r.icon ?? '', row: r }, (e.currentTarget as HTMLElement).getBoundingClientRect())
}
function moved(e: PointerEvent): void { if (pressAt && Math.hypot(e.clientX - pressAt.x, e.clientY - pressAt.y) > 8) lift() }
function lift(): void { clearTimeout(press); pressAt = null }
function click(e: MouseEvent, r: R): void { if (wasDrag() || eaten || edit.value?.key === r.key || !free(e.target)) return; walk.value = r.key; emit('open', r, e) }

// ───── 菜单：整棵树一份 ─────
const menuAt = ref<{ x: number; y: number }>({ x: 0, y: 0 }), menuOpen = ref(false), menuItems = shallowRef<MenuItem[]>([]), menuRow = shallowRef<R | null>(null), menuFor = ref('')
/** 选了改名：菜单关上以后焦点给打字的格子，不还给树。 */
let after: (() => void) | null = null
function openMenu(x: number, y: number, row: R | null, items: MenuItem[] = row?.menu?.() ?? []): void {
  if (!items.length) return
  if (row) walk.value = row.key
  menuOpen.value = false; menuItems.value = items; menuRow.value = row; menuFor.value = row?.key ?? ''; menuAt.value = { x, y }
  void nextTick(() => { menuOpen.value = true })
}
function openAtRow(r: R): void { const i = at.value.get(r.key) ?? -1; show(i); void nextTick(() => { const b = root.value?.querySelector<HTMLElement>(`[data-tv="${CSS.escape(r.key)}"]`)?.getBoundingClientRect(); if (b) openMenu(b.right - 28, b.bottom - 4, r) }) }
function onMore(e: MouseEvent, r: R): void { const b = (e.currentTarget as HTMLElement).getBoundingClientRect(); openMenu(b.left, b.bottom + 2, r) }
function onContext(e: MouseEvent): void {
  if ((e.target as HTMLElement).closest('input, textarea')) return // 正在打字：留给系统的复制粘贴
  e.preventDefault(); e.stopPropagation(); lift()
  if (menuOpen.value && eaten) return // 长按已经开了
  const r = rowOf((e.target as HTMLElement).closest<HTMLElement>('[data-tv]')?.dataset.tv ?? '')
  if (r) openMenu(e.clientX, e.clientY, r); else emit('blank', e.clientX, e.clientY)
}
function choose(key: string): void { const r = menuRow.value; if (key === 'rename' && r?.rename) { after = () => startRename(r.key); return } if (menuItems.value.some((m) => m.key === key && m.typing)) { after = () => emit('menu', key, r); return } emit('menu', key, r) }
function menuKey(e: KeyboardEvent): void { hush(e); e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); menuOpen.value = false } }
function menuClosed(e: Event): void { e.preventDefault(); const f = after; after = null; if (f) f(); else if (!document.querySelector('.trpg-modal') && !root.value?.closest('[inert]')) root.value?.focus({ preventScroll: true }) }

// ───── 原地打字：改名、新建 ─────
const edit = ref<{ key: string; name: string; why: string } | null>(null), field = ref<HTMLInputElement | null>(null)
const takeField = (el: unknown): void => { field.value = el instanceof HTMLInputElement ? el : null }
const focusField = (): void => { void nextTick(() => { field.value?.focus({ preventScroll: true }); field.value?.select() }) }
function startRename(key: string): void { const i = at.value.get(key) ?? -1; if (i < 0) return; show(i); walk.value = key; edit.value = { key, name: props.rows[i]!.text ?? props.rows[i]!.name, why: '' }; focusField() }
watch(() => props.draft, (d, was) => { if (d && !was) { edit.value = { key: '', name: '', why: '' }; void nextTick(() => { show(Math.max(0, draftAt.value - 1)); focusField() }) } else if (!d && was && edit.value?.key === '') edit.value = null }, { immediate: true, flush: 'post' })
function typed(e: Event): void { if (edit.value) edit.value = { ...edit.value, name: (e.target as HTMLInputElement).value, why: '' } }
/** enter = 按了回车：不行就留着写原因；点别处：不行等于没改。 */
function commit(enter: boolean): void {
  const x = edit.value
  if (!x) return
  const row = x.key ? rowOf(x.key) ?? null : null, name = x.name.trim(), same = !name || name === (row?.text ?? row?.name), why = same ? null : [...name].length > 60 ? '名字最多 60 个字' : props.named?.(row, name) ?? null
  if (why && enter) { edit.value = { ...x, why }; return }
  edit.value = null
  if (row) { if (!same && !why) emit('rename', row, name) } else emit('create', same || why ? null : name)
  if (enter) root.value?.focus({ preventScroll: true })
}
function fieldKey(e: KeyboardEvent): void {
  e.stopPropagation()
  if (e.isComposing || e.keyCode === 229) return
  if (e.key === 'Enter') { e.preventDefault(); commit(true) }
  else if (e.key === 'Escape') { e.preventDefault(); hush(e); const isNew = edit.value?.key === ''; edit.value = null; if (isNew) emit('create', null); root.value?.focus({ preventScroll: true }) }
}

// ───── 拖 ─────
const { drag, pressed, begin, wasDrag, zoneOn } = useDrag({
  root, scroller: () => box, rowOf, drop: (s, over, z) => props.drop!(s, over as R, z), ...(props.takes ? { takes: (s: DragSrc, r: TreeRow) => props.takes!(s, r as R) } : {}), ...(props.outside ? { outside: (e: PointerEvent, s: DragSrc) => props.outside!(e, s) } : {}),
  expand: (r) => emit('toggle', r as R), live: (on) => emit('drag', on), failed: (e) => toast.push('error', e instanceof Error ? e.message : String(e)),
})
const bad = computed(() => { const p = drag.value?.live ? drag.value.plan : null; return !!p && !p.ok && !p.soft })
const hint = computed(() => { const p = drag.value?.plan; return p ? (p.ok ? p.hint : p.why) : '' })

// ───── 给外面用的 ─────
const lit = ref(''); let flashing: ReturnType<typeof setTimeout> | undefined
/** 露出这一行；flash = 闪一下。 */
function reveal(key: string, flash = true): void { void nextTick(() => { const i = at.value.get(key) ?? -1; if (i < 0) return; show(i); walk.value = key; if (flash) { lit.value = key; clearTimeout(flashing); flashing = setTimeout(() => { lit.value = '' }, 900) } }) }
defineExpose({ grab: (e: PointerEvent, s: DragSrc, b: DOMRect): void => { pressed(); if (props.drop) begin(e, s, b) }, wasDrag, reveal, rename: startRename, openMenu: (x: number, y: number, items: MenuItem[]) => openMenu(x, y, null, items), focus: (first = false) => { if (first) step(0); root.value?.focus({ preventScroll: true }) }, has: (e: { clientX: number }) => { const b = (box ?? root.value)?.getBoundingClientRect(); return !!b && e.clientX >= b.left && e.clientX <= b.right }, scroll: { get: () => box?.scrollTop ?? 0, set: (v: number) => void nextTick(() => { if (box) { box.scrollTop = v; look() } }) } })
/** 名字能换行的树，整棵又没有一行能拖：左边不留点阵的位。 */
const still = computed(() => props.rows.some((r) => r.wrap) && !props.rows.some((r) => r.drag))
const pad = (r: TreeRow): string => `calc(var(--tv-gut) + ${4 + indentOf(r) * STEP}px)`
</script>

<template>
  <div ref="root" class="tv" :class="{ 'is-dragging': drag?.live, 'is-bad': bad, 'is-touch': touch, 'is-still': still }" role="tree" tabindex="0" @mousedown.capture="byMouse" :aria-label="label" :aria-activedescendant="focused && walkAt >= 0 ? `${uid}-${walkAt}` : undefined" :data-testid="testid" @keydown="onKeys" @focus="onFocus" @blur="focused = false" @contextmenu="onContext">
    <div v-if="above" aria-hidden="true" :style="{ height: `${above}px` }" />
    <template v-for="(r, n) in shown" :key="r.key">
      <div v-if="draftAt === win.start + n" class="tv-row tv-new" :style="{ paddingLeft: pad({ ...r, depth: draft!.depth, leaf: false }) }"><span class="tv-tog" /><Icon :name="draft!.icon" :size="16" /><span class="tv-typing"><input :ref="takeField" class="tv-in" :value="edit?.name ?? ''" :placeholder="draft!.hint" :aria-label="draft!.hint" data-testid="tv-new" @input="typed" @blur="commit(false)" @keydown="fieldKey" /><small v-if="edit?.why" class="tv-why" role="alert">{{ edit.why }}</small></span></div>
      <div
        :id="`${uid}-${win.start + n}`" :ref="(el) => sized(el, r.key)" class="tv-row" role="treeitem" :aria-level="r.depth + 1" :aria-expanded="r.open" :aria-selected="!!r.current" :data-tv="r.key" :data-kind="r.kind" :title="r.hint ? `${r.path}\n${r.hint}` : r.path"
        :class="{ 'is-top': r.depth === 0, 'is-cur': r.current, 'is-up': aboves.has(r.key), 'is-dim': r.dim, 'is-deep': isDeep(r), 'is-walk': (focused && walk === r.key) || (menuOpen && menuFor === r.key), 'is-src': drag?.live && drag.src.key === r.key, 'is-lit': lit === r.key, 'is-two': !!r.line, 'is-free': measure, 'is-wrap': r.wrap, [`is-drop-${zoneOn(r.key)}`]: !!zoneOn(r.key) }"
        :style="{ paddingLeft: pad(r), '--tv-x': `calc(var(--tv-gut) + ${20 + indentOf(r) * STEP}px)`, '--tv-in': `calc(var(--tv-gut) + ${2 + indentOf(r) * STEP}px)`, ...(measure ? {} : { minHeight: `${heightOf(r, touch)}px` }) }"
        @pointerenter="emit('hover', r)" @pointerleave="emit('hover', null)" @pointerdown="down($event, r)" @pointermove="moved" @pointerup="lift" @pointercancel="lift" @click="click($event, r)"
      >
        <span v-if="drop && r.drag" class="tv-grip" aria-hidden="true"><Icon name="dots-six-vertical" :size="12" /></span>
        <button v-if="r.open !== undefined" class="tv-tog" type="button" tabindex="-1" :aria-label="r.open ? '收起' : '展开'" @click.stop="emit('toggle', r)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button><span v-else class="tv-tog" />
        <slot name="before" :row="r" />
        <slot name="icon" :row="r"><Icon v-if="r.icon" :name="r.icon" :size="16" class="tv-icon" /></slot>
        <!-- 名字能换行：⋯、数字排在字前面、浮在第一行右边，第二行起写满 -->
        <div v-if="r.wrap" class="tv-flow">
          <button v-if="r.menu" class="tv-more" type="button" tabindex="-1" aria-haspopup="menu" :aria-label="`${r.name} 的更多操作`" @click.stop="onMore($event, r)"><Icon name="dots-three" :size="16" /></button>
          <span v-else class="tv-more tv-more--none" aria-hidden="true" />
          <span v-if="r.count !== undefined" class="tv-count" :title="r.countTip">{{ r.count }}</span>
          <span class="tv-name"><template v-for="(p, k) in pieces(r.name, r.hits)" :key="k"><mark v-if="p.hit" class="tv-hit">{{ p.t }}</mark><template v-else>{{ p.t }}</template></template></span>
          <slot name="mark" :row="r" />
          <!-- 小字排在名字后面再往右浮：放得下就和名字同一行，放不下只会掉到名字下面，不会跑到上面 -->
          <span v-if="r.state" class="tv-state" :title="r.stateTip">{{ r.state }}</span>
          <div v-if="$slots.body" class="tv-body"><slot name="body" :row="r" /></div>
        </div>
        <template v-else>
          <span v-if="edit && edit.key === r.key" class="tv-typing"><input :ref="takeField" class="tv-in" :value="edit.name" aria-label="名字" data-testid="tv-rename" @input="typed" @blur="commit(false)" @keydown="fieldKey" /><small v-if="edit.why" class="tv-why" role="alert">{{ edit.why }}</small></span>
          <span v-else class="tv-text">
            <!-- 名字先，小标（mark）、灰字整个放得下才写：放不下的掉到看不见的第二行，不截半截；鼠标停住照样写全 -->
            <span class="tv-head"><span class="tv-name"><template v-for="(p, k) in pieces(r.name, r.hits)" :key="k"><mark v-if="p.hit" class="tv-hit">{{ p.t }}</mark><template v-else>{{ p.t }}</template></template></span><slot name="mark" :row="r" /><span v-if="r.hint" class="tv-hint">{{ r.hint }}</span></span>
            <span v-if="r.line" class="tv-line"><template v-for="(p, k) in pieces(r.line.text, r.line.hits)" :key="k"><mark v-if="p.hit" class="tv-hit">{{ p.t }}</mark><template v-else>{{ p.t }}</template></template></span>
          </span>
          <!-- 正在改名：后面的数字、⋯ 让开，格子用满这一行 -->
          <template v-if="edit?.key !== r.key">
            <span v-if="r.state" class="tv-state" :title="r.stateTip">{{ r.state }}</span>
            <span v-if="r.count !== undefined" class="tv-count" :title="r.countTip">{{ r.count }}</span>
            <slot name="after" :row="r" />
          </template>
          <button v-if="r.menu && edit?.key !== r.key" class="tv-more" type="button" tabindex="-1" aria-haspopup="menu" :aria-label="`${r.name} 的更多操作`" @click.stop="onMore($event, r)"><Icon name="dots-three" :size="16" /></button>
          <span v-else-if="edit?.key !== r.key" class="tv-more tv-more--none" aria-hidden="true" />
          <div v-if="$slots.body" class="tv-body"><slot name="body" :row="r" /></div>
        </template>
      </div>
    </template>
    <div v-if="draftAt >= rows.length" class="tv-row tv-new" :style="{ paddingLeft: pad({ key: '', kind: '', name: '', path: '', depth: draft!.depth }) }"><span class="tv-tog" /><Icon :name="draft!.icon" :size="16" /><span class="tv-typing"><input :ref="takeField" class="tv-in" :value="edit?.name ?? ''" :placeholder="draft!.hint" :aria-label="draft!.hint" data-testid="tv-new" @input="typed" @blur="commit(false)" @keydown="fieldKey" /><small v-if="edit?.why" class="tv-why" role="alert">{{ edit.why }}</small></span></div>
    <div v-if="below" aria-hidden="true" :style="{ height: `${below}px` }" />

    <DropdownMenuRoot v-model:open="menuOpen">
      <DropdownMenuTrigger as-child><span class="tv-anchor" aria-hidden="true" :style="{ left: `${menuAt.x}px`, top: `${menuAt.y}px` }" /></DropdownMenuTrigger>
      <DropdownMenuPortal :to="portalTarget">
        <DropdownMenuContent class="trpg-dropdown" align="start" :side-offset="0" :collision-padding="8" data-hush :data-testid="testid ? `${testid}-menu` : undefined" @close-auto-focus="menuClosed" @keydown="menuKey" @keyup.stop @keypress.stop>
          <MenuBody :items="menuItems" :testid="testid ? `${testid}-menu` : undefined" @select="choose" @key="menuKey" />
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
    <Teleport :to="portalTarget" :disabled="!portalTarget">
      <div v-if="drag?.live" class="tv-ghost" :style="{ left: `${drag.x - drag.dx}px`, top: `${drag.y + 8}px`, width: `${drag.w}px`, height: `${drag.h}px` }" data-testid="tv-ghost">
        <span class="tv-ghost__box"><Icon v-if="drag.src.icon" :name="drag.src.icon" :size="16" /><span class="tv-ghost__name">{{ drag.src.name }}</span><em v-if="drag.src.more">等 {{ drag.src.more }} 个</em></span>
        <span v-if="hint" class="tv-ghost__hint" :data-bad="bad ? 'true' : undefined" data-testid="tv-ghost-hint">{{ hint }}</span>
      </div>
    </Teleport>
  </div>
</template>
