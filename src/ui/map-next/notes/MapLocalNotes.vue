<script setup lang="ts">
// 地图左栏【笔记】双态投放边栏（§4.1、§4.2）：[ 本图 ● │ 笔记库 ] + [笔记页 ↗]。
//   本图：只读当前地图（本地图全局笔记、多层图本层笔记、图上笔记），切图/切层不扫整库，单篇扁平一行不套娃。
//   笔记库：纯投放全量文件夹树（不含重管理菜单，绝不按来源隐藏任何笔记）。
//   两页均保留往画布 / 右栏直接拖放（outside(e, src)），且绝不放红字「删除笔记」。
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { flatRows, folds, noteModel, type NoteTreeRow, type Unit } from '../../../core/map/note-rows'
import { unitKey } from '../../../core/map/note-places'
import { readHolder, refKey, type HolderRef } from '../../../core/map/refs'
import { useCampaignStore } from '../../../stores/campaign'
import { askOne } from '../../../stores/pick'
import { usePillTextStore } from '../../../stores/pill-texts'
import { useRosterStore } from '../../../stores/roster'
import { useToastStore } from '../../../stores/toast'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import TreeView from '../../kit/tree/TreeView.vue'
import { freshFolds, useFolds } from '../../kit/tree/folds'
import type { Drop, TreeApi, TreeRow } from '../../kit/tree/types'
import { useDrag, type DragSrc } from '../../kit/tree/use-drag'
import { openNotesPage } from '../../notes/notes-nav'
import { pickOnMap } from '../map-pick'
import { hoverRow } from '../party-hover'
import { useMapTools } from '../tools'
import { resolveMapNoteFolder } from './map-folder'
import { openDraft, openNote, opened } from './open'
import { goToObject, goToPlace } from './open-target'
import { holderOf, useNoteOps } from './note-ops'
import { pickNotes, usePutNotes } from './pick-notes'
import { draggingNote } from './tree-state'
import { booksOf, collectVisiblePlacements, watchPendingPlaces } from './use-places'
import { useNotesUi } from './use-notes'

type LibRow = NoteTreeRow & TreeRow
interface LocalEntry {
  key: string
  unit: Unit
  name: string
  secret: boolean
  placeName: string
  holder: HolderRef | null
  pins?: { scene: string; ids: string[] }
  projected?: { personName: string; tokenId: string }
  target: HolderRef | { kind: 'pin'; scene: string; pin: string }
}
interface LocalGroup {
  key: string
  name: string
  icon: string
  items: LocalEntry[]
  target: HolderRef | { kind: 'pin'; scene: string; pin: string }
}

const emit = defineEmits<{ picked: []; away: [on: boolean] }>()
const ui = useNotesUi(), map = ui.map, campaign = useCampaignStore(), roster = useRosterStore(), tools = useMapTools(), pillTexts = usePillTextStore(), toast = useToastStore()
const ops = useNoteOps(ui), put = usePutNotes(ui)
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)

const mode = ref<'here' | 'lib'>('here')
const typed = ref(''), query = ref('')
let waitTimer: ReturnType<typeof setTimeout> | undefined
watch(typed, (v) => { clearTimeout(waitTimer); if (!v) query.value = ''; else waitTimer = setTimeout(() => { query.value = v }, 150) })
onBeforeUnmount(() => { clearTimeout(waitTimer); draggingNote.value = false })
const q = computed(() => query.value.trim()), qLow = computed(() => q.value.toLowerCase())

const scene = computed(() => map.current)
const sceneId = computed(() => scene.value?._id ?? '')
const sceneName = computed(() => scene.value?.name || '当前地图')
const isMulti = computed(() => map.levels.length >= 2 && !!map.level)
const levelId = computed(() => (isMulti.value ? map.level!._id : ''))
const levelName = computed(() => (isMulti.value ? map.level!.name || '本层' : ''))
const sceneHolder = computed<HolderRef | null>(() => (sceneId.value ? { kind: 'scene', scene: sceneId.value } : null))
const levelHolder = computed<HolderRef | null>(() => (isMulti.value && sceneId.value ? { kind: 'embedded', scene: sceneId.value, field: 'levels', id: levelId.value } : null))

