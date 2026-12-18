<script setup lang="ts">
// 地图管理 / 地图库 / 未开战役地图库页 / 添加工作台「从地图库选取」/ 导出勾选树共用的一棵树（设计 §5.4 M1，规则 1）：
//   集 → 地图（子地图排在同棵树下）→ 整图共用 + 各楼层 → 文件。灰字、楼层行、文件行的写法全部来自 core/map/row-info.ts 与 entry-text.ts，
//   和左栏树同一个算法；这里只排版。manage = 行尾主操作 + [⋯]；select = 行首勾选（勾父带子、集头半选）。
//   窄屏 <440px（容器宽）：行上只留 [⋯]，主操作进菜单第一项由调用方给，灰字降到第二行，行高 ≥ 44px。
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import DragGhost from './DragGhost.vue'
import { openMoveAtlas } from './tree-dialogs'
import { useSpaceOps, type SpaceOps } from './space-ops'
import { useTreeDrag } from './tree-drag'
import { levelsOf, type SceneData } from '../../core/map/data'
import { levelLine, sceneSecondary } from '../../core/map/row-info'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import IssuePopover, { type Issue } from '../kit/IssuePopover.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import { countText, formatName, roleName, stateText } from './entry-text'
import type { MapSpace } from './manage-space'
import { checkOf, manageRows, toggleAtlas, toggleScene, type ManageRow } from './manage-rows'
import { LOOSE_ID } from './tree-model'
import { treeMatches } from '../../core/map/tree-rows'

const props = withDefaults(defineProps<{
  space: MapSpace
  mode: 'manage' | 'select'
  query?: string
  selected?: ReadonlySet<string>
  /** 当前图（本战役管理里高亮）。 */
  currentId?: string | null
  /** 地图行的主按钮：{ label, disabled?, reason? }；不给 = 没有。 */
  mainOf?: (scene: SceneData) => { label: string; disabled?: boolean; reason?: string } | null
  atlasMainOf?: (atlas: string) => { label: string } | null
  menuOfScene?: (scene: SceneData) => MenuItem[]
  menuOfAtlas?: (atlas: string) => MenuItem[]
  menuOfLevel?: (scene: SceneData, level: string) => MenuItem[]
  /** 行尾小标（例「本战役已用」）。 */
  tagOf?: (scene: SceneData) => string
  /** 楼层行是否有 [预览]（地图库只读预览）。 */
  previewable?: boolean
  /** 异常（M7 / C1）：有 = 前置 [!]，点开小窗写缺什么 + 直达修复 / [处理…]；和左栏树同一份。 */
  issuesOf?: (scene: SceneData) => Issue[]
  /** 默认展开的集（不给 = 全展开）。 */
  openAtlases?: ReadonlySet<string>
  /** 只到地图一级（导出勾选树）。 */
  scenesOnly?: boolean
}>(), { query: '', selected: () => new Set<string>(), currentId: null })
const emit = defineEmits<{
  open: [scene: string]
  main: [scene: string]
  'atlas-main': [atlas: string]
  menu: [key: string]
  preview: [scene: string, level: string]
  'update:selected': [value: Set<string>]
}>()

