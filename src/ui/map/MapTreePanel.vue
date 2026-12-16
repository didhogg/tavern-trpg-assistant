<script setup lang="ts">
// 左栏「地图」标签（P8-3 B1，设计 v6 D05 / §5.2 / §5.3 C1–C2）：本战役全部地图集一棵树，裁到层级为止（L0 集 → L1 地图 → L2 整图共用 / 层级）。
//   当前集展开，其他集折成一行，点集头 = 切过去并展开。每张图标四种状态之一（有底图「N层」/ 仅数据 / 空白 / 缺少原版），
//   相对书架改过的标「已改 N」小灰字（不画圆圈）；层级行标份数「N份」（和地图设置「文件与数据」同一个目录，点了直接打开那一组）。
//   [!] 一律在名字最前面，点开问题小窗，按钮直达现有修复页。搜索 = 在树里过滤（全部集），命中的图连同上级一起展开。
//   拖动 = 三分区：拖到图的中间 = 成为子图；上 / 下 = 移到和它同一级（同级仍按名称排，精确落位等 P8-4 重排）；层级拖到别的图中间 = 移入作为一层。
//   每个拖放都有 [⋯] 菜单等价（触屏、键盘），命令都在 tree/map-moves.ts；集行菜单和地图管理同一份（library/atlas-menu.ts）。
//   左栏紧凑：不展开层级下的具体文件，看文件走「N份」或 [⋯] → 地图设置。收起的节点记在本机界面态（ui.collapsed）。
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useMapStore } from '../../stores/map'
import { breadcrumbOf, buildTree, type MapTreeNode } from '../../core/map/tree'
import { levelsOf, parentOf } from '../../core/map/data'
import TreeView from './tree/TreeView.vue'
import type { TreeDrops, TreeNode } from './tree/types'
import { leftTreeAll } from './tree/tree-all'
import { canChild, chooseMerge, chooseMoveLevel, chooseParent, moveLevel, setChild, splitOut } from './tree/map-moves'
import { confirmDelete, openImport, openSettings } from './actions'
import { openMapEdit } from './scene-edit/actions'
import { exportPage, missingPage, openManage, updatePage } from './library/actions'
import { atlasMenu, runAtlasMenu } from './library/atlas-menu'
import { viewMissing, missingView } from './library/missing'
import { openAlign } from './features/align'
import { useMapShell } from './shell'
import type { Issue, IssueAction } from '../kit/IssuePopover.vue'

const props = defineProps<{ query: string }>()
const map = useMapStore()
const shell = useMapShell()
const off = computed(() => (map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : {}))
/** 当前看的集在树里的键（'' = 未归类）。 */
const curAtlas = computed(() => map.atlasId ?? '')
const closed = computed(() => new Set(map.ui?.collapsed ?? []))
const ATLAS_KEY = (id: string) => `atlas:${id}`
const MISSING_KEY = (id: string) => `missing:${id}`
const match = computed(() => map.treeMatch(props.query))
const q = computed(() => props.query.trim().toLowerCase())

/**
 * 当前这张图的画布图层报的问题（P8-3 A1，驾驶员 12-16：警告不出现在画布上，只在左栏这张图的 [!] 小窗里）。
 * 按画布图层登记表的 problems 取，和树自己算的问题合并：同一张图一个 [!]，动作都在小窗里（同名按钮只留一个）。
 */
const canvasProblems = computed(() => (map.current ? shell.canvasLayers.value.flatMap((l) => l.problems?.() ?? []) : []))
const dedupe = (list: IssueAction[]) => list.filter((a, i) => list.findIndex((b) => b.label === a.label) === i)

/** 打开这张图的这一层（切图要先过当前工具的半成品检查：被拦下 = 不往下做）。 */
function openAt(sceneId: string, levelId: string | null): boolean {
  map.open(sceneId)
  if (map.current?._id !== sceneId) return false
  if (levelId) map.openLevel(levelId)
  return !levelId || map.level?._id === levelId
}
const alignAction = (sceneId: string, levelId: string, layerId: string): IssueAction => ({ label: '手动对齐位置…', testid: 'map-issue-align', run: () => { if (openAt(sceneId, levelId)) openAlign(layerId) } })
const filesAction = (sceneId: string, focus: string | null): IssueAction => ({ label: '查看文件与数据…', testid: 'map-issue-files', run: () => openSettings(sceneId, false, 'files', focus) })

