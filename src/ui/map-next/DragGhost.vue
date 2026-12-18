<script setup lang="ts">
// 拖动时跟着鼠标的幽灵胶囊 + 提示（左栏树和地图管理树共用）；放不了的原因红字，soft（按名称 / 搜索 / 原地）用普通深色提示。
import { inject } from 'vue'
import Icon from '../kit/Icon.vue'
import type { DragState } from './tree-drag'

defineProps<{ drag: DragState | null; hint: string }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
</script>

<template>
  <Teleport :to="portalTarget" :disabled="!portalTarget">
    <div v-if="drag?.live" class="mn-dragghost" :style="{ left: `${drag.x - drag.dx}px`, top: `${drag.y + 8}px`, width: `${drag.gw}px`, height: `${drag.gh}px` }" data-testid="map-ghost">
      <span class="mn-dragghost__rect"><Icon :name="drag.icon" :size="16" /><span class="mn-dragghost__name">{{ drag.src.name }}</span><em v-if="drag.src.kind === 'scene' && drag.src.kids > 0">(+{{ drag.src.kids }} 子图)</em></span>
      <span v-if="hint" class="mn-dragghost__hint" :data-bad="drag.plan && !drag.plan.ok && !drag.plan.soft ? 'true' : undefined" data-testid="map-ghost-hint">{{ hint }}</span>
    </div>
  </Teleport>
</template>
