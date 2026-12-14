<script setup lang="ts">
// 导入地图工作台（P8-F3 前端①，设计 P01；执行规划 §3①）：所有导入入口共用这一页。
//   态 A：拖放区上方四项（导入方式 / 地图集 / 名字或放进哪张图 / 上级或哪一层）；不选文件 = 新建空白地图。
//   态 B：识别中（真实进度 map.importStep，可取消）。
//   态 C：左栏 = 这批文件（按类别 / 按文件夹，有没分配的才出「仅看未分配」）；右栏 = 地图集 › 地图树 › 层级 › 文件，独立素材另列。
//   两栏都读同一份临时放置计划（ImportPlan，只在内存）：拖动、[分配到…]、[自动分配]、改树都只改计划；[确认导入] 一次 placePlan 落地。
//   分配了才存：没分配的不写存档；放弃 / 退出 discardAnalysis 清掉这批新存的原件。格式、读取、校验、落地全在 store / core，这里只接线。
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { DEFAULT_ATLAS_NAME, levelsOf } from '../../../core/map/data'
import type { ImportAnalysis } from '../../../core/map/content/import'
import type { AutoTarget, ImportPlan, Ref } from '../../../core/map/content/plan'
import { addAtlas, addLevel, addMap, assign, fileKind, mergePending, moveLevelOrder, removePending, rename, setNotes, setPendingParent, unassign, type DropTarget } from '../../../core/map/content/plan-edit'
import SelectField from '../../kit/SelectField.vue'
import Segmented from '../../kit/Segmented.vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import Checkbox from '../../kit/Checkbox.vue'
import { askConfirm } from '../../kit/confirm'
import MapOwnerChoice from '../library/MapOwnerChoice.vue'
import TreeView from '../tree/TreeView.vue'
import type { DropZone, TreeNode } from '../tree/types'
import { dragging } from '../tree/drag'
import { reportError } from '../actions'
import { formatOf, importTree, parseRef, whereOf } from './import-tree'

/** blank：只新建空白地图；parent / into / level / atlas：入口带来的位置；files：带过来的文件（打开就读）；shelfOnly：从书架进来 = 只收进书架。 */
const props = defineProps<{ blank?: boolean; parent: string | null; into: string | null; level?: string | null; atlas?: string | null; files?: File[] | null; shelfOnly?: boolean }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const TOP = '__top__', NEW_ATLAS = '__new__', WHOLE = '__whole__'

// ───── 态 A：四项 ─────
const owner = ref<'library' | 'branch' | 'shelf'>(props.shelfOnly ? 'shelf' : 'branch')
const ownerChoice = computed({ get: () => (owner.value === 'library' ? 'library' : 'branch'), set: (v: 'library' | 'branch') => { owner.value = v } })
const policy = ref<'merge' | 'new'>('merge')
const askOwner = computed(() => map.space === 'campaign' && mode.value === 'new' && !props.shelfOnly)
const sceneById = (id: string | null | undefined) => (id ? map.scenes.find((x) => x._id === id) ?? null : null)
const presetAtlas = (() => { const s = sceneById(props.into) ?? sceneById(props.parent); return s ? map.atlasOf(s) : props.atlas ?? map.atlasId })()
const mode = ref<'new' | 'into'>(props.into ? 'into' : 'new')
const atlasSel = ref<string>(presetAtlas && map.atlasList.some((a) => a._id === presetAtlas) ? presetAtlas : map.atlasList[0]?._id ?? NEW_ATLAS)
const newAtlasName = ref(map.atlasList.length ? '' : DEFAULT_ATLAS_NAME)
const atlasOptions = computed(() => [...map.atlasList.map((a) => ({ value: a._id, label: a.name })), { value: NEW_ATLAS, label: '＋ 新建地图集…' }])
const inAtlas = computed(() => (atlasSel.value === NEW_ATLAS ? [] : map.flatIn(atlasSel.value)))
const name = ref('')
const parent = ref<string>(props.parent ?? TOP)
const into = ref<string>(props.into ?? (map.current && map.atlasOf(map.current) === atlasSel.value ? map.current._id : inAtlas.value[0]?.scene._id ?? ''))
const intoLevel = ref<string>(props.level ?? WHOLE)
watch(inAtlas, (list) => {
  if (parent.value !== TOP && !list.some((n) => n.scene._id === parent.value)) parent.value = TOP
  if (!list.some((n) => n.scene._id === into.value)) into.value = list[0]?.scene._id ?? ''
  if (!list.length && mode.value === 'into') mode.value = 'new'
})
watch(into, () => { if (!levelsOf(sceneById(into.value) ?? { levels: [] } as never).some((l) => l._id === intoLevel.value)) intoLevel.value = WHOLE })
const indent = (depth: number) => '　'.repeat(depth)
const parentOptions = computed(() => [{ value: TOP, label: '顶层（无上级）' }, ...inAtlas.value.map((n) => ({ value: n.scene._id, label: `${indent(n.depth)}${n.scene.name}` }))])
const sceneOptions = computed(() => inAtlas.value.map((n) => ({ value: n.scene._id, label: `${indent(n.depth)}${n.scene.name}` })))
const levelOptions = computed(() => [{ value: WHOLE, label: '整张图（数据每层都有；图片加成新的一层）' }, ...[...levelsOf(sceneById(into.value) ?? { levels: [] } as never)].reverse().map((l) => ({ value: l._id, label: l.name || '（没起名的层）' }))])
const MODES = computed(() => [{ value: 'new', label: '新建地图' }, { value: 'into', label: '放进已有地图', disabled: !inAtlas.value.length, hint: '这个地图集里还没有地图' }])
const target = computed<AutoTarget>(() => (mode.value === 'into' && into.value ? { mode: 'into', scene: into.value, level: intoLevel.value === WHOLE ? null : intoLevel.value } : { mode: 'new', atlas: atlasSel.value === NEW_ATLAS ? { name: newAtlasName.value.trim() || DEFAULT_ATLAS_NAME } : { id: atlasSel.value }, parent: parent.value === TOP ? null : parent.value, name: name.value }))

