<script setup lang="ts">
// 编辑时跟着正文走的几样（稿 §5.4.4、§5.4.5）：左边的 ＋ ⠿、选字浮条、打 / 和 @ 出来的单子。只在能改的时候挂上。
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type { Editor } from '@tiptap/core'
import { NodeSelection, TextSelection } from '@tiptap/pm/state'
import type { Snap } from './NoteBody.vue'
import BlockHandle from './BlockHandle.vue'
import ImageBar from './ImageBar.vue'
import InsertMenu from './InsertMenu.vue'
import MarkBar from './MarkBar.vue'
import Pop from './Pop.vue'
import type { InsertHooks, InsertItem } from './insert-items'
import type { Ask } from './suggest'

const props = defineProps<{ editor: Editor; snap: Snap; root: HTMLElement; ask: Ask | null; hooks: InsertHooks; touch?: boolean }>()

// ───── 打 / 出来的单子，和左边的 ＋、工具条的 ＋插入 叫出来的是同一张 ─────
const opened = shallowRef<(() => DOMRect | null) | null>(null)
const menu = ref<InstanceType<typeof InsertMenu> | null>(null)
/** 一个都对不上：单子自己收掉，打的字留着。 */
const none = ref<string | null>(null)
watch(() => props.ask?.range.from, () => { none.value = null })
const slash = computed(() => (props.ask?.char === '/' && none.value !== props.ask.query ? props.ask : null))
function pick(i: InsertItem): void {
  const a = slash.value
  opened.value = null
  if (a) props.editor.view.dispatch(props.editor.state.tr.delete(a.range.from, a.range.to))
  props.editor.view.focus()
  i.run(props.editor, props.hooks)
}
function open(at: () => DOMRect | null): void { opened.value = opened.value ? null : at }
defineExpose({ open, /** 打 / 或 @ 叫出来的单子正开着。 */ asking: (): boolean => !!slash.value, key: (e: KeyboardEvent): boolean => (e.key === 'Escape' ? false : !!slash.value && !!menu.value?.key(e)) })
/** 单子开着、焦点还在正文里：方向键和回车归单子。 */
function keys(e: KeyboardEvent): void { if (opened.value && !e.isComposing && menu.value?.key(e)) { e.preventDefault(); e.stopPropagation() } else if (opened.value && e.key.length === 1 && !e.ctrlKey && !e.metaKey) opened.value = null }

// ───── 选字浮条：松手才出，拖着选的时候不出 ─────
const held = ref(false), focused = ref(props.editor.isFocused)
const bubble = computed(() => !props.touch && !held.value && focused.value && props.snap.picked && props.editor.state.selection instanceof TextSelection && !opened.value && !props.ask)
function rect(): DOMRect | null {
  const { from, to } = props.editor.state.selection, view = props.editor.view
  if (from === to) return null
  const a = view.coordsAtPos(from), b = view.coordsAtPos(to, -1), one = Math.abs(a.top - b.top) < 4
  const top = Math.max(a.top, props.root.parentElement?.getBoundingClientRect().top ?? 0)
  return new DOMRect(one ? a.left : a.left, top, one ? Math.max(1, b.left - a.left) : 1, Math.max(1, b.bottom - top))
}
/** 点中的一张图。 */
const image = computed(() => { void props.snap; const s = props.editor.state.selection; return s instanceof NodeSelection && s.node.type.name === 'image' && !held.value ? { pos: s.from, data: s.node.attrs.data as Record<string, unknown> } : null })
const nodeRect = (pos: number) => (): DOMRect | null => (props.editor.view.nodeDOM(pos) as HTMLElement | null)?.getBoundingClientRect?.() ?? null
const down = (): void => { held.value = true }, up = (): void => { held.value = false }
const onFocus = (): void => { focused.value = true }, onBlur = (): void => { focused.value = false }
onMounted(() => { props.root.addEventListener('pointerdown', down); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true); props.root.addEventListener('keydown', keys, true); props.editor.on('focus', onFocus); props.editor.on('blur', onBlur) })
onBeforeUnmount(() => { props.root.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); props.root.removeEventListener('keydown', keys, true); props.editor.off('focus', onFocus); props.editor.off('blur', onBlur) })
</script>

<template>
  <BlockHandle v-if="!touch" :editor="editor" :snap="snap" :root="root" @add="opened = $event" />
  <Pop v-if="opened || slash" label="加东西" :at="opened ?? slash!.at" @close="opened = null"><InsertMenu ref="menu" :editor="editor" :query="opened ? '' : slash!.query" @pick="pick" @none="none = slash?.query ?? null" /></Pop>
  <Pop v-if="image" :key="image.pos" label="这张图" role="toolbar" side="above" loose :at="nodeRect(image.pos)" :within="() => root.getBoundingClientRect()"><ImageBar :editor="editor" :pos="image.pos" :data="image.data" @view="hooks.viewImage" @keep="hooks.keepImage" @swap="(p) => hooks.pickImage(p)" /></Pop>
  <Pop v-if="bubble" label="选中的字" role="toolbar" side="above" align="center" loose :at="rect" :within="() => root.getBoundingClientRect()"><div class="nw-bubble" data-testid="note-bubble"><MarkBar :editor="editor" :snap="snap" short><slot name="cite" /></MarkBar></div></Pop>
</template>