const rawBooks = computed(() => booksOf(map.rawJournal))
const rosterName = computed(() => new Map(roster.rows.map((r) => [r.id, r.name])))
const unitTitle = (u: Unit): { name: string; secret: boolean; text: string } | null => {
  const n = map.visibleById.get(u.note)
  if (!n) return null
  const p = u.page ? n.pages.find((x) => x.id === u.page) : n.pages[0]
  if (u.page && !p) return null
  return { name: (u.page ? p?.name : n.name) || '没有名字的笔记', secret: n.secret || !!p?.secret, text: `${n.name} ${p?.name ?? ''} ${p?.plain ?? ''}`.toLowerCase() }
}
const hitText = (e: LocalEntry): boolean => {
  if (!qLow.value) return true
  if (e.name.toLowerCase().includes(qLow.value) || e.placeName.toLowerCase().includes(qLow.value)) return true
  const info = unitTitle(e.unit)
  return !!info && info.text.includes(qLow.value)
}

// ───── ① 「本图」：统一从 collectVisiblePlacements 读取当前地图（先判可见再取名，绝不扫整库） ─────
const localPlacements = computed(() => collectVisiblePlacements(ui, {
  sceneId: sceneId.value,
  rosterName: rosterName.value,
  books: rawBooks.value,
}))
watchPendingPlaces(map, localPlacements)
function entriesFromUnits(h: HolderRef, units: readonly Unit[], placeName: string, extra: Partial<LocalEntry> = {}): LocalEntry[] {
  const out: LocalEntry[] = []
  for (const u of units) {
    const t = unitTitle(u)
    if (!t) continue
    out.push({ key: `h:${refKey(h)}:${unitKey(u)}`, unit: u, name: t.name, secret: t.secret, placeName, holder: h, target: h, ...extra })
  }
  return out
}
const sceneEntries = computed(() => {
  const h = sceneHolder.value
  if (!h) return []
  const hit = localPlacements.value.held.find((x) => x.holder.kind === 'scene' && x.holder.scene === sceneId.value)
  return hit ? entriesFromUnits(h, hit.notes, sceneName.value) : []
})
const levelEntries = computed(() => {
  const h = levelHolder.value
  if (!h) return []
  const hit = localPlacements.value.held.find((x) => x.holder.kind === 'embedded' && x.holder.scene === sceneId.value && x.holder.field === 'levels' && x.holder.id === levelId.value)
  return hit ? entriesFromUnits(h, hit.notes, `${sceneName.value} · ${levelName.value}`) : []
})
const sceneShown = computed(() => sceneEntries.value.filter(hitText))
const levelShown = computed(() => levelEntries.value.filter(hitText))

const boardGroups = computed<LocalGroup[]>(() => {
  const sc = scene.value
  if (!sc) return []
  const byPlace = new Map<string, LocalGroup>()
  const add = (gk: string, name: string, icon: string, target: LocalGroup['target'], entry: LocalEntry): void => {
    let g = byPlace.get(gk)
    if (!g) byPlace.set(gk, (g = { key: gk, name, icon, items: [], target }))
    if (!g.items.some((x) => x.key === entry.key)) g.items.push(entry)
  }
  // 1) 当前地图上的可见挂接（图层要素、原件笔记、区域、图块、独立棋子；不含整图与楼层）
  for (const item of localPlacements.value.held) {
    const h = item.holder
    if (h.kind === 'scene' || (h.kind === 'embedded' && h.field === 'levels')) continue
    const icon = h.kind === 'feature' ? 'map-pin' : h.kind === 'embedded' && h.field === 'tokens' ? 'user' : h.kind === 'embedded' && h.field === 'regions' ? 'polygon' : 'cube'
    for (const e of entriesFromUnits(h, item.notes, item.name)) add(refKey(h), item.name, icon, h, e)
  }
  // 2) 当前地图上的图钉（每枚独立，复用 expandPin 统一展开名）
  for (const p of localPlacements.value.pins) {
    const label = p.pinName && p.pinName !== '笔记图钉' ? p.pinName : p.unitName
    const entry: LocalEntry = {
      key: p.key,
      unit: { note: p.note, page: p.page },
      name: p.unitName,
      secret: p.secret,
      placeName: p.label,
      holder: null,
      pins: { scene: p.scene, ids: [p.pin] },
      target: { kind: 'pin', scene: p.scene, pin: p.pin },
    }
    add(`pin:${p.pin}`, label, 'map-pin-fill', entry.target, entry)
  }
  // 3) 当前地图上可见的同步人物棋子 → 只读投影人物名下笔记
  for (const proj of localPlacements.value.projections) {
    const pHolder: HolderRef = { kind: 'actor', actor: proj.personId }
    const target: LocalGroup['target'] = { kind: 'embedded', scene: proj.scene, field: 'tokens', id: proj.tokenId }
    for (const e of entriesFromUnits(pHolder, proj.notes, proj.personName, { projected: { personName: proj.personName, tokenId: proj.tokenId }, target })) {
      add(`actor:${proj.personId}`, `${proj.personName}（棋子）`, 'user', target, { ...e, key: `proj:${proj.scene}:${proj.tokenId}:${unitKey(e.unit)}` })
    }
  }
  return [...byPlace.values()]
})
const boardShown = computed(() => boardGroups.value.map((g) => ({ ...g, items: g.items.filter(hitText) })).filter((g) => g.items.length > 0))
const boardCount = computed(() => boardShown.value.reduce((n, g) => n + g.items.length, 0))
const hereEmpty = computed(() => !!q.value && !sceneShown.value.length && !levelShown.value.length && !boardShown.value.length)

