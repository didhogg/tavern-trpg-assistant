<script setup lang="ts">
// 特质勾选子页（照官方 TraitsConfig / DamagesConfig / LanguagesConfig；2026-12-05 改为一类一张卡）：
//   选项 / 当前值 / 来源 / 取下目标全从后端 traitChoices 读；界面只改「选中了什么、自定义、例外、交流、修正」，
//   Save 时把这一类新的取下安排一起交给后端（一条撤销）。自动项取消 = 记取下；已取下 ↺ = 补回；手动项 = 勾选 / 取消。
import { computed, onMounted, reactive, ref } from 'vue'
import type { Displayed } from '../../rules/kernel/shown'
import type { TraitChoices, TraitState } from '../../rules/kernel/person-views'
import type { OffRow } from '../../rules/kernel/frame/off'
import { sameGrantTarget } from '../../rules/kernel/frame/off'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import Checkbox from '../kit/Checkbox.vue'
import SelectField from '../kit/SelectField.vue'
import TraitChoiceCard from './TraitChoiceCard.vue'
import { buildIndex, isOn } from './trait-select'

const props = defineProps<{ trait: string }>()
const person = usePersonStore()
const modal = useModalStore()
const info = ref<Displayed<TraitChoices> | null>(null)
const chosen = ref(new Set<string>())
const custom = ref('')
const bypasses = ref(new Set<string>())
const comm = reactive<Record<string, { value: number | null; units: string }>>({})
const amounts = reactive<Record<string, string>>({})
const query = ref('')
const busy = ref(false)
const error = ref('')
let initialOff: OffRow[] = []
const original = ref(new Set<string>())
let initialCustom = ''
let initialBypasses = new Set<string>()
let initialComm: Record<string, { value: number | null; units: string }> = {}
let initialAmounts: Record<string, string> = {}

const DAMAGE = new Set(['dr', 'di', 'dv', 'dm'])
const isDm = computed(() => props.trait === 'dm')
const isTool = computed(() => props.trait === 'tool')
const showCustom = computed(() => !isDm.value && !isTool.value)
const sameSet = (a: Set<string>, b: Set<string>): boolean => a.size === b.size && [...a].every((x) => b.has(x))
const sameObj = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)

async function load(): Promise<void> {
  error.value = ''
  const got = await person.traitChoices(props.trait)
  if (!got) { error.value = '读不出这一类特质的选项'; return }
  info.value = got
  chosen.value = new Set(got.state.chosen)
  custom.value = got.state.custom
  bypasses.value = new Set(got.state.bypasses)
  for (const key of Object.keys(comm)) delete comm[key]
  for (const item of got.communication) comm[item.key] = { value: item.value, units: item.units || item.unitsOptions[0]?.value || '' }
  for (const key of Object.keys(amounts)) delete amounts[key]
  for (const [key, value] of Object.entries(got.state.amounts)) amounts[key] = value
  initialOff = [...(person.sheet?.off ?? []) as OffRow[]]
  original.value = new Set(got.state.chosen)
  initialCustom = got.state.custom
  initialBypasses = new Set(got.state.bypasses)
  initialComm = Object.fromEntries(Object.entries(comm).map(([key, value]) => [key, { ...value }]))
  initialAmounts = { ...amounts }
}

onMounted(load)

const allRows = computed(() => info.value?.rows ?? [])
const selectedCount = computed(() => allRows.value.filter((row) => row.selectable).length)
const showSearch = computed(() => selectedCount.value > 12)
// 勾选状态的层级索引（后端给每项的 parent）：整组三态、整类覆盖子项都按它算
const idx = computed(() => buildIndex(allRows.value.map((row) => ({ key: row.key, selectable: row.selectable, ...(row.parent ? { parent: row.parent } : {}) }))))
const hasPhysical = computed(() => isDm.value
  ? Object.keys(amounts).some((key) => allRows.value.find((row) => row.key === key || row.key.split(':').at(-1) === key)?.physical)
  : allRows.value.some((row) => row.physical && isOn(idx.value, chosen.value, row.key)))
