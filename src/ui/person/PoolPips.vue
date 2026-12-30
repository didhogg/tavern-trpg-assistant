<script setup lang="ts">
// 通用的圆点（第 1 批 §5.1）：只管画和点。点第 n 颗 = 剩 n；点的正是最后一颗亮的 = 剩 n − 1。
// 法术位（SpellSlotPips）和物品 / 动作次数（组头、行里）共用；最多画 limit 颗，超过改用数字框。
import { computed, ref } from 'vue'
import NumIn from './table/NumIn.vue'

const props = withDefaults(defineProps<{
  value: number
  max: number
  name: string
  limit: number
  readonly?: boolean
  busy?: boolean
  /** 法术位原来的紧凑写法（标签在里面、不写数字）；普通次数不用。 */
  compact?: boolean
  testid?: string
  /** 法术位沿用自己的提示文字（临时法术位 / 可用 / 已用）。 */
  hintMode?: 'pool' | 'slot'
  /** 不画自带的「剩 / 上限」小字（法术页组头改用自己的两个可编辑数字）。 */
  showText?: boolean
  /** 自定义悬停说明（页头物品充能要写附带法术）。 */
  title?: string
}>(), { readonly: false, busy: false, compact: false, testid: undefined, hintMode: 'pool', showText: true, title: undefined })
const emit = defineEmits<{ set: [value: number] }>()

const count = computed(() => Math.max(props.max, props.value))
const summary = computed(() => `${props.name}：剩 ${props.value} / ${props.max}`)
const nextValue = (n: number): number => (props.value === n ? n - 1 : n)
function hint(n: number): string {
  if (props.hintMode === 'slot') {
    return `${summary.value} · ${n > props.max ? '临时法术位' : n <= props.value ? '可用' : '已用'} · 点后剩 ${nextValue(n)}`
  }
  return `${summary.value} · 点后剩 ${nextValue(n)}`
}
const busyLock = ref(false)
function pick(n: number): void {
  if (props.busy || props.readonly || busyLock.value) return
  emit('set', nextValue(n))
}
function inputSet(v: number): void {
  if (props.busy || props.readonly || busyLock.value) return
  emit('set', Math.min(props.max, Math.max(0, Math.trunc(v))))
}
defineExpose({ nextValue, hint, busyLock })
</script>

<template>
  <span
    class="ps-pips ps-slot-pips ps-pool-pips" role="group" :aria-label="props.title || summary" :title="props.title || summary" :aria-busy="busy || undefined"
    :data-compact="compact || undefined" :data-testid="testid">
    <span v-if="compact" class="ps-slot-label">{{ name }}</span>
    <template v-if="count > limit && (showText || compact)">
      <NumIn :value="value" :max="max" :label="`${name}剩余次数`" :disabled="readonly || busy" @set="inputSet" />
      <small>/ {{ max }}</small>
    </template>
    <template v-else-if="count <= limit">
      <button
        v-for="n in count" :key="n" type="button" class="ps-slot-dot"
        :data-on="n <= value || undefined" :data-extra="n > max || undefined"
        :aria-label="props.title ? `${props.title} · 点后剩 ${nextValue(n)}` : hint(n)" :title="props.title ? `${props.title} · 点后剩 ${nextValue(n)}` : hint(n)" :aria-disabled="busy || undefined" :disabled="readonly"
        @click="pick(n)" />
      <small v-if="!compact && showText">{{ value }} / {{ max }}</small>
    </template>
    <small v-else>—</small>
  </span>
</template>