const openGroups = ref<ReadonlySet<string>>(new Set())
const flipGroup = (k: string): void => { const s = new Set(openGroups.value); if (!s.delete(k)) s.add(k); openGroups.value = s }

// ───── ② 「笔记库」：纯投放文件夹树（不扫描地图挂载与区域） ─────
const libTree = ref<TreeApi | null>(null)
const libFolds = ref(freshFolds())
let lastOwner = ''
watch(() => campaign.owner?.ownerKey ?? '', (k) => { if (k !== lastOwner) { lastOwner = k; libFolds.value = freshFolds() } }, { immediate: true })
const libModel = computed(() => (mode.value !== 'lib'
  ? null
  : (void pillTexts.version, noteModel({
      groups: { maps: [], people: [] },
      notes: map.visibleNotes,
      folders: map.allNoteFolders,
      books: rawBooks.value,
      placed: new Set(),
      order: 'manual',
      limited: !ui.full.value,
      data: map.isDataNote,
      exists: (id) => map.noteById.has(id),
    }))))
const libRoots = computed(() => libModel.value?.roots.at(-1)?.kids ?? [])
const libState = useFolds(libFolds, { query, first: () => false, all: () => folds(libRoots.value).map((n) => n.key), stay: () => [] })
const libRows = computed((): LibRow[] => (mode.value !== 'lib'
  ? []
  : flatRows(libRoots.value, { open: (n) => libState.isOpen(n.key), query: q.value, unit: opened.value, notes: map.visibleById }).map((r) => ({
      ...r,
      ...(!map.readOnly && r.node.unit ? { drag: true } : {}),
      ...(r.node.unit ? { menu: () => libMenu() } : {}),
    }))))

