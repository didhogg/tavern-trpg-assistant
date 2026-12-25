<script setup lang="ts">
// 左栏【笔记】（稿 §5.3）：地图、人物、物品、资料上的笔记自动排好，加上「我的文件夹」，一棵树。行在 core/map/note-rows.ts 算，画和点在 kit/tree/TreeView.vue，这里只接数据和动作。
import { usePillTextStore } from '../../../stores/pill-texts'
import { openAddMap } from '../add-map'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { MINE, chainTo, flatRows, folds, noteModel, type NoteNode, type NoteTreeRow, type Unit } from '../../../core/map/note-rows'
import { isBox, isHolder, moveTo, places, planMove, positions, refOf, sibsOf, stepOf, boxOf, takesKids, type NoteMove, type Step } from '../../../core/map/note-moves'
import { unitKey } from '../../../core/map/note-places'
import { parseKey } from '../../../core/map/refs'
import { useCampaignStore } from '../../../stores/campaign'
import { useToastStore } from '../../../stores/toast'
import { downloadBytes } from '../../download'
import Icon from '../../kit/Icon.vue'
import type { MenuItem } from '../../kit/MoreMenu.vue'
import TreeTop from '../../kit/tree/TreeTop.vue'
import TreeView from '../../kit/tree/TreeView.vue'
import { useFolds } from '../../kit/tree/folds'
import { askMoveTo } from '../../kit/tree/ask'
import type { Drop, TreeApi, TreeRow, Zone } from '../../kit/tree/types'
import type { DragSrc } from '../../kit/tree/use-drag'
import FeatureMark from '../FeatureMark.vue'
import { useMapNav } from '../nav'
import { born, openDraft, openNote, opened } from './open'
import { goToObject, goPlace, openTarget } from './open-target'
import { useMapTools } from '../tools'
import { hoverRow } from '../party-hover'
import type { BoxRef } from '../../../core/map/note-order'
import { refKey, type HolderRef } from '../../../core/map/refs'
import { holderOf, rowKey, useNoteOps } from './note-ops'
import { PUT, usePutNotes } from './pick-notes'
import { placesOf, type Place } from './places-of'
import { noteFolds, order, resetFor, selected, wantRow } from './tree-state'
import { useNotePlaces, watchAreas } from './use-places'

type Row = NoteTreeRow & TreeRow
const emit = defineEmits<{ picked: []; /** 正拖着往画布上去：抽屉先让开。 */ away: [on: boolean] }>()
const { ui, map, books, groups, placed, byScene } = useNotePlaces()
const campaign = useCampaignStore(), toast = useToastStore(), nav = useMapNav(), query = ref(''), tree = ref<TreeApi | null>(null)
/** 框里打的字；停 150 毫秒才真的去搜，几万篇时打字不卡。清空当场生效。 */
const typed = ref('')
let wait: ReturnType<typeof setTimeout> | undefined
watch(typed, (v) => { clearTimeout(wait); if (!v) query.value = ''; else wait = setTimeout(() => { query.value = v }, 150) })
watch(query, (v) => { if (v !== typed.value) { clearTimeout(wait); typed.value = v } })
onBeforeUnmount(() => clearTimeout(wait))
const tools = useMapTools(), ops = useNoteOps(ui), put = usePutNotes(ui), fail = ops.fail

