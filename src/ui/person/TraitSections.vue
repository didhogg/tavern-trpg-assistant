<script setup lang="ts">
// 特征抽屉的「熟练 / 防御」两块：每类一行，标题在左，值在右；自动项 ● + 来源常显，× 取下、虚线 ↺ 补回。
// 行数据来自后端统一特征行；这里只做小操作（取下 / 补回立即生效，一条撤销），复杂选择开同一窗口的勾选子页。
import { computed, ref } from 'vue'
import type { Displayed } from '../../rules/kernel/shown'
import type { OffRow } from '../../rules/kernel/frame/off'
import type { TraitState } from '../../rules/kernel/person-views'
import type { SheetTraitLine, SheetTraitValue } from '../../rules/kernel/frame/sheet-traits'
import { sameGrantTarget } from '../../rules/kernel/frame/off'
import { usePersonStore } from '../../stores/person'
import HoverTip from '../kit/HoverTip.vue'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'
import Term from '../kit/Term.vue'
import { openEntry } from '../libview/open'

const props = defineProps<{ rows: Displayed<SheetTraitLine>[] }>()
const emit = defineEmits<{ open: [row: Displayed<SheetTraitLine>] }>()
const person = usePersonStore()
const busy = ref(false)
type Value = Displayed<SheetTraitValue> & { ref?: unknown }
const groups = computed(() => [
  { id: 'proficiency', label: '熟练', rows: props.rows.filter((row) => row.group === 'proficiency') },
  { id: 'defense', label: '防御', rows: props.rows.filter((row) => row.group === 'defense') },
].filter((group) => group.rows.length))
const values = (row: Displayed<SheetTraitLine>): Value[] => row.values as Value[]
// 自动项前面的圆点由样式（.tr-chip[data-species]）画，这里只写来源文字
const from = (value: Value): string => value.source ? String(value.source) : value.manual ? '手动' : ''
const canReset = (row: Displayed<SheetTraitLine>): boolean => values(row).some((value) => value.takenDown || value.manual)
async function reset(row: Displayed<SheetTraitLine>): Promise<void> {
  if (busy.value || person.readOnly) return
  const info = await person.traitChoices(row.key)
  if (!info) return
  const off = (person.sheet?.off ?? []) as OffRow[]
  const nextOff = off.filter((item) => item.effect || !item.part?.startsWith(`${row.key}:`))
  const state = { ...info.state, chosen: [...info.state.automatic], custom: '' } as TraitState
  busy.value = true
  try { await person.traitSave(`改回自动：${row.title}`, row.key, state, nextOff) } finally { busy.value = false }
}
async function remove(row: Displayed<SheetTraitLine>, value: Value): Promise<void> {
  if (!value.manual || busy.value || person.readOnly) return
  busy.value = true
  try { await person.traitRemove(`删除${row.title}的${value.label}`, row.key, value.id) } finally { busy.value = false }
}
// 值来自效果又没有取下目标（人物直属效果等）：开关 = 这条效果启用 / 停用，沿用速度、感官那一套写法；点下去马上翻，写完人物读数一更新就清掉
const pendingOn = ref<Record<string, boolean>>({})
const effectOn = (value: Value): boolean => pendingOn.value[value.id] ?? !value.effect?.disabled
async function toggleEffect(value: Value, on: boolean): Promise<void> {
  const fx = value.effect
  if (!fx || busy.value || person.readOnly) return
  pendingOn.value = { ...pendingOn.value, [value.id]: on }
  busy.value = true
  try { await person.edit(`${on ? '启用' : '停用'}${value.source ?? value.label}的效果`, [{ kind: 'effect', effectId: fx.id, ...(fx.itemId ? { itemId: fx.itemId } : {}), path: 'disabled', value: !on }]) } finally { busy.value = false; pendingOn.value = {} }
}
async function toggle(value: Value): Promise<void> {
  if (!value.off || busy.value || person.readOnly) return
  const off = (person.sheet?.off ?? []) as OffRow[]
  const next = value.takenDown
    ? off.filter((item) => !sameGrantTarget(item, value.off!))
    : [...off, { ...value.off, label: String(value.label) }]
  busy.value = true
  try { await person.setOff(`${value.takenDown ? '补回' : '取下'}${value.label}`, next) } finally { busy.value = false }
}
</script>

<template>
  <section v-for="group in groups" :key="group.id" class="tr-sec" :data-testid="`traits-${group.id}`">
    <h4>{{ group.label }}</h4>
    <div v-for="row in group.rows" :key="row.key" class="tr-line tr-trait-row" :data-testid="`traits-row-${row.key}`">
      <!-- 左边一列：标题 + 齿轮（调整这一类）+ ↺（改回自动，有手动改动才出现，紧挨在齿轮右边） -->
      <span class="tr-trait-head">
        <span class="tr-trait-titleline">
          <span class="tr-name">{{ row.title }}</span>
          <HoverTip :text="`调整${row.title}`"><button type="button" class="tr-act" :aria-label="`调整${row.title}`" :disabled="person.readOnly" :data-testid="`traits-edit-${row.key}`" @click="emit('open', row)"><Icon name="gear" :size="14" /></button></HoverTip>
          <HoverTip v-if="canReset(row)" text="改回自动"><button type="button" class="tr-act" aria-label="改回自动" :disabled="person.readOnly || busy" :data-testid="`traits-reset-${row.key}`" @click="reset(row)"><Icon name="arrow-counter-clockwise" :size="14" /></button></HoverTip>
        </span>
      </span>
      <span class="tr-pills tr-trait-values">
        <span v-if="!values(row).length" class="tr-quiet">（没有）</span>
        <span v-for="value in values(row)" :key="value.id" class="tr-chip tr-trait-chip" :class="{ 'tr-chip--gone': value.takenDown || value.effect?.disabled }" :data-species="value.automatic && !value.takenDown || undefined">
          <span class="tr-trait-label">
            <s v-if="value.takenDown"><Term v-if="value.ref" :label="`查看${value.label}`" @open="value.ref && openEntry(value.ref as never, String(value.label))">{{ value.label }}</Term><span v-else>{{ value.label }}</span></s>
            <template v-else>
              <Term v-if="value.ref" :label="`查看${value.label}`" @open="openEntry(value.ref as never, String(value.label))">{{ value.label }}</Term>
              <span v-else>{{ value.label }}</span>
              <template v-if="value.text"> {{ value.text }}</template>
            </template>
          </span>
          <small v-if="from(value)" class="tr-trait-src">{{ from(value) }}</small>
          <small v-if="value.effect?.disabled" class="tr-trait-src">已停用</small>
          <Switch v-if="value.effect" :model-value="effectOn(value)" :label="`${row.title}：${value.source ?? value.label}的效果`" :disabled="person.readOnly || busy" :data-testid="`traits-effect-${value.id}`" @update:model-value="(on: boolean) => void toggleEffect(value, on)" />
          <button v-if="value.off || value.manual" type="button" class="tr-chip-x" :aria-label="`${value.takenDown ? '补回' : value.off ? '取下' : '删除'}${value.label}`" :disabled="person.readOnly || busy" @click="value.off ? toggle(value) : remove(row, value)"><Icon :name="value.takenDown ? 'arrow-counter-clockwise' : 'x'" :size="12" /></button>
          <small v-if="value.detail" class="tr-trait-detail">{{ value.detail }}</small>
        </span>
      </span>
    </div>
  </section>
</template>
