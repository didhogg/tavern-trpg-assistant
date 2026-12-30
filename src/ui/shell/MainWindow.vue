<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useModalStore } from '../../stores/modal'
import { hasSystemModule } from '../../rules/system-modules'
import { PAGE_TITLES, useUiStore, type PageId } from '../../stores/ui'
import { useCheckTrayStore } from '../../stores/check-tray'
import Icon from '../kit/Icon.vue'
import ModalHost from '../kit/ModalHost.vue'
import MapPage from '../map-next/MapPage.vue'
import NotesPage from '../notes/NotesPage.vue'
import LibraryView from '../libview/LibraryView.vue'
import HomeView from '../views/HomeView.vue'
import SettingsView from '../views/SettingsView.vue'
import { saveNow } from '../saves/actions'
import HeaderChips from './HeaderChips.vue'
import LibraryNav from './LibraryNav.vue'
import { SYSTEM_PANELS } from './system-panels'
import { clampRect, loadRect, MIN_H, MIN_W, saveRect, type Rect } from './windowRect'
import { useDrag, type Point } from './useDrag'

const app = useAppStore()
const ui = useUiStore()
const modal = useModalStore()
const campaign = useCampaignStore()
const checkTray = useCheckTrayStore()
type NavItem = { id: PageId | 'dice'; label: string; icon: string; bottom?: boolean }
const hasCampaign = computed(() => !!campaign.workspace)
const activeFamily = computed(() => (campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null))
const hasKernel = computed(() => !!campaign.workspace?.data?.kernel)
const hasPeople = computed(() => hasSystemModule(activeFamily.value, hasKernel.value, 'people'))
const activePeopleView = computed(() => (activeFamily.value ? SYSTEM_PANELS[activeFamily.value]?.people : undefined) ?? null)
// 人物页按当前战役所属规则体系的模块开关成对挂载；笔记页有战役时显示；无战役隐藏
const NAV = computed<NavItem[]>(() => [
  { id: 'home', label: '首页', icon: 'house' },
  ...(hasPeople.value && activePeopleView.value ? [{ id: 'people' as const, label: '人物', icon: 'users-three' }] : []),
  // 地图常驻（P8-L1 L-A）：没开战役时进地图库
  { id: 'map', label: '地图', icon: 'map-trifold' },
  ...(hasCampaign.value ? [{ id: 'notes' as const, label: '笔记', icon: 'note' }] : []),
  { id: 'dice', label: '骰盘', icon: 'dice-five' },
  { id: 'library', label: '库', icon: 'books', bottom: true },
  { id: 'settings', label: '设置', icon: 'gear', bottom: true },
])
const viewOf = (p: PageId) => (p === 'people' ? activePeopleView.value : p === 'map' ? MapPage : p === 'notes' ? NotesPage : VIEWS[p as Exclude<PageId, 'people' | 'map' | 'notes'>])
/** 现在这一页，加上收在一边的那一页（去地图页上挑的时候）。 */
const pages = computed<PageId[]>(() => (modal.kept && modal.kept !== ui.page ? [modal.kept, ui.page] : [ui.page]))
const FLUSH: readonly PageId[] = ['settings', 'library', 'people', 'map', 'notes']
const VIEWS = { home: HomeView, settings: SettingsView, library: LibraryView }

const vw = ref(window.innerWidth)
const vh = ref(window.innerHeight)
const rect = ref<Rect>(loadRect(vw.value, vh.value))
const winEl = ref<HTMLElement | null>(null)
const innerW = ref(rect.value.w)

const fullscreen = computed(() => vw.value <= 480)
const layout = computed(() => (innerW.value >= 720 ? 'wide' : innerW.value > 480 ? 'mid' : 'narrow'))
const style = computed(() => (fullscreen.value ? {} : { left: `${rect.value.x}px`, top: `${rect.value.y}px`, width: `${rect.value.w}px`, height: `${rect.value.h}px` }))
const title = computed(() => PAGE_TITLES[ui.page])
// 弹窗只盖住当前页面的内容区（挂在 .trpg-body 里，驾驶员 11-25：侧栏 / 标题栏 / 底栏不遮、不禁用）；打开时只让页面内容不可操作
const modalShown = computed(() => modal.visible)
const topNav = computed(() => NAV.value.filter((n) => !n.bottom))
const bottomNav = computed(() => NAV.value.filter((n) => n.bottom))