// ───── 有哪些行 ─────
resetFor(campaign.owner?.ownerKey ?? '')
const pillTexts = usePillTextStore()
const model = computed(() => (void pillTexts.version, noteModel({ groups: groups.value, notes: map.visibleNotes, folders: map.noteFolders, books: books.value, placed: placed.value, order: order.value, limited: !ui.full.value, original: map.isOriginNote, data: map.isDataNote, exists: (id) => map.noteById.has(id) })))
/** 第一次打开就展开着的只有这两行（稿 §10.9）：几张大图一起放着也不把「我的文件夹」顶下去。自己展开过的照旧记着。 */
const FIRST_OPEN = new Set(['g:maps', 'g:mine'])
const state = useFolds(noteFolds, { query, first: (k) => FIRST_OPEN.has(k), all: () => folds(model.value.roots).map((n) => n.key), stay: () => chainTo(model.value.roots, (n) => n.key === selected.value)?.above.map((n) => n.key) ?? [] }), { searching, setOpen, allOpen, toggleAll } = state
const isOpen = (n: { key: string }): boolean => state.isOpen(n.key)
const rows = computed((): Row[] => flatRows(model.value.roots, { open: isOpen, query: query.value, selected: selected.value, unit: opened.value, notes: map.visibleById })
  .map((r) => { const has = hasMenu(r); return { ...r, ...(renames(r) ? { rename: true } : {}), ...(!map.readOnly && (r.node.unit || isBox(r.node)) ? { drag: true } : {}), ...((!r.node.unit && (isHolder(r.node) || isBox(r.node) || r.key === MINE)) || (!map.readOnly && takesKids(r.node)) ? { into: true } : {}), ...(has ? { menu: () => menuOf(r) } : {}) } }))
const keep = { save: () => ({ top: tree.value?.scroll.get() ?? 0 }), back: (v: unknown) => void nextTick(() => tree.value?.scroll.set((v as { top: number }).top)) } // 没搜到时树不在，等它回来再滚

// ───── 点名字 ─────
function open(r: Row): void {
  selected.value = r.key
  // 照资料出的那几篇合成的一行（一栋建筑一行）：图上过去，右栏开【笔记】
  const spot = r.node.spot ? parseKey(r.node.spot) : null
  if (spot?.kind === 'feature') { try { if (map.ui) map.ui.detailTab.page = 'notes'; map.goToFeature(`${spot.layer}/${spot.feature}`); emit('picked') } catch (e) { fail('没能打开', e) } return }
  if (r.node.unit) { openNote({ note: r.node.unit.note, ...(r.node.unit.page ? { page: r.node.unit.page } : {}), ...(r.line ? { find: query.value.trim() } : {}) }); return }
  const at = r.node.at ? parseKey(r.node.at) : null
  try {
    if (r.kind === 'scene' && at?.kind === 'scene') { if (nav.go({ scene: at.scene }, 'tree')) emit('picked') }
    else if ((r.kind === 'area' || r.kind === 'spot') && at?.kind === 'feature') { map.goToFeature(`${at.layer}/${at.feature}`); emit('picked') }
    else if (at?.kind === 'embedded') { if (goToObject(at)) emit('picked') }
    else if (at && (r.kind === 'spot' || r.kind === 'person' || r.kind === 'item' || r.kind === 'entry')) { openTarget(at, undefined, r.name); if (r.kind === 'spot') emit('picked') }
    else setOpen(r.key, !isOpen(r))
  } catch (e) { fail('没能打开', e) }
}
const place = (r: NoteTreeRow): string | null => { const i = r.node.at ? parseKey(r.node.at) : null; return i?.kind === 'feature' ? `${i.layer}/${i.feature}` : null }

