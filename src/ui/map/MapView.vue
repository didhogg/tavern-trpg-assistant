<script setup lang="ts">
// 地图页外壳（P8-1；骨架 UNIT 0 + UNIT 2 的地图树 / 楼层 / 双底图，执行文档 §3）。
// 顶栏①：面包屑 ▾最近 · 搜地图 · 全知/限知 · ＋导入；左栏（耳标收放）：登记表里的标签；中间：画布；右栏（耳标收放）：队伍。
// 屏宽按地图页自己的宽度分三档：宽 ≥720 两栏常驻；中 / 窄默认都收起，展开时浮在画布上、左右互斥。
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { backgroundOf, isBlank, playerImageOf } from '../../core/map/data'
import type { MapCamera } from '../../stores/map-view'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import Combobox from '../kit/Combobox.vue'
import Segmented from '../kit/Segmented.vue'
import MapCanvas from './MapCanvas.vue'
import { MAP_LEFT_PANELS } from './panels'
import { openImport, openSettings, reportError } from './actions'

const map = useMapStore()
const root = ref<HTMLElement | null>(null)
const width = ref(800)
let ro: ResizeObserver | null = null
onMounted(() => { if (!root.value) return; ro = new ResizeObserver((e) => { const w = e[0]?.contentRect.width; if (w) width.value = w }); ro.observe(root.value) })
onBeforeUnmount(() => ro?.disconnect())
const layout = computed(() => (width.value >= 720 ? 'wide' : width.value > 480 ? 'mid' : 'narrow'))

// 左右栏：宽屏默认开、记住用户的开关（本机）；中 / 窄每次默认收起、左右互斥，开关不记（不影响宽屏的记忆）
const compact = ref<'left' | 'right' | null>(null)
watch(layout, () => { compact.value = null })
const leftOpen = computed(() => (layout.value === 'wide' ? map.local?.left ?? true : compact.value === 'left'))
const rightOpen = computed(() => (layout.value === 'wide' ? map.local?.right ?? true : compact.value === 'right'))
function setSide(side: 'left' | 'right', open: boolean): void {
  if (layout.value !== 'wide') { compact.value = open ? side : null; return }
  if (map.local) map.local[side] = open
}
const leftTab = ref(MAP_LEFT_PANELS[0].id)
const leftPanel = computed(() => MAP_LEFT_PANELS.find((p) => p.id === leftTab.value) ?? MAP_LEFT_PANELS[0])

// 顶栏（窄屏面包屑只留当前这张，前面一个「…›」点了回上一级；中 / 窄屏不放搜索框，左栏地图树有筛选）
const crumbs = computed(() => (layout.value === 'narrow' ? map.breadcrumb.slice(-1) : map.breadcrumb))
const recentItems = computed(() => (map.local?.recent ?? []).filter((id) => id !== map.current?._id).map((id) => map.scenes.find((s) => s._id === id)).filter((s): s is NonNullable<typeof s> => !!s).map((s) => ({ key: s._id, label: s.name })))
const searchOptions = computed(() => map.flat.map((n) => ({ value: n.scene._id, label: n.scene.name, badge: '地图' })))
const searchPick = computed({ get: () => '', set: (id: string) => { if (id) map.open(id) } })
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

// 右栏：队伍
const partyText = computed(() => (map.partyScene ? map.partyScene.name : null))
function partyHere(): void {
  const s = map.current
  if (!s) return
  try { map.partyHere(s._id) } catch (e) { reportError(e, '标位置没成功') }
}
function locate(): void { const s = map.partyScene; if (s) map.open(s._id) }
</script>

