<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import type { RestAction, RestHealth, RestKind, RestPlan, RestRow, RestRollGroup } from '../../rules/kernel/rest'
import type { RestPreview, RestSession } from '../../stores/person-rest'
import { useModalStore } from '../../stores/modal'
import { usePersonStore } from '../../stores/person'
import { useDiceStore } from '../../stores/dice'
import { useToastStore } from '../../stores/toast'
import { shownName } from './table/rows'
import { openItemCard } from './edit-open'
import Checkbox from '../kit/Checkbox.vue'
import SelectField from '../kit/SelectField.vue'
import RestTiming from './RestTiming.vue'
import { useAutoFill } from './auto-fill'

const props = defineProps<{ kind: RestKind }>()
const person = usePersonStore()
const modal = useModalStore()
const dice = useDiceStore()
const toast = useToastStore()
const autoFill = useAutoFill(props.kind === 'short' ? 'shortRest' : 'longRest')
const title = props.kind === 'short' ? '短休' : '长休'
const modes: Array<{ value: RestHealth; label: string }> = [
  ...(props.kind === 'long' ? [{ value: 'full' as const, label: '按规则回满' }] : []),
  { value: 'dice', label: '自动掷生命骰' }, { value: 'fixed', label: '固定值' },
  ...(props.kind === 'long' ? [{ value: 'percent' as const, label: '按比例' }] : []),
  { value: 'formula', label: '自定义骰式' }, { value: 'none', label: '本次不回血' },
]
const plan = ref<RestPlan>({
  kind: props.kind, health: props.kind === 'short' ? 'dice' : 'full', duration: 0, amount: 0, formula: '',
  periods: [], skip: [], targets: {}, prepared: {}, actions: {},
})
const session = shallowRef<RestSession>()
const preview = shallowRef<RestPreview>()
const busy = ref(true)
const saving = ref(false)
const error = ref('')
const rerollScope = ref<'all' | RestRollGroup>('all')
const owner = person.id
const disabled = computed(() => saving.value || person.readOnly || owner !== person.id)
const result = computed(() => preview.value?.result)
const pools = computed(() => session.value?.options.pools ?? [])
const ordered = computed(() => (plan.value.order ?? pools.value.map(p => p.id)).map(id => pools.value.find(p => p.id === id)!))
const slots = computed(() => (person.sheet?.shellRows?.slots ?? []) as Array<{ key: string; label: string; level: number; pact: boolean; value: number; max: number }>)
const groups = [
  { title: '生命与状态', kinds: ['health', 'status', 'dice'] }, { title: '法术位', kinds: ['slots'] },
  { title: '特性、物品与资源', kinds: ['uses', 'resource'] }, { title: '将结束的效果', kinds: ['effect'] },
]
const sections = computed(() => groups.map(g => ({ title: g.title, rows: (result.value?.rows ?? []).filter(r => g.kinds.includes(r.kind) && (r.kind !== 'dice' || !plan.value.returns)) }))
  .filter(g => g.rows.length))