const namesOf = (bad: Array<{ name: string }>) => bad.slice(0, 3).map((b) => `「${b.name}」`).join('、') + (bad.length > 3 ? ` 等 ${bad.length} 份` : '')
/** 一层的问题：挂在这一层上、和这一层底图对不上的数据（整张图共用的另报在「整图共用」行）。 */
function levelIssue(sceneId: string, levelId: string, levelName: string, many: boolean): Issue | null {
  const bad = (map.mismatchLevels.get(sceneId)?.get(levelId) ?? []).filter((b) => b.level === levelId)
  if (!bad.length) return null
  const where = many ? `层级「${levelName}」有` : '有'
  return { text: `${where} ${bad.length} 份数据位置未对齐：${namesOf(bad)}的坐标和底图对不上，暂时没法在画布显示。`, actions: [alignAction(sceneId, levelId, bad[0]!.layer), filesAction(sceneId, levelId)] }
}
/** 整张图共用的数据对不上（在哪几层上对不上都算一次）。 */
function wholeIssue(sceneId: string): Issue | null {
  const s = map.scenes.find((x) => x._id === sceneId)
  const byLayer = new Map<string, { layer: string; name: string; at: string }>()
  for (const [lv, list] of map.mismatchLevels.get(sceneId) ?? []) for (const b of list) if (b.level === null && !byLayer.has(b.layer)) byLayer.set(b.layer, { layer: b.layer, name: b.name, at: lv })
  const bad = [...byLayer.values()]
  if (!bad.length) return null
  const lv = map.current?._id === sceneId && map.level && bad.some((b) => map.mismatchLevels.get(sceneId)?.get(map.level!._id)?.some((x) => x.layer === b.layer)) ? map.level._id : bad[0]!.at
  const many = s ? levelsOf(s).length > 1 : false
  return { text: `${many ? '整张图共用的' : '有'} ${bad.length} 份数据位置未对齐：${namesOf(bad)}的坐标和底图对不上，暂时没法在画布显示。`, actions: [alignAction(sceneId, lv, bad[0]!.layer), filesAction(sceneId, many ? 'W' : lv)] }
}
/** 一张图的 [!]：整图共用和各层对不上的数据 +（当前图）画布图层报的问题；画布问题的修复动作排在前面。 */
function mapIssues(sceneId: string): Pick<TreeNode, 'warn' | 'issues'> {
  const s = map.scenes.find((x) => x._id === sceneId)
  const lvs = s ? levelsOf(s) : []
  const w = wholeIssue(sceneId)
  const own = [...(w ? [w] : []), ...lvs.flatMap((l) => { const x = levelIssue(sceneId, l._id, l.name || '（没起名的层）', lvs.length > 1); return x ? [x] : [] })]
  const probs = map.current?._id === sceneId ? canvasProblems.value : []
  if (!own.length && !probs.length) return { warn: null, issues: undefined }
  const fix: IssueAction[] = probs.flatMap((p) => (p.action ? [{ label: p.action.label, run: p.action.run, testid: 'map-issue-fix' }] : []))
  const issues: Issue[] = own.length
    ? [{ ...own[0]!, actions: dedupe([...fix, ...(own[0]!.actions ?? [])]) }, ...own.slice(1)]
    : probs.map((p) => ({ text: p.text, actions: p.action ? [{ label: p.action.label, run: p.action.run, testid: 'map-issue-fix' }] : [] }))
  return { warn: own.length ? own[0]!.text : probs[0]!.text, issues }
}

function mapMenu(single: boolean) {
  return [
    { key: 'settings', label: '地图设置…' },
    // 设计 v6 要删「地图编辑」：它的笔记与关联 B3 并进地图设置之前先留着（驾驶员 12-16 认可的过渡）
    { key: 'edit', label: '地图编辑' },
    { key: 'data', label: '导入到此图…', ...off.value },
    { key: 'child', label: '新建子地图…', ...off.value },
    { key: 'versions', label: '版本记录…' },
    {
      key: 'arrange', label: '整理层级位置', children: [
        { key: 'parent', label: '改上级…', ...off.value },
        ...(single ? [{ key: 'merge', label: '并入其他地图作为一层…', ...off.value }] : []),
        { key: 'move', label: '移至其他集…', ...off.value },
      ],
    },
    { key: 'export', label: '导出…' },
    { key: 'delete', label: '从本战役移出…', danger: true, sep: true, ...off.value },
  ]
}