// ───── 动作与菜单（绝无红字「删除笔记」） ─────
const RO = '这个窗口只能查看，不能修改'
const off = (): Pick<MenuItem, 'disabled' | 'reason'> => (map.readOnly ? { disabled: true, reason: RO } : {})
const openEntry = (e: LocalEntry): void => { openNote({ note: e.unit.note, ...(e.unit.page ? { page: e.unit.page } : {}), ...(q.value ? { find: q.value } : {}) }) }
function locateTarget(t: LocalEntry['target']): void {
  if (map.ui) map.ui.detailTab.page = 'notes'
  if (t.kind === 'pin') { if (map.openSceneObject('notes', t.pin, t.scene)) emit('picked') }
  else if (t.kind === 'feature') { map.goToFeature(`${t.layer}/${t.feature}`); emit('picked') }
  else if (t.kind === 'embedded') { if (goToObject(t)) emit('picked') }
  else if (t.kind === 'scene') { goToPlace(`scene:${t.scene}`); emit('picked') }
}
// 同一篇图上笔记挂在多个位置时，连续点击依次循环居中跳转
const cycleCursor = new Map<string, number>()
function locateBoardEntry(item: LocalEntry): void {
  const key = unitKey(item.unit)
  const targets: Array<LocalEntry['target']> = []
  const seen = new Set<string>()
  for (const g of boardGroups.value) {
    for (const it of g.items) {
      if (unitKey(it.unit) !== key) continue
      const tk = it.target.kind === 'pin' ? `pin:${it.target.scene}:${it.target.pin}` : refKey(it.target)
      if (!seen.has(tk)) { seen.add(tk); targets.push(it.target) }
    }
  }
  if (targets.length <= 1) { locateTarget(item.target); return }
  const prev = cycleCursor.get(key)
  const curIdx = targets.findIndex((t) => (t.kind === 'pin' ? `pin:${t.scene}:${t.pin}` : refKey(t)) === (item.target.kind === 'pin' ? `pin:${item.target.scene}:${item.target.pin}` : refKey(item.target)))
  const next = prev === undefined ? (curIdx >= 0 ? curIdx : 0) : (prev + 1) % targets.length
  cycleCursor.set(key, next)
  locateTarget(targets[next]!)
  toast.push('info', `已定位 ${next + 1}/${targets.length}`, { ms: 1800 })
}
function entryMenu(e: LocalEntry, showLocate = false): MenuItem[] {
  const rmLabel = e.pins ? '去掉这个图钉' : e.projected ? `从「${e.projected.personName}」拿掉` : `从「${e.placeName}」拿掉`
  return [
    { key: 'read', label: '打开浮窗阅读' },
    ...(showLocate ? [{ key: 'locate', label: '定位到地图' }] : []),
    { key: 'open-page', label: '在笔记页中查看 ↗' },
    { key: 'off', label: rmLabel, sep: true, ...off() },
  ]
}
async function runEntryMenu(k: string, e: LocalEntry): Promise<void> {
  if (k === 'read') openEntry(e)
  else if (k === 'locate') locateTarget(e.target)
  else if (k === 'open-page') openNotesPage({ note: e.unit.note, ...(e.unit.page ? { page: e.unit.page } : {}) })
  else if (k === 'off') {
    try {
      await ops.takeOff(e.unit, e.pins ? { name: sceneName.value, holder: null, pins: e.pins } : { name: e.projected?.personName ?? e.placeName, holder: e.holder })
    } catch (err) { ops.fail('没能拿掉', err) }
  }
}
function libMenu(): MenuItem[] {
  return [
    { key: 'read', label: '打开阅读' },
    ...(sceneHolder.value ? [{ key: 'put-scene', label: `放到本地图全局笔记「${sceneName.value}」`, ...off() }] : []),
    ...(levelHolder.value ? [{ key: 'put-level', label: `放到本层笔记「${levelName.value}」`, ...off() }] : []),
    { key: 'manage', label: '在笔记页中管理 ↗', sep: true },
  ]
}
async function runLibMenu(k: string, r: LibRow | null): Promise<void> {
  const u = r?.node.unit
  if (!u || !r) return
  if (k === 'read') openNote({ note: u.note, ...(u.page ? { page: u.page } : {}), ...(q.value ? { find: q.value } : {}) })
  else if (k === 'put-scene' && sceneHolder.value) {
    try { ops.undoToast(`已放到「${sceneName.value}」`, await map.putNote(u, { holders: [sceneHolder.value], spots: [] })) } catch (err) { ops.fail('没能放到本地图全局笔记', err) }
  } else if (k === 'put-level' && levelHolder.value) {
    try { ops.undoToast(`已放到「${levelName.value}」`, await map.putNote(u, { holders: [levelHolder.value], spots: [] })) } catch (err) { ops.fail('没能放到本层笔记', err) }
  } else if (k === 'manage') openNotesPage({ note: u.note, ...(u.page ? { page: u.page } : {}) })
}
function libOpen(r: LibRow): void {
  if (r.node.unit) openNote({ note: r.node.unit.note, ...(r.node.unit.page ? { page: r.node.unit.page } : {}), ...(q.value ? { find: q.value } : {}) })
  else libState.setOpen(r.key, !libState.isOpen(r.key))
}

