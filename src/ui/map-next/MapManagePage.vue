<script setup lang="ts">
// 地图管理（设计 D10 / D11 / D04-B，§5.4 M1）：[本战役地图] [地图库书架] 两个页签，同一棵树（MapManageTree）、同一套行菜单（space-menus）。
//   本战役：[加载] / [当前]、[⋯]（地图设置 / 导入 / 新建子图 / 存到地图库 / 整理位置 / 导出 / 删除）。本战役地图独立保存，修改不影响地图库或其他战役。
//   地图库：[放入本战役]（生成独立副本，可反复放）、[⋯]（放入 / 地图详情 / 整理位置 / 导出 / 删除）；内容只读预览，要修改请放入本战役，改完再存到地图库。
//   inline = 未开战役的地图库单页（D04-B）：没有页签和关闭，不出现任何「放入本战役」，顶条有 [新建战役] [打开存档]。
import { computed, nextTick, onMounted, ref } from 'vue'
import { useCampaignStore } from '../../stores/campaign'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import { openSaveDrawer, openWizard } from '../saves/actions'
import { openAddMap } from './add-map'
import MapManageTree from './MapManageTree.vue'
import MissingMapRows from './MissingMapRows.vue'
import { useCampaignSpace, useShelfSpace, type MapSpace } from './manage-space'
import { levelsOf, type SceneData } from '../../core/map/data'
import { useMapNav } from './nav'
import { useTreeIssues } from './tree-issues'
import { openBasePreview, openShelfMap } from './open-preview'
import type { MainAct } from './space-menus'
import type { MapTarget } from './space-moves'
import TreeTop from '../kit/tree/TreeTop.vue'
import { READ_ONLY_TIP } from './texts'

const props = defineProps<{ tab?: 'campaign' | 'shelf'; inline?: boolean }>()
const map = useMapStore()
const campaign = useCampaignStore()
const modal = useModalStore()
const nav = useMapNav()
const { sceneIssues } = useTreeIssues()
const issuesOf = (s: SceneData) => (isShelf.value ? [] : sceneIssues(s._id, levelsOf(s)))
const campaignSpace = useCampaignSpace()
const shelfSpace = useShelfSpace()
const hasCampaign = computed(() => map.inCampaign && !props.inline)
const tab = ref<'campaign' | 'shelf'>(props.inline || !map.inCampaign ? 'shelf' : props.tab ?? 'campaign')
const q = ref('')
/** 排序（P8-4 A1）：本战役一个、地图库一个，同时管地图集和同级地图；和左栏的开关是同一个。 */
const order = computed(() => (isShelf.value ? map.libraryOrder : map.sceneOrder))
const setOrder = (m: 'manual' | 'name'): void => (isShelf.value ? map.setSceneOrder('library', m) : map.setAtlasOrder(m))
const loading = ref(false)
onMounted(async () => { loading.value = true; try { await map.shelfSave.loadShelf() } finally { loading.value = false } })
const isShelf = computed(() => tab.value === 'shelf')
const space = computed<MapSpace>(() => (isShelf.value ? shelfSpace.value : campaignSpace.value))
const ro = computed(() => map.readOnly)
const empty = computed(() => !space.value.all.length && !space.value.atlases.length && (isShelf.value || !map.missingBases.length))
const close = (): void => { modal.close(true) }
const canPlace = computed(() => map.inCampaign && !props.inline)

/** 行尾的主按钮：本战役 = 加载、切换本集；地图库 = 放入本战役。 */
function mainOf(t: MapTarget): MainAct | null {
  if (isShelf.value) return canPlace.value ? { label: t.kind === 'atlas' ? '整集放入本战役' : '放入本战役', ...(ro.value ? { disabled: true, reason: READ_ONLY_TIP } : {}) } : null
  if (t.kind === 'atlas') return map.atlasId === t.id ? null : { label: '切换本集' }
  return map.current?._id === t.id ? { label: '当前', disabled: true } : { label: '加载' }
}
function onOpen(id: string): void {
  if (isShelf.value) { openShelfMap(id, map.shelfView.scenes.find((s) => s._id === id)?.name ?? ''); return }
  if (map.current?._id !== id) nav.go({ scene: id }, 'tree')
  close()
}
const tree = ref<InstanceType<typeof MapManageTree> | null>(null)
const keep = { save: () => tree.value?.tree?.scroll.get() ?? 0, back: (v: unknown) => void nextTick(() => tree.value?.tree?.scroll.set(v as number)) }
/** 新建集：树上多出一行空格子。一个集都没有的时候先把树画出来。 */
const starting = ref(false)
function newAtlas(): void { starting.value = true; void nextTick(() => tree.value?.newAtlas()) }
const blankMenu = computed(() => { const off = ro.value ? { disabled: true, reason: READ_ONLY_TIP } : {}; return [{ key: 'atlas', label: '新建地图集', ...off }, { key: 'add', label: isShelf.value ? '导入到地图库…' : '添加地图…', ...off }] })
// 窄屏（容器宽 <440px）：主操作进菜单第一项
const root = ref<HTMLElement | null>(null)
const narrow = ref(false)
onMounted(() => { if (root.value && typeof ResizeObserver !== 'undefined') new ResizeObserver(([e]) => { narrow.value = (e?.contentRect.width ?? 999) < 440 }).observe(root.value) })
const footAdd = (): void => { if (isShelf.value) openAddMap({ tab: 'import', target: 'shelf' }); else openAddMap({ atlas: map.atlasId }) }
</script>