function mapNode(n: MapTreeNode, atlasName: string, atlasScenes: readonly MapTreeNode['scene'][]): TreeNode {
  const s = n.scene
  const levels = levelsOf(s)
  const many = levels.length > 1
  const facts = map.rowFacts(s._id)
  const mark = map.sceneMark(s._id)
  const newer = map.newerShown(s._id)
  const chain = breadcrumbOf(atlasScenes, s._id).map((x) => x.name)
  const levelRows: TreeNode[] = many ? [...levels].reverse().map((l) => {
    const name = l.name || '（没起名的层）'
    const count = facts?.levels.get(l._id) ?? 0
    const current = map.current?._id === s._id && map.level?._id === l._id
    const issue = levelIssue(s._id, l._id, name, true)
    return {
      id: `V|${s._id}|${l._id}`, kind: 'level', name, current, drag: !map.readOnly, path: [atlasName, ...chain, name].join(' › '),
      attrs: { 'data-level': l._id }, children: [], menuTestid: 'map-level-more', warnTestid: 'map-level-bad',
      ...(issue ? { warn: issue.text, issues: [issue] } : {}),
      badges: [
        ...(count ? [{ text: `${count}份`, action: 'files', tone: 'quiet' as const, title: '打开地图设置的「文件与数据」，看这一层的文件', testid: 'map-level-count' }] : []),
      ],
      menu: [
        { key: 'levelSettings', label: '地图设置（本层与文件）…' },
        { key: 'moveLevel', label: '搬到其他地图…', ...off.value },
        { key: 'split', label: '拆成独立地图…', ...off.value, ...(levels.length <= 1 ? { disabled: true, reason: '只有这一层' } : {}) },
      ],
    }
  }) : []
  const wIssue = wholeIssue(s._id)
  const whole: TreeNode[] = facts?.whole ? [{
    id: `W|${s._id}`, kind: 'file', icon: 'scroll', name: '整图共用', path: [atlasName, ...chain, '整图共用'].join(' › '), children: [], testid: 'map-whole-row',
    warnTestid: 'map-whole-bad', ...(wIssue ? { warn: wIssue.text, issues: [wIssue] } : {}),
    badges: [{ text: `${facts.whole}份`, action: 'files', tone: 'quiet', title: '打开地图设置的「文件与数据」，看整张图共用的文件', testid: 'map-whole-count' }],
  }] : []
  const state = facts?.state ?? 'blank'
  return {
    id: `S|${s._id}`, kind: 'map', icon: state === 'data' ? 'stack' : undefined, name: s.name, highlight: q.value || undefined,
    meta: state === 'data' ? '仅数据' : state === 'blank' ? '空白' : many ? `${levels.length}层` : '',
    path: [atlasName, ...chain].join(' › '), current: map.current?._id === s._id, drag: !map.readOnly,
    attrs: { 'data-scene': s._id, 'data-state': state }, ...mapIssues(s._id), warnTestid: 'map-row-bad', menuTestid: 'map-row-more',
    badges: [
      ...(mark.kind === 'changed' ? [{ text: mark.changes ? `已改 ${mark.changes}` : '已改', tone: 'quiet' as const, title: `相对书架 v${mark.seq ?? '?'} 有 ${mark.changes} 处改动`, testid: 'map-row-changed' }] : []),
      ...(newer ? [{ text: '有新版', action: 'newer', tone: 'new' as const, title: `书架上已有新版 v${newer.seq}`, testid: 'map-row-newer' }] : []),
    ],
    menu: mapMenu(levels.length === 1),
    children: [...whole, ...levelRows, ...n.children.map((c) => mapNode(c, atlasName, atlasScenes))],
  }
}

