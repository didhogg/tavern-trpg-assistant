<script setup lang="ts">
// 法术页（照 Tidy5e tabs/ActorSpellbookTab.svelte）：施法职业卡（SpellcastingClassSummaryCard：施法属性 · 设为主施法属性 · 攻击 · DC · 已准备）
// · 工具条（搜索 · 排序 · 全部展开）· 按环分组表（组头 法术位圆点 SpellSlotTracker + 上限设置 SpellSlotManagement · ＋ 新建这一环）
// · 页底（ActorSpellbookFooter：专注中 → 打断）。法术是复杂条目：不在这里新建，新建自定义法术回库里新建（法术选择页里有入口；驾驶员 12-07）。
// 数据全取官方显示数据；写入经人物 store。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import { openFields, openPick } from './edit-open'
import { named } from './view'
import SpellSlotPips from './SpellSlotPips.vue'
import type { SpellSlot } from '../../rules/kernel/frame/shell-rows'
import type { Displayed } from '../../rules/kernel/shown'
import DocTable from './table/DocTable.vue'
import TableBar from './table/TableBar.vue'
import { useTable } from './table/use-table'
import type { DocGroup } from './table/rows'

const person = usePersonStore()
const t = useTable('spells')
const ro = computed(() => person.readOnly)
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方显示数据没有类型声明 */
/** 这一项施法的准备公式在哪件职业 / 子职业上（官方施法卡不带编号：按它自己存的公式对，多个一样的按顺序对）。 */
function preparationOwner(formula: unknown, index: number): string | null {
  const list = ((person.sheet?.items ?? []) as any[]).filter((i) => (i.type === 'class' || i.type === 'subclass') && i.system?.spellcasting?.progression !== 'none' && String(i.system?.spellcasting?.preparation?.formula ?? '') === String(formula ?? ''))
  return list.length ? String(list[Math.min(index, list.length - 1)].id) : null
}
const casting = computed(() => ((person.sheet?.view?.parts?.spells?.spellcasting ?? []) as any[]).map((c, i) => ({
  label: String(c.label ?? ''), ability: String(c.ability?.ability ?? ''), abilityName: named(person.glossary, 'abilities', c.ability?.ability ?? ''),
  attack: Number(c.attack ?? 0), save: c.save, primary: !!c.primary, prepared: c.preparation?.max ? `${c.preparation.value ?? 0} / ${c.preparation.max}` : '',
  owner: preparationOwner(c.preparation?.formula, i),
})))
/** 点「已准备 x / y」：打开这个职业的准备公式（照 Tidy5e：点已准备跳到职业条目的准备公式）。 */
const editPrepared = (c: { label: string; owner: string | null }): void => { if (c.owner) openFields(`${c.label} · 准备法术数`, { itemId: c.owner, path: 'system.spellcasting.preparation.formula' }, { hint: '每天最多能准备几个法术，写成公式（例：法师等级 + 智力调整值）。' }) }
const signed = (n: number): string => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`)
/** 专注中的效果（人物身上带“专注”状态的效果；Tidy5e 页底 Concentrating 按钮）。 */
const concEffects = computed(() => ((person.sheet?.effects ?? []) as any[]).filter((e) => (e.statuses ?? []).includes('concentrating') && !e.disabled))
const concentrating = computed(() => concEffects.value.length > 0)

const slots = computed(() => new Map(((person.sheet?.shellRows?.slots ?? []) as Displayed<SpellSlot>[]).map(slot => [slot.key, slot])))
const editSlots = (g: DocGroup): void => openFields(`${g.label}法术位`, { path: `system.spells.${g.slot}` }, { hint: '剩余格数在组头圆点上点；这里改上限（覆盖值，不填 = 按职业等级表）。' })
const setPrimary = (ability: string, label: string): void => { void person.edit(`${label}设为主施法属性`, [{ kind: 'set', path: 'system.attributes.spellcasting', value: ability }]) }
/** 打断专注 = 删掉专注效果（官方 endConcentration 也是这样）。 */
const breakConc = (): void => { void person.edit('打断专注', concEffects.value.map((e) => ({ kind: 'effectDelete' as const, effectId: String(e._id ?? e.id) }))) }
</script>

<template>
  <div class="ps-spells" data-testid="ps-spells">
    <div v-if="casting.length" class="ps-casting">
      <div v-for="c in casting" :key="c.label" class="ps-card ps-casting-card" data-testid="ps-casting">
        <button class="ps-pen" type="button" aria-label="改施法" :disabled="ro" @click="openFields('施法', { path: 'system.attributes.spellcasting' })"><Icon name="pencil-simple" :size="14" /></button>
        <b class="ps-casting-title">{{ c.label }}</b>
        <span><small>施法属性</small>{{ c.abilityName }}
          <button v-if="!c.primary" class="ps-link-btn" type="button" :disabled="ro" data-testid="ps-casting-primary" @click="setPrimary(c.ability, c.abilityName)">设为主施法属性</button>
          <em v-else class="ps-tag">主施法</em>
        </span>
        <span><small>法术攻击</small>{{ signed(c.attack) }}</span>
        <span><small>豁免 DC</small>{{ c.save }}</span>
        <button v-if="c.prepared" class="ps-casting-prep" type="button" :disabled="ro || !c.owner" title="点开改每天能准备几个" data-testid="ps-casting-prepared" @click="editPrepared(c)"><small>已准备</small>{{ c.prepared }}</button>
      </div>
    </div>
    <TableBar v-model:query="t.query.value" v-model:sort="t.sort.value" v-model:grouping="t.grouping.value" v-model:expand="t.expand.value" v-model:filters="t.filters.value" :controls="t.controls.value" placeholder="搜法术" testid="ps-spells">
      <button class="trpg-btn trpg-btn--primary trpg-btn--small" type="button" :disabled="ro" data-testid="ps-spells-add" @click="openPick('spells')"><Icon name="plus" :size="14" />从库里加法术</button>
    </TableBar>
    <p v-if="!t.groups.value.length" class="ps-drawer-note">{{ t.query.value ? '没有符合的法术。' : '还没有法术。点「从库里加法术」。' }}</p>
    <DocTable domain="spell" tab="spell" :groups="t.groups.value" :expand="t.expand.value" testid="ps-spell" @section="t.section">
      <template #group="{ group }">
        <SpellSlotPips v-if="group.slot && slots.has(group.slot)" :pool="slots.get(group.slot)!" />
        <button v-if="group.usesSlots" class="trpg-icon-btn" type="button" :aria-label="`改${group.label}法术位`" :disabled="ro" @click="editSlots(group)"><Icon name="gear" :size="13" /></button>
      </template>
    </DocTable>
    <footer class="dt-foot" data-testid="ps-spells-foot">
      <button v-if="concentrating" class="trpg-btn trpg-btn--small dt-conc" type="button" :disabled="ro" title="点了打断专注" data-testid="ps-conc-break" @click="breakConc"><Icon name="sparkle" :size="14" />专注中 · 打断</button>
    </footer>
  </div>
</template>
