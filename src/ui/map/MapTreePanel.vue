<script setup lang="ts">
// 左栏「地图」标签（骨架 §7.3.1；P8-F3 前端①：同构树，展开到层级为止）：本集地图树 + 多层图的层级行；有搜索字 = 本集里搜到的图。
//   拖动（设计 M11 / A25）：图拖到图上 = 成为子图 / 单层图并成一层；层级拖到别的图 = 搬过去；拖到底部条 = 移到顶层 / 拆成独立地图。
//   每个拖放都有 [⋯] 菜单等价（触屏、键盘），命令都在 tree/map-moves.ts。行尾标记：相对书架有改动、书架有新版、数据和底图对不上。
//   左栏紧凑：不展开层级下的具体文件，看文件走 [⋯] → 地图设置的「文件与数据」。收起的节点记在本机界面态。
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import { breadcrumbOf, type MapTreeNode } from '../../core/map/tree'
import { isBlank, levelsOf } from '../../core/map/data'
import TreeView from './tree/TreeView.vue'
import type { DropZone, TreeNode } from './tree/types'
import { dragging } from './tree/drag'
import { canChild, canMerge, chooseMerge, chooseMoveLevel, chooseParent, mergeInto, moveLevel, setChild, splitOut } from './tree/map-moves'
import { confirmDelete, openImport, openSettings } from './actions'
import { openMapEdit } from './scene-edit/actions'
import { exportPage, openManage, updatePage } from './library/actions'
import { useMapShell } from './shell'

const props = defineProps<{ query: string }>()
const map = useMapStore()
const shell = useMapShell()
/**
 * 当前这张图的画布图层报的问题（P8-3 A1，驾驶员 12-16：警告不出现在画布上，只在左栏这张图的 [!] 小窗里）。
 * 按画布图层登记表的 problems 取，和树自己算的问题合并：同一张图一个 [!]，动作都在小窗里。
 */
const canvasProblems = computed(() => (map.current ? shell.canvasLayers.value.flatMap((l) => l.problems?.() ?? []) : []))
const found = computed(() => map.search(props.query))
const parentName = (id: string) => { const chain = breadcrumbOf(map.atlasScenes, id); return chain.length > 1 ? chain[chain.length - 2].name : '顶层' }
const off = computed(() => (map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : {}))

/** 一张图的 [!]：树自己查出的「对不上」+（当前图）画布图层报的问题；画布问题的修复动作排在前面。 */
function issuesOf(id: string, bad: string | null): Pick<TreeNode, 'warn' | 'issues'> {
  const own = bad ? [{ text: `这张图有数据的坐标和底图对不上，暂时没画出来：${bad}`, actions: [{ label: '打开这张图看图层', run: () => { map.open(id); if (map.ui) map.ui.leftTab = 'features' } }, { label: '查看文件与数据…', run: () => openSettings(id, false, 'files') }] }] : []
  const probs = map.current?._id === id ? canvasProblems.value : []
  if (!own.length && !probs.length) return { warn: null, issues: undefined }
  const fix = probs.flatMap((p) => (p.action ? [{ label: p.action.label, run: p.action.run, testid: 'map-issue-fix' }] : []))
  const issues = own.length ? [{ ...own[0]!, actions: [...fix, ...own[0]!.actions] }] : probs.map((p) => ({ text: p.text, actions: p.action ? [{ label: p.action.label, run: p.action.run, testid: 'map-issue-fix' }] : [] }))
  return { warn: bad ? `数据和底图对不上：${bad}` : probs[0]!.text, issues }
}

function mapNode(n: MapTreeNode): TreeNode {
  const s = n.scene
  const levels = levelsOf(s)
  const mark = map.sceneMark(s._id)
  const newer = map.newerShown(s._id)
  const bad = map.mismatchScenes.get(s._id) ?? null
  const many = levels.length > 1
  const levelRows: TreeNode[] = many ? [...levels].reverse().map((l) => ({
    id: `V|${s._id}|${l._id}`, kind: 'level', name: l.name || '（没起名的层）', current: map.current?._id === s._id && map.level?._id === l._id, drag: !map.readOnly,
    attrs: { 'data-level': l._id }, children: [], menuTestid: 'map-level-more',
    menu: [{ key: 'moveLevel', label: '搬到其他地图…', ...off.value }, { key: 'split', label: '拆成独立地图…', ...off.value }],
  })) : []
  return {
    id: `S|${s._id}`, kind: 'map', name: s.name, meta: isBlank(s) ? '（空白）' : many ? `· ${levels.length} 层` : '', current: map.current?._id === s._id, drag: !map.readOnly,
    attrs: { 'data-scene': s._id }, ...issuesOf(s._id, bad), warnTestid: 'map-row-bad', menuTestid: 'map-row-more',
    badges: [
      ...(mark.kind === 'changed' ? [{ text: '●', title: `相对书架 v${mark.seq ?? '?'} 有 ${mark.changes} 处改动`, testid: 'map-row-changed' }] : []),
      ...(newer ? [{ text: '有新版', action: 'newer', tone: 'new' as const, title: `书架上已有新版 v${newer.seq}`, testid: 'map-row-newer' }] : []),
    ],
    menu: [
      { key: 'edit', label: '地图编辑' },
      { key: 'settings', label: '地图设置（层级、文件与数据）…' },
      { key: 'data', label: '导入到这张图…', ...off.value },
      { key: 'child', label: '新建子地图…', ...off.value },
      { key: 'parent', label: '改上级…', ...off.value, sep: true },
      ...(levels.length === 1 ? [{ key: 'merge', label: '并入其他地图（成为它的一层）…', ...off.value }] : []),
      { key: 'move', label: '移至其他地图集…', ...off.value },
      { key: 'export', label: '导出…', sep: true },
      { key: 'manage', label: '版本与存到书架…' },
      { key: 'delete', label: '从本战役移出…', danger: true, sep: true, ...off.value },
    ],
    children: [...levelRows, ...n.children.map(mapNode)],
  }
}
const nodes = computed(() => map.tree.map(mapNode))
/** 展开状态：本机记的是「收起了哪些图」（新图默认展开）。 */
const expanded = computed(() => {
  const closed = new Set(map.ui?.collapsed ?? [])
  const out = new Set<string>()
  const walk = (l: TreeNode[]) => { for (const n of l) { if (n.kind === 'map' && !closed.has(n.id.slice(2))) out.add(n.id); walk(n.children) } }
  walk(nodes.value)
  return out
})
function setExpanded(v: Set<string>): void {
  const u = map.ui
  if (!u) return
  const all: string[] = []
  const walk = (l: TreeNode[]) => { for (const n of l) { if (n.kind === 'map' && n.children.length) all.push(n.id.slice(2)); walk(n.children) } }
  walk(nodes.value)
  u.collapsed = [...(u.collapsed ?? []).filter((id) => !all.includes(id)), ...all.filter((id) => !v.has(`S|${id}`))]
}

