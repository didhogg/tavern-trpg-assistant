<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAiStore } from '../../stores/ai'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'
import { modeLabel, shortNum } from './labels'
import { AI_CENTER_PANELS } from './panels'

/**
 * AI 中心（执行文档 §6.5，第 3 层）：页头一行总开关 + 模式 + 预计注入；左栏 = 登记表（panels.ts），右边是选中的面板。
 * 窄（弹窗内宽 ≤600）左栏变顶部横向可滑胶囊（同一份按钮，只换排法，见 ai.css 的容器查询）。
 */
const props = defineProps<{ initial: string }>()
const ai = useAiStore()
const current = ref(AI_CENTER_PANELS.some((p) => p.id === props.initial) ? props.initial : AI_CENTER_PANELS[0].id)
const panel = computed(() => AI_CENTER_PANELS.find((p) => p.id === current.value) ?? AI_CENTER_PANELS[0])
const view = computed(() => ai.view)
const enabled = computed({ get: () => view.value.enabled, set: (v: boolean) => ai.toggle(v) })
const presetLabel = computed(() => (view.value.mode === 'auto' ? view.value.presets.find((p) => p.id === view.value.preset)?.label ?? null : null))
const badge = (kind: 'sent' | undefined): string | null => (kind === 'sent' && view.value.enabled && view.value.totals.sent > 0 ? shortNum(view.value.totals.sent) : null)
</script>

<template>
  <div class="ai-center" data-testid="ai-center">
    <div class="ai-center__bar">
      <Switch v-model="enabled" label="AI 注入总开关" data-testid="ai-center-master" />
      <span class="ai-center__state">{{ enabled ? '已启用' : '已关闭' }}</span>
      <span class="ai-center__mode">模式：{{ modeLabel(view.mode) }}<template v-if="presetLabel"> · {{ presetLabel }}</template></span>
      <span v-if="enabled" class="ai-center__sum">本插件预计注入 ≈ {{ view.at === null ? '…' : view.totals.sent.toLocaleString() }} tok</span>
    </div>
    <div class="ai-center__body">
      <nav class="ai-center__nav" aria-label="AI 中心">
        <button
          v-for="p in AI_CENTER_PANELS"
          :key="p.id"
          class="ai-center__tab"
          type="button"
          :aria-current="p.id === current ? 'page' : undefined"
          :data-testid="`ai-tab-${p.id}`"
          @click="current = p.id"
        >
          <Icon :name="p.icon" :size="16" />
          <span class="ai-center__tab-long">{{ p.label }}</span><span class="ai-center__tab-short">{{ p.short }}</span>
          <span v-if="badge(p.badge)" class="ai-center__badge">{{ badge(p.badge) }}</span>
        </button>
      </nav>
      <section class="ai-center__work" :aria-label="panel.label">
        <component :is="panel.component" @go="current = $event" />
      </section>
    </div>
  </div>
</template>