<template>
  <div ref="root" class="mn-manage" :data-inline="inline ? 'true' : undefined" data-testid="map-manage">
    <div v-if="inline" class="lib-banner mn-manage__strip" data-testid="manage-nocampaign"><Icon name="info" :size="16" /><span>当前未打开战役，正在查看地图库。</span>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="campaign.readOnly" data-testid="manage-new-campaign" @click="openWizard()">新建战役</button>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="manage-open-saves" @click="openSaveDrawer()">打开存档</button></div>
    <div v-if="hasCampaign" class="mn-addmap__tabs" role="tablist" aria-label="地图管理">
      <button class="mn-addmap__tab" :class="{ 'is-on': !isShelf }" type="button" role="tab" :aria-selected="!isShelf" data-testid="manage-tab-campaign" @click="tab = 'campaign'">本战役地图</button>
      <button class="mn-addmap__tab" :class="{ 'is-on': isShelf }" type="button" role="tab" :aria-selected="isShelf" data-testid="manage-tab-shelf" @click="tab = 'shelf'">地图库书架</button>
    </div>
    <div class="mn-manage__bar">
      <TreeTop v-model:query="q" placeholder="搜地图名…" :sort="order" :all-open="!!tree?.allOpen" testid="manage" :keep="keep" @sort="setOrder" @all="tree?.toggleAll()" @down="tree?.tree?.focus(true)" @enter="tree?.first()" />
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" :title="ro ? READ_ONLY_TIP : undefined" data-testid="manage-new-atlas" @click="newAtlas"><Icon name="plus" :size="14" />新建集</button>
    </div>
    <div class="mn-manage__body">
      <div v-if="loading && isShelf" class="lib-skel" aria-busy="true" data-testid="manage-loading"><i /><i style="width:80%" /><i style="width:60%" /></div>
      <div v-else-if="empty && !starting" class="lib-state" data-testid="manage-empty">
        <h3>{{ isShelf ? '地图库里还没有地图' : '当前战役还没有地图' }}</h3>
        <p class="lib-muted">{{ isShelf ? '把战役里的地图「存到地图库…」，或导入到地图库，就会出现在这里。' : '点下面的「添加地图…」新建空白图或导入地图。' }}</p>
      </div>
      <template v-else>
      <MissingMapRows v-if="!isShelf" />
      <MapManageTree ref="tree" v-model:query="q" :space="space" mode="manage" :current-id="isShelf ? null : map.current?._id ?? null" :main-of="mainOf" :narrow="narrow" :blank-menu="blankMenu" :issues-of="issuesOf" :previewable="isShelf"
        @open="onOpen" @close="close" @blank="$event === 'atlas' ? newAtlas() : footAdd()" @preview="(s, l) => openBasePreview(s, isShelf, l)" />
      </template>
    </div>
    <div class="mn-manage__foot">
      <span class="mn-set__note" data-testid="manage-note">{{ isShelf ? '地图库用于收藏与跨战役复用，放入战役后可独立编辑，不影响地图库。' : '本战役地图独立保存，修改不会影响地图库或其他战役。' }}</span>
      <button class="trpg-btn" type="button" :disabled="ro" :title="ro ? READ_ONLY_TIP : undefined" data-testid="manage-add" @click="footAdd"><Icon name="plus" :size="14" />{{ isShelf ? '导入到地图库…' : '添加地图…' }}</button>
      <button v-if="!inline" class="trpg-btn trpg-btn--primary" type="button" data-testid="manage-close" @click="close">关闭</button>
    </div>
  </div>
</template>
