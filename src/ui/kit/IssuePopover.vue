<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { inject, onBeforeUnmount, ref } from 'vue'
import Icon from './Icon.vue'

/**
 * 弹窗外的 `[!]` 问题小窗（P8-F3 设计 M10，全插件统一）：点 [!] 打开；鼠标移进小窗不消失、可点里面的按钮；
 * 鼠标离开 [!] 和小窗两处才收起；Esc 立刻收起并把焦点还给 [!]；触屏点 [!] 开 / 关，点小窗外或右上 × 关（设计 v6 §5.3 C1）。每条问题可带直达修复的按钮。
 */
export interface IssueAction { label: string; run: () => void; testid?: string }
export interface Issue { text: string; actions?: IssueAction[] }
/** side：小窗从图标哪一边弹出（默认下方）。 */
const props = defineProps<{ title: string; issues: Issue[]; label?: string; testId?: string; size?: number; side?: 'top' | 'bottom' }>()

const open = ref(false)
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
let timer: ReturnType<typeof setTimeout> | null = null
const stay = () => { if (timer) { clearTimeout(timer); timer = null } }
/** 鼠标离开（触屏没有悬停，不走这条）。 */
const leave = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; stay(); timer = setTimeout(() => { open.value = false }, 260) }
onBeforeUnmount(stay)
function act(a: IssueAction): void { open.value = false; a.run() }
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child>
      <button
        type="button" class="trpg-issue-btn" :aria-label="props.label || `${title}：点开看原因`" :aria-expanded="open" :data-testid="testId"
        @click.stop @pointerdown.stop @pointerenter="stay" @pointerleave="leave">
        <Icon name="warning" :size="size ?? 14" />
      </button>
    </PopoverTrigger>
    <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
      <PopoverContent class="trpg-help-card trpg-issue-card" :side="side ?? 'bottom'" align="start" :side-offset="6" :collision-padding="10" data-testid="issue-popover" @pointerenter="stay" @pointerleave="leave">
        <div class="trpg-help-card__title trpg-issue-card__head"><Icon name="warning" :size="14" /> <span>{{ title }}</span>
          <button class="trpg-icon-btn trpg-issue-card__x" type="button" aria-label="关闭" data-testid="issue-popover-close" @click="open = false"><Icon name="x" :size="14" /></button>
        </div>
        <div class="trpg-help-card__body">
          <div v-for="(x, i) in issues" :key="i" class="trpg-issue">
            <p>{{ x.text }}</p>
            <div v-if="x.actions?.length" class="trpg-issue__acts">
              <button v-for="a in x.actions" :key="a.label" class="trpg-btn trpg-btn--small" type="button" :data-testid="a.testid" @click="act(a)">{{ a.label }}</button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
