<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { AiViewBlock, AiViewNode } from '../../ai/view'
import { isLightable, useAiStore } from '../../stores/ai'
import { isBookId } from '../../ai/books'
import { useToastStore } from '../../stores/toast'
import HoverTip from '../kit/HoverTip.vue'
import Icon from '../kit/Icon.vue'
import AiEyePanel from './AiEyePanel.vue'
import { setGuarded } from './book-confirm'
import { eyePanel, modKey, nextEyeId, touchFirst } from './eye-panel'
import { eyeLook, eyeTip } from './labels'
import { useAiPrefs } from './prefs'

/**
 * 眼睛（执行文档 §6.2 / §6.3，全插件同一个组件）：
 *   单击 = 可见 ↔ 不送（恢复上次送法）；⌘ / Ctrl + 点击、右键 = 详细设置浮窗；触屏长按约 400ms = 底部滑出同样的设置；
 *   悬停 = 送法 · token · 触发词，底行写怎么调详细设置。本机偏好可把单击改成直接弹详细设置。
 * target = 一个节点 / 一块的编号，或几块的编号（人物页一个分页管好几个分区）。
 * always = 总开关关着也显示（AI 中心里用）；其余地方按本机偏好「关总开关时隐藏眼睛」。
 */
const props = defineProps<{ target: string | readonly string[]; name: string; always?: boolean }>()
const ai = useAiStore()
const toast = useToastStore()
const prefs = useAiPrefs()
const me = nextEyeId()
const btn = ref<HTMLButtonElement | null>(null)

/** 列表里只有一块 = 就是这一块（页头的眼睛按登记给的是列表）。 */
const tgt = computed<string | readonly string[]>(() => (typeof props.target !== 'string' && props.target.length === 1 ? props.target[0] : props.target))
const node = computed<AiViewNode | AiViewBlock | null>(() => ai.look(tgt.value))
const isNode = (t: AiViewNode | AiViewBlock): t is AiViewNode => 'check' in t
/** 库条目（ref:…）、书（book/…）不在树上也能点亮；别的节点还没算到 / 体系不支持 = 不显示（点了也改不了）。 */
const lightable = computed(() => (typeof tgt.value === 'string' ? [tgt.value] : tgt.value).every(isLightable))
const hidden = computed(() => ai.view.at === null || (!props.always && !ai.view.enabled && prefs.hideEyesWhenOff) || (!node.value && !lightable.value))
const look = computed(() => {
  const t = node.value
  if (!t) return eyeLook({ mode: 'off' })
  return isNode(t)
    ? eyeLook({ mode: t.mode, check: t.check, triggered: t.triggered > 0, squeezed: t.squeezed > 0, overridden: t.overridden > 0 })
    : eyeLook({ mode: t.mode, triggered: t.status === 'triggered', squeezed: t.status === 'squeezed', overridden: t.overridden })
})
const shown = computed(() => {
  const t = node.value
  if (!t) return false
  return isNode(t) ? t.check === 'on' || t.check === 'mixed' : t.mode !== 'off'
})
const how = computed(() => (touchFirst() ? '长按详细设置' : `点击开关 · ${modKey()}+点击 / 右键详细设置`))
const tip = computed(() => {
  const t = node.value
  const lines = !t ? ['不送 · 0 tok']
    : isNode(t) ? eyeTip({ mode: t.mode, check: t.check, tokens: t.tokens, triggered: t.triggered, squeezed: t.squeezed, overridden: t.overridden })
      : eyeTip({ mode: t.mode, status: t.status, tokens: t.tokens, overridden: t.overridden ? 1 : 0 })
  if (t && !isNode(t) && t.keys?.length) lines.splice(1, 0, `触发词：${t.keys.slice(0, 6).join('、')}`)
  return [...lines, how.value]
})
const open = computed(() => eyePanel.value?.owner === me)
const openPanel = (sheet: boolean): void => { eyePanel.value = { owner: me, sheet } }
function closePanel(): void {
  if (eyePanel.value?.owner === me) eyePanel.value = null
  btn.value?.focus({ preventScroll: true })
}

