<script setup lang="ts">
// 编辑窗口里一个字段的控件（第 2 批从 FieldTree 抽出来）：FieldTree 的单字段行和 FieldEditor 的多字段一行都用它，外观不变。
// 控件按字段种类选（数 / 开关 / 单选 / 多选 / 标签 / 文字 / 公式 / 正文 / 一行一条）。
import { computed, inject, ref } from 'vue'
import type { ShownField } from '../../rules/kernel/people'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'
import Switch from '../kit/Switch.vue'
import TagPill from '../kit/TagPill.vue'
import RecordsField from './RecordsField.vue'
import AdjustInput from './AdjustInput.vue'

const props = defineProps<{ node: ShownField; id?: string; readOnly?: boolean; noSegment?: boolean; placeholder?: string }>()
/** 编辑窗口的暂存值（FieldEditor 提供，各层共用同一份）。 */
const draft = inject<Record<string, unknown>>('pfDraft', {})
const fieldId = computed(() => props.id ?? `pf-${props.node.path.replace(/[^\w]/g, '-')}`)
const aria = computed(() => String(props.node.label ?? props.node.path.split('.').pop() ?? ''))
// 选项里有「空值」（先攻 / 专注的「默认」）：下拉控件把空字符串当成没选、显示「请选择」，所以界面里换成一个占位值，存取时换回去
const EMPTY = '__empty__'
const options = (n: ShownField) => (n.choices ?? []).map((c) => ({ value: String(c.value) === '' ? EMPTY : String(c.value), label: String(c.label) }))
const selIn = (n: ShownField, v: unknown): string => (String(v ?? '') === '' && (n.choices ?? []).some((c) => String(c.value) === '') ? EMPTY : String(v ?? ''))
const selOut = (v: unknown): string => (v === EMPTY ? '' : String(v ?? ''))
const segmented = (n: ShownField): boolean => !props.noSegment && (n.choices?.length ?? 0) > 0 && (n.choices?.length ?? 0) <= 4 && options(n).every((o) => o.label.length <= 5)
const asList = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : [])
function toggle(path: string, value: string): void {
  const now = asList(draft[path])
  draft[path] = now.includes(value) ? now.filter((x) => x !== value) : [...now, value]
}
const adding = ref('')
function addTag(path: string): void {
  const v = adding.value.trim()
  if (!v) return
  const now = asList(draft[path])
  if (!now.includes(v)) draft[path] = [...now, v]
  adding.value = ''
}
const removeTag = (path: string, v: string): void => { draft[path] = asList(draft[path]).filter((x) => x !== v) }
</script>

<template>
  <input v-if="node.kind === 'number'" :id="fieldId" v-model="draft[node.path]" class="trpg-input pf-num" type="number" :min="node.min" :max="node.max" :step="node.step ?? (node.integer ? 1 : 'any')" :placeholder="placeholder ?? (node.nullable ? '不填' : '')" :aria-label="aria" :disabled="readOnly">
  <Switch v-else-if="node.kind === 'boolean'" :id="fieldId" v-model="(draft[node.path] as boolean)" :label="aria" :disabled="readOnly" />
  <Segmented v-else-if="node.kind === 'select' && segmented(node)" :model-value="selIn(node, draft[node.path])" :label="aria" :options="options(node)" @update:model-value="draft[node.path] = selOut($event)" />
  <SelectField v-else-if="node.kind === 'select'" :model-value="selIn(node, draft[node.path])" :label="aria" :options="options(node)" :disabled="readOnly" @update:model-value="draft[node.path] = selOut($event)" />
  <RecordsField v-else-if="node.kind === 'records'" :node="node" :read-only="readOnly" />
  <div v-else-if="node.kind === 'multi'" class="pf-chips" role="group" :aria-label="aria">
    <button v-for="o in options(node)" :key="o.value" type="button" class="trpg-pill pf-chip" :data-state="node.chipStates?.[o.value]" :aria-pressed="asList(draft[node.path]).includes(o.value)" :disabled="readOnly" @click="toggle(node.path, o.value)">{{ o.label }}<small v-if="node.chipStates?.[o.value]" class="pf-chip-live" :data-testid="node.chipStates[o.value] === 'live' ? 'pf-chip-live' : 'pf-chip-idle'">{{ { live: '生效中', unfit: '现在不适用', lower: '没采用（算得更低）' }[node.chipStates[o.value]] }}</small></button>
  </div>
  <div v-else-if="node.kind === 'tags'" class="pf-tags">
    <TagPill v-for="v in asList(draft[node.path])" :key="v" :label="v" @remove="removeTag(node.path, v)" />
    <input :id="fieldId" v-model="adding" class="trpg-input pf-tag-input" placeholder="输入后回车添加" :aria-label="aria" :disabled="readOnly" @keydown.enter.prevent="addTag(node.path)">
  </div>
  <textarea v-else-if="node.kind === 'html'" :id="fieldId" v-model="(draft[node.path] as string)" class="trpg-input pf-text" rows="5" :aria-label="aria" :disabled="readOnly" />
  <AdjustInput v-else-if="node.stepper" :id="fieldId" :model-value="String(draft[node.path] ?? '')" :label="aria" :disabled="readOnly" @update:model-value="draft[node.path] = $event" />
  <input v-else :id="fieldId" v-model="draft[node.path]" class="trpg-input" :class="{ 'pf-formula': node.kind === 'formula' }" :placeholder="placeholder ?? ''" :aria-label="aria" :disabled="readOnly">
</template>
