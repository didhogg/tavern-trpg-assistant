<script setup lang="ts">
// 背包页（照 Tidy5e tabs/ActorInventoryTab.svelte）：工具条（搜索 · 排序 · 分组方式 按类型 / 不分组 · 全部展开）· 负重条（ActorEncumbranceBar，⚙ 改上限）
// · 分组表（列照 Tidy5e：武器 次数·时间·命中·公式·价格·数量·重量；消耗品 / 杂物 / 容器各自；容器行展开里面的东西 + 容量条）· 组头最右上角 ＋（从库添加 / 新建这一类）
// · 页底（ActorInventoryFooter：五种钱币原地改 · 同调 当前 / 上限 · 新建物品 ▾ · 从库里加）。数据全取官方；写入经人物 store。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方显示数据没有类型声明 */
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import { openAttune, openCurrency, openFields, openNewItem, openPick } from './edit-open'
import { named } from './view'
import DocTable from './table/DocTable.vue'
import NumIn from './table/NumIn.vue'
import SelectBar from './table/SelectBar.vue'
import TableBar from './table/TableBar.vue'
import { CUSTOM_GROUPING } from './table/use-table'
import { useTable } from './table/use-table'
import { flatRows, type DocGroup, type DocRow } from './table/rows'
import { canUseDocRow, openActionWorkflow, quickRollDocRow } from '../workflow/entry'

const person = usePersonStore()
const t = useTable('inventory')
const ro = computed(() => person.readOnly)
const enc = computed(() => person.sheet?.system.attributes?.encumbrance ?? null)
/** 负重条的百分比：官方 encumbrance.pct（已按 0 到 100 夹好），界面不再自己算。 */
const encPct = computed(() => Math.min(100, Math.max(0, Number(enc.value?.pct ?? 0))))
const units = computed(() => {
  const u = ((person.sheet?.items ?? []) as any[]).find((i) => i.system?.weight?.units)?.system.weight.units
  return u ? named(person.glossary, 'weightUnits', u) : ''
})
const att = computed(() => person.sheet?.system.attributes?.attunement ?? null)
/** 五种钱币（官方背包部分给的顺序与数；名字查官方货币表）。 */
const coins = computed(() => Object.entries((person.sheet?.view?.parts?.inventory?.currency ?? person.sheet?.system.currency ?? {}) as Record<string, number>)
  .map(([k, v]) => ({ key: k, value: Number(v ?? 0), label: named(person.glossary, 'currencies', k) })))
const setCoin = (k: string, label: string, v: number): void => { void person.edit(`${label}改为 ${v}`, [{ kind: 'set', path: `system.currency.${k}`, value: v }]) }
/** 自定义物品加好后把新物品编号交回来：看它是不是被当前搜索 / 官方筛选藏起来了；藏起来了给「清除筛选」。 */
function afterCustomAdd(itemId: string): { hidden: boolean; clear: () => void } {
  const visible = t.groups.value.some((g) => flatRows(g.rows).some((r) => r.id === itemId))
  return { hidden: !visible, clear: () => { t.query.value = ''; t.filters.value = [] } }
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
</script>

<template>
  <div class="ps-bag" data-testid="ps-bag">
    <!-- 页面顺序（驾驶员 12-06）：工具条 → 钱币 + 同调 → 添加 → 负重 → 物品表 -->
    <TableBar v-model:query="t.query.value" v-model:sort="t.sort.value" v-model:grouping="t.grouping.value" v-model:expand="t.expand.value" v-model:filters="t.filters.value" v-model:selecting="t.selecting.value" selectable :controls="t.controls.value" placeholder="搜物品" testid="ps-bag" />
    <div class="ps-money" data-testid="ps-bag-money">
      <span class="ps-coins" role="group" aria-label="钱币">
        <label v-for="c in coins" :key="c.key" class="ps-coin" :data-coin="c.key"><small>{{ c.label }} <b>{{ c.key.toUpperCase() }}</b></small><NumIn :value="c.value" :label="c.label" :disabled="ro" @set="(v) => setCoin(c.key, c.label, v)" /></label>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" data-testid="ps-coin-manage" @click="openCurrency"><Icon name="coins" :size="15" />钱币管理</button>
      </span>
      <button v-if="att && att.max" class="trpg-btn trpg-btn--small trpg-btn--quiet ps-attune-btn" type="button" data-testid="ps-attune-count" :data-over="Number(att.value) > Number(att.max) || undefined" aria-label="同调面板" @click="openAttune">
        <Icon name="sun" :size="14" />同调 {{ att.value }} / {{ att.max }}
      </button>
    </div>
    <div class="ps-add" data-testid="ps-bag-addbar">
      <button class="trpg-btn trpg-btn--primary trpg-btn--small" type="button" :disabled="ro" data-testid="ps-bag-add" @click="openPick('items')"><Icon name="plus" :size="14" />从库里加物品</button>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-new-item" @click="openNewItem('loot', afterCustomAdd)"><Icon name="plus" :size="14" />自定义物品</button>
      <button v-if="t.grouping.value === CUSTOM_GROUPING" class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ps-new-section" @click="t.sectionName()"><Icon name="plus" :size="14" />新分组</button>
    </div>
    <div v-if="enc" class="ps-enc" data-testid="ps-enc" :data-level="enc.encumbered ? 'over' : undefined">
      <Icon name="scales" :size="16" />
      <span class="ps-enc-bar" role="meter" :aria-valuenow="Number(enc.value)" :aria-valuemax="Number(enc.max)" aria-label="负重"><i :style="{ width: `${encPct}%` }" /></span>
      <b>{{ Math.round(Number(enc.value) * 100) / 100 }} / {{ enc.max }} {{ units }}</b>
      <button class="trpg-icon-btn" type="button" aria-label="改负重" :disabled="ro" @click="openFields('负重', { path: 'system.attributes.encumbrance' }, { hint: '负重由物品重量和力量算出；这里改额外加值和上限的倍数。' })"><Icon name="gear" :size="14" /></button>
    </div>
    <p v-if="!t.groups.value.length" class="ps-drawer-note">{{ t.query.value ? '没有符合的物品。' : '背包是空的。从库里加，或点「新建物品」。' }}</p>
    <DocTable domain="inventory" tab="bag" :groups="t.groups.value" :expand="t.expand.value" :manual="t.sortKey.value === 'm'" creatable create-label="自定义物品" :addable="() => true" :selecting="t.selecting.value" :selected="t.selected.value" :can-use="canUseDocRow" testid="ps-bag-table" @add="addIn" @section="t.section" @pick="t.pick" @pick-group="t.pickGroup" @rename-section="t.sectionName" @remove-section="t.sectionRemove" @quick-roll="onQuickRoll" @use="onUseRow" />
    <SelectBar v-if="t.selecting.value" :selected="t.selected.value" @cancel="t.stopSelecting" />
  </div>
</template>
