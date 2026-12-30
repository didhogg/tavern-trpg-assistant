<script setup lang="ts">
// 顶级【笔记】页左栏（§3.2、§3.5、§3.8）：搜索扁平结果流 + [文件夹 | 按关联] 2 模式 + 最近打开（最多 5 篇）+ 动态药丸 1 层分组。
// 提供文件操作、JSON/CSV/TSV/PSV 导入、导出、拖拽/无拖拽整理与「未整理」就地管理菜单。
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { MINE, chainTo, flatRows, folds, noteModel, type NoteNode, type NoteTreeRow, type Unit } from '../../core/map/note-rows'
import { isBox, moveTo, places, planMove, positions, refOf, sibsOf, stepOf, boxOf, takesKids, type NoteMove, type Step } from '../../core/map/note-moves'
import { unitKey } from '../../core/map/note-places'
import type { BoxRef } from '../../core/map/note-order'
import type { SortMode } from '../../core/map/tree'
import { noteSubjects, type NoteSubjectGroup, type NoteSubjectItem } from '../../core/notes/subject-registry'
import { useCampaignStore } from '../../stores/campaign'
import { usePillTextStore } from '../../stores/pill-texts'
import { useRosterStore } from '../../stores/roster'
import { useToastStore } from '../../stores/toast'
import { downloadBytes } from '../download'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import TreeView from '../kit/tree/TreeView.vue'
import { useFolds, freshFolds } from '../kit/tree/folds'
import { askMoveTo } from '../kit/tree/ask'
import type { Drop, TreeApi, TreeRow, Zone } from '../kit/tree/types'
import type { DragSrc } from '../kit/tree/use-drag'
import { openAddMap } from '../map-next/add-map'
import { rowKey, useNoteOps } from '../map-next/notes/note-ops'
import { putMenu, usePutNotes } from '../map-next/notes/pick-notes'
import type { Place } from '../map-next/notes/places-of'
import { expandUnits, useNotePlaces } from '../map-next/notes/use-places'
import { goPlace, goToObject, goToPerson, goToPlace } from '../map-next/notes/open-target'
import { wantRow } from '../map-next/notes/tree-state'
import { filterRecent, matchPieces, searchNotes, unorganizedNotes, type RecentItem, type SearchHitRow, type SubjectEnv } from './note-views'
import { ensureBuiltInSubjects } from './register-subjects'

ensureBuiltInSubjects()

type Row = NoteTreeRow & TreeRow

const props = defineProps<{
  activeUnit: string | null
  recent: readonly RecentItem[]
}>()

const emit = defineEmits<{
  open: [target: { note: string; page: string | null; find?: string; edit?: boolean }]
  draft: [draft: { folder?: string | null; under?: string; top?: boolean; book?: string; name?: string }]
}>()

const { ui, map, books, placed, placements } = useNotePlaces()
const campaign = useCampaignStore(), roster = useRosterStore(), toast = useToastStore(), pillTexts = usePillTextStore()
const ops = useNoteOps(ui), put = usePutNotes(ui), fail = ops.fail

const mode = ref<'folder' | 'related'>('folder')
const pill = ref<string>('map')
const order = ref<SortMode>('manual')
const recentOpen = ref(false)
const typed = ref(''), query = ref('')
let waitTimer: ReturnType<typeof setTimeout> | undefined
watch(typed, (v) => { clearTimeout(waitTimer); if (!v) query.value = ''; else waitTimer = setTimeout(() => { query.value = v }, 150) })
watch(query, (v) => { if (v !== typed.value) { clearTimeout(waitTimer); typed.value = v } })
onBeforeUnmount(() => clearTimeout(waitTimer))

const searching = computed(() => !!query.value.trim())
const tree = ref<TreeApi | null>(null)
const selected = ref<string | null>(null)
const foldsState = ref(freshFolds())
const file = ref<HTMLInputElement | null>(null)
let lastOwner = ''
watch(() => campaign.owner?.ownerKey ?? '', (k) => {
  if (k === lastOwner) return
  lastOwner = k
  foldsState.value = freshFolds()
  selected.value = null
  query.value = ''
}, { immediate: true })

// ───── 唯一文件柜目录树（不含旧 4 组挂载树） ─────
const model = computed(() => (void pillTexts.version, noteModel({
  groups: { maps: [], people: [] },
  notes: map.visibleNotes,
  folders: map.allNoteFolders,
  books: books.value,
  placed: new Set(),
  order: order.value,
  limited: !ui.full.value,
  data: map.isDataNote,
  exists: (id) => map.noteById.has(id),
})))
const mineRoot = computed(() => model.value.roots.at(-1)!)
const cabinetRoots = computed(() => mineRoot.value?.kids ?? [])

