<script setup lang="ts">
// 点一下正文里的图，正上方浮出来的一条（稿 §5.4.9）：说明、大小、看大图、换一张、存到我的素材、删除。大小用作者的 maxWidth（小 33%、中 66%、满 = 不写）。
import { computed } from 'vue'
import type { Editor } from '@tiptap/core'
import { NodeSelection } from '@tiptap/pm/state'
import Icon from '../../kit/Icon.vue'
import { imageOfEntry } from '../../../core/map/ref-images'

const props = defineProps<{ editor: Editor; pos: number; data: Record<string, unknown> }>()
const emit = defineEmits<{ view: [src: string, title: string]; swap: [pos: number]; keep: [src: string, title: string] }>()
const img = computed(() => imageOfEntry(props.data))
const SIZES = [{ id: 'small', label: '小', width: 33 }, { id: 'mid', label: '中', width: 66 }, { id: 'full', label: '满', width: null }] as const
const size = computed(() => SIZES.find((s) => s.width === (props.data.maxWidthUnits === '%' ? props.data.maxWidth : null))?.id ?? (props.data.maxWidth ? '' : 'full'))
function set(change: Record<string, unknown>): void {
  const next = Object.fromEntries(Object.entries({ ...props.data, ...change }).filter(([, v]) => v !== undefined && v !== ''))
  const tr = props.editor.state.tr.setNodeAttribute(props.pos, 'data', next)
  props.editor.view.dispatch(tr.setSelection(NodeSelection.create(tr.doc, props.pos)))
}
function drop(): void { const { state, view } = props.editor; view.dispatch(state.tr.deleteRange(props.pos, props.pos + 1)); view.focus() }
</script>

<template>
  <div class="nw-imgbar" data-testid="note-image-bar">
    <input class="nw-field" type="text" placeholder="说明" aria-label="图片说明" maxlength="200" :value="img?.title ?? ''" data-testid="note-image-title" @change="set({ title: ($event.target as HTMLInputElement).value.trim() })" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()">
    <div class="nw-mode" role="group" aria-label="大小"><button v-for="s in SIZES" :key="s.id" type="button" :aria-pressed="size === s.id" :data-testid="`note-image-${s.id}`" @click="set(s.width ? { maxWidth: s.width, maxWidthUnits: '%' } : { maxWidth: undefined, maxWidthUnits: undefined })">{{ s.label }}</button></div>
    <button class="nw-tb nw-tb--text" type="button" @click="emit('view', img?.src ?? '', img?.title ?? '')">看大图</button>
    <button class="nw-tb nw-tb--text" type="button" data-testid="note-image-swap" @click="emit('swap', pos)">换一张</button>
    <button class="nw-tb nw-tb--text" type="button" @click="emit('keep', img?.src ?? '', img?.title ?? '')">存到我的素材</button>
    <button class="nw-tb" type="button" title="删除" aria-label="删除这张图" data-testid="note-image-drop" @click="drop"><Icon name="trash" :size="15" /></button>
  </div>
</template>
