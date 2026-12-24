<script setup lang="ts">
// 地图管理、地图库、放入本战役和导出时勾选的那几棵（设计 §5.4 M1、稿 §5.8）：地图集 › 章节 › 地图 › 整图共用和楼层 › 文件。
//   画、点、键盘、拖在 kit/tree/TreeView.vue，怎么整理在 use-map-tree.ts，和左栏【地图】同一份；这里多的是行首勾选、行尾主按钮、文件行。
import { computed, ref, toRef } from 'vue'
import type { SceneData } from '../../core/map/data'
import { sceneSecondary } from '../../core/map/row-info'
import Checkbox from '../kit/Checkbox.vue'
import IssuePopover, { type Issue } from '../kit/IssuePopover.vue'
import type { MenuItem } from '../kit/MoreMenu.vue'
import { freshFolds } from '../kit/tree/folds'
import TreeView from '../kit/tree/TreeView.vue'
import { countText, formatName, roleName, stateText } from './entry-text'
import { checkOf, toggleAtlas, toggleScene } from './manage-rows'
import type { MapSpace } from './manage-space'
import type { MainAct } from './space-menus'
import type { MapTarget } from './space-moves'
import { everyNode, type MapNode } from './tree-model'
import { useFloorHint, useMapTree, type Row } from './use-map-tree'

const props = withDefaults(defineProps<{
  space: MapSpace
  mode: 'manage' | 'select'
  query?: string
  selected?: ReadonlySet<string>
  /** 当前图（本战役管理里高亮）。 */
  currentId?: string | null
  /** 地图、地图集行的主按钮；窄的时候排进菜单第一项。 */
  mainOf?: (t: MapTarget) => MainAct | null
  narrow?: boolean
  /** 空白处右键出来的那份。 */
  blankMenu?: MenuItem[]
  /** 行尾小标（例「本战役已用」）。 */
  tagOf?: (scene: SceneData) => string
  /** 楼层行有没有 [预览底图]。 */
  previewable?: boolean
  /** 哪里不对：行首 [!]，和左栏同一份。 */
  issuesOf?: (scene: SceneData) => Issue[]
  /** 只到地图一级（导出时勾选）。 */
  scenesOnly?: boolean
}>(), { query: '', selected: () => new Set<string>(), currentId: null, blankMenu: () => [] })
const emit = defineEmits<{ open: [scene: string]; close: []; blank: [key: string]; preview: [scene: string, level: string]; 'update:selected': [value: Set<string>]; 'update:query': [q: string] }>()

const query = computed({ get: () => props.query, set: (q) => emit('update:query', q) }), folds = ref(freshFolds()), floorHint = useFloorHint(() => props.space), select = computed(() => props.mode === 'select')
const byId = computed(() => new Map(props.space.all.map((s) => [s._id, s])))
const t = useMapTree({
  space: () => props.space, inside: () => (props.scenesOnly ? 'none' : 'files'), query: toRef(query), folds, close: () => emit('close'),
  first: (k) => !!props.scenesOnly || k.startsWith('a:') || k.startsWith('c:'), // 只列到地图的（导出）全开着：勾了哪张一眼看得到
  current: () => (props.currentId ? [`s:${props.currentId}`] : []), edits: () => !select.value && props.space.kind !== 'package',
  icon: (n) => ({ atlas: 'folder-simple', chapter: 'folder-simple', scene: 'map-trifold', shared: 'table', level: 'stack', file: n.entry?.role === 'data' ? 'table' : 'image', empty: undefined })[n.kind],
  hint: (n) => { const s = byId.value.get(n.id); return n.kind === 'scene' && s ? sceneSecondary(s) : n.kind === 'level' ? floorHint(n) : n.kind === 'file' ? fileHint(n) : '' },
  mainOf: (x) => (props.narrow ? props.mainOf?.(x) ?? null : null),
})
const { tree, rows, drop, draft } = t
function fileHint(n: MapNode): string { const e = n.entry!, shared = n.level === null || e.role === 'data'; return [shared && !e.version ? '数据 · 各版本共用' : roleName(e), formatName(e), countText(e)].filter(Boolean).join(' · ') }
const sceneOf = (r: Row): SceneData | undefined => (r.kind === 'scene' ? byId.value.get(r.node.id) : undefined)
const mainFor = (r: Row): MainAct | null => { const x = props.narrow || select.value ? null : t.target(r.node); return x && x.kind !== 'level' ? props.mainOf?.(x) ?? null : null }