const fState = useFolds(foldsState, {
  query: computed(() => ''),
  first: () => false,
  all: () => folds(cabinetRoots.value).map((n) => n.key),
  stay: () => chainTo(cabinetRoots.value, (n) => n.key === selected.value)?.above.map((n) => n.key) ?? [],
})
const isOpen = (n: { key: string }): boolean => fState.isOpen(n.key)

const unitPlaces = (note: string, page: string | null): Place[] => {
  const list = placements.value.byUnit.get(unitKey({ note, page })) ?? (page === null ? placements.value.byNote.get(note) : undefined) ?? []
  return list.map((p) => ({ key: p.key, name: p.name, holder: p.holder, info: p.info, ...(p.pins ? { pins: p.pins } : {}) }))
}
const primaryBadge = (note: string, page: string | null): string => {
  const list = unitPlaces(note, page)
  if (!list.length) return ''
  return list.length === 1 ? list[0]!.name : `${list[0]!.name} 等 ${list.length} 处`
}

const RO = '这个窗口只能查看，不能修改', FULL = '限知下看不全，先切到全知'
const off = (needFull = false): Pick<MenuItem, 'disabled' | 'reason'> => (map.readOnly ? { disabled: true, reason: RO } : needFull && !ui.full.value ? { disabled: true, reason: FULL } : {})
const isVirtualFolder = (n: NoteNode): boolean => n.kind === 'folder' && !!n.at?.startsWith('origin-scene:')
const renames = (r: NoteTreeRow): boolean => !map.readOnly && (!!r.node.unit || r.kind === 'folder' || r.kind === 'book')

const rows = computed((): Row[] => flatRows(cabinetRoots.value, { open: isOpen, query: '', selected: selected.value, unit: props.activeUnit, notes: map.visibleById })
  .map((r) => {
    const hint = r.node.unit ? primaryBadge(r.node.unit.note, r.node.unit.page) : ''
    return {
      ...r,
      ...(hint ? { hint } : {}),
      ...(renames(r) ? { rename: true } : {}),
      ...(!map.readOnly && (r.node.unit || (isBox(r.node) && !isVirtualFolder(r.node))) ? { drag: true } : {}),
      ...((!r.node.unit && isBox(r.node)) || (!map.readOnly && takesKids(r.node)) ? { into: true } : {}),
      menu: () => menuOf(r),
    }
  }))

// ───── 最近打开（严格按 visibleById 过滤，限知立刻清秘密） ─────
const recentList = computed(() => filterRecent(props.recent, map.visibleById))

// ───── 全文扁平搜索结果 ─────
const searchHits = computed<SearchHitRow[]>(() => searchNotes(
  map.visibleNotes,
  map.allNoteFolders,
  books.value,
  query.value,
  { full: ui.full.value, primaryPlace: (note, page) => primaryBadge(note, page) },
))

// ───── 按关联动态药丸与 1 层分组（复用唯一可见挂接结果 placements） ─────
const adapters = computed(() => noteSubjects.list())
const subjectEnv = computed<SubjectEnv>(() => {
  const cur = placements.value
  const layerScene = cur.layerScene
  const actorUnitsOf = (actorId: string): Unit[] => map.heldRowsOf({ kind: 'actor', actor: actorId }).flatMap((r): Unit[] => expandUnits(map, cur.books, r.note, r.page))
  return {
    scenes: map.scenes as never,
    currentSceneId: map.current?._id ?? null,
    visibleById: map.visibleById,
    books: cur.books,
    held: cur.held.filter((h) => h.holder.kind !== 'actor').map(({ holder, notes }) => ({ holder, notes })),
    pins: cur.pins.map((p) => ({ scene: p.scene, pin: p.pin, note: p.note, page: p.page, name: p.pinName, unitName: p.unitName })),
    sceneOf: (layer) => layerScene.get(layer) ?? null,
    thingName: (h) => cur.describe(h) ?? '',
    roster: roster.rows.map((r) => ({ id: r.id, name: r.name, category: r.category })),
    projections: cur.projections,
    actorUnitsOf,
  }
})

const relatedGroups = computed<NoteSubjectGroup[]>(() => {
  if (mode.value !== 'related' || searching.value || pill.value === 'unorganized') return []
  const a = adapters.value.find((x) => x.id === pill.value)
  return a ? a.groups(subjectEnv.value) : []
})
const unorganized = computed(() => (mode.value === 'related' && !searching.value && pill.value === 'unorganized' ? unorganizedNotes(map.visibleNotes, map.allNoteFolders, placed.value, books.value) : []))
const groupOpen = reactive<Record<string, boolean>>({})
const isGroupOpen = (g: NoteSubjectGroup): boolean => groupOpen[`${pill.value}:${g.id}`] ?? !!g.pinTop
const toggleGroup = (g: NoteSubjectGroup): void => { groupOpen[`${pill.value}:${g.id}`] = !isGroupOpen(g) }

