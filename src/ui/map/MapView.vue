<script setup lang="ts">
// 地图页外壳（P8-1；骨架 UNIT 0 + UNIT 2 的地图树 / 楼层 / 双底图，执行文档 §3；12-12 修订 §8）。
// 顶栏（P8-3 A1 起只有一行）：面包屑（▾ 只列当前图下面的子图）· [搜]（有可搜的才出现，点开浮层）· [全知 ▾] · 地图管理 · ＋导入。
// 原顶栏②工具条取消，工具搬到画布顶部悬浮药丸（设计 v5 D01）。左右栏边缘可拖宽，宽度记本机（side-widths.ts）。
// 只按地图页自己的宽度分三档（驾驶员 12-12 第二次修订）：
//   宽 ≥720：左栏 / 画布 / 右栏三栏；
//   中 440–719：左栏默认收成贴边耳标（点耳标盖在画布上打开），右栏照旧在右边；
//   窄 <440：左栏同上，右栏挪到画布下面（可压成一条）。
// 收放只用耳标。用户自己收起的栏，换宽度、放位置、切地图都不会自己弹出来；宽度一换档，中 / 窄档里临时盖出来的左栏收回。
// UNIT 0 外壳补完：顶栏②工具条、右栏默认 / 详情两态、底部工作台（窄档悬窗）、左下胶囊、顶中引导条、左栏标签统一搜索——全按登记表（shell.ts / panels.ts）画。
// 界面态全在本机 store（map.ui）：切页面、关插件窗口再回来都停在上次的样子（驾驶员 12-12）。
import { computed, markRaw, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { backgroundOf, isBlank, levelHasBase, playerImageOf } from '../../core/map/data'
import type { MapCamera } from '../../stores/map-view'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import SelectField from '../kit/SelectField.vue'
import MapSash from './MapSash.vue'
import { SIDE_LIMITS, dragRange, sideWidths, type MapLayout, type Side } from './side-widths'
import MapCanvas from './MapCanvas.vue'
import MapToolbar from './MapToolbar.vue'
import MapWorkbenchHost from './MapWorkbenchHost.vue'
import MapDetailPanel from './MapDetailPanel.vue'
import { MAP_LEFT_PANELS } from './panels'
import { MAP_VIEWS, useMapShell } from './shell'
import { useToolExit } from './tool-exit'
import MapShelfView from './library/MapShelfView.vue'
import MapStartCards from './library/MapStartCards.vue'
import { openManage, transferPage } from './library/actions'
import MapMissingBar from './library/MapMissingBar.vue'
import MapMissingCard from './library/MapMissingCard.vue'
import { missingView } from './library/missing'
import MapRemovedList from './library/MapRemovedList.vue'
import { useKeepScroll } from './keep-scroll'
import { openImport, openSettings, reportError } from './actions'
import MapSearch from './MapSearch.vue'
// UNIT 3 要素层：往外壳的登记表里登记（左栏「要素」、画布图层、详情、批量清单、搜索来源）
import './features/register'
import './position/register'
import './draw/register'
import './notes/register'
import './relations/register'
import './scene-edit/register'
import { useMapMembers } from './systems'

/** 地图页窄于这个宽度：左栏默认收起。 */
const LEFT_AUTO_WIDTH = 720
/** 地图页窄于这个宽度：右栏挪到画布下面。 */
const STACK_WIDTH = 440
/** 窄到顶栏放不下整条面包屑。 */
const NARROW_WIDTH = 640

const map = useMapStore()
useMapMembers()
const modal = useModalStore()
const shell = useMapShell()
// 视图登记表（P8-F）：现在只有「平面」；没登记时退回平面画布
if (!MAP_VIEWS.some((v) => v.id === 'plane')) MAP_VIEWS.unshift({ id: 'plane', label: '平面', component: markRaw(MapCanvas) })
const viewComponent = computed(() => MAP_VIEWS[0]?.component ?? MapCanvas)
const root = ref<HTMLElement | null>(null)
/** 地图页宽度；第一次量到之前 = null（不算「换档」，免得一打开就把上次盖出来的左栏收掉）。 */
const width = ref<number | null>(null)
let ro: ResizeObserver | null = null
// 没开战役时显示书架页（没有画布）；开了战役才有这个根节点：节点出现 / 换了就重新量宽度
watch(root, (el) => { ro?.disconnect(); ro = null; if (el) { ro = new ResizeObserver((e) => { const w = e[0]?.contentRect.width; if (w) width.value = w }); ro.observe(el) } })
/** 画布区实际宽度（工具药丸放不放得下、要不要让缩放列挪下去按它判断）。 */
const stage = ref<HTMLElement | null>(null)
const stageWidth = ref(0)
let stageRo: ResizeObserver | null = null
watch(stage, (el) => { stageRo?.disconnect(); stageRo = null; if (el) { stageRo = new ResizeObserver((e) => { stageWidth.value = e[0]?.contentRect.width ?? 0 }); stageRo.observe(el) } })
onMounted(() => { window.addEventListener('keydown', onKey, true); document.addEventListener('pointerdown', onOutside, true) })
onBeforeUnmount(() => { ro?.disconnect(); stageRo?.disconnect(); window.removeEventListener('keydown', onKey, true); document.removeEventListener('pointerdown', onOutside, true) })
const w = computed(() => width.value ?? 1000)
const layout = computed<MapLayout>(() => (w.value >= LEFT_AUTO_WIDTH ? 'wide' : w.value >= STACK_WIDTH ? 'mid' : 'stack'))
const narrow = computed(() => w.value < NARROW_WIDTH)

// 栏目：map.local.left / right / bottom 记本机，false = 用户自己收起的（谁都不会再自己打开）。
// 左栏：宽档默认开；中 / 窄档默认收，用户点耳标临时盖出来（peek），宽度一换档就收回。
const peek = computed(() => !!map.ui?.peek)
const leftOverlay = computed(() => layout.value !== 'wide')
const leftOpen = computed(() => map.local?.left !== false && (!leftOverlay.value || peek.value))
const rightOpen = computed(() => map.local?.right ?? true)
const bottomOpen = computed(() => map.local?.bottom ?? true)
// 左右栏宽度（A1）：记住的是用户亲手拖出的宽度；窗口变窄只临时压窄显示（不写回）。
const sideInput = computed(() => ({
  page: w.value, layout: layout.value,
  saved: { left: map.local?.leftWidth ?? null, right: map.local?.rightWidth ?? null },
  docked: { left: leftOpen.value && !leftOverlay.value, right: layout.value !== 'stack' && rightOpen.value },
}))
const widths = computed(() => sideWidths(sideInput.value))
const range = (side: Side) => dragRange(side, sideInput.value, side === 'left' ? widths.value.right : widths.value.left)
/** 正在拖分隔线（两侧耳标暂时让位）。 */
const sashDrag = ref(false)
function resizeSide(side: Side, px: number): void {
  if (!map.local) return
  if (side === 'left') map.local.leftWidth = px; else map.local.rightWidth = px
}
function setSide(side: 'left' | 'right' | 'bottom', open: boolean): void {
  if (side === 'left') {
    if (map.ui) map.ui.peek = open && leftOverlay.value
    // 中 / 窄档收起盖层只是关掉临时的，不算「用户把左栏收起」
    if ((open || !leftOverlay.value) && map.local) map.local.left = open
    return
  }
  if (map.local) map.local[side] = open
}
const tier = computed(() => (width.value === null ? null : layout.value))
watch(tier, (_now, before) => { if (before !== null && map.ui) map.ui.peek = false })
/** 中 / 窄档盖出来的左栏现在开着（设计 v5 §4.1-2、D01③：选完图自动收回，点外面或 Esc 关掉）。 */
const peekOpen = computed(() => leftOverlay.value && leftOpen.value)
const leftAside = ref<HTMLElement | null>(null)
function closePeek(refocus: boolean): void {
  if (!peekOpen.value) return
  setSide('left', false)
  if (refocus) void nextTick(() => root.value?.querySelector<HTMLElement>('[data-testid="map-ear-left"]')?.focus())
}
// 在盖层里点了图或层 = 选完了，收回去（换图换层不管从哪儿触发，盖层都不该继续挡着新图）
watch(() => `${map.current?._id ?? ''}:${map.level?._id ?? ''}`, () => closePeek(false))
const leftPanel = computed(() => MAP_LEFT_PANELS.find((p) => p.id === map.ui?.leftTab) ?? MAP_LEFT_PANELS[0])
function pickTab(id: string): void { if (map.ui) map.ui.leftTab = id }
/** 当前左栏标签的搜索字（每个标签各记各的）。 */
const leftQuery = computed({ get: () => map.ui?.queries[leftPanel.value.id] ?? '', set: (v: string) => { if (map.ui) map.ui.queries[leftPanel.value.id] = v } })
const leftBody = ref<HTMLElement | null>(null)
const rightBody = ref<HTMLElement | null>(null)
const bottomBody = ref<HTMLElement | null>(null)
useKeepScroll(leftBody, () => `left:${leftPanel.value.id}`)
useKeepScroll(rightBody, () => (shell.detail.value ? 'right:detail' : 'right:home'))
useKeepScroll(bottomBody, () => (shell.detail.value ? 'bottom:detail' : 'bottom:home'))

// 顶栏：面包屑每级可点；窄屏只留当前这张 + 「‹」回上一级。▾ 只列当前图下面的全部子图（缩进 = 层级）。
const crumbs = computed(() => (narrow.value ? map.breadcrumb.slice(-1) : map.breadcrumb))
const upTo = computed(() => map.breadcrumb[map.breadcrumb.length - 2] ?? null)
const subItems = computed(() => map.subtree.map((n) => ({ key: n.scene._id, label: `${'　'.repeat(n.depth - 1)}${n.scene.name}` })))
// 顶栏搜索（P8-F3 前端②，设计 P07）：MapSearch 按名字搜要素（含隐藏、还没读出的层）+ 登记表里的其他来源；这张图上还没有可搜的东西就不显示。
const searchable = computed(() => map.sceneLayers.length > 0 || map.searchItems.length > 0)
const SIGHT = [{ value: 'full', label: '全知' }, { value: 'limited', label: '限知' }]
// 顶栏搜索（A1，驾驶员 12-16）：宽屏搜索框常驻顶栏 [放大镜 ▾ 搜…]；窄屏（<640）只留 [放大镜]，点了在顶栏下面浮出同一个搜索框。
const searchOpen = ref(false)
const searchBtn = ref<HTMLElement | null>(null)
const searchPop = ref<HTMLElement | null>(null)
function toggleSearch(): void {
  searchOpen.value = !searchOpen.value
  if (searchOpen.value) void nextTick(() => searchPop.value?.querySelector('input')?.focus())
}
function closeSearch(refocus = true): void {
  if (!searchOpen.value) return
  searchOpen.value = false
  if (refocus) void nextTick(() => searchBtn.value?.focus())
}
function onOutside(e: PointerEvent): void {
  const path = e.composedPath()
  if (peekOpen.value) outsidePeek(path)
  if (!searchOpen.value) return
  if (searchPop.value && path.includes(searchPop.value)) return
  // 范围 ▾ 的菜单挂在弹层根上，不在浮层里：点它不算点外面
  if (path.some((el) => el instanceof HTMLElement && el.classList.contains('trpg-dropdown'))) return
  if (searchBtn.value && path.includes(searchBtn.value)) return
  closeSearch(false)
}
/** 点盖层外面关左栏：只算地图页里面的点击；左栏自己、耳标、弹出的菜单 / 小窗都不算外面；有弹窗时不管（插件窗口本身就是 role=dialog，不能拿它判断）。 */
function outsidePeek(path: EventTarget[]): void {
  if (modal.visible || !root.value || !path.includes(root.value)) return
  if (leftAside.value && path.includes(leftAside.value)) return
  if (path.some((el) => el instanceof HTMLElement && (el.dataset.testid === 'map-ear-left' || el.matches('.trpg-dropdown, [role="menu"], [role="listbox"], [data-reka-popper-content-wrapper]')))) return
  closePeek(false)
}
watch([searchable, narrow], ([v, n]) => { if (!v || !n) searchOpen.value = false })
const sight = computed({ get: () => map.local?.sight ?? 'full', set: (v: string) => map.setSight(v === 'limited' ? 'limited' : 'full') })

// 画布用哪张图
const level = computed(() => map.level)
const player = computed(() => (level.value ? playerImageOf(level.value) : null))
const shownSrc = computed(() => {
  const l = level.value
  if (!l) return null
  return sight.value === 'limited' && player.value ? player.value : backgroundOf(l)
})
/** 瓦片底图（UNIT 3；全知 / 限知都看它，瓦片没有玩家版）。 */
const shownTiles = computed(() => (map.base.kind === 'tiles' ? (map.base.tiles as typeof map.base.tiles & { files?: Record<string, string> }) : null))
/** 没有底图、但这张图有数据层：照样开画布（按场景尺寸 / 数据范围配准画数据）。 */
const dataCanvas = computed(() => !!map.current && !!level.value && !levelHasBase(level.value) && map.sceneLayers.length > 0)
const canvasOn = computed(() => !!shownSrc.value || !!shownTiles.value || dataCanvas.value)
const noPlayerNote = computed(() => sight.value === 'limited' && canvasOn.value && !player.value)
const blank = computed(() => (map.current ? isBlank(map.current) && !dataCanvas.value : false))
/** 只有数据、没底图的画布（设计 P08：底角轻标「无底图画布 [添加底图…]」）。 */
const noBaseCanvas = computed(() => dataCanvas.value)
const levelBlank = computed(() => !!map.current && !blank.value && !canvasOn.value)
const camera = computed<MapCamera | null>(() => (map.current ? map.local?.cameras[map.current._id] ?? null : null))
function saveCamera(c: MapCamera): void { const s = map.current; if (s && map.local) map.local.cameras[s._id] = c }
/** 楼层条：高的在上；单层不显示。 */
const floors = computed(() => [...map.levels].reverse())

// 我的位置：放置模式（点画布放图钉，顶中引导条）；Esc / [取消] 退出；换图换层也退出（store）。不开关任何栏。
const picking = computed(() => !!map.ui?.picking)
function onPick(p: { x: number; y: number }, scale: number): void {
  try { map.acceptPick(p, scale) } catch (e) { reportError(e, '放位置没成功') }
}
/** ◎：有位置 = 跳过去居中；还没放 = 进入放位置（和右栏 [在地图上放置] 同一个动作）。 */
const locateBlocker = computed(() => (map.partyScene ? null : map.readOnly ? '只读' : map.placeBlocker))
function onLocate(): void { if (map.partyScene) map.locateParty(); else map.startPicking() }
// 顶中引导条：只给放位置用（工具的提示在药丸下面那一行，P8-3 A2）
const guide = computed(() => (picking.value ? { text: map.pickHint } : null))
/** 离开工具的统一判断（设计 v5 D03-0）：[‹ 退出]、Esc、窄屏 ×、切图切层、放位置、换页都走这里。 */
const toolExit = useToolExit()
/** 窄屏工作台 [×]：工具开的 = 退出工具（先查半成品）；单独开的 = 只关工作台。 */
function closeBench(): void { if (map.ui?.tool && shell.tool.value?.workbench === map.ui.workbench) toolExit.leaveTool(); else shell.closeWorkbench() }
// 工具：换图换层后当前层没底图了 = 要底图的工具退出
watch(() => map.placeBlocker, (b) => { if (b && shell.tool.value?.needsImage) shell.exitTool() })
/** Esc：放位置 → 工具 → 选中，一次退一样（有弹窗时交给弹窗）。 */
function onKey(e: KeyboardEvent): void {
  if (modal.visible) return
  const k = e.key.toLowerCase()
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && k === 'z') {
    const target = e.composedPath()[0]
    if (!(target instanceof HTMLElement) || !root.value?.contains(target) || target.closest('input,textarea,[contenteditable]')) return
    // 用工具时 Ctrl+Z 不碰队伍位置（P8-3 A2：画图的撤销只在药丸 [↶]）
    if (map.ui?.tool || !map.local?.posHistory.length || map.readOnly) return
    e.preventDefault()
    e.stopPropagation()
    try { map.undoPosition() } catch (error) { reportError(error, '撤销位置没成功') }
    return
  }
  if (e.key !== 'Escape') return
  // 有展开着的下拉 / 菜单：Esc 只交给它收起（7b：右栏「地图编辑」[设置] 里有下拉，收下拉不该把整个右栏关掉）
  const host = root.value?.getRootNode() as ParentNode | undefined
  if (host?.querySelector('[role="listbox"], [role="menu"]')) return
  if (searchOpen.value) closeSearch()
  else if (peekOpen.value) closePeek(true)
  else if (picking.value) map.stopPicking()
  else if (map.ui?.tool) toolExit.escape()
  else if (map.selected) map.clearSelection()
  else return
  e.stopPropagation()
}
/**
 * 这张图有没有问题（P8-3 A1，驾驶员 12-16）：警告不出现在画布上，原因和修复都在左栏这张图的 [!] 小窗里（MapTreePanel）；
 * 左栏收着时，左耳标上带一个警告小点提示「打开左栏看」。
 */
