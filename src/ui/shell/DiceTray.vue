<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { hasSystemModule } from '../../rules/system-modules'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useCheckMultiStore } from '../../stores/check-multi'
import { useCheckTrayStore, type TrayTab } from '../../stores/check-tray'
import { useDiceStore } from '../../stores/dice'
import { useUiStore } from '../../stores/ui'
import FreeResult from '../dice/FreeResult.vue'
import FreeRoll from '../dice/FreeRoll.vue'
import RollHistory from '../dice/RollHistory.vue'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import { SYSTEM_PANELS } from './system-panels'
import { useTrayWindow } from './useTrayWindow'

const app = useAppStore()
const campaign = useCampaignStore()
const ui = useUiStore()
const dice = useDiceStore()
const multi = useCheckMultiStore()
const tray = useCheckTrayStore()
const el = ref<HTMLElement | null>(null)
const freeRef = ref<InstanceType<typeof FreeRoll> | null>(null)

const activeFamily = computed(() => (campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null))
const hasKernel = computed(() => !!campaign.workspace?.data?.kernel)
const hasDiceCheck = computed(() => hasSystemModule(activeFamily.value, hasKernel.value, 'diceCheck'))
const sysPanels = computed(() => (activeFamily.value ? SYSTEM_PANELS[activeFamily.value] : undefined))

const win = useTrayWindow({
  el,
  open: computed(() => ui.diceOpen),
  collapsed: computed({
    get: () => tray.collapsed,
    set: (v) => { tray.collapsed = v },
  }),
})

const collapsedSummary = computed(() => {
  if (tray.tab === 'check' && hasDiceCheck.value) {
    if (multi.scope === 'group' && multi.groupResult) return `群体${multi.groupResult.label} (${multi.groupResult.items.length}人)`
    if (multi.scope === 'contest' && multi.contestResult) return `${multi.contestResult.title} (${multi.contestResult.initiator.roll.total})`
    if (tray.result) return `${tray.result.title} ${tray.result.roll.total}`
  }
  if (dice.last) return `${dice.last.formula} = ${dice.last.total}`
  return '已收起'
})

const menuItems = computed<MenuItem[]>(() => [
  ...(!win.compact.value ? [
    { key: 'dock-left', label: '靠左停靠' },
    { key: 'dock-right', label: '靠右停靠' },
    { key: 'reset', label: '恢复默认尺寸' },
  ] : []),
  { key: 'toggle-anim', label: win.animate.value ? '关闭掷骰动画' : '开启掷骰动画' },
])

function onMenu(key: string): void {
  if (key === 'dock-left') win.dockLeft()
  else if (key === 'dock-right') win.dockRight()
  else if (key === 'reset') win.resetSize()
  else if (key === 'toggle-anim') win.toggleAnimate()
}

function selectTab(next: TrayTab): void {
  if (next === 'check' && !hasDiceCheck.value) return
  tray.tab = next
  if (next === 'free') dice.settingsOpen = false
  if (next === 'check') { dice.settingsOpen = false; void tray.ensureCheckTabReady() }
  if (next === 'recent') dice.settingsOpen = false
}

function toggleFreeSettings(): void {
  if (tray.tab !== 'free') {
    tray.tab = 'free'
    dice.settingsOpen = true
  } else {
    dice.settingsOpen = !dice.settingsOpen
  }
}

watch(hasDiceCheck, (enabled) => {
  if (!enabled && tray.tab === 'check') tray.tab = 'free'
}, { immediate: true })
watch(() => win.wide.value, (w) => {
  if (w && tray.tab === 'recent') tray.tab = 'free'
})
watch(() => tray.tab, (t) => {
  if (t !== 'free') dice.settingsOpen = false
  if (t === 'check' && hasDiceCheck.value) void tray.ensureCheckTabReady()
})

function onEsc(e: KeyboardEvent): void {
  const root = el.value?.getRootNode() as ShadowRoot | Document | undefined
  if (root?.querySelector('[role="listbox"], [role="menu"]')) return
  e.stopPropagation()
  e.preventDefault()
  ui.diceOpen = false
}
</script>

