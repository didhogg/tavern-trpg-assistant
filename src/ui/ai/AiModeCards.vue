<script setup lang="ts">
import { computed } from 'vue'
import { useAiStore } from '../../stores/ai'
import Icon from '../kit/Icon.vue'
import { MODES } from './labels'
import { useModeSwitch } from './mode-switch'

/**
 * 面板 1 · 第 1 段：模式卡（手动 / 半自动 / 自动）+ 按模式显示的 1–2 行控件（执行文档 §6.5）。
 * 只看手改 = 通知明细段切到「手改」筛选。
 */
const emit = defineEmits<{ onlyOverridden: [] }>()
const ai = useAiStore()
const sw = useModeSwitch()
const view = computed(() => ai.view)
const overridden = computed(() => view.value.blocks.filter((b) => b.overridden).length)
const note = computed(() => MODES.find((m) => m.id === view.value.mode)?.note ?? '')
const tweaked = computed(() => !!view.value.preset && !!ai.settings.presetTweaks[view.value.preset])
const presetHint = computed(() => view.value.presets.find((p) => p.id === view.value.preset)?.hint ?? '')
</script>

<template>
  <section class="ai-sec" aria-labelledby="ai-sec-mode">
    <h3 id="ai-sec-mode" class="ai-sec__title">模式</h3>
    <div class="ai-modes" role="radiogroup" aria-label="模式">
      <button
        v-for="m in MODES"
        :key="m.id"
        class="ai-mode"
        type="button"
        role="radio"
        :aria-checked="view.mode === m.id"
        :data-testid="`ai-mode-${m.id}`"
        @click="sw.choose(m.id)"
      >
        <Icon :name="m.icon" :size="20" />
        <span class="ai-mode__label">{{ m.label }}</span>
        <span class="ai-mode__sub">{{ m.sub }}</span>
      </button>
    </div>
    <div v-if="sw.asking.value" class="ai-keep" data-testid="ai-keep">
      <span>把当前生效的条目保留为你的手动白名单？</span>
      <div class="ai-keep__btns">
        <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" @click="sw.keep('current')">保留当前清单</button>
        <button v-if="sw.hasPrevious.value" class="trpg-btn trpg-btn--small" type="button" @click="sw.keep('previous')">恢复之前的手动清单</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="sw.cancel()">取消</button>
      </div>
    </div>
    <p class="ai-note"><Icon name="info" :size="14" />{{ note }}</p>
    <div v-if="view.mode === 'auto'" class="ai-presets" role="radiogroup" aria-label="预设">
      <button
        v-for="p in view.presets"
        :key="p.id"
        class="trpg-pill ai-preset"
        type="button"
        role="radio"
        :aria-checked="view.preset === p.id"
        :data-testid="`ai-preset-${p.id}`"
        @click="ai.setPreset(p.id)"
      >
{{ p.label }}
</button>
    </div>
    <p v-if="view.mode === 'auto' && presetHint" class="ai-sub">{{ presetHint }}</p>
    <div v-if="view.mode !== 'manual' && (overridden || tweaked)" class="ai-row-actions">
      <span v-if="overridden" class="ai-sub">已手改 {{ overridden }} 块</span>
      <button v-if="overridden" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="emit('onlyOverridden')">只看手改</button>
      <button v-if="overridden" class="trpg-btn trpg-btn--small" type="button" data-testid="ai-reset-all" @click="ai.resetAll()">
        <Icon name="arrow-counter-clockwise" :size="14" />{{ view.mode === 'auto' ? '重置为自动' : '清除手改' }}
      </button>
      <button v-if="view.mode === 'auto' && tweaked" class="trpg-btn trpg-btn--small" type="button" data-testid="ai-reset-preset" @click="ai.resetPreset()">恢复此预设默认</button>
    </div>
  </section>
</template>