const issueHere = computed(() => !!map.current && (shell.canvasLayers.value.some((l) => (l.problems?.() ?? []).length > 0) || !!map.mismatchScenes.get(map.current._id)))
const hasTools = computed(() => shell.tools.value.length > 0 && !!map.current)
/**
 * 药丸常驻带字（驾驶员 12-16）。量药丸实际要多宽：画布左边到右上缩放列之间放得下就居中在那；
 * 放不下（窄画布）= 药丸用满画布顶宽，右上缩放列挪到药丸下面，两者不叠。
 */
const pillBar = ref<HTMLElement | null>(null)
const pillNeed = ref(0)
function measurePill(): void {
  const bar = pillBar.value?.querySelector('.map-toolbar')
  pillNeed.value = bar instanceof HTMLElement ? bar.scrollWidth + 2 : 0
}
// 量完再改布局放到下一帧（同一帧里改会让 ResizeObserver 报「循环没送完」）
const measureSoon = (): void => { requestAnimationFrame(measurePill) }
watch([stageWidth, () => shell.tools.value.map((t) => t.id).join(), () => shell.tool.value?.id ?? '', hasTools], () => void nextTick(measureSoon), { flush: 'post' })
// 药丸内容变了（进工具、落笔后多出 [取消本笔] 等）也重量：盯住药丸本身的大小
let pillRo: ResizeObserver | null = null
watch(pillBar, (el) => { pillRo?.disconnect(); pillRo = null; const bar = el?.querySelector('.map-toolbar'); if (bar) { pillRo = new ResizeObserver(measureSoon); pillRo.observe(bar) } })
onBeforeUnmount(() => pillRo?.disconnect())
const pillTight = computed(() => hasTools.value && pillNeed.value > stageWidth.value - 64)
const detailName = computed(() => shell.detail.value?.name ?? null)
</script>

