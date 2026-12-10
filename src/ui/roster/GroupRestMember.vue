<script setup lang="ts">
import { useImageSrc } from '../kit/use-image'
import { computed, ref } from 'vue'
import type { RestAction, RestHealth, RestKind, RestRollGroup, RestRow } from '../../rules/kernel/rest'
import { REST_HEALTH_MODES } from '../../stores/group-rest'
import { PERIOD_NAMES, restMetaItemName, restMetaPoolName, restMetaRowName, type GroupRestMemberState } from '../../stores/group-rest-format'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'

const props = defineProps<{ member: GroupRestMemberState; kind: RestKind; globalHealth: RestHealth; globalHealthLabel: string; disabled: boolean }>()
const emit = defineEmits<{
  toggle: [on: boolean]
  refresh: [reroll?: 'all' | RestRollGroup]
  mutate: [fn: (m: GroupRestMemberState) => void, refresh?: boolean]
}>()

const broken = ref(false)
const image = useImageSrc(() => props.member.img)
const src = computed(() => (broken.value ? null : image.value))
const meta = computed(() => props.member.options?.meta)
const pools = computed(() => props.member.options?.pools ?? [])
const orderedPools = computed(() => (props.member.order ?? pools.value.map((p) => p.id)).map((id) => pools.value.find((p) => p.id === id)!).filter(Boolean))
const effectiveHealth = computed(() => props.member.healthOverride === 'inherit' ? props.globalHealth : props.member.healthOverride)
const modeOptions = computed(() => [{ value: 'inherit', label: `跟随全员（${props.globalHealthLabel}）` }, ...REST_HEALTH_MODES(props.kind).map((m) => ({ value: m.value, label: m.label }))])
const groups = [
  { title: '生命与状态', kinds: ['health', 'status', 'dice'] },
  { title: '法术位', kinds: ['slots'] },
  { title: '特性、物品与资源', kinds: ['uses', 'resource'] },
  { title: '将结束的效果', kinds: ['effect'] },
]
const sections = computed(() => groups.map((g) => ({
  title: g.title,
  rows: (props.member.result?.rows ?? []).filter((r) => g.kinds.includes(r.kind) && (r.kind !== 'dice' || !props.member.returns)),
})).filter((g) => g.rows.length))
const isRandom = computed(() => Object.values(props.member.result?.rolls ?? {}).some((r) => r.length > 0))
const hpDelta = computed(() => props.member.result ? props.member.result.hp.after - props.member.result.hp.before : 0)
const nonEmptyBadges = computed(() => {
  const res = props.member.result
  if (!res) return []
  const list: string[] = []
  if (res.dice.length) list.push(`花掉 ${res.dice.length} 颗生命骰`)
  const changed = res.rows.filter((r) => !props.member.skip.includes(r.key) && ((r.effectId || r.key.startsWith('delete:')) ? r.removed : r.before !== r.after))
  const ended = changed.filter((r) => r.effectId || r.key.startsWith('delete:'))
  const recovered = changed.length - ended.length
  if (recovered > 0) list.push(`恢复 ${recovered} 项`)
  if (ended.length > 0) list.push(`结束 ${ended.length} 项`)
  return list
})

const numVal = (e: Event): number | undefined => {
  const s = (e.target as HTMLInputElement).value.trim()
  return s === '' ? undefined : Number(s)
}
const edit = (fn: (m: GroupRestMemberState) => void, refresh = true): void => { emit('mutate', fn, refresh) }