const isRandom = computed(() => Object.values(result.value?.rolls ?? {}).some(rolls => rolls.length))
const confirmable = computed(() => !!result.value && !error.value && !busy.value && !disabled.value)
const itemName = (id: string) => person.sheet ? shownName(person.sheet, id) || '条目' : '条目'
const poolName = (id: string) => id === 'body' ? '本体' : itemName(id)
const periodNames: Record<string, string> = { dawn: '黎明', dusk: '黄昏', day: '换日', sr: '短休', lr: '长休' }
const statLabels: Record<string, string> = {
  'system.attributes.hp.temp': '临时生命', 'system.attributes.hp.tempmax': '临时生命上限调整',
  'system.attributes.exhaustion': '力竭', 'system.attributes.hd.spent': '返还本体生命骰',
}
function rowName(row: RestRow) {
  if (row.effectId) return (person.sheet?.shellRows?.effects ?? []).find((e: { id: string; itemId: string | null }) => e.id === row.effectId && (e.itemId ?? undefined) === row.itemId)?.name
    ?? (person.sheet?.effects ?? []).find((e: { id: string }) => e.id === row.effectId)?.name ?? '效果'
  if (row.kind === 'dice' && row.itemId) return `返还${itemName(row.itemId)}生命骰`
  if (row.itemId) {
    const activity = row.activityId && person.sheet?.items.find((i: { id: string }) => i.id === row.itemId)?.system.activities?.[row.activityId]
    return [itemName(row.itemId), activity?.name].filter(Boolean).join(' · ')
  }
  if (row.kind === 'slots') return slots.value.find(s => `system.spells.${s.key}.value` === row.path)?.label ?? '法术位'
  return statLabels[row.path] ?? row.label ?? '人物资源'
}
const slotName = (key: string) => slots.value.find(s => s.key === key)?.label ?? key
function setRows(rows: RestRow[], enabled: boolean) {
  const keys = new Set(rows.map(r => r.key))
  plan.value.skip = enabled ? plan.value.skip.filter(k => !keys.has(k)) : [...new Set([...plan.value.skip, ...keys])]
}
function updateTarget(row: RestRow, text: string) {
  if (text === '') delete plan.value.targets[row.key]
  else plan.value.targets[row.key] = Number(text)
}
function reorder(id: string) {
  plan.value.order = [id, ...ordered.value.map(p => p.id).filter(other => other !== id)]
}
const selectableSlots = (action: RestAction) => slots.value.filter(s => !s.pact && s.level <= (action.ceiling ?? 0) && s.value < s.max)

function startAllocation() {
  const restored = new Map((result.value?.rows ?? []).filter(row => row.kind === 'dice').map(row => [row.itemId ?? 'body', Math.max(0, row.after - row.before)]))
  plan.value.returns = Object.fromEntries(pools.value.map(pool => [pool.id, restored.get(pool.id) ?? 0]))
}
function changePrepared(id: string, before: boolean, next: boolean) {
  if (next === before) delete plan.value.prepared[id]
  else plan.value.prepared[id] = next
}

let seq = 0
let timer: ReturnType<typeof setTimeout> | undefined
function refresh(scope?: 'all' | RestRollGroup) {
  if (!session.value || disabled.value) return
  const n = ++seq
  clearTimeout(timer)
  busy.value = true
  error.value = ''
  if (plan.value.health === 'formula' && !plan.value.formula?.trim()) {
    error.value = '请输入回血骰式'
    busy.value = false
    return
  }
  timer = setTimeout(() => {
    void person.previewRest(session.value!, plan.value, preview.value?.points, scope).then(got => {
      if (n === seq) preview.value = got
    }).catch(e => {
      if (n === seq) error.value = e instanceof Error ? e.message : String(e)
    }).finally(() => { if (n === seq) busy.value = false })
  }, scope ? 0 : 90)
}
watch(plan, () => refresh(), { deep: true })
onMounted(async () => {
  try {
    const opened = await person.beginRest(props.kind)
    if (seq < 0) return
    plan.value.duration = opened.options.duration
    session.value = opened
    refresh()
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
    busy.value = false
  }
})
onUnmounted(() => { seq = -1; clearTimeout(timer) })
async function confirm() {
  if (!confirmable.value || !preview.value) return
  saving.value = true
  const key = modal.top?.key
  const snap = preview.value
  try {
    if (snap.result.changed && !(await person.confirmRest(snap))) return
    const res = snap.result
    const actorName = person.sheet?.name ?? ''
    const dur = snap.plan.duration
    const durText = dur ? (dur % 60 ? `${dur} 分钟` : `${dur / 60} 小时`) : ''
    const periodText = snap.plan.periods.map((p) => periodNames[p]).filter(Boolean).join('、')
    const timeSummary = [durText, periodText].filter(Boolean).join(' · ')
    const details: string[] = [
      ...(timeSummary ? [`时间：${timeSummary}`] : []),
      `生命 ${res.hp.before} → ${res.hp.after} / ${res.hp.max}`,
    ]
    if (!res.changed) details.push('当前生命与资源已满，无数值变动')
    for (const d of res.dice) details.push(`回血骰 ${poolName(d.id)} ${d.die}：掷出 ${d.face} · 体质 ${d.constitution >= 0 ? '+' : ''}${d.constitution} · 回血 ${d.hp}`)
    for (const [k, rolls] of Object.entries(res.rolls)) {
      if (k.startsWith('health:')) continue
      const label = k.split(':')[1] === 'other' ? '其他恢复' : itemName(k.split(':')[1]!)
      details.push(`恢复 ${label}：${rolls.map((r) => `d${r.faces}=${r.value}`).join('、')}`)
    }
    for (const row of res.rows) {
      if (plan.value.skip.includes(row.key)) continue
      if (row.effectId || row.key.startsWith('delete:')) { if (row.removed) details.push(`结束：${rowName(row)}`) }
      else if (row.before !== row.after) details.push(`${rowName(row)}：${row.before} → ${row.after}`)
    }
    const deltaHp = res.hp.after - res.hp.before
    const line = res.changed
      ? details.join('；')
      : `${title}完成${timeSummary ? `（${timeSummary}）` : ''}，生命 ${res.hp.after}/${res.hp.max}（无数值变动）`
    const rec = dice.record({
      source: 'rest',
      title: `${actorName} · ${title}汇总`,
      subtitle: res.changed ? `生命 ${res.hp.before} → ${res.hp.after}${deltaHp ? `（${deltaHp > 0 ? `+${deltaHp}` : deltaHp}）` : ''}` : (timeSummary || '已完成（无数值变动）'),
      note: `${title}汇总`,
      expression: title,
      formula: title,
      mode: 'normal',
      total: res.hp.after,
      line,
      details,
      applied: true,
    })
    if (autoFill.value && !dice.fill(rec)) {
      toast.info(`已完成${title}，但未找到酒馆输入框，可在骰盘「最近」里手动复制或填入`)
    }
    if (seq >= 0 && modal.top?.key === key) modal.done()
  } finally { saving.value = false }
}
const rollScopeOptions = [{ value: 'all', label: '全部骰' }, { value: 'health', label: '仅回血' }, { value: 'recovery', label: '仅恢复次数' }]
</script>