const map = useMapStore()
const root = ref<HTMLElement | null>(null)
// 拖动整理（P8-4 A2）：只在「管理」模式（勾选树不拖）；和左栏树同一个拖动引擎，地图库里只能整理顺序 / 上级 / 跨集，楼层行不能拖
// 本战役 / 地图库两个页签共用这棵树的同一个实例：每次动手时按当前 space 取对应的一套（不能在 setup 时定死）
const campOps = useSpaceOps(false), shelfOps = useSpaceOps(true)
const ops = new Proxy({} as SpaceOps, { get: (_t, k) => (props.space.kind === 'shelf' ? shelfOps : campOps)[k as keyof SpaceOps] })
const dnd = useTreeDrag({
  root, ops, shelf: props.space.kind === 'shelf',
  scenesOf: (a) => props.space.scenes.get(a) ?? [],
  atlases: () => props.space.atlases,
  searching: () => !!props.query?.trim(),
  sceneName: (id) => props.space.all.find((s) => s._id === id)?.name ?? '',
  levelsOf: () => [],
  autoOpen: (kind, id, atlas) => { if (kind === 'scene') { if (!openScene.value.has(id)) togScene(id) } else if (closedAtlas.value.has(atlas)) flipAtlas(atlas) },
  openMoveAtlas: (scene, target) => openMoveAtlas(scene, props.space.kind === 'shelf', target),
})
const { drag, dropClass } = dnd
const hint = computed(() => dnd.hint())
const canDrag = computed(() => props.mode === 'manage' && !map.readOnly && props.space.kind !== 'package')
const closedAtlas = ref(new Set<string>())
const openScene = ref(new Set<string>())
const openLevel = ref(new Set<string>())
const openAtlas = computed(() => new Set(props.space.atlases.map((a) => a.id).concat(props.space.scenes.has(LOOSE_ID) ? [LOOSE_ID] : []).filter((id) => (props.openAtlases ? props.openAtlases.has(id) : true) && !closedAtlas.value.has(id))))
const match = computed(() => treeMatches(props.space.all, props.query ?? ''))
const rows = computed(() => manageRows({ atlases: props.space.atlases, scenes: props.space.scenes, catalogOf: props.space.catalogOf, openAtlas: openAtlas.value, openScene: openScene.value, openLevel: openLevel.value, match: match.value, scenesOnly: !!props.scenesOnly, order: props.space.order }))
const sceneById = (id: string): SceneData | undefined => props.space.all.find((s) => s._id === id)
const togScene = (key: string): void => { const n = new Set(openScene.value); if (n.has(key)) n.delete(key); else n.add(key); openScene.value = n }
const togLevel = (key: string): void => { const n = new Set(openLevel.value); if (n.has(key)) n.delete(key); else n.add(key); openLevel.value = n }
function flipAtlas(id: string): void { const n = new Set(closedAtlas.value); if (n.has(id)) n.delete(id); else n.add(id); closedAtlas.value = n }
const atlasScenes = (id: string): readonly SceneData[] => props.space.scenes.get(id) ?? []
const atlasCheck = (id: string): ReturnType<typeof checkOf> => checkOf(props.selected, atlasScenes(id).map((s) => s._id))
function pickScene(id: string, on: boolean): void { emit('update:selected', toggleScene(props.selected, id, props.space.all, on)) }
function pickAtlas(id: string, on: boolean): void { emit('update:selected', toggleAtlas(props.selected, atlasScenes(id), on)) }
const stripes = (r: ManageRow): Record<string, string> => ({ '--mm-depth': String(Math.min(r.depth, 5)) })
const sub = (id: string): string => { const s = sceneById(id); return s ? sceneSecondary(s) : '' }
function levelText(scene: string, level: string, files: number): { title: string; detail: string } {
  const l = levelsOf(sceneById(scene) ?? ({ _id: '', name: '' } as SceneData)).find((x) => x._id === level)
  const ln = l ? levelLine(l, files) : { title: '', detail: '' }
  return { title: ln.title, detail: ln.detail }
}
</script>