// ───── 勾选：勾父带子；地图集、章节 = 里面全部 ─────
const inside = (r: Row): string[] => everyNode([r.node]).filter((n) => n.kind === 'scene').map((n) => n.id)
const picks = (r: Row): boolean => select.value && (r.kind === 'atlas' || r.kind === 'chapter' || r.kind === 'scene')
const checkOn = (r: Row): ReturnType<typeof checkOf> => (r.kind === 'scene' ? (props.selected.has(r.node.id) ? 'all' : 'none') : checkOf(props.selected, inside(r)))
function pick(r: Row, on: boolean): void { emit('update:selected', r.kind === 'scene' ? toggleScene(props.selected, r.node.id, props.space.all, on) : toggleAtlas(props.selected, inside(r).map((id) => byId.value.get(id)!), on)) }

function open(r: Row): void {
  if (r.kind === 'scene') { if (select.value) pick(r, checkOn(r) !== 'all'); else emit('open', r.node.id) }
  else if (r.open !== undefined) t.toggle(r)
}
defineExpose({ tree, rows, allOpen: t.folds.allOpen, toggleAll: t.folds.toggleAll, newAtlas: t.newAtlas, making: t.making, first: (): void => { const r = rows.value.find((x) => x.kind === 'scene' && !x.dim); if (r) open(r) } })
</script>

<template>
  <div v-if="t.folds.searching.value && !rows.length" class="tv-none" data-testid="mm-none"><p>没有找到「{{ query.trim() }}」</p><button class="trpg-btn trpg-btn--small" type="button" @click="query = ''">清空搜索</button></div>
  <TreeView v-else ref="tree" :rows="rows" label="地图" :testid="`mm-tree-${space.kind}`" :data-mode="mode" :named="t.named" :drop="drop" :takes="t.takes" :draft="draft" @open="open" @toggle="t.toggle" @menu="(k, r) => (r ? t.menu(k, r) : emit('blank', k))" @rename="t.rename" @create="t.create" @blank="(x, y) => tree?.openMenu(x, y, blankMenu)">
    <template #before="{ row }">
      <Checkbox v-if="picks(row)" :model-value="checkOn(row) === 'all'" :indeterminate="checkOn(row) === 'some'" :label="`选 ${row.name}`" :data-testid="`mm-pick-${row.key}`" @update:model-value="pick(row, $event)" />
      <IssuePopover v-if="sceneOf(row) && issuesOf?.(sceneOf(row)!).length" :title="row.name" :issues="issuesOf(sceneOf(row)!)" :test-id="`mm-issue-${row.node.id}`" :size="13" />
    </template>
    <template #mark="{ row }">
      <em v-if="sceneOf(row) && tagOf?.(sceneOf(row)!)" class="mn-left__tag" :data-testid="`mm-tag-${row.node.id}`">{{ tagOf(sceneOf(row)!) }}</em>
    </template>
    <template #after="{ row }">
      <em v-if="row.node.entry && stateText(row.node.entry)" class="mn-left__tag is-bad">{{ stateText(row.node.entry) }}</em>
      <em v-if="row.node.entries?.length" class="mn-tree__meta">{{ row.node.entries.length }}份</em>
      <button v-if="mainFor(row)" class="trpg-btn trpg-btn--small mn-manage__act" type="button" tabindex="-1" :disabled="mainFor(row)!.disabled" :title="mainFor(row)!.reason" :data-testid="`mm-main-${row.node.id}`" @click="t.menu('main', row)">{{ mainFor(row)!.label }}</button>
      <button v-if="previewable && row.kind === 'level'" class="trpg-btn trpg-btn--small mn-manage__act" type="button" tabindex="-1" :data-testid="`mm-preview-${row.node.scene}-${row.node.id}`" @click="emit('preview', row.node.scene!, row.node.id)">预览底图</button>
    </template>
  </TreeView>
</template>
