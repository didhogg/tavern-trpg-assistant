<script setup lang="ts">
// 地图页外壳（P8-1；骨架 UNIT 0 + UNIT 2 的地图树 / 楼层 / 双底图，执行文档 §3；12-12 修订 §8）。
// 顶栏①：面包屑（▾ 只列当前图下面的子图）· 搜这张图（有可搜的才出现）· 全知/限知 · ＋导入。
// 只按地图页自己的宽度分三档（驾驶员 12-12 第二次修订）：
//   宽 ≥720：左栏 / 画布 / 右栏三栏；
//   中 440–719：左栏默认收成贴边耳标（点耳标盖在画布上打开），右栏照旧在右边；
//   窄 <440：左栏同上，右栏挪到画布下面（可压成一条）。
// 收放只用耳标。用户自己收起的栏，换宽度、放位置、切地图都不会自己弹出来；宽度一换档，中 / 窄档里临时盖出来的左栏收回。
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { backgroundOf, isBlank, playerImageOf } from '../../core/map/data'
import type { MapCamera } from '../../stores/map-view'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import Combobox from '../kit/Combobox.vue'
import Segmented from '../kit/Segmented.vue'
import MapCanvas from './MapCanvas.vue'
import MapPositionCard from './MapPositionCard.vue'
import { MAP_LEFT_PANELS } from './panels'
import { openAtlasManager, openImport, openSettings, reportError } from './actions'

/** 地图页窄于这个宽度：左栏默认收起。 */
const LEFT_AUTO_WIDTH = 720
/** 地图页窄于这个宽度：右栏挪到画布下面。 */
const STACK_WIDTH = 440
/** 窄到顶栏放不下整条面包屑。 */
const NARROW_WIDTH = 480

const map = useMapStore()
const root = ref<HTMLElement | null>(null)
const width = ref(1000)
let ro: ResizeObserver | null = null
onMounted(() => {
  if (root.value) { ro = new ResizeObserver((e) => { const w = e[0]?.contentRect.width; if (w) width.value = w }); ro.observe(root.value) }
  window.addEventListener('keydown', onKey, true)
})
onBeforeUnmount(() => { ro?.disconnect(); window.removeEventListener('keydown', onKey, true) })
const layout = computed(() => (width.value >= LEFT_AUTO_WIDTH ? 'wide' : width.value >= STACK_WIDTH ? 'mid' : 'stack'))
const narrow = computed(() => width.value <= NARROW_WIDTH)

// 栏目：map.local.left / right / bottom 记本机，false = 用户自己收起的（谁都不会再自己打开）。
// 左栏：宽档默认开；中 / 窄档默认收，用户点耳标临时盖出来（peek），宽度一换档就收回。
const peek = ref(false)
const leftOverlay = computed(() => layout.value !== 'wide')
const leftOpen = computed(() => map.local?.left !== false && (!leftOverlay.value || peek.value))
const rightOpen = computed(() => map.local?.right ?? true)
const bottomOpen = computed(() => map.local?.bottom ?? true)
function setSide(side: 'left' | 'right' | 'bottom', open: boolean): void {
  if (side === 'left') {
    peek.value = open && leftOverlay.value
    // 中 / 窄档收起盖层只是关掉临时的，不算「用户把左栏收起」
    if ((open || !leftOverlay.value) && map.local) map.local.left = open
    return
  }
  if (map.local) map.local[side] = open
}
watch(layout, () => { peek.value = false })
const leftTab = ref(MAP_LEFT_PANELS[0].id)
const leftPanel = computed(() => MAP_LEFT_PANELS.find((p) => p.id === leftTab.value) ?? MAP_LEFT_PANELS[0])

// 顶栏：面包屑每级可点；窄屏只留当前这张 + 「‹」回上一级。▾ 只列当前图下面的全部子图（缩进 = 层级）。
const crumbs = computed(() => (narrow.value ? map.breadcrumb.slice(-1) : map.breadcrumb))
const upTo = computed(() => map.breadcrumb[map.breadcrumb.length - 2] ?? null)
const subItems = computed(() => map.subtree.map((n) => ({ key: n.scene._id, label: `${'　'.repeat(n.depth - 1)}${n.scene.name}` })))
// 顶栏搜索：只搜这张图里的东西（来源登记表 core/map/search-registry.ts）；没有可搜的就不显示（P8-1 地图上还没有要素）。
const searchOptions = computed(() => map.searchItems.map((x) => ({ value: x.id, label: x.label, badge: x.badge })))
const searchPick = computed({ get: () => '', set: () => { /* P8-2 起：选中 → 画布高亮 + 右栏详情 */ } })
const SIGHT = [{ value: 'full', label: '全知' }, { value: 'limited', label: '限知' }]
const sight = computed({ get: () => map.local?.sight ?? 'full', set: (v: string) => map.setSight(v === 'limited' ? 'limited' : 'full') })

