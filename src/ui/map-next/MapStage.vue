<script setup lang="ts">
import { useToastStore } from '../../stores/toast'
import { SNAP_NEED_GRID } from './texts'
import EnvPanel from './EnvPanel.vue'
import { lightBlocked, lightKey, lightPrefs } from './local-prefs'
// 中央画布区（设计 D01、D04、D07、D28）。画布控件一个不少：工具丸、缩放柱、比例胶囊、[◎] 永远在原位，没有底图 / 没有地图时灰禁。
//   none  = C1 战役完全没有地图 → 可点主方框「添加地图」
//   blank = C5 空白图 → 静默方框「这张地图还没有底图」
//   base  = 有底图 / 仅数据 / 暂不可绘 → 画布宿主（图片、矢量、C9 提示卡），楼层条（≥2 层）与顶左轻条
import { computed, ref, watchEffect , watch } from 'vue'
import { baseOf } from '../../core/map/base'
import { levelBelowOf, lowerLevelsOf } from '../../core/map/floor-height'
import { versionsOf } from '../../core/map/versions'
import { gridOf } from '../../core/map/grid'
import { useMapStore } from '../../stores/map'
import { usePickStore } from '../../stores/pick'
import Icon from '../kit/Icon.vue'
import MapCanvas from './MapCanvas.vue'
import { armed } from './token/placing'
import MapCard from './MapCard.vue'
import MapFloorStrip from './MapFloorStrip.vue'
import MapNotices from './MapNotices.vue'
import AlignGuideBar from './AlignGuideBar.vue'
import ActionPickBar from './ActionPickBar.vue'
import PickMapBar from './PickMapBar.vue'
import { useMapNav } from './nav'
import MapToolPill from './MapToolPill.vue'
import VersionMenu from './VersionMenu.vue'
import ToolBench from './ToolBench.vue'
import TokenBench from './token/TokenBench.vue'
import TemplateBench from './TemplateBench.vue'
import { useActionMapPickStore } from '../../stores/action-map-pick'
import { useTemplateTool } from './template-tool'
import { useMapTokensStore } from '../../stores/map-tokens'
import { useMapTools } from './tools'
import { scaleText, type ScaleKind, type Tier, BREAK_SCALE_SHORT } from './layout'
import { openAddMap } from './add-map'
import { openSettings } from './open-settings'
import { ADD_BASE, ADD_BASE_SUB, ADD_MAP, ADD_MAP_SUB, LOCATE_TIP, NO_BASE_TIP, READ_ONLY_LINES, READ_ONLY_TIP } from './texts'

const props = defineProps<{ tier: Tier; width: number; mode: 'none' | 'blank' | 'base'; toolCollapsed: boolean }>()
defineEmits<{ toggleTools: [] }>()
const map = useMapStore(), pick = usePickStore()
const nav = useMapNav()
const tools = useMapTools()
const tokens = useMapTokensStore()
const tpl = useTemplateTool()
const actPick = useActionMapPickStore()
const canvasOn = computed(() => props.mode === 'base' && !!map.current && !!map.level)
const canvas = ref<InstanceType<typeof MapCanvas> | null>(null)
const phase = ref<'loading' | 'ready' | 'file-missing' | 'net-failed' | 'unsupported'>('loading')
const zoom = ref({ factor: 1, canIn: false, canOut: false })
// 空白图上要画图、画墙、放棋子时临时铺画布；画布收起时状态回到“读取中”，下次装好再算就绪
watchEffect(() => { map.canvasWanted = tools.active === 'draw' || !!armed.value })
watch(canvasOn, (on) => { if (!on) phase.value = 'loading' })
const hasVec = computed(() => { const i = map.featureItems; return i.regions.length + i.streets.length + i.markers.length > 0 })
/** 视口可缩放：底图就绪 / 仅数据矢量已居中 / 底图失败但画布仍有可画要素。 */
/** 当前层有 ≥2 个层级版本：右下出版本胶囊（D08-V）。 */
const hasVersions = computed(() => !!map.level && versionsOf(map.level).length >= 2)
const viewportReady = computed(() => canvasOn.value && ((phase.value === 'ready' && (hasVec.value || (!!map.level && (map.base.kind === 'image' || map.basesOn(map.current!._id, map.level._id).length > 0 || map.sceneTiles.length > 0)))) || ((phase.value === 'file-missing' || phase.value === 'net-failed') && hasVec.value)))
const noBase = computed(() => props.mode !== 'base')
/** C5 整张图空白 / C6 多层图里这一层空白：C6 的标题写层级名，设计 D04。 */
const multi = computed(() => map.levels.length >= 2 && !!map.level)
const blankTitle = computed(() => (multi.value ? `为「${map.level!.name ?? ''}」添加底图或数据` : ADD_BASE))
const blankSub = computed(() => (multi.value ? '也可以从右下切到其他层级' : ADD_BASE_SUB))

