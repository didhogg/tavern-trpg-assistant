<script setup lang="ts">
import { computed, ref } from 'vue'
import { AI_PART_MODES, type AiPartMode } from '../../ai/settings'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import { PART_MODE } from './labels'

/**
 * 资料条目里的各块（P11-2 ④，按作者自己的分块：职业的各级特性、种族 / 背景的各段、描述……）：每块单独设送法、看 token。
 * 数据全从 ai.view 的块读（后端给的 parts），写走 ai.setPart。本插件不设上限、不截断：送不送哪块由你定，没送的块列名字。
 */
const props = defineProps<{ id: string }>()
const ai = useAiStore()
const toast = useToastStore()
const parts = computed(() => ai.view.blocks.find((b) => b.id === props.id)?.parts ?? [])
const open = ref(false)
const options = AI_PART_MODES.map((m) => ({ value: m, label: PART_MODE[m] }))
const summary = computed(() => {
  const n = new Map<AiPartMode, number>()
  for (const p of parts.value) n.set(p.mode, (n.get(p.mode) ?? 0) + 1)
  return AI_PART_MODES.filter((m) => n.get(m)).map((m) => `${PART_MODE[m]} ${n.get(m)}`).join(' · ')
})
const label = (p: { name: string; level: number | null }): string => (p.level !== null ? `${p.level} 级 ${p.name}` : p.name)

function setPart(key: string, v: string | undefined): void {
  if (!v) return
  try { ai.setPart(props.id, key, v as AiPartMode) } catch (error) {
    console.warn('[trpg-assistant] 分块送法没改成', error)
    toast.error(`没改成：${error instanceof Error ? error.message : String(error)}`)
  }
}
const reset = (key: string): void => { try { ai.setPart(props.id, key, null) } catch (error) { console.warn('[trpg-assistant] 分块送法没恢复', error); toast.error('没恢复成') } }
</script>

<template>
  <div v-if="parts.length" class="ai-parts" data-testid="ai-parts">
    <button class="ai-parts__toggle" type="button" :aria-expanded="open" data-testid="ai-parts-toggle" @click="open = !open">
      <Icon :name="open ? 'caret-down' : 'caret-right'" :size="14" />
      <span>条目里的 {{ parts.length }} 块</span><span class="ai-sub">{{ summary }}</span>
    </button>
    <ul v-if="open" class="ai-parts__list">
      <li v-for="p in parts" :key="p.key" class="ai-parts__row" :data-key="p.key">
        <span class="ai-parts__name" :title="label(p)">{{ label(p) }}<template v-if="p.overridden"> •</template></span>
        <span v-if="p.tokens !== undefined" class="ai-detail__tok">~{{ p.tokens.toLocaleString() }}</span>
        <SelectField :model-value="p.mode" :options="options" :label="`${label(p)} 的送法`" @update:model-value="(v: string | undefined) => setPart(p.key, v)" />
        <button v-if="p.overridden" class="ai-key__x" type="button" :aria-label="`${label(p)} 恢复默认送法`" :title="'恢复默认送法'" @click="reset(p.key)"><Icon name="arrow-counter-clockwise" :size="12" /></button>
      </li>
    </ul>
  </div>
</template>
