<script setup lang="ts">
// 属性生成：直接填写 / 标准数组 / 购点 / 4d6；只写“原始值”，固定进阶另加。
import { computed, reactive, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useDiceStore } from '../../stores/dice'
import { ABILITY_RULES, checkAbilities, type AbilityMethod } from '../../rules/kernel/ability-rules'
import type { ShownAttributePanel } from '../../rules/kernel/person-views'
import Icon from '../kit/Icon.vue'

type Row = ShownAttributePanel['abilities'][number]
const props = defineProps<{ panel: ShownAttributePanel }>()
const emit = defineEmits<{ applied: [] }>()
const person = usePersonStore()
const dice = useDiceStore()
const keys = computed(() => props.panel.abilities.map((a) => a.key))
const byKey = computed(() => Object.fromEntries(props.panel.abilities.map((a) => [a.key, a])) as Record<string, Row>)
const method = ref<AbilityMethod>('manual')
const manual = reactive<Record<string, string>>({})
const array = reactive<Record<string, string>>({})
const pb = reactive<Record<string, string>>({})
const rolled = reactive<Record<string, string>>({})
const groups = ref<Array<{ id: string; total: number; dice: number[]; drop: number }>>([])
const rolling = ref(false)
const rollError = ref('')
const confirming = ref(false)
const busy = ref(false)

function reset(kind: AbilityMethod): void {
  for (const k of keys.value) {
    manual[k] = String(byKey.value[k]?.original ?? 10)
    array[k] = ''
    pb[k] = '8'
    rolled[k] = ''
  }
  if (kind === 'rolled') { groups.value = []; rollError.value = '' }
}
watch(() => props.panel, (p) => { if (p) reset(method.value) }, { immediate: true })

const draft = computed<Record<string, number | null>>(() => {
  const out: Record<string, number | null> = {}
  for (const k of keys.value) {
    if (method.value === 'rolled') {
      const id = rolled[k]
      out[k] = id ? (groups.value.find((g) => g.id === id)?.total ?? null) : null
    } else {
      const raw = method.value === 'manual' ? manual[k] : method.value === 'standardArray' ? array[k] : pb[k]
      const n = Number(raw)
      out[k] = raw === '' || raw === undefined ? null : Number.isFinite(n) ? n : null
    }
  }
  return out
})
const plan = computed(() => ({ method: method.value, base: draft.value }))
const check = computed(() => checkAbilities(plan.value, keys.value, Math.max(...props.panel.abilities.map((a) => a.cap), 20)))
const pointLeft = computed(() => check.value.left ?? 0)
const canApply = computed(() => check.value.ok && check.value.complete && (method.value !== 'pointBuy' || pointLeft.value === 0) && !busy.value)
const usedGroups = computed(() => new Set(keys.value.map((k) => rolled[k]).filter(Boolean)))
const arrayLeft = computed(() => {
  const left = [...ABILITY_RULES.standardArray]
  for (const k of keys.value) { const v = Number(array[k]); const i = left.indexOf(v); if (i >= 0) left.splice(i, 1) }
  return left.sort((a, b) => b - a)
})
const expected = (row: Row): number | null => {
  const v = draft.value[row.key]
  return v === null ? null : v + row.advancementTotal
}
const err = (key: string): string => {
  const p = check.value.problems.find((x) => x.key === key)
  if (!p) return ''
  return ({ 'not-integer': '要填整数', 'out-of-range': method.value === 'rolled' ? '4d6 合计要在 3–18' : `要在 0–${byKey.value[key]?.cap ?? 20}`, 'not-in-array': '这个数已经用过了', 'not-in-table': '购点只能 8–15' } as Record<string, string>)[p.code] ?? ''
}
function fillArray(): void { const vals = [...ABILITY_RULES.standardArray]; keys.value.forEach((k, i) => { array[k] = String(vals[i] ?? '') }) }
function clearArray(): void { for (const k of keys.value) array[k] = '' }
function step(k: string, dir: 1 | -1): void {
  const v = Number(pb[k] ?? 8)
  const next = v + dir
  const row = check.value.rows?.[k]
  if (dir > 0 && row?.up === null) return
  if (dir < 0 && row?.down === null) return
  if (next < 8 || next > 15) return
  pb[k] = String(next)
}
async function rollAll(): Promise<void> {
  if (rolling.value) return
  rolling.value = true; rollError.value = ''
  try {
    const out: Array<{ id: string; total: number; dice: number[]; drop: number }> = []
    for (let i = 0; i < ABILITY_RULES.rolled.groups; i++) {
      const r = await dice.rollFormula(ABILITY_RULES.rolled.formula)
      if (r.status !== 'complete') { rollError.value = r.status === 'missing' ? '骰子程序缺少骰点，再试一次' : ('reason' in r ? r.reason : r.error); groups.value = []; return }
      const values = r.used.map((d) => d.value)
      const drop = Math.min(...values)
      out.push({ id: String.fromCharCode(65 + i), total: r.total, dice: values, drop })
    }
    groups.value = out
    for (const k of keys.value) rolled[k] = ''
  } finally { rolling.value = false }
}
function resetMethod(): void { reset(method.value); confirming.value = false }
async function apply(): Promise<void> {
  if (!canApply.value) return
  if (!confirming.value) { confirming.value = true; return }
  busy.value = true
  const values = Object.fromEntries(keys.value.map((k) => [k, draft.value[k] as number]))
  const label = { manual: '直接填写', standardArray: '标准数组', pointBuy: '购点', rolled: '4d6' }[method.value]
  const ok = await person.applyAbilityOriginals(`按${label}生成属性`, values)
  busy.value = false
  if (ok) { await person.loadAttributePanel(); emit('applied') }
}
</script>

