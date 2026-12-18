<script setup lang="ts">
// 画布顶部的引导条（设计 P8-4 B0 规则 10 / B2-1）：对点选点、预览对齐都用它（ToolActiveBar 同款一行）。
//   窗口先收起，这一条出现；做完或取消回到原窗口，已填内容都在。撤销 / 重做是插件统一图标（arrow-counter-clockwise / arrow-clockwise），
//   快捷键和画图、测距一样（Ctrl+Z / Backspace，Ctrl+Shift+Z / Ctrl+Y），不写文字按钮。Esc = 取消。
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useMapStore } from '../../stores/map'
import { useMapTools } from './tools'
import Icon from '../kit/Icon.vue'

const map = useMapStore()
const tools = useMapTools()
/** 画布窄（<460）：按钮放大到 ≥44px，引导条收到画布宽度里（触屏友好）。 */
const narrow = computed(() => tools.env.canvasW > 0 && tools.env.canvasW < 460)
function onKey(e: KeyboardEvent): void {
  const g = map.guide
  if (!g) return
  const t = e.target as HTMLElement | null
  if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
  const mod = e.ctrlKey || e.metaKey
  if (e.key === 'Escape') { e.preventDefault(); g.cancel?.run(); return }
  if (g.undo && ((mod && !e.shiftKey && e.key.toLowerCase() === 'z') || e.key === 'Backspace') && g.undo.can()) { e.preventDefault(); g.undo.run(); return }
  if (g.redo && ((mod && e.shiftKey && e.key.toLowerCase() === 'z') || (mod && e.key.toLowerCase() === 'y')) && g.redo.can()) { e.preventDefault(); g.redo.run() }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div v-if="map.guide" class="mn-guide" :class="{ 'is-narrow': narrow }" role="status" :data-kind="map.guide.kind" data-testid="map-guide">
    <span class="mn-guide__text" data-testid="map-guide-text">{{ map.guide.text }}</span>
    <template v-if="map.guide.undo || map.guide.redo">
      <button v-if="map.guide.undo" class="mn-pod mn-pod--icon" type="button" :disabled="!map.guide.undo.can()" title="撤销上一点 (Ctrl+Z / Backspace)" aria-label="撤销上一点" data-testid="map-guide-undo" @click="map.guide.undo.run()"><Icon name="arrow-counter-clockwise" :size="14" /></button>
      <button v-if="map.guide.redo" class="mn-pod mn-pod--icon" type="button" :disabled="!map.guide.redo.can()" title="重做这一点 (Ctrl+Shift+Z / Ctrl+Y)" aria-label="重做这一点" data-testid="map-guide-redo" @click="map.guide.redo.run()"><Icon name="arrow-clockwise" :size="14" /></button>
    </template>
    <button v-if="map.guide.cancel" class="mn-pod mn-pod--tool" type="button" data-testid="map-guide-cancel" @click="map.guide.cancel.run()">{{ map.guide.cancel.label }}</button>
    <button v-if="map.guide.done" class="mn-pod mn-pod--tool is-primary" type="button" :disabled="map.guide.done.disabled?.()" data-testid="map-guide-done" @click="map.guide.done.run()">{{ map.guide.done.label }}</button>
  </div>
</template>