function relatedMenu(g: NoteSubjectGroup, it: NoteSubjectItem): MenuItem[] {
  const takeLabel = it.pins
    ? `从「${g.name}」去掉这个图钉`
    : it.projected
      ? `从「${it.projected.personName}」拿掉`
      : `从「${g.name}」拿掉`
  return [
    { key: 'open', label: '打开阅读' },
    ...(it.target && it.target.kind !== 'actor' ? [{ key: 'locate', label: '在地图上定位' }] : []),
    ...(it.target?.kind === 'actor' ? [{ key: 'person', label: '打开人物卡' }] : []),
    ...(it.holder || it.pins ? [{ key: 'off', label: takeLabel, sep: true, ...off() }] : []),
  ]
}
async function onRelatedMenu(k: string, g: NoteSubjectGroup, it: NoteSubjectItem): Promise<void> {
  if (k === 'open') { emit('open', { note: it.note, page: it.page }); return }
  if (k === 'person' && it.target?.kind === 'actor') { goToPerson(it.target.actor); return }
  if (k === 'locate' && it.target) {
    if (it.pins) goPlace({ key: it.key, name: g.name, info: it.target, holder: null, pins: it.pins })
    else if (it.target.kind === 'scene') goToPlace(`scene:${it.target.scene}`)
    else if (it.target.kind === 'feature') goToPlace(`${it.target.layer}/${it.target.feature}`)
    else if (it.target.kind === 'embedded') goToObject(it.target)
    return
  }
  if (k === 'off') {
    try {
      await ops.takeOff({ note: it.note, page: it.page }, { name: it.projected?.personName ?? g.name, holder: it.holder ?? null, ...(it.pins ? { pins: it.pins } : {}) })
    } catch (e) { fail('没能拿掉', e) }
  }
}
function jumpGroup(g: NoteSubjectGroup): void {
  if (!g.target) { toggleGroup(g); return }
  if (g.target.kind === 'actor') goToPerson(g.target.actor)
  else if (g.target.kind === 'scene') goToPlace(`scene:${g.target.scene}`)
  else toggleGroup(g)
}

// ───── 文件夹树点击与菜单 ─────
function openRow(r: Row): void {
  selected.value = r.key
  if (r.node.unit) { emit('open', { note: r.node.unit.note, page: r.node.unit.page }); return }
  fState.setOpen(r.key, !isOpen(r.node))
}
function unorgMenu(u: { note: string; page: string | null; name: string }): MenuItem[] {
  const n = map.visibleById.get(u.note)
  const no = ui.full.value ? {} : { disabled: true, reason: FULL }
  return [
    { key: 'open', label: '打开阅读' },
    { key: 'put', label: '放到', children: putMenu(), ...off() },
    { key: 'move', label: '移到文件夹…', ...off() },
    { key: 'secret', label: n?.secret ? '取消秘密' : '设为秘密', ...off() },
    { key: 'export', label: '导出…', ...no },
    { key: 'delete', label: '删除笔记', danger: true, sep: true, ...off(true) },
  ]
}
async function onUnorgMenu(k: string, u: { note: string; page: string | null; name: string }): Promise<void> {
  const unit: Unit = { note: u.note, page: u.page }
  try {
    if (k === 'open') { emit('open', unit); return }
    if (k.startsWith('put:')) { put.to(unit, u.name, k); return }
    if (k === 'move') {
      const list = places(mineRoot.value, undefined, null)
      const got = await askMoveTo({ title: '移到…', lead: `把「${u.name}」移到`, choices: list.map((p) => ({ ...p, ...(p.key ? { icon: 'folder-simple' } : {}) })) })
      if (!got) return
      const to = list.find((p) => p.key === got.key)!
      await goMove({ do: 'file', unit, into: to.box, before: null }, to.box ? `已放进「${to.label}」` : '已放到最外层')
      return
    }
    if (k === 'secret') { const n = map.visibleById.get(u.note); if (n) await ops.setSecret(unit, !n.secret); return }
    if (k === 'export') { file64(map.exportNoteText(u.note, u.page), u.name); return }
    if (k === 'delete') await ops.removeNote(unit)
  } catch (e) { fail('没能完成', e) }
}

