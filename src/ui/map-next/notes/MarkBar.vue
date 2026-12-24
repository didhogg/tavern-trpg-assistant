<script setup lang="ts">
// 格式 ▾、B I U S、秘密、@ 引用：工具条和选字浮条是同样的按钮、同样的次序（稿 §5.4.5）。
import { computed, ref } from 'vue'
import type { Editor } from '@tiptap/core'
import type { Snap } from './NoteBody.vue'
import Icon from '../../kit/Icon.vue'
import FormatMenu from './FormatMenu.vue'
import Pop from './Pop.vue'
import { toggleSecret, type Kind } from './commands'
import { keyText } from './layers'

const props = defineProps<{ editor: Editor; snap: Snap; /** 浮条上只写「格式」，省地方。 */ short?: boolean }>()
const emit = defineEmits<{ cite: [] }>()
const NAMES: Record<Kind, string> = { p: '正文', h1: '大标题', h2: '小标题', ul: '圆点', ol: '编号', task: '清单', quote: '引文', callout: '提示框' }
const name = computed(() => NAMES[props.snap.kind])
const open = ref(false)
const btn = ref<HTMLElement | null>(null)
const mark = (m: 'bold' | 'italic' | 'underline' | 'strike'): void => { props.editor.view.focus(); props.editor.chain().toggleMark(m).run() }
const secret = (): void => { toggleSecret(props.editor.state, (tr) => props.editor.view.dispatch(tr)); props.editor.view.focus() }
const MARKS = [{ id: 'bold', icon: 'text-b', label: '粗体', key: 'Ctrl+B' }, { id: 'italic', icon: 'text-italic', label: '斜体', key: 'Ctrl+I' }, { id: 'underline', icon: 'text-underline', label: '下划线', key: 'Ctrl+U' }, { id: 'strike', icon: 'text-strikethrough', label: '删除线', key: 'Ctrl+Shift+S' }] as const
</script>

<template>
  <button ref="btn" class="nw-tb nw-tb--text" type="button" data-pop-owner aria-haspopup="menu" :aria-expanded="open" :data-testid="short ? 'bubble-format' : 'note-format'" @mousedown.prevent @click="open = !open">
    <span>{{ short ? '格式' : `格式：${name}` }}</span><Icon name="caret-down" :size="12" />
  </button>
  <i class="nw-tools__sep" aria-hidden="true" />
  <button v-for="m in MARKS" :key="m.id" class="nw-tb" type="button" :class="{ 'is-on': snap[m.id] }" :aria-pressed="snap[m.id]" :title="`${m.label}  ${keyText(m.key)}`" :aria-label="m.label" :data-testid="`${short ? 'bubble' : 'note'}-${m.id}`" @mousedown.prevent @click="mark(m.id)"><Icon :name="m.icon" :size="16" /></button>
  <i class="nw-tools__sep" aria-hidden="true" />
  <button class="nw-tb nw-tb--text" type="button" :class="{ 'is-on': snap.secret }" :aria-pressed="snap.secret" :title="`限知下盖着，点一下才显示  ${keyText('Ctrl+Shift+H')}`" :data-testid="short ? 'bubble-secret' : 'note-secret'" @mousedown.prevent @click="secret"><Icon name="lock" :size="14" /><span>秘密</span></button>
  <button class="nw-tb nw-tb--text" type="button" data-pop-owner title="连到人物、地点、笔记、资料" :data-testid="short ? 'bubble-cite' : 'note-cite'" @mousedown.prevent @click="emit('cite')"><Icon name="at" :size="14" /><span>引用</span></button>
  <Pop v-if="open" label="格式" :at="() => btn?.getBoundingClientRect() ?? null" @close="open = false"><FormatMenu :editor="editor" :snap="snap" @done="open = false" /></Pop>
</template>