function setRows(rows: RestRow[], enabled: boolean): void {
  const keys = new Set(rows.map((r) => r.key))
  edit((m) => { m.skip = enabled ? m.skip.filter((k) => !keys.has(k)) : [...new Set([...m.skip, ...keys])] })
}
function updateTarget(row: RestRow, text: string): void {
  edit((m) => {
    if (text === '') delete m.targets[row.key]
    else m.targets[row.key] = Number(text)
  })
}
function reorderPool(id: string): void {
  const order = [id, ...orderedPools.value.map((p) => p.id).filter((other) => other !== id)]
  edit((m) => { m.order = order })
}
function startAllocation(): void {
  const restored = new Map((props.member.result?.rows ?? []).filter((row) => row.kind === 'dice').map((row) => [row.itemId ?? 'body', Math.max(0, row.after - row.before)]))
  const next = Object.fromEntries(pools.value.map((pool) => [pool.id, restored.get(pool.id) ?? 0]))
  edit((m) => { m.returns = next })
}
function changePrepared(id: string, before: boolean, next: boolean): void {
  edit((m) => {
    if (next === before) delete m.prepared[id]
    else m.prepared[id] = next
  })
}
const selectableSlots = (action: RestAction) => (meta.value?.slots ?? []).filter((s) => !s.pact && (s.level ?? 0) <= (action.ceiling ?? 0) && s.value < s.max)
const slotName = (key: string) => meta.value?.slots.find((s) => s.key === key)?.label ?? key
</script>