const addItems = (which: 'scene' | 'level'): MenuItem[] => [
  { key: 'new', label: which === 'scene' ? '写新笔记到本地图全局' : '写新笔记到本层', ...off() },
  { key: 'pick', label: '放已有笔记…', ...off() },
]
function addTo(which: 'scene' | 'level', k: string): void {
  const h = which === 'scene' ? sceneHolder.value : levelHolder.value
  const label = which === 'scene' ? sceneName.value : `${sceneName.value} · ${levelName.value}`
  if (!h || map.readOnly) return
  if (k === 'new') void resolveMapNoteFolder(map, sceneId.value).then((folder) => openDraft({ holder: h, folder }), (err) => ops.fail('没能新建文件夹', err))
  else if (k === 'pick') put.onto(h, label)
}
const boardAddItems = computed<MenuItem[]>(() => [
  { key: 'pin-new', label: '在画布点选写新笔记…', ...off() },
  { key: 'pin-pick', label: '放已有笔记到画布…', ...off() },
])
async function addToBoard(k: string): Promise<void> {
  if (map.readOnly || !sceneId.value) return
  if (k === 'pin-new') {
    pickOnMap({
      title: '点画布位置或物件写新笔记',
      done: '在这里写',
      many: false,
      spots: true,
      state: () => null,
      lost: () => null,
      finish: async (picked) => {
        const p = picked[0]
        if (!p) return
        const sid = p.to.kind === 'spot' ? p.to.scene : sceneId.value
        const folder = await resolveMapNoteFolder(map, sid)
        if (p.to.kind === 'spot') openDraft({ pin: { scene: p.to.scene, x: p.to.x, y: p.to.y }, folder })
        else if (p.to.kind !== 'note' && p.to.kind !== 'quick') {
          const holder = readHolder(p.to)
          if (holder) openDraft({ holder, folder })
        }
      },
    })
    return
  }
  if (k === 'pin-pick') {
    const got = await askOne((j) => pickNotes(j), { title: '选一篇笔记放到画布', done: '下一步', state: () => null, lost: () => null })
    if (got?.to.kind !== 'note') return
    put.to({ note: got.to.note, page: got.to.page }, got.name, 'put:map')
  }
}
const goGlobalSearch = (): void => openNotesPage({ query: q.value })

// ───── 拖到画布 / 右栏（两页共用同一份） ─────
function putOn(u: Unit, h: HolderRef): Drop {
  const name = ui.view(h).name || '没有名字'
  if (map.heldRowsOf(h).some((x) => x.note === u.note && (x.page === null || x.page === u.page))) return { ok: false, why: `已经在「${name}」上了` }
  return { ok: true, hint: `放到「${name}」`, run: async () => { ops.undoToast(`已放到「${name}」`, await map.putNote(u, { holders: [h], spots: [] })) } }
}
function dropToOutside(e: PointerEvent, u: Unit | null, inRoot: boolean): Drop | null {
  const at = tools.bridge?.under(e) ?? null
  const pane = at ? null : e.composedPath().map((x) => (x as HTMLElement).dataset?.notesDrop).find(Boolean), onto = pane ? holderOf(pane) : null
  if (onto) { emit('away', true); hoverRow.key = null; return u ? putOn(u, onto) : { ok: false, why: '文件夹不能放上去，一次拖一篇' } }
  emit('away', !!at || !inRoot); hoverRow.key = at?.hit?.kind === 'feature' ? at.hit.id : null
  if (!at) return null
  if (!u) return { ok: false, why: '文件夹不能放到地图上，一次拖一篇' }
  if (map.placeBlocker) return { ok: false, why: map.placeBlocker }
  const h = at.hit?.holder
  if (!h) return { ok: true, hint: '在这里放一个图钉', run: async () => { const pin = await map.addNotePin(map.current!._id, u.note, u.page, at.at); map.select('pin', pin.id); ops.undoToast('已放图钉', pin.undo) } }
  return putOn(u, h)
}
const libDrop = (): Drop => ({ ok: false, why: '拖到画布放图钉或挂到物件', soft: true })
const libOutside = (e: PointerEvent, src: DragSrc): Drop | null => dropToOutside(e, (src.row as LibRow).node.unit ?? null, !!libTree.value?.has(e))
const dragging = (on: boolean): void => { draggingNote.value = on; if (!on) { hoverRow.key = null; emit('away', false) } }

