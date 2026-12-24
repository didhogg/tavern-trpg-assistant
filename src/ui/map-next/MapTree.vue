<script setup lang="ts">
// 左栏【地图】（设计 D05、稿 §5.8）：地图集 › 章节 › 地图 › 楼层。画、点、键盘、拖都在 kit/tree/TreeView.vue，怎么整理在 use-map-tree.ts；这里只管点了去哪、行上多画什么。
import { computed, nextTick, watch } from 'vue'
import { levelsOf, type SceneData } from '../../core/map/data'
import type { TargetRef } from '../../core/map/refs'
import { sceneSecondary } from '../../core/map/row-info'
import { useCampaignStore } from '../../stores/campaign'
import { useMapStore } from '../../stores/map'
import IssuePopover, { type Issue } from '../kit/IssuePopover.vue'
import TreeTop from '../kit/tree/TreeTop.vue'
import TreeView from '../kit/tree/TreeView.vue'
import { openAddMap } from './add-map'
import { useCampaignSpace } from './manage-space'
import MissingMapRows from './MissingMapRows.vue'
import { usePickOnMap } from './map-pick'
import { useMapNav } from './nav'
import { openSettings } from './open-settings'
import { NO_MAPS, READ_ONLY_TIP } from './texts'
import { useTreeIssues } from './tree-issues'
import { LOOSE_ID, type MapNode } from './tree-model'
import { firstAtlas, mapFolds, resetFor } from './tree-state'
import { useFloorHint, useMapTree, type Row } from './use-map-tree'

const emit = defineEmits<{ picked: [] }>()
const query = defineModel<string>('query', { required: true })
const map = useMapStore(), nav = useMapNav(), picks = usePickOnMap(), space = useCampaignSpace(), { levelIssues, sceneIssues } = useTreeIssues()
resetFor(useCampaignStore().owner?.ownerKey ?? '')
firstAtlas.value ??= map.atlasId ?? LOOSE_ID

const byId = computed(() => new Map(map.scenes.map((s) => [s._id, s]))), sceneOf = (n: MapNode): SceneData | undefined => byId.value.get(n.kind === 'scene' ? n.id : n.scene ?? ''), floorHint = useFloorHint(() => space.value)
const t = useMapTree({
  space: () => space.value, inside: () => 'floors', query, folds: mapFolds, first: (k) => !k.startsWith('a:') || k === `a:${firstAtlas.value}`, edits: () => true, close: () => emit('picked'),
  current: () => (map.current ? [`s:${map.current._id}`, ...(map.level ? [`l:${map.current._id}:${map.level._id}`] : [])] : []),
  icon: (n) => (n.kind === 'atlas' || n.kind === 'chapter' ? 'folder-simple' : n.kind === 'level' || (n.kind === 'scene' && map.rowFacts(n.id)?.state === 'data') ? 'stack' : n.kind === 'scene' ? 'map-trifold' : undefined),
  hint: (n) => { const s = sceneOf(n); return n.kind === 'level' ? floorHint(n) : n.kind === 'scene' && s ? sceneSecondary(s) : '' },
})
const { tree, rows, folds, drop, draft } = t
const TAGS = { blank: { text: '空白', tip: '空白图：还没有底图或数据' }, data: { text: '仅数据', tip: '只有数据，没有底图图片' } } as const
const tagOf = (r: Row): { text: string; tip: string } | null => { const st = r.kind === 'scene' ? map.rowFacts(r.node.id)?.state : null; return st === 'blank' || st === 'data' ? TAGS[st] : null }
const issuesOf = (r: Row): Issue[] => { const s = sceneOf(r.node); return !s ? [] : r.kind === 'scene' ? sceneIssues(s._id, levelsOf(s)) : r.kind === 'level' ? levelIssues(s._id, r.node.id, r.name) : [] }
const filesOf = (r: Row): number => (r.kind === 'level' ? map.rowFacts(r.node.scene!)?.levels.get(r.node.id) ?? 0 : 0)