// ───── 菜单（右键和 ⋯ 同一份） ─────
const RO = '这个窗口只能查看，不能修改', FULL = '限知下看不全，先切到全知'
const off = (full = false): Pick<MenuItem, 'disabled' | 'reason'> => (map.readOnly ? { disabled: true, reason: RO } : full && !ui.full.value ? { disabled: true, reason: FULL } : {})
const renames = (r: NoteTreeRow): boolean => !map.readOnly && (!!r.node.unit || r.kind === 'folder' || r.kind === 'book')
const hasMenu = (r: NoteTreeRow): boolean => !!r.node.unit || isBox(r.node) || r.key === MINE || isHolder(r.node)
/** 这一篇放在哪几处（菜单里「出现在」「从哪里拿掉」）。 */
const placesIn = (n: NoteNode): Place[] => (n.unit ? placesOf(ui, n.unit.note, n.unit.page ?? undefined) : [])
/** 在哪一行上点，拿掉的就是哪一处；在我的文件夹里，放在一处写名字，几处给一列。 */
function offItems(n: NoteNode, at: Place[]): MenuItem[] {
  if (n.via) return [{ key: 'off', label: `从「${n.up!.name}」${n.via.kind === 'pin' ? '去掉图钉' : '拿掉'}`, ...off() }]
  const l = at.map((p, i) => ({ key: `off:${i}`, label: p.name, ...off() }))
  return !l.length ? [] : l.length === 1 ? [{ ...l[0]!, label: `从「${at[0]!.name}」拿掉` }] : [{ key: 'offs', label: '从哪里拿掉', children: l, ...off() }]
}
function arrange(n: NoteNode): MenuItem {
  const pin = n.via?.kind === 'pin', l = sibsOf(n), i = l.indexOf(n), why = pin ? '图钉带来的总在最后，不排先后' : order.value === 'name' ? '按名称排列中，先切到手动顺序' : ''
  const it = (key: string, label: string, stop: boolean): MenuItem => ({ key, label, ...(why ? { disabled: true, reason: why } : stop ? { disabled: true } : {}) })
  return { key: 'arrange', label: '整理位置', ...off(), children: [it('m:up', '上移', i <= 0), it('m:down', '下移', i === l.length - 1), it('m:first', '移到最前', i <= 0), it('m:last', '移到最后', i === l.length - 1), it('m:at', '移到指定位置…', l.length < 2), { key: 'm:to', label: '移到…', sep: true }] as MenuItem['children'] }
}
function menuOf(r: NoteTreeRow): MenuItem[] {
  const n = r.node, no = ui.full.value ? {} : { disabled: true, reason: FULL }
  if (n.unit) {
    const at = placesIn(n)
    return [
      ...(takesKids(n) ? [{ key: 'write', label: '在这里写一篇', ...off() }] : []),
      { key: 'rename', label: '改名', keys: 'F2', ...off() },
      ...(at.length ? [{ key: 'at', label: '出现在', children: at.map((p, i) => ({ key: `at:${i}`, label: p.name })) }] : []), { key: 'put', label: '放到', children: PUT, ...off() }, ...offItems(n, at),
      { ...arrange(n), sep: true }, { key: 'copy', label: '复制一份', ...off() }, { key: 'secret', label: n.secret ? '取消秘密' : '设为秘密', ...off() }, { key: 'export', label: '导出…', ...no },
      { key: 'delete', label: '删除笔记', keys: 'Delete', danger: true, sep: true, ...off(true) },
    ]
  }
  if (isBox(n)) return [
    { key: 'write', label: '在这里写一篇', ...off() }, { key: 'folder', label: '在这里建文件夹', ...off() }, { key: 'rename', label: '改名', keys: 'F2', ...off() },
    { ...arrange(n), sep: true }, { key: 'import', label: '导入到这里…', ...off() }, ...(n.kind === 'book' ? [{ key: 'secret', label: n.secret ? '取消秘密' : '设为秘密', ...off() }] : []), { key: 'export', label: '导出…', ...no }, { key: 'delete', label: '删除文件夹', keys: 'Delete', danger: true, sep: true, ...off(true) },
  ]
  if (r.key === MINE) return [{ key: 'write', label: '在这里写一篇', ...off() }, { key: 'folder', label: '在这里建文件夹', ...off() }, { key: 'import', label: '导入到这里…', sep: true, ...off() }, { key: 'export', label: '导出…', ...no }]
  return [{ key: 'write', label: '在这里写一篇', ...off() }, { key: 'export', label: '导出这里的笔记…', sep: true, ...no }]
}
function act(key: string, r: Row | null): void { if (!r) page(key); else void run(key, r.node, r).catch((e: unknown) => fail('没能完成', e)) }
async function run(key: string, n: NoteNode, r: Row): Promise<void> {
  const u = n.unit
  if (key === 'write' && u) openDraft({ under: u.note })
  else if (key === 'write') { const h = holderOf(isHolder(n) ? n.at : null); openDraft(h ? { holder: h } : isBox(n) ? { ...(n.kind === 'book' ? { book: n.at! } : { folder: n.at! }) } : { folder: null, top: true }) }
  else if (key === 'folder') newFolder(n)
  else if (key === 'import') bringTo(boxOf(n), isBox(n) ? n.name : '最外层')
  else if (key === 'export') save(n, r.name)
  else if (key === 'secret') await ops.setSecret(u ?? { note: n.at!, page: null }, !n.secret)
  else if (key === 'copy' && u) { const id = await ops.copy(u); show(rowKey({ note: id, page: null }, n.via ? MINE : n.key.slice(n.key.indexOf('@') + 1))) }
  else if (key === 'delete') { if (u) await ops.removeNote(u); else await ops.removeBox(n) }
  else if (key.startsWith('put:') && u) put.to(u, n.name, key)
  else if (key.startsWith('at:')) goPlace(placesIn(n)[Number(key.slice(3))]!)
  else if (key === 'off' && u) await ops.takeOff(u, n.via?.kind === 'pin' ? { name: n.up!.name, holder: null, pins: { scene: n.via.scene, ids: [n.via.pin, ...(n.more ?? [])] } } : { name: n.up!.name, holder: holderOf(n.up!.at) })
  else if (key.startsWith('off:') && u) await ops.takeOff(u, placesIn(n)[Number(key.slice(4))]!)
  else if (key === 'm:to') await pickPlace(n)
  else if (key === 'm:at') { const got = await askMoveTo({ title: '移到指定位置', lead: `把「${n.name}」放到哪里`, choices: positions(n).map((p) => ({ key: String(p.to), label: p.label, ...(p.here ? { here: true } : {}) })) }); if (got) await go(moveTo(n, Number(got.key)), '已调整位置') }
  else if (key.startsWith('m:')) await go(moveTo(n, stepOf(n, key.slice(2) as Step)), '已调整位置')
}
/** 移到…：只管我的文件夹。在地点下面点的也一样，放进去以后地点上还在。 */
async function pickPlace(n: NoteNode): Promise<void> {
  const mine = model.value.roots.at(-1)!, own = n.via ? chainTo([mine], (x) => !!x.unit && unitKey(x.unit) === unitKey(n.unit!)) : null, up = n.via ? own?.above.at(-1) : n.up
  const list = places(mine, up ? refOf(up) : undefined, refOf(n)), got = await askMoveTo({ title: '移到…', lead: `把「${n.name}」移到`, choices: list.map((p) => ({ ...p, ...(p.key ? { icon: 'folder-simple' } : {}) })) })
  if (!got) return
  const to = list.find((p) => p.key === got.key)!
  await go(n.unit ? { do: 'file', unit: n.unit, into: to.box, before: null } : { do: 'box', box: boxOf(n)!, into: to.box, before: null }, to.box ? `已放进「${to.label}」` : '已放到最外层')
}
/** 做一次挪动：写进去、露出来闪一下、给撤销。 */
async function go(m: NoteMove | null, said: string): Promise<void> { if (!m) return; const d = await ops.move(m); ops.undoToast(said, d.undo); if (d.row) show(d.row) }
/** 露出这一行：上级都展开，闪一下。行还没算出来就等一下。 */
function show(key: string, tries = 3): void {
  void nextTick(() => {
    const hit = chainTo(model.value.roots, (n) => n.key === key)
    if (!hit) { if (tries) setTimeout(() => show(key, tries - 1), 120); return }
    state.openAll(hit.above.map((n) => n.key))
    tree.value?.reveal(key)
  })
}
const file64 = (text: string, name: string): void => downloadBytes(new TextEncoder().encode(text), `${name}.json`)
const unitsOf = (n: NoteNode): ReadonlyArray<{ note: string }> => (n.unit ? [n.unit] : n.units ?? [])
const idsIn = (n: NoteNode): Set<string> => { const out = new Set<string>(), walk = (x: NoteNode): void => { for (const u of unitsOf(x)) out.add(u.note); x.kids.forEach(walk) }; walk(n); return out }
function save(n: NoteNode, name: string): void { file64(n.kind === 'folder' || n.box ? map.exportFolderText(n.at!).text : n.kind === 'book' ? map.exportNoteText(n.at!) : n.unit ? map.exportNoteText(n.unit.note, n.unit.page) : map.exportNotesText(idsIn(n)), name) }

