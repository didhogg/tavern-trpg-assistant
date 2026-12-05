<script setup lang="ts">
// 一行一条的结构数组字段（目前只有「自定义 AC 公式」，官方 ArmorClassConfig 的「配置」页）：每条几个小字段 + 删除，下面「新建」。
// 字段种类、名字、选项、新建时的初始值都是后端按官方字段定义给的；这里只摆控件。写回时整个数组一起存（官方也是整个数组）。
import { computed, inject } from 'vue'
import type { ShownField } from '../../rules/kernel/people'
import SelectField from '../kit/SelectField.vue'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ node: ShownField; readOnly?: boolean }>()
type Rec = Record<string, unknown>
const draft = inject<Record<string, unknown>>('pfDraft', {})
const rows = computed<Rec[]>(() => (Array.isArray(draft[props.node.path]) ? (draft[props.node.path] as Rec[]) : []))
// 名称、公式在前，限制条件在后（官方字段顺序是按字母排的）
const rank = (f: ShownField): number => (f.kind === 'text' ? 0 : f.kind === 'formula' ? 1 : 2)
const fields = computed(() => [...(props.node.fields ?? [])].sort((a, b) => rank(a) - rank(b)))
const set = (i: number, key: string, v: unknown): void => { draft[props.node.path] = rows.value.map((r, j) => (j === i ? { ...r, [key]: v } : r)) }
const add = (): void => { draft[props.node.path] = [...rows.value, { ...((props.node.blank as Rec) ?? {}) }] }
const remove = (i: number): void => { draft[props.node.path] = rows.value.filter((_, j) => j !== i) }
// 三态字段：官方存 null / true / false；单选里是 '' / 'true' / 'false'
const triOf = (v: unknown): string => (v === true ? 'true' : v === false ? 'false' : 'any')
const triTo = (v: string): boolean | null => (v === 'true' ? true : v === 'false' ? false : null)
const options = (f: ShownField) => (f.choices ?? []).map((c) => ({ value: String(c.value), label: String(c.label) }))
</script>

<template>
  <div class="pf-records" :data-path="node.path" data-testid="pf-records">
    <div v-for="(r, i) in rows" :key="i" class="pf-record" data-testid="pf-record">
      <div v-for="f in fields" :key="f.path" class="pf-record-field" :data-kind="f.kind">
        <label>{{ f.label ?? f.path }}</label>
        <SelectField v-if="f.tri" :model-value="triOf(r[f.path])" :label="String(f.label ?? f.path)" :options="options(f)" :disabled="readOnly" @update:model-value="set(i, f.path, triTo(String($event ?? '')))" />
        <input v-else :value="String(r[f.path] ?? '')" class="trpg-input" :class="{ 'pf-formula': f.kind === 'formula' }" :aria-label="String(f.label ?? f.path)" :disabled="readOnly" :data-testid="`pf-record-${f.path}`" @input="set(i, f.path, ($event.target as HTMLInputElement).value)">
      </div>
      <button class="trpg-icon-btn pf-x" type="button" aria-label="删掉这条公式" :disabled="readOnly" data-testid="pf-record-del" @click="remove(i)"><Icon name="x" :size="14" /></button>
    </div>
    <button class="trpg-btn trpg-btn--small pf-add" type="button" :disabled="readOnly" data-testid="pf-record-add" @click="add"><Icon name="plus" :size="14" />新建一条</button>
  </div>
</template>