let diceReturn: HTMLElement | null = null
function rememberDiceFocus(event: Event): void {
  if (ui.diceOpen) return
  const root = (event.currentTarget as HTMLElement).getRootNode() as ShadowRoot
  const active = root.activeElement
  diceReturn = active instanceof HTMLElement && active.closest('.trpg-modal') ? active : event.currentTarget as HTMLElement
}
function toggleDice(event: Event): void {
  if (!ui.diceOpen && !diceReturn) rememberDiceFocus(event)
  const opening = !ui.diceOpen
  ui.diceOpen = opening
  if (opening) checkTray.openFromNav()
}
watch(() => ui.diceOpen, async (open) => {
  const root = winEl.value?.getRootNode() as ShadowRoot | undefined
  const wasInTray = root?.activeElement?.closest('.trpg-dice')
  const previous = diceReturn
  if (!open) diceReturn = null
  await nextTick()
  if (open && diceReturn) root?.querySelector<HTMLElement>('.trpg-dice__formula')?.focus({ preventScroll: true })
  else if (!open && (wasInTray || previous?.closest('.trpg-modal'))) {
    const target = previous?.isConnected ? previous : root?.querySelector<HTMLElement>('[data-testid="nav-dice"]')
    target?.focus({ preventScroll: true })
  }
})

const pos = computed<Point>({
  get: () => ({ x: rect.value.x, y: rect.value.y }),
  set: (p) => {
    rect.value = { ...rect.value, x: p.x, y: p.y }
  },
})
const drag = useDrag({
  position: pos,
  size: () => ({ w: rect.value.w, h: rect.value.h }),
  onEnd: () => saveRect(rect.value),
})
function startDrag(event: PointerEvent): void {
  if (!fullscreen.value) drag.onPointerDown(event)
}

function startResize(event: PointerEvent): void {
  event.preventDefault() // 不然 WebKit（TauriTavern）拖右下角时会顺带选中页面文字
  const handle = event.currentTarget as HTMLElement
  handle.setPointerCapture(event.pointerId)
  const sx = event.clientX
  const sy = event.clientY
  const origin = { ...rect.value }
  const onMove = (e: PointerEvent) => {
    rect.value = {
      ...origin,
      w: Math.min(Math.max(origin.w + e.clientX - sx, MIN_W), Math.max(MIN_W, vw.value - origin.x)),
      h: Math.min(Math.max(origin.h + e.clientY - sy, MIN_H), Math.max(MIN_H, vh.value - origin.y)),
    }
  }
  const onUp = () => {
    handle.removeEventListener('pointermove', onMove)
    handle.removeEventListener('pointerup', onUp)
    handle.removeEventListener('pointercancel', onUp)
    saveRect(rect.value)
  }
  handle.addEventListener('pointermove', onMove)
  handle.addEventListener('pointerup', onUp)
  handle.addEventListener('pointercancel', onUp)
}

function onViewport(): void {
  vw.value = window.innerWidth
  vh.value = window.innerHeight
  rect.value = clampRect(rect.value, vw.value, vh.value)
}

/** ⌘/Ctrl+S：焦点在助手内时保存。 */
function onKey(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
    event.preventDefault()
    void saveNow()
  }
}

watch(layout, (v) => { ui.layout = v }, { immediate: true })
/** 收在一边时记住页面里光标在谁身上，回来还给它（窗口里的由窗口自己还）。 */
let held: HTMLElement | null = null
watch(() => modal.layers.length, async (n, was) => {
  if (n > was) { const el = (winEl.value?.getRootNode() as ShadowRoot | undefined)?.activeElement; held = el instanceof HTMLElement && el.closest('.trpg-content') ? el : null; return }
  await nextTick(); if (held?.isConnected) held.focus({ preventScroll: true }); held = null
}, { flush: 'sync' })
// 切到未启用人物模块的规则体系或没有战役时，人物页/笔记页同步关闭：回首页
watch(hasPeople, (enabled) => { if (!enabled && ui.page === 'people') ui.go('home') })
watch(hasCampaign, (enabled) => { if (!enabled && ui.page === 'notes') ui.go('home') })
const tabsEl = ref<HTMLElement | null>(null)
watch(() => ui.page, async () => { await nextTick(); tabsEl.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }) })
let observer: ResizeObserver | undefined
onMounted(() => {
  window.addEventListener('resize', onViewport)
  observer = new ResizeObserver((entries) => {
    const width = entries[0]?.contentRect.width
    if (width) innerW.value = width
  })
  if (winEl.value) observer.observe(winEl.value)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onViewport)
  observer?.disconnect()
})
</script>

