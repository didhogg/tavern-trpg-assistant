<script setup lang="ts">
// D05 左栏「地图」树（设计 §5.2 / C1 / C2 / a5fe6510 M2）：集 → 递归地图 → 层级，裁剪到层级。
// 行：[展开箭头] [⋮⋮ 拖柄] [!] 图标 名称 标签/份数 [⋯]。拖放三分区、触屏禁用拖放（走 [⋯] 等价操作）、0 卡死兜底、搜索高亮在这里。
import { computed, nextTick, ref, watch } from 'vue'
import { levelsOf, type SceneData } from '../../core/map/data'
import { levelLine, sceneSecondary } from '../../core/map/row-info'
import { breadcrumbOf } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import IssuePopover from '../kit/IssuePopover.vue'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import DragGhost from './DragGhost.vue'
import { useSpaceOps } from './space-ops'
import { useTreeDrag } from './tree-drag'
import { useMapNav } from './nav'
import { openSettings } from './open-settings'
import { ancestorsOf, defaultOpenAtlas, indentOf, LOOSE_ID, treeRows, type TreeRow } from './tree-model'
import { openLevelOp, openMergeVersion, openMoveAtlas } from './tree-dialogs'
import { closedScene, initialised, openAtlas, showScene, toggleAtlas, toggleScene } from './tree-state'
import { useTreeIssues } from './tree-issues'
import { useSpaceMenus } from './space-menus'

const props = defineProps<{ query: string }>()
const emit = defineEmits<{ picked: []; clear: [] }>()
const map = useMapStore()
const nav = useMapNav()
const { levelIssues, sceneIssues } = useTreeIssues()
const menus = useSpaceMenus()
const root = ref<HTMLElement | null>(null)

/** 地图集编号 → 里面的图（未归类 = LOOSE_ID）。 */
const byAtlas = computed(() => { const m = new Map<string, readonly SceneData[]>(); for (const a of map.atlasList) m.set(a._id, map.scenesOf(a._id)); m.set(LOOSE_ID, map.loose); return m })
const sceneById = (id: string): SceneData | undefined => map.scenes.find((s) => s._id === id)
/** 统一的灰字（设计 §5.4 M1，六处地图行共用一个算法 core/map/row-info.ts）。 */
function secondaryOf(sceneId: string): string { const s = sceneById(sceneId); return s ? sceneSecondary(s) : '' }
function levelDetail(sceneId: string, levelId: string): string {
  const l = levelsOf(sceneById(sceneId) ?? ({ _id: '', name: '' } as SceneData)).find((x) => x._id === levelId)
  if (!l) return ''
  const ln = levelLine(l, 0)
  return [ln.title.slice(l.name.length).trim(), ln.detail].filter(Boolean).join(' · ')
}
const atlasOfId = (id: string): string => { for (const [a, list] of byAtlas.value) if (list.some((s) => s._id === id)) return a; return LOOSE_ID }

if (!initialised.value) { openAtlas.value = defaultOpenAtlas(map.atlasId); initialised.value = true }
const match = computed(() => map.treeMatch(props.query))
const rows = computed<TreeRow[]>(() => treeRows({ atlases: map.atlasList.map((a) => ({ id: a._id, name: a.name })), scenes: byAtlas.value, levelsOf, openAtlas: openAtlas.value, closedScene: closedScene.value, match: match.value, order: map.sceneOrder }))
const noMatch = computed(() => !!match.value && match.value.keep.size === 0)
const factsOf = (id: string) => map.rowFacts(id)
const tagOf = (id: string): { text: string; tip: string } | null => { const st = factsOf(id)?.state; return st === 'blank' ? { text: '空白', tip: '空白图：还没有底图或数据' } : st === 'data' ? { text: '仅数据', tip: '只有数据，没有底图图片' } : null }

