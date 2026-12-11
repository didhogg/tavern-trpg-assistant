<script setup lang="ts">
import { ref } from 'vue'
import AiDetailList from './AiDetailList.vue'
import AiModeCards from './AiModeCards.vue'
import AiRuleTree from './AiRuleTree.vue'

/** AI 中心 · 面板 1「模式与可见性」：模式 → 通用区块与数据池 → 具体条目明细（三种模式共用同一棵树，执行文档 §6.5）。 */
const filter = ref('all')
</script>

<template>
  <div class="ai-panel" data-testid="ai-panel-visibility">
    <AiModeCards @only-overridden="filter = 'overridden'" />
    <AiRuleTree />
    <AiDetailList v-model:filter="filter" />
  </div>
</template>
