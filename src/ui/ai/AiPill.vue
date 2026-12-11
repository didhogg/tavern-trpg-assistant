<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, inject, ref } from 'vue'
import { useAiStore } from '../../stores/ai'
import HoverTip from '../kit/HoverTip.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import Switch from '../kit/Switch.vue'
import { openAiCenter } from './center'
import { MODES, modeLabel, shortNum } from './labels'
import { useModeSwitch } from './mode-switch'

/**
 * 顶栏 AI 胶囊（执行文档 §6.1 第 1 层，所有页面常驻）：
 *   宽 / 中 [👁 [●━] 1.2k ⚙]，关着 [👁̸ [━○] ⚙]，有超预算 1.2k!；
 *   窄 [👁 1.2k] → 贴顶小浮卡（总开关 + 模式快切 + 查看上下文 + 进入 AI 中心）。
 * 数字 = 这一轮实际要送的 token（常驻 + 本轮触发），读 ai.view 的合计，界面不另算。
 */
const props = defineProps<{ layout: 'wide' | 'mid' | 'narrow' }>()
const ai = useAiStore()
const modeSwitch = useModeSwitch()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const cardOpen = ref(false)

const view = computed(() => ai.view)
const enabled = computed({ get: () => view.value.enabled, set: (v: boolean) => ai.toggle(v) })
const ready = computed(() => view.value.at !== null)
const sent = computed(() => (ready.value ? shortNum(view.value.totals.sent) : '…'))
const over = computed(() => view.value.totals.count.squeezed > 0)
const modeText = computed(() => `${modeLabel(view.value.mode)}${view.value.mode === 'auto' && view.value.preset ? ` · ${view.value.presets.find((p) => p.id === view.value.preset)?.label ?? ''}` : ''}`)
const tip = computed(() => {
  if (!view.value.enabled) return ['AI 注入已关闭', '点 ⚙ 打开 AI 中心']
  const t = view.value.totals
  return [`模式：${modeText.value}`, `常驻 ${t.count.constant} 块 · 本轮触发 ${t.count.triggered} 块`, `合计约 ${t.sent} tok`, ...(over.value ? [`⚠ 超预算未送 ${t.count.squeezed} 块`] : [])]
})
const modeOptions = MODES.map((m) => ({ value: m.id, label: m.label }))
const modeModel = computed({ get: () => view.value.mode, set: (v: string) => modeSwitch.choose(v as typeof view.value.mode) })

function go(panel: string): void {
  cardOpen.value = false
  openAiCenter(panel)
}
</script>

<template>
  <div v-if="props.layout !== 'narrow'" class="ai-pill" :data-on="enabled ? 'true' : undefined" data-testid="ai-pill" @pointerdown.stop>
    <HoverTip :lines="tip">
      <button class="ai-pill__eye" type="button" aria-label="AI 可见性" @click="go('visibility')">
        <Icon :name="enabled ? 'eye' : 'eye-slash'" :size="18" />
      </button>
    </HoverTip>
    <Switch v-model="enabled" label="AI 注入总开关" data-testid="ai-master" />
    <button v-if="enabled" class="ai-pill__num" type="button" :data-over="over ? 'true' : undefined" :aria-label="`本插件这一轮约送 ${view.totals.sent} tok，查看上下文内容`" data-testid="ai-pill-num" @click="go('context')">
      {{ sent }}<span v-if="over" class="ai-pill__over" aria-hidden="true">!</span>
    </button>
    <button class="ai-pill__gear" type="button" aria-label="打开 AI 中心" data-testid="ai-pill-gear" @click="go('visibility')">
      <Icon name="gear" :size="16" />
    </button>
  </div>
  <PopoverRoot v-else v-model:open="cardOpen">
    <PopoverTrigger class="ai-pill ai-pill--narrow" :data-on="enabled ? 'true' : undefined" aria-label="AI 可见性" data-testid="ai-pill" @pointerdown.stop>
      <Icon :name="enabled ? 'eye' : 'eye-slash'" :size="18" />
      <span v-if="enabled" class="ai-pill__num" :data-over="over ? 'true' : undefined">{{ sent }}<span v-if="over" class="ai-pill__over" aria-hidden="true">!</span></span>
    </PopoverTrigger>
    <PopoverPortal :to="portalTarget">
      <PopoverContent class="trpg-popover ai-card" side="bottom" align="end" :side-offset="6" :collision-padding="8" data-testid="ai-card">
        <div class="ai-card__row">
          <span class="ai-card__title">AI 注入</span>
          <Switch v-model="enabled" label="AI 注入总开关" data-testid="ai-card-master" />
        </div>
        <template v-if="enabled">
          <Segmented v-model="modeModel" :options="modeOptions" label="模式" />
          <div v-if="modeSwitch.asking.value" class="ai-keep" data-testid="ai-keep">
            <span>把当前生效的条目保留为手动白名单？</span>
            <div class="ai-keep__btns">
              <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" @click="modeSwitch.keep('current')">保留当前清单</button>
              <button v-if="modeSwitch.hasPrevious.value" class="trpg-btn trpg-btn--small" type="button" @click="modeSwitch.keep('previous')">恢复之前的手动清单</button>
              <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="modeSwitch.cancel()">取消</button>
            </div>
          </div>
          <p class="ai-card__sum">约 {{ view.totals.sent }} tok · 常驻 {{ view.totals.count.constant }} 块 · 本轮触发 {{ view.totals.count.triggered }} 块</p>
        </template>
        <div class="ai-card__go">
          <button v-if="enabled" class="trpg-btn" type="button" @click="go('context')">查看上下文</button>
          <button class="trpg-btn trpg-btn--primary" type="button" @click="go('visibility')">进入 AI 中心</button>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