// 画布用哪张图
const level = computed(() => map.level)
const player = computed(() => (level.value ? playerImageOf(level.value) : null))
const shownSrc = computed(() => {
  const l = level.value
  if (!l) return null
  return sight.value === 'limited' && player.value ? player.value : backgroundOf(l)
})
const noPlayerNote = computed(() => sight.value === 'limited' && !!shownSrc.value && !player.value)
const blank = computed(() => (map.current ? isBlank(map.current) : false))
const levelBlank = computed(() => !!map.current && !blank.value && !shownSrc.value)
const camera = computed<MapCamera | null>(() => (map.current ? map.local?.cameras[map.current._id] ?? null : null))
function saveCamera(c: MapCamera): void { const s = map.current; if (s && map.local) map.local.cameras[s._id] = c }
/** 楼层条：高的在上；单层不显示。 */
const floors = computed(() => [...map.levels].reverse())

// 我的位置：放置模式（点画布放图钉）；Esc / [取消] 退出；换图换层也退出。不开关任何栏。
const picking = ref(false)
watch(() => [map.current?._id, map.level?._id], () => { picking.value = false })
function onKey(e: KeyboardEvent): void { if (picking.value && e.key === 'Escape') { picking.value = false; e.stopPropagation() } }
function onPick(p: { x: number; y: number }): void {
  try { map.placeParty(p); picking.value = false } catch (e) { reportError(e, '放位置没成功') }
}
</script>