/** 缺少原版的图（存档里只有它的编号、版本、名字）：按 missingRows 交的位置排；不知道原来在哪个集 = 当前集末尾。 */
const missingIn = computed(() => {
  const out = new Map<string, typeof map.missingRows>()
  for (const m of map.missingRows) { const k = m.place.atlas === undefined ? curAtlas.value : m.place.atlas ?? ''; out.set(k, [...(out.get(k) ?? []), m]) }
  return out
})
function missingNode(m: (typeof map.missingRows)[number], atlasName: string): TreeNode {
  const lost = m.place.atlas === undefined
  return {
    id: `X|${m.ref.map}`, kind: 'map', name: m.ref.name || m.ref.map, meta: '缺少原版', highlight: q.value || undefined, current: missingView.value === m.ref.map,
    path: lost ? `${m.ref.name || m.ref.map}（原来所在的集不明）` : `${atlasName} › ${m.ref.name || m.ref.map}`, testid: 'map-missing-tree-row', attrs: { 'data-missing': m.ref.map },
    warn: '这张图缺少书架原版', warnTestid: 'map-missing-bad',
    issues: [{ text: `这张图缺少书架原版，本战役的修改与笔记都原样保留着。${lost ? '原来所在的集不明，先排在当前集末尾。' : ''}`, actions: [{ label: '处理缺少的原版…', run: () => missingPage(), testid: 'map-issue-missing' }] }],
    children: [],
  }
}

/** 一个集里的行：地图树 + 缺原版的图（改过上级的挂回上级下面；原来挂在它下面的图挂回它下面）。 */
function atlasRows(key: string, atlasName: string): TreeNode[] {
  const scenes = map.scenesOf(key || null)
  const tops = buildTree(scenes).map((n) => mapNode(n, atlasName, scenes))
  const index = new Map<string, TreeNode>()
  const walk = (l: TreeNode[]) => { for (const n of l) { index.set(n.id, n); walk(n.children) } }
  walk(tops)
  let list = tops
  for (const m of missingIn.value.get(key) ?? []) {
    const node = missingNode(m, atlasName)
    const kids = list.filter((n) => { const s = map.scenes.find((x) => `S|${x._id}` === n.id); return !!s && parentOf(s) === m.ref.map })
    if (kids.length) { node.children = kids; list = list.filter((n) => !kids.includes(n)) }
    const parent = m.place.parent ? index.get(`S|${m.place.parent}`) : undefined
    if (parent) parent.children = [...parent.children, node]
    else list = [...list, node]
  }
  return list
}

/** 搜索：只留命中的图和它们的上级（缺原版的图按名字）。 */
function filterRows(list: TreeNode[]): TreeNode[] {
  const m = match.value
  if (!m) return list
  const keepNode = (n: TreeNode): boolean => (n.id.startsWith('S|') ? m.keep.has(n.id.slice(2)) : n.id.startsWith('X|') ? n.name.toLowerCase().includes(q.value) || n.children.some(keepNode) : true)
  const cut = (l: TreeNode[]): TreeNode[] => l.filter(keepNode).map((n) => (n.id.startsWith('X|') || n.id.startsWith('S|') ? { ...n, children: cut(n.children) } : n))
  return cut(list)
}

const atlases = computed(() => [...map.atlasList.map((a) => ({ key: a._id, name: a.name })), ...(map.loose.length ? [{ key: '', name: '未归类' }] : [])])
const nodes = computed<TreeNode[]>(() => {
  const out: TreeNode[] = []
  for (const a of atlases.value) {
    const current = a.key === curAtlas.value
    // 只有当前集（和搜索命中的集）算出里面的行；其他集折成一行
    const inner = current || match.value ? filterRows(atlasRows(a.key, a.name)) : []
    if (match.value && !inner.length) continue
    // 图数含缺原版的图（它们也是这个集的图）
    const total = map.scenesOf(a.key || null).length + (missingIn.value.get(a.key)?.length ?? 0)
    const empty = current && !match.value && !inner.length
    out.push({
      id: `A|${a.key}`, kind: 'atlas', icon: 'folder-simple', name: a.name, meta: `${total}图`, path: a.name, current: false,
      attrs: { 'data-atlas': a.key }, testid: 'map-atlas-row', menuTestid: 'map-atlas-more',
      badges: current ? [{ text: '当前', tone: 'muted', testid: 'map-atlas-current' }] : [],
      menu: a.key ? atlasMenu(a.key) : [],
      // 折起来的集也要能展开（点了 = 切过去）：给一个占位子项让展开箭头出现
      children: empty ? [{ id: `E|${a.key}`, kind: 'note', icon: 'info', name: `「${a.name}」里还没有地图`, muted: true, children: [], testid: 'map-atlas-empty-note' }] : inner.length ? inner : total ? [{ id: `P|${a.key}`, kind: 'note', name: '', children: [] }] : [],
    })
  }
  return out
})