<template>
  <MapShelfView v-if="!map.inCampaign" />
  <div v-else ref="root" class="map-page" :data-layout="layout" :data-narrow="narrow ? 'true' : undefined" :data-sash-drag="sashDrag ? 'true' : undefined" :data-search-open="searchOpen ? 'true' : undefined" data-testid="map-page">
    <!-- 顶栏① -->
    <div class="map-top">
      <nav class="map-crumbs" aria-label="地图层级">
        <!-- 第一级 = 当前地图集（点开地图管理，设计稿 §8.1.1）。窄屏：在顶层图上时「‹」= 打开地图管理 -->
        <button v-if="!narrow && map.hasAny" class="map-crumb map-crumb--atlas" type="button" aria-haspopup="dialog" title="打开地图管理" data-testid="map-crumb-atlas" @click="openManage({ view: 'campaign' })">{{ map.atlas?.name ?? '未归类' }}</button>
        <span v-if="!narrow && map.hasAny && crumbs.length" class="map-crumb-sep" aria-hidden="true">›</span>
        <button v-if="narrow && upTo" class="map-crumb map-crumb--up" type="button" :aria-label="`回到上一级：${upTo.name}`" data-testid="map-crumb-up" @click="map.open(upTo._id)"><Icon name="caret-left" :size="14" /></button>
        <button v-else-if="narrow && map.hasAny" class="map-crumb map-crumb--up" type="button" :aria-label="`地图集：${map.atlas?.name ?? '未归类'}（切换）`" data-testid="map-crumb-atlas" @click="openManage({ view: 'campaign' })"><Icon name="caret-left" :size="14" /></button>
        <template v-for="(s, i) in crumbs" :key="s._id">
          <span v-if="i" class="map-crumb-sep" aria-hidden="true">›</span>
          <button class="map-crumb" type="button" :aria-current="i === crumbs.length - 1 ? 'page' : undefined" @click="map.open(s._id)">{{ s.name }}</button>
        </template>
        <MoreMenu v-if="subItems.length" label="这张图下面的子地图" :items="subItems" icon="caret-down" testid="map-subtree" @select="map.open" />
      </nav>
      <div v-if="searchable && !narrow" class="map-top__search"><MapSearch /></div>
      <div class="map-top__tools">
        <button v-if="searchable && narrow" ref="searchBtn" class="trpg-btn trpg-btn--small map-top__search-btn" type="button" aria-label="搜这张图" title="搜地点、区域或编号" :aria-expanded="searchOpen" aria-haspopup="dialog" data-testid="map-search-btn" @click="toggleSearch"><Icon name="magnifying-glass" :size="14" /></button>
        <SelectField v-if="map.hasAny" v-model="sight" :options="SIGHT" icon="eye" label="全知或限知视角" class="map-top__sight" data-testid="map-sight" />
        <!-- 全地图页唯一的地图管理入口（设计稿 §8.1.1）；窄屏只留书架图标 + 短字 -->
        <button class="trpg-btn trpg-btn--small" type="button" aria-haspopup="dialog" aria-label="地图管理" data-testid="map-manage-btn" @click="openManage({ view: 'campaign' })"><Icon name="books" :size="14" /> {{ narrow ? '管理' : '地图管理' }}</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="map-import-btn" aria-label="导入" :disabled="map.readOnly" @click="transferPage('file')"><Icon name="plus" :size="14" /><template v-if="!narrow"> 导入</template></button>
      </div>
    </div>
    <div v-if="searchOpen && searchable && narrow" ref="searchPop" class="map-search-float" role="dialog" aria-label="搜这张图" data-testid="map-search-pop"><MapSearch closable @picked="closeSearch(false)" @close="closeSearch()" /></div>
    <MapMissingBar />

    <div class="map-body">
      <!-- 左栏（中 / 窄档打开时盖在画布上） -->
      <aside v-if="leftOpen" ref="leftAside" class="map-side map-side--left" :data-overlay="leftOverlay ? 'true' : undefined" :style="{ width: `${widths.left}px` }" aria-label="地图目录" data-testid="map-left">
        <div class="map-tabs" role="tablist">
          <button v-for="p in MAP_LEFT_PANELS" :key="p.id" class="map-tab" type="button" role="tab" :aria-selected="p.id === leftPanel.id" :data-testid="`map-left-tab-${p.id}`" @click="pickTab(p.id)">{{ p.label }}</button>
          <button v-if="leftPanel.action" class="trpg-btn trpg-btn--small trpg-btn--quiet map-tabs__action" type="button" :data-testid="leftPanel.action.testid" @click="leftPanel.action.run()">{{ leftPanel.action.label }}</button>
          <component :is="leftPanel.actions" v-if="leftPanel.actions" />
        </div>
        <component :is="leftPanel.head" v-if="leftPanel.head" />
        <div v-if="leftPanel.search" class="map-filter-row">
          <input v-model="leftQuery" class="map-input map-filter" type="search" :placeholder="leftPanel.search" :aria-label="leftPanel.search" data-testid="map-left-search">
          <component :is="leftPanel.searchAside" v-if="leftPanel.searchAside" />
        </div>
        <div ref="leftBody" class="map-side__body" data-testid="map-left-body">
          <component :is="leftPanel.component" :query="leftQuery" />
          <MapRemovedList v-if="leftPanel.removed" :group="leftPanel.removed" />
        </div>
        <MapSash v-if="!leftOverlay" side="left" :value="widths.left" :min="range('left').min" :max="range('left').max" :def="SIDE_LIMITS.left.def" label="调整地图目录宽度" @dragging="(on: boolean) => (sashDrag = on)" @resize="(px: number) => resizeSide('left', px)" />
        <button class="map-ear map-ear--left" type="button" aria-label="收起地图目录" data-testid="map-ear-left" @click="setSide('left', false)"><Icon name="caret-left" :size="14" /></button>
      </aside>

      <div class="map-mid">
        <!-- 画布 -->
        <section ref="stage" class="map-stage" aria-label="地图画布" :data-pill="hasTools ? 'true' : undefined" :data-pill-tight="pillTight ? 'true' : undefined">
          <MapMissingCard />
          <MapStartCards v-if="!map.hasAny" />
          <div v-else-if="!map.current" class="map-center" data-testid="map-atlas-empty">
            <div class="map-center__box">
              <div class="map-center__title">「{{ map.atlas?.name ?? '未归类' }}」这个地图集里还没有地图</div>
              <div class="map-cards">
                <button class="map-card" type="button" :disabled="map.readOnly" data-testid="map-empty-import" @click="openImport({ atlas: map.atlasId })"><Icon name="image" :size="24" />导入底图到这里<span class="map-card__sub">PNG · JPG · WebP · SVG…</span></button>
                <button class="map-card" type="button" :disabled="map.readOnly" data-testid="map-empty-blank" @click="openImport({ atlas: map.atlasId, blank: true, title: '新建空白地图' })"><Icon name="map-trifold" :size="24" />新建空白地图<span class="map-card__sub">以后再补底图</span></button>
              </div>
              <div class="map-center__hint">点顶栏地图集名或 [地图管理] 可切换地图集</div>
            </div>
          </div>
          <div v-else-if="blank" class="map-center" data-testid="map-blank">
            <div class="map-center__box">
              <div class="map-center__title">「{{ map.current?.name }}」还没有底图</div>
              <div class="map-center__hint">导入底图以后才能放我的位置、画图、放棋子。</div>
              <button class="trpg-btn trpg-btn--primary" type="button" :disabled="map.readOnly" @click="openImport({ into: map.current!._id, title: `给「${map.current!.name}」导入底图` })"><Icon name="upload-simple" :size="14" /> 导入底图文件</button>
            </div>
          </div>
          <div v-else-if="levelBlank" class="map-center" data-testid="map-level-blank">
            <div class="map-center__box">
              <div class="map-center__title">「{{ level?.name }}」这一层还没有底图</div>
              <button class="trpg-btn" type="button" :disabled="map.readOnly" @click="openSettings(map.current!._id)">去地图设置放底图</button>
            </div>
          </div>
          <component
            :is="viewComponent" v-else-if="map.current && canvasOn" :key="`${map.current._id}:${shownTiles ? 'tiles' : 'image'}`" :src="shownTiles ? null : shownSrc" :tiles="shownTiles" :width="map.current.width ?? 4000" :height="map.current.height ?? 3000" :camera="camera"
            :scene-key="`${map.current._id}:${level?._id}`" :scene-id="map.current._id" :level-id="level?._id ?? null" :picking="picking" :focus="map.focus"
            @camera="saveCamera" @pick="onPick" @focused="map.focus = null" @blank="map.clearSelection()" @select="(h: { kind: string; id: string }) => map.select(h.kind, h.id)" @bounds="(b: { minX: number; minY: number; maxX: number; maxY: number }) => (map.viewBounds = b)">
            <template #status>
              <template v-for="it in shell.statusItems.value" :key="it.id"><span class="map-status__sep" aria-hidden="true">│</span><component :is="it.component" /></template>
            </template>
            <template #missing>
              <button class="trpg-btn trpg-btn--primary" type="button" :disabled="map.readOnly" @click="openSettings(map.current!._id)">去地图设置重新放图</button>
            </template>
          </component>
          <!-- 画布顶部悬浮工具药丸（A1；原顶栏②）：居中在左边缘与右上缩放列之间 -->
          <div v-if="hasTools" ref="pillBar" class="map-pillbar"><MapToolbar :locked="!!missingView" :room="Math.max(0, stageWidth - 16)" @exit="toolExit.leaveTool()" /></div>
          <!-- 画布顶上（药丸下面）：无底图提示（画不出来的数据）+ 顶中引导条（统一位置：放位置、工具引导；以后召唤 / 传送 / 模板落位也用它） -->
          <div v-if="map.current && (guide || noBaseCanvas)" class="map-overhead">
            <div v-if="noBaseCanvas" class="map-banner map-banner--chip map-banner--info" role="status" data-testid="map-nobase">
              <Icon name="info" :size="14" /><span class="map-banner__text">无底图画布（按数据范围画）</span>
              <button class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly" data-testid="map-nobase-add" @click="openImport({ into: map.current!._id, level: level?._id ?? null, title: `给「${map.current!.name}」添加底图` })">添加底图…</button>
            </div>
            <div v-if="guide" class="map-guide" role="status" data-testid="map-guide">
              <span>{{ guide.text }}</span>
              <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-guide-cancel" @click="map.stopPicking()">取消</button>
            </div>
          </div>
          <div v-if="!guide && noPlayerNote" class="map-note-float" data-testid="map-no-player">这层没有玩家版，显示的是底图</div>
          <div v-if="map.current" class="map-corner map-corner--br">
            <div v-if="floors.length > 1" class="map-floors" role="group" aria-label="楼层" data-testid="map-floors">
              <button v-for="l in floors" :key="l._id" type="button" :aria-pressed="level?._id === l._id" @click="map.openLevel(l._id)">{{ l.name }}</button>
            </div>
            <button class="map-locate" type="button" :aria-label="map.partyScene ? '回到我的位置' : '放置我的位置'" :disabled="!!locateBlocker" :title="locateBlocker ?? (map.partyScene ? '回到我的位置' : '还没放我的位置：点这里在地图上放置')" data-testid="map-locate" @click="onLocate"><Icon name="crosshair-simple" /></button>
          </div>
          <template v-if="map.hasAny">
            <button v-if="!leftOpen" class="map-ear map-ear--left" type="button" :aria-label="issueHere ? '展开地图目录（这张图有问题，点 [!] 看原因）' : '展开地图目录'" data-testid="map-ear-left" @click="setSide('left', true)"><Icon name="caret-right" :size="14" /><span v-if="issueHere" class="map-ear__dot map-ear__dot--warn" data-testid="map-ear-warn" /></button>
            <button v-if="layout !== 'stack' && !rightOpen" class="map-ear map-ear--right" type="button" :aria-label="detailName ? `展开右栏（选中了：${detailName}）` : '展开右栏'" data-testid="map-ear-right" @click="setSide('right', true)"><Icon name="caret-left" :size="14" /><span v-if="detailName" class="map-ear__dot" data-testid="map-ear-dot" /></button>
          </template>
          <!-- 窄档：工作台浮在画布上（照 tavern-map 网格悬窗） -->
          <MapWorkbenchHost v-if="layout === 'stack' && map.current" float @close="closeBench" />
        </section>
        <!-- 宽 / 中档：工作台贴画布底 -->
        <MapWorkbenchHost v-if="layout !== 'stack' && map.current" :float="false" @close="closeBench" />

        <!-- 窄档：右栏挪到画布下面 -->
        <section v-if="layout === 'stack' && map.hasAny" class="map-bottom" :data-open="bottomOpen ? 'true' : 'false'" aria-label="我的位置" data-testid="map-bottom">
          <button class="map-bottom__toggle" type="button" :aria-label="bottomOpen ? '压成一条' : '展开'" :aria-expanded="bottomOpen" data-testid="map-bottom-toggle" @click="setSide('bottom', !bottomOpen)">
            <Icon :name="bottomOpen ? 'caret-down' : 'caret-up'" :size="14" />
            <span v-if="!bottomOpen" class="map-bottom__strip" data-testid="map-bottom-strip">{{ detailName ? `详情 · ${detailName}` : `◎ 我的位置 · ${map.partyScene?.name ?? '未设置'}` }}</span>
          </button>
          <div v-if="bottomOpen" ref="bottomBody" class="map-side__body">
            <MapDetailPanel v-if="detailName" />
            <template v-else><component :is="sec.component" v-for="sec in shell.homeSections.value" :key="sec.id" /></template>
          </div>
        </section>
      </div>

      <!-- 右栏（宽 / 中档） -->
      <aside v-if="layout !== 'stack' && rightOpen && map.hasAny" class="map-side map-side--right" :data-state="detailName ? 'detail' : 'home'" :style="{ width: `${widths.right}px` }" aria-label="我的位置" data-testid="map-right">
        <MapSash side="right" :value="widths.right" :min="range('right').min" :max="range('right').max" :def="SIDE_LIMITS.right.def" label="调整右栏宽度" @dragging="(on: boolean) => (sashDrag = on)" @resize="(px: number) => resizeSide('right', px)" />
        <div ref="rightBody" class="map-side__body" data-testid="map-right-body">
          <MapDetailPanel v-if="detailName" />
          <template v-else><component :is="sec.component" v-for="sec in shell.homeSections.value" :key="sec.id" /></template>
        </div>
        <button class="map-ear map-ear--right" type="button" aria-label="收起右栏" data-testid="map-ear-right" @click="setSide('right', false)"><Icon name="caret-right" :size="14" /></button>
      </aside>
    </div>
  </div>
</template>
