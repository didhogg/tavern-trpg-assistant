<script setup lang="ts">
// 整张表的菜单（稿 §5.4.7）：左边的 ⠿、手机工具条上的「整张 ▾」共用。
import { computed, ref } from 'vue'
import type { Editor } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import { NodeSelection, type Transaction } from '@tiptap/pm/state'
import Icon from '../../../kit/Icon.vue'
import { useTableRows } from '../use-insert'
import { copyUnit, dropUnit, toggleSecret } from '../commands'
import { hasHead, makeRoll, nodeOn, setHead, setWidths, tableInfo } from './ops'
import { newRollId } from './roll'
import TableOptions from '../../../roll-table/TableOptions.vue'

const props = defineProps<{ editor: Editor; pos: number }>()
const emit = defineEmits<{ done: [] }>()
const DICE = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100']
const dice = ref(false)
const node = computed(() => { const n = nodeOn(props.editor.state.doc, props.pos); return n?.type.name === 'table' ? n : null })
const info = computed(() => (node.value ? { head: hasHead(node.value), roll: !!tableInfo(node.value).roll } : null))
const settings = computed(() => ((node.value?.attrs.meta as { trpgRoll?: { id?: string; once?: true; all?: true } } | null)?.trpgRoll ?? {}))
/** 跟着表存在正文里；两项都改回默认时编号留着。和改别的格式一样能撤销。 */
function option(key: 'once' | 'all', on: boolean): void {
  const meta = (node.value?.attrs.meta ?? {}) as Record<string, unknown>, roll: Record<string, unknown> = { id: newRollId(), ...settings.value }
  if (!!roll[key] === on) return
  if (on) roll[key] = true; else delete roll[key]
  dispatch(props.editor.state.tr.setNodeAttribute(props.pos, 'meta', { ...meta, trpgRoll: roll }))
}
/** 每一下单独算一步撤销。 */
const dispatch = (tr: Transaction): void => props.editor.view.dispatch(tr.docChanged ? closeHistory(tr) : tr)
const run = (tr: Transaction): void => { dispatch(tr); emit('done') }
const unit = (f: typeof copyUnit | typeof dropUnit): void => { if (node.value) f(props.editor.state, dispatch, { pos: props.pos, node: node.value }); emit('done') }
function secret(): void { const s = props.editor.state; dispatch(s.tr.setSelection(NodeSelection.create(s.doc, props.pos))); toggleSecret(props.editor.state, dispatch); emit('done') }
const refs = useTableRows(() => props.editor)
function more(): void { const { pos } = props, n = node.value?.childCount ?? 0; emit('done'); refs(pos, n) }
function nameIt(): void {
  if (node.value?.attrs.caption === null) dispatch(props.editor.state.tr.setNodeAttribute(props.pos, 'caption', ''))
  const el = props.editor.view.nodeDOM(props.pos) as HTMLElement | null
  emit('done'); setTimeout(() => el?.querySelector<HTMLInputElement>('.nw-table__cap')?.focus(), 0)
}
</script>

<template>
  <div v-if="dice" class="nw-menu"><button v-for="d in DICE" :key="d" class="nw-menu__item" type="button" role="menuitem" :data-testid="`note-table-${d}`" @click="run(makeRoll(editor.state, pos, d))">{{ d }}</button></div>
  <div v-else-if="info" class="nw-menu" data-testid="note-table-main">
    <button class="nw-menu__item" type="button" role="menuitem" aria-haspopup="menu" data-testid="note-table-toroll" @click="dice = true"><span>{{ info.roll ? '换一种骰子' : '变成随机表' }}</span><Icon name="caret-right" :size="12" /></button>
    <button class="nw-menu__item" type="button" role="menuitem" data-testid="note-table-name" @click="nameIt"><span>表名</span></button>
    <button class="nw-menu__item" type="button" role="menuitemcheckbox" :aria-checked="info.head" data-testid="note-table-head" @click="run(setHead(editor.state, pos, !info.head))"><span>第一行当表头</span><span class="nw-switch" :data-on="info.head" aria-hidden="true" /></button>
    <button class="nw-menu__item" type="button" role="menuitem" @click="run(setWidths(editor.state, pos, null))"><span>列宽平均</span></button>
    <button class="nw-menu__item" type="button" role="menuitem" @click="unit(copyUnit)"><span>复制整张表</span></button>
    <button class="nw-menu__item" type="button" role="menuitem" data-testid="note-table-rows" @click="more"><span>从资料库加几行…</span></button>
    <button class="nw-menu__item" type="button" role="menuitem" @click="secret"><span>秘密</span></button>
    <TableOptions v-if="info.roll" class="nw-menu__item--sep" :once="!!settings.once" :all="!!settings.all" @set="option" />
    <button class="nw-menu__item nw-menu__item--danger nw-menu__item--sep" type="button" role="menuitem" data-testid="note-table-drop" @click="unit(dropUnit)"><span>删除整张表</span></button>
  </div>
</template>
