<script setup lang="ts">
// 左边的 ＋ ⠿（稿 §5.4.1、§5.4.5）：鼠标到哪一块才出哪一块的，画在左边留的空里，出来时正文不动。＋ 在下面加（按住 Alt 加在上面），⠿ 按住拖是挪，点一下出菜单。
//   拖放用 ProseMirror 自己的（view.dragging + 落点线），放不进去的地方没有落点线。照 Tiptap 官方拖动抓手的做法（MIT），只写了找块和摆位置。
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { NodeSelection, TextSelection } from '@tiptap/pm/state'
import type { Editor } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import Icon from '../../kit/Icon.vue'
import FormatMenu from './FormatMenu.vue'
import Pop from './Pop.vue'
import { copyUnit, dropUnit, moveUnit, openLine, toggleSecret, type Unit } from './commands'
import type { Snap } from './NoteBody.vue'
import { keyText } from './layers'
import { closeHistory } from '@tiptap/pm/history'
import { LISTS } from '../../../core/map/note-doc'
import { makeRoll, nodeOn, setHead, setWidths, hasHead, tableInfo } from './table/ops'

const props = defineProps<{ editor: Editor; snap: Snap; root: HTMLElement }>()
const emit = defineEmits<{ add: [at: () => DOMRect | null] }>()
const unit = shallowRef<Unit | null>(null)
const top = ref(0)
const menu = ref<'main' | 'kind' | 'dice' | null>(null)
const grip = ref<HTMLElement | null>(null)
let dragging = false

const domAt = (pos: number): HTMLElement | null => { const d = props.editor.view.nodeDOM(pos); return d instanceof HTMLElement ? d : null }
/** 这个高度上的那一块；在列表里就是那一项。 */
function find(y: number): Unit | null {
  const doc = props.editor.state.doc
  let hit: Unit | null = null
  const within = (pos: number, pad = 4): boolean => { const r = domAt(pos)?.getBoundingClientRect(); return !!r && y >= r.top - pad && y <= r.bottom + pad }
  const items = (list: PMNode, at: number): void => list.forEach((li, off) => { const p = at + 1 + off; if (!within(p, 1)) return; hit = { pos: p, node: li }; let q = p + 1; li.forEach((k) => { if (LISTS.has(k.type.name)) items(k, q); q += k.nodeSize }) })
  doc.forEach((n, pos) => { if (hit || !within(pos)) return; hit = { pos, node: n }; if (LISTS.has(n.type.name)) items(n, pos) })
  return hit
}
function move(e: PointerEvent): void {
  if (e.pointerType === 'touch' || menu.value || dragging || e.buttons) return
  const u = find(e.clientY)
  unit.value = u
  if (!u) return
  settle(u)
}
/** 摆到这一块第一行的旁边；这一块自己变高变矮了（掷出结果）再摆一次。 */
let seen = 0
const ro = new ResizeObserver(() => { cancelAnimationFrame(seen); seen = requestAnimationFrame(() => { const u = unit.value && !dragging ? live() : null; if (u && !menu.value) settle(u, false) }) })
function settle(u: Unit, watch = true): void {
  const dom = domAt(u.pos), box = props.root.getBoundingClientRect()
  if (!dom) { unit.value = null; return }
  if (watch) { ro.disconnect(); ro.observe(dom) }
  // 和这一块的第一行字对齐
  const line = dom.querySelector('p, h1, h2, input') ?? dom, r = (u.node.isAtom ? dom : line).getBoundingClientRect(), h = u.node.isAtom ? 24 : Math.min(r.height, parseFloat(getComputedStyle(line).lineHeight) || 24)
  top.value = Math.round((u.node.type.name === 'table' ? dom.querySelector('table')!.getBoundingClientRect().top - 9 : r.top + h / 2) - box.top)
}
function leave(): void { if (!menu.value && !dragging) unit.value = null }
onMounted(() => { props.root.addEventListener('pointermove', move); props.root.addEventListener('pointerleave', leave) })
onBeforeUnmount(() => { ro.disconnect(); cancelAnimationFrame(seen); props.root.removeEventListener('pointermove', move); props.root.removeEventListener('pointerleave', leave) })
const live = (): Unit | null => { const u = unit.value; if (!u) return null; const n = nodeOn(props.editor.state.doc, u.pos); return n ? { pos: u.pos, node: n } : null }
/** 菜单里的每一下单独算一步撤销。 */
const dispatch = (tr: import('@tiptap/pm/state').Transaction): void => props.editor.view.dispatch(tr.docChanged ? closeHistory(tr) : tr)

