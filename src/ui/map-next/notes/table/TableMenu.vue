<script setup lang="ts">
// 这一列、这一行、这一格的菜单（稿 §5.4.7）：抓手点一下、右键、手机工具条上的「这一行 ▾」「这一列 ▾」共用。
import { computed } from 'vue'
import type { Editor } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import type { Transaction } from '@tiptap/pm/state'
import type { Node as PMNode } from '@tiptap/pm/model'
import { entriesText } from '../../../../core/map/journal'
import { docToEntries } from '../../../../core/map/note-doc'
import { useTableRows } from '../use-insert'
import { addCols, addRows, alignOf, caretIn, clearCells, copyCol, copyRow, dropCol, dropRow, hasHead, moveCol, moveRow, nodeOn, secretCells, setAlign, sizeOf, sortRows, stylesOf, type Align, type Spot } from './ops'

const props = defineProps<{ editor: Editor; at: Spot; part: 'col' | 'row' | 'both' }>()
const emit = defineEmits<{ done: [] }>()
const tableOn = (pos: number): PMNode | null => { const n = nodeOn(props.editor.state.doc, pos); return n?.type.name === 'table' ? n : null }
const live = computed(() => { const t = tableOn(props.at.pos); return t ? { ...sizeOf(t), head: hasHead(t), align: alignOf(stylesOf(t)[props.at.col]) } : null })
const go = (tr: Transaction | null): void => { if (tr) props.editor.view.dispatch(tr.docChanged ? closeHistory(tr) : tr) }
function act(f: (s: typeof props.editor.state, at: Spot) => Transaction | null, caret?: (at: Spot) => Spot): void {
  const at = props.at
  go(f(props.editor.state, at))
  if (caret && tableOn(at.pos)) go(caretIn(props.editor.state.tr, caret(at)))
  emit('done')
}
const refs = useTableRows(() => props.editor), more = (): void => { const { pos, row } = props.at; emit('done'); refs(pos, row + 1) }
const textOf = (c: PMNode): string => entriesText(docToEntries({ type: 'doc', content: [c.firstChild!.toJSON()] } as never))
const ALIGNS: ReadonlyArray<{ id: Align; label: string }> = [{ id: 'left', label: '靠左' }, { id: 'center', label: '居中' }, { id: 'right', label: '靠右' }]
</script>

<template>
  <div v-if="live" class="nw-menu nw-tmenu" :data-both="part === 'both'" data-testid="note-table-menu">
    <div v-if="part !== 'row'" class="nw-tmenu__part">
      <h5 v-if="part === 'both'" class="nw-menu__head">这一列</h5>
      <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => addCols(s, a.pos, a.col), (a) => a)">左边加一列</button>
      <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => addCols(s, a.pos, a.col + 1), (a) => ({ ...a, col: a.col + 1 }))">右边加一列</button>
      <button class="nw-menu__item" type="button" role="menuitem" :disabled="at.col === 0" @click="act((s, a) => moveCol(s, a.pos, a.col, a.col - 1))">往左挪</button>
      <button class="nw-menu__item" type="button" role="menuitem" :disabled="at.col === live.cols - 1" @click="act((s, a) => moveCol(s, a.pos, a.col, a.col + 1))">往右挪</button>
      <div class="nw-tmenu__align"><div class="nw-mode" role="group" aria-label="对齐"><button v-for="x in ALIGNS" :key="x.id" type="button" :aria-pressed="live.align === x.id" @click="act((s, a) => setAlign(s, a, x.id))">{{ x.label }}</button></div></div>
      <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => sortRows(s, a.pos, a.col, false, textOf))">从小到大排</button>
      <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => sortRows(s, a.pos, a.col, true, textOf))">从大到小排</button>
      <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => secretCells(s, { pos: a.pos, col: a.col }))">秘密</button>
      <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => copyCol(s, a.pos, a.col))">复制这一列</button>
      <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => clearCells(s, { pos: a.pos, col: a.col }))">清空这一列</button>
      <button class="nw-menu__item nw-menu__item--danger nw-menu__item--sep" type="button" role="menuitem" @click="act((s, a) => dropCol(s, a.pos, a.col))">删除这一列</button>
    </div>
    <div v-if="part !== 'col'" class="nw-tmenu__part">
      <h5 v-if="part === 'both'" class="nw-menu__head">这一行</h5>
      <button class="nw-menu__item" type="button" role="menuitem" :disabled="live.head && at.row === 0" @click="act((s, a) => addRows(s, a.pos, a.row), (a) => a)">上面加一行</button>
      <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => addRows(s, a.pos, a.row + 1), (a) => ({ ...a, row: a.row + 1 }))">下面加一行</button>
      <button class="nw-menu__item" type="button" role="menuitem" data-testid="note-table-rows" @click="more">从资料库加几行…</button>
      <button class="nw-menu__item" type="button" role="menuitem" :disabled="at.row <= (live.head ? 1 : 0)" @click="act((s, a) => moveRow(s, a.pos, a.row, a.row - 1))">往上挪</button>
      <button class="nw-menu__item" type="button" role="menuitem" :disabled="at.row === live.rows - 1 || (live.head && at.row === 0)" @click="act((s, a) => moveRow(s, a.pos, a.row, a.row + 1))">往下挪</button>
      <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => secretCells(s, { pos: a.pos, row: a.row }))">秘密</button>
      <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => copyRow(s, a.pos, a.row))">复制这一行</button>
      <button class="nw-menu__item" type="button" role="menuitem" @click="act((s, a) => clearCells(s, { pos: a.pos, row: a.row }))">清空这一行</button>
      <button class="nw-menu__item nw-menu__item--danger nw-menu__item--sep" type="button" role="menuitem" @click="act((s, a) => dropRow(s, a.pos, a.row))">删除这一行</button>
    </div>
  </div>
</template>
