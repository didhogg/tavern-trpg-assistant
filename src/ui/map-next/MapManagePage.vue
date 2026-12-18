<script setup lang="ts">
// 地图管理（设计 D10 / D11 / D04-B，§5.4 M1）：[本战役地图] [地图库书架] 两个页签，同一棵树（MapManageTree）、同一套行菜单（space-menus）。
//   本战役：[加载] / [当前]、[⋯]（地图设置 / 导入 / 新建子图 / 存到地图库 / 整理位置 / 导出 / 删除）。本战役地图独立保存，修改不影响地图库或其他战役。
//   地图库：[放入本战役]（生成独立副本，可反复放）、[⋯]（放入 / 地图详情 / 整理位置 / 导出 / 删除）；内容只读预览，要修改请放入本战役，改完再存到地图库。
//   inline = 未开战役的地图库单页（D04-B）：没有页签和关闭，不出现任何「放入本战役」，顶条有 [新建战役] [打开存档]。
import { computed, onMounted, ref } from 'vue'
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
import { openBasePreview } from './open-preview'
import { useSpaceMenus } from './space-menus'
import { openNewAtlas } from './tree-dialogs'
import { READ_ONLY_TIP } from './texts'

const props = defineProps<{ tab?: 'campaign' | 'shelf'; inline?: boolean }>()
const map = useMapStore()
const campaign = useCampaignStore()
const modal = useModalStore()
const nav = useMapNav()
const menus = useSpaceMenus()
const { sceneIssues } = useTreeIssues()
const issuesOf = (s: SceneData) => (isShelf.value ? [] : sceneIssues(s._id, levelsOf(s)))
const levelMenu = (s: SceneData, level: string): ReturnType<typeof menus.sceneMenu> => (isShelf.value ? [] : [{ key: `settings-level:${s._id}|${level}`, label: '地图设置（本层与文件）…', icon: 'gear' }])
const campaignSpace = useCampaignSpace()
const shelfSpace = useShelfSpace()
const hasCampaign = computed(() => map.inCampaign && !props.inline)
const tab = ref<'campaign' | 'shelf'>(props.inline || !map.inCampaign ? 'shelf' : props.tab ?? 'campaign')
const q = ref('')
const order = ref<'manual' | 'name'>('manual')
const loading = ref(false)
onMounted(async () => { loading.value = true; try { await map.shelfSave.loadShelf() } finally { loading.value = false } })
const isShelf = computed(() => tab.value === 'shelf')
/** 排序：手动 = 地图集原来的顺序，按名称 = 按名字排；只排地图集（同一集里的图本来就按名字排）。 */
const space = computed<MapSpace>(() => {
  const s = isShelf.value ? shelfSpace.value : campaignSpace.value
  return order.value === 'name' ? { ...s, atlases: [...s.atlases].sort((a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN')) } : s
})
const ro = computed(() => map.readOnly)
const empty = computed(() => !space.value.all.length && !space.value.atlases.length && (isShelf.value || !map.missingBases.length))
const close = (): void => { modal.close(true) }
const canPlace = computed(() => map.inCampaign && !props.inline)

function mainOf(scene: { _id: string }): { label: string; disabled?: boolean; reason?: string } | null {
  if (!isShelf.value) return map.current?._id === scene._id ? { label: '当前', disabled: true } : { label: '加载' }
  return canPlace.value ? { label: '放入本战役', disabled: ro.value, ...(ro.value ? { reason: READ_ONLY_TIP } : {}) } : null
}
const atlasMainOf = (id: string): { label: string } | null => (!isShelf.value ? (map.atlasId === id ? null : { label: '切换本集' }) : canPlace.value ? { label: '整集放入本战役' } : null)
const sceneMenu = (s: { _id: string }): ReturnType<typeof menus.sceneMenu> => menus.sceneMenu(s._id, isShelf.value, narrow.value ? mainOf(s) : null)
const atlasMenu = (id: string): ReturnType<typeof menus.atlasMenu> => menus.atlasMenu(id, isShelf.value, narrow.value ? atlasMainOf(id) : null)
function onMain(id: string): void { if (isShelf.value) menus.run(`place:${id}`, close); else { nav.go({ scene: id }, 'tree'); close() } }
function onAtlasMain(id: string): void { if (isShelf.value) menus.run(`s-place-atlas:${id}`, close); else { map.loadAtlas(id); close() } }
function onOpen(id: string): void {
  if (isShelf.value) menus.run(`detail:${id}`, close)
  else if (map.current?._id !== id) { nav.go({ scene: id }, 'tree'); close() } else close()
}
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
      <label class="mn-search mn-search--tree"><Icon name="magnifying-glass" :size="14" /><input v-model="q" type="text" :placeholder="isShelf ? '搜地图库或地图名…' : '搜地图集或地图名…'" aria-label="搜地图" data-testid="manage-search" autocomplete="off" /></label>
      <div class="trpg-seg" role="group" aria-label="地图集排序"><button type="button" :aria-pressed="order === 'manual'" data-testid="manage-order-manual" @click="order = 'manual'">手动</button><button type="button" :aria-pressed="order === 'name'" data-testid="manage-order-name" @click="order = 'name'">按名称</button></div>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" :title="ro ? READ_ONLY_TIP : undefined" data-testid="manage-new-atlas" @click="openNewAtlas(isShelf)"><Icon name="plus" :size="14" />新建集</button>
    </div>
    <div class="mn-manage__body">
      <div v-if="loading && isShelf" class="lib-skel" aria-busy="true" data-testid="manage-loading"><i /><i style="width:80%" /><i style="width:60%" /></div>
      <div v-else-if="empty" class="lib-state" data-testid="manage-empty">
        <h3>{{ isShelf ? '地图库里还没有地图' : '当前战役还没有地图' }}</h3>
        <p class="lib-muted">{{ isShelf ? '把战役里的地图「存到地图库…」，或导入到地图库，就会出现在这里。' : '点下面的「添加地图…」新建空白图或导入地图。' }}</p>
      </div>
      <template v-else>
      <MissingMapRows v-if="!isShelf" />
      <MapManageTree :space="space" mode="manage" :query="q" :current-id="isShelf ? null : map.current?._id ?? null" :main-of="mainOf" :atlas-main-of="atlasMainOf" :menu-of-scene="sceneMenu" :menu-of-atlas="atlasMenu" :menu-of-level="levelMenu" :issues-of="issuesOf" previewable
        @open="onOpen" @main="onMain" @atlas-main="onAtlasMain" @menu="menus.run($event, close)" @preview="(s, l) => openBasePreview(s, isShelf, l)" />
      </template>
    </div>
    <div class="mn-manage__foot">
      <span class="mn-set__note" data-testid="manage-note">{{ isShelf ? '地图库用于收藏与跨战役复用，放入战役后可独立编辑，不影响地图库。' : '本战役地图独立保存，修改不会影响地图库或其他战役。' }}</span>
      <button class="trpg-btn" type="button" :disabled="ro" :title="ro ? READ_ONLY_TIP : undefined" data-testid="manage-add" @click="footAdd"><Icon name="plus" :size="14" />{{ isShelf ? '导入到地图库…' : '添加地图…' }}</button>
      <button v-if="!inline" class="trpg-btn trpg-btn--primary" type="button" data-testid="manage-close" @click="close">关闭</button>
    </div>
  </div>
</template>