// ───── 拖 ─────
function drop(src: DragSrc, over: TreeRow, zone: Zone): Drop {
  const from = (src.row as Row).node, p = planMove({ order: order.value, searching: searching.value }, from, (over as Row).node, zone)
  return p.ok ? { ok: true, hint: p.hint, ...(p.into ? { into: true } : {}), run: () => go(p.move, `已${p.hint}`) } : { ok: false, why: p.why, ...(p.soft ? { soft: true } : {}) }
}
/** 拖到画布上：指着一个地点、图块就放到它上面，空白处放一个图钉。原来的地方都还在。 */
function outside(e: PointerEvent, src: DragSrc): Drop | null {
  const n = (src.row as Row).node, at = tools.bridge?.under(e) ?? null
  // 拖进右栏：放到右栏里的那个东西上
  const pane = at ? null : e.composedPath().map((x) => (x as HTMLElement).dataset?.notesDrop).find(Boolean), onto = pane ? holderOf(pane) : null
  if (onto) { emit('away', true); hoverRow.key = null; return n.unit ? putOn(n.unit, onto) : { ok: false, why: '文件夹不能放上去，一次拖一篇' } }
  emit('away', !!at || !tree.value?.has(e)); hoverRow.key = at?.hit?.kind === 'feature' ? at.hit.id : null
  if (!at) return null
  if (!n.unit) return { ok: false, why: '文件夹不能放到地图上，一次拖一篇' }
  if (map.placeBlocker) return { ok: false, why: map.placeBlocker }
  const scene = map.current!._id, u = n.unit, h = at.hit?.holder // 有自己编号的放在它身上，没有的（图里的一个图形、空白处）在原地插图钉
  if (!h) return { ok: true, hint: '在这里放一个图钉', run: async () => { const pin = await map.addNotePin(scene, u.note, u.page, at.at); map.select('pin', pin.id); ops.undoToast('已放图钉', pin.undo) } }
  return putOn(u, h)
}
function putOn(u: Unit, h: HolderRef): Drop {
  const name = ui.view(h).name || '没有名字'
  if (map.heldRowsOf(h).some((x) => x.note === u.note && (x.page === null || x.page === u.page))) return { ok: false, why: `已经在「${name}」上了` }
  return { ok: true, hint: `放到「${name}」`, run: () => go({ do: 'put', unit: u, to: refKey(h), from: null, before: null }, `已放到「${name}」`) }
}
function dragging(on: boolean): void { if (!on) { hoverRow.key = null; emit('away', false) } }