const placesIn = (n: NoteNode): Place[] => (n.unit ? unitPlaces(n.unit.note, n.unit.page) : [])
function offItems(at: Place[]): MenuItem[] {
  const l = at.map((p, i) => ({ key: `off:${i}`, label: p.name, ...off() }))
  return !l.length ? [] : l.length === 1 ? [{ ...l[0]!, label: `从「${at[0]!.name}」拿掉` }] : [{ key: 'offs', label: '从哪里拿掉', children: l, ...off() }]
}
function arrange(n: NoteNode): MenuItem {
  const l = sibsOf(n), i = l.indexOf(n), why = order.value === 'name' ? '按名称排列中，先切到手动顺序' : ''
  const it = (key: string, label: string, stop: boolean): MenuItem => ({ key, label, ...(why ? { disabled: true, reason: why } : stop ? { disabled: true } : {}) })
  return { key: 'arrange', label: '整理位置', ...off(), children: [it('m:up', '上移', i <= 0), it('m:down', '下移', i === l.length - 1), it('m:first', '移到最前', i <= 0), it('m:last', '移到最后', i === l.length - 1), it('m:at', '移到指定位置…', l.length < 2), { key: 'm:to', label: '移到…', sep: true }] as MenuItem['children'] }
}
function menuOf(r: NoteTreeRow): MenuItem[] {
  const n = r.node, no = ui.full.value ? {} : { disabled: true, reason: FULL }
  if (n.unit) {
    const at = placesIn(n)
    return [
      ...(takesKids(n) ? [{ key: 'write', label: '在这里写下级篇', ...off() }] : []),
      { key: 'rename', label: '改名', keys: 'F2', ...off() },
      ...(at.length ? [{ key: 'at', label: '出现在', children: at.map((p, i) => ({ key: `at:${i}`, label: p.name })) }] : []),
      { key: 'put', label: '放到', children: putMenu(), ...off() },
      ...offItems(at),
      { ...arrange(n), sep: true },
      { key: 'copy', label: '复制一份', ...off() },
      { key: 'secret', label: n.secret ? '取消秘密' : '设为秘密', ...off() },
      { key: 'export', label: '导出…', ...no },
      { key: 'delete', label: '删除笔记', keys: 'Delete', danger: true, sep: true, ...off(true) },
    ]
  }
  const virt = isVirtualFolder(n)
  return [
    { key: 'write', label: '在这里写一篇', ...off() },
    { key: 'folder', label: '在这里建文件夹', ...off() },
    { key: 'rename', label: '改名', keys: 'F2', ...off() },
    ...(virt ? [] : [{ ...arrange(n), sep: true }]),
    { key: 'import', label: '导入到这里…', ...off() },
    ...(n.kind === 'book' ? [{ key: 'secret', label: n.secret ? '取消秘密' : '设为秘密', ...off() }] : []),
    { key: 'export', label: '导出…', ...no },
    ...(virt ? [{ key: 'delete', label: '删除文件夹', danger: true, sep: true, disabled: true, reason: '原地图目录随地图自动生成，可先移走或删除里面笔记' }] : [{ key: 'delete', label: '删除文件夹', keys: 'Delete', danger: true, sep: true, ...off(true) }]),
  ]
}

const file64 = (text: string, name: string): void => downloadBytes(new TextEncoder().encode(text), `${name}.json`)
const unitsOf = (n: NoteNode): ReadonlyArray<{ note: string }> => (n.unit ? [n.unit] : n.units ?? [])
const idsIn = (n: NoteNode): Set<string> => { const out = new Set<string>(), walk = (x: NoteNode): void => { for (const u of unitsOf(x)) out.add(u.note); x.kids.forEach(walk) }; walk(n); return out }
function saveNode(n: NoteNode, name: string): void {
  file64((n.kind === 'folder' && !isVirtualFolder(n)) || n.box ? map.exportFolderText(n.at!).text : n.kind === 'book' ? map.exportNoteText(n.at!) : n.unit ? map.exportNoteText(n.unit.note, n.unit.page) : map.exportNotesText(idsIn(n)), name)
}