function add(e: MouseEvent): void {
  const u = live()
  if (!u) return
  const blank = u.node.type.name === 'paragraph' && !u.node.content.size
  if (blank) dispatch(props.editor.state.tr.setSelection(TextSelection.create(props.editor.state.doc, u.pos + 1)))
  else openLine(props.editor.state, dispatch, u, e.altKey)
  props.editor.view.focus()
  emit('add', () => { const s = props.editor.state.selection.from; const c = props.editor.view.coordsAtPos(s); return new DOMRect(c.left, c.top, 1, c.bottom - c.top) })
  unit.value = null
}
function pick(): void {
  const u = live()
  if (!u) return
  if (menu.value) { menu.value = null; return }
  // 光标放进这一块，单子里的勾和灰才是它的
  if (u.node.isAtom || u.node.type.name === 'table') dispatch(props.editor.state.tr.setSelection(NodeSelection.create(props.editor.state.doc, u.pos))); else { dispatch(props.editor.state.tr.setSelection(TextSelection.near(props.editor.state.doc.resolve(u.pos + 1)))); props.editor.view.focus() }
  menu.value = 'main'
}
function act(f: (u: Unit) => void): void { const u = live(); menu.value = null; if (u) f(u); unit.value = null; props.editor.view.focus() }
function secret(): void { act((u) => { const s = props.editor.state; dispatch(s.tr.setSelection(NodeSelection.create(s.doc, u.pos))); toggleSecret(props.editor.state, dispatch) }) }

// ───── 整张表 ─────
const isTable = computed(() => { void menu.value; return unit.value?.node.type.name === 'table' })
const info = computed(() => { void menu.value; const u = live(); return u && u.node.type.name === 'table' ? { head: hasHead(u.node), roll: !!tableInfo(u.node).roll } : null })
const DICE = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100']
function nameIt(): void { act((u) => { if (u.node.attrs.caption === null) dispatch(props.editor.state.tr.setNodeAttribute(u.pos, 'caption', '')); const el = domAt(u.pos); setTimeout(() => el?.querySelector<HTMLInputElement>('.nw-table__cap')?.focus(), 0) }) }

function drag(e: DragEvent): void {
  const u = live(), view = props.editor.view
  if (!u || !e.dataTransfer) { e.preventDefault(); return }
  dragging = true; menu.value = null
  const sel = NodeSelection.create(view.state.doc, u.pos), slice = sel.content()
  view.dispatch(view.state.tr.setSelection(sel))
  const { dom, text } = view.serializeForClipboard(slice)
  e.dataTransfer.clearData(); e.dataTransfer.setData('text/html', dom.innerHTML); e.dataTransfer.setData('text/plain', text); e.dataTransfer.effectAllowed = 'copyMove'
  const ghost = domAt(u.pos); if (ghost) e.dataTransfer.setDragImage(ghost, 0, 0)
  view.dragging = { slice, move: true, node: sel } as never
}
function dropped(): void { const { view } = props.editor; dragging = false; unit.value = null; setTimeout(() => { view.dragging = null }, 60) }
</script>

