<script setup lang="ts">
// 顶左锚定、可水平展开 / 收起的工具集药丸（设计 §3.3、D02-C 方案 T-L，baa5acbd）。1A 只做外观与展开收起本身；
// 里面的预设和三个工具是 1B 才接通的，渲染真实尺寸的禁用件（点击无任何副作用）。
// 宽 / 中窄（页宽 ≥440）始终「图标 + 文字」；仅极窄（<440）切紧凑纯图标。工具项各有微深底托，相邻工具之间一根不触顶底的短竖线。
import Icon from '../kit/Icon.vue'
import { PHASE_1B } from './texts'

defineProps<{ collapsed: boolean; narrow: boolean }>()
defineEmits<{ toggle: [] }>()
const TOOLS = [['pencil-simple', '画图'], ['grid-four', '网格'], ['ruler', '测距']] as const
</script>

<template>
  <div class="mn-pill" :class="{ 'is-collapsed': collapsed }" data-testid="map-toolpill" :data-collapsed="collapsed ? 'true' : 'false'">
    <button v-if="collapsed" class="mn-pill__open" type="button" aria-label="展开工具栏" title="展开工具栏" data-testid="map-toolpill-open" @click="$emit('toggle')">
      <Icon name="wrench" :size="16" /><span v-if="!narrow">工具</span><Icon name="caret-right" :size="12" />
    </button>
    <div v-else class="mn-pill__body" :data-narrow="narrow ? 'true' : undefined">
      <button class="mn-pod mn-pod--close" type="button" aria-label="收起工具栏" title="收起工具栏" data-testid="map-toolpill-close" @click="$emit('toggle')"><Icon name="caret-left" :size="12" /></button>
      <i class="mn-pill__gsep" />
      <button class="mn-pod mn-pod--set" type="button" disabled :title="PHASE_1B" aria-label="工具集：通用（下一阶段开放）">{{ narrow ? '通' : '通用' }}<Icon name="caret-down" :size="10" /></button>
      <i class="mn-pill__gsep" />
      <div class="mn-pill__tools" data-testid="map-toolpill-tools">
        <template v-for="(t, i) in TOOLS" :key="t[1]">
          <i v-if="i" class="mn-pill__tsep" />
          <button class="mn-pod mn-pod--tool" type="button" disabled :title="PHASE_1B" :aria-label="`${t[1]}（下一阶段开放）`"><Icon :name="t[0]" :size="13" /><span v-if="!narrow">{{ t[1] }}</span></button>
        </template>
      </div>
      <i class="mn-pill__gsep" />
      <button class="mn-pod mn-pod--icon" type="button" disabled :title="PHASE_1B" aria-label="工具总设置（下一阶段开放）"><Icon name="gear" :size="14" /></button>
    </div>
  </div>
</template>