function act(key: string, r: Row | null): void {
  if (!r) pageAct(key)
  else void run(key, r.node, r).catch((e: unknown) => fail('没能完成', e))
}
async function run(key: string, n: NoteNode, r: Row): Promise<void> {
  const u = n.unit
  if (key === 'write' && u) emit('draft', { under: u.note })
  else if (key === 'write') emit('draft', isBox(n) ? (n.kind === 'book' ? { book: n.at! } : { folder: isVirtualFolder(n) ? await map.ensureOriginFolder(n.at!) : n.at! }) : { folder: null, top: true })
  else if (key === 'folder') newFolder(n)
  else if (key === 'import') bringTo(boxOf(n), isBox(n) ? n.name : '最外层')
  else if (key === 'export') saveNode(n, r.name)
  else if (key === 'secret') await ops.setSecret(u ?? { note: n.at!, page: null }, !n.secret)
  else if (key === 'copy' && u) { const id = await ops.copy(u, (nid) => emit('open', { note: nid, page: null })); show(rowKey({ note: id, page: null }, n.key.slice(n.key.indexOf('@') + 1))) }
  else if (key === 'delete') { if (u) await ops.removeNote(u); else await ops.removeBox(n) }
  else if (key.startsWith('put:') && u) put.to(u, n.name, key)
  else if (key.startsWith('at:')) goPlace(placesIn(n)[Number(key.slice(3))]!)
  else if (key.startsWith('off:') && u) await ops.takeOff(u, placesIn(n)[Number(key.slice(4))]!)
  else if (key === 'm:to') await pickPlace(n)
  else if (key === 'm:at') {
    const got = await askMoveTo({ title: '移到指定位置', lead: `把「${n.name}」放到哪里`, choices: positions(n).map((p) => ({ key: String(p.to), label: p.label, ...(p.here ? { here: true } : {}) })) })
    if (got) await goMove(moveTo(n, Number(got.key)), '已调整位置')
  }
  else if (key.startsWith('m:')) await goMove(moveTo(n, stepOf(n, key.slice(2) as Step)), '已调整位置')
}
async function pickPlace(n: NoteNode): Promise<void> {
  const mine = mineRoot.value
  const list = places(mine, n.up ? refOf(n.up) : undefined, refOf(n))
  const got = await askMoveTo({ title: '移到…', lead: `把「${n.name}」移到`, choices: list.map((p) => ({ ...p, ...(p.key ? { icon: 'folder-simple' } : {}) })) })
  if (!got) return
  const to = list.find((p) => p.key === got.key)!
  await goMove(n.unit ? { do: 'file', unit: n.unit, into: to.box, before: null } : { do: 'box', box: boxOf(n)!, into: to.box, before: null }, to.box ? `已放进「${to.label}」` : '已放到最外层')
}
async function goMove(m: NoteMove | null, said: string): Promise<void> { if (!m) return; const d = await ops.move(m); ops.undoToast(said, d.undo); if (d.row) show(d.row) }
function show(key: string, tries = 3): void {
  void nextTick(() => {
    const hit = chainTo(cabinetRoots.value, (n) => n.key === key)
    if (!hit) { if (tries) setTimeout(() => show(key, tries - 1), 120); return }
    fState.openAll(hit.above.map((n) => n.key))
    tree.value?.reveal(key)
  })
}

// ───── 拖拽与新建文件夹 ─────
function drop(src: DragSrc, over: TreeRow, zone: Zone): Drop {
  const from = (src.row as Row).node, p = planMove({ order: order.value, searching: false }, from, (over as Row).node, zone)
  return p.ok ? { ok: true, hint: p.hint, ...(p.into ? { into: true } : {}), run: () => goMove(p.move, `已${p.hint}`) } : { ok: false, why: p.why, ...(p.soft ? { soft: true } : {}) }
}
const making = ref<{ parent: BoxRef | null; under: string } | null>(null)
function newFolder(under: NoteNode | null): void {
  query.value = ''; mode.value = 'folder'
  if (under) fState.setOpen(under.key, true)
  void nextTick(() => { making.value = { parent: under ? refOf(under) : null, under: under ? under.key : MINE } })
}
const draftRow = computed(() => {
  const m = making.value
  if (!m) return null
  if (m.under === MINE) {
    let k = -1
    for (let j = 0; j < rows.value.length; j++) { const r = rows.value[j]!; if (r.depth === 0 && !isBox(r.node)) break; k = j }
    return { after: k >= 0 ? rows.value[k]!.key : '', depth: 0, icon: 'folder-simple', hint: '新文件夹的名字…' }
  }
  const i = rows.value.findIndex((r) => r.key === m.under)
  if (i < 0) return null
  const up = rows.value[i]!; let k = i
  for (let j = i + 1; j < rows.value.length && rows.value[j]!.depth > up.depth; j++) { const r = rows.value[j]!; if (r.depth === up.depth + 1 && !isBox(r.node)) break; k = j }
  return { after: rows.value[k]!.key, depth: up.depth + 1, icon: 'folder-simple', hint: '新文件夹的名字…' }
})
async function createFolder(name: string | null): Promise<void> {
  const m = making.value; making.value = null
  if (!name || !m) return
  try { const id = await map.createNoteFolder(name, m.parent ? await ops.folderOf(m.parent) : null); selected.value = `f:${id}`; show(`f:${id}`) } catch (e) { fail('没能新建文件夹', e) }
}
function renameRow(r: Row, name: string): void {
  void (async () => {
    try {
      const u = r.node.unit, id = r.node.at!
      if (u) {
        ops.undoToast('已改名', u.page === null ? map.renameNoteAt(u.note, name) : map.renameNotePage(u.note, u.page, name))
        show(r.key)
      } else if (r.kind === 'book') {
        ops.undoToast('已改名', map.renameNoteAt(id, name))
        show(r.key)
      } else {
        const realId = await map.ensureOriginFolder(id)
        ops.undoToast('已改名', await map.renameNoteFolder(realId, name))
        show(`f:${realId}`)
      }
    } catch (e) { fail('没能改名', e) }
  })()
}
function named(r: Row | null, name: string): string | null {
  if (r?.node.unit) return null
  const above = r ? r.node.up : making.value?.under === MINE ? mineRoot.value : chainTo(cabinetRoots.value, (n) => n.key === making.value?.under)?.node
  const sibs = (above?.kids ?? []).filter((k) => !k.unit && k.key !== r?.key)
  return sibs.some((k) => k.name.trim().toLowerCase() === name.toLowerCase()) ? `这一层已经有「${name}」了` : null
}