const showBypass = computed(() => DAMAGE.has(props.trait) && hasPhysical.value && !!info.value?.bypasses.length)
const amountRows = computed(() => Object.entries(amounts).map(([key, value]) => {
  const row = info.value?.rows.find((item) => item.key === key || item.key.split(':').at(-1) === key)
  const view = info.value?.state.amountsView.find((item) => item.key === key)
  return { key, label: view?.label ?? row?.label ?? key, formula: value, total: view?.total ?? null }
}))
const amountChoices = computed(() => (info.value?.rows ?? []).filter((row) => row.selectable && row.depth === 0 && !(row.key in amounts) && !((row.key.split(':').at(-1) ?? row.key) in amounts)).map((row) => ({ value: row.key, label: String(row.label) })))
// 加 / 减的项数按最底层每一项算（整类和逐项是同一件事，不会因为存法不同多算）
const leafKeys = computed(() => allRows.value.filter((row) => row.selectable && !allRows.value.some((other) => other.parent === row.key) && row.key !== idx.value.allKey).map((row) => row.key))
const added = computed(() => leafKeys.value.filter((key) => isOn(idx.value, chosen.value, key) && !isOn(idx.value, original.value, key)).length)
const removed = computed(() => leafKeys.value.filter((key) => !isOn(idx.value, chosen.value, key) && isOn(idx.value, original.value, key)).length)
const dirty = computed(() => added.value > 0 || removed.value > 0 || (!!idx.value.allKey && chosen.value.has(idx.value.allKey) !== original.value.has(idx.value.allKey)) || custom.value !== initialCustom || !sameSet(bypasses.value, initialBypasses) || !sameObj(comm, initialComm) || !sameObj(amounts, initialAmounts))
const offForTrait = computed(() => initialOff.filter((row) => !row.effect && !!row.part && row.part.startsWith(`${props.trait}:`)))
const manualCount = computed(() => allRows.value.filter((row) => row.chosen && !row.automatic).length)
const canReset = computed(() => offForTrait.value.length + manualCount.value > 0)

function addAmount(key: string | undefined): void {
  if (key && !(key in amounts)) amounts[key] = ''
}
function removeAmount(key: string): void {
  delete amounts[key]
}
function targetOff(reset = false): OffRow[] {
  if (reset) return initialOff.filter((row) => !offForTrait.value.some((old) => sameGrantTarget(old, row)))
  const next = [...initialOff]
  for (const row of allRows.value) {
    if (!row.automatic || !row.off) continue
    const at = next.findIndex((old) => sameGrantTarget(old, row.off!))
    const active = isOn(idx.value, chosen.value, row.key)
    if (row.takenDown) { if (active && at >= 0) next.splice(at, 1) }
    else if (row.chosen && !active && at < 0) next.push({ ...row.off, label: String(row.label) })
  }
  return next
}
function state(): TraitState {
  const communication: TraitState['communication'] = {}
  for (const item of info.value?.communication ?? []) {
    const value = comm[item.key]
    communication[item.key] = { value: value?.value ?? null, units: value?.units || item.unitsOptions[0]?.value || '' }
  }
  return { chosen: [...chosen.value], custom: custom.value, bypasses: [...bypasses.value], communication, amounts: { ...amounts } }
}
async function save(reset = false): Promise<void> {
  if (!info.value || busy.value) return
  if (reset) {
    chosen.value = new Set(allRows.value.filter((row) => row.automatic).map((row) => row.key))
    custom.value = ''
  }
  busy.value = true
  error.value = ''
  try {
    const ok = await person.traitSave(`${reset ? '改回自动' : '改了'}${info.value.label}`, props.trait, state(), targetOff(reset))
    if (ok) modal.done()
    else error.value = '保存没有完成，原因见提示条'
  } finally { busy.value = false }
}
</script>

