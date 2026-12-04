<script setup lang="ts">
// 整体属性面板的“整体属性”tab：固定列账本，只做逐值取下 / 恢复。
// 列头齿轮 = 全部取下 / 恢复自动；单元格 × = 取下这一条，↺ = 恢复自动（原生 title 提示）。
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useUiStore } from '../../stores/ui'
import type { ShownAttributePanel, AttributeColumnKey } from '../../rules/kernel/person-views'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import { COLUMN_LABEL, isAutoColumn, setManualEnabled, signed, sourceText, sourceTitle, takeColumn, takeOne, restoreColumn, restoreOne, valueText } from './attribute-actions'
import { openAbility, openManualAdjustments } from './unit-open'
import OverrideCell from './OverrideCell.vue'

type Row = ShownAttributePanel['abilities'][number]
const props = defineProps<{ panel: ShownAttributePanel }>()
const person = usePersonStore()
const ui = useUiStore()
const busy = ref(false)
const narrow = computed(() => ui.layout === 'narrow')
const columns = computed(() => props.panel.columns)
const auto = (c: AttributeColumnKey): boolean => isAutoColumn(c)

async function run(task: () => Promise<boolean>): Promise<void> {
  if (busy.value) return
  busy.value = true
  try { if (await task()) await person.loadAttributePanel() } finally { busy.value = false }
}
const menu = (col: AttributeColumnKey) => auto(col) ? [
  { key: 'take', label: '全部取下', disabled: person.readOnly || !props.panel.abilities.some((row) => row.columns[col].some((a) => !a.takenDown)) },
  { key: 'back', label: '恢复自动', disabled: person.readOnly || !props.panel.abilities.some((row) => row.columns[col].some((a) => a.takenDown)) },
] : [
  { key: 'disable', label: '全部停用', disabled: person.readOnly || !props.panel.abilities.some((row) => row.columns[col].some((a) => !a.takenDown)) },
  { key: 'enable', label: '全部启用', disabled: person.readOnly || !props.panel.abilities.some((row) => row.columns[col].some((a) => a.takenDown)) },
]
function onMenu(col: AttributeColumnKey, key: string): void {
  if (auto(col)) void run(() => key === 'take' ? takeColumn(props.panel, col) : restoreColumn(props.panel, col))
  else void run(() => setManualEnabled(props.panel, col, key === 'enable'))
}
function manual(row: Row): void { openManualAdjustments(row.key, row.label ?? row.key) }
function take(row: Row, a: Row['columns'][AttributeColumnKey][number]): void { void run(() => takeOne(row, a)) }
function back(row: Row, a: Row['columns'][AttributeColumnKey][number]): void { void run(() => restoreOne(row, a)) }
function edit(row: Row): void { openAbility(row.key, row.label ?? row.key) }
</script>

<template>
  <div class="al" data-testid="attribute-ledger">
    <p class="al-note">原始值是底值减掉固有调整；中间每列固定存在；最后一列是实际用的最终值。这里只取下 / 恢复，不改数值。表格可横向滚动看全部固定列。</p>
    <div v-if="narrow" class="al-cards">
      <section v-for="row in panel.abilities" :key="row.key" class="al-card">
        <header class="al-card-head">
          <b>{{ row.label }}</b><span>{{ row.original }} → {{ row.final }}</span><em>{{ signed(row.mod) }}</em>
          <button class="trpg-icon-btn" type="button" :aria-label="`编辑${row.label}`" @click="edit(row)"><Icon name="gear" :size="16" /></button>
        </header>
        <div v-for="col in columns" :key="col" class="al-card-row">
          <span class="al-card-label">{{ COLUMN_LABEL[col] }}</span>
          <div v-if="col === 'override'" class="al-cell"><OverrideCell :row="row" /></div>
          <div v-else class="al-cell">
            <span v-if="!row.columns[col].length" class="al-empty">—</span>
            <span v-for="a in row.columns[col]" :key="a.id" class="al-chip" :class="{ 'al-chip--gone': a.takenDown }">
              <span class="al-chip-src" :title="sourceTitle(a)">{{ sourceText(a) }}</span><b>{{ valueText(a) }}</b>
              <button v-if="auto(col) && !a.takenDown" class="al-chip-btn" type="button" :aria-label="`取下${row.label} ${valueText(a)}`" :disabled="person.readOnly || busy" @click="take(row, a)"><Icon name="x" :size="12" /></button>
              <button v-else-if="auto(col)" class="al-chip-btn" type="button" title="恢复自动数值" :aria-label="`恢复${row.label} ${valueText(a)}`" :disabled="person.readOnly || busy" @click="back(row, a)"><Icon name="arrow-counter-clockwise" :size="12" /></button>
            </span>
            <button v-if="col === 'manual'" class="al-cell-pen" type="button" :aria-label="`管理${row.label}的手动加成`" :disabled="person.readOnly" @click="manual(row)"><Icon name="pencil-simple" :size="12" /></button>
          </div>
        </div>
      </section>
    </div>
    <div v-else class="al-scroll">
      <table class="al-table">
        <thead>
          <tr>
          <th class="al-ability">属性</th>
          <th v-for="col in columns" :key="col" class="al-col" :data-testid="`attribute-col-${col}`">
            <span>{{ COLUMN_LABEL[col] }}</span>
            <MoreMenu :label="`${COLUMN_LABEL[col]}列`" :items="menu(col)" icon="gear" :testid="`attribute-column-${col}`" @select="(key) => onMenu(col, key)" />
          </th>
          <th class="al-final">最终</th>
          <th class="al-act" aria-label="编辑" />
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in panel.abilities" :key="row.key">
            <th class="al-ability" scope="row">{{ row.label }}</th>
            <td v-for="col in columns" :key="col" class="al-col">
              <div v-if="col === 'override'" class="al-cell"><OverrideCell :row="row" /></div>
              <div v-else class="al-cell">
                <span v-if="!row.columns[col].length" class="al-empty">—</span>
                <span v-for="a in row.columns[col]" :key="a.id" class="al-chip" :class="{ 'al-chip--gone': a.takenDown }">
                  <span class="al-chip-src" :title="sourceTitle(a)">{{ sourceText(a) }}</span><b>{{ valueText(a) }}</b>
                  <button v-if="auto(col) && !a.takenDown" class="al-chip-btn" type="button" :aria-label="`取下${row.label} ${valueText(a)}`" :disabled="person.readOnly || busy" @click="take(row, a)"><Icon name="x" :size="12" /></button>
                  <button v-else-if="auto(col)" class="al-chip-btn" type="button" title="恢复自动数值" :aria-label="`恢复${row.label} ${valueText(a)}`" :disabled="person.readOnly || busy" @click="back(row, a)"><Icon name="arrow-counter-clockwise" :size="12" /></button>
                </span>
                <button v-if="col === 'manual'" class="al-cell-pen" type="button" :aria-label="`管理${row.label}的手动加成`" :disabled="person.readOnly" @click="manual(row)"><Icon name="pencil-simple" :size="12" /></button>
              </div>
            </td>
            <td class="al-final"><b>{{ row.final }}</b><small>{{ signed(row.mod) }}</small></td>
            <td class="al-act"><button class="trpg-icon-btn" type="button" :aria-label="`编辑${row.label}`" @click="edit(row)"><Icon name="gear" :size="15" /></button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