/** 展开状态：集 = 当前集默认展开（本机记收起）、其他集收起；图 = 新图默认展开（本机记收起）；搜索时命中路径上的都展开。 */
const expanded = computed(() => {
  const out = new Set<string>()
  const m = match.value
  const walk = (l: TreeNode[]) => {
    for (const n of l) {
      if (n.id.startsWith('S|') && n.children.length) { const id = n.id.slice(2); if (!closed.value.has(id) || (m && n.children.some((c) => c.id.startsWith('S|') || c.id.startsWith('X|')))) out.add(n.id) }
      if (n.id.startsWith('X|') && n.children.length && !closed.value.has(MISSING_KEY(n.id.slice(2)))) out.add(n.id)
      walk(n.children)
    }
  }
  for (const a of nodes.value) {
    const key = a.id.slice(2)
    if (m ? a.children.length : key === curAtlas.value && !closed.value.has(ATLAS_KEY(key))) out.add(a.id)
    if (out.has(a.id)) walk(a.children)
  }
  return out
})
/** 能展开收起的行（当前看得到的）。 */
function collapsible(): string[] {
  const out: string[] = []
  const walk = (l: TreeNode[]) => { for (const n of l) { if ((n.id.startsWith('S|') || n.id.startsWith('X|')) && n.children.length) out.push(n.id); walk(n.children) } }
  for (const a of nodes.value) if (a.id.slice(2) === curAtlas.value || match.value) { out.push(a.id); walk(a.children) }
  return out
}
const keyOf = (id: string) => (id.startsWith('A|') ? ATLAS_KEY(id.slice(2)) : id.startsWith('X|') ? MISSING_KEY(id.slice(2)) : id.slice(2))
function switchAtlas(key: string): void {
  if (key) map.loadAtlas(key)
  else { const first = buildTree(map.scenesOf(null))[0]; if (first) map.open(first.scene._id) }
}
function setExpanded(v: Set<string>): void {
  const u = map.ui
  if (!u) return
  const shut = new Set(u.collapsed ?? [])
  for (const a of nodes.value) {
    const key = a.id.slice(2)
    if (v.has(a.id) === expanded.value.has(a.id)) continue
    if (key !== curAtlas.value) { if (v.has(a.id)) { shut.delete(ATLAS_KEY(key)); switchAtlas(key) } continue }
    if (v.has(a.id)) shut.delete(ATLAS_KEY(key)); else shut.add(ATLAS_KEY(key))
  }
  for (const id of collapsible()) {
    if (id.startsWith('A|') || v.has(id) === expanded.value.has(id)) continue
    if (v.has(id)) shut.delete(keyOf(id)); else shut.add(keyOf(id))
  }
  u.collapsed = [...shut]
}
onMounted(() => {
  leftTreeAll.value = {
    any: () => collapsible().length > 0,
    allOpen: () => { const c = collapsible(); return c.length > 0 && c.every((id) => expanded.value.has(id)) },
    toggle: () => {
      const c = collapsible()
      const all = c.length > 0 && c.every((id) => expanded.value.has(id))
      // 全部收起只收图（集本身留着打开，不然整棵树都看不见了）
      setExpanded(all ? new Set(c.filter((id) => id.startsWith('A|'))) : new Set([...expanded.value, ...c]))
    },
  }
})
onBeforeUnmount(() => { leftTreeAll.value = null })

