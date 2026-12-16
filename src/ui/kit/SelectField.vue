<script setup lang="ts">
import { computed, inject } from 'vue'
import {
  SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectPortal, SelectRoot, SelectTrigger, SelectValue, SelectViewport,
} from 'reka-ui'
import Icon from './Icon.vue'

type Option = string | { value: string; label: string; disabled?: boolean }

const props = defineProps<{ selectedLabel?: string; options: Option[]; placeholder?: string; label: string; prefix?: string; disabled?: boolean; icon?: string }>()
// 最外层 SelectRoot 不产生页面元素：外面给的属性（测试编号、样式类）转给真正画出来的按钮
defineOptions({ inheritAttrs: false })
const model = defineModel<string>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const normalized = computed(() => props.options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)))
</script>

<template>
  <SelectRoot v-model="model" :disabled="disabled">
    <SelectTrigger class="trpg-select-trigger" :disabled="disabled" :aria-label="label" v-bind="$attrs">
      <span class="trpg-select-trigger__text"><Icon v-if="icon" :name="icon" :size="14" class="trpg-select-trigger__icon" /><span v-if="prefix" class="trpg-select-trigger__prefix">{{ prefix }}</span><span v-if="selectedLabel">{{ selectedLabel }}</span><SelectValue v-else :placeholder="placeholder ?? '请选择'" /></span>
      <Icon name="caret-down" :size="14" />
    </SelectTrigger>
    <SelectPortal :to="portalTarget">
      <SelectContent class="trpg-select-content" position="popper" :side-offset="6" :collision-padding="8">
        <SelectViewport class="trpg-select-viewport">
          <SelectItem v-for="option in normalized" :key="option.value" :value="option.value" :disabled="option.disabled" class="trpg-select-item">
            <SelectItemText>{{ option.label }}</SelectItemText>
            <SelectItemIndicator class="trpg-select-check"><Icon name="check" :size="14" /></SelectItemIndicator>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
