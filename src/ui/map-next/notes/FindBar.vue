<script setup lang="ts">
// 在这篇里找：一条窄的，贴在正文上面。回车下一处，Shift+回车上一处，Esc 收起（只退这一层）。
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Editor } from '@tiptap/core'
import Icon from '../../kit/Icon.vue'
import { findKey } from './find'
import { pushLayer } from './layers'

const props = defineProps<{ editor: Editor; initial?: string }>()
const emit = defineEmits<{ close: [] }>()
const q = ref(props.initial ?? ''), n = ref(0), at = ref(0), input = ref<HTMLInputElement | null>(null)
function send(m: { q?: string; at?: number }): void {
  const v = props.editor.view
  v.dispatch(v.state.tr.setMeta(findKey, m).setMeta('addToHistory', false))
  const s = findKey.getState(v.state)!
  n.value = s.hits.length; at.value = s.at
  void nextTick(() => v.dom.querySelector('.nw-hit.is-now')?.scrollIntoView({ block: 'nearest' }))
}
function key(e: KeyboardEvent): void { if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return; e.preventDefault(); e.stopPropagation(); send({ at: at.value + (e.shiftKey ? -1 : 1) }) }
let off: (() => void) | undefined
watch(() => props.initial, (v) => { if (v !== undefined && v !== q.value) { q.value = v; send({ q: v, at: 0 }) } })
onMounted(() => { off = pushLayer(() => emit('close')); if (q.value) send({ q: q.value, at: 0 }); else input.value?.focus() })
onBeforeUnmount(() => { off?.(); if (!props.editor.isDestroyed) send({ q: '' }) })
</script>

<template>
  <div class="nw-find" role="search" data-testid="note-find">
    <input ref="input" v-model="q" class="nw-field" type="text" placeholder="在这篇里找" aria-label="在这篇里找" autocomplete="off" data-testid="note-find-q" @input="send({ q, at: 0 })" @keydown="key">
    <span class="nw-find__n" role="status">{{ q ? (n ? `${at + 1} / ${n}` : '没找到') : '' }}</span>
    <button class="nw-tb" type="button" :disabled="!n" title="上一处" aria-label="上一处" @click="send({ at: at - 1 })"><Icon name="caret-up" :size="14" /></button>
    <button class="nw-tb" type="button" :disabled="!n" title="下一处" aria-label="下一处" @click="send({ at: at + 1 })"><Icon name="caret-down" :size="14" /></button>
    <button class="nw-tb" type="button" title="收起" aria-label="收起" @click="emit('close')"><Icon name="x" :size="14" /></button>
  </div>
</template>
