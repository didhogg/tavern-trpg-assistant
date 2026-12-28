<script setup lang="ts">
// 收拢的一队画成一枚队伍棋子（P8-6A §8.5）：最多三个头像叠着，右下角写人数，下面写队名；只有一人就是他自己。
import type { TokenLook } from '../../../core/map/token-look'
import TokenFace from './TokenFace.vue'

defineProps<{ name: string; looks: TokenLook[]; count: number }>()
</script>

<template>
  <div class="mn-teamtok__ring" :data-many="looks.length > 1 || undefined">
    <span v-for="(look, i) in looks" :key="i" class="mn-teamtok__face"><TokenFace :look="look" /></span>
  </div>
  <span v-if="count > 1" class="mn-teamtok__count">{{ count }}</span>
  <span class="mn-teamtok__name">{{ name }}</span>
</template>
