<script setup lang="ts">
// 顶左锚定、可水平展开 / 收起的工具集药丸（设计 §3.3、D02-C 方案 T-L）。1A 只做外观与展开收起本身；
// 里面的预设和三个工具是 1B 才接通的，渲染真实尺寸的禁用件（点击无任何副作用）。
import Icon from '../kit/Icon.vue'
import { PHASE_1B } from './texts'

defineProps<{ collapsed: boolean; narrow: boolean }>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <div class="mn-pill" :class="{ 'is-collapsed': collapsed }" data-testid="map-toolpill" :data-collapsed="collapsed ? 'true' : 'false'">
    <button v-if="collapsed" class="mn-pill__open" type="button" aria-label="展开工具栏" title="展开工具栏" data-testid="map-toolpill-open" @click="$emit('toggle')">
      <Icon name="wrench" :size="16" /><span v-if="!narrow">工具</span><Icon name="caret-right" :size="12" />
    </button>
    <div v-else class="mn-pill__body" :data-narrow="narrow ? 'true' : undefined">
      <button class="mn-pill__close" type="button" aria-label="收起工具栏" title="收起工具栏" data-testid="map-toolpill-close" @click="$emit('toggle')"><Icon name="caret-left" :size="14" /></button>
      <div class="mn-pill__tools">
        <button class="mn-pill__btn" type="button" disabled :title="PHASE_1B" aria-label="工具集：通用（下一阶段开放）">通用<Icon name="caret-down" :size="12" /></button>
        <i class="mn-pill__sep" />
        <button class="mn-pill__btn" type="button" disabled :title="PHASE_1B" aria-label="画图（下一阶段开放）"><Icon class="mn-pill__ico" name="pencil-simple" :size="16" /><span v-if="!narrow">画图</span></button>
        <button class="mn-pill__btn" type="button" disabled :title="PHASE_1B" aria-label="网格（下一阶段开放）"><Icon class="mn-pill__ico" name="grid-four" :size="16" /><span v-if="!narrow">网格</span></button>
        <button class="mn-pill__btn" type="button" disabled :title="PHASE_1B" aria-label="测距（下一阶段开放）"><Icon class="mn-pill__ico" name="ruler" :size="16" /><span v-if="!narrow">测距</span></button>
        <i class="mn-pill__sep" />
        <button class="mn-pill__btn" type="button" disabled :title="PHASE_1B" aria-label="工具总设置（下一阶段开放）"><Icon name="gear" :size="16" /></button>
      </div>
    </div>
  </div>
</template>
