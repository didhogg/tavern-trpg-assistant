<script setup lang="ts">
// 详情 [关联]（骨架 §7.3.3，驾驶员 12-14：每个类别一个子页签）：子页签来自登记表（relations/registry.ts），要素和整张地图共用。
//   选中的子页签按挂主种类记在本次会话（换一个地点还停在同一类）。
import { computed } from 'vue'
import type { Holder } from '../../../core/map/relations'
import { relPanes } from './registry'
import { relTab } from './state'

const props = defineProps<{ holder: Holder }>()
const panes = computed(() => relPanes.value.filter((p) => !p.when || p.when(props.holder)))
const active = computed(() => panes.value.find((p) => p.id === relTab[props.holder.kind]) ?? panes.value[0] ?? null)
</script>

<template>
  <div class="map-rel" data-testid="rel-tab">
    <div class="map-rel__tabs" role="tablist" aria-label="关联的类别">
      <button
        v-for="p in panes" :key="p.id" class="map-chip" type="button" role="tab" :aria-selected="p.id === active?.id" :data-testid="`rel-tab-${p.id}`"
        @click="relTab[holder.kind] = p.id">
{{ p.label }}<small v-if="p.count && p.count(holder)">{{ p.count(holder) }}</small>
</button>
    </div>
    <component :is="active.component" v-if="active" :key="`${active.id}:${holder.kind === 'scene' ? holder.id : holder.key}`" :holder="holder" />
  </div>
</template>