// 「本图」列表的原生拖拽到画布/右栏
const hereEl = ref<HTMLElement | null>(null)
const dragEntryMap = new Map<string, Unit>()
const hereDrag = useDrag({
  root: hereEl,
  scroller: () => hereEl.value,
  rowOf: (k) => (dragEntryMap.has(k) ? { key: k, name: '', kind: 'note', depth: 0, path: '' } : undefined),
  drop: () => ({ ok: false, why: '' }),
  outside: (e, src) => dropToOutside(e, dragEntryMap.get(src.key) ?? null, !!hereEl.value?.contains(e.target as Node | null)),
  expand: () => undefined,
  failed: (err) => ops.fail('没能放置', err),
})
watch(() => hereDrag.drag.value?.live, (on) => dragging(!!on))
function pressEntry(e: PointerEvent, item: LocalEntry): void {
  hereDrag.pressed()
  if (map.readOnly) return
  dragEntryMap.set(item.key, item.unit)
  hereDrag.begin(e, { key: item.key, name: item.name, icon: item.secret ? 'lock' : 'file-text' }, (e.currentTarget as HTMLElement).getBoundingClientRect())
}
const clickEntry = (item: LocalEntry): void => { if (!hereDrag.wasDrag()) openEntry(item) }
const clickBoardEntry = (item: LocalEntry): void => { if (!hereDrag.wasDrag()) locateBoardEntry(item) }
const hint = computed(() => { const p = hereDrag.drag.value?.live ? hereDrag.drag.value.plan : null; return p ? (p.ok ? p.hint : p.why) : '' })

// 切图时重置折叠状态与循环定位游标
watch(sceneId, () => { openGroups.value = new Set(); cycleCursor.clear() })
void nextTick
</script>

