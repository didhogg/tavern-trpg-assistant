<script setup lang="ts">
// 背包页（第 2 批 §6 顶部精修）：状态卡（钱币原地改 / 钱币管理 · 负重条带刻度 · ⚙ 改上限 · 同调 当前 / 上限）→ 搜索 →
// 两个添加按钮（自定义物品 / 从库添加）→ 排序那一行 → 物品表。组头最右上角 ＋（从库添加 / 自定义物品）。数据全取官方；写入经人物 store。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方显示数据没有类型声明 */
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import { openAttune, openCurrency, openFields, openNewItem, openPick } from './edit-open'
import { openPick as openPickJob } from '../kit/open-pick'
import type { PickJob } from '../../stores/pick'
import { coinName, named } from './view'
import BagFilterPanel from './table/BagFilterPanel.vue'
import { bagFilterActiveCount } from './table/bag-filter'
import { checkContainerMove, depositStart, putInto, withdrawStart } from './table/bag-container'
import DocTable from './table/DocTable.vue'
import NumIn from './table/NumIn.vue'
import PickItemsPage from './table/PickItemsPage.vue'
import SelectBar from './table/SelectBar.vue'
import TableBar from './table/TableBar.vue'
import { CUSTOM_GROUPING } from './table/use-table'
import { useTable } from './table/use-table'
import { flatRows, type DocGroup, type DocRow } from './table/rows'
import { canUseDocRow, openActionWorkflow, quickRollDocRow } from '../workflow/entry'

const person = usePersonStore()
const t = useTable('inventory')
/** 筛选面板平时收着；按钮上写着用了几条。 */
const filterOpen = ref(false)
const filterCount = computed(() => bagFilterActiveCount(t.bagFilters.value) + t.filters.value.length)
const ro = computed(() => person.readOnly)
const enc = computed(() => person.sheet?.system.attributes?.encumbrance ?? null)
/** 负重条的百分比：官方 encumbrance.pct（已按 0 到 100 夹好），界面不再自己算。 */
const encPct = computed(() => Math.min(100, Math.max(0, Number(enc.value?.pct ?? 0))))
const units = computed(() => {
  const u = ((person.sheet?.items ?? []) as any[]).find((i) => i.system?.weight?.units)?.system.weight.units
  return u ? named(person.glossary, 'weightUnits', u) : ''
})
const att = computed(() => person.sheet?.system.attributes?.attunement ?? null)
/** 五种钱币：官方背包部分给顺序和数，币名查体系表。 */
const coins = computed(() => Object.entries((person.sheet?.view?.parts?.inventory?.currency ?? person.sheet?.system.currency ?? {}) as Record<string, number>)
  .map(([k, v]) => ({ key: k, value: Number(v ?? 0), label: coinName(person.glossary, k) })))