<template>
  <section ref="winEl" class="trpg-window" :style="style" :data-layout="layout" :data-fullscreen="fullscreen" role="dialog" aria-label="TRPG 跑团助手" @keydown="onKey">
    <div class="trpg-shell">
      <nav v-if="layout !== 'narrow'" class="trpg-side" aria-label="主导航">
        <div class="trpg-side__brand" title="拖动窗口" @pointerdown="startDrag">
          <span class="trpg-brandmark"><Icon name="dice-five" :size="18" /></span>
          <span v-if="layout === 'wide'" class="trpg-side__name">TRPG 跑团助手</span>
        </div>
        <ul class="trpg-side__list">
          <li v-for="n in topNav" :key="n.id">
            <button v-if="n.id === 'dice'" class="trpg-nav trpg-nav-dice" type="button" :title="n.label" :aria-label="n.label" :aria-pressed="ui.diceOpen" data-testid="nav-dice" @pointerdown="rememberDiceFocus" @click="toggleDice">
              <Icon :name="n.icon" :size="20" /><span v-if="layout === 'wide'">{{ n.label }}</span><i v-if="ui.diceOpen" aria-hidden="true" />
            </button>
            <button v-else class="trpg-nav" type="button" :aria-current="ui.page === n.id ? 'page' : undefined" :title="n.label" :data-testid="`nav-${n.id}`" @click="ui.go(n.id as PageId)">
              <Icon :name="n.icon" :size="20" /><span v-if="layout === 'wide'">{{ n.label }}</span>
            </button>
          </li>
        </ul>
        <ul class="trpg-side__list trpg-side__bottom">
          <li v-for="n in bottomNav" :key="n.id">
            <LibraryNav v-if="n.id === 'library'" variant="side" :labeled="layout === 'wide'" />
            <button v-else class="trpg-nav" type="button" :aria-current="ui.page === n.id ? 'page' : undefined" :title="n.label" :data-testid="`nav-${n.id}`" @click="ui.go(n.id as PageId)">
              <Icon :name="n.icon" :size="20" /><span v-if="layout === 'wide'">{{ n.label }}</span>
            </button>
          </li>
        </ul>
      </nav>
      <div class="trpg-main">
        <header class="trpg-head" title="拖动窗口" @pointerdown="startDrag">
          <h1 class="trpg-head__title">{{ title }}</h1>
          <HeaderChips :layout="layout" />
          <button v-if="layout !== 'narrow'" class="trpg-icon-btn" type="button" aria-label="收起助手" @click="ui.windowOpen = false">
            <Icon name="x" :size="18" />
          </button>
        </header>
        <div class="trpg-body">
          <!-- 收着的那一页用 visibility 盖住，不用 display:none：滚动位置才留得住 -->
          <main v-for="p in pages" :key="p" class="trpg-content" :inert="p !== ui.page || modalShown" :style="p !== ui.page ? { visibility: 'hidden', position: 'absolute', inset: '0' } : undefined" :data-flush="FLUSH.includes(p) ? 'true' : undefined" tabindex="-1">
            <component :is="viewOf(p)" v-if="viewOf(p)" />
          </main>
          <ModalHost v-for="l in modal.layers" :key="l.id" :layer="l" @drag="startDrag" />
        </div>
        <nav v-if="layout === 'narrow' && !ui.keyboardOpen" ref="tabsEl" class="trpg-tabs" aria-label="主导航">
          <template v-for="n in NAV" :key="n.id">
            <LibraryNav v-if="n.id === 'library'" variant="tab" :labeled="true" />
            <button v-else-if="n.id === 'dice'" class="trpg-tab trpg-nav-dice" type="button" :aria-pressed="ui.diceOpen" data-testid="nav-dice" @pointerdown="rememberDiceFocus" @click="toggleDice">
              <Icon :name="n.icon" :size="22" /><span>{{ n.label }}</span><i v-if="ui.diceOpen" aria-hidden="true" />
            </button>
            <button v-else class="trpg-tab" type="button" :aria-current="ui.page === n.id ? 'page' : undefined" :data-testid="`nav-${n.id}`" @click="ui.go(n.id as PageId)">
              <Icon :name="n.icon" :size="22" /><span>{{ n.label }}</span>
            </button>
          </template>
        </nav>
      </div>
    </div>
    <div v-if="!fullscreen" class="trpg-resize" aria-hidden="true" @pointerdown="startResize" />
  </section>
</template>