function onActivate(n: TreeNode): void {
  const [k, a, b] = n.id.split('|')
  if (k === 'S') map.open(a!)
  else if (k === 'V') { if (map.current?._id !== a) map.open(a!); map.openLevel(b!) }
}
function onMenu(n: TreeNode, key: string): void {
  const [k, id, lv] = n.id.split('|')
  if (k === 'V') { if (key === 'moveLevel') void chooseMoveLevel(id!, lv!); else if (key === 'split') void splitOut(id!, lv!); return }
  const s = map.scenes.find((x) => x._id === id)
  if (!s) return
  if (key === 'edit') openMapEdit(s._id)
  else if (key === 'settings') openSettings(s._id, false, 'files')
  else if (key === 'data') openImport({ into: s._id, title: `给「${s.name}」导入` })
  else if (key === 'child') openImport({ parent: s._id, title: `新建「${s.name}」的子地图` })
  else if (key === 'parent') void chooseParent(s._id)
  else if (key === 'merge') void chooseMerge(s._id)
  else if (key === 'move' || key === 'manage') openManage({ view: 'campaign', expand: s._id, move: key === 'move' })
  else if (key === 'export') exportPage({ side: 'campaign', scene: s._id }, true)
  else if (key === 'delete') void confirmDelete(s._id)
}
function onBadge(n: TreeNode, action: string): void {
  const id = n.id.slice(2)
  const newer = map.newerShown(id)
  if (action === 'newer' && newer) updatePage(map.sceneMark(id).map!, newer.id)
}
function zones(d: string, n: TreeNode): DropZone[] {
  if (map.readOnly || n.kind !== 'map') return []
  const to = n.id.slice(2)
  if (d.startsWith('S|')) {
    const from = d.slice(2)
    return [...(!canChild(from, to) ? [{ key: 'child', label: '成为子图' }] : []), ...(!canMerge(from, to) ? [{ key: 'merge', label: '并成一层' }] : [])]
  }
  if (d.startsWith('V|')) { const [, s] = d.split('|'); return s !== to ? [{ key: 'level', label: '搬到这张图' }] : [] }
  return []
}
function onDrop(d: string, n: TreeNode, zone: string): void {
  const to = n.id.slice(2)
  if (zone === 'child') void setChild(d.slice(2), to)
  else if (zone === 'merge') void mergeInto(d.slice(2), to)
  else if (zone === 'level') { const [, s, l] = d.split('|'); void moveLevel(s!, l!, to) }
}
// 底部落点条：图 → 移到顶层；层级 → 拆成独立地图
const rootOver = ref(false)
const rootLabel = computed(() => (dragging.value?.startsWith('V|') ? '放到这里：拆成独立地图' : dragging.value?.startsWith('S|') ? '放到这里：移到顶层' : ''))
function onRootDrop(): void {
  const d = dragging.value
  dragging.value = null; rootOver.value = false
  if (!d) return
  if (d.startsWith('S|')) void setChild(d.slice(2), null)
  else if (d.startsWith('V|')) { const [, s, l] = d.split('|'); void splitOut(s!, l!) }
}
</script>

<template>
  <div class="map-panel" data-testid="map-tree-panel">
    <div v-if="query.trim()" class="map-tree" data-testid="map-tree-found">
      <button v-for="s in found" :key="s._id" class="map-line" type="button" @click="map.open(s._id)">{{ s.name }}<span class="map-line__sub">地图 · {{ parentName(s._id) }}</span></button>
      <div v-if="!found.length" class="map-empty-note">本集没有这张图 · <button class="map-link" type="button" @click="openManage({ view: 'campaign' })">去地图管理找</button></div>
    </div>
    <div v-else class="map-tree" data-testid="map-tree">
      <TreeView :nodes="nodes" :expanded="expanded" label="地图树" :zones="zones" @update:expanded="setExpanded" @activate="onActivate" @menu="onMenu" @badge="onBadge" @drop="onDrop">
        <template #empty><div v-if="!map.tree.length && map.hasAny" class="map-empty-note">这个地图集里还没有地图</div></template>
      </TreeView>
      <div v-if="rootLabel" class="map-tree__root" :data-over="rootOver" data-testid="map-tree-root" @dragover.prevent="rootOver = true" @dragleave="rootOver = false" @drop.prevent="onRootDrop">{{ rootLabel }}</div>
    </div>
  </div>
</template>
