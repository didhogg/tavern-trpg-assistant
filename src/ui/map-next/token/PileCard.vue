<script setup lang="ts">
// 叠着的棋子名单（P8-6B §12.3）：点名字选中提到最上面，按住往外拖直接拖走那一枚，[散开]。只发事件，动作在画布层。
import TokenFace from './TokenFace.vue'
import type { TokenLook } from '../../../core/map/token-look'

defineProps<{ rows: Array<{ key: string; name: string; look: TokenLook; height: string; selected: boolean }>; readOnly: boolean }>()
const emit = defineEmits<{ pick: [key: string]; press: [key: string, event: PointerEvent]; spread: []; close: [] }>()
</script>

<template>
  <div class="mn-pile" data-testid="map-token-pile" role="dialog" :aria-label="`这里有 ${rows.length} 枚`" @pointerdown.stop>
    <div class="mn-pile__head">
      <b>这里有 {{ rows.length }} 枚</b>
      <button type="button" class="trpg-icon-btn" aria-label="关闭" @click="emit('close')">×</button>
    </div>
    <button v-for="r in rows" :key="r.key" type="button" class="mn-pile__row" :class="{ 'is-on': r.selected }" :aria-pressed="r.selected" data-testid="map-token-pile-row" @pointerdown.prevent="emit('press', r.key, $event)" @keydown.enter.prevent="emit('pick', r.key)">
      <TokenFace :look="r.look" />
      <span class="mn-pile__name">{{ r.name }}</span>
      <span v-if="r.height" class="mn-pile__up">{{ r.height }}</span>
      <span v-if="r.selected" aria-hidden="true">✓</span>
    </button>
    <button v-if="!readOnly" type="button" class="trpg-btn trpg-btn--small" data-testid="map-token-pile-spread" @click="emit('spread')">散开</button>
  </div>
</template>