// 当前图变了（搜索跳转、历史后退…）：把它所在的集和上级链展开，并滚到可见
watch(() => map.current?._id, async (id) => {
  const s = id ? sceneById(id) : null
  if (!s) return
  showScene(atlasOfId(s._id), ancestorsOf(byAtlas.value.get(atlasOfId(s._id)) ?? [], s._id))
  await nextTick()
  root.value?.querySelector('[data-current="true"]')?.scrollIntoView({ block: 'nearest' })
}, { immediate: true, flush: 'post' })

// ───────── 行操作 ─────────
function pickScene(id: string): void { if (nav.go({ scene: id }, 'tree')) emit('picked') }
function pickLevel(scene: string, level: string): void { if (nav.go({ scene, level }, 'tree')) emit('picked') }
/** 集 / 图的 [⋯] 菜单和执行与地图管理共用（space-menus.ts，设计 §5.4 行尾菜单统一表）。 */
const atlasMenu = (r: Extract<TreeRow, { kind: 'atlas' }>): MenuItem[] => menus.atlasMenu(r.id, false)
const sceneMenu = (r: Extract<TreeRow, { kind: 'scene' }>): MenuItem[] => menus.sceneMenu(r.id, false)
function levelMenu(r: Extract<TreeRow, { kind: 'level' }>): MenuItem[] {
  return menus.levelMenuItems(r.scene, r.id)
}
function onMenu(key: string): void {
  const [op, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)]
  if (op === 'settings-level') { const [sc, lv] = id.split('|'); openSettings({ scene: sc!, level: lv!, tab: 'files' }); return }
  if (op === 'merge-into') { if (map.readOnly) return; const [sc, from, into] = id.split('|'); openMergeVersion(sc!, from!, into!); return }
  if (op === 'merge') return
  menus.run(key, () => emit('picked'))
}
const pathTip = (r: Extract<TreeRow, { kind: 'scene' }>): string => (r.depth > 4 ? breadcrumbOf(byAtlas.value.get(r.atlas) ?? [], r.id).map((s) => s.name).join(' › ') : r.name)

// ───────── 拖放（设计 C2 / M2-3 / M2-6，P8-4 A2）：和地图管理树共用 tree-drag.ts ─────────
const ops = useSpaceOps(false)
const dnd = useTreeDrag({
  root, ops, shelf: false,
  scenesOf: (a) => byAtlas.value.get(a) ?? [],
  atlases: () => map.atlasList.map((a) => ({ id: a._id, name: a.name })),
  searching: () => !!props.query.trim(),
  sceneName: (id) => sceneById(id)?.name ?? '',
  levelsOf: (sc) => levelsOf(sceneById(sc) ?? ({ _id: '', name: '' } as SceneData)).map((l) => ({ id: l._id, name: l.name })),
  reveal: (atlas, parent) => showScene(atlas, parent ? [parent] : []),
  autoOpen: (kind, id, atlas) => { if (kind === 'scene') { if (closedScene.value.has(id)) toggleScene(id) } else if (!openAtlas.value.has(atlas)) toggleAtlas(atlas) },
  openMoveAtlas: (scene, target) => openMoveAtlas(scene, false, target),
  openMoveLevel: (scene, level, target) => openLevelOp('move', scene, level, target),
  orderLevels: (scene, ids) => map.orderLevels(scene, ids),
})
const { drag, dropClass } = dnd
const hint = computed(() => dnd.hint())
// 每行左边先留一条放拖动柄的窄边（--mn-gut），展开箭头和图标从它右边开始，不会和拖动柄叠在一起；触屏没有拖动柄，窄边为 0
const rowStyle = (depth: number) => ({ paddingLeft: `calc(var(--mn-gut, 14px) + ${4 + indentOf(depth) * 12}px)`, '--mn-line-x': `calc(var(--mn-gut, 14px) + ${4 + indentOf(depth) * 12 + 16}px)` })
</script>

