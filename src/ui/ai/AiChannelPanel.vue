<script setup lang="ts">
import { computed, ref } from 'vue'
import type { AiTableShow } from '../../ai/roll-marks'
import type { AiChannel, AiRecursion, AiVisibleMode } from '../../ai/settings'
import { useAiStore } from '../../stores/ai'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'
import Stepper from '../kit/Stepper.vue'
import Switch from '../kit/Switch.vue'
import { CHANNEL_POSITIONS, CHANNEL_ROLES, SEND_MODE, TABLE_SHOW_OPTIONS } from './labels'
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
// 连锁 / 去累赘写法：不单独设 = 跟模式默认（自动、半自动省 token；手动原样，P11-2）
const RECURSION_LABEL: Record<AiRecursion, string> = { off: '不连锁', one: '只一层', all: '不限' }
const eff = computed(() => ai.view.effective)
const recursionOptions = computed(() => [
  { value: 'follow', label: `跟模式（现在：${RECURSION_LABEL[eff.value.recursion]}）` },
  { value: 'off', label: '不连锁：只认聊天里提到的' },
  { value: 'one', label: '只一层：人物能带出身上的东西，资料不再往下带' },
  { value: 'all', label: '不限：一路连锁下去' },
])
const recursion = computed({ get: () => ch.value.recursion ?? 'follow', set: (v: string) => set({ recursion: v === 'follow' ? null : v as AiRecursion }) })
const compactOptions = computed(() => [
  { value: 'follow', label: `跟模式（现在：${eff.value.compact ? '去掉' : '原样'}）` },
  { value: 'on', label: '去掉' },
  { value: 'off', label: '原样' },
])
const compact = computed({ get: () => (ch.value.compact === null ? 'follow' : ch.value.compact ? 'on' : 'off'), set: (v: string) => set({ compact: v === 'follow' ? null : v === 'on' }) })
// 骰式后跟本次骰出的结果、骰表怎么给 AI（P7-12，驾驶员 12-12：默认跟结果、骰表只给结果；每次发送前重掷）
const diceResults = computed({ get: () => ch.value.diceResults ?? true, set: (v: boolean) => set({ diceResults: v ? null : false }) })
const tableShowOptions = TABLE_SHOW_OPTIONS
const tableShow = computed({ get: () => ch.value.tableShow ?? 'result', set: (v: string) => set({ tableShow: v === 'result' ? null : v as AiTableShow }) })
const banned = computed(() => ai.view.bannedKeys)
const newBan = ref('')
const banInput = ref<HTMLInputElement | null>(null)
/** 拿掉一个词：按钮跟着消失，焦点回到输入框（不然焦点掉到页面外，Esc 关不了 AI 中心）。 */
function unban(w: string): void {
  ai.unbanKey(w)
  banInput.value?.focus()
}
function addBan(): void {
  for (const w of newBan.value.split(/[，,、\s]+/)) ai.banKey(w)
  newBan.value = ''
}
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
      <div class="ai-form">
        <span class="ai-form__label">提到才送的连锁</span>
        <div class="ai-form__ctrl"><SelectField v-model="recursion" :options="recursionOptions" label="提到才送的连锁" data-testid="ai-ch-recursion" /></div>
        <span class="ai-form__label">表格空格、星号、井号</span>
        <div class="ai-form__ctrl"><SelectField v-model="compact" :options="compactOptions" label="送出前去掉表格对齐空格、星号、井号等排版符号" data-testid="ai-ch-compact" /></div>
      </div>
      <div class="ai-form">
        <span class="ai-form__label">骰式后跟本次骰出</span>
        <div class="ai-form__ctrl"><Switch v-model="diceResults" label="资料里的骰式后面跟本次骰出的结果" data-testid="ai-ch-dice" /></div>
        <span class="ai-form__label">骰表怎么给 AI</span>
        <div class="ai-form__ctrl"><SelectField v-model="tableShow" :options="tableShowOptions" label="能掷的骰表默认怎么给 AI" data-testid="ai-ch-table" /></div>
      </div>
      <p class="ai-note"><Icon name="info" :size="14" />每次发给 AI 前都重新掷：骰式后面写「（本次骰出 N）」，骰表按这里的方式给。单条资料可以在它的眼睛详细设置里另选骰表怎么给。</p>
      <p class="ai-note"><Icon name="info" :size="14" />连锁：被触发的条目里写着别的名字时，酒馆会接着把那些也送进去，一路下去 token 会很多。去掉排版符号只去符号和对齐空格，文字一个不少。本插件不设 token 上限、不截断。</p>
      <div class="ai-form">
        <span class="ai-form__label">不当触发词的词</span>
        <div class="ai-form__ctrl ai-bans" data-testid="ai-ch-banned">
          <span v-for="w in banned" :key="w" class="trpg-pill ai-key">{{ w }}<button class="ai-key__x" type="button" :aria-label="`从名单拿掉「${w}」`" @click="unban(w)"><Icon name="x" :size="12" /></button></span>
          <form class="ai-key__add" @submit.prevent="addBan">
            <input ref="banInput" v-model="newBan" class="trpg-input" maxlength="80" placeholder="+ 加词（贵族、人类…）" aria-label="加不当触发词的词" data-testid="ai-ch-ban-input" />
          </form>
        </div>
      </div>
      <p class="ai-note"><Icon name="info" :size="14" />名单里的词不会被自动拿来当触发词（比如「贵族」：聊天里随口一提就会把《贵族》背景整条送进去）。你手填的触发词照用。</p>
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