// ───── 新建文件夹：树上多出一行空格子 ─────
const making = ref<{ parent: BoxRef | null; under: string } | null>(null)
function newFolder(under: NoteNode): void { query.value = ''; setOpen(under.key, true); void nextTick(() => { making.value = { parent: refOf(under), under: under.key } }) }
/** 空格子就在它会在的地方：这一层文件夹的最后一个后面。 */
const draft = computed(() => {
  const m = making.value, i = m ? rows.value.findIndex((r) => r.key === m.under) : -1
  if (!m || i < 0) return null
  const up = rows.value[i]!; let k = i
  for (let j = i + 1; j < rows.value.length && rows.value[j]!.depth > up.depth; j++) { const r = rows.value[j]!; if (r.depth === up.depth + 1 && !isBox(r.node)) break; k = j }
  return { after: rows.value[k]!.key, depth: up.depth + 1, icon: 'folder-simple', hint: '新文件夹的名字…' }
})
async function create(name: string | null): Promise<void> { const m = making.value; making.value = null; if (!name || !m) return; try { const id = await map.createNoteFolder(name, m.parent ? await ops.folderOf(m.parent) : null); selected.value = `f:${id}`; show(`f:${id}`) } catch (e) { fail('没能新建文件夹', e) } }
function rename(r: Row, name: string): void {
  void (async () => {
    try {
      const u = r.node.unit, id = r.node.at!
      ops.undoToast('已改名', u ? (u.page === null ? map.renameNoteAt(u.note, name) : map.renameNotePage(u.note, u.page, name)) : r.kind === 'book' ? map.renameNoteAt(id, name) : await map.renameNoteFolder(id, name))
      show(r.key)
    } catch (e) { fail('没能改名', e) }
  })()
}
/** 同一层的文件夹不能重名（好几页的日志在这里也是文件夹）；笔记可以。 */
function named(r: Row | null, name: string): string | null {
  if (r?.node.unit) return null
  const above = r ? r.node.up : chainTo(model.value.roots, (n) => n.key === making.value?.under)?.node, sibs = (above?.kids ?? []).filter((k) => !k.unit && k.key !== r?.key)
  return sibs.some((k) => k.name.trim().toLowerCase() === name.toLowerCase()) ? `这一层已经有「${name}」了` : null
}

