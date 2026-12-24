<script setup lang="ts">
// 【格式】单子（稿 §5.4.5）：上半是这一段变成什么，下半是选中的字。工具条、浮条、⠿ 的「变成」、手机工具条共用。
import { computed } from 'vue'
import type { Editor } from '@tiptap/core'
import type { EditorState } from '@tiptap/pm/state'
import type { Snap } from './NoteBody.vue'
import Icon from '../../kit/Icon.vue'
import { clearLook, copyUnit, dropUnit, moveUnit, toggleSecret, turnInto, whyNotKind, type Dispatch, type Kind } from './commands'
import { keyText } from './layers'

const props = defineProps<{ editor: Editor; snap: Snap; /** 只要上半（⠿ 的「变成」）。 */ kindOnly?: boolean; /** 手机没有 ⠿：挪、复制、删放在最下面。 */ phone?: boolean }>()
const emit = defineEmits<{ done: [] }>()
const run = (f: () => void): void => { f(); emit('done') }
const go = (f: (s: EditorState, d: Dispatch) => boolean): void => run(() => { f(props.editor.state, (tr) => props.editor.view.dispatch(tr)); if (!props.phone) props.editor.view.focus() })
const KINDS: ReadonlyArray<{ id: Kind; label: string; key: string }> = [
  { id: 'p', label: '正文', key: 'Ctrl+Alt+0' }, { id: 'h1', label: '大标题', key: 'Ctrl+Alt+1' }, { id: 'h2', label: '小标题', key: 'Ctrl+Alt+2' }, { id: 'ul', label: '圆点', key: 'Ctrl+Shift+8' },
  { id: 'ol', label: '编号', key: 'Ctrl+Shift+7' }, { id: 'task', label: '清单', key: 'Ctrl+Shift+9' }, { id: 'quote', label: '引文', key: 'Ctrl+Shift+B' }, { id: 'callout', label: '提示框', key: '' },
]
const kinds = computed(() => { void props.snap; return KINDS.map((k) => ({ ...k, why: whyNotKind(props.editor.state, k.id) })) })
const MARKS = [{ id: 'bold', label: '粗体', key: 'Ctrl+B' }, { id: 'italic', label: '斜体', key: 'Ctrl+I' }, { id: 'underline', label: '下划线', key: 'Ctrl+U' }, { id: 'strike', label: '删除线', key: 'Ctrl+Shift+S' }] as const
</script>

<template>
  <div class="nw-menu" data-testid="note-format-menu">
    <h5 v-if="!kindOnly" class="nw-menu__head">这一段</h5>
    <button v-for="k in kinds" :key="k.id" class="nw-menu__item" type="button" role="menuitemradio" :aria-checked="snap.kind === k.id" :disabled="!!k.why" :title="k.why ?? ''" :data-testid="`note-kind-${k.id}`" @click="go((s, d) => turnInto(s, d, k.id))">
      <span class="nw-menu__tick"><Icon v-if="snap.kind === k.id" name="check" :size="14" /></span><span>{{ k.label }}</span><kbd v-if="k.key && !phone">{{ keyText(k.key) }}</kbd>
    </button>
    <template v-if="!kindOnly">
      <h5 class="nw-menu__head nw-menu__head--sep">选中的字</h5>
      <button v-for="m in MARKS" :key="m.id" class="nw-menu__item" type="button" role="menuitemcheckbox" :aria-checked="snap[m.id]" :data-testid="`note-mark-${m.id}`" @click="run(() => { if (!phone) editor.view.focus(); editor.chain().toggleMark(m.id).run() })">
        <span class="nw-menu__tick"><Icon v-if="snap[m.id]" name="check" :size="14" /></span><span>{{ m.label }}</span><kbd v-if="!phone">{{ keyText(m.key) }}</kbd>
      </button>
      <button class="nw-menu__item" type="button" role="menuitemcheckbox" :aria-checked="snap.secret" data-testid="note-mark-secret" @click="go(toggleSecret)">
        <span class="nw-menu__tick"><Icon v-if="snap.secret" name="check" :size="14" /></span><span>秘密</span><kbd v-if="!phone">{{ keyText('Ctrl+Shift+H') }}</kbd>
      </button>
      <button class="nw-menu__item nw-menu__item--sep" type="button" role="menuitem" data-testid="note-clear-look" @click="go(clearLook)"><span class="nw-menu__tick" /><span>清掉格式</span></button>
      <template v-if="phone">
        <button class="nw-menu__item nw-menu__item--sep" type="button" role="menuitem" @click="go((s, d) => moveUnit(s, d, -1))"><span class="nw-menu__tick" /><span>往上挪</span></button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="go((s, d) => moveUnit(s, d, 1))"><span class="nw-menu__tick" /><span>往下挪</span></button>
        <button class="nw-menu__item" type="button" role="menuitem" @click="go((s, d) => copyUnit(s, d))"><span class="nw-menu__tick" /><span>复制一份</span></button>
        <button class="nw-menu__item nw-menu__item--danger" type="button" role="menuitem" data-testid="note-drop-unit" @click="go((s, d) => dropUnit(s, d))"><span class="nw-menu__tick" /><span>删除</span></button>
      </template>
    </template>
  </div>
</template>
