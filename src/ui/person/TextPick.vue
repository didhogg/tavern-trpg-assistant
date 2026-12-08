<script setup lang="ts">
// 「写或从库里选」的输入（驾驶员 12-08：一个框就够）：点框 / 聚焦就下拉，框里是空白或还没改过字时列全部，打字就按打的字匹配；
// 选中把名字填进框、同时通知外面；不选也行，框里写什么就是什么。信仰（神祇）和阵营共用；选项由外面给，这里不认识任何具体条目。
import { computed, inject, ref, watch } from 'vue'
import {
  ComboboxAnchor, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxPortal, ComboboxRoot, ComboboxTrigger, ComboboxViewport,
} from 'reka-ui'
import Icon from '../kit/Icon.vue'
import type { ComboOption } from '../kit/Combobox.vue'

const props = defineProps<{ label: string; options: ComboOption[]; placeholder?: string; hint?: string; testid?: string }>()
const model = defineModel<string>({ required: true })
const emit = defineEmits<{ pick: [label: string] }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)

/** 框里的字；dirty = 驾驶员改过它（没改过就是现在的值，下拉列全部）。 */
const term = ref(model.value)
const dirty = ref(false)
watch(model, (v) => { if (v !== term.value) { term.value = v; dirty.value = false } })
const filtered = computed(() => {
  const q = dirty.value ? term.value.trim().toLowerCase() : ''
  return q ? props.options.filter((o) => o.label.toLowerCase().includes(q) || (o.en ?? '').toLowerCase().includes(q)) : props.options
})
function onType(v: string): void { term.value = v; dirty.value = true; model.value = v }

const picked = ref<string | undefined>()
watch(picked, (value) => {
  if (!value) return
  const hit = props.options.find((o) => o.value === value)
  if (hit) { term.value = hit.label; dirty.value = false; model.value = hit.label; emit('pick', hit.label) }
  picked.value = undefined
})
</script>

<template>
  <div class="ps-textpick">
    <ComboboxRoot v-model="picked" ignore-filter open-on-click open-on-focus :reset-search-term-on-blur="false" :reset-search-term-on-select="false" class="trpg-combo">
      <ComboboxAnchor class="trpg-combo__anchor">
        <ComboboxInput :model-value="term" class="trpg-combo__input" :display-value="() => term" :aria-label="label" :placeholder="placeholder" :data-testid="testid ? `${testid}-input` : undefined" @update:model-value="(v: string) => onType(v)" />
        <ComboboxTrigger v-if="options.length" class="trpg-icon-btn trpg-combo__trigger" aria-label="展开列表"><Icon name="caret-down" :size="14" /></ComboboxTrigger>
      </ComboboxAnchor>
      <ComboboxPortal :to="portalTarget">
        <ComboboxContent v-if="options.length" class="trpg-select-content trpg-combo__content" position="popper" :side-offset="4" :collision-padding="8" @open-auto-focus.prevent>
          <div class="trpg-combo__count" role="status">共 {{ filtered.length }} 条</div>
          <ComboboxViewport class="trpg-select-viewport" @mousedown.prevent>
            <ComboboxEmpty class="trpg-combo__empty">没有符合的条目，框里写什么就是什么</ComboboxEmpty>
            <ComboboxItem v-for="o in filtered" :key="o.value" :value="o.value" class="trpg-select-item" :data-testid="testid ? `${testid}-option` : undefined">
              <span>{{ o.label }}<span v-if="o.en" class="trpg-row__meta"> · {{ o.en }}</span></span>
              <span v-if="o.badge" class="trpg-badge">{{ o.badge }}</span>
            </ComboboxItem>
          </ComboboxViewport>
        </ComboboxContent>
      </ComboboxPortal>
    </ComboboxRoot>
    <small v-if="hint" class="ps-text-hint">{{ hint }}</small>
  </div>
</template>