<template>
  <div ref="root" class="mm-tree" :class="{ 'is-dragging': drag?.live, 'is-bad': dnd.bad() }" role="tree" :data-testid="`mm-tree-${space.kind}`" :data-mode="mode">
    <p v-if="match && !match.keep.size" class="mm-none" data-testid="mm-none">没有找到匹配地图</p>
    <template v-for="r in rows" :key="r.key">
      <!-- 集 -->
      <div v-if="r.kind === 'atlas'" class="mm-row is-atlas" :class="[dropClass(`a:${r.id}`), { 'is-src': drag?.live && drag.src.kind === 'atlas' && drag.src.id === r.id }]" role="treeitem" :aria-expanded="r.open" :data-row-key="`a:${r.id}`" data-row-kind="atlas" :data-row-id="r.id" :data-row-atlas="r.id" :data-row-open="r.open" :data-testid="`mm-atlas-${r.id}`">
        <button v-if="canDrag && !r.loose" class="mm-grip" type="button" tabindex="-1" aria-label="拖动调整地图集的先后" title="拖动调整地图集的先后" :data-testid="`mm-atlas-grip-${r.id}`" @pointerdown="dnd.beginAtlas($event, r)"><Icon name="dots-six-vertical" :size="14" /></button>
        <button class="mm-caret" type="button" :aria-label="r.open ? '收起' : '展开'" @click="flipAtlas(r.id)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button>
        <Checkbox v-if="mode === 'select'" :model-value="atlasCheck(r.id) === 'all'" :indeterminate="atlasCheck(r.id) === 'some'" :label="`选整个地图集 ${r.name}`" :data-testid="`mm-pick-atlas-${r.id}`" @update:model-value="pickAtlas(r.id, $event)" />
        <button class="mm-main" type="button" @click="flipAtlas(r.id)"><Icon name="folder-simple" :size="16" /><span class="mm-name">{{ r.name }}</span><em class="mm-meta">{{ r.count }}图</em></button>
        <button v-if="mode === 'manage' && atlasMainOf?.(r.id) && !r.loose" class="trpg-btn trpg-btn--small mm-act" type="button" :data-testid="`mm-atlas-main-${r.id}`" @click="emit('atlas-main', r.id)">{{ atlasMainOf(r.id)!.label }}</button>
        <MoreMenu v-if="mode === 'manage' && !r.loose && menuOfAtlas" :label="r.name" :items="menuOfAtlas(r.id)" :testid="`mm-atlas-menu-${r.id}`" @select="emit('menu', $event)" />
      </div>
      <p v-else-if="r.kind === 'empty'" class="mm-empty" :class="dropClass(`a:${r.atlas}`)" :data-row-key="`a:${r.atlas}`" data-row-kind="atlas" :data-row-id="r.atlas" :data-row-atlas="r.atlas" data-row-open="true" data-testid="mm-empty">这个地图集里还没有地图</p>
      <!-- 地图 -->
      <div v-else-if="r.kind === 'scene'" class="mm-row is-scene" :class="[dropClass(r.key), { 'is-cur': currentId === r.id, 'is-dim': r.dim, 'is-src': drag?.live && drag.src.kind === 'scene' && drag.src.id === r.id }]" role="treeitem" :aria-expanded="r.expandable ? r.open : undefined" :style="stripes(r)" :data-row-key="r.key" data-row-kind="scene" :data-row-id="r.id" :data-row-atlas="r.atlas" :data-row-open="r.open" :data-row-expandable="r.expandable" :data-testid="`mm-scene-${r.id}`">
        <button v-if="canDrag" class="mm-grip" type="button" tabindex="-1" aria-label="拖动调整位置" title="拖动调整位置" :data-testid="`mm-grip-${r.id}`" @pointerdown="dnd.beginScene($event, r)"><Icon name="dots-six-vertical" :size="14" /></button>
        <button v-if="r.expandable" class="mm-caret" type="button" :aria-label="r.open ? '收起' : '展开'" :data-testid="`mm-tog-${r.id}`" @click="togScene(r.id)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button>
        <span v-else class="mm-caret is-blank" />
        <Checkbox v-if="mode === 'select'" :model-value="selected.has(r.id)" :label="`选 ${r.name}`" :data-testid="`mm-pick-${r.id}`" @update:model-value="pickScene(r.id, $event)" />
        <IssuePopover v-if="issuesOf?.(sceneById(r.id)!).length" :title="r.name" :issues="issuesOf(sceneById(r.id)!)" :test-id="`mm-issue-${r.id}`" :size="13" />
        <button class="mm-main" type="button" :title="r.name" @click="mode === 'select' ? pickScene(r.id, !selected.has(r.id)) : emit('open', r.id)">
          <Icon name="map-trifold" :size="16" />
          <span class="mm-text"><span class="mm-name" :class="{ 'is-hit': r.hit }">{{ r.name }}</span><em v-if="sub(r.id)" class="mm-sub" :data-testid="`mm-sub-${r.id}`">{{ sub(r.id) }}</em></span>
          <em v-if="tagOf?.(sceneById(r.id)!)" class="mm-tag" :data-testid="`mm-tag-${r.id}`">{{ tagOf(sceneById(r.id)!) }}</em>
        </button>
        <template v-if="mode === 'manage'">
          <button v-if="mainOf?.(sceneById(r.id)!)" class="trpg-btn trpg-btn--small mm-act" type="button" :disabled="mainOf(sceneById(r.id)!)!.disabled" :title="mainOf(sceneById(r.id)!)!.reason" :data-testid="`mm-main-${r.id}`" @click="emit('main', r.id)">{{ mainOf(sceneById(r.id)!)!.label }}</button>
          <MoreMenu v-if="menuOfScene" :label="r.name" :items="menuOfScene(sceneById(r.id)!)" :testid="`mm-menu-${r.id}`" @select="emit('menu', $event)" />
        </template>
      </div>
      <!-- 整图共用 -->
      <div v-else-if="r.kind === 'shared'" class="mm-row is-shared" :style="stripes(r)" :data-testid="`mm-shared-${r.scene}`">
        <button class="mm-caret" type="button" @click="togLevel(`${r.scene}:`)"><Icon :name="openLevel.has(`${r.scene}:`) ? 'caret-down' : 'caret-right'" :size="12" /></button>
        <span class="mm-main is-plain"><Icon name="table" :size="14" /><span class="mm-text"><span class="mm-name">整图共用</span></span><em class="mm-meta">{{ r.entries.length }}份</em></span>
      </div>
      <!-- 楼层 -->
      <div v-else-if="r.kind === 'level'" class="mm-row is-level" :style="stripes(r)" :data-testid="`mm-level-${r.scene}-${r.id}`">
        <button v-if="r.entries.length" class="mm-caret" type="button" :aria-label="r.open ? '收起' : '展开'" @click="togLevel(`${r.scene}:${r.id}`)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button>
        <span v-else class="mm-caret is-blank" />
        <span class="mm-main is-plain"><Icon name="stack" :size="14" />
          <span class="mm-text"><span class="mm-name" :data-testid="`mm-level-title-${r.scene}-${r.id}`">{{ levelText(r.scene, r.id, r.entries.length).title }}</span><em v-if="levelText(r.scene, r.id, r.entries.length).detail" class="mm-sub" :data-testid="`mm-level-detail-${r.scene}-${r.id}`">{{ levelText(r.scene, r.id, r.entries.length).detail }}</em></span>
          <em class="mm-meta">{{ r.entries.length }}份</em>
        </span>
        <button v-if="previewable" class="trpg-btn trpg-btn--small mm-act" type="button" :data-testid="`mm-preview-${r.scene}-${r.id}`" @click="emit('preview', r.scene, r.id)">预览底图</button>
        <MoreMenu v-if="mode === 'manage' && menuOfLevel && menuOfLevel(sceneById(r.scene)!, r.id).length" :label="r.name" :items="menuOfLevel(sceneById(r.scene)!, r.id)" :testid="`mm-level-menu-${r.scene}-${r.id}`" @select="emit('menu', $event)" />
      </div>
      <!-- 文件 -->
      <div v-else class="mm-row is-file" :style="stripes(r)" :data-testid="`mm-file-${r.entry.key}`">
        <span class="mm-caret is-blank" />
        <span class="mm-main is-plain"><Icon :name="r.entry.role === 'data' ? 'table' : 'image'" :size="14" />
          <span class="mm-text"><span class="mm-name" :title="r.entry.name">{{ r.entry.name }}</span><em class="mm-sub">{{ r.level === null || r.entry.role === 'data' ? (r.entry.version ? roleName(r.entry) : `数据 · 各版本共用`) : roleName(r.entry) }} · {{ formatName(r.entry) }}{{ countText(r.entry) ? ` · ${countText(r.entry)}` : '' }}</em></span>
          <em v-if="stateText(r.entry)" class="mm-tag is-bad">{{ stateText(r.entry) }}</em>
        </span>
      </div>
    </template>
    <DragGhost :drag="drag" :hint="hint" />
  </div>
</template>
