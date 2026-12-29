<script setup lang="ts">
// 展开区共用壳（返修 §2）：框、标题条、折叠箭头、内容；动作和说明都套它。
// 收起时用 v-if 不渲染内容（不提前读库）；状态由 detail-fold 记在本机，全页共用。
import { computed, useId } from 'vue'
import Icon from '../kit/Icon.vue'
import { useDetailFold, type DetailKind } from './detail-fold'

const props = withDefaults(defineProps<{
  title: string
  kind: DetailKind
  count?: number | null
  collapsible?: boolean
  /** 表头 / 内容共用的 grid 列模板（动作栏用）；说明块不传。 */
  gridCols?: string | null
}>(), { count: null, collapsible: true, gridCols: null })

const fold = useDetailFold()
const open = computed(() => !props.collapsible || fold.isOpen(props.kind))
const bodyId = `detail-body-${useId()}`
function toggle(): void {
  if (!props.collapsible) return
  fold.toggle(props.kind)
}
</script>

<template>
  <section
    class="db" :class="{ 'db--grid': gridCols }" :data-kind="kind" :data-collapsed="open ? undefined : ''"
    :style="gridCols ? { '--db-cols': gridCols } : undefined" data-testid="detail-block"
  >
    <div class="db-layout">
      <header class="db-head">
        <button
          v-if="collapsible" type="button" class="db-toggle" :aria-expanded="open" :aria-controls="bodyId"
          data-testid="detail-toggle" @click="toggle"
        >
          <Icon name="caret-right" :size="12" />
          <b>{{ title }}</b>
          <small v-if="count !== null">{{ count }}</small>
        </button>
        <span v-else class="db-title"><b>{{ title }}</b><small v-if="count !== null">{{ count }}</small></span>
        <template v-if="open"><slot name="columns" /></template>
        <div class="db-head-actions"><slot name="head-actions" /></div>
      </header>
      <div v-if="open" :id="bodyId" class="db-body" data-testid="detail-body"><slot /></div>
    </div>
  </section>
</template>
