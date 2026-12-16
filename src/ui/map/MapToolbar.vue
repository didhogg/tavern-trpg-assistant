<script setup lang="ts">
// 画布顶部悬浮工具药丸（P8-3 A1 / A2，设计 v5 D01 / D03）：
//   平时 = 登记的工具按钮（常驻带字）；进了工具 = 药丸变成该工具的控制条：[‹ 退出] + 工具登记的 pill 组件（没登记 = 工具名）。
//   药丸下面一行浅色提示（工具的 liveHint / hint）。退出交给外面（MapView → tool-exit.ts，有半成品先问）。
import { computed, nextTick, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { useMapShell } from './shell'

/** locked：正在只读查看一张缺地图原始版本的图（设计稿 §8.4.3 B）：工具整条禁用。room：药丸最多能占多宽（画布顶宽减边距）。 */
const props = defineProps<{ locked?: boolean; room: number }>()
const emit = defineEmits<{ exit: [] }>()
const map = useMapStore()
const shell = useMapShell()
const readOnlyBlocked = (t: { readOnlyOk?: boolean }): boolean => map.readOnly && !t.readOnlyOk
const active = computed(() => shell.tool.value)
const hint = computed(() => { const t = active.value; return t ? (t.liveHint ? t.liveHint() : t.hint ?? null) : null })
/**
 * 控制条放不下时把次要按钮收进 [⋯]（compact）：先按完整样子画、量它要多宽；放不下才收。
 * 收起后记住完整样子要的宽度，画布变宽到够了再展开；工具或它的状态（例：落笔）一变就重新量。
 */
const bar = ref<HTMLElement | null>(null)
const compact = ref(false)
let fullNeed = 0
const stateKey = computed(() => (active.value ? `${active.value.id}:${active.value.pillKey?.() ?? ''}` : ''))
function fit(): void {
  const el = bar.value
  if (!el || !active.value) return
  const need = el.scrollWidth + 2
  if (!compact.value && need > props.room) { fullNeed = need; compact.value = true }
}
watch(stateKey, () => { compact.value = false; void nextTick(fit) }, { flush: 'post' })
watch(() => props.room, (room) => { if (compact.value && room >= fullNeed) compact.value = false; void nextTick(fit) }, { flush: 'post' })
</script>

<template>
  <div class="map-toolbar-wrap">
    <div ref="bar" class="map-toolbar" role="toolbar" :aria-label="active ? `${active.label}工具` : '地图工具'" data-testid="map-toolbar" :data-active="active?.id">
      <template v-if="active">
        <button class="map-tool map-toolbar__exit" type="button" aria-label="退出工具" title="退出工具（Esc）" data-testid="map-tool-exit" @click="emit('exit')"><Icon name="caret-left" :size="14" /><span>退出</span></button>
        <span class="map-pill__sep" aria-hidden="true" />
        <component :is="active.pill" v-if="active.pill" :compact="compact" />
        <span v-else class="map-pill__label" data-testid="map-pill-label"><Icon :name="active.icon" :size="15" /> {{ active.label }}</span>
      </template>
      <template v-else>
        <button
          v-for="t in shell.tools.value" :key="t.id" class="map-tool" type="button" aria-pressed="false"
          :disabled="props.locked || !!shell.toolBlocker(t) || readOnlyBlocked(t)"
          :title="props.locked ? '缺少地图原始版本，找回后可编辑' : readOnlyBlocked(t) ? `${t.label}：只读，另一个窗口在改` : shell.toolBlocker(t) ?? t.label" :aria-label="t.label" :data-testid="`map-tool-${t.id}`"
          @click="shell.startTool(t.id)">
          <Icon :name="t.icon" :size="16" /><span>{{ t.label }}</span>
        </button>
      </template>
    </div>
    <div v-if="hint" class="map-pill-hint" role="status" data-testid="map-pill-hint">{{ hint }}</div>
  </div>
</template>