// ───── 页签那一行的 ＋ 和 ⋯（整页的事） ─────
/** 新的放进哪：选中的文件夹，或选中那一篇所在的文件夹；别的都是最外层。 */
const into = computed((): { box: BoxRef | null; name: string } => {
  const hit = selected.value ? chainTo(model.value.roots, (n) => n.key === selected.value) : null, box = hit ? (isBox(hit.node) ? hit.node : [...hit.above].reverse().find((n) => isBox(n) || !!n.box)) : null
  return box && hit?.above[0]?.key === 'g:mine' ? { box: refOf(box), name: box.name } : { box: null, name: '最外层' }
})
const plus = computed((): MenuItem[] => [{ key: 'new', label: '新笔记', ...off() }, { key: 'new-folder', label: '新文件夹', ...off() }, { key: 'where', label: `会放进「${into.value.name}」`, plain: true, sep: true }])
const more = computed((): MenuItem[] => [{ key: 'import', label: '导入笔记…', ...off() }, { key: 'export-all', label: '导出全部笔记…', ...(ui.full.value ? {} : { disabled: true, reason: FULL }) }])
const file = ref<HTMLInputElement | null>(null)
function page(key: string): void {
  if (key === 'new') openDraft(!into.value.box ? { folder: null, top: true } : into.value.box.kind === 'book' ? { book: into.value.box.id } : into.value.box.kind === 'note' ? { under: into.value.box.id } : { folder: into.value.box.id })
  else if (key === 'new-folder') newFolder(chainTo(model.value.roots, (n) => { const b = into.value.box; return !b ? n.key === MINE : b.kind === 'note' ? !!n.box && n.unit?.note === b.id : n.kind === b.kind && n.at === b.id })!.node)
  else if (key === 'import') bringTo(into.value.box, into.value.name)
  else if (key === 'export-all') try { file64(map.exportAllNotesText(), '全部笔记') } catch (e) { fail('没能导出', e) }
}
let bringing: { box: BoxRef | null; name: string } = { box: null, name: '最外层' }
function bringTo(box: BoxRef | null, name: string): void { bringing = { box, name }; file.value?.click() }
async function bring(e: Event): Promise<void> {
  const el = e.target as HTMLInputElement, all = [...(el.files ?? [])], f = all[0], to = bringing; el.value = ''
  if (!f) return
  // 表格文件（CSV、TSV）：走地图导入的同一个预览；别的照日志读
  const tables = all.filter((x) => /\.(csv|tsv|psv)$/i.test(x.name))
  if (tables.length) { openAddMap({ tab: 'import', files: tables }); return }
  try {
    const text = await f.text(); JSON.parse(text) // 读不懂的文件：先报出来，别把日志白拆了
    const at = to.box ? await ops.folderOf(to.box) : null, r = await map.importJournal(text, undefined, { at }), first = Object.values(r.ids)[0]
    toast.push('success', `导入了 ${r.count} 条，放进「${to.name}」`, { ms: 4000 })
    if (first) show(books.value.has(first) ? `b:${first}` : rowKey({ note: first, page: null }, at ? `f:${at}` : MINE))
  } catch (x) { fail('没能导入', x) }
}
// 笔记窗口里点「整本 N 篇」：露出那个文件夹，打开它
watch(wantRow, (k) => { if (!k) return; wantRow.value = null; query.value = ''; selected.value = k; setOpen(k, true); show(k) }, { immediate: true })
// 「看笔记」：删了地点以后，把留下的那几篇露出来
watch(() => map.spotlight?.n, () => { const id = map.spotlight?.ids[0]; if (!id) return; query.value = ''; const hit = chainTo(model.value.roots, (n) => unitsOf(n).some((u) => u.note === id) || n.at === id); if (hit) { selected.value = hit.node.key; show(hit.node.key) } }, { immediate: true })
// 新写的一篇：窗口关掉以后，左栏露出那一行，闪一下
watch(opened, (now) => { const id = born.value; if (now || !id) return; born.value = null; const hit = chainTo(model.value.roots, (n) => unitsOf(n).some((u) => u.note === id)); if (hit) show(hit.node.key) })
// 正选着的删掉了：选到原来位置上的那一行
watch(rows, (now, old) => { const k = selected.value; if (!k || !old || now.some((r) => r.key === k) || chainTo(model.value.roots, (n) => n.key === k)) return; const i = old.findIndex((r) => r.key === k); if (i >= 0) selected.value = now[Math.min(i, now.length - 1)]?.key ?? null })
defineExpose({ plus, more, page })
const markOf = (r: Row): string | null => (r.kind === 'area' || r.kind === 'spot' ? place(r) : null)

