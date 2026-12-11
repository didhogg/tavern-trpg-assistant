<script setup lang="ts">
import { computed } from 'vue'
import { dominantMode, summarize } from '../../ai/view'
import { useAiStore } from '../../stores/ai'
import Icon from '../kit/Icon.vue'
import { SEND_MODE } from './labels'
import { useAiPrefs } from './prefs'

/**
 * 人物页分页标签上的只读小眼睛（执行文档 §6.4）：只在这一页的送法和整个人大多数块不一样时出现，不能点（可点的在当前分页右上角）。
 * zones = 这一页管的块；all = 这个人的全部块。
 */
const props = defineProps<{ zones: readonly string[]; all: readonly string[] }>()
const ai = useAiStore()
const prefs = useAiPrefs()
const mark = computed(() => {
  if (!ai.view.enabled && prefs.hideEyesWhenOff) return null
  const tab = summarize(ai.view, props.zones)
  const base = dominantMode(ai.view, props.all)
  if (!tab || !base) return null
  const mode = tab.mode === 'mixed' ? null : tab.mode
  if (mode === base) return null
  const look = mode ? SEND_MODE[mode] : null
  return { icon: mode === 'off' ? 'eye-slash' : 'eye', tone: look?.tone ?? 'muted', text: look ? look.label : '部分开启' }
})
</script>

<template>
  <span v-if="mark" class="ai-tabmark" :data-tone="mark.tone" :title="`AI：${mark.text}`" role="img" :aria-label="`AI：${mark.text}`" data-testid="ai-tabmark"><Icon :name="mark.icon" :size="12" /></span>
</template>