<template>
  <aside
    v-if="ui.diceOpen" ref="el" class="trpg-dice" :style="win.style.value"
    :data-narrow="win.compact.value" :data-wide="win.wide.value || undefined"
    :data-collapsed="(tray.collapsed && !win.compact.value) || undefined"
    :data-dock="win.dock.value" :data-drawer="win.compact.value ? win.drawer.value : undefined"
    role="dialog" aria-label="掷骰" aria-modal="false"
    @keydown.esc.capture="onEsc"
  >
    <header class="trpg-dice__head" @pointerdown="win.startDrag">
      <Icon name="dice-five" :size="20" />
      <template v-if="tray.collapsed && !win.compact.value">
        <span class="trpg-dice__title trpg-dice__summary">骰盘 · {{ collapsedSummary }}</span>
        <button class="trpg-btn trpg-btn--small trpg-dice__headbtn" type="button" data-testid="dice-expand" @click="win.toggleCollapse()">展开</button>
      </template>
      <template v-else>
        <span class="trpg-dice__title">骰盘</span>
        <button
          v-if="win.compact.value" class="trpg-btn trpg-btn--small trpg-dice__headbtn" type="button"
          data-testid="dice-drawer-toggle" @click="win.toggleDrawer()"
        >
{{ win.drawer.value === 'full' ? '半高' : '展开' }}
</button>
        <button
          v-else class="trpg-icon-btn" type="button" aria-label="收起骰盘" title="收起骰盘"
          data-testid="dice-collapse" @click="win.toggleCollapse()"
        >
<Icon name="minus" :size="16" />
</button>
        <MoreMenu label="骰盘窗口" :items="menuItems" testid="dice-more" @select="onMenu" />
      </template>
      <button class="trpg-icon-btn" type="button" aria-label="关闭掷骰" @click="ui.diceOpen = false"><Icon name="x" :size="18" /></button>
    </header>

    <template v-if="!tray.collapsed || win.compact.value">
      <div class="trpg-dice__tabs" role="tablist" aria-label="骰盘分页">
        <div class="trpg-dice__tabgroup" :data-active="tray.tab === 'free'">
          <button type="button" role="tab" :aria-selected="tray.tab === 'free'" data-testid="dice-tab-free" @click="selectTab('free')">自由骰</button>
          <button
            type="button" class="trpg-dice__tabgear" title="自由骰设置" aria-label="自由骰设置"
            :aria-pressed="tray.tab === 'free' && dice.settingsOpen"
            data-testid="dice-free-settings-btn" @click="toggleFreeSettings"
          >
<Icon name="gear" :size="13" />
</button>
        </div>
        <button
          v-if="hasDiceCheck && sysPanels?.diceCheck"
          type="button" role="tab" :aria-selected="tray.tab === 'check'" data-testid="dice-tab-check" @click="selectTab('check')"
        >
          人物掷骰<i v-if="tray.pending" class="trpg-dice__dot" aria-label="有待确认结果" />
        </button>
        <button v-if="!win.wide.value" type="button" role="tab" :aria-selected="tray.tab === 'recent'" data-testid="dice-tab-recent" @click="selectTab('recent')">
          最近 ({{ dice.history.length }})
        </button>
      </div>

      <div class="trpg-dice__shell">
        <div class="trpg-dice__main">
          <FreeRoll v-if="tray.tab === 'free'" ref="freeRef" :animate="win.animate.value" :wide="win.wide.value" @toggle-anim="win.toggleAnimate()" />
          <component :is="sysPanels.diceCheck" v-else-if="tray.tab === 'check' && hasDiceCheck && sysPanels?.diceCheck" :wide="win.wide.value" />
          <RollHistory v-else />
        </div>
        <aside v-if="win.wide.value" class="trpg-dice__side" aria-label="检定结果与最近记录">
          <FreeResult
            v-if="tray.tab === 'free'"
            :rolling="freeRef?.rolling ?? false" :tumble="freeRef?.tumble ?? 20"
            :anim-on="win.animate.value" :shown="freeRef?.shown ?? null"
            @toggle-anim="win.toggleAnimate()" @reroll="freeRef?.roll()"
          />
          <template v-else-if="tray.tab === 'check' && hasDiceCheck && sysPanels?.diceCheckResult">
            <component :is="sysPanels.diceCheckResult.single" v-if="multi.scope === 'single' && tray.result" />
            <component :is="sysPanels.diceCheckResult.group" v-else-if="multi.scope === 'group' && multi.groupResult" />
            <component :is="sysPanels.diceCheckResult.contest" v-else-if="multi.scope === 'contest' && multi.contestResult" />
          </template>
          <RollHistory />
        </aside>
      </div>

      <div v-if="!win.compact.value" class="trpg-dice__resize" data-testid="dice-resize" aria-hidden="true" @pointerdown="win.startResize" />
    </template>
  </aside>
</template>
