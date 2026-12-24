<script setup lang="ts">
// 手机上的工具条（稿 §5.4.11）：贴在键盘上面。平时八个按钮；点了一颗药丸，换成它的；光标在表格里，换成表格的；‹ 回到原来那条。
//   按下时不抢焦点，键盘不会收起来。
import { computed, ref, watch } from 'vue'
import type { Editor } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import type { Transaction } from '@tiptap/pm/state'
import { checkLabel, readPill } from '../../../core/map/note-pill-edit'
import { pillText } from '../../../core/map/note-pill'
import type { SystemNotesSpec } from '../../../rules/system-modules'
import Icon from '../../kit/Icon.vue'
import FormatMenu from './FormatMenu.vue'
import Pop from './Pop.vue'
import { toggleSecret } from './commands'
import type { Snap } from './NoteBody.vue'
import { spotOf } from './table/keys'
import { addCols, addRows, caretIn } from './table/ops'
import TableMenu from './table/TableMenu.vue'
import TableWhole from './table/TableWhole.vue'

const props = defineProps<{ editor: Editor; snap: Snap; spec: SystemNotesSpec | null; /** 点中的那颗药丸。 */ pill: { raw: string; text: string | null } | null }>()
const emit = defineEmits<{ insert: [at: () => DOMRect | null]; cite: []; step: [k: 'undo' | 'redo']; /** 药丸：改、掷或打开、删、回去。 */ form: []; go: [e: MouseEvent]; drop: []; back: [] }>()
const bar = ref<HTMLElement | null>(null), open = ref<'format' | 'row' | 'col' | 'whole' | null>(null)
const rect = (): DOMRect | null => bar.value?.getBoundingClientRect() ?? null
const view = (): Editor['view'] => props.editor.view

// ───── 药丸 ─────
const model = computed(() => (props.pill ? readPill(props.pill.raw, props.pill.text) : null))
/** 这颗里能改的几格，各写成一块；点哪块都开同一个小窗。 */
const parts = computed((): Array<{ t: string; /** 从单子里选的。 */ list?: true }> => {
  const m = model.value, p = props.pill
  if (!p) return []
  if (m?.kind === 'check') return [{ t: m.dc === null ? '难度' : `DC ${m.dc}` }, { t: checkLabel(m.what, props.spec) ?? (m.label || '查什么'), list: true }]
  if (m?.kind === 'dice' && m.damage !== null) return [{ t: m.formula }, { t: props.spec?.damageTypes.find((d) => d.tag === m.damage)?.label ?? '类型', list: true }]
  return [{ t: pillText(p.raw, p.text) }]
})

// ───── 表格 ─────
const spot = computed(() => { void props.snap; return spotOf(props.editor.state) }), away = ref(false)
watch(() => spot.value?.pos, () => { away.value = false; if (!spot.value && open.value !== 'format') open.value = null })
function more(axis: 'row' | 'col'): void {
  const s = spot.value
  if (!s) return
  const next = axis === 'row' ? { ...s, row: s.row + 1, col: 0 } : { ...s, col: s.col + 1 }, go = (tr: Transaction): void => view().dispatch(tr)
  go(closeHistory(axis === 'row' ? addRows(props.editor.state, s.pos, next.row) : addCols(props.editor.state, s.pos, next.col)))
  go(caretIn(props.editor.state.tr, next)); view().focus()
}
const secret = (): void => { toggleSecret(props.editor.state, (tr) => view().dispatch(tr)); view().focus() }
const bold = (): void => { view().focus(); props.editor.chain().toggleMark('bold').run() }
const flip = (k: NonNullable<typeof open.value>): void => { open.value = open.value === k ? null : k }
</script>

<template>
  <div ref="bar" class="nw-phonebar" role="toolbar" aria-label="编辑工具" data-testid="note-phonebar" :data-kind="pill ? 'pill' : spot && !away ? 'table' : 'main'" @mousedown.prevent>
    <template v-if="pill">
      <button class="nw-tb" type="button" aria-label="回到工具条" data-testid="phone-back" @click="emit('back')"><Icon name="caret-left" :size="18" /></button>
      <div class="nw-phonebar__parts"><button v-for="(p, i) in parts" :key="i" class="nw-phonebar__part" type="button" data-pop-owner :data-testid="`phone-part-${i}`" @click="emit('form')"><span>{{ p.t }}<Icon v-if="p.list" name="caret-down" :size="12" /></span></button></div>
      <button class="nw-phonebar__do" type="button" data-testid="phone-go" @click="emit('go', $event)">{{ model && model.kind !== 'link' ? '掷' : '打开' }}</button>
      <button class="nw-phonebar__do" type="button" data-testid="phone-drop" @click="emit('drop')">删除</button>
    </template>
    <template v-else-if="spot && !away">
      <button class="nw-tb" type="button" aria-label="回到工具条" data-testid="phone-back" @click="away = true"><Icon name="caret-left" :size="18" /></button>
      <button class="nw-phonebar__do" type="button" data-testid="phone-add-row" @click="more('row')">＋行</button>
      <button class="nw-phonebar__do" type="button" data-testid="phone-add-col" @click="more('col')">＋列</button>
      <button v-for="[k, t] in ([['row', '这一行'], ['col', '这一列'], ['whole', '整张']] as const)" :key="k" class="nw-phonebar__do" type="button" data-pop-owner aria-haspopup="menu" :aria-expanded="open === k" :data-testid="`phone-${k}`" @click="flip(k)">{{ t }}<Icon name="caret-down" :size="12" /></button>
    </template>
    <template v-else>
      <button class="nw-tb" type="button" data-pop-owner aria-haspopup="menu" aria-label="插入" data-testid="phone-insert" @click="emit('insert', rect)"><Icon name="plus" :size="20" /></button>
      <button class="nw-tb" type="button" data-pop-owner aria-haspopup="menu" :aria-expanded="open === 'format'" data-testid="phone-format" @click="flip('format')">格式</button>
      <button class="nw-tb" type="button" :class="{ 'is-on': snap.secret }" :aria-pressed="snap.secret" data-testid="phone-secret" @click="secret">秘密</button>
      <button class="nw-tb" type="button" data-pop-owner aria-label="引用" data-testid="phone-cite" @click="emit('cite')"><Icon name="at" :size="20" /></button>
      <button class="nw-tb" type="button" :class="{ 'is-on': snap.bold }" :aria-pressed="snap.bold" aria-label="粗体" data-testid="phone-bold" @click="bold"><Icon name="text-b" :size="20" /></button>
      <button class="nw-tb" type="button" :disabled="!snap.undo" aria-label="撤销" data-testid="phone-undo" @click="emit('step', 'undo')"><Icon name="arrow-u-up-left" :size="20" /></button>
      <button class="nw-tb" type="button" :disabled="!snap.redo" aria-label="重做" data-testid="phone-redo" @click="emit('step', 'redo')"><Icon name="arrow-u-up-right" :size="20" /></button>
      <button class="nw-tb" type="button" data-testid="phone-hide" title="收起键盘" @click="view().dom.blur()">收</button>
    </template>
    <Pop v-if="open" :label="open === 'format' ? '格式' : '表格'" :at="rect" @close="open = null">
      <FormatMenu v-if="open === 'format'" :editor="editor" :snap="snap" phone @done="open = null" />
      <TableWhole v-else-if="spot && open === 'whole'" :editor="editor" :pos="spot.pos" @done="open = null" />
      <TableMenu v-else-if="spot && open !== 'whole'" :editor="editor" :at="spot" :part="open" @done="open = null" />
    </Pop>
  </div>
</template>