/** 负重条两道刻度：位置取官方 encumbrance.stops，提示数字取 thresholds；上限不是有限数或刻度是 0 不画。 */
const encTicks = computed(() => {
  const e = enc.value as Record<string, unknown> | null
  if (!e) return []
  const max = Number(e.max)
  if (!Number.isFinite(max)) return []
  const stops = (e.stops ?? {}) as Record<string, unknown>
  const thresholds = (e.thresholds ?? {}) as Record<string, unknown>
  const unit = units.value || '磅'
  const out: Array<{ key: string; stop: number; title: string }> = []
  const add = (key: 'encumbered' | 'heavilyEncumbered', label: string): void => {
    const stop = Number(stops[key] ?? 0)
    if (!Number.isFinite(stop) || stop <= 0) return
    const threshold = Number(thresholds[key])
    const shown = Number.isFinite(threshold) ? Math.round(threshold * 100) / 100 : ''
    out.push({ key, stop: Math.min(100, Math.max(0, stop)), title: `超过 ${shown} ${unit}：${label}` })
  }
  add('encumbered', '轻度负重')
  add('heavilyEncumbered', '重度负重')
  return out
})
const setCoin = (k: string, label: string, v: number): void => { void person.edit(`${label}改为 ${v}`, [{ kind: 'set', path: `system.currency.${k}`, value: v }]) }
/** 自定义物品加好后把新物品编号交回来：看它是不是被当前搜索 / 官方筛选藏起来了；藏起来了给「清除筛选」。 */
function afterCustomAdd(itemId: string): { hidden: boolean; clear: () => void } {
  const visible = t.groups.value.some((g) => flatRows(g.rows).some((r) => r.id === itemId))
  return { hidden: !visible, clear: () => { t.query.value = ''; t.clearFilters() } }
}
/** 组头最右上角的「＋」：从库添加（只看这一组那一类）/ 自定义物品（预选这一组；没有类型的组用战利品）。 */
const addIn = (g: DocGroup, how: 'lib' | 'new'): void => {
  if (how === 'new') { openNewItem(g.type ?? undefined, afterCustomAdd); return }
  if (!g.type) { openPick('items'); return }
  openPick('items', undefined, undefined, undefined, undefined, undefined, { label: g.label, kind: g.type })
}
function onQuickRoll(row: DocRow, kind: 'hit' | 'save' | 'damage'): void {
  quickRollDocRow({ actorId: person.id ?? '', actorName: person.sheet?.name ?? '', row, kind })
}
function onUseRow(row: DocRow, activityId?: string): void {
  if (!person.id) return
  openActionWorkflow({ actorId: person.id, itemId: row.id, itemType: row.type, itemDisplayName: row.name, activityId })
}
/** 容器里的 [＋ 放入现有物品]：用现成的挑东西流程多选，一次放完一步撤销。 */
function onPutInto(row: DocRow): void {
  if (ro.value || !person.id) return
  const containerId = row.id, name = row.name
  const sheetItems = (): any[] => (person.sheet?.items ?? []) as any[]
  const job: PickJob = {
    title: `放进「${name}」`, done: '放进去', many: true,
    state: () => null,
    lost: () => sheetItems().some((i) => String(i.id) === containerId) ? null : `「${name}」已经不在了`,
    has: (key) => sheetItems().some((i) => String(i.id) === key) && checkContainerMove(sheetItems(), key, containerId) === 'ok',
    finish: async (picked) => {
      const list = picked.filter((p) => checkContainerMove(sheetItems(), p.key, containerId) === 'ok')
      if (!list.length) throw Error('这些物品已经不能放进去了')
      const names = Object.fromEntries(list.map((p) => [p.key, p.name]))
      if (!(await putInto(person, list.map((p) => p.key), containerId, name, names))) throw Error('没有保存')
    },
  }
  openPickJob(job, `放进「${name}」`, PickItemsPage, { width: 520, height: 560 }, { containerId, containerName: name })
}
/** 容器行 [存入]：随身 → 这个容器；[取出]：这个容器 → 随身。开第 3 批的转账页，不在表格里算钱。 */
function onDeposit(row: DocRow): void {
  if (ro.value || !person.id) return
  openCurrency(depositStart(person.id, row.id))
}
function onWithdraw(row: DocRow): void {
  if (ro.value || !person.id) return
  openCurrency(withdrawStart(person.id, row.id))
}
</script>

