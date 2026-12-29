<script setup lang="ts">
// 表格的一格（照 Tidy5e item/columns/*Column.svelte 每列读的字段）：全取官方数据（物品 system、官方说明标签 labels、官方显示上下文 ctx），不算数。
// 能改的两种：次数（ItemUsesColumn：剩余原地输入）、数量（ItemQuantityColumn：− 输入 ＋）；写入经人物 store，可撤销。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方显示数据没有类型声明，界面只读字段 */
import { computed } from 'vue'
import { usePersonStore } from '../../../stores/person'
import { coinName, named, signed } from '../view'
import { useItemWrites } from '../bag-actions'
import NumIn from './NumIn.vue'
import PoolPips from '../PoolPips.vue'
import { filterZeroDiceDamages } from '../actions-groups'
import { isUnidentified } from './bag-rules'
import type { ColKey, Domain } from './spec'
import type { DocRow } from './rows'

const props = defineProps<{ col: ColKey; row: DocRow; domain?: Domain; foldZeroDice?: boolean; /** 混合分组里这件没有的格子留空，不写横线。 */ blankEmpty?: boolean; /** 这一页这一组有没有“恢复”栏（有就不在次数下面重复写恢复说明）。 */ hasRecoveryCol?: boolean }>()
const emit = defineEmits<{ quickRoll: [kind: 'hit' | 'save' | 'damage'] }>()
const person = usePersonStore()
const w = useItemWrites()
const g = computed(() => person.glossary)
const ro = computed(() => person.readOnly)
const sys = computed(() => props.row.item?.system ?? {})
const L = computed(() => props.row.labels ?? {})
const c = computed(() => props.row.ctx ?? {})
/** 未鉴定的物品：价格、次数、命中公式等藏起来（判断只在 bag-rules 一处）。 */
const conceal = computed(() => isUnidentified(props.row.item))
const uses = computed((): { value: number; max: number } | null => {
  const u = c.value.uses ?? {}
  const rawMax = u.max ?? sys.value.uses?.max
  const max = Number(rawMax)
  if (!rawMax || !Number.isFinite(max) || max <= 0) return null
  const rawValue = u.value ?? sys.value.uses?.value
  const value = rawValue !== undefined && rawValue !== null && rawValue !== '' && Number.isFinite(Number(rawValue))
    ? Number(rawValue)
    : Math.max(0, max - Number(u.spent ?? sys.value.uses?.spent ?? 0))
  return { value, max }
})
/** §4.2 恢复说明（“长休”“黎明 +1d6 + 4”“5–6 恢复”）。 */
const recovery = computed((): string[] => Array.isArray(c.value.recovery) ? c.value.recovery.map(String) : [])
const isSingle = computed(() => c.value.single === true)
const recoveryText = computed(() => recovery.value.join('、'))
/** 这一页没有“恢复”栏时，掷骰恢复在数字下面加一行小字（“5–6 恢复”）。 */
const underUses = computed(() => {
  if (props.hasRecoveryCol || isSingle.value) return ''
  return recovery.value.find((r) => r === '掷骰恢复' || /^\d+(?:–\d+)? 恢复$/.test(r)) ?? ''
})
const roll = computed(() => {
  if (conceal.value) return null
  if (c.value.toHit !== null && c.value.toHit !== undefined) return { hit: signed(c.value.toHit) }
  const s = c.value.save
  return s?.ability ? { dc: s.dc?.value ?? '', ability: named(g.value, 'abilities', s.ability) } : null
})
const rollable = computed(() => props.domain === 'action' || props.domain === 'spell' || props.domain === 'inventory')
const damages = computed(() => conceal.value ? [] : (Array.isArray(L.value.damages) ? L.value.damages : []).map((d: any) => String(d.label ?? d.formula ?? '')).filter(Boolean))
const damageDisplay = computed(() => filterZeroDiceDamages(damages.value, props.domain === 'action' && !!props.foldZeroDice))
const range = computed(() => {
  const r = c.value.range
  if (r?.distance) return `${r.value} ${r.unit ?? ''}`.trim()
  return String(L.value.range || L.value.reach || '')
})
const price = computed(() => {
  const p = sys.value.price
  if (!p || p.value === null || p.value === undefined || p.value === '' || Number(p.value) === 0) return ''
  return `${p.value} ${coinName(g.value, p.denomination)}`
})
const weight = computed(() => {
  const t = Number(c.value.totalWeight ?? sys.value.weight?.value)
  if (!Number.isFinite(t) || !t) return ''
  return `${Math.round(t * 100) / 100} ${named(g.value, 'weightUnits', sys.value.weight?.units)}`
})
/** 容器容量：全取官方 computeCapacity 的读数（值、上限、单位、百分比）；「不限」官方给的标签是 &infin;，界面只把它写成中文「不限」。 */
const capacity = computed(() => {
  const cap = c.value.capacity
  if (!cap) return null
  const unlimited = String(cap.maxLabel ?? '').includes('&infin;') || !Number.isFinite(Number(cap.max))
  return { value: Number(cap.value ?? 0), max: unlimited ? '不限' : String(cap.maxLabel ?? cap.max), units: String(cap.units ?? ''), pct: Number(cap.pct ?? 0), over: !unlimited && Number(cap.value) > Number(cap.max) }
})
const components = computed(() => {
  const comp = L.value.components
  return (Array.isArray(comp?.all) ? comp.all : []).map((x: any) => ({ abbr: String(x.abbr ?? ''), special: !!x.tag }))
})
const school = computed(() => sys.value.school ? named(g.value, 'spellSchools', sys.value.school) : '')
/** 附带法术行里自己那行次数（§6）：写到来源物品这条动作的 uses.spent，提示“隐形术 剩余次数 0”。 */
function setLinkedUses(v: number): void {
  const linked = c.value.linked
  if (!linked?.uses) return
  const max = Number(linked.uses.max ?? 0)
  void person.edit(`${props.row.name} 剩余次数 ${v}`, [{ kind: 'item', itemId: String(linked.itemId), path: `system.activities.${linked.activityId}.uses.spent`, value: Math.max(0, max - v) }])
}
</script>