<template>
  <div class="gr-card" :data-skip="!member.included || undefined" :data-testid="`gr-card-${member.id}`">
    <div class="gr-head">
      <Checkbox :model-value="member.included" :label="`参与${member.name}`" :disabled="disabled" data-testid="gr-include" @update:model-value="emit('toggle', $event)" />
      <span class="gr-avatar" aria-hidden="true">
        <img v-if="src" :src="src" alt="" @error="broken = true" />
        <Icon v-else name="user" :size="15" />
      </span>
      <span class="gr-who"><b>{{ member.name }}</b><small v-if="member.rankText">{{ member.rankText }}</small></span>
      <template v-if="!member.included">
        <span class="rest-muted">已跳过</span>
      </template>
      <template v-else-if="member.error">
        <span class="trpg-field__error" data-testid="gr-member-error">{{ member.error }}</span>
      </template>
      <template v-else-if="member.result">
        <span class="gr-hp" data-testid="gr-member-hp">
          生命 {{ member.result.hp.before }} → {{ member.result.hp.after }} / {{ member.result.hp.max }}
          <em v-if="hpDelta > 0">(+{{ hpDelta }})</em>
          <em v-else-if="!member.changed">(无变动，仍记入)</em>
        </span>
        <span v-for="b in nonEmptyBadges" :key="b" class="pp-pill">{{ b }}</span>
      </template>
      <span v-else class="rest-muted">{{ member.busy ? '计算中…' : '等待预览' }}</span>
      <span class="gr-gap" />
      <span class="gr-actions">
        <button v-if="member.included && isRandom" type="button" class="trpg-btn trpg-btn--small" :disabled="disabled || member.busy" data-testid="gr-reroll-one" @click="emit('refresh', 'all')">重掷</button>
        <button v-if="member.included" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" data-testid="gr-expand" @click="edit((m) => { m.expanded = !m.expanded }, false)">
          {{ member.expanded ? '收起微调' : '单独微调' }}<Icon :name="member.expanded ? 'caret-up' : 'caret-down'" :size="12" />
        </button>
      </span>
    </div>

    <div v-if="member.included && member.expanded" class="gr-body">
      <div class="rest-fields">
        <span>恢复方式</span>
        <SelectField :model-value="member.healthOverride" label="单人恢复方式" :options="modeOptions" :disabled="disabled" @update:model-value="edit((m) => { m.healthOverride = $event as RestHealth | 'inherit' })" />
        <label v-if="member.healthOverride === 'formula'">骰式 <input :value="member.formulaOverride" type="text" class="trpg-input rest-formula" placeholder="例如 2d6+2" :disabled="disabled" @change="edit((m) => { m.formulaOverride = ($event.target as HTMLInputElement).value })"></label>
        <label v-if="member.healthOverride === 'fixed' || member.healthOverride === 'percent'">{{ member.healthOverride === 'fixed' ? '恢复点数' : '百分比' }}
          <input :value="member.amountOverride" type="number" min="0" :max="member.healthOverride === 'percent' ? 100 : undefined" class="trpg-input rest-number" :disabled="disabled" @change="edit((m) => { m.amountOverride = numVal($event) ?? 0 })">
        </label>
      </div>

      <details v-if="effectiveHealth === 'dice' && pools.length" class="rest-section" :open="kind === 'short'">
        <summary>生命骰 <small v-if="member.result">花掉 {{ member.result.dice.length }} 颗</small></summary>
        <div class="rest-fields">
          <label>最多花 <input :value="member.diceLimit ?? ''" type="number" min="0" :placeholder="String(pools.reduce((n, p) => n + p.value, 0))" class="trpg-input rest-number" :disabled="disabled" @change="edit((m) => { m.diceLimit = numVal($event) })"> 颗</label>
          <label>回血目标 <input :value="member.goal ?? ''" type="number" min="1" placeholder="满血" class="trpg-input rest-number" :disabled="disabled" @change="edit((m) => { m.goal = numVal($event) })"></label>
        </div>
        <div v-for="pool in orderedPools" :key="pool.id" class="rest-row">
          <span>{{ restMetaPoolName(meta, pool.id) }} <small>{{ pool.die }} · {{ pool.value }}/{{ pool.max }}</small></span>
          <label>上限 <input type="number" :value="member.spend[pool.id] ?? pool.value" min="0" :max="pool.value" class="trpg-input rest-number" :disabled="disabled" @change="edit((m) => { m.spend[pool.id] = Number(($event.target as HTMLInputElement).value) })"></label>
          <span>花掉 {{ member.result?.dice.filter((d) => d.id === pool.id).length ?? 0 }}</span>
          <button v-if="orderedPools.length > 1 && orderedPools[0]?.id !== pool.id" type="button" class="ps-link-btn" :disabled="disabled" @click="reorderPool(pool.id)">先用</button>
        </div>
        <div v-if="member.result?.dice.length" class="rest-rolls">
          <div v-for="(d, i) in member.result.dice" :key="i">{{ restMetaPoolName(meta, d.id) }} {{ d.die }} 掷出 {{ d.face }} · 体质 {{ d.constitution >= 0 ? '+' : '' }}{{ d.constitution }} · 回血 {{ d.hp }}</div>
        </div>
      </details>

      <details v-for="section in sections" :key="section.title" class="rest-section" :open="section.title !== '将结束的效果'">
        <summary>{{ section.title }} <small>{{ section.rows.filter((r) => !member.skip.includes(r.key)).length }}/{{ section.rows.length }} 项</small></summary>
        <div v-if="section.rows.length > 1" class="rest-fields">
          <button class="ps-link-btn" :disabled="disabled" type="button" @click="setRows(section.rows, true)">勾选本组</button>
          <button class="ps-link-btn" :disabled="disabled" type="button" @click="setRows(section.rows, false)">取消本组</button>
        </div>
        <div v-for="row in section.rows" :key="row.key" class="rest-row">
          <label class="rest-label">
            <input type="checkbox" :checked="!member.skip.includes(row.key)" :disabled="disabled" @change="setRows([row], ($event.target as HTMLInputElement).checked)">
            <span>{{ restMetaRowName(meta, row) }} <small v-if="row.period">{{ PERIOD_NAMES[row.period] ?? row.period }}</small></span>
          </label>
          <span v-if="member.skip.includes(row.key)" class="rest-muted">保留原值</span>
          <span v-else-if="row.effectId || row.key.startsWith('delete:')">{{ row.removed ? '结束或移除' : '保留' }}</span>
          <span v-else>{{ row.before }} → <b>{{ row.after }}</b><template v-if="row.max !== undefined"> / {{ row.max }}</template></span>
          <label v-if="row.max !== undefined" class="rest-adjust">调整至
            <input type="number" :min="row.min" :max="row.max" :disabled="disabled || member.skip.includes(row.key)" :value="member.targets[row.key] ?? ''" :placeholder="String(row.suggested)" class="trpg-input rest-number" @change="updateTarget(row, ($event.target as HTMLInputElement).value)">
          </label>
        </div>
      </details>

      <details v-if="kind === 'long' && (member.result?.restored || member.returns)" class="rest-section">
        <summary>生命骰返还分配 <small>本次返还 {{ member.result?.restored ?? 0 }} 颗</small></summary>
        <button v-if="!member.returns" type="button" class="trpg-btn trpg-btn--small" :disabled="disabled" @click="startAllocation">调整分配</button>
        <template v-else>
          <div v-for="pool in pools" :key="pool.id" class="rest-row">
            <label>{{ restMetaPoolName(meta, pool.id) }} {{ pool.die }} <input :value="member.returns[pool.id] ?? 0" type="number" min="0" :max="pool.max" :disabled="disabled" class="trpg-input rest-number" @change="edit((m) => { if (m.returns) m.returns[pool.id] = Number(($event.target as HTMLInputElement).value) })"></label>
          </div>
          <button type="button" class="ps-link-btn" :disabled="disabled" @click="edit((m) => { m.returns = undefined })">用回规则分配</button>
        </template>
      </details>

      <details v-if="member.options?.actions.length" class="rest-section">
        <summary>休息中可用</summary>
        <div v-for="action in member.options.actions" :key="action.id" class="rest-section rest-subsection">
          <span v-if="action.manual">{{ restMetaItemName(meta, action.itemId) }}（需手动处理）</span>
          <template v-else>
            <label>
              <input type="checkbox" :checked="!!member.actions[action.id]" :disabled="disabled" @change="edit((m) => { if (($event.target as HTMLInputElement).checked) m.actions[action.id] = {}; else delete m.actions[action.id] })">
              {{ restMetaItemName(meta, action.itemId) }} <small>可恢复的环阶总和 {{ action.budget }}</small>
            </label>
            <div v-if="member.actions[action.id]" class="rest-fields">
              <label v-for="slot in selectableSlots(action)" :key="slot.key">{{ slotName(slot.key) }}
                <input :value="member.actions[action.id]?.[slot.key] ?? ''" type="number" min="0" :max="slot.max - slot.value" placeholder="0" :disabled="disabled" class="trpg-input rest-number" @change="edit((m) => { m.actions[action.id] ??= {}; m.actions[action.id][slot.key] = Number(($event.target as HTMLInputElement).value) || 0 })">
              </label>
            </div>
          </template>
        </div>
      </details>

      <details v-if="member.options?.casters.length" class="rest-section">
        <summary>重新准备法术 <small v-if="Object.keys(member.prepared).length">待变更 {{ Object.keys(member.prepared).length }} 项</small></summary>
        <details v-for="caster in member.options.casters" :key="caster.id" class="rest-section rest-subsection">
          <summary>{{ restMetaItemName(meta, caster.id) }} · {{ caster.prepared + caster.spells.filter((s) => !s.always).reduce((n, s) => n + Number(member.prepared[s.id] ?? s.prepared) - Number(s.prepared), 0) }} / {{ caster.max }}</summary>
          <label v-for="spell in caster.spells" :key="spell.id" class="rest-row">
            <input type="checkbox" :checked="spell.always || (member.prepared[spell.id] ?? spell.prepared)" :disabled="disabled || spell.always" @change="changePrepared(spell.id, spell.prepared, ($event.target as HTMLInputElement).checked)">
            <span>{{ restMetaItemName(meta, spell.id) }} · {{ spell.level }} 环</span><small v-if="spell.always">始终准备</small>
          </label>
        </details>
      </details>

      <details v-if="isRandom" class="rest-section">
        <summary>本次骰点</summary>
        <div v-for="(rolls, key) in member.result?.rolls" :key="key" class="rest-row">
          <span>{{ key.startsWith('health:') ? '生命恢复' : key.split(':')[1] === 'other' ? '其他恢复' : restMetaItemName(meta, key.split(':')[1]!) }}</span>
          <span>{{ rolls.map((r) => `d${r.faces} = ${r.value}`).join('、') }}</span>
        </div>
      </details>
    </div>
  </div>
</template>