const scaleKind = computed<ScaleKind>(() => {
  if (props.mode !== 'base') return { kind: 'none' }
  if (phase.value === 'unsupported' && !hasVec.value) return { kind: 'unsupported' }
  const g = map.current ? gridOf(map.current) : null
  if (g?.calibrated) return { kind: 'grid', label: `${g.distance}${g.units}/格` }
  return map.level && baseOf(map.level).kind === 'canvas' ? { kind: 'no-ratio' } : { kind: 'uncalibrated' }
})
watchEffect(() => tools.setEnv({ mode: props.mode, phase: phase.value, viewportReady: viewportReady.value, hasVector: hasVec.value, canvasW: props.width, narrow: props.tier === 'narrow' }))
/** 已校准的方格网格才有显隐可切（网格线只画方格）；没有就不出现这一段。 */
const gridSeg = computed(() => { const g = map.current ? gridOf(map.current) : null; return !!g && g.calibrated && g.type !== 0 })
const blocked = computed(() => lightBlocked(map.current?._id ?? ''))
const lit = computed(() => canvasOn.value && !!map.sceneObjects.lighting)
const which = computed(() => lightKey(map.sceneObjects.lighting)), shining = computed(() => lightPrefs[which.value] && !blocked.value)
const lightHint = computed(() => blocked.value || (shining.value ? '关掉光影' : which.value === 'baked' ? '这张图已经画好了光影。打开会再叠一层，画面会更暗。' : '打开光影'))
const gridLink = computed(() => !tools.active && tools.availability('grid').ok)
const scale = computed(() => scaleText(viewportReady.value ? zoom.value.factor : null, scaleKind.value, props.width))
const toasts = useToastStore()
const floorLower = computed(() => (map.current && map.level ? lowerLevelsOf(map.current, map.level._id).map((x) => String(x._id ?? '')) : []))
const floorBelow = computed(() => (map.current && map.level ? levelBelowOf(map.current, map.level._id) : []))
async function toggleFloorBelow(lowerId: string): Promise<void> {
  if (!map.current || !map.level || map.readOnly) return
  const cur = new Set(floorBelow.value)
  if (cur.has(lowerId)) cur.delete(lowerId); else cur.add(lowerId)
  try { await map.setLevelBelow(map.current._id, map.level._id, [...cur]) } catch (e) { toasts.error(`没改成：${e instanceof Error ? e.message : String(e)}`) }
}
const snapHint = computed(() => (!tools.snapAvail ? SNAP_NEED_GRID : tools.snapOn ? '吸附网格已开（按住 Alt 临时放开）' : '吸附网格已关（按住 Alt 临时吸上）'))
/** 没校准网格时开不起来：说清为什么，直接给对齐网格的入口。 */
function toggleSnap(): void {
  if (tools.snapAvail) { tools.toggleSnap(); return }
  toasts.push('info', SNAP_NEED_GRID, tools.availability('grid').ok ? { actions: [{ label: '对齐网格', run: () => tools.select('grid') }] } : undefined)
}
const short = computed(() => props.width < BREAK_SCALE_SHORT)
const zoomBtns = computed(() => [
  { icon: 'plus', label: '放大', on: viewportReady.value && zoom.value.canIn, run: () => canvas.value?.zoomIn() },
  { icon: 'minus', label: '缩小', on: viewportReady.value && zoom.value.canOut, run: () => canvas.value?.zoomOut() },
  { icon: 'corners-out', label: '适应窗口', on: viewportReady.value, run: () => canvas.value?.fit() },
])
</script>

