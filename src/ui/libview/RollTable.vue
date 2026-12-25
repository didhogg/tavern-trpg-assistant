<script setup lang="ts">
import { computed, h, nextTick, onMounted, provide, ref, shallowRef, watch } from 'vue'
import type { AuthorMarkup } from '../../library/runtime/frame/author-markup'
import { formulaLabel } from '../../core/table-draw'
import { useAppStore } from '../../stores/app'
import { useRollTablesStore, type TableRef } from '../../stores/roll-tables'
import RollButton from '../roll-table/RollButton.vue'
import RollResults from '../roll-table/RollResults.vue'
import TableBar from '../roll-table/TableBar.vue'
import { createRollSession } from '../roll-table/session'
import InlineText from './InlineText.vue'
import EntryBody from './EntryBody.vue'
import AuthorFragment, { TABLE_ROLL } from './author-fragment'
import { isRollable, tableName } from './table-roll'

/**
 * 条目里的表格（U9g）：表头带骰式的表才能掷（作者判定，参考表不可掷）；左上角那一格就是掷的按钮，结果出在表的正上方（稿 §5.4.15）。
 */
const props = defineProps<{ table: Record<string, unknown>; codeSet: string }>()
const app = useAppStore(), store = useRollTablesStore()
const rollable = ref(false)
const rows = computed(() => Array.isArray(props.table.rows) ? props.table.rows.map((row) => Array.isArray(row) ? row : Array.isArray(row?.row) ? row.row : []) : [])
const labels = computed(() => (Array.isArray(props.table.colLabels) ? (props.table.colLabels as unknown[]) : []))
const name = computed(() => tableName(props.table))
const tableRef = computed<TableRef>(() => ({ from: 'library', codeSet: props.codeSet, table: props.table, name: name.value }))
const session = createRollSession(() => (rollable.value ? tableRef.value : null))
const state = computed(() => (rollable.value ? store.stateOf(tableRef.value) : null))
const off = computed(() => session.busy.value || (!!state.value?.once && state.value.total > 0 && !state.value.left))
const formula = computed(() => formulaLabel(labels.value[0]))
const hits = computed(() => session.list.value.flatMap((d) => d.rolls.map((r) => r.row)).filter((i): i is number => i !== null))

onMounted(async () => { rollable.value = await isRollable(app.svc(), props.codeSet, props.table) })
watch(() => props.table, () => session.close())

// 整张表由作者画（P5-5 §11.5：掷骰范围格子、表头、注释、链接都照作者）；插件只换掉表头那个骰子、叠命中和划掉。作者画不出来时退回下面自己的表格。
const authored = shallowRef<AuthorMarkup | null>(null)
const authorFailed = ref(false)
const box = ref<HTMLElement | null>(null)
watch(() => [props.table, props.codeSet] as const, async ([table, codeSet]) => {
  authored.value = null
  authorFailed.value = false
  try {
    const m = await (await app.svc().backend.library.service.frameOf(codeSet)).call('renderContent', JSON.parse(JSON.stringify(table)), { tables: false })
    if (m.html.includes('<table')) authored.value = m
    else authorFailed.value = true
  } catch (e) { console.warn('[trpg-assistant] 作者没能画这张表，用插件的表格显示', e); authorFailed.value = true }
}, { immediate: true })
/** 作者表格的 tbody 行和数据行一一对应。 */
const bodyRows = (): HTMLElement[] => [...(box.value?.querySelectorAll<HTMLElement>('tbody > tr') ?? [])]
watch(() => [hits.value, state.value?.drawnRows ?? [], authored.value] as const, async () => {
  await nextTick()
  bodyRows().forEach((tr, i) => { tr.setAttribute('data-hit', String(hits.value.includes(i))); tr.setAttribute('data-drawn', String(!!state.value?.drawnRows.includes(i))) })
})
const see = (row: number): void => bodyRows()[row]?.scrollIntoView({ block: 'nearest' })
// 作者画的表头骰子换成掷钮（author-fragment 认 th[data-rd-isroller]）
provide(TABLE_ROLL, () => (rollable.value ? h(RollButton, { formula: formula.value, disabled: off.value, onRoll: session.first }) : null))
</script>

<template>
  <div class="lib-rolltable trt-host" data-testid="roll-table">
    <template v-if="rollable">
      <TableBar :table-ref="tableRef" menu />
      <RollResults :session="session" @see="see">
        <template #cell="{ cell, done }"><EntryBody :block="cell" :code-set="done.ref.from === 'library' ? done.ref.codeSet : codeSet" /></template>
      </RollResults>
    </template>
    <template v-if="authored">
      <div v-if="rollable && !authored.html.includes('data-rd-isroller')"><RollButton :formula="formula" :disabled="off" @roll="session.first()" /></div>
      <div ref="box" class="lib-tablewrap lib-author-table" data-testid="author-table"><AuthorFragment :markup="authored" :code-set="codeSet" /></div>
    </template>
    <div v-else-if="!authorFailed" class="lib-skel" aria-busy="true"><i style="width:70%" /><i style="width:50%" /></div>
    <template v-else>
      <EntryBody v-if="table.intro" :block="table.intro" :code-set="codeSet" />
      <div ref="box" class="lib-tablewrap">
        <table class="lib-rtable">
          <caption v-if="name" class="lib-faint"><InlineText :text="String(table.caption ?? table.name)" :code-set="codeSet" /></caption>
          <thead v-if="labels.length">
            <tr>
              <th v-for="(c, i) in labels" :key="i">
                <RollButton v-if="i === 0 && rollable" :formula="formula" :disabled="off" @roll="session.first()" />
                <InlineText v-else-if="typeof c === 'string'" :text="c" :code-set="codeSet" /><EntryBody v-else :block="c" :code-set="codeSet" />
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, r) in rows" :key="r" :data-hit="hits.includes(r)" :data-drawn="!!state?.drawnRows.includes(r)">
              <td v-for="(cell, c) in row" :key="c"><InlineText v-if="typeof cell === 'string'" :text="cell" :code-set="codeSet" /><EntryBody v-else :block="cell" :code-set="codeSet" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <EntryBody v-if="table.footnotes" :block="table.footnotes" :code-set="codeSet" />
      <EntryBody v-if="table.outro" :block="table.outro" :code-set="codeSet" />
    </template>
  </div>
</template>