// ───── 顶栏 [＋] 与 [⋯] ─────
const into = computed((): { box: BoxRef | null; name: string } => {
  const hit = selected.value ? chainTo(cabinetRoots.value, (n) => n.key === selected.value) : null
  const box = hit ? (isBox(hit.node) ? hit.node : [...hit.above].reverse().find((n) => isBox(n) || !!n.box)) : null
  return box ? { box: refOf(box), name: box.name } : { box: null, name: '最外层' }
})
const plusMenu = computed<MenuItem[]>(() => [
  { key: 'new', label: '新笔记', ...off() },
  { key: 'new-folder', label: '新文件夹', ...off() },
  { key: 'where', label: `会放进「${into.value.name}」`, plain: true, sep: true },
])
const moreMenu = computed<MenuItem[]>(() => [
  { key: 'import', label: '导入笔记…', ...off() },
  { key: 'export-all', label: '导出全部笔记…', ...(ui.full.value ? {} : { disabled: true, reason: FULL }) },
  { key: 'sort', label: order.value === 'manual' ? '按名称排序' : '切回手动顺序', sep: true },
])
function pageAct(key: string): void {
  if (key === 'new') {
    const b = into.value.box
    emit('draft', !b ? { folder: null, top: true } : b.kind === 'book' ? { book: b.id } : b.kind === 'note' ? { under: b.id } : { folder: b.id })
  } else if (key === 'new-folder') {
    const b = into.value.box
    const target = !b ? null : chainTo(cabinetRoots.value, (n) => (b.kind === 'note' ? !!n.box && n.unit?.note === b.id : n.kind === b.kind && n.at === b.id))?.node ?? null
    newFolder(target)
  } else if (key === 'import') bringTo(into.value.box, into.value.name)
  else if (key === 'export-all') try { file64(map.exportAllNotesText(), '全部笔记') } catch (e) { fail('没能导出', e) }
  else if (key === 'sort') order.value = order.value === 'manual' ? 'name' : 'manual'
}
let bringing: { box: BoxRef | null; name: string } = { box: null, name: '最外层' }
function bringTo(box: BoxRef | null, name: string): void { bringing = { box, name }; file.value?.click() }
async function bring(e: Event): Promise<void> {
  const el = e.target as HTMLInputElement, all = [...(el.files ?? [])], f = all[0], to = bringing; el.value = ''
  if (!f) return
  const tables = all.filter((x) => /\.(csv|tsv|psv)$/i.test(x.name))
  if (tables.length) { openAddMap({ tab: 'import', files: tables }); return }
  try {
    const text = await f.text(); JSON.parse(text)
    const at = to.box ? await ops.folderOf(to.box) : null, r = await map.importJournal(text, undefined, { at }), first = Object.values(r.ids)[0]
    toast.push('success', `导入了 ${r.count} 条，放进「${to.name}」`, { ms: 4000 })
    if (first) {
      mode.value = 'folder'
      show(books.value.has(first) ? `b:${first}` : rowKey({ note: first, page: null }, at ? `f:${at}` : MINE))
      emit('open', { note: first, page: null })
    }
  } catch (x) { fail('没能导入', x) }
}

// 响应外部定位（showBook）
watch(wantRow, (k) => { if (!k) return; wantRow.value = null; mode.value = 'folder'; query.value = ''; selected.value = k; fState.setOpen(k, true); show(k) }, { immediate: true })

function setSearch(q: string): void { typed.value = q; query.value = q }
function setMode(m: 'folder' | 'related'): void { mode.value = m }
function revealBook(id: string): void { mode.value = 'folder'; query.value = ''; const k = `b:${id}`; selected.value = k; fState.setOpen(k, true); show(k) }
function triggerImport(): void { bringTo(into.value.box, into.value.name) }

defineExpose({ searching, query, setSearch, setMode, revealBook, triggerImport })
</script>