<template>
  <form class="pf" data-testid="trait-page" @submit.prevent="save()">
    <div v-if="!info" class="pf-body"><div class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div></div>
    <div v-else class="pf-body">
      <p v-if="info.hint" class="pf-hint">{{ info.hint }}</p>
      <p v-if="error" class="pf-err" role="alert">{{ error }}</p>
      <label v-if="showSearch" class="pf-search"><span>找一项…</span><input v-model="query" class="trpg-input" type="search" :aria-label="`搜索${info.label}`"></label>

      <template v-if="isDm">
        <section class="pf-card" data-testid="trait-amounts">
          <h4>已设置的修正<small>负数 = 少受伤害，正数 = 多受伤害</small></h4>
          <div v-for="row in amountRows" :key="row.key" class="pf-entry" :data-testid="`trait-amount-${row.key}`">
            <span>{{ row.label }}</span>
            <input v-model="amounts[row.key]" class="trpg-input pf-formula" :aria-label="`${row.label}修正公式`" :disabled="person.readOnly">
            <small class="pf-quiet">{{ row.total === null ? '公式' : `结算 ${row.total >= 0 ? '+' : '−'}${Math.abs(row.total)}` }}</small>
            <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :disabled="person.readOnly" :aria-label="`删除${row.label}修正`" @click="removeAmount(row.key)">×</button>
          </div>
          <p v-if="!amountRows.length" class="pf-quiet">还没有设置修正。</p>
          <SelectField v-if="amountChoices.length" :model-value="undefined" :options="amountChoices" placeholder="＋ 添加一种伤害类型" label="添加伤害修正" :disabled="person.readOnly" data-testid="trait-amount-add" @update:model-value="addAmount" />
        </section>
      </template>

      <template v-else>
        <TraitChoiceCard v-for="group in info.groups" :key="group.key" :trait="props.trait" :group="group" :idx="idx" :chosen="chosen" :original="original" :read-only="person.readOnly" :query="query" @update:chosen="(next: Set<string>) => (chosen = next)">
          <template v-if="group.flat && group.key === '__flat__' && showBypass" #after>
            <div class="pf-bypass" data-testid="trait-bypasses">
              <h5>例外条件<small>下列武器属性可无视这条物理伤害抗性</small></h5>
              <p v-if="info.bypassHint" class="pf-quiet">{{ info.bypassHint }}</p>
              <div class="pf-chips">
                <Checkbox v-for="item in info.bypasses" :key="item.key" :model-value="bypasses.has(item.key)" :label="String(item.label)" :disabled="person.readOnly" @update:model-value="(on: boolean) => on ? bypasses.add(item.key) : bypasses.delete(item.key)">{{ item.label }}</Checkbox>
              </div>
            </div>
          </template>
        </TraitChoiceCard>
      </template>

      <section v-if="props.trait === 'languages'" class="pf-card" data-testid="trait-communication">
        <h4>交流方式<small>留空 = 没有；距离单位跟人物上的单位</small></h4>
        <div v-for="item in info.communication" :key="item.key" class="pf-entry">
          <span>{{ item.label }}</span>
          <input v-model.number="comm[item.key].value" class="trpg-input pf-num" type="number" min="0" :aria-label="`${item.label}距离`" :disabled="person.readOnly">
          <SelectField v-model="comm[item.key].units" :options="item.unitsOptions.map((unit) => ({ value: unit.value, label: String(unit.label) }))" :label="`${item.label}单位`" :disabled="person.readOnly" />
          <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :aria-label="`清空${item.label}距离`" :disabled="person.readOnly" @click="comm[item.key].value = null">清空</button>
        </div>
      </section>

      <section v-if="showCustom" class="pf-card">
        <h4>自定义<small>官方选项里没有的，用分号隔开</small></h4>
        <div class="pf-entry"><input v-model="custom" class="trpg-input" :disabled="person.readOnly" aria-label="自定义" data-testid="trait-custom"></div>
      </section>
    </div>
    <div class="pf-foot">
      <button v-if="canReset" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :disabled="person.readOnly || busy" data-testid="trait-reset" @click="save(true)">↺ 改回自动（补回 {{ offForTrait.length }} 项 · 去掉手加 {{ manualCount }} 项）</button>
      <span class="pf-gap" />
      <span class="pf-diff" data-testid="trait-diff">{{ added ? `+${added}` : '' }} {{ removed ? `−${removed}` : '' }}</span>
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="person.readOnly || busy || !info || !dirty" data-testid="trait-save">保存</button>
    </div>
  </form>
</template>