<template>
  <div class="mn-stage" data-testid="map-stage" :data-mode="mode" :data-picking="pick.onMap || undefined" :data-bench="tier === 'narrow' && tools.active && tools.benchOpen ? 'float' : undefined">
    <div v-if="mode !== 'base'" class="mn-stage__center">
      <template v-if="mode === 'none'">
        <MapCard icon="map-trifold" :title="ADD_MAP" :sub="ADD_MAP_SUB" :disabled="map.readOnly" :reason="READ_ONLY_TIP" testid="map-card-add" @pick="openAddMap()" />
        <p v-if="map.readOnly" class="mn-lock" data-testid="map-readonly-note"><Icon name="lock" :size="14" /><span><span v-for="s in READ_ONLY_LINES" :key="s" class="mn-lock__s">{{ s }}</span></span></p>
      </template>
      <template v-else>
        <MapCard icon="upload-simple" :title="blankTitle" :sub="blankSub" :disabled="map.readOnly || !map.current" :reason="READ_ONLY_TIP" testid="map-blank-hint" @pick="map.current && openAddMap({ scene: map.current._id, level: map.level?._id ?? null })" />
        <button v-if="map.current" class="mn-stage__link" type="button" data-testid="map-blank-settings" @click="openSettings({ scene: map.current._id, level: map.level?._id ?? null })">或在地图设置中管理</button>
        <p v-if="map.readOnly" class="mn-lock" data-testid="map-readonly-note"><Icon name="lock" :size="14" /><span><span v-for="s in READ_ONLY_LINES" :key="s" class="mn-lock__s">{{ s }}</span></span></p>
      </template>
    </div>
    <MapCanvas v-if="canvasOn && map.current && map.level" :key="map.current._id" ref="canvas" :scene="map.current" :level="map.level" @zoom="zoom = $event" @phase="phase = $event" />
    <!-- 正在图上挑：顶上是挑选条，工具都用不了，整个收起；挑完、取消照原来开着或收着 -->
    <MapToolPill v-if="!pick.onMap" :collapsed="toolCollapsed" :narrow="tier === 'narrow'" @toggle="$emit('toggleTools')" />
    <MapNotices v-if="canvasOn" />
    <AlignGuideBar />
    <PickMapBar v-if="pick.onMap" />
    <ActionPickBar />
    <div class="mn-zoom" data-testid="map-zoom">
      <button v-for="z in zoomBtns" :key="z.label" class="mn-zoom__btn" type="button" :disabled="!z.on" :title="noBase ? NO_BASE_TIP : z.label" :aria-label="z.label" :data-testid="`map-zoom-${z.icon}`" @click="z.run()"><Icon :name="z.icon" :size="16" /></button>
    </div>
    <div v-if="canvasOn && map.level && (map.levels.length >= 2 || hasVersions)" class="mn-dock" data-testid="map-dock">
      <VersionMenu v-if="hasVersions" variant="pill" />
      <MapFloorStrip v-if="map.levels.length >= 2" :levels="map.levels" :current="map.level._id" :lower="floorLower" :below="floorBelow" :readonly="map.readOnly" @pick="nav.go({ scene: map.current!._id, level: $event }, 'floor')" @toggle-below="toggleFloorBelow" />
    </div>
    <div class="mn-scalebar">
      <div class="mn-scale" :class="{ 'is-short': short, 'is-link': gridLink, 'is-joined': canvasOn }" :role="gridLink ? 'button' : undefined" :tabindex="gridLink ? 0 : undefined" :title="gridLink ? '对齐网格（G）' : undefined" data-testid="map-scale" @click="gridLink && tools.select('grid')" @keydown.enter="gridLink && tools.select('grid')"><span>{{ scale }}</span></div>
      <template v-if="canvasOn">
        <button class="mn-scale__grid" :class="{ 'is-on': tools.snapOn, 'is-dim': !tools.snapAvail }" type="button" :aria-pressed="tools.snapOn" :title="snapHint" aria-label="吸附网格" data-testid="map-snap-toggle" @click="toggleSnap"><Icon name="magnet" :size="14" /></button>
      </template>
      <button v-if="gridSeg" class="mn-scale__grid" :class="{ 'is-on': tools.gridShown }" type="button" :aria-pressed="tools.gridShown" :title="tools.gridShown ? '隐藏网格' : '显示网格'" :aria-label="tools.gridShown ? '隐藏网格' : '显示网格'" data-testid="map-grid-toggle" @click="tools.setGridShown(!tools.gridShown)"><Icon name="grid-four" :size="14" /></button>
      <button v-if="lit" class="mn-scale__grid mn-scale__light" :class="{ 'is-on': shining }" type="button" :disabled="!!blocked" :aria-pressed="shining" :title="lightHint" :aria-label="shining ? '关掉光影' : '打开光影'" data-testid="map-light-toggle" @click="lightPrefs[which] = !lightPrefs[which]"><Icon name="circle-half" :size="14" /></button>
      <EnvPanel v-if="lit" />
    </div>
    <ToolBench v-if="tier === 'narrow' && tools.active && tools.benchOpen" float :main-h="0" />
    <TokenBench v-else-if="tier === 'narrow' && !tools.active && !actPick.on && (tokens.selected || tokens.members.length >= 2)" float />
    <TemplateBench v-else-if="tier === 'narrow' && !tools.active && !actPick.on && tpl.selectedEntry" float />
    <button class="mn-locate" type="button" :disabled="noBase || !map.partyMarker" :title="noBase ? NO_BASE_TIP : map.partyMarker ? '居中到队伍' : LOCATE_TIP" aria-label="居中" data-testid="map-locate" @click="map.locateParty()"><Icon name="crosshair-simple" :size="18" /></button>
  </div>
</template>