// ───── 选文件 → 态 B → 态 C ─────
const fileInput = ref<HTMLInputElement | null>(null)
const folderInput = ref<HTMLInputElement | null>(null)
const over = ref(false)
const phase = ref<'pick' | 'reading' | 'plan'>('pick')
const error = ref<string | null>(null)
const analysis = shallowRef<ImportAnalysis | null>(null)
const plan = shallowRef<ImportPlan | null>(null)
const touched = ref(false)
const busy = ref(false)
let placed = false
const progress = computed(() => map.importStep)

async function pickFiles(list: File[]): Promise<void> {
  if (!list.length) return
  error.value = null
  await drop()
  phase.value = 'reading'
  try {
    const a = await map.analyzeFiles(list.map((f) => ({ path: (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name, file: f })))
    analysis.value = a
    plan.value = map.autoPlan(a, target.value)
    touched.value = false
    phase.value = 'plan'
  } catch (e) {
    phase.value = 'pick'
    error.value = e instanceof Error ? e.message : String(e)
  }
}
const onPick = (e: Event) => { const l = [...((e.target as HTMLInputElement).files ?? [])]; (e.target as HTMLInputElement).value = ''; void pickFiles(l) }
const onDrop = (e: DragEvent) => { over.value = false; void pickFiles([...(e.dataTransfer?.files ?? [])]) }
function cancelReading(): void { map.cancelImport() }
/** 放弃这批（清掉这批新存的原件；已经落地的不清）。 */
async function drop(): Promise<void> {
  const a = analysis.value
  analysis.value = null; plan.value = null
  if (a && !placed) await map.discardAnalysis(a).catch((e: unknown) => console.error('[trpg-assistant] 清理这批原件失败', e))
}
async function repick(): Promise<void> { await drop(); phase.value = 'pick' }
async function close(): Promise<void> { await drop(); modal.close(true) }
onBeforeUnmount(() => { void drop() })
if (props.files?.length) void pickFiles([...props.files])

// ───── 态 C：预览 ─────
const pv = computed(() => (analysis.value && plan.value ? map.planView(analysis.value, plan.value) : null))
const doc = computed(() => new Map((analysis.value?.docs ?? []).map((d) => [d.id, d])))
const state = computed(() => new Map((analysis.value?.states ?? []).map((s) => [s.id, s])))
const focusAtlas = computed(() => (mode.value === 'into' ? (() => { const s = sceneById(into.value); const at = s ? map.atlasOf(s) : null; return at ? `id:${at}` : null })() : atlasSel.value === NEW_ATLAS ? null : `id:${atlasSel.value}`))
const nodes = computed(() => (analysis.value && plan.value && pv.value ? importTree(analysis.value, plan.value, pv.value, { focusAtlas: focusAtlas.value }) : []))
const expanded = ref(new Set<string>())
watch(nodes, (list) => {
  // 第一次出现的节点：地图集、待建的东西、会收到文件的已有图 / 层默认展开；其余已有图收起。用户手动收起 / 展开过的不再自动改
  const fresh = (n: TreeNode): boolean => n.kind === 'file' || !!n.badges?.some((b) => b.tone === 'new') || n.children.some(fresh)
  const walk = (l: TreeNode[]) => { for (const n of l) { if (!seen.has(n.id)) { seen.add(n.id); if (n.kind === 'atlas' || fresh(n)) expanded.value.add(n.id) } walk(n.children) } }
  walk(list); expanded.value = new Set(expanded.value)
})
const seen = new Set<string>()
const journals = computed(() => (pv.value?.files ?? []).filter((f) => f.category === 'journal' || (analysis.value?.vtt[f.source]?.journal ?? 0) > 0))
const notesOn = (source: string) => !!plan.value?.puts.some((x) => x.source === source && x.as === 'notes')
const unplaced = computed(() => new Set(pv.value?.unplaced ?? []))
/** 左栏只列地图这一边的文件：只有日志的那份在独立素材里勾选（不算未分配）。 */
const mapFiles = computed(() => (pv.value?.files ?? []).filter((f) => f.category !== 'journal'))
const unplacedCount = computed(() => mapFiles.value.filter((f) => unplaced.value.has(f.source)).length)
const view = ref<'kind' | 'folder'>('kind')
const query = ref('')
const onlyUnplaced = ref(false)
watch(unplacedCount, (n) => { if (!n) onlyUnplaced.value = false })
const CATS: Array<[string, string]> = [['levels', '底图图片'], ['data', '地图数据'], ['scenes', 'VTT 场景'], ['saved', '只保存的文件（暂不能显示）']]
const visible = computed(() => mapFiles.value.filter((f) => (!onlyUnplaced.value || unplaced.value.has(f.source)) && (!query.value.trim() || f.name.toLowerCase().includes(query.value.trim().toLowerCase()))))
const groups = computed(() => {
  if (view.value === 'kind') return CATS.map(([k, label]) => ({ label, files: visible.value.filter((f) => f.category === k) })).filter((g) => g.files.length)
  const dir = (s: string) => { const e = doc.value.get(s)?.entry ?? ''; const i = e.lastIndexOf('/'); return i > 0 ? `${e.slice(0, i)}/` : '（最外层）' }
  const by = new Map<string, typeof visible.value>()
  for (const f of visible.value) { const k = dir(f.source); by.set(k, [...(by.get(k) ?? []), f]) }
  return [...by.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([label, files]) => ({ label, files }))
})
const problemsOf = (source: string): string[] => {
  const s = state.value.get(source)
  if (!s) return []
  return [...(s.read.ok ? [] : [s.read.reason]), ...(s.saved.missing.length ? [`缺少关联文件：${s.saved.missing.join('、')}`] : []), ...s.problems]
}
const sizeOf = (source: string): string => { const d = analysis.value?.loaded[source]?.items[0]?.detail as { width?: number; height?: number; gdal?: { size?: number[] } } | undefined; const w = d?.width ?? d?.gdal?.size?.[0], h = d?.height ?? d?.gdal?.size?.[1]; return w && h ? `${w}×${h}` : '' }
const metaOf = (f: { source: string; name: string; reader: string; deps: string[]; category: string }) => [formatOf(f.reader, f.name), f.category === 'levels' ? sizeOf(f.source) : '', f.deps.length ? `跟着 ${f.deps.length} 个关联文件` : ''].filter(Boolean).join(' · ')

// ───── 改计划（拖放与菜单走同一条：apply） ─────
function apply(fn: (p: ImportPlan) => ImportPlan, what = '这样放不了'): boolean {
  if (!plan.value) return false
  try { plan.value = fn(plan.value); touched.value = true; return true } catch (e) { toast.push('error', `${what}：${e instanceof Error ? e.message : String(e)}`); return false }
}
/** 树上一项 → 放到它上面是什么落点。 */
function dropTargetOf(n: TreeNode | string, name = ''): DropTarget | null {
  const id = typeof n === 'string' ? n : n.id
  const nm = typeof n === 'string' ? name : n.name
  const [k, a, b] = id.split('|')
  if (id === 'NOTES') return { kind: 'notes' }
  if (k === 'A') return { kind: 'atlas', atlas: parseRef(a!) }
  if (k === 'M' || k === 'W') return { kind: 'map', map: parseRef(a!) }
  if (k === 'L') return { kind: 'level', map: parseRef(a!), level: parseRef(b!) }
  if (k === 'N') return { kind: 'level', map: parseRef(a!), level: { native: b!, name: nm } }
  if (k === 'F') return dropTargetOf(id.slice(id.indexOf('|', 2) + 1), nm)
  return null
}
const ZONE_LABEL: Record<string, string> = { atlas: '新建成一张图', map: '放到这张图', level: '放到这一层', notes: '进笔记库' }
function zoneLabel(source: string, t: DropTarget): string {
  const kind = analysis.value ? fileKind(analysis.value, source) : 'data'
  if (t.kind === 'map') return kind === 'image' || kind === 'uvtt' ? '加成新的一层' : kind === 'fvtt' ? '建成它的子图' : '挂到整张图'
  if (t.kind === 'level') return kind === 'image' ? '当这一层底图' : '只挂这一层'
  return ZONE_LABEL[t.kind] ?? '放到这里'
}
const sourceOfDrag = (d: string): string | null => (d.startsWith('file:') ? d.slice(5) : d.startsWith('F|') ? d.split('|')[1]! : null)
const tryPlan = (fn: (p: ImportPlan) => ImportPlan): boolean => { try { fn(plan.value!); return true } catch { return false } }
function zones(dragged: string, n: TreeNode): DropZone[] {
  if (!analysis.value || !plan.value) return []
  const src = sourceOfDrag(dragged)
  const t = dropTargetOf(n)
  if (src) return t && tryPlan((p) => assign(analysis.value!, p, map.mapView, src, t)) ? [{ key: 'put', label: zoneLabel(src, t) }] : []
  if (dragged.startsWith('M|key:')) {
    const key = dragged.slice(6)
    if (n.kind === 'atlas') { const at = parseRef(n.id.slice(2)); return tryPlan((p) => setPendingParent(p, map.mapView, key, null, at)) ? [{ key: 'top', label: '放到这个集顶层' }] : [] }
    if (n.kind !== 'map') return []
    const to = parseRef(n.id.slice(2))
    return [
      ...(tryPlan((p) => setPendingParent(p, map.mapView, key, to)) ? [{ key: 'child', label: '成为子图' }] : []),
      ...(tryPlan((p) => mergePending(p, map.mapView, key, to)) ? [{ key: 'merge', label: '合成它的层级' }] : []),
    ]
  }
  return []
}
function onTreeDrop(dragged: string, n: TreeNode, zone: string): void {
  const src = sourceOfDrag(dragged)
  const t = dropTargetOf(n)
  if (src && t) { apply((p) => assign(analysis.value!, p, map.mapView, src, t)); return }
  if (dragged.startsWith('M|key:')) {
    const key = dragged.slice(6)
    if (zone === 'top') apply((p) => setPendingParent(p, map.mapView, key, null, parseRef(n.id.slice(2))))
    else if (zone === 'child') apply((p) => setPendingParent(p, map.mapView, key, parseRef(n.id.slice(2))))
    else if (zone === 'merge') apply((p) => mergePending(p, map.mapView, key, parseRef(n.id.slice(2))))
  }
}
/** 左栏文件的 [分配到…]：列出所有能放的位置（拖放的免拖等价）。 */
function targetsFor(source: string): Array<{ key: string; label: string; t: DropTarget }> {
  const out: Array<{ key: string; label: string; t: DropTarget }> = []
  const walk = (list: TreeNode[], path: string[]) => {
    for (const n of list) {
      if (n.kind === 'file') continue
      const t = n.kind === 'group' ? null : dropTargetOf(n)
      const here = [...path, n.name]
      if (t && tryPlan((p) => assign(analysis.value!, p, map.mapView, source, t))) out.push({ key: n.id, label: `${here.join(' › ')}（${zoneLabel(source, t)}）`, t })
      walk(n.children, here)
    }
  }
  walk(nodes.value, [])
  return out
}
const fileMenu = (source: string): MenuItem[] => {
  const list = targetsFor(source).map((x) => ({ key: x.key, label: x.label }))
  return [...(list.length ? list : [{ key: '__none', label: '没有能放的位置（先在右边新建地图）', disabled: true }]), ...(unplaced.value.has(source) ? [] : [{ key: '__unassign', label: '移回未分配', sep: true }])]
}
function onFileMenu(source: string, key: string): void {
  if (key === '__unassign') { apply((p) => unassign(p, source)); return }
  const t = targetsFor(source).find((x) => x.key === key)?.t
  if (t) apply((p) => assign(analysis.value!, p, map.mapView, source, t))
}
/** 单个文件 [自动分配]：右边只有一张图（或一个落点）时放过去；多张图不猜，提示原因。 */
function autoOne(source: string): void {
  const kind = analysis.value ? fileKind(analysis.value, source) : 'data'
  const maps: TreeNode[] = []
  const walk = (l: TreeNode[]) => { for (const n of l) { if (n.kind === 'map') maps.push(n); walk(n.children) } }
  walk(nodes.value)
  const cands = kind === 'image' || kind === 'fvtt' || kind === 'uvtt' ? nodes.value.filter((n) => n.kind === 'atlas' && (n.badges?.length || n.id === `A|${focusAtlas.value}`)) : maps
  if (cands.length !== 1) { toast.push('info', cands.length ? '右边有好几张可放的地图，没法自动判断归属：请拖到目标地图，或点「分配到…」' : '右边还没有能放的地图：先拖到地图集里新建，或点「分配到…」'); return }
  const t = dropTargetOf(cands[0]!)
  if (t) apply((p) => assign(analysis.value!, p, map.mapView, source, t))
}
async function reAuto(): Promise<void> {
  if (!analysis.value) return
  if (touched.value && !(await askConfirm({ title: '重新自动解析', message: '按文件写明的关系重新排一遍？你手动调过的位置会被重置。', confirmLabel: '重新排' }))) return
  plan.value = map.autoPlan(analysis.value, target.value); touched.value = false
}
// 改名 / 新建：右栏顶部一条输入（树里不嵌输入框）
const naming = ref<{ key: string | null; what: 'rename' | 'atlas' | 'map' | 'level'; at?: Ref; parent?: Ref | null; text: string } | null>(null)
function commitName(): void {
  const n = naming.value
  naming.value = null
  if (!n || !n.text.trim()) return
  if (n.what === 'rename' && n.key) apply((p) => rename(p, n.key!, n.text))
  else if (n.what === 'atlas') apply((p) => addAtlas(p, n.text).plan)
  else if (n.what === 'map' && n.at) apply((p) => addMap(p, n.at!, n.parent ?? null, n.text).plan)
  else if (n.what === 'level' && n.at) apply((p) => addLevel(p, n.at!, n.text).plan)
}
function onNodeMenu(n: TreeNode, key: string): void {
  const [k, a, b] = n.id.split('|')
  if (k === 'F') { if (key === 'unassign') apply((p) => unassign(p, a!)); return }
  const keyOf = (r: string) => (r.startsWith('key:') ? r.slice(4) : null)
  if (k === 'A') {
    if (key === 'map') naming.value = { key: null, what: 'map', at: parseRef(a!), parent: null, text: '' }
    else if (key === 'rename') naming.value = { key: keyOf(a!), what: 'rename', text: n.name }
    else if (key === 'remove') apply((p) => removePending(p, keyOf(a!)!))
    return
  }
  if (k === 'M') {
    const mk = keyOf(a!)
    const at = (() => { const m = plan.value?.maps.find((x) => x.key === mk); if (m) return m.atlas; const s = sceneById(a!.slice(3)); const x = s ? map.atlasOf(s) : null; return x ? { id: x } : null })()
    if (key === 'child' && at) naming.value = { key: null, what: 'map', at, parent: parseRef(a!), text: '' }
    else if (key === 'rename') naming.value = { key: mk, what: 'rename', text: n.name }
    else if (key === 'level') naming.value = { key: null, what: 'level', at: parseRef(a!), text: '' }
    else if (key === 'top' && mk) apply((p) => setPendingParent(p, map.mapView, mk, null))
    else if (key === 'remove' && mk) apply((p) => removePending(p, mk))
    return
  }
  if (k === 'L') {
    const lk = keyOf(b!)
    if (!lk) return
    if (key === 'rename') naming.value = { key: lk, what: 'rename', text: n.name }
    else if (key === 'up') apply((p) => moveLevelOrder(p, lk, -1))
    else if (key === 'down') apply((p) => moveLevelOrder(p, lk, 1))
    else if (key === 'remove') apply((p) => removePending(p, lk))
  }
}
const onActivate = (n: TreeNode) => { if (n.children.length) { const s = new Set(expanded.value); if (s.has(n.id)) s.delete(n.id); else s.add(n.id); expanded.value = s } }
function onLeftDragStart(e: DragEvent, source: string): void { dragging.value = `file:${source}`; e.dataTransfer?.setData('text/plain', source); if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move' }
const notesNode = computed<TreeNode>(() => ({ id: 'NOTES', kind: 'group', name: '本战役笔记库', meta: '独立素材，地图只引用它', children: [] }))
const notesZones = (d: string) => zones(d, notesNode.value)
const notesOver = ref(false)
function onNotesDrop(): void { const d = dragging.value; dragging.value = null; notesOver.value = false; const s = d ? sourceOfDrag(d) : null; if (s) apply((p) => setNotes(p, s, true)) }

// ───── 底栏：即将写入 + 校验 + 确认 ─────
const summary = computed(() => {
  const p = plan.value
  if (!p) return ''
  const notes = p.puts.filter((x) => x.as === 'notes').reduce((n, x) => n + (analysis.value?.vtt[x.source]?.journal ?? 0), 0)
  const newLevels = p.levels.filter((l) => !l.native).length
  const parts = [p.atlases.length ? `新建 ${p.atlases.length} 个地图集` : '', p.maps.length ? `${p.maps.length} 张地图` : '', newLevels ? `${newLevels} 个层级` : '', p.puts.filter((x) => x.as === 'data').length ? `${p.puts.filter((x) => x.as === 'data').length} 份数据` : '', p.puts.some((x) => x.as === 'base') ? `换 ${p.puts.filter((x) => x.as === 'base').length} 张底图` : '', notes ? `${notes} 篇笔记` : '']
  const skip = unplacedCount.value + journals.value.filter((f) => !notesOn(f.source) && f.category === 'journal').length
  return `即将写入：${parts.filter(Boolean).join('、') || '没有内容'}${skip ? `；跳过 ${skip} 份未分配的文件（不保存）` : ''}`
})
const problems = computed(() => pv.value?.problems ?? [])
const nothing = computed(() => !!plan.value && !plan.value.maps.length && !plan.value.levels.length && !plan.value.puts.length)
const canPlace = computed(() => !busy.value && !map.readOnly && !problems.value.length && !nothing.value)
const ownedNote = () => (map.space === 'library' ? '（放在书架草稿里，发布后才成为书架版本）' : owner.value === 'shelf' ? '，已存入地图库书架' : owner.value === 'library' ? '。已存入地图库书架，撤销只撤本战役这一步，不会删书架上的地图' : '（仅保存在当前战役）')

async function place(): Promise<void> {
  const a = analysis.value, p = plan.value
  if (!a || !p || !canPlace.value) return
  busy.value = true
  try {
    const res = await map.placePlan(a, p)
    placed = true
    // 归属：战役里用户明确选了「存入书架」才进书架；没开战役 = 留在书架草稿，不自动发布（驾驶员 D-Q3：明确发布动作）
    if (map.space === 'campaign' && owner.value !== 'branch') await map.settleNew(Object.values(res.maps), owner.value, '导入', policy.value)
    const notes = p.puts.filter((x) => x.as === 'notes').length
    toast.push('success', `已导入：${Object.keys(res.maps).length ? `新建 ${Object.keys(res.maps).length} 张地图` : '放进已有地图'}${notes ? `，笔记进了本战役笔记库` : ''}${res.dropped.length ? `；跳过 ${res.dropped.length} 份未分配的文件` : ''}${ownedNote()}`)
    analysis.value = null; plan.value = null
    modal.close(true)
  } catch (e) { reportError(e, '导入没完成') } finally { busy.value = false }
}

// ───── 只新建空白地图（不选文件） ─────
const canBlank = computed(() => !busy.value && !map.readOnly && mode.value === 'new' && !!name.value.trim() && (atlasSel.value !== NEW_ATLAS || !!newAtlasName.value.trim()))
async function createBlank(): Promise<void> {
  if (!canBlank.value) return
  busy.value = true
  try {
    const at = atlasSel.value === NEW_ATLAS ? await map.createAtlas(newAtlasName.value) : atlasSel.value
    const id = await map.create({ name: name.value, parent: parent.value === TOP ? null : parent.value, atlas: at, image: null })
    await map.settleNew([id], owner.value, '新建', policy.value)
    toast.push('success', `已新建空白地图「${name.value.trim()}」${map.space === 'library' || owner.value === 'shelf' ? '，已存入地图库书架' : owner.value === 'library' ? '，已存入地图库书架' : '（仅保存在当前战役）'}`)
    modal.close(true)
  } catch (e) { reportError(e, '新建没成功') } finally { busy.value = false }
}
const tab = ref<'files' | 'tree'>('files')
</script>

<template>
  <div class="map-wb" data-testid="map-import" :data-phase="phase">
    <!-- 态 A：四项在拖放区上方 -->
    <template v-if="phase === 'pick'">
      <div v-if="!blank" class="map-form__row">
        <span class="map-form__label">导入方式</span>
        <Segmented v-model="mode" :options="MODES" label="导入方式" />
      </div>
      <div class="map-form__row">
        <span class="map-form__label">目标地图集</span>
        <SelectField v-model="atlasSel" :options="atlasOptions" label="目标地图集" data-testid="map-atlas-select" />
        <input v-if="atlasSel === NEW_ATLAS" v-model="newAtlasName" class="map-input" type="text" maxlength="60" placeholder="新地图集的名字，例：位面·深渊" data-testid="map-atlas-new-name">
      </div>
      <template v-if="mode === 'new'">
        <label class="map-form__row">
          <span class="map-form__label">地图名字</span>
          <input v-model="name" class="map-input" type="text" maxlength="80" data-testid="map-name" :placeholder="blank ? '例：深水城' : '留空则按文件名自动命名'">
        </label>
        <div class="map-form__row">
          <span class="map-form__label">上级地图</span>
          <SelectField v-model="parent" :options="parentOptions" label="上级地图" data-testid="map-parent" />
        </div>
      </template>
      <template v-else>
        <div class="map-form__row">
          <span class="map-form__label">放进哪张图</span>
          <SelectField v-model="into" :options="sceneOptions" label="放进哪张图" data-testid="map-into" />
        </div>
        <div class="map-form__row">
          <span class="map-form__label">哪一层</span>
          <SelectField v-model="intoLevel" :options="levelOptions" label="哪一层" data-testid="map-into-level" />
        </div>
      </template>
      <MapOwnerChoice v-if="askOwner" v-model="ownerChoice" v-model:policy="policy" :atlas-name="atlasSel === NEW_ATLAS ? newAtlasName.trim() : map.atlasList.find((a) => a._id === atlasSel)?.name" />
      <template v-if="!blank">
        <div
class="map-drop" role="button" tabindex="0" :data-over="over" data-testid="map-drop"
          @click="fileInput?.click()" @keydown.enter.prevent="fileInput?.click()" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="onDrop">
          <Icon name="upload-simple" /><span>拖入地图文件，或点这里选择</span>
        </div>
        <div class="map-form__inline">
          <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-pick-files" @click="fileInput?.click()">选择文件</button>
          <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-pick-folder" @click="folderInput?.click()">选择文件夹</button>
        </div>
        <p class="map-pos__hint">支持图片、SVG、GeoJSON、QGIS 工程、KML、GeoPackage、UVTT、FVTT 场景和日志等；认不出的文件也会照样保存原文件。</p>
        <input ref="fileInput" type="file" multiple hidden data-testid="map-file" @change="onPick">
        <input ref="folderInput" type="file" webkitdirectory hidden data-testid="map-dir" @change="onPick">
        <div v-if="error" class="map-error" role="alert"><Icon name="warning" :size="14" /> {{ error }}</div>
      </template>
      <div class="map-actions">
        <button class="trpg-btn" type="button" @click="close">取消</button>
        <button v-if="mode === 'new'" class="trpg-btn" :class="blank ? 'trpg-btn--primary' : ''" type="button" :disabled="!canBlank" :title="!name.trim() ? '先写地图名字' : undefined" data-testid="map-submit" @click="createBlank">{{ busy ? '正在处理…' : blank ? '创建地图' : '不选文件，直接新建空白地图' }}</button>
      </div>
    </template>

    <!-- 态 B：识别中 -->
    <template v-else-if="phase === 'reading'">
      <div class="map-recog" role="status" data-testid="map-reading"><Icon name="circle-notch" :size="16" /> 正在识别文件…{{ progress ? ` ${progress.done} / ${progress.total}` : '' }}</div>
      <p class="map-pos__hint">取消不会改动当前地图，并会清掉这次读进来的临时文件。</p>
      <div class="map-actions"><button class="trpg-btn" type="button" data-testid="map-cancel-reading" @click="cancelReading">取消导入</button></div>
    </template>

    <!-- 态 C：左右双栏 -->
    <template v-else-if="analysis && plan && pv">
      <div class="map-wb__head">
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-reauto" @click="reAuto"><Icon name="arrow-clockwise" :size="14" /> 重新自动解析</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-repick" @click="repick"><Icon name="plus" :size="14" /> 重新选文件</button>
      </div>
      <div v-if="unplacedCount || analysis.problems.length" class="map-wb__banner" data-tone="warn" role="status" data-testid="map-plan-banner">
        <Icon name="warning" :size="14" /> 已分配 {{ mapFiles.length - unplacedCount }} 项<template v-if="unplacedCount"> · {{ unplacedCount }} 项没法自动判断归属（未分配，确认时不保存）</template>
        <ul v-if="analysis.problems.length"><li v-for="x in analysis.problems" :key="x">{{ x }}</li></ul>
      </div>
      <div class="map-wb__tabs"><Segmented v-model="tab" :options="[{ value: 'files', label: `待分配文件 (${mapFiles.length})` }, { value: 'tree', label: '地图树与笔记' }]" label="切换栏" /></div>
      <div class="map-wb__cols" :data-tab="tab">
        <section class="map-wb__col map-wb__col--files" aria-label="待导入文件">
          <h3>待导入文件（{{ mapFiles.length }} 项）</h3>
          <div class="map-wb__head">
            <Segmented v-model="view" :options="[{ value: 'kind', label: '按类别' }, { value: 'folder', label: '按文件夹' }]" label="文件视图" />
            <input v-model="query" class="map-input" type="search" placeholder="搜文件…" aria-label="搜文件" style="flex:1 1 100px">
            <button v-if="unplacedCount" class="trpg-btn trpg-btn--small" :class="onlyUnplaced ? 'trpg-btn--primary' : 'trpg-btn--quiet'" type="button" :aria-pressed="onlyUnplaced" data-testid="map-only-unplaced" @click="onlyUnplaced = !onlyUnplaced">仅看未分配 ({{ unplacedCount }})</button>
          </div>
          <div class="map-wb__list" data-testid="map-plan-files">
            <template v-for="g in groups" :key="g.label">
              <div class="map-wb__group">{{ g.label }}（{{ g.files.length }}）</div>
              <div v-for="f in g.files" :key="f.source" class="map-wb__file" :data-source="f.source" :data-placed="!unplaced.has(f.source)" data-testid="map-plan-file">
                <span class="map-tnode__grip" draggable="true" :aria-label="`拖动「${f.name}」`" @dragstart="onLeftDragStart($event, f.source)" @dragend="dragging = null"><Icon name="dots-six-vertical" :size="14" /></span>
                <span class="map-wb__file-name">{{ f.name }} <span class="map-row__meta">{{ metaOf(f) }}</span></span>
                <span class="map-tnode__badge" :data-tone="unplaced.has(f.source) ? 'warn' : 'ok'">{{ unplaced.has(f.source) ? '未分配' : '已分配' }}</span>
                <button v-if="unplaced.has(f.source)" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-auto-one" @click="autoOne(f.source)">自动分配</button>
                <MoreMenu text="分配到…" :label="`把「${f.name}」分配到`" :items="fileMenu(f.source)" testid="map-assign" @select="onFileMenu(f.source, $event)" />
                <span v-if="!unplaced.has(f.source)" class="map-wb__file-sub">→ {{ whereOf(pv, f.source).join('；') }}</span>
                <span v-else class="map-wb__file-sub">未分配 · 确认时不保存</span>
                <span v-for="x in problemsOf(f.source)" :key="x" class="map-wb__file-sub" style="color:var(--danger-text)"><Icon name="warning" :size="12" /> {{ x }}</span>
              </div>
            </template>
            <div v-if="!groups.length" class="map-empty-note">{{ mapFiles.length ? '没有符合的文件' : '这批里只有笔记，右边勾选要不要进笔记库' }}</div>
          </div>
        </section>
        <section class="map-wb__col map-wb__col--tree" aria-label="地图集与地图树">
          <h3>地图集与地图树</h3>
          <div v-if="naming" class="map-wb__head" data-testid="map-plan-naming">
            <input v-model="naming.text" class="map-input" type="text" maxlength="80" :placeholder="naming.what === 'atlas' ? '新地图集的名字' : naming.what === 'map' ? '新地图的名字' : naming.what === 'level' ? '新层级的名字' : '新名字'" style="flex:1 1 140px" data-testid="map-plan-name" @keydown.enter.prevent="commitName" @keydown.esc.stop.prevent="naming = null">
            <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="map-plan-name-ok" @click="commitName">确定</button>
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="naming = null">取消</button>
          </div>
          <div class="map-wb__list">
            <TreeView v-model:expanded="expanded" :nodes="nodes" :zones="zones" label="导入后的地图树" toolbar testid="map-plan-tree" @activate="onActivate" @menu="onNodeMenu" @drop="onTreeDrop">
              <template #bar><button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-plan-add-atlas" @click="naming = { key: null, what: 'atlas', text: '' }"><Icon name="plus" :size="14" /> 新地图集</button></template>
            </TreeView>
            <div
v-if="journals.length || dragging" class="map-wb__notes" :data-over="notesOver" data-testid="map-plan-notes"
              @dragover="(e) => { if (dragging && notesZones(dragging).length) { e.preventDefault(); notesOver = true } }" @dragleave="notesOver = false" @drop.prevent="onNotesDrop">
              <div class="map-wb__group"><Icon name="book-open-text" :size="12" /> 独立素材 · 本战役笔记库（地图只引用它，不挂在某一层上）</div>
              <div v-for="f in journals" :key="f.source" class="map-wb__file" data-testid="map-plan-note">
                <Checkbox :model-value="notesOn(f.source)" :label="`把「${f.name}」里的日志放进笔记库`" @update:model-value="apply((p) => setNotes(p, f.source, $event))">{{ f.name }}</Checkbox>
                <span class="map-row__meta">含 {{ analysis.vtt[f.source]?.journal ?? 0 }} 篇日志</span>
                <span class="map-wb__file-sub">{{ notesOn(f.source) ? '勾选 = 整份进本战役笔记库；FVTT 场景里的地图笔记标记照样指到这些日志' : '不勾 = 不导入这份里的日志' }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
      <div v-if="problems.length" class="map-wb__banner" data-tone="warn" role="alert" data-testid="map-plan-problems">
        现在还不能确认导入：<ul><li v-for="x in problems" :key="x">{{ x }}</li></ul>
      </div>
      <MapOwnerChoice v-if="askOwner && plan.maps.length" v-model="ownerChoice" v-model:policy="policy" :atlas-name="plan.atlases[0]?.name ?? map.atlasList.find((a) => a._id === atlasSel)?.name" />
      <div class="map-wb__foot">
        <span data-testid="map-plan-summary">{{ summary }}<br><span class="map-row__meta">{{ map.space === 'campaign' ? owner === 'branch' ? '仅保存在当前战役，不改地图库书架。' : '确认后同时存入地图库书架。' : '没开战役：导入的地图放在书架草稿里，要在地图管理里明确发布。' }}</span></span>
        <span class="map-form__inline">
          <button class="trpg-btn" type="button" data-testid="map-plan-cancel" @click="close">取消</button>
          <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canPlace" :title="nothing ? '没有要导入的内容' : problems.length ? '先处理上面的问题' : undefined" data-testid="map-plan-place" @click="place">{{ busy ? '正在导入…' : '确认导入' }}</button>
        </span>
      </div>
    </template>
  </div>
</template>
