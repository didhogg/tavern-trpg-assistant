<script setup lang="ts">
// 全插件的 [施] / [用] 按钮（§5.2）：价格写在按钮上，不够就灰（aria-disabled，不用 disabled），悬停 / 键盘 / 手机都能读到原因。
import { computed } from 'vue'
import Icon from '../kit/Icon.vue'
import HoverTip from '../kit/HoverTip.vue'
import { buttonHint, isBlocked, useButtonParts, type UseCost, type UseVerb } from './use-button-text'

const props = withDefaults(defineProps<{
  verb: UseVerb
  name: string
  costs?: UseCost[] | null
  /** 只读：和以前一样用 disabled。 */
  disabled?: boolean
  /** 展开区里的小号样式。 */
  sub?: boolean
  recovery?: string[]
  hidePrice?: boolean
  showOwnOne?: boolean
  testid?: string
}>(), { costs: () => [], disabled: false, sub: false, recovery: () => [], hidePrice: false, showOwnOne: false, testid: undefined })
const emit = defineEmits<{ click: [] }>()
defineOptions({ inheritAttrs: false })

const parts = computed(() => useButtonParts({ verb: props.verb, costs: props.costs, showOwnOne: props.showOwnOne, hidePrice: props.hidePrice }))
const hint = computed(() => buttonHint({ verb: props.verb, name: props.name, costs: props.costs, recovery: props.recovery }))
const blocked = computed(() => !props.disabled && isBlocked(props.costs))
const longVerb = computed(() => (props.verb === '施' ? '施放' : '使用'))
const aria = computed(() => `${longVerb.value}${props.name}${hint.value ? `，${hint.value}` : ''}`)

function onClick(): void {
  if (props.disabled || blocked.value) return
  emit('click')
}
</script>

<template>
  <HoverTip :text="hint || undefined" :inline="true">
    <button
      class="dt-act dt-act--use" :class="{ 'dt-act--use-sub': sub, 'is-short': blocked }" type="button"
      :data-testid="testid" :aria-label="aria" :aria-disabled="blocked ? 'true' : undefined" :disabled="disabled || undefined"
      :title="hint || undefined" v-bind="$attrs" @click.stop="onClick">
      <span class="ub-label">
        <template v-if="parts.named">{{ parts.verb }} {{ parts.prices[0] }} {{ parts.named }}</template>
        <template v-else>
          {{ parts.verb }}<template v-for="(p, i) in parts.prices" :key="i"><span class="ub-price"><Icon name="lightning" :size="12" />{{ p }}</span></template>
        </template>
      </span>
    </button>
  </HoverTip>
</template>
