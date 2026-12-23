<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue'
import {
  ComboboxAnchor, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxPortal, ComboboxRoot, ComboboxTrigger, ComboboxViewport,
} from 'reka-ui'
import Icon from './Icon.vue'

export interface ComboOption {
  value: string
  /** 中文名 */
  label: string
  /** 英文名 */
  en?: string
  /** 类型或来源徽章 */
  badge?: string
}

/** 可搜索下拉（大量条目）：边输边筛，每行显示中文名、英文名与徽章；↑↓ 移动、Enter 选择、Esc 关闭；显示结果数。 */
const props = withDefaults(defineProps<{ options: ComboOption[]; label: string; placeholder?: string; disabled?: boolean; /** 一次先排几条；滚到底自动接着排，不用点。 */ max?: number; testid?: string }>(), { placeholder: undefined, disabled: false, max: 200, testid: undefined })
const model = defineModel<string>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const query = ref('')
const selected = computed(() => props.options.find((o) => o.value === model.value))

const filtered = computed(() => {
  // 刚点开时框里是已选那一条的名字，不是用户打的字：全部列出
  const q = query.value === (selected.value?.label ?? '') ? '' : query.value.trim().toLowerCase()
  const list = q ? props.options.filter((o) => o.label.toLowerCase().includes(q) || (o.en ?? '').toLowerCase().includes(q)) : props.options
  return list
})
// 几千条一次全排出来会卡十几秒：先排一屏多，滚到快见底再接着排
const upTo = ref(props.max)
watch(filtered, () => { upTo.value = props.max })
const shown = computed(() => filtered.value.slice(0, upTo.value))
function onScroll(e: Event): void { const el = e.target as HTMLElement; if (upTo.value < filtered.value.length && el.scrollTop + el.clientHeight > el.scrollHeight - 400) upTo.value += props.max }
const display = (value: string): string => props.options.find((o) => o.value === value)?.label ?? ''
</script>

<template>
  <ComboboxRoot v-model="model" :disabled="disabled" ignore-filter open-on-click class="trpg-combo" :data-testid="testid">
    <ComboboxAnchor class="trpg-combo__anchor">
      <ComboboxInput v-model="query" class="trpg-combo__input" :display-value="display" :disabled="disabled" :aria-label="label" :placeholder="selected?.label ?? placeholder ?? '搜索…'" />
      <ComboboxTrigger class="trpg-icon-btn trpg-combo__trigger" :disabled="disabled" aria-label="展开列表"><Icon name="caret-down" :size="14" /></ComboboxTrigger>
    </ComboboxAnchor>
    <ComboboxPortal :to="portalTarget">
      <ComboboxContent class="trpg-select-content trpg-combo__content" position="popper" :side-offset="4" :collision-padding="8">
        <div class="trpg-combo__count" role="status">共 {{ filtered.length }} 条</div>
        <ComboboxViewport class="trpg-select-viewport" @mousedown.prevent @scroll.passive="onScroll">
          <ComboboxEmpty class="trpg-combo__empty">没有符合的条目</ComboboxEmpty>
          <ComboboxItem v-for="o in shown" :key="o.value" :value="o.value" class="trpg-select-item">
            <span>{{ o.label }}<span v-if="o.en" class="trpg-row__meta"> · {{ o.en }}</span></span>
            <span v-if="o.badge" class="trpg-badge">{{ o.badge }}</span>
          </ComboboxItem>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