<template>
  <div v-show="unit" class="nw-handle" :style="{ top: `${top}px` }" data-testid="note-handle">
    <button class="nw-handle__b" type="button" tabindex="-1" title="在下面加（按住 Alt 加在上面）" aria-label="在下面加一段" data-testid="note-handle-add" @mousedown.prevent @click="add"><Icon name="plus" :size="14" /></button>
    <button ref="grip" class="nw-handle__b nw-handle__grip" type="button" tabindex="-1" draggable="true" data-pop-owner title="按住拖是挪，点一下出菜单" aria-label="这一段的菜单" aria-haspopup="menu" :aria-expanded="!!menu" data-testid="note-handle-grip" @click="pick" @dragstart="drag" @dragend="dropped"><Icon name="dots-six-vertical" :size="14" /></button>
    <Pop v-if="menu" label="这一段" :at="() => grip?.getBoundingClientRect() ?? null" @close="menu = null">
      <FormatMenu v-if="menu === 'kind'" :editor="editor" :snap="snap" kind-only @done="menu = null" />
      <div v-else-if="menu === 'dice'" class="nw-menu"><button v-for="d in DICE" :key="d" class="nw-menu__item" type="button" role="menuitem" :data-testid="`note-table-${d}`" @click="act((u) => dispatch(makeRoll(editor.state, u.pos, d)))">{{ d }}</button></div>
      <div v-else-if="isTable && info" class="nw-menu" data-testid="note-table-main">
        <button class="nw-menu__item" type="button" role="menuitem" aria-haspopup="menu" data-testid="note-table-toroll" @click="menu = 'dice'"><span>{{ info.roll ? '换一种骰子' : '变成随机表' }}</span><Icon name="caret-right" :size="12" /></button>
        <button class="nw-menu__item" type="button" role="menuitem" data-testid="note-table-name" @click="nameIt"><span>表名</span></button>
        <button class="nw-menu__item" type="button" role="menuitemcheckbox" :aria-checked="info.head" data-testid="note-table-head" @click="act((u) => dispatch(setHead(editor.state, u.pos, !info!.head)))"><span>第一行当表头</span><span class="nw-switch" :data-on="info.head" aria-hidden="true" /></button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((u) => dispatch(setWidths(editor.state, u.pos, null)))"><span>列宽平均</span></button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="act((u) => copyUnit(editor.state, dispatch, u))"><span>复制整张表</span></button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="secret"><span>秘密</span></button>
        <button class="nw-menu__item nw-menu__item--danger nw-menu__item--sep" type="button" role="menuitem" data-testid="note-table-drop" @click="act((u) => dropUnit(editor.state, dispatch, u))"><span>删除整张表</span></button>
      </div>
      <div v-else class="nw-menu">
        <button class="nw-menu__item" type="button" role="menuitem" aria-haspopup="menu" data-testid="note-unit-kind" @click="menu = 'kind'"><span>变成</span><Icon name="caret-right" :size="12" /></button>
        <button class="nw-menu__item" type="button" role="menuitem" data-testid="note-unit-copy" @click="act((u) => copyUnit(editor.state, dispatch, u))"><span>复制一份</span></button>
        <button class="nw-menu__item" type="button" role="menuitem" data-testid="note-unit-up" @click="act((u) => moveUnit(editor.state, dispatch, -1, u))"><span>往上挪</span><kbd>{{ keyText('Alt+↑') }}</kbd></button>
        <button class="nw-menu__item" type="button" role="menuitem" data-testid="note-unit-down" @click="act((u) => moveUnit(editor.state, dispatch, 1, u))"><span>往下挪</span><kbd>{{ keyText('Alt+↓') }}</kbd></button>
        <button class="nw-menu__item" type="button" role="menuitem" data-testid="note-unit-secret" @click="secret"><span>秘密</span></button>
        <button class="nw-menu__item nw-menu__item--danger nw-menu__item--sep" type="button" role="menuitem" data-testid="note-unit-drop" @click="act((u) => dropUnit(editor.state, dispatch, u))"><span>删除</span></button>
      </div>
    </Pop>
  </div>
</template>