// ───── 区域：展开哪张图算哪张；搜索时把有笔记的几张都算完。一上来就跑，要放在最后：它用得到上面全部的函数 ─────
watchAreas(map, byScene, () => (searching.value ? byScene.value.keys() : rows.value.flatMap((r) => (r.kind === 'scene' && r.open ? [String((parseKey(r.node.at!) as { scene: string }).scene)] : []))))
</script>

<template>
  <div class="nt-side" data-testid="notes-panel">
    <TreeTop v-model:query="typed" placeholder="搜标题和正文…" :sort="order" :all-open="allOpen" testid="notes" :keep="keep" @sort="order = $event" @all="toggleAll" @down="tree?.focus(true)" @enter="rows.find((r) => r.leaf && !r.dim) && open(rows.find((r) => r.leaf && !r.dim)!)" />
    <input ref="file" type="file" accept=".json,application/json,.csv,.tsv,.psv,text/csv,text/tab-separated-values" multiple hidden data-testid="notes-import-file" @change="bring" />
    <div class="mn-left__scroll">
      <div v-if="!map.visibleNotes.length && !map.noteFolders.length" class="tv-none" data-testid="notes-none">
        <p>还没有笔记。写下这次冒险要用的东西，放到地图、人物、物品上都能看到。</p>
        <p v-if="!map.readOnly" class="nt-side__first"><button class="trpg-btn trpg-btn--small" type="button" data-testid="notes-empty-new" @click="page('new')">写第一篇</button><button class="mn-link" type="button" data-testid="notes-empty-import" @click="page('import')">导入笔记…</button></p>
      </div>
      <div v-else-if="searching && !rows.length" class="tv-none" data-testid="notes-no-hit"><p>没有找到「{{ query.trim() }}」</p><button class="trpg-btn trpg-btn--small" type="button" data-testid="notes-clear" @click="query = ''">清空搜索</button></div>
      <TreeView v-else ref="tree" :rows="rows" label="笔记" testid="notes-tree" :named="named" :drop="map.readOnly ? undefined : drop" :outside="outside" :draft="draft" @create="create" @drag="dragging" @open="open" @toggle="(r) => setOpen(r.key, !isOpen(r))" @menu="act" @rename="rename" @blank="(x, y) => tree?.openMenu(x, y, plus)">
        <template #before="{ row }"><Icon v-if="row.node.bad" name="warning" :size="14" class="nt-side__bad" aria-label="这一篇没读懂，原文没动" /></template>
        <template #icon="{ row }"><FeatureMark v-if="markOf(row)" :feature-key="markOf(row)!" class="tv-icon" /><Icon v-else-if="row.icon" :name="row.icon" :size="16" class="tv-icon" /></template>
      </TreeView>
    </div>
  </div>
</template>