<template>
  <div class="ps-bag" data-testid="ps-bag">
    <!-- 第 2 批 §6 顺序：状态卡 → 搜索 → 两个添加按钮 → 排序那一行 → 物品表 -->
    <div class="ps-bag-top" data-testid="ps-bag-top">
      <div class="ps-top-row ps-top-coins">
        <span class="ps-coins" role="group" aria-label="钱币">
          <label v-for="c in coins" :key="c.key" class="ps-coin" :style="{ '--len': String(c.value).length }" :data-coin="c.key"><small aria-hidden="true">{{ c.label }}</small><NumIn :value="c.value" :label="c.label" :disabled="ro" @set="(v) => setCoin(c.key, coinName(person.glossary, c.key, 'short'), v)" /></label>
        </span>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet ps-coin-manage" type="button" title="钱币管理" aria-label="钱币管理" data-testid="ps-coin-manage" @click="openCurrency()"><Icon name="coins" :size="16" /><span class="ps-coin-manage__text">钱币管理</span></button>
      </div>
      <div v-if="enc || (att && att.max)" class="ps-top-row ps-top-load">
        <div v-if="enc" class="ps-enc" data-testid="ps-enc" :data-level="enc.encumbered ? 'over' : undefined">
          <Icon name="scales" :size="16" />
          <span class="ps-enc-bar" role="meter" :aria-valuenow="Number(enc.value)" :aria-valuemax="Number(enc.max)" aria-label="负重">
            <i :style="{ width: `${encPct}%` }" />
            <span v-for="tick in encTicks" :key="tick.key" class="ps-enc-tick" :style="{ left: `${tick.stop}%` }" :title="tick.title" data-testid="ps-enc-tick"><i /></span>
          </span>
          <b>{{ Math.round(Number(enc.value) * 100) / 100 }} / {{ enc.max }} {{ units }}</b>
          <button class="trpg-icon-btn" type="button" aria-label="改负重" :disabled="ro" @click="openFields('负重', { path: 'system.attributes.encumbrance' }, { hint: '负重由物品重量和力量算出；这里改额外加值和上限的倍数。' })"><Icon name="gear" :size="14" /></button>
        </div>
        <button v-if="att && att.max" class="trpg-btn trpg-btn--small trpg-btn--quiet ps-attune-btn" type="button" data-testid="ps-attune-count" :data-over="Number(att.value) > Number(att.max) || undefined" aria-label="同调面板" @click="openAttune">
          <Icon name="sun" :size="14" />同调 {{ att.value }} / {{ att.max }}
        </button>
      </div>
    </div>
    <TableBar v-model:query="t.query.value" v-model:sort="t.sort.value" v-model:grouping="t.grouping.value" v-model:expand="t.expand.value" v-model:filters="t.filters.value" v-model:selecting="t.selecting.value" selectable :controls="t.controls.value" :filters-ui="false" :grouping-extra="t.groupingKey.value === 'type' ? [{ key: 'show-subtypes', label: '显示细分类', checked: t.subtypes.value, sep: true }] : []" @grouping-extra="t.subtypes.value = !t.subtypes.value" placeholder="搜物品" testid="ps-bag">
      <template #actions>
        <button class="trpg-btn trpg-btn--small ps-new-item" type="button" :disabled="ro" data-testid="ps-new-item" @click="openNewItem('loot', afterCustomAdd)"><Icon name="plus" :size="14" />自定义物品</button>
        <button class="trpg-btn trpg-btn--primary trpg-btn--small ps-bag-add" type="button" :disabled="ro" data-testid="ps-bag-add" @click="openPick('items')"><Icon name="plus" :size="14" />从库添加</button>
        <button v-if="t.grouping.value === CUSTOM_GROUPING" class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-new-section" @click="t.sectionName()"><Icon name="plus" :size="14" />新分组</button>
        <span class="ps-bag-break" aria-hidden="true" />
      </template>
      <template #filter>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-expanded="filterOpen" :data-on="filterCount || undefined" data-testid="ps-bag-filters" @click="filterOpen = !filterOpen"><Icon name="funnel" :size="14" />筛选<b v-if="filterCount" class="dt-filter-count">{{ filterCount }}</b></button>
        <button v-if="filterCount" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ps-bag-filter-clear" @click="t.clearFilters">清空筛选</button>
      </template>
    </TableBar>
    <BagFilterPanel v-if="filterOpen" v-model:state="t.bagFilters.value" v-model:filters="t.filters.value" :options="t.bagOptions.value" :controls="t.controls.value" />
    <p v-if="!t.groups.value.length" class="ps-drawer-note">{{ t.query.value || t.hasActiveFilters.value ? '没有符合的物品。' : '背包是空的。点「从库添加」，或自己写一件「自定义物品」。' }}</p>
    <DocTable domain="inventory" tab="bag" :groups="t.groups.value" :expand="t.expand.value" :manual="t.sortKey.value === 'm'" :reveal-matches="t.query.value.trim() !== '' || t.hasActiveFilters.value" creatable create-label="自定义物品" :addable="() => true" :selecting="t.selecting.value" :selected="t.selected.value" :can-use="canUseDocRow" testid="ps-bag-table" @add="addIn" @section="t.section" @pick="t.pick" @pick-group="t.pickGroup" @pick-ids="t.pickIds" @rename-section="t.sectionName" @remove-section="t.sectionRemove" @quick-roll="onQuickRoll" @use="onUseRow" @put="onPutInto" @deposit="onDeposit" @withdraw="onWithdraw" />
    <SelectBar v-if="t.selecting.value" :selected="t.selected.value" @cancel="t.stopSelecting" />
  </div>
</template>