<template>
  <div ref="root" class="map-page" :data-layout="layout" data-testid="map-page">
    <!-- 顶栏① -->
    <div class="map-top">
      <nav class="map-crumbs" aria-label="地图层级">
        <button v-if="crumbs.length < map.breadcrumb.length" class="map-crumb map-crumb--up" type="button" :aria-label="`回到上一级：${map.breadcrumb[map.breadcrumb.length - 2]?.name}`" data-testid="map-crumb-up" @click="map.open(map.breadcrumb[map.breadcrumb.length - 2]._id)"><Icon name="caret-left" :size="14" /></button>
        <template v-for="(s, i) in crumbs" :key="s._id">
          <span v-if="i" class="map-crumb-sep" aria-hidden="true">›</span>
          <button class="map-crumb" type="button" :aria-current="i === crumbs.length - 1 ? 'page' : undefined" @click="map.open(s._id)">{{ s.name }}</button>
        </template>
        <MoreMenu v-if="recentItems.length" label="最近看过的地图" :items="recentItems" icon="caret-down" testid="map-recent" @select="map.open" />
      </nav>
      <div v-if="map.scenes.length && layout === 'wide'" class="map-top__search"><Combobox v-model="searchPick" :options="searchOptions" label="搜地图" placeholder="搜地图名…" /></div>
      <div class="map-top__tools">
        <Segmented v-if="map.scenes.length" v-model="sight" :options="SIGHT" label="全知或限知视角" />
        <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="map-import-btn" aria-label="导入" :disabled="map.readOnly" @click="openImport()"><Icon name="plus" :size="14" /><template v-if="layout !== 'narrow'"> 导入</template></button>
      </div>
    </div>

    <div class="map-body">
      <!-- 左栏 -->
      <aside v-if="leftOpen" class="map-side map-side--left" aria-label="地图目录">
        <div class="map-tabs" role="tablist">
          <button v-for="p in MAP_LEFT_PANELS" :key="p.id" class="map-tab" type="button" role="tab" :aria-selected="p.id === leftPanel.id" @click="leftTab = p.id">{{ p.label }}</button>
        </div>
        <component :is="leftPanel.component" />
        <button class="map-ear map-ear--left" type="button" aria-label="收起地图目录" data-testid="map-ear-left" @click="setSide('left', false)"><Icon name="caret-left" :size="14" /></button>
      </aside>

      <!-- 画布 -->
      <section class="map-stage" aria-label="地图画布">
        <div v-if="!map.scenes.length" class="map-center" data-testid="map-start">
          <div class="map-center__box">
            <div class="map-center__title">这个战役还没有地图</div>
            <div class="map-cards">
              <button class="map-card" type="button" :disabled="map.readOnly" data-testid="map-start-import" @click="openImport()"><Icon name="image" :size="24" />导入本地图片<span class="map-card__sub">PNG · JPG · WebP · SVG…</span></button>
              <button class="map-card" type="button" :disabled="map.readOnly" data-testid="map-start-blank" @click="openImport({ title: '新建空白地图' })"><Icon name="map-trifold" :size="24" />新建空白地图<span class="map-card__sub">以后再补底图</span></button>
            </div>
          </div>
        </div>
        <div v-else-if="blank" class="map-center" data-testid="map-blank">
          <div class="map-center__box">
            <div class="map-center__title">「{{ map.current?.name }}」还没有底图</div>
            <div class="map-center__hint">可以先标「队伍在这张图里」；画图、放棋子、行程要等导入底图以后。</div>
            <button class="trpg-btn trpg-btn--primary" type="button" :disabled="map.readOnly" @click="openImport({ into: map.current!._id, title: `给「${map.current!.name}」导入底图` })"><Icon name="upload-simple" :size="14" /> 导入底图文件</button>
          </div>
        </div>
        <div v-else-if="levelBlank" class="map-center" data-testid="map-level-blank">
          <div class="map-center__box">
            <div class="map-center__title">「{{ level?.name }}」这一层还没有底图</div>
            <button class="trpg-btn" type="button" :disabled="map.readOnly" @click="openSettings(map.current!._id)">去地图设置放底图</button>
          </div>
        </div>
        <MapCanvas v-else-if="map.current && shownSrc" :key="map.current._id" :src="shownSrc" :width="map.current.width ?? 4000" :height="map.current.height ?? 3000" :camera="camera" :scene-key="`${map.current._id}:${level?._id}`" @camera="saveCamera">
          <template #missing>
            <button class="trpg-btn trpg-btn--primary" type="button" :disabled="map.readOnly" @click="openSettings(map.current!._id)">去地图设置重新放图</button>
          </template>
        </MapCanvas>
        <div v-if="noPlayerNote" class="map-note-float" data-testid="map-no-player">这层没有玩家版，显示的是底图</div>
        <div v-if="map.current" class="map-corner map-corner--br">
          <div v-if="floors.length > 1" class="map-floors" role="group" aria-label="楼层" data-testid="map-floors">
            <button v-for="l in floors" :key="l._id" type="button" :aria-pressed="level?._id === l._id" @click="map.openLevel(l._id)">{{ l.name }}</button>
          </div>
          <button class="map-locate" type="button" aria-label="回到队伍所在的地图" :disabled="!map.partyScene" :title="map.partyScene ? undefined : '队伍还没放'" data-testid="map-locate" @click="locate"><Icon name="crosshair-simple" /></button>
        </div>
        <button v-if="!leftOpen" class="map-ear map-ear--left" type="button" aria-label="展开地图目录" data-testid="map-ear-left" @click="setSide('left', true)"><Icon name="caret-right" :size="14" /></button>
        <button v-if="!rightOpen" class="map-ear map-ear--right" type="button" aria-label="展开队伍栏" data-testid="map-ear-right" @click="setSide('right', true)"><Icon name="caret-left" :size="14" /></button>
      </section>

      <!-- 右栏 -->
      <aside v-if="rightOpen" class="map-side map-side--right" aria-label="队伍">
        <div class="map-party" data-testid="map-party">
          <div class="map-party__title"><Icon name="map-pin" :size="16" /> 队伍</div>
          <div class="map-party__where" data-testid="map-party-where">{{ partyText ? `在：${partyText}` : '还没放' }}<template v-if="partyText"><br>（没放具体位置）</template></div>
          <button v-if="map.current" class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly || map.partyScene?._id === map.current._id" data-testid="map-party-here" @click="partyHere">队伍在这张图里</button>
        </div>
        <button class="map-ear map-ear--right" type="button" aria-label="收起队伍栏" data-testid="map-ear-right" @click="setSide('right', false)"><Icon name="caret-right" :size="14" /></button>
      </aside>
    </div>
  </div>
</template>