<template>
  <div class="pf rest-drawer" :data-testid="`rest-${kind}`">
    <section class="rest-summary" aria-live="polite">
      <b>生命</b>
      <strong v-if="result" data-testid="rest-hp">{{ result.hp.before }} → {{ result.hp.after }} / {{ result.hp.max }}</strong>
      <span v-else>{{ error ? '无法预览' : '正在计算预览…' }}</span>
      <span v-if="result" class="rest-muted">{{ busy ? '更新中…' : '待确认' }}</span>
    </section>
    <div class="pf-body" :aria-busy="busy || saving">
      <p v-if="error" class="trpg-field__error" role="alert">{{ error }} <button v-if="session" type="button" class="ps-link-btn" @click="refresh()">重新计算</button></p>

      <div v-if="session" class="rest-fields">
        <span>生命恢复方式</span>
        <SelectField :model-value="plan.health" label="生命恢复方式" :options="modes" :disabled="disabled" data-testid="rest-mode" @update:model-value="plan.health = $event as RestHealth" />
        <label v-if="plan.health === 'formula'">骰式 <input v-model="plan.formula" type="text" class="trpg-input rest-formula" placeholder="例如 2d6+2" :disabled="disabled" data-testid="rest-formula"></label>
        <label v-if="plan.health === 'fixed' || plan.health === 'percent'">{{ plan.health === 'fixed' ? '恢复点数' : '恢复生命上限的百分比' }}
          <input v-model.number="plan.amount" type="number" min="0" :max="plan.health === 'percent' ? 100 : undefined" class="trpg-input rest-number" :disabled="disabled">
        </label>
      </div>

      <details v-if="plan.health === 'dice'" class="rest-section" :open="kind === 'short'">
        <summary>生命骰 <small v-if="result">本次花掉 {{ result.dice.length }} 颗</small></summary>
        <p v-if="!pools.length && session" class="ps-drawer-note">没有可用的生命骰。</p>
        <template v-if="pools.length">
          <div class="rest-fields">
            <label>最多花 <input v-model.number="plan.diceLimit" type="number" min="0" :placeholder="String(pools.reduce((n, p) => n + p.value, 0))" class="trpg-input rest-number" :disabled="disabled" data-testid="rest-dice-limit"> 颗</label>
            <label>回血目标 <input v-model.number="plan.goal" type="number" min="1" placeholder="满血" class="trpg-input rest-number" :disabled="disabled"></label>
          </div>
          <div v-for="pool in ordered" :key="pool.id" class="rest-row">
            <span>{{ poolName(pool.id) }} <small>{{ pool.die }} · {{ pool.value }}/{{ pool.max }}</small></span>
            <label>上限
              <input type="number" aria-label="职业用骰上限" :value="plan.spend?.[pool.id] ?? pool.value" min="0" :max="pool.value" class="trpg-input rest-number" :disabled="disabled" @change="plan.spend = { ...plan.spend, [pool.id]: Number(($event.target as HTMLInputElement).value) }">
            </label>
            <span>花掉 {{ result?.dice.filter(d => d.id === pool.id).length ?? 0 }}</span>
            <button v-if="ordered.length > 1 && ordered[0]?.id !== pool.id" type="button" class="ps-link-btn" :disabled="disabled" @click="reorder(pool.id)">先用</button>
          </div>
          <div v-if="result?.dice.length" class="rest-rolls" data-testid="rest-life-rolls">
            <div v-for="(roll, i) in result.dice" :key="i">{{ poolName(roll.id) }} {{ roll.die }} 掷出 {{ roll.face }} · 体质 {{ roll.constitution >= 0 ? '+' : '' }}{{ roll.constitution }} · 实际回血 {{ roll.hp }}</div>
          </div>
        </template>
      </details>

      <RestTiming v-if="session" v-model:duration="plan.duration" v-model:periods="plan.periods" :available="session.options.periods" :disabled="disabled" />

      <details v-for="section in sections" :key="section.title" class="rest-section" :open="section.title !== '将结束的效果'">
        <summary>{{ section.title }} <small>{{ section.rows.filter(r => !plan.skip.includes(r.key)).length }}/{{ section.rows.length }} 项</small></summary>
        <div v-if="section.rows.length > 1" class="rest-fields">
          <button class="ps-link-btn" :disabled="disabled" type="button" @click="setRows(section.rows, true)">勾选本组</button>
          <button class="ps-link-btn" :disabled="disabled" type="button" @click="setRows(section.rows, false)">取消本组</button>
        </div>
        <div v-for="row in section.rows" :key="row.key" class="rest-row" :data-rest-key="row.key">
          <label class="rest-label">
            <input type="checkbox" :checked="!plan.skip.includes(row.key)" :disabled="disabled" @change="setRows([row], ($event.target as HTMLInputElement).checked)">
            <span>{{ rowName(row) }} <small v-if="row.period">{{ periodNames[row.period] ?? row.period }}</small></span>
          </label>
          <span v-if="plan.skip.includes(row.key)" class="rest-muted">保留原值</span>
          <span v-else-if="row.effectId || row.key.startsWith('delete:')">{{ row.removed ? '结束或移除' : '保留' }}</span>
          <span v-else>{{ row.before }} → <b>{{ row.after }}</b><template v-if="row.max !== undefined"> / {{ row.max }}</template></span>
          <label v-if="row.max !== undefined" class="rest-adjust">调整至
            <input type="number" :min="row.min" :max="row.max" :disabled="disabled || plan.skip.includes(row.key)" :value="plan.targets[row.key] ?? ''" :placeholder="String(row.suggested)" class="trpg-input rest-number" @change="updateTarget(row, ($event.target as HTMLInputElement).value)">
          </label>
        </div>
      </details>

      <details v-if="kind === 'long' && (result?.restored || plan.returns)" class="rest-section">
        <summary>生命骰返还分配 <small>本次返还 {{ result?.restored ?? 0 }} 颗</small></summary>
        <button v-if="!plan.returns" type="button" class="trpg-btn trpg-btn--small" :disabled="disabled" @click="startAllocation">调整分配</button>
        <template v-else>
          <div v-for="pool in pools" :key="pool.id" class="rest-row">
            <label>{{ poolName(pool.id) }} {{ pool.die }} <input v-model.number="plan.returns[pool.id]" type="number" min="0" :max="pool.max" :disabled="disabled" class="trpg-input rest-number"></label>
          </div>
          <button type="button" class="ps-link-btn" :disabled="disabled" @click="plan.returns = undefined">用回规则分配</button>
        </template>
      </details>

      <details v-if="session?.options.actions.length" class="rest-section">
        <summary>休息中可用</summary>
        <div v-for="action in session.options.actions" :key="action.id" class="rest-section rest-subsection">
          <span v-if="action.manual">{{ itemName(action.itemId) }} <button type="button" class="ps-link-btn" @click="openItemCard(action.itemId)">查看规则</button></span>
          <template v-else>
            <label>
              <input type="checkbox" :checked="!!plan.actions[action.id]" :disabled="disabled" @change="($event.target as HTMLInputElement).checked ? plan.actions[action.id] = {} : delete plan.actions[action.id]">
              {{ itemName(action.itemId) }} <small>可恢复的环阶总和 {{ action.budget }}</small>
            </label>
            <div v-if="plan.actions[action.id]" class="rest-fields">
              <label v-for="slot in selectableSlots(action)" :key="slot.key">{{ slotName(slot.key) }}
                <input v-model.number="plan.actions[action.id]![slot.key]" type="number" min="0" :max="slot.max - slot.value" placeholder="0" :disabled="disabled" class="trpg-input rest-number">
              </label>
            </div>
          </template>
        </div>
      </details>

      <details v-if="session?.options.casters.length" class="rest-section">
        <summary>重新准备法术 <small v-if="Object.keys(plan.prepared).length">待变更 {{ Object.keys(plan.prepared).length }} 项</small></summary>
        <details v-for="caster in session.options.casters" :key="caster.id" class="rest-section rest-subsection">
          <summary>{{ itemName(caster.id) }} · {{ caster.prepared + caster.spells.filter(s => !s.always).reduce((n, s) => n + Number(plan.prepared[s.id] ?? s.prepared) - Number(s.prepared), 0) }} / {{ caster.max }}</summary>
          <label v-for="spell in caster.spells" :key="spell.id" class="rest-row" :data-rest-spell="spell.id">
            <input type="checkbox" :checked="spell.always || (plan.prepared[spell.id] ?? spell.prepared)" :disabled="disabled || spell.always" @change="changePrepared(spell.id, spell.prepared, ($event.target as HTMLInputElement).checked)">
            <span>{{ itemName(spell.id) }} · {{ spell.level }} 环</span><small v-if="spell.always">始终准备</small>
          </label>
        </details>
      </details>
      <details v-if="isRandom" class="rest-section">
        <summary>本次骰点</summary>
        <div v-for="(rolls, key) in result?.rolls" :key="key" class="rest-row">
          <span>{{ key.startsWith('health:') ? '生命恢复' : key.split(':')[1] === 'other' ? '其他恢复' : itemName(key.split(':')[1]!) }}</span>
          <span>{{ rolls.map(r => `d${r.faces} = ${r.value}`).join('、') }}</span>
        </div>
      </details>
      <p v-if="result && !result.changed && !busy && !error" class="ps-drawer-note">当前生命与资源已满，本次无需改动数值；仍可确认记入休息记录。</p>
    </div>
    <div class="pf-foot rest-foot">
      <div v-if="isRandom" class="rest-reroll">
        <button type="button" class="trpg-btn" data-testid="rest-reroll" :disabled="disabled || busy" @click="refresh(rerollScope)">重新掷骰</button>
        <SelectField v-model="rerollScope" label="重掷范围" :options="rollScopeOptions" :disabled="disabled || busy" />
      </div>
      <div class="pf-foot-row">
        <Checkbox v-model="autoFill" class="pf-autofill" :data-testid="`rest-${kind}-autofill`">结果一并填入输入框</Checkbox>
        <span class="pf-gap" />
        <button type="button" class="trpg-btn" :disabled="saving" @click="modal.done()">取消</button>
        <button type="button" class="trpg-btn trpg-btn--primary" data-testid="rest-confirm" :disabled="!confirmable" @click="confirm">
          {{ saving ? '正在写入…' : busy ? '正在预览…' : `确认${title}` }}
        </button>
      </div>
    </div>
  </div>
</template>
