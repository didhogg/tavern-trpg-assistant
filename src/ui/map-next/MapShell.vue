<script setup lang="ts">
// D01 地图主壳（P8-3 1A）：顶栏 + 左栏 + 画布 + 右栏 / 极窄下栏。宽度量地图页自己（不是整个窗口），三档按设计 §4.2 切。
// 左右栏开合与宽度、工具丸开合、下栏三态都只记本机（trpg-assistant:map-view-v1），用户收起的栏程序不擅自弹出。
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import MapBottomSheet from './MapBottomSheet.vue'
import MapLeftList from './MapLeftList.vue'
import MapRightPanel from './MapRightPanel.vue'
import MapSash from './MapSash.vue'
import MapStage from './MapStage.vue'
import MapTopBar from './MapTopBar.vue'
import { useMapNav } from './nav'
import { useModalStore } from '../../stores/modal'
import { dragRange, drawerWidth, sheetHeight, sideLayout, toolCollapsed, type SheetState } from './layout'

const map = useMapStore()
const nav = useMapNav()
const modal = useModalStore()
const root = ref<HTMLElement | null>(null)
const top = ref<InstanceType<typeof MapTopBar> | null>(null)
const size = reactive({ w: 0, h: 0 })
let ro: ResizeObserver | undefined
onMounted(() => {
  const read = (): void => { size.w = Math.round(root.value?.clientWidth ?? 0); size.h = Math.round(root.value?.clientHeight ?? 0) }
  read()
  ro = new ResizeObserver(read)
  if (root.value) ro.observe(root.value)
})
// 导航历史快捷键：Alt+← / Alt+→；焦点在输入框里一律让位给输入编辑；弹窗开着不响应
function onHistoryKey(e: KeyboardEvent): void {
  if (!e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
  const t = (e.composedPath()[0] ?? e.target) as HTMLElement | null // 插件在 Shadow DOM 里，e.target 会被改成宿主元素
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
  if (modal.isOpen || !root.value?.isConnected) return
  e.preventDefault()
  if (e.key === 'ArrowLeft') nav.back(); else nav.forward()
}
onMounted(() => window.addEventListener('keydown', onHistoryKey))
onBeforeUnmount(() => { ro?.disconnect(); window.removeEventListener('keydown', onHistoryKey) })

const local = computed(() => map.local)
const ready = computed(() => size.w > 0 && !!local.value) // 窗口宽为 0 时延后排版，不把坏镜头 / 坏宽度存下来
const sides = computed(() => sideLayout({ w: size.w, left: local.value?.left ?? null, right: local.value?.right ?? null, leftWidth: local.value?.leftWidth ?? null, rightWidth: local.value?.rightWidth ?? null }))
const tier = computed(() => sides.value.tier)
/** none = 一张图都没有；blank = 空白图（无底图也无数据）；base = 有底图或仅数据（按 rowFacts 的三种形态，画布都要画）。 */
const mode = computed<'none' | 'blank' | 'base'>(() => (!map.current ? 'none' : map.rowFacts(map.current._id)?.state === 'blank' ? 'blank' : 'base'))

function setLeftWidth(px: number): void { if (local.value) local.value.leftWidth = px }
function setRightWidth(px: number): void { if (local.value) local.value.rightWidth = px }
function resetLeft(): void { if (local.value) local.value.leftWidth = null }
function resetRight(): void { if (local.value) local.value.rightWidth = null }
const leftRange = computed(() => dragRange('left', size.w, sides.value.rightW))
const rightRange = computed(() => dragRange('right', size.w, sides.value.leftW))
function toggleLeft(): void { if (local.value) local.value.left = !sides.value.leftOpen }
function toggleRight(): void { if (local.value) local.value.right = !sides.value.rightOpen }

// 中窄 / 极窄左栏覆盖抽屉（临时，不进记忆）
const drawer = ref(false)
watch(tier, (t) => { if (t === 'wide') drawer.value = false })
function onKey(e: KeyboardEvent): void {
  if (e.key !== 'Escape') return
  if (top.value?.isSearching()) { top.value.closeSearch(); return }
  if (drawer.value) drawer.value = false
}

// 工具丸（宽 / 中窄、极窄分档记）
const pillCollapsed = computed(() => toolCollapsed(tier.value, local.value?.toolCollapsedWide ?? null, local.value?.toolCollapsedNarrow ?? null))
function togglePill(): void {
  const l = local.value
  if (!l) return
  if (tier.value === 'narrow') l.toolCollapsedNarrow = !pillCollapsed.value
  else l.toolCollapsedWide = !pillCollapsed.value
}

// 极窄下栏三态
const sheetState = computed<SheetState>(() => local.value?.sheetState ?? 'half')
const sheetH = computed(() => sheetHeight(sheetState.value, size.h, local.value?.sheetRatio ?? null))
function setSheet(s: SheetState): void { if (local.value) local.value.sheetState = s }
function setRatio(r: number): void { if (local.value) { local.value.sheetRatio = Math.round(r * 1000) / 1000; local.value.sheetState = r >= 0.64 ? 'expanded' : 'half' } }

const rightStyle = computed(() => ({ width: sides.value.rightW + 'px' }))
</script>

<template>
  <div ref="root" class="mn-shell" :data-tier="ready ? tier : undefined" data-testid="map-shell" @keydown="onKey">
    <template v-if="ready">
      <MapTopBar ref="top" :tier="tier" />
      <div class="mn-body" :data-tier="tier">
        <aside v-if="tier === 'wide' && sides.leftOpen" class="mn-col mn-col--left" :style="{ width: sides.leftW + 'px' }"><MapLeftList /></aside>
        <MapSash v-if="tier === 'wide' && sides.leftOpen" side="left" :width="sides.leftW" :min="leftRange.min" :max="leftRange.max" label="拖动调整左栏宽度" @resize="setLeftWidth" @reset="resetLeft" />
        <div class="mn-main">
          <MapStage :tier="tier" :width="sides.canvasW" :mode="mode" :tool-collapsed="pillCollapsed" @toggle-tools="togglePill" />
          <button v-if="tier === 'wide'" class="mn-ear mn-ear--left" :class="sides.leftOpen ? 'is-open' : 'is-closed'" type="button" :aria-label="sides.leftOpen ? '收起左栏' : '展开左栏'" data-testid="map-ear-left" @click="toggleLeft"><Icon :name="sides.leftOpen ? 'caret-left' : 'caret-right'" :size="10" /></button>
          <button v-else class="mn-ear mn-ear--left is-closed" type="button" aria-label="展开地图清单" data-testid="map-ear-left" @click="drawer = true"><Icon name="caret-right" :size="10" /></button>
          <button v-if="tier !== 'narrow'" class="mn-ear mn-ear--right" :class="sides.rightOpen ? 'is-open' : 'is-closed'" type="button" :aria-label="sides.rightOpen ? '收起右栏' : '展开右栏'" data-testid="map-ear-right" @click="toggleRight"><Icon :name="sides.rightOpen ? 'caret-right' : 'caret-left'" :size="10" /></button>
        </div>
        <MapSash v-if="tier !== 'narrow' && sides.rightOpen" side="right" :width="sides.rightW" :min="rightRange.min" :max="rightRange.max" label="拖动调整右栏宽度" @resize="setRightWidth" @reset="resetRight" />
        <aside v-if="tier !== 'narrow' && sides.rightOpen" class="mn-col mn-col--right" :style="rightStyle"><MapRightPanel :mode="mode" /></aside>
      </div>
      <MapBottomSheet v-if="tier === 'narrow'" :state="sheetState" :height="sheetH" :total="size.h" :mode="mode" @state="setSheet" @ratio="setRatio" />
      <Transition name="mn-drawer">
        <div v-if="drawer && tier !== 'wide'" class="mn-drawer-wrap" data-testid="map-drawer">
          <div class="mn-scrim" data-testid="map-scrim" @click="drawer = false" />
          <aside class="mn-drawer" :style="{ width: drawerWidth(size.w) + 'px' }"><MapLeftList @picked="drawer = false" /><button class="mn-ear mn-ear--drawer is-open" type="button" aria-label="收起地图清单" data-testid="map-drawer-close" @click="drawer = false"><Icon name="caret-left" :size="10" /></button></aside>
        </div>
      </Transition>
    </template>
  </div>
</template>