<template>
  <div ref="root" class="map-page" :data-layout="layout" :data-narrow="narrow ? 'true' : undefined" data-testid="map-page">
    <!-- 顶栏① -->
    <div class="map-top">
      <nav class="map-crumbs" aria-label="地图层级">
        <!-- 第一级 = 当前地图集（点开地图集管理；UNIT 2a 补）。窄屏：在顶层图上时「‹」= 打开地图集管理 -->
        <button v-if="!narrow && map.hasAny" class="map-crumb map-crumb--atlas" type="button" aria-haspopup="dialog" :title="'切换地图集'" data-testid="map-crumb-atlas" @click="openAtlasManager()">{{ map.atlas?.name ?? '未归类' }}</button>
        <span v-if="!narrow && map.hasAny && crumbs.length" class="map-crumb-sep" aria-hidden="true">›</span>
        <button v-if="narrow && upTo" class="map-crumb map-crumb--up" type="button" :aria-label="`回到上一级：${upTo.name}`" data-testid="map-crumb-up" @click="map.open(upTo._id)"><Icon name="caret-left" :size="14" /></button>
        <button v-else-if="narrow && map.hasAny" class="map-crumb map-crumb--up" type="button" :aria-label="`地图集：${map.atlas?.name ?? '未归类'}（切换）`" data-testid="map-crumb-atlas" @click="openAtlasManager()"><Icon name="caret-left" :size="14" /></button>
        <template v-for="(s, i) in crumbs" :key="s._id">
          <span v-if="i" class="map-crumb-sep" aria-hidden="true">›</span>
          <button class="map-crumb" type="button" :aria-current="i === crumbs.length - 1 ? 'page' : undefined" @click="map.open(s._id)">{{ s.name }}</button>
        </template>
        <MoreMenu v-if="subItems.length" label="这张图下面的子地图" :items="subItems" icon="caret-down" testid="map-subtree" @select="map.open" />
      </nav>
      <div v-if="searchOptions.length && !narrow" class="map-top__search"><Combobox v-model="searchPick" :options="searchOptions" label="搜这张图" placeholder="搜这张图里的地点 / 区域…" /></div>
      <div class="map-top__tools">
        <Segmented v-if="map.hasAny" v-model="sight" :options="SIGHT" label="全知或限知视角" />
        <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="map-import-btn" aria-label="导入" :disabled="map.readOnly" @click="openImport()"><Icon name="plus" :size="14" /><template v-if="!narrow"> 导入</template></button>
      </div>
    </div>

    <div class="map-body">
      <!-- 左栏（中 / 窄档打开时盖在画布上） -->
      <aside v-if="leftOpen" class="map-side map-side--left" :data-overlay="leftOverlay ? 'true' : undefined" aria-label="地图目录" data-testid="map-left">
        <div class="map-tabs" role="tablist">
          <button v-for="p in MAP_LEFT_PANELS" :key="p.id" class="map-tab" type="button" role="tab" :aria-selected="p.id === leftPanel.id" @click="leftTab = p.id">{{ p.label }}</button>
          <button v-if="leftPanel.action" class="trpg-btn trpg-btn--small trpg-btn--quiet map-tabs__action" type="button" :data-testid="leftPanel.action.testid" @click="leftPanel.action.run()">{{ leftPanel.action.label }}</button>
        </div>
        <component :is="leftPanel.component" />
        <button class="map-ear map-ear--left" type="button" aria-label="收起地图目录" data-testid="map-ear-left" @click="setSide('left', false)"><Icon name="caret-left" :size="14" /></button>
      </aside>

      <div class="map-mid">
        <!-- 画布 -->
        <section class="map-stage" aria-label="地图画布">
          <div v-if="!map.hasAny" class="map-center" data-testid="map-start">
            <div class="map-center__box">
              <div class="map-center__title">这个战役还没有地图</div>
              <div class="map-cards">
                <button class="map-card" type="button" :disabled="map.readOnly" data-testid="map-start-import" @click="openImport()"><Icon name="image" :size="24" />导入本地图片<span class="map-card__sub">PNG · JPG · WebP · SVG…</span></button>
                <button class="map-card" type="button" :disabled="map.readOnly" data-testid="map-start-blank" @click="openImport({ title: '新建空白地图' })"><Icon name="map-trifold" :size="24" />新建空白地图<span class="map-card__sub">以后再补底图</span></button>
              </div>
            </div>
          </div>
          <div v-else-if="!map.current" class="map-center" data-testid="map-atlas-empty">
            <div class="map-center__box">
              <div class="map-center__title">「{{ map.atlas?.name ?? '未归类' }}」这个地图集里还没有地图</div>
              <div class="map-cards">
                <button class="map-card" type="button" :disabled="map.readOnly" data-testid="map-empty-import" @click="openImport({ atlas: map.atlasId })"><Icon name="image" :size="24" />导入底图到这里<span class="map-card__sub">PNG · JPG · WebP · SVG…</span></button>
                <button class="map-card" type="button" :disabled="map.readOnly" data-testid="map-empty-blank" @click="openImport({ atlas: map.atlasId, title: '新建空白地图' })"><Icon name="map-trifold" :size="24" />新建空白地图<span class="map-card__sub">以后再补底图</span></button>
              </div>
              <div class="map-center__hint">点顶栏地图集名或左栏 [管理] 可切换地图集</div>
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
          <MapCanvas
            v-else-if="map.current && shownSrc" :key="map.current._id" :src="shownSrc" :width="map.current.width ?? 4000" :height="map.current.height ?? 3000" :camera="camera"
            :scene-key="`${map.current._id}:${level?._id}`" :marker="map.partyMarker" :picking="picking" :focus="map.focus"
            @camera="saveCamera" @pick="onPick" @focused="map.focus = null">
            <template #missing>
              <button class="trpg-btn trpg-btn--primary" type="button" :disabled="map.readOnly" @click="openSettings(map.current!._id)">去地图设置重新放图</button>
            </template>
          </MapCanvas>
          <div v-if="picking" class="map-place-bar" role="status" data-testid="map-place-bar">
            <span>点地图放置“我的位置” · Esc 取消</span>
            <button class="trpg-btn trpg-btn--small" type="button" @click="picking = false">取消</button>
          </div>
          <div v-else-if="noPlayerNote" class="map-note-float" data-testid="map-no-player">这层没有玩家版，显示的是底图</div>
          <div v-if="map.current" class="map-corner map-corner--br">
            <div v-if="floors.length > 1" class="map-floors" role="group" aria-label="楼层" data-testid="map-floors">
              <button v-for="l in floors" :key="l._id" type="button" :aria-pressed="level?._id === l._id" @click="map.openLevel(l._id)">{{ l.name }}</button>
            </div>
            <button class="map-locate" type="button" aria-label="回到我的位置" :disabled="!map.partyScene" :title="map.partyScene ? undefined : '还没放我的位置'" data-testid="map-locate" @click="map.locateParty()"><Icon name="crosshair-simple" /></button>
          </div>
          <template v-if="map.hasAny">
            <button v-if="!leftOpen" class="map-ear map-ear--left" type="button" aria-label="展开地图目录" data-testid="map-ear-left" @click="setSide('left', true)"><Icon name="caret-right" :size="14" /></button>
            <button v-if="layout !== 'stack' && !rightOpen" class="map-ear map-ear--right" type="button" aria-label="展开右栏" data-testid="map-ear-right" @click="setSide('right', true)"><Icon name="caret-left" :size="14" /></button>
          </template>
        </section>

        <!-- 窄档：右栏挪到画布下面 -->
        <section v-if="layout === 'stack' && map.hasAny" class="map-bottom" :data-open="bottomOpen ? 'true' : 'false'" aria-label="我的位置" data-testid="map-bottom">
          <button class="map-bottom__toggle" type="button" :aria-label="bottomOpen ? '压成一条' : '展开'" :aria-expanded="bottomOpen" data-testid="map-bottom-toggle" @click="setSide('bottom', !bottomOpen)">
            <Icon :name="bottomOpen ? 'caret-down' : 'caret-up'" :size="14" />
            <span v-if="!bottomOpen" class="map-bottom__strip">◎ 我的位置 · {{ map.partyScene?.name ?? '未设置' }}</span>
          </button>
          <MapPositionCard v-if="bottomOpen" :picking="picking" @place="picking = true" />
        </section>
      </div>

      <!-- 右栏（宽 / 中档） -->
      <aside v-if="layout !== 'stack' && rightOpen && map.hasAny" class="map-side map-side--right" aria-label="我的位置" data-testid="map-right">
        <MapPositionCard :picking="picking" @place="picking = true" />
        <button class="map-ear map-ear--right" type="button" aria-label="收起右栏" data-testid="map-ear-right" @click="setSide('right', false)"><Icon name="caret-right" :size="14" /></button>
      </aside>
    </div>
  </div>
</template>