<template>
  <div ref="root" class="mn-tree" :class="{ 'is-dragging': drag?.live, 'is-bad': dnd.bad() }" role="tree" data-testid="map-tree">
    <div v-if="noMatch" class="mn-tree__none" data-testid="map-tree-none">
      <p>没有找到匹配地图</p>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-tree-clear" @click="emit('clear')">清除搜索</button>
    </div>
    <template v-for="r in rows" :key="r.key">
      <!-- 集行 -->
      <div v-if="r.kind === 'atlas'" class="mn-tree__row is-atlas" :class="[dropClass(r.key), { 'is-sel': map.atlasId === r.id, 'is-src': drag?.live && drag.src.kind === 'atlas' && drag.src.id === r.id }]" role="treeitem" :aria-expanded="r.open" :data-row-key="r.key" data-row-kind="atlas" :data-row-id="r.id" :data-row-atlas="r.id" :data-row-open="r.open" :data-testid="`map-atlas-${r.id}`" :style="rowStyle(0)">
        <button v-if="!map.readOnly && !r.loose" class="mn-tree__grip" type="button" tabindex="-1" aria-label="拖动调整地图集的先后" title="拖动调整地图集的先后" :data-testid="`map-atlas-grip-${r.id}`" @pointerdown="dnd.beginAtlas($event, r)"><Icon name="dots-six-vertical" :size="14" /></button>
        <button class="mn-tree__main" type="button" :title="r.name" :data-testid="`map-atlas-main-${r.id}`" @click="toggleAtlas(r.id)">
          <Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" class="mn-tree__caret" /><Icon name="folder-simple" :size="16" />
          <span class="mn-tree__name">{{ r.name }}</span><em class="mn-tree__meta" data-testid="map-atlas-count">{{ r.count }}图</em><em v-if="map.atlasId === r.id && !r.loose" class="mn-left__tag is-cur">当前</em>
        </button>
        <MoreMenu v-if="!r.loose" :label="r.name" :items="atlasMenu(r)" :testid="`map-atlas-menu-${r.id}`" @select="onMenu" />
      </div>
      <!-- 空地图集提示 -->
      <p v-else-if="r.kind === 'empty'" class="mn-tree__empty" :class="dropClass(`a:${r.atlas}`)" :data-row-key="`a:${r.atlas}`" data-row-kind="atlas" :data-row-id="r.atlas" :data-row-atlas="r.atlas" data-row-open="true" data-testid="map-atlas-empty">这个地图集里还没有地图</p>
      <!-- 地图行 -->
      <div v-else-if="r.kind === 'scene'" class="mn-tree__row is-scene" :class="[dropClass(r.key), { 'is-cur': map.current?._id === r.id, 'is-dim': r.dim, 'is-src': drag?.live && drag.src.kind === 'scene' && drag.src.id === r.id, 'is-deep': r.depth > 4 }]" role="treeitem" :aria-expanded="r.expandable ? r.open : undefined" :aria-current="map.current?._id === r.id ? 'true' : undefined" :data-current="map.current?._id === r.id" :data-row-key="r.key" data-row-kind="scene" :data-row-id="r.id" :data-row-atlas="r.atlas" :data-row-open="r.open" :data-row-expandable="r.expandable" :data-testid="`map-row-${r.id}`" :style="rowStyle(r.depth)">
        <button v-if="r.expandable" class="mn-tree__tog" type="button" :aria-label="r.open ? '收起' : '展开'" :data-testid="`map-tog-${r.id}`" @click="toggleScene(r.id)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button><span v-else class="mn-tree__tog is-blank" />
        <button v-if="!map.readOnly" class="mn-tree__grip" type="button" tabindex="-1" aria-label="拖动调整位置" title="拖动调整位置" :data-testid="`map-grip-${r.id}`" @pointerdown="dnd.beginScene($event, r, factsOf(r.id)?.state === 'data' ? 'stack' : 'map-trifold')"><Icon name="dots-six-vertical" :size="14" /></button>
        <IssuePopover v-if="sceneIssues(r.id, levelsOf(sceneById(r.id)!)).length" :title="r.name" :issues="sceneIssues(r.id, levelsOf(sceneById(r.id)!))" :test-id="`map-issue-${r.id}`" :size="13" />
        <button class="mn-tree__main" type="button" :title="pathTip(r)" :data-testid="`map-main-${r.id}`" @click="pickScene(r.id)">
          <Icon :name="factsOf(r.id)?.state === 'data' ? 'stack' : 'map-trifold'" :size="16" />
          <span class="mn-tree__name" :class="{ 'is-hit': r.hit }">{{ r.name }}</span>
          <em v-if="tagOf(r.id)" class="mn-left__tag" :title="tagOf(r.id)!.tip" data-testid="map-tag-state">{{ tagOf(r.id)!.text }}</em>
          <em v-if="secondaryOf(r.id)" class="mn-tree__meta mn-tree__sub" :title="secondaryOf(r.id)" :data-testid="`map-sub-${r.id}`">{{ secondaryOf(r.id) }}</em>
        </button>
        <MoreMenu :label="r.name" :items="sceneMenu(r)" :testid="`map-menu-${r.id}`" @select="onMenu" />
      </div>
      <!-- 层级行（1B 不渲染 [⋯]） -->
      <div v-else class="mn-tree__row is-level" :class="[dropClass(r.key), { 'is-cur': map.current?._id === r.scene && map.level?._id === r.id, 'is-src': drag?.live && drag.src.kind === 'level' && drag.src.id === r.id }]" role="treeitem" :aria-current="map.current?._id === r.scene && map.level?._id === r.id ? 'true' : undefined" :data-row-key="r.key" data-row-kind="level" :data-row-id="r.id" :data-row-scene="r.scene" :data-testid="`map-level-${r.id}`" :style="rowStyle(r.depth)">
        <span class="mn-tree__tog is-blank" />
        <button v-if="!map.readOnly" class="mn-tree__grip" type="button" tabindex="-1" aria-label="拖动调整楼层高低，或拖到别的地图上搬过去" title="拖动调整楼层高低，或拖到别的地图上搬过去" :data-testid="`map-level-grip-${r.id}`" @pointerdown="dnd.beginLevel($event, r)"><Icon name="dots-six-vertical" :size="14" /></button>
        <IssuePopover v-if="levelIssues(r.scene, r.id, r.name).length" :title="r.name" :issues="levelIssues(r.scene, r.id, r.name)" :test-id="`map-issue-level-${r.id}`" :size="13" />
        <button class="mn-tree__main" type="button" :title="r.name" :data-testid="`map-level-main-${r.id}`" @click="pickLevel(r.scene, r.id)">
          <Icon name="stack" :size="14" /><span class="mn-tree__name">{{ r.name }}</span>
          <em v-if="levelDetail(r.scene, r.id)" class="mn-tree__ver mn-tree__sub" :title="levelDetail(r.scene, r.id)" :data-testid="`map-ver-${r.id}`">{{ levelDetail(r.scene, r.id) }}</em>
          <i v-if="map.current?._id === r.scene && map.level?._id === r.id" class="mn-tree__dot" aria-hidden="true" />
        </button>
        <button v-if="factsOf(r.scene)?.levels.get(r.id)" class="mn-tree__meta mn-tree__share" type="button" title="查看这一层的文件与数据" :data-testid="`map-level-share-${r.id}`" @click="openSettings({ scene: r.scene, level: r.id, tab: 'files' })">{{ factsOf(r.scene)!.levels.get(r.id) }}份</button>
        <MoreMenu :label="`${r.name} 的更多操作`" :items="levelMenu(r)" :testid="`map-level-menu-${r.id}`" @select="onMenu" />
      </div>
    </template>
    <DragGhost :drag="drag" :hint="hint" />
  </div>
</template>