const fail = (error: unknown): void => {
  console.warn('[trpg-assistant] 眼睛开关没改成', error)
  toast.error(`没改成：${error instanceof Error ? error.message : String(error)}`)
}
async function flip(): Promise<void> {
  const t = tgt.value
  try {
    // 书的整章 / 整本点亮成常驻：超阈值先问一句（book-confirm.ts）
    if (typeof t === 'string' && isBookId(t) && !ai.shownOf(t)) await setGuarded(t, ai.lightMode(t, prefs.defaultLit), props.name, btn.value)
    else ai.flip(t, prefs.defaultLit)
  } catch (error) { fail(error); return }
  if (!prefs.eyeHintSeen) {
    prefs.eyeHintSeen = true
    toast.info(touchFirst() ? '长按眼睛可调详细送法与触发词' : `${modKey()}+点击（或右键）眼睛可调详细送法`)
  }
}

// 触屏长按：按住 400ms 打开底部设置；中途移动 / 松手就算普通点按。长按后紧跟的那次 click 不再开关。
let pressTimer: ReturnType<typeof setTimeout> | undefined
let swallowClick = false
const pressing = ref(false)
function onDown(e: PointerEvent): void {
  if (e.pointerType === 'mouse') return
  pressing.value = true
  pressTimer = setTimeout(() => { pressing.value = false; swallowClick = true; openPanel(true) }, 400)
}
function cancelPress(): void { clearTimeout(pressTimer); pressing.value = false }
onBeforeUnmount(() => { clearTimeout(pressTimer); if (eyePanel.value?.owner === me) eyePanel.value = null })

function onClick(e: MouseEvent): void {
  if (swallowClick) { swallowClick = false; return }
  if (e.metaKey || e.ctrlKey || prefs.click === 'detail') openPanel(false)
  else void flip()
}
function onMenu(): void {
  if (swallowClick) return
  openPanel(false)
}
</script>

<template>
  <template v-if="!hidden">
    <HoverTip :lines="tip" :disabled="open || pressing">
      <button
        ref="btn"
        class="ai-eye"
        type="button"
        :data-shape="look.shape"
        :data-tone="look.tone"
        :data-lit="look.lit ? 'true' : undefined"
        :data-pressing="pressing ? 'true' : undefined"
        :aria-pressed="shown"
        aria-haspopup="dialog"
        :aria-expanded="open"
        :aria-label="`${name}：${tip[0]}；点一下${shown ? '改成不送' : '开启'}，${touchFirst() ? '长按' : `${modKey()}+点击`}详细设置`"
        data-testid="ai-eye"
        @click.stop="onClick"
        @contextmenu.prevent.stop="onMenu"
        @pointerdown.stop="onDown"
        @pointerup="cancelPress"
        @pointerleave="cancelPress"
        @pointercancel="cancelPress"
        @pointermove="(e) => (e.pointerType !== 'mouse' && (Math.abs(e.movementX) + Math.abs(e.movementY) > 6) ? cancelPress() : undefined)"
      >
        <Icon :name="look.shape === 'slash' ? 'eye-slash' : 'eye'" :size="18" />
        <span v-if="look.shape === 'spark'" class="ai-eye__spark" aria-hidden="true"><Icon name="sparkle" :size="10" /></span>
        <span v-if="look.dot" class="ai-eye__dot" aria-hidden="true" />
        <span v-if="look.alert" class="ai-eye__alert" aria-hidden="true">!</span>
      </button>
    </HoverTip>
    <AiEyePanel v-if="open" :target="tgt" :name="name" :anchor="btn" :sheet="!!eyePanel?.sheet" @close="closePanel" />
  </template>
</template>