<template>
  <div class="mln" data-testid="notes-panel">
    <div class="mln-top">
      <div class="mln-seg" role="tablist" aria-label="笔记视图">
        <button class="mln-seg__btn" :class="{ 'is-on': mode === 'here' }" type="button" role="tab" :aria-selected="mode === 'here'" data-testid="map-notes-tab-here" @click="mode = 'here'">本图</button>
        <button class="mln-seg__btn" :class="{ 'is-on': mode === 'lib' }" type="button" role="tab" :aria-selected="mode === 'lib'" data-testid="map-notes-tab-lib" @click="mode = 'lib'">笔记库</button>
      </div>
      <button class="mln-openpage" type="button" title="在顶级笔记页打开完整文件柜" data-testid="map-notes-open-page" @click="openNotesPage()">笔记页 <Icon name="arrow-up-right" :size="12" /></button>
    </div>

    <div class="mln-search">
      <Icon name="magnifying-glass" :size="14" class="mln-search__ic" />
      <input v-model="typed" class="mln-search__in" type="text" :placeholder="mode === 'here' ? '搜本图笔记…' : '搜全部笔记…'" aria-label="搜笔记" autocomplete="off" data-testid="map-notes-search" />
      <button v-if="typed" class="mn-iconbtn" type="button" aria-label="清空搜索" data-testid="map-notes-clear" @click="typed = ''; query = ''"><Icon name="x" :size="12" /></button>
    </div>

    <!-- ① 「本图」 -->
    <template v-if="mode === 'here'">
      <div ref="hereEl" class="mn-left__scroll mln-scroll" data-testid="map-notes-here">
        <div v-if="hereEmpty" class="mln-empty" data-testid="map-notes-no-hit">
          <p>当前地图没有找到「{{ q }}」</p>
          <div class="mln-empty__acts">
            <button class="trpg-btn trpg-btn--small" type="button" @click="typed = ''; query = ''">清空搜索</button>
            <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-notes-search-global" @click="goGlobalSearch">去全战役笔记库搜「{{ q }}」↗</button>
          </div>
        </div>
        <template v-else>
          <!-- 本地图全局笔记（常驻） -->
          <section v-if="scene && (!q || sceneShown.length)" class="mln-sec" data-testid="map-notes-scene">
            <header class="mln-sec__h">
              <Icon name="push-pin" :size="13" />
              <span class="mln-sec__t">本地图全局笔记</span>
              <span v-if="sceneShown.length" class="mln-sec__n">{{ sceneShown.length }}</span>
              <MoreMenu v-if="!map.readOnly" class="mln-sec__add" label="添加本地图全局笔记" icon="plus" :items="addItems('scene')" testid="map-notes-scene-add" @select="addTo('scene', $event)" />
            </header>
            <p v-if="!sceneShown.length" class="mln-sec__empty">暂无本地图全局笔记，点＋添加，或从「笔记库」拖入右栏</p>
            <ul v-else class="mln-list">
              <li v-for="it in sceneShown" :key="it.key" class="mln-row" :class="{ 'is-on': opened === unitKey(it.unit) }">
                <button class="mln-item" type="button" :data-testid="`mln-scene-${it.unit.note}`" @pointerdown="pressEntry($event, it)" @click="clickEntry(it)">
                  <Icon :name="it.secret ? 'lock' : 'file-text'" :size="14" />
                  <span class="mln-item__name">{{ it.name }}</span>
                </button>
                <MoreMenu class="mln-row__m" :label="it.name" :items="entryMenu(it)" @select="runEntryMenu($event, it)" />
              </li>
            </ul>
          </section>

          <!-- 本层笔记（仅多层图显示） -->
          <section v-if="isMulti && (!q || levelShown.length)" class="mln-sec" data-testid="map-notes-level">
            <header class="mln-sec__h">
              <Icon name="stack" :size="13" />
              <span class="mln-sec__t" :title="`本层笔记 · ${levelName}`">本层笔记 · {{ levelName }}</span>
              <span v-if="levelShown.length" class="mln-sec__n">{{ levelShown.length }}</span>
              <MoreMenu v-if="!map.readOnly" class="mln-sec__add" label="添加本层笔记" icon="plus" :items="addItems('level')" testid="map-notes-level-add" @select="addTo('level', $event)" />
            </header>
            <p v-if="!levelShown.length" class="mln-sec__empty">暂无本层笔记，点＋添加</p>
            <ul v-else class="mln-list">
              <li v-for="it in levelShown" :key="it.key" class="mln-row" :class="{ 'is-on': opened === unitKey(it.unit) }">
                <button class="mln-item" type="button" :data-testid="`mln-level-${it.unit.note}`" @pointerdown="pressEntry($event, it)" @click="clickEntry(it)">
                  <Icon :name="it.secret ? 'lock' : 'file-text'" :size="14" />
                  <span class="mln-item__name">{{ it.name }}</span>
                </button>
                <MoreMenu class="mln-row__m" :label="it.name" :items="entryMenu(it)" @select="runEntryMenu($event, it)" />
              </li>
            </ul>
          </section>

          <!-- 图上笔记（单篇扁平一行不套娃；多篇才可展开；单击居中定位，双击或菜单打开浮窗） -->
          <section v-if="scene && (!q || boardShown.length)" class="mln-sec" data-testid="map-notes-board">
            <header class="mln-sec__h">
              <Icon name="map-pin" :size="13" />
              <span class="mln-sec__t">图上笔记</span>
              <span class="mln-sec__n">{{ boardCount }}</span>
              <MoreMenu v-if="!map.readOnly" class="mln-sec__add" label="添加图上笔记" icon="plus" :items="boardAddItems" testid="map-notes-board-add" @select="addToBoard" />
            </header>
            <p v-if="!boardShown.length" class="mln-sec__empty">图上还没有笔记，点＋放置，或从「笔记库」拖到画布</p>
            <ul v-else class="mln-list">
              <template v-for="g in boardShown" :key="g.key">
                <li v-if="g.items.length === 1" class="mln-row" :class="{ 'is-on': opened === unitKey(g.items[0]!.unit) }" :data-testid="`mln-board-${g.items[0]!.unit.note}`">
                  <button class="mln-item" type="button" :title="g.items[0]!.name !== g.name ? `${g.name} · ${g.items[0]!.name}` : g.name" @pointerdown="pressEntry($event, g.items[0]!)" @click="clickBoardEntry(g.items[0]!)" @dblclick="openEntry(g.items[0]!)">
                    <Icon :name="g.items[0]!.secret ? 'lock' : g.icon" :size="14" />
                    <span class="mln-item__name">{{ g.name }}</span>
                    <span v-if="g.items[0]!.projected" class="mln-item__badge">{{ g.items[0]!.projected.personName }}</span>
                    <span v-else-if="g.items[0]!.name !== g.name" class="mln-item__badge">{{ g.items[0]!.name }}</span>
                  </button>
                  <MoreMenu class="mln-row__m" :label="g.name" :items="entryMenu(g.items[0]!, true)" @select="runEntryMenu($event, g.items[0]!)" />
                </li>
                <li v-else class="mln-grp">
                  <div class="mln-row">
                    <button class="mln-item" type="button" :aria-expanded="openGroups.has(g.key) || !!q" @click="flipGroup(g.key)">
                      <Icon :name="openGroups.has(g.key) || !!q ? 'caret-down' : 'caret-right'" :size="12" />
                      <Icon :name="g.icon" :size="14" />
                      <span class="mln-item__name">{{ g.name }}</span>
                      <span class="mln-sec__n">{{ g.items.length }}</span>
                    </button>
                  </div>
                  <ul v-if="openGroups.has(g.key) || !!q" class="mln-sub">
                    <li v-for="it in g.items" :key="it.key" class="mln-row" :class="{ 'is-on': opened === unitKey(it.unit) }">
                      <button class="mln-item" type="button" @pointerdown="pressEntry($event, it)" @click="clickBoardEntry(it)" @dblclick="openEntry(it)">
                        <Icon :name="it.secret ? 'lock' : 'file-text'" :size="14" />
                        <span class="mln-item__name">{{ it.name }}</span>
                      </button>
                      <MoreMenu class="mln-row__m" :label="it.name" :items="entryMenu(it, true)" @select="runEntryMenu($event, it)" />
                    </li>
                  </ul>
                </li>
              </template>
            </ul>
          </section>
        </template>
      </div>
    </template>

    <!-- ② 「笔记库」（纯投放视图） -->
    <div v-else class="mn-left__scroll mln-scroll" data-testid="map-notes-lib">
      <div v-if="!map.visibleNotes.length && !map.allNoteFolders.length" class="mln-empty">
        <p>还没有笔记</p>
        <button class="trpg-btn trpg-btn--small" type="button" @click="openNotesPage()">去笔记页写第一篇 ↗</button>
      </div>
      <div v-else-if="q && !libRows.length" class="mln-empty" data-testid="map-notes-lib-no-hit">
        <p>没有找到「{{ q }}」</p>
        <div class="mln-empty__acts">
          <button class="trpg-btn trpg-btn--small" type="button" @click="typed = ''; query = ''">清空搜索</button>
          <button class="trpg-btn trpg-btn--small" type="button" @click="goGlobalSearch">去全战役笔记库搜「{{ q }}」↗</button>
        </div>
      </div>
      <TreeView v-else ref="libTree" :rows="libRows" label="笔记库" testid="map-notes-lib-tree" :drop="map.readOnly ? undefined : libDrop" :outside="libOutside" @drag="dragging" @open="libOpen" @toggle="(r) => libState.setOpen(r.key, !libState.isOpen(r.key))" @menu="runLibMenu">
        <template #icon="{ row }"><Icon v-if="row.icon" :name="row.icon" :size="16" class="tv-icon" /></template>
      </TreeView>
    </div>

    <Teleport :to="portalTarget" :disabled="!portalTarget">
      <div v-if="hereDrag.drag.value?.live" class="tv-ghost" :style="{ left: `${hereDrag.drag.value.x - hereDrag.drag.value.dx}px`, top: `${hereDrag.drag.value.y + 8}px`, width: `${hereDrag.drag.value.w}px`, height: `${hereDrag.drag.value.h}px` }">
        <span class="tv-ghost__box"><Icon :name="hereDrag.drag.value.src.icon || 'file-text'" :size="16" /><span class="tv-ghost__name">{{ hereDrag.drag.value.src.name }}</span></span>
        <span v-if="hint" class="tv-ghost__hint">{{ hint }}</span>
      </div>
    </Teleport>
  </div>
</template>