function onActivate(n: TreeNode): void {
  const [k, a, b] = n.id.split('|')
  if (k === 'A') {
    if (a !== curAtlas.value) { switchAtlas(a!); return }
    const v = new Set(expanded.value)
    if (v.has(n.id)) v.delete(n.id); else v.add(n.id)
    setExpanded(v)
  }
  else if (k === 'S') map.open(a!)
  else if (k === 'V') openAt(a!, b!)
  else if (k === 'W') openSettings(a!, false, 'files', 'W')
  else if (k === 'X') viewMissing(a!)
}
function onMenu(n: TreeNode, key: string): void {
  const [k, id, lv] = n.id.split('|')
  if (k === 'A') { if (id) runAtlasMenu(id, key); return }
  if (k === 'V') {
    if (key === 'levelSettings') openSettings(id!, false, 'files', lv!)
    else if (key === 'moveLevel') void chooseMoveLevel(id!, lv!)
    else if (key === 'split') void splitOut(id!, lv!)
    return
  }
  if (k !== 'S') return
  const s = map.scenes.find((x) => x._id === id)
  if (!s) return
  if (key === 'settings') openSettings(s._id, false, 'basic')
  else if (key === 'edit') openMapEdit(s._id)
  else if (key === 'data') openImport({ into: s._id, title: `给「${s.name}」导入` })
  else if (key === 'child') openImport({ parent: s._id, title: `新建「${s.name}」的子地图` })
  else if (key === 'versions') openManage({ view: 'campaign', expand: s._id })
  else if (key === 'parent') void chooseParent(s._id)
  else if (key === 'merge') void chooseMerge(s._id)
  else if (key === 'move') openManage({ view: 'campaign', expand: s._id, move: true })
  else if (key === 'export') exportPage({ side: 'campaign', scene: s._id }, true)
  else if (key === 'delete') void confirmDelete(s._id)
}
function onBadge(n: TreeNode, action: string): void {
  const [k, id, lv] = n.id.split('|')
  if (action === 'files') { openSettings(id!, false, 'files', k === 'W' ? 'W' : lv ?? null); return }
  const newer = map.newerShown(id!)
  if (action === 'newer' && newer) updatePage(map.sceneMark(id!).map!, newer.id)
}

/** 三分区落点（拖放和 [⋯] 菜单同一套合法判断：canChild / siblingParent / 搬层）。 */
function drops(d: string, n: TreeNode): TreeDrops {
  if (map.readOnly || !n.id.startsWith('S|')) return {}
  const to = n.id.slice(2)
  if (d.startsWith('S|')) {
    const from = d.slice(2)
    const side = 'parent' in map.siblingParent(from, to) ? { key: 'sibling', label: '移到同级 · 按名称排' } : undefined
    const sameAtlas = (() => { const a = map.scenes.find((x) => x._id === from), b = map.scenes.find((x) => x._id === to); return !!a && !!b && map.atlasOf(a) === map.atlasOf(b) })()
    return { before: side, after: side, inside: sameAtlas && !canChild(from, to) ? { key: 'child', label: '成为子图' } : undefined }
  }
  if (d.startsWith('V|')) { const [, s] = d.split('|'); return s !== to ? { inside: { key: 'level', label: '移入此图作为一层' } } : {} }
  return {}
}
function onDrop(d: string, n: TreeNode, zone: string): void {
  const to = n.id.slice(2)
  if (zone === 'child') void setChild(d.slice(2), to)
  else if (zone === 'sibling') { const r = map.siblingParent(d.slice(2), to); if ('parent' in r) void setChild(d.slice(2), r.parent) }
  else if (zone === 'level') { const [, s, l] = d.split('|'); void moveLevel(s!, l!, to) }
}
</script>

<template>
  <div class="map-panel" data-testid="map-tree-panel">
    <div class="map-tree" data-testid="map-tree" :data-searching="match ? 'true' : undefined">
      <TreeView :nodes="nodes" :expanded="expanded" label="地图树" :drops="drops" @update:expanded="setExpanded" @activate="onActivate" @menu="onMenu" @badge="onBadge" @drop="onDrop" />
      <div v-if="match && !nodes.length" class="map-empty-note" data-testid="map-tree-none">没有找到名字里有「{{ query.trim() }}」的地图 · <button class="map-link" type="button" @click="openManage({ view: 'campaign' })">去地图管理找</button></div>
    </div>
  </div>
</template>