<template>
  <div class="ag" data-testid="ability-generation">
    <p class="al-note">这里生成的是原始值；种族 / 背景 / 职业 / 成长 / 专长 / 物品的固定加成仍会叠加。表里的“进阶后”只算固定进阶；物品 / 效果 / 手动 / 覆盖另算，最终以页头为准。</p>
    <div class="ag-methods" role="tablist" aria-label="属性生成方式">
      <button v-for="m in ([['manual', '直接填写'], ['standardArray', '标准数组'], ['pointBuy', '购点'], ['rolled', '4d6 掷骰']] as const)" :key="m[0]" class="ag-method" type="button" role="tab" :aria-selected="method === m[0]" :data-testid="`ability-method-${m[0]}`" @click="method = m[0]; confirming = false">{{ m[1] }}</button>
    </div>
    <p class="ag-help">
      {{ method === 'manual' ? '直接填 0–20 的整数；六项都填完才能应用。' : method === 'standardArray' ? '每个数只能用一次；重复会提示。' : method === 'pointBuy' ? '27 点，8–15；必须正好花完。' : '每组 4d6 去掉最低一颗，共 6 组；A–F 是组号，同分也能分开。' }}
    </p>

    <div class="ag-table">
      <div class="ag-row ag-head"><span>属性</span><span>当前原始</span><span>固定进阶</span><span>生成原始</span><span>进阶后</span></div>
      <div v-for="row in panel.abilities" :key="row.key" class="ag-row">
        <b>{{ row.label }}</b>
        <span>{{ row.original }}</span>
        <span>{{ row.advancementTotal }}</span>
        <span class="ag-input">
          <input v-if="method === 'manual'" v-model="manual[row.key]" class="trpg-input ag-num" type="number" min="0" step="1" :aria-label="`${row.label}生成原始值`">
          <select v-else-if="method === 'standardArray'" v-model="array[row.key]" class="trpg-input ag-num" :aria-label="`${row.label}标准数组`">
            <option value="">—</option>
            <option v-for="v in ABILITY_RULES.standardArray" :key="v" :value="v">{{ v }}</option>
          </select>
          <span v-else-if="method === 'pointBuy'" class="ag-stepper">
            <button type="button" :disabled="!check.rows?.[row.key]?.down" :aria-label="`${row.label}减一点`" @click="step(row.key, -1)"><Icon name="minus" :size="12" /></button>
            <b>{{ pb[row.key] }}</b>
            <button type="button" :disabled="!check.rows?.[row.key]?.up" :aria-label="`${row.label}加一点`" @click="step(row.key, 1)"><Icon name="plus" :size="12" /></button>
          </span>
          <select v-else v-model="rolled[row.key]" class="trpg-input ag-num" :aria-label="`${row.label}骰组`">
            <option value="">—</option>
            <option v-for="g in groups" :key="g.id" :value="g.id" :disabled="usedGroups.has(g.id) && rolled[row.key] !== g.id">{{ g.id }} · {{ g.total }}</option>
          </select>
          <small v-if="err(row.key)" class="ag-err">{{ err(row.key) }}</small>
        </span>
        <span class="ag-final">{{ expected(row) ?? '—' }}<em v-if="expected(row) !== null && expected(row)! > row.cap">超上限</em></span>
      </div>
    </div>

    <div v-if="method === 'standardArray'" class="ag-pool"><span>池：{{ arrayLeft.join(' ') || '用完' }}</span><span class="ag-gap" /><button class="trpg-btn trpg-btn--small" type="button" @click="fillArray">按顺序填入</button><button class="trpg-btn trpg-btn--small" type="button" @click="clearArray">清空</button></div>
    <div v-if="method === 'pointBuy'" class="ag-pool"><span>已花 {{ check.cost ?? 0 }} / {{ check.budget ?? 27 }}</span><span :class="{ 'ag-warn': pointLeft !== 0 }">剩余 {{ pointLeft }}</span><span class="ag-gap" /><button class="trpg-btn trpg-btn--small" type="button" @click="resetMethod">全部重置为 8</button></div>
    <div v-if="method === 'rolled'" class="ag-pool ag-groups">
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="rolling" @click="rollAll">{{ rolling ? '掷骰中…' : groups.length ? '重掷全部' : '掷 6 组' }}</button>
      <span v-for="g in groups" :key="g.id" class="ag-group">{{ g.id }} {{ g.dice.join(' ') }} ({{ g.drop }} 去掉) = <b>{{ g.total }}</b></span>
      <span v-if="rollError" class="ag-err">{{ rollError }}</span>
    </div>

    <div class="ag-preview">
      <span v-if="confirming">将把六项原始值写成 {{ panel.abilities.map((a) => draft[a.key] ?? '—').join(' / ') }}；固定加成、手动加成、覆盖都不动。</span>
      <span v-else>预览：原始 {{ panel.abilities.map((a) => draft[a.key] ?? '—').join(' / ') }}；固定进阶另加；物品 / 效果 / 手动 / 覆盖另算。</span>
    </div>
    <div class="ag-foot">
      <button class="trpg-btn trpg-btn--small" type="button" @click="resetMethod">重置</button>
      <span class="ag-gap" />
      <button v-if="confirming" class="trpg-btn" type="button" @click="confirming = false">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canApply || busy" data-testid="ability-generate-apply" @click="apply">{{ busy ? '正在应用…' : confirming ? '确认应用' : '应用生成结果' }}</button>
    </div>
  </div>
</template>