<template>
  <aside class="np-side" data-testid="notes-sidebar">
    <div class="np-side__top">
      <div class="np-search">
        <Icon name="magnifying-glass" :size="14" class="np-search__ic" />
        <input v-model="typed" class="np-search__in" type="text" placeholder="搜标题和正文…" aria-label="搜笔记" autocomplete="off" data-testid="notes-search-input" @keydown.enter="searchHits[0] && emit('open', { note: searchHits[0].note, page: searchHits[0].page, find: query.trim() })">
        <button v-if="typed" class="np-search__x" type="button" aria-label="清空搜索" data-testid="notes-search-clear" @click="typed = ''; query = ''"><Icon name="x" :size="12" /></button>
      </div>
      <MoreMenu label="新建笔记或文件夹" icon="plus" :items="plusMenu" testid="notes-plus" @select="pageAct" />
      <MoreMenu label="笔记更多操作" :items="moreMenu" testid="notes-more" @select="pageAct" />
      <input ref="file" type="file" accept=".json,application/json,.csv,.tsv,.psv,text/csv,text/tab-separated-values" multiple hidden data-testid="notes-import-file" @change="bring">
    </div>

    <div v-if="!searching" class="np-mode" role="tablist" aria-label="笔记视图">
      <button class="np-mode__btn" :class="{ 'is-on': mode === 'folder' }" type="button" role="tab" :aria-selected="mode === 'folder'" data-testid="notes-mode-folder" @click="mode = 'folder'">文件夹</button>
      <button class="np-mode__btn" :class="{ 'is-on': mode === 'related' }" type="button" role="tab" :aria-selected="mode === 'related'" data-testid="notes-mode-related" @click="mode = 'related'">按关联</button>
    </div>

    <!-- ① 扁平全文搜索结果流 -->
    <div v-if="searching" class="np-scroll" data-testid="notes-search-results">
      <div v-if="!searchHits.length" class="np-empty" data-testid="notes-search-empty">
        <p>没有找到包含「{{ query.trim() }}」的笔记</p>
        <p v-if="!ui.full.value" class="np-empty__sub">秘密内容不参与搜索</p>
        <div class="np-empty__acts">
          <button class="trpg-btn trpg-btn--small" type="button" data-testid="notes-search-reset" @click="typed = ''; query = ''">清空搜索</button>
          <button v-if="!map.readOnly" class="trpg-btn trpg-btn--small" type="button" data-testid="notes-search-new" @click="emit('draft', { name: query.trim(), folder: null, top: true })">＋ 新建《{{ query.trim() }}》</button>
        </div>
      </div>
      <template v-else>
        <p class="np-hit__count">找到 {{ searchHits.length }} 篇</p>
        <ul class="np-hits">
          <li v-for="h in searchHits" :key="h.key">
            <button class="np-hit" :class="{ 'is-on': activeUnit === h.key }" type="button" :data-testid="`notes-hit-${h.note}`" @click="emit('open', { note: h.note, page: h.page, find: query.trim() })">
              <div class="np-hit__top">
                <Icon name="file-text" :size="14" />
                <span class="np-hit__title"><template v-for="(p, i) in matchPieces(h.name, query)" :key="i"><mark v-if="p.hit" class="tv-hit">{{ p.t }}</mark><template v-else>{{ p.t }}</template></template></span>
                <span v-if="h.matchCount > 1" class="np-hit__n">{{ h.matchCount }} 处</span>
              </div>
              <div class="np-hit__path"><Icon name="folder-simple" :size="12" /><span>{{ h.path }}</span></div>
              <p v-if="h.snippet" class="np-hit__snip"><template v-for="(p, i) in matchPieces(h.snippet, query)" :key="i"><mark v-if="p.hit" class="tv-hit">{{ p.t }}</mark><template v-else>{{ p.t }}</template></template></p>
            </button>
          </li>
        </ul>
      </template>
    </div>

    <!-- ② [文件夹] 唯一文件柜树 + 最近打开 -->
    <div v-else-if="mode === 'folder'" class="np-scroll" data-testid="notes-folder-view">
      <div v-if="recentList.length" class="np-recent" data-testid="notes-recent">
        <button class="np-recent__head" type="button" :aria-expanded="recentOpen" data-testid="notes-recent-toggle" @click="recentOpen = !recentOpen">
          <Icon :name="recentOpen ? 'caret-down' : 'caret-right'" :size="12" />
          <Icon name="timer" :size="13" />
          <span>最近打开 ({{ recentList.length }})</span>
        </button>
        <ul v-if="recentOpen" class="np-recent__list">
          <li v-for="r in recentList" :key="r.key">
            <button class="np-recent__item" :class="{ 'is-on': activeUnit === r.key }" type="button" :data-testid="`notes-recent-${r.note}`" @click="emit('open', { note: r.note, page: r.page })">
              <Icon name="file-text" :size="13" /><span>{{ r.name }}</span>
            </button>
          </li>
        </ul>
      </div>

      <div v-if="!cabinetRoots.length && !draftRow" class="np-empty" data-testid="notes-folder-empty">
        <p>还没有战役笔记</p>
      </div>
      <TreeView
        v-else
        ref="tree"
        :rows="rows"
        label="笔记文件柜"
        testid="notes-cabinet"
        :named="named"
        :drop="map.readOnly ? undefined : drop"
        :draft="draftRow"
        @create="createFolder"
        @open="openRow"
        @toggle="(r) => fState.setOpen(r.key, !isOpen(r.node))"
        @menu="act"
        @rename="renameRow"
        @blank="(x, y) => tree?.openMenu(x, y, plusMenu)"
      >
        <template #before="{ row }"><Icon v-if="row.node.bad" name="warning" :size="14" class="nt-side__bad" aria-label="这一篇没读懂，原文没动" /></template>
        <template #icon="{ row }"><Icon v-if="row.icon" :name="row.icon" :size="16" class="tv-icon" /></template>
      </TreeView>
    </div>

    <!-- ③ [按关联] 动态药丸 + 最多 1 层扁平分组 -->
    <div v-else class="np-scroll" data-testid="notes-related-view">
      <div class="np-pills" role="group" aria-label="按实体筛选">
        <button v-for="a in adapters" :key="a.id" class="np-pill" :class="{ 'is-on': pill === a.id }" type="button" :aria-pressed="pill === a.id" :data-testid="`notes-pill-${a.id}`" @click="pill = a.id">{{ a.label }}</button>
        <button class="np-pill" :class="{ 'is-on': pill === 'unorganized' }" type="button" :aria-pressed="pill === 'unorganized'" data-testid="notes-pill-unorganized" @click="pill = 'unorganized'">未整理</button>
      </div>

      <template v-if="pill === 'unorganized'">
        <div v-if="!unorganized.length" class="np-empty" data-testid="notes-unorganized-empty">
          <p>所有笔记都已整理归档</p>
        </div>
        <ul v-else class="np-flat">
          <li v-for="u in unorganized" :key="u.key" class="np-flat__item" :class="{ 'is-on': activeUnit === u.key }">
            <button class="np-flat__row" type="button" :data-testid="`notes-unorg-${u.note}`" @click="emit('open', { note: u.note, page: u.page })">
              <Icon name="file-text" :size="14" /><span>{{ u.name }}</span>
            </button>
            <MoreMenu class="np-grp__menu" label="操作" :items="unorgMenu(u)" :testid="`notes-unorg-menu-${u.note}`" @select="(k) => onUnorgMenu(k, u)" />
          </li>
        </ul>
      </template>

      <template v-else>
        <div v-if="!relatedGroups.length" class="np-empty" data-testid="notes-related-empty">
          <p v-if="pill === 'person'">还没有人物挂接笔记，可在人物卡【笔记】或笔记顶部「放到 → 人物」添加</p>
          <p v-else-if="pill === 'map'">还没有地图挂接笔记，可在地图或笔记顶部「放到 → 地图」添加</p>
          <p v-else>这里还没有关联笔记</p>
        </div>
        <div v-else class="np-groups">
          <section v-for="g in relatedGroups" :key="g.id" class="np-grp" :data-testid="`notes-grp-${g.id}`">
            <div class="np-grp__head">
              <button class="np-grp__toggle" type="button" :aria-expanded="isGroupOpen(g)" @click="toggleGroup(g)">
                <Icon :name="isGroupOpen(g) ? 'caret-down' : 'caret-right'" :size="12" />
                <Icon :name="g.icon" :size="14" />
                <span class="np-grp__name">{{ g.name }}</span>
                <span v-if="g.pinTop" class="np-grp__tag">当前地图</span>
                <span class="np-grp__n">{{ g.items.length }}</span>
              </button>
              <button v-if="g.target" class="np-grp__go" type="button" :title="g.target.kind === 'actor' ? '打开人物卡' : '打开地图'" @click="jumpGroup(g)"><Icon name="arrow-right" :size="12" /></button>
            </div>
            <ul v-if="isGroupOpen(g)" class="np-grp__list">
              <li v-for="it in g.items" :key="it.key" class="np-grp__row" :class="{ 'is-on': activeUnit === unitKey({ note: it.note, page: it.page }) }">
                <button class="np-grp__item" type="button" :data-testid="`notes-rel-${it.note}`" @click="emit('open', { note: it.note, page: it.page })">
                  <Icon :name="it.icon || 'file-text'" :size="14" />
                  <span class="np-grp__title">{{ it.name }}</span>
                  <span v-if="it.badge" class="np-grp__badge">{{ it.badge }}</span>
                </button>
                <MoreMenu class="np-grp__menu" label="操作" :items="relatedMenu(g, it)" @select="(k) => onRelatedMenu(k, g, it)" />
              </li>
            </ul>
          </section>
        </div>
      </template>
    </div>
  </aside>
</template>