<template>
  <template v-if="col === 'uses' || col === 'charges'">
    <span v-if="conceal" class="ps-dim">?</span>
    <template v-else-if="c.linked">
      <PoolPips
        v-if="c.linked.uses" :value="Number(c.linked.uses.value ?? 0)" :max="Number(c.linked.uses.max ?? 0)"
        :name="row.name" :limit="3" :readonly="ro" @set="setLinkedUses" />
      <span v-else-if="!blankEmpty" class="ps-dim">—</span>
    </template>
    <span v-else-if="isSingle" class="ps-dim">—</span>
    <span v-else-if="uses" class="ps-uses-wrap" :title="recoveryText || undefined">
      <span class="ps-uses"><NumIn :value="uses.value" :max="uses.max" :label="`${row.name}剩余次数`" :disabled="ro" @set="(v) => w.uses(row.name, row.id, v, uses!.max)" /><small>/ {{ uses.max }}</small></span>
      <small v-if="underUses" class="ps-uses-sub">{{ underUses }}</small>
    </span>
    <span v-else-if="!blankEmpty" class="ps-dim">—</span>
  </template>
  <template v-else-if="col === 'roll'">
    <button v-if="rollable && roll?.hit" type="button" class="ps-roll-chip ps-mod" data-testid="ps-act-roll-hit" :title="`掷命中 (${roll.hit})`" @click.stop="emit('quickRoll', 'hit')">{{ roll.hit }}</button>
    <b v-else-if="roll?.hit" class="ps-mod">{{ roll.hit }}</b>
    <button v-else-if="rollable && roll && roll.dc !== ''" type="button" class="ps-roll-chip ps-stack" data-testid="ps-act-roll-save" :title="`发起多人${roll.ability}豁免 (DC ${roll.dc})`" @click.stop="emit('quickRoll', 'save')"><small>{{ roll.ability }}</small><b>{{ roll.dc }}</b></button>
    <span v-else-if="roll" class="ps-stack"><small>{{ roll.ability }}</small><b>{{ roll.dc }}</b></span>
    <span v-else-if="conceal" class="ps-dim">?</span>
    <span v-else-if="!blankEmpty" class="ps-dim">—</span>
  </template>
  <template v-else-if="col === 'formula'">
    <button v-if="rollable && damageDisplay.shown.length" type="button" class="ps-roll-chip ps-formula" data-testid="ps-act-roll-dmg" :title="`掷公式：${damageDisplay.shown.join('、')}`" @click.stop="emit('quickRoll', 'damage')">{{ damageDisplay.shown.slice(0, 2).join(' · ') }}<small v-if="damageDisplay.shown.length > 2"> +{{ damageDisplay.shown.length - 2 }}</small></button>
    <span v-else-if="damageDisplay.shown.length" class="ps-formula" :title="damageDisplay.shown.join('、')">{{ damageDisplay.shown.slice(0, 2).join(' · ') }}<small v-if="damageDisplay.shown.length > 2"> +{{ damageDisplay.shown.length - 2 }}</small></span>
    <span v-else-if="damageDisplay.folded" class="ps-dim" data-testid="ps-act-folded-0d" title="当前等级该段伤害为 0 骰，随等级提升生效">—</span>
    <span v-else-if="conceal" class="ps-dim">?</span>
    <span v-else-if="!blankEmpty" class="ps-dim">—</span>
  </template>
  <span v-else-if="col === 'range'" v-show="range || !blankEmpty" :class="{ 'ps-dim': !range }">{{ range || '—' }}</span>
  <span v-else-if="col === 'target'" v-show="L.target || !blankEmpty" :class="{ 'ps-dim': !L.target }">{{ L.target || '—' }}</span>
  <span v-else-if="col === 'time'" v-show="L.activation || !blankEmpty" :class="{ 'ps-dim': !L.activation }">{{ L.activation || '—' }}</span>
  <span v-else-if="col === 'recovery'" v-show="recoveryText || !blankEmpty" :class="{ 'ps-dim': !recoveryText }" :title="recoveryText || undefined">{{ recoveryText || '—' }}</span>
  <span v-else-if="col === 'featureSource'" v-show="row.source || sys.requirements || !blankEmpty" :class="{ 'ps-dim': !(row.source || sys.requirements) }">{{ row.source || sys.requirements || '—' }}</span>
  <span v-else-if="col === 'price'" v-show="conceal || price || !blankEmpty" :class="{ 'ps-dim': conceal || !price }">{{ conceal ? '未鉴定' : price || '—' }}</span>
  <NumIn v-else-if="col === 'quantity'" :value="Number(sys.quantity ?? 1)" step :label="`${row.name}数量`" :disabled="ro" @set="(v) => w.quantity(row.name, row.id, v)" />
  <span v-else-if="col === 'weight'" v-show="weight || !blankEmpty" :class="{ 'ps-dim': !weight }">{{ weight || '—' }}</span>
  <template v-else-if="col === 'capacity'">
    <span v-if="capacity" class="ps-cap" :data-over="capacity.over || undefined" :title="`${capacity.value} / ${capacity.max} ${capacity.units}`.trim()"><span class="ps-cap-bar"><i :style="{ width: `${capacity.pct}%` }" /></span><small>{{ capacity.value }} / {{ capacity.max }}{{ capacity.units ? ` ${capacity.units}` : '' }}</small></span>
    <span v-else-if="!blankEmpty" class="ps-dim">—</span>
  </template>
  <template v-else-if="col === 'components'">
    <span v-if="components.length" class="ps-comps"><span v-for="x in components" :key="x.abbr" class="ps-comp" :data-special="x.special || undefined">{{ x.abbr }}</span></span>
    <span v-else-if="!blankEmpty" class="ps-dim">—</span>
  </template>
  <span v-else-if="col === 'school'" v-show="school || !blankEmpty" class="ps-school" :title="school">{{ school ? school.slice(0, 2) : '—' }}</span>
  <span v-else-if="col === 'source'" v-show="row.source || !blankEmpty" :class="{ 'ps-dim': !row.source }">{{ row.source || '手动' }}</span>
  <span v-else-if="col === 'duration'" v-show="row.ctx?.duration || !blankEmpty" :class="{ 'ps-dim': !row.ctx?.duration }">{{ row.ctx?.duration || '—' }}</span>
  <span v-else-if="!blankEmpty" class="ps-dim">—</span>
</template>
