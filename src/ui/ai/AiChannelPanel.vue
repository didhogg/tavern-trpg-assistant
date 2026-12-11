<script setup lang="ts">
import { computed } from 'vue'
import type { AiChannel, AiVisibleMode } from '../../ai/settings'
import { useAiStore } from '../../stores/ai'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'
import Stepper from '../kit/Stepper.vue'
import Switch from '../kit/Switch.vue'
import { CHANNEL_POSITIONS, CHANNEL_ROLES, SEND_MODE } from './labels'
import { useAiPrefs } from './prefs'
import { modKey, touchFirst } from './eye-panel'

/**
 * AI 中心 · 面板 3「通道与偏好」（执行文档 §6.5）：
 *   上半 = 注入通道（跟存档走，ai.setChannel）；下半 = 眼睛按钮偏好（只存本机，prefs.ts）。
 */
const ai = useAiStore()
const prefs = useAiPrefs()
const ch = computed(() => ai.view.channel)
const set = (patch: Partial<AiChannel>): void => ai.setChannel(patch)

const position = computed({ get: () => String(ch.value.position), set: (v: string) => set({ position: Number(v) as AiChannel['position'] }) })
const role = computed({ get: () => String(ch.value.role), set: (v: string) => set({ role: Number(v) as AiChannel['role'] }) })
const scanFollow = computed({ get: () => (ch.value.scanDepth === null ? 'follow' : 'custom'), set: (v: string) => set({ scanDepth: v === 'follow' ? null : 2 }) })
const stickyOn = computed({ get: () => ch.value.sticky !== null, set: (v: boolean) => set({ sticky: v ? 2 : null }) })
const recursion = computed({ get: () => ch.value.recursion, set: (v: boolean) => set({ recursion: v }) })
const step = (field: 'depth' | 'scanDepth' | 'sticky' | 'chapterLimit', by: number, min: number): void => {
  const cur = ch.value[field] ?? min
  set({ [field]: Math.max(min, cur + by) })
}

const clickModel = computed({ get: () => prefs.click, set: (v: string) => { prefs.click = v === 'detail' ? 'detail' : 'toggle' } })
const litOptions = (['mention', 'constant', 'names'] as AiVisibleMode[]).map((m) => ({ value: m, label: SEND_MODE[m].label }))
const litModel = computed({ get: () => prefs.defaultLit, set: (v: string | undefined) => { if (v) prefs.defaultLit = v as AiVisibleMode } })
</script>

<template>
  <div class="ai-panel" data-testid="ai-panel-channel">
    <section class="ai-sec" aria-labelledby="ai-sec-channel">
      <h3 id="ai-sec-channel" class="ai-sec__title">注入通道</h3>
      <p class="ai-note"><Icon name="info" :size="14" />「提到才送」由酒馆的虚拟世界书判断，不会创建或修改你的任何世界书文件。</p>
      <div class="ai-form">
        <span class="ai-form__label">常驻块放在</span>
        <div class="ai-form__ctrl">
          <SelectField v-model="position" :options="CHANNEL_POSITIONS" label="常驻块注入位置" data-testid="ai-ch-position" />
          <Stepper v-if="ch.position === 1" :value="`深度 ${ch.depth}`" minus-label="深度减 1" plus-label="深度加 1" :minus-disabled="ch.depth <= 0" @minus="step('depth', -1, 0)" @plus="step('depth', 1, 0)" />
        </div>
        <span class="ai-form__label">以什么身份</span>
        <div class="ai-form__ctrl"><Segmented v-model="role" :options="CHANNEL_ROLES" label="常驻块角色" /></div>
        <span class="ai-form__label">提到才送扫描深度</span>
        <div class="ai-form__ctrl">
          <Segmented v-model="scanFollow" :options="[{ value: 'follow', label: '跟随酒馆' }, { value: 'custom', label: '自定义' }]" label="提到才送扫描深度" />
          <Stepper v-if="ch.scanDepth !== null" :value="`${ch.scanDepth} 层`" minus-label="扫描深度减 1" plus-label="扫描深度加 1" :minus-disabled="ch.scanDepth <= 1" @minus="step('scanDepth', -1, 1)" @plus="step('scanDepth', 1, 1)" />
        </div>
        <span class="ai-form__label">触发后粘滞</span>
        <div class="ai-form__ctrl">
          <Switch v-model="stickyOn" label="触发后粘滞" />
          <Stepper v-if="ch.sticky !== null" :value="`${ch.sticky} 轮`" minus-label="粘滞减 1" plus-label="粘滞加 1" :minus-disabled="ch.sticky <= 1" @minus="step('sticky', -1, 1)" @plus="step('sticky', 1, 1)" />
        </div>
      </div>
      <Checkbox v-model="recursion" label="允许和其他世界书互相连锁触发">允许和其他世界书互相连锁触发</Checkbox>
      <div class="ai-form">
        <span class="ai-form__label">书：整章常驻先确认</span>
        <div class="ai-form__ctrl">
          <Stepper :value="`超过 ${ch.chapterLimit.toLocaleString()} token`" minus-label="阈值减 500" plus-label="阈值加 500" :minus-disabled="ch.chapterLimit <= 500" data-testid="ai-ch-chapter-limit" @minus="step('chapterLimit', -500, 500)" @plus="step('chapterLimit', 500, 500)" />
        </div>
      </div>
    </section>
    <section class="ai-sec" aria-labelledby="ai-sec-eye">
      <h3 id="ai-sec-eye" class="ai-sec__title">眼睛按钮（只存在本机）</h3>
      <div class="ai-form">
        <span class="ai-form__label">单击眼睛</span>
        <div class="ai-form__ctrl"><Segmented v-model="clickModel" :options="[{ value: 'toggle', label: '快速开关（推荐）' }, { value: 'detail', label: '直接弹详细设置' }]" label="单击眼睛的行为" data-testid="ai-click-pref" /></div>
        <span class="ai-form__label">点亮从没设过的块</span>
        <div class="ai-form__ctrl"><SelectField v-model="litModel" :options="litOptions" label="点亮从没设过的块时的默认送法" /></div>
      </div>
      <Checkbox v-model="prefs.hideEyesWhenOff" label="AI 总开关关闭时，隐藏各页面上的眼睛">AI 总开关关闭时，隐藏各页面上的眼睛</Checkbox>
      <p class="ai-note"><Icon name="info" :size="14" />点击眼睛：开 / 不送，再点回来恢复原送法；{{ touchFirst() ? '长按' : `${modKey()}+点击或右键` }}：打开详细设置（送法、触发词、纯文字）。</p>
      <p class="ai-note"><Icon name="info" :size="14" />各人物与资料给不给 AI 随当前存档保存，读档自动切换；这一栏的眼睛设置只存在这台机器上。</p>
    </section>
  </div>
</template>