/** 正在挑：每张图、每层楼右边有 [选]；点名字照旧是换过去看。 */
const targetOf = (r: Row): Extract<TargetRef, { kind: 'scene' }> | null => (r.kind === 'scene' ? { kind: 'scene', scene: r.node.id } : r.kind === 'level' ? { kind: 'scene', scene: r.node.scene!, level: r.node.id } : null)
const choose = (r: Row): void => (r.kind === 'level' ? picks.level(r.node.scene!, r.node.id, r.name) : picks.scene(r.node.id))
/** 从这棵树上点过去的：行就在眼前，不用再露一次（不然键盘会从楼层跳到上面那张地图）。 */
let own = ''
function open(r: Row): void {
  own = r.kind === 'scene' ? r.node.id : r.kind === 'level' ? r.node.scene! : ''
  if (r.kind === 'scene') { if (nav.go({ scene: r.node.id }, 'tree')) emit('picked') }
  else if (r.kind === 'level') { if (nav.go({ scene: r.node.scene!, level: r.node.id }, 'tree')) emit('picked') }
  else if (r.open !== undefined) t.toggle(r)
}
const firstHit = (): void => { const r = rows.value.find((x) => x.kind === 'scene' && !x.dim); if (r) open(r) }
// 当前地图变了（搜索跳转、后退……）：把它露出来
watch(() => map.current?._id, (id) => { if (id && id !== own) t.show(`s:${id}`, false); own = '' }, { immediate: true, flush: 'post' })
const keep = { save: () => tree.value?.scroll.get() ?? 0, back: (v: unknown) => void nextTick(() => tree.value?.scroll.set(v as number)) }
const add = (): void => openAddMap({ atlas: map.atlasId })
const blank = (x: number, y: number): void => tree.value?.openMenu(x, y, [{ key: 'add', label: '添加地图…', ...(map.readOnly ? { disabled: true, reason: READ_ONLY_TIP } : {}) }])
const hasMaps = computed(() => map.atlasList.length > 0 || map.loose.length > 0)
</script>

<template>
  <TreeTop v-if="hasMaps || map.missingBases.length" v-model:query="query" placeholder="搜地图名…" :sort="map.campaignOrder" :all-open="folds.allOpen.value" testid="maps" :keep="keep" @sort="map.setSceneOrder('campaign', $event)" @all="folds.toggleAll" @down="tree?.focus(true)" @enter="firstHit" />
  <div class="mn-left__scroll">
    <MissingMapRows />
    <p v-if="!hasMaps && !map.missingBases.length" class="mn-left__none" data-testid="map-left-none">{{ NO_MAPS }}</p>
    <div v-else-if="folds.searching.value && !rows.length" class="tv-none" data-testid="maps-no-hit"><p>没有找到「{{ query.trim() }}」</p><button class="trpg-btn trpg-btn--small" type="button" data-testid="maps-clear" @click="query = ''">清空搜索</button></div>
    <TreeView v-else-if="hasMaps" ref="tree" :rows="rows" label="地图" testid="map-tree" :named="t.named" :drop="drop" :takes="t.takes" :draft="draft" @open="open" @toggle="t.toggle" @menu="(k, r) => (r ? t.menu(k, r) : add())" @rename="t.rename" @create="t.create" @blank="blank">
      <template #before="{ row }"><IssuePopover v-if="issuesOf(row).length" :title="row.name" :issues="issuesOf(row)" :test-id="`map-issue-${row.key}`" :size="13" /></template>
      <template #mark="{ row }">
        <em v-if="tagOf(row)" class="mn-left__tag" :title="tagOf(row)!.tip" data-testid="map-tag-state">{{ tagOf(row)!.text }}</em>
        <em v-if="row.kind === 'atlas' && row.node.id === map.atlasId" class="mn-left__tag is-cur">当前</em>
        <i v-if="row.kind === 'level' && row.current" class="mn-tree__dot" aria-hidden="true" />
      </template>
      <template #after="{ row }"><button v-if="picks.on.value && targetOf(row)" class="mn-tree__pick" type="button" tabindex="-1" :aria-pressed="picks.has(targetOf(row)!)" :disabled="!!picks.why(targetOf(row)!)" :title="picks.why(targetOf(row)!) || undefined" data-testid="map-tree-pick" @click="choose(row)">{{ picks.has(targetOf(row)!) ? '已选' : '选' }}</button><button v-else-if="filesOf(row)" class="mn-tree__share" type="button" tabindex="-1" title="查看这一层的文件与数据" @click="openSettings({ scene: row.node.scene!, level: row.node.id, tab: 'files' })">{{ filesOf(row) }}份</button></template>
    </TreeView>
  </div>
</template>
