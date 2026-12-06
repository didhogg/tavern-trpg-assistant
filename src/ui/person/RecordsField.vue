<script setup lang="ts">
// 一行一条的结构数组字段（自定义 AC 公式；物品动作里的伤害 / 消耗 / 使用次数恢复等）：每条几个小字段 + 删除，下面「新建」。
// 字段种类、名字、选项、新建时的初始值都是后端按官方字段定义给的；这里只摆控件。写回时整个数组一起存（官方也是整个数组）。
// 键可以是「a.b」（官方这一条里嵌套的分组，后端展平给的）。
import { computed, inject } from 'vue'
import type { ShownField } from '../../rules/kernel/people'
import SelectField from '../kit/SelectField.vue'
import Switch from '../kit/Switch.vue'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ node: ShownField; readOnly?: boolean }>()
type Rec = Record<string, unknown>
const draft = inject<Record<string, unknown>>('pfDraft', {})
const rows = computed<Rec[]>(() => (Array.isArray(draft[props.node.path]) ? (draft[props.node.path] as Rec[]) : []))
// 自定义 AC 公式：名称、公式在前，限制条件在后（官方字段顺序是按字母排的）；动作里的数组照官方顺序
const rank = (f: ShownField): number => (f.kind === 'text' ? 0 : f.kind === 'formula' ? 1 : 2)
const fields = computed(() => (props.node.keepOrder ? [...(props.node.fields ?? [])] : [...(props.node.fields ?? [])].sort((a, b) => rank(a) - rank(b))))
const get = (r: Rec, key: string): unknown => key.split('.').reduce<unknown>((v, k) => (v == null ? undefined : (v as Rec)[k]), r)
/** 取一份副本改一个键（嵌套键逐层建出来），整个数组换成新的。 */
function put(r: Rec, key: string, value: unknown): Rec {
  const out = JSON.parse(JSON.stringify(r)) as Rec
  const ks = key.split('.')
  let o = out
  for (const k of ks.slice(0, -1)) o = ((o[k] ??= {}) as Rec)
  o[ks[ks.length - 1]!] = value
  return out
}
const set = (i: number, key: string, v: unknown): void => { draft[props.node.path] = rows.value.map((r, j) => (j === i ? put(r, key, v) : r)) }
const add = (): void => { draft[props.node.path] = [...rows.value, JSON.parse(JSON.stringify((props.node.blank as Rec) ?? {}))] }
const remove = (i: number): void => { draft[props.node.path] = rows.value.filter((_, j) => j !== i) }
// 三态字段：官方存 null / true / false；单选里是 '' / 'true' / 'false'
const triOf = (v: unknown): string => (v === true ? 'true' : v === false ? 'false' : 'any')
const triTo = (v: string): boolean | null => (v === 'true' ? true : v === 'false' ? false : null)
// 选项里有「空值」：下拉控件把空字符串当成没选，界面里换成一个占位值，存取时换回去（同 FieldTree）
const EMPTY = '__empty__'
const options = (f: ShownField) => (f.choices ?? []).map((c) => ({ value: String(c.value) === '' ? EMPTY : String(c.value), label: String(c.label) }))
const selIn = (f: ShownField, v: unknown): string => (String(v ?? '') === '' && (f.choices ?? []).some((c) => String(c.value) === '') ? EMPTY : String(v ?? ''))
const selOut = (f: ShownField, v: unknown): string | number => { const s = v === EMPTY ? '' : String(v ?? ''); return f.numeric && s !== '' ? Number(s) : s }
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : [])
const toggle = (i: number, key: string, cur: unknown, value: string): void => { const now = list(cur); set(i, key, now.includes(value) ? now.filter((x) => x !== value) : [...now, value]) }
const num = (i: number, key: string, raw: string): void => set(i, key, raw === '' ? null : Number(raw))
</script>

<template>
  <div class="pf-records" :data-path="node.path" data-testid="pf-records">
    <div v-for="(r, i) in rows" :key="i" class="pf-record" data-testid="pf-record">
      <div v-for="f in fields" :key="f.path" class="pf-record-field" :data-kind="f.kind">
        <label>{{ f.label ?? f.path }}</label>
        <SelectField v-if="f.tri" :model-value="triOf(get(r, f.path))" :label="String(f.label ?? f.path)" :options="options(f)" :disabled="readOnly" @update:model-value="set(i, f.path, triTo(String($event ?? '')))" />
        <SelectField v-else-if="f.kind === 'select'" :model-value="selIn(f, get(r, f.path))" :label="String(f.label ?? f.path)" :options="options(f)" :disabled="readOnly" @update:model-value="set(i, f.path, selOut(f, $event))" />
        <div v-else-if="f.kind === 'multi'" class="pf-chips" role="group" :aria-label="String(f.label ?? f.path)">
          <button v-for="o in options(f)" :key="o.value" type="button" class="trpg-pill pf-chip" :aria-pressed="list(get(r, f.path)).includes(o.value)" :disabled="readOnly" @click="toggle(i, f.path, get(r, f.path), o.value)">{{ o.label }}</button>
        </div>
        <Switch v-else-if="f.kind === 'boolean'" :model-value="!!get(r, f.path)" :label="String(f.label ?? f.path)" :disabled="readOnly" @update:model-value="set(i, f.path, $event)" />
        <input v-else-if="f.kind === 'number'" :value="String(get(r, f.path) ?? '')" type="number" class="trpg-input pf-num" :min="f.min" :max="f.max" :step="f.step ?? (f.integer ? 1 : 'any')" :aria-label="String(f.label ?? f.path)" :disabled="readOnly" :data-testid="`pf-record-${f.path}`" @input="num(i, f.path, ($event.target as HTMLInputElement).value)">
        <input v-else :value="String(get(r, f.path) ?? '')" class="trpg-input" :class="{ 'pf-formula': f.kind === 'formula' }" :aria-label="String(f.label ?? f.path)" :disabled="readOnly" :data-testid="`pf-record-${f.path}`" @input="set(i, f.path, ($event.target as HTMLInputElement).value)">
      </div>
      <button class="trpg-icon-btn pf-x" type="button" aria-label="删掉这一条" :disabled="readOnly" data-testid="pf-record-del" @click="remove(i)"><Icon name="x" :size="14" /></button>
    </div>
    <button class="trpg-btn trpg-btn--small pf-add" type="button" :disabled="readOnly" data-testid="pf-record-add" @click="add"><Icon name="plus" :size="14" />新建一条</button>
  </div>
</template>
