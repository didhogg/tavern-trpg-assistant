<script setup lang="ts">
// 【库】→ 素材（A06，设计 §9.5.1 / §11.1）。上：用途页签（读用途登记，数量 0 也显示）；左：快捷 / 我的素材（分类树）/ 资料库 / 内置；右：大图标或列表。
//   「我的素材」才能整理（多选、批量改用途 / 移分类 / 导出 / 删除、分类管理、拖到分类上）；资料库、内置只读，多选只有 [存到我的素材…]。
//   所有动作成功后提示条 6 秒可撤销。只读窗口：能看、能搜、能导出，其余灰禁并写原因。窄屏：左栏收成下拉，批量条吸底，触控目标 ≥44。
import { computed, markRaw, onMounted, ref, watch } from 'vue'
import { checkPublicUrl } from '../../core/assets/acquire'
import { previewAssetImport, readAssetBundle } from '../../core/assets/bundle'
import type { CategoryNode } from '../../core/assets/registry/categories'
import { sniffFile } from '../../core/assets/registry/sniff'
import { useDef, type UseId } from '../../core/assets/registry/uses'
import type { AssetCard } from '../../core/assets/records'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { useUiStore } from '../../stores/ui'
import { askChoice } from '../kit/choice'
import { askConfirm } from '../kit/confirm'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import SelectField from '../kit/SelectField.vue'
import { useIconActions } from '../map-next/icon-actions'
import AssetBatchPage from './AssetBatchPage.vue'
import AssetCleanupPage from './AssetCleanupPage.vue'
import AssetEditPage, { type NewDraft } from './AssetEditPage.vue'
import AssetExportPage from './AssetExportPage.vue'
import AssetImportPage from './AssetImportPage.vue'
import AssetNamePage from './AssetNamePage.vue'
import AssetRow from './AssetRow.vue'
import AssetTile from './AssetTile.vue'
import AssetViewPage from './AssetViewPage.vue'
import { kb, PAGE, useAssetLib, type LibSection, type SortKey } from './asset-lib'
import type { Tile } from './tiles'
import { svgUrl } from './tiles'

const app = useAppStore()
const modal = useModalStore()
const toast = useToastStore()
const ui = useUiStore()
const svc = app.svc()
const icons = useIconActions()
const L = useAssetLib(() => icons.campaignIcons())
const narrow = computed(() => ui.layout === 'narrow')
const pickedIds = ref<string[]>([])
const lastIdx = ref(-1)
const libSel = ref<Tile[]>([])
const showHidden = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const importInput = ref<HTMLInputElement | null>(null)
const urlOpen = ref(false)
const urlText = ref('')
const dropHint = ref(false)
const busy = ref(false)
const recentCount = ref(0)
const RO = '这个窗口只能查看，不能修改（另一个窗口正在使用助手）'
const ro = computed(() => L.readOnly.value)
const isMine = computed(() => L.section.value === 'mine' || L.section.value === 'unreachable' || L.section.value === 'unset')
const isPicker = computed(() => ['recent', 'campaign', 'library', 'builtin'].includes(L.section.value))
const gridUse = computed(() => L.useOfTab.value ?? useDef('icon')!)
const p = L.picker
const pickedCards = computed(() => L.cards.value.filter((c) => pickedIds.value.includes(c.id)))
const tileShown = computed(() => (isMine.value ? L.cardTiles.value : p.value.tiles.value.slice(0, L.limit.value)))
const total = computed(() => (isMine.value ? L.minePool.value.length : p.value.tiles.value.length))
const hasMore = computed(() => (isMine.value ? L.more.value : p.value.tiles.value.length > L.limit.value))

onMounted(async () => { await L.reload(); await syncPicker() })
async function syncPicker(): Promise<void> {
  recentCount.value = (await svc.assetCenter.recent.list(L.useOfTab.value?.id)).length
  const pk = p.value
  await pk.refreshSaved().catch(() => undefined)
  await pk.loadCategories().catch(() => undefined)
  if (isPicker.value) { pk.query.value = L.query.value; pk.section.value = L.section.value as never; await pk.load() }
}
watch([L.tab, L.section], () => { pickedIds.value = []; libSel.value = []; void syncPicker() })
watch(L.query, (q) => { if (isPicker.value) p.value.query.value = q })
watch(() => L.cards.value, () => { pickedIds.value = pickedIds.value.filter((id) => L.cards.value.some((c) => c.id === id)) })

// ── 选择
function onMineClick(t: Tile, ev?: MouseEvent): void {
  const c = t.card!
  const i = L.cardTiles.value.findIndex((x) => x.key === t.key)
  if (ev?.shiftKey && lastIdx.value >= 0) { const [a, b] = [Math.min(lastIdx.value, i), Math.max(lastIdx.value, i)]; pickedIds.value = [...new Set([...pickedIds.value, ...L.cardTiles.value.slice(a, b + 1).map((x) => x.card!.id)])]; return }
  if (ev?.ctrlKey || ev?.metaKey || pickedIds.value.length) { toggle(c.id, i); return }
  openCard(c)
}
function toggle(id: string, i = -1): void { pickedIds.value = pickedIds.value.includes(id) ? pickedIds.value.filter((x) => x !== id) : [...pickedIds.value, id]; lastIdx.value = i }
function selectAllHere(): void { pickedIds.value = L.cardTiles.value.map((t) => t.card!.id) }
const clearPick = (): void => { pickedIds.value = [] }
function onLibClick(t: Tile, ev?: MouseEvent): void {
  if (ev?.ctrlKey || ev?.metaKey || ev?.shiftKey || libSel.value.length) libSel.value = libSel.value.some((x) => x.key === t.key) ? libSel.value.filter((x) => x.key !== t.key) : [...libSel.value, t]
  else libSel.value = [t]
}

// ── 打开 / 看大图
function openCard(c: AssetCard): void { modal.open({ key: `asset-edit:${c.id}`, title: c.name, component: markRaw(AssetEditPage), variant: 'dialog', width: 560, props: { cardId: c.id, readOnly: ro.value, onChanged: () => void L.reload() }, onLeave: () => void L.reload() }) }
function viewCard(t: Tile): void { modal.open({ key: 'asset-view', title: t.name, component: markRaw(AssetViewPage), variant: 'dialog', width: 560, props: { source: { src: t.srcs[0] ?? '', ...(t.copy ? { copy: t.copy } : {}) }, name: t.name, ...(t.card ? { format: t.card.format } : {}) } }) }
const menuFor = (): MenuItem[] => [
  { key: 'open', label: '打开详情' }, { key: 'view', label: '看大图' },
  { key: 'dup', label: '另存一份', disabled: ro.value, reason: ro.value ? RO : '' },
  { key: 'export', label: '导出这个素材…' },
  { key: 'del', label: '删除…', danger: true, sep: true, disabled: ro.value, reason: ro.value ? RO : '' },
]
async function onTileMenu(t: Tile, k: string): Promise<void> {
  const c = t.card!
  if (k === 'open') openCard(c)
  else if (k === 'view') viewCard(t)
  else if (k === 'dup') { const { id: _i, createdAt: _c, updatedAt: _u, useKeys: _k, usedAt: _a, health: _h, ...rest } = c; await svc.assetCenter.store.create({ ...rest, name: `${c.name}（副本）` }); await L.reload(); toast.success(`已另存一份「${c.name}（副本）」`) }
  else if (k === 'export') openExport('ids', [c.id])
  else if (k === 'del') await L.removeCards([c.id])
}
const delSelected = (): Promise<void> => L.removeCards(pickedIds.value).then(clearPick)

// ── 批量
type BatchAnswer = { mode: 'uses'; add: { use: UseId; category: string | null } | null; remove: string[] } | { mode: 'move'; category: string | null }
async function askBatch(mode: 'uses' | 'move'): Promise<BatchAnswer | null> {
  return askChoice<BatchAnswer | null>({ key: `asset-batch:${mode}`, title: mode === 'uses' ? '改用途' : '移到分类', component: markRaw(AssetBatchPage), props: (answer) => ({ mode, cards: pickedCards.value, ...(L.useOfTab.value ? { use: L.useOfTab.value.id } : {}), uses: L.uses.map((u) => ({ id: u.id, label: u.label })), nodesOf: (u: string) => L.nodes.value[u] ?? [], onAnswer: answer }) }, null)
}
async function batchUses(): Promise<void> {
  const a = await askBatch('uses')
  if (!a || a.mode !== 'uses') return
  const r = await L.changeUses(pickedIds.value, { ...(a.add ? { add: a.add } : {}), ...(a.remove.length ? { remove: a.remove } : {}) })
  if (r.skipped.length) toast.info(`${r.skipped.length} 个跳过：${r.skipped[0]}`)
}
async function batchMove(): Promise<void> {
  const a = await askBatch('move')
  if (a && a.mode === 'move' && L.useOfTab.value) { await L.moveTo(pickedIds.value, L.useOfTab.value.id, a.category); clearPick() }
}
async function recoverMany(kind: 'refetch' | 'local'): Promise<void> {
  const ids = pickedIds.value.length ? pickedIds.value : L.unreachable.value.map((c) => c.id)
  if (kind === 'local' && !(await askConfirm({ title: '保存为本地', message: `${ids.length} 个在线素材会按现在的内容存成本机文件，以后不再跟着网址更新。只对现在能取到或有离线副本的生效，其余会写明原因。`, confirmLabel: '保存为本地' }))) return
  busy.value = true
  try {
    const res = kind === 'refetch' ? await svc.assetRecovery.refetchMany(ids) : await svc.assetRecovery.saveAsLocalMany(ids)
    const bad = res.filter((r) => !r.outcome.ok)
    toast.info(`${kind === 'refetch' ? '重新获取' : '保存为本地'}：成功 ${res.length - bad.length} 个${bad.length ? `，${bad.length} 个没成：${bad[0]!.name}（${(bad[0]!.outcome as { why: string }).why}）` : ''}`)
    await L.reload(); clearPick()
  } finally { busy.value = false }
}

// ── 分类
const askName = (label: string, initial = '', hint?: string) => askChoice<string | null>({ key: `asset-name:${Date.now()}`, title: label, component: markRaw(AssetNamePage), props: (answer) => ({ label, initial, ...(hint ? { hint } : {}), onAnswer: answer }) }, null)
async function addCategory(parent: CategoryNode | null): Promise<void> { const n = await askName(parent ? `在「${parent.name}」下新建子分类` : '新建分类'); if (n) await L.newCategory(parent?.id ?? null, n) }
const catMenu = (n: CategoryNode): MenuItem[] => {
  const off = (): { disabled?: boolean; reason?: string } => (ro.value ? { disabled: true, reason: RO } : {})
  return [
    ...(!n.parent ? [{ key: 'sub', label: '新建子分类…', ...off() }] : []), { key: 'rename', label: '改名…', ...off() }, { key: 'up', label: '上移', ...off() }, { key: 'down', label: '下移', ...off() },
    ...(n.hidden ? [{ key: 'show', label: '显示这个分类', ...off() }] : n.fromDefault ? [{ key: 'hide', label: '隐藏这个分类', ...off() }] : []),
    ...(!n.fromDefault ? [{ key: 'del', label: '删除分类…', danger: true, sep: true, ...off() }] : []),
  ]
}
async function onCatMenu(n: CategoryNode, k: string): Promise<void> {
  if (k === 'sub') await addCategory(n)
  else if (k === 'rename') { const v = await askName('改名', n.name); if (v) await L.renameCategory(n, v) }
  else if (k === 'up') await L.moveCategory(n, -1)
  else if (k === 'down') await L.moveCategory(n, 1)
  else if (k === 'hide') await L.hideCategory(n, true)
  else if (k === 'show') await L.hideCategory(n, false)
  else if (k === 'del') {
    const cnt = L.countIn(n.id)
    const up = n.parent ? L.curNodes.value.find((x) => x.id === n.parent)?.name ?? '上一级' : '未分类'
    if (await askConfirm({ title: '删除分类', message: `「${n.name}」里的 ${cnt} 个素材会移到「${up}」。`, confirmLabel: '删除分类', danger: true })) await L.deleteCategory(n)
  }
}
// 拖素材到分类上 = 移到分类
let dragIds: string[] = []
function onDragStart(t: Tile, ev: DragEvent): void {
  const id = t.card!.id
  dragIds = pickedIds.value.includes(id) ? pickedIds.value : [id]
  ev.dataTransfer?.setData('text/plain', `asset:${dragIds.join(',')}`)
  if (ev.dataTransfer) ev.dataTransfer.effectAllowed = 'move'
}
async function onDropCat(cat: string | null, ev: DragEvent): Promise<void> {
  ev.preventDefault()
  const u = L.useOfTab.value
  if (!u || ro.value || !dragIds.length) return
  const ids = dragIds; dragIds = []
  await L.moveTo(ids, u.id, cat)
}

// ── 资料库 / 内置：存到我的素材
const ROLE_USE: Record<string, UseId> = { token: 'token', portrait: 'portrait', art: 'illustration' }
function draftOf(t: Tile): NewDraft | null {
  const i = t.input
  const want = (fallback: UseId): UseId => (L.useOfTab.value?.id as UseId | undefined) ?? fallback
  if (i.kind === 'library') return { name: i.name || t.name, sourceLabel: [t.name, t.sub].filter(Boolean).join(' · '), srcs: t.srcs, format: 'image', uses: [want(ROLE_USE[i.role] ?? 'illustration')], source: { kind: 'library', set: i.set, prop: i.prop, entry: i.entry, href: i.href, role: i.role, candidates: i.candidates, ...(i.title ? { title: i.title } : {}), ...(i.credit ? { credit: i.credit } : {}) } }
  if (i.kind === 'builtin') return { name: i.name, srcs: [svgUrl(i.svg)], format: 'image', monochrome: true, uses: [want('icon')], source: { kind: 'builtin', pack: i.pack, id: i.id }, file: { bytes: new TextEncoder().encode(i.svg), mime: 'image/svg+xml', name: `${i.id}.svg` } }
  return null
}
async function saveFromLib(): Promise<void> {
  const tiles = libSel.value
  if (!tiles.length || ro.value) return
  if (tiles.length === 1) { const d = draftOf(tiles[0]!); if (d) modal.open({ key: 'asset-save', title: '存到我的素材', component: markRaw(AssetEditPage), variant: 'sheet', props: { draft: d, onSaved: () => void afterSave(), onChanged: () => void L.reload() } }); return }
  busy.value = true
  let saved = 0, dup = 0
  try {
    for (const t of tiles) {
      const d = draftOf(t)
      if (!d || t.disabled) continue
      const hash = undefined
      if ((await svc.assetCenter.findSaved(d.source, hash)).length) { dup++; continue }
      await svc.assetCenter.saveToMine({ name: d.name, source: d.source, uses: d.uses.map((u) => ({ use: u, category: null, settings: {} })), ...(d.file ? { file: d.file } : {}), ...(d.format ? { format: d.format } : {}) })
      saved++
    }
    toast.success(`已存 ${saved} 个到我的素材${dup ? `，${dup} 个已经存过，跳过` : ''}`)
    libSel.value = []; await afterSave()
  } catch (e) { toast.error(`没有存成：${e instanceof Error ? e.message : String(e)}`) } finally { busy.value = false }
}
function onLibSave(t: Tile): void { libSel.value = [t]; void saveFromLib() }
async function afterSave(): Promise<void> { await L.reload(); await syncPicker() }

// ── 添加（本机文件 / 贴网址）
function chooseFiles(): void { fileInput.value?.click() }
async function onFiles(e: Event): Promise<void> {
  const files = [...((e.target as HTMLInputElement).files ?? [])]
  ;(e.target as HTMLInputElement).value = ''
  if (!files.length) return
  const use = (L.useOfTab.value?.id as UseId | undefined)
  try {
    if (files.length === 1) {
      const f = files[0]!
      const bytes = new Uint8Array(await f.arrayBuffer())
      const sn = sniffFile(bytes, { name: f.name, mime: f.type })
      modal.open({ key: 'asset-save', title: '存到我的素材', component: markRaw(AssetEditPage), variant: 'sheet', props: { draft: { name: f.name.replace(/\.[a-z0-9]+$/i, ''), srcs: [], source: { kind: 'local', fileName: f.name }, format: sn.format, uses: use ? [use] : [], monochrome: sn.monochrome, file: { bytes, name: f.name, mime: f.type } } satisfies NewDraft, onSaved: () => void L.reload(), onChanged: () => void L.reload() } })
      return
    }
    busy.value = true
    let saved = 0
    const skipped: string[] = []
    for (const f of files) {
      const bytes = new Uint8Array(await f.arrayBuffer())
      try { await svc.assetCenter.saveToMine({ name: f.name.replace(/\.[a-z0-9]+$/i, ''), source: { kind: 'local', fileName: f.name }, uses: use ? [{ use, category: null, settings: {} }] : [], file: { bytes, name: f.name, mime: f.type } }); saved++ } catch (err) { skipped.push(`${f.name}：${err instanceof Error ? err.message : String(err)}`) }
    }
    await L.reload()
    toast.success(`已收进 ${saved} 个${skipped.length ? `；${skipped.length} 个没收：${skipped[0]}` : ''}`)
  } catch (err) { toast.error(`没有添加成功：${err instanceof Error ? err.message : String(err)}`) } finally { busy.value = false }
}
function onUrlOk(): void {
  const ck = checkPublicUrl(urlText.value)
  if (!ck.ok) { toast.error(ck.why); return }
  const use = L.useOfTab.value?.id as UseId | undefined
  modal.open({ key: 'asset-save', title: '存到我的素材', component: markRaw(AssetEditPage), variant: 'sheet', props: { draft: { name: decodeURIComponent(new URL(ck.url).pathname.split('/').pop() ?? '').replace(/\.[a-z0-9]+$/i, '') || '在线素材', srcs: [ck.url], source: { kind: 'online', url: ck.url }, format: 'image', uses: use ? [use] : [] } satisfies NewDraft, onSaved: () => void L.reload(), onChanged: () => void L.reload() } })
  urlOpen.value = false; urlText.value = ''
}
const addItems = computed<MenuItem[]>(() => [{ key: 'file', label: '本机文件…' }, { key: 'url', label: '贴网址…' }].map((i) => ({ ...i, ...(ro.value ? { disabled: true, reason: RO } : {}) })))

// ── 导入导出 / 清理
function openExport(initial: 'all' | 'use' | 'category' | 'ids', ids?: string[]): void {
  const u = L.useOfTab.value
  const catLabel = u && L.category.value !== 'all' ? L.curNodes.value.find((n) => n.id === L.category.value)?.name ?? '未分类' : undefined
  modal.open({ key: 'asset-export', title: '导出素材', component: markRaw(AssetExportPage), variant: 'dialog', width: 520, props: { initial, ...(u ? { use: u.id, useLabel: u.label } : {}), ...(catLabel && L.category.value !== 'all' ? { categoryLabel: catLabel, category: L.category.value } : {}), ...(ids ? { ids } : {}) } })
}
async function importFile(f: File): Promise<void> {
  try {
    const parsed = readAssetBundle(new Uint8Array(await f.arrayBuffer()))
    const preview = await previewAssetImport(svc.db, parsed)
    modal.open({ key: 'asset-import', title: '导入素材 · 预览', component: markRaw(AssetImportPage), variant: 'dialog', width: 560, props: { fileName: f.name, parsed, preview, onDone: () => void L.reload() } })
  } catch (e) { toast.error(`这个文件没法导入：${e instanceof Error ? e.message : String(e)}`) }
}
async function onImportPick(e: Event): Promise<void> { const f = (e.target as HTMLInputElement).files?.[0]; (e.target as HTMLInputElement).value = ''; if (f) await importFile(f) }
function onDrop(ev: DragEvent): void { dropHint.value = false; const f = ev.dataTransfer?.files?.[0]; if (f && /\.trpgassets$/i.test(f.name)) { ev.preventDefault(); void importFile(f) } }
function openCleanup(): void { if (ro.value) return; modal.open({ key: 'asset-cleanup', title: '清理没用到的文件', component: markRaw(AssetCleanupPage), variant: 'dialog', width: 560, props: { onChanged: () => void L.reload() } }) }
const headMenu = computed<MenuItem[]>(() => [
  { key: 'import', label: '导入素材…', ...(ro.value ? { disabled: true, reason: RO } : {}) }, { key: 'export', label: '导出素材…' },
  { key: 'clean', label: '清理没用到的文件…', sep: true, ...(ro.value ? { disabled: true, reason: RO } : {}) },
])
function onHeadMenu(k: string): void { if (k === 'import') importInput.value?.click(); else if (k === 'export') openExport(L.useOfTab.value ? 'use' : 'all'); else if (k === 'clean') openCleanup() }

const SORTS: Array<{ value: SortKey; label: string }> = [{ value: 'used', label: '最近用过' }, { value: 'name', label: '名称' }, { value: 'added', label: '添加时间' }]
const sectionOptions = computed(() => [{ value: 'recent', label: '最近用过' }, ...(L.tab.value === 'icon' ? [{ value: 'campaign', label: '本战役在用' }] : []), { value: 'mine', label: '我的素材' }, ...(L.tab.value === 'all' ? [{ value: 'unset', label: '未定用途' }] : []), ...(L.unreachable.value.length ? [{ value: 'unreachable', label: `读不到的在线素材（${L.unreachable.value.length}）` }] : []), { value: 'library', label: '资料库' }, { value: 'builtin', label: '内置' }])
function go(s: LibSection): void { L.section.value = s; if (s === 'mine') L.category.value = 'all'; if (s === 'library') void p.value.loadLibraryTree(); if (s === 'builtin') void import('../../core/assets/builtin/phosphor').then((m) => m.loadPhosphor()).then((c) => { p.value.phosphor.value = c }) }
function goCat(c: string | null | 'all'): void { L.section.value = 'mine'; L.category.value = c }
const sourceOf = (c: AssetCard): string => L.sourceText(c)
const emptyText = computed(() => {
  if (L.query.value) return null
  if (L.section.value === 'unreachable') return '没有读不到的在线素材。'
  if (L.section.value === 'unset') return '每个素材都定了用途。'
  if (L.section.value === 'campaign') return '这个战役里还没有用过自定义图标。'
  if (L.section.value === 'recent') return '还没有用过的素材。可以从左边的我的素材、资料库、内置里挑。'
  if (!L.cards.value.length) return '这里放你自己的图、音乐和标记。点「＋ 添加」放进第一个，也可以从左边的资料库、内置里直接挑。'
  return '这个分类还没有素材'
})
const libEmptyText = computed(() => (L.section.value === 'library' && p.value.libEmpty.value ? '还没有装资料。去【库】→ 下载装一本，作者带的图就会出现在这里。' : L.section.value === 'library' && !p.value.sub.libBook ? '左边点开一个类别，再选一本书。' : null))
</script>

<template>
  <div class="as-lib" data-testid="asset-lib" @dragover="(e: DragEvent) => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); dropHint = true } }" @dragleave="dropHint = false" @drop="onDrop">
    <div class="as-lib__uses" role="tablist" aria-label="用途" data-testid="asset-lib-uses">
      <button class="as-lib__use" :class="{ 'as-lib__use--on': L.tab.value === 'all' }" role="tab" type="button" :aria-selected="L.tab.value === 'all'" data-testid="asset-use-all" @click="L.tab.value = 'all'; go('mine')">全部<small>{{ L.tabCounts.value.all }}</small></button>
      <button v-for="u in L.uses" :key="u.id" class="as-lib__use" :class="{ 'as-lib__use--on': L.tab.value === u.id }" role="tab" type="button" :aria-selected="L.tab.value === u.id" :data-testid="`asset-use-${u.id}`" @click="L.tab.value = u.id; go('mine')">{{ u.label }}<small>{{ L.tabCounts.value[u.id] }}</small></button>
    </div>
    <p v-if="dropHint" class="as-lib__drop" data-testid="asset-lib-drop">松手导入素材文件</p>
    <!-- 窄屏：左栏收成下拉 -->
    <div class="as-lib__narrow">
      <SelectField :model-value="L.section.value" label="素材分区" :options="sectionOptions" data-testid="asset-lib-section-select" @update:model-value="(v?: string) => v && go(v as LibSection)" />
      <SelectField v-if="L.section.value === 'mine' && L.useOfTab.value" :model-value="String(L.category.value ?? '__none')" label="分类" :options="[{ value: 'all', label: '全部' }, { value: '__none', label: '未分类' }, ...L.visibleNodes.value.map((c) => ({ value: c.id, label: c.parent ? `\u00a0\u00a0› ${c.name}` : c.name }))]" @update:model-value="(v?: string) => goCat(v === 'all' ? 'all' : v === '__none' ? null : (v ?? 'all'))" />
      <template v-if="L.section.value === 'library'">
        <SelectField :model-value="p.sub.libProp || '__'" label="条目类别" :options="[{ value: '__', label: '选类别…' }, ...p.libCats.value.map((c) => ({ value: c.prop, label: c.name }))]" @update:model-value="(v?: string) => v && v !== '__' && p.loadBooks(v)" />
        <SelectField v-if="p.libBooks.value.length" :model-value="p.sub.libBook || '__'" label="书" :options="[{ value: '__', label: '选书…' }, ...p.libBooks.value.map((b) => ({ value: b.source, label: `${b.name}（${b.count}）` }))]" @update:model-value="(v?: string) => v && v !== '__' && (p.sub.libBook = v)" />
      </template>
      <SelectField v-if="L.section.value === 'builtin' && p.phosphor.value" :model-value="p.sub.builtinCat || '__'" label="内置分类" :options="[{ value: '__', label: '全部' }, ...p.phosphor.value.categories.map((c) => ({ value: c.id, label: `${c.label}（${c.count}）` }))]" @update:model-value="(v?: string) => (p.sub.builtinCat = v === '__' ? '' : (v ?? ''))" />
    </div>
    <div class="as-lib__main">
      <nav class="as-lib__rail" aria-label="素材来源" data-testid="asset-lib-rail">
        <h4>快捷</h4>
        <button class="as-pick__sec" :class="{ 'as-pick__sec--on': L.section.value === 'recent' }" type="button" data-testid="asset-sec-recent" @click="go('recent')"><Icon name="hourglass" :size="14" />最近用过<small>{{ recentCount }}</small></button>
        <button v-if="L.tab.value === 'icon'" class="as-pick__sec" :class="{ 'as-pick__sec--on': L.section.value === 'campaign' }" type="button" data-testid="asset-sec-campaign" @click="go('campaign')"><Icon name="bookmark" :size="14" />本战役在用</button>
        <button v-if="L.unreachable.value.length" class="as-pick__sec" :class="{ 'as-pick__sec--on': L.section.value === 'unreachable' }" type="button" data-testid="asset-sec-unreachable" @click="go('unreachable')"><Icon name="warning" :size="14" />读不到的在线素材<small>{{ L.unreachable.value.length }}</small></button>
        <h4 class="as-lib__h">我的素材<button v-if="L.useOfTab.value" class="trpg-icon-btn as-lib__plus" type="button" :disabled="ro" :title="ro ? RO : '新建分类'" aria-label="新建分类" data-testid="asset-cat-new" @click="addCategory(null)"><Icon name="plus" :size="14" /></button></h4>
        <button class="as-pick__sec" :class="{ 'as-pick__sec--on': L.section.value === 'mine' && L.category.value === 'all' }" type="button" data-testid="asset-sec-mine" @click="goCat('all')">全部<small>{{ L.useOfTab.value ? L.tabCounts.value[L.useOfTab.value.id] : L.tabCounts.value.all }}</small></button>
        <button v-if="!L.useOfTab.value" class="as-pick__sec" :class="{ 'as-pick__sec--on': L.section.value === 'unset' }" type="button" data-testid="asset-sec-unset" @click="go('unset')">未定用途<small>{{ L.unsetCount.value }}</small></button>
        <template v-if="L.useOfTab.value">
          <button class="as-pick__sec" :class="{ 'as-pick__sec--on': L.section.value === 'mine' && L.category.value === null }" type="button" data-testid="asset-cat-none" @click="goCat(null)">未分类<small>{{ L.countIn(null) }}</small></button>
          <div v-for="c in (showHidden ? L.curNodes.value : L.visibleNodes.value)" :key="c.id" class="as-lib__catrow" @dragover.prevent @drop="onDropCat(c.id, $event)">
            <button class="as-pick__sec" :class="{ 'as-pick__sec--on': L.section.value === 'mine' && L.category.value === c.id, 'as-pick__sec--sub': !!c.parent, 'as-pick__sec--off': c.hidden }" type="button" :data-testid="`asset-cat-${c.id}`" @click="goCat(c.id)">{{ c.name }}<small>{{ L.countIn(c.id) }}</small></button>
            <MoreMenu :label="c.name" :items="catMenu(c)" :testid="`asset-cat-menu`" @select="(k: string) => onCatMenu(c, k)" />
          </div>
          <button v-if="L.hiddenNodes.value.length" class="mn-link as-lib__showhidden" type="button" data-testid="asset-cat-showhidden" @click="showHidden = !showHidden">{{ showHidden ? '不显示已隐藏的分类' : `显示已隐藏的分类（${L.hiddenNodes.value.length}）` }}</button>
        </template>
        <h4>资料库（只读）</h4>
        <button class="as-pick__sec" :class="{ 'as-pick__sec--on': L.section.value === 'library' }" type="button" data-testid="asset-sec-library" @click="go('library')"><Icon name="books" :size="14" />资料库图片</button>
        <template v-if="L.section.value === 'library'">
          <template v-for="c in p.libCats.value" :key="c.prop">
            <button class="as-pick__sec as-pick__sec--sub" :class="{ 'as-pick__sec--on': p.sub.libProp === c.prop }" type="button" :data-testid="`asset-lib-${c.prop}`" @click="p.loadBooks(c.prop)">{{ c.name }}</button>
            <button v-for="b in (p.sub.libProp === c.prop ? p.libBooks.value : [])" :key="b.source" class="as-pick__sec as-pick__sec--sub2" :class="{ 'as-pick__sec--on': p.sub.libBook === b.source, 'as-pick__sec--off': !b.open }" type="button" :data-testid="`asset-book-${b.source}`" @click="p.sub.libBook = b.source">{{ b.name }}<small>{{ b.count }}</small></button>
          </template>
        </template>
        <h4>内置（只读）</h4>
        <button class="as-pick__sec" :class="{ 'as-pick__sec--on': L.section.value === 'builtin' && !p.sub.builtinCat }" type="button" data-testid="asset-sec-builtin" @click="go('builtin'); p.sub.builtinCat = ''"><Icon name="squares-four" :size="14" />图标</button>
        <template v-if="L.section.value === 'builtin' && p.phosphor.value"><button v-for="c in p.phosphor.value.categories" :key="c.id" class="as-pick__sec as-pick__sec--sub" :class="{ 'as-pick__sec--on': p.sub.builtinCat === c.id }" type="button" @click="p.sub.builtinCat = c.id">{{ c.label }}<small>{{ c.count }}</small></button></template>
      </nav>
      <section class="as-lib__pane">
        <header class="as-lib__head"><strong data-testid="asset-lib-crumb">{{ L.crumb.value }}</strong><small>{{ total }} 个</small></header>
        <div class="as-pick__tools">
          <label class="as-pick__search"><Icon name="magnifying-glass" :size="14" /><input v-model="L.query.value" type="search" :placeholder="isMine ? '搜名字…' : '搜条目名或图片标题…'" aria-label="搜索素材" data-testid="asset-lib-search"></label>
          <template v-if="isMine"><SelectField v-if="!narrow" :model-value="L.format.value" label="格式" prefix="格式：" :options="[{ value: 'all', label: '全部' }, ...L.formats.value]" @update:model-value="(v?: string) => (L.format.value = v ?? 'all')" />
            <SelectField v-if="!narrow" :model-value="L.sort.value" label="排序" prefix="排序：" :options="SORTS" data-testid="asset-lib-sort" @update:model-value="(v?: string) => (L.sort.value = (v ?? 'used') as SortKey)" /></template>
          <span class="as-lib__view" role="group" aria-label="显示方式"><button class="trpg-icon-btn" :class="{ 'as-lib__view--on': L.view.value === 'grid' }" type="button" aria-label="大图标" :aria-pressed="L.view.value === 'grid'" data-testid="asset-view-grid" @click="L.view.value = 'grid'"><Icon name="squares-four" :size="16" /></button><button class="trpg-icon-btn" :class="{ 'as-lib__view--on': L.view.value === 'list' }" type="button" aria-label="列表" :aria-pressed="L.view.value === 'list'" data-testid="asset-view-list" @click="L.view.value = 'list'"><Icon name="list-magnifying-glass" :size="16" /></button></span>
          <MoreMenu label="添加" text="＋ 添加" :items="addItems" testid="asset-lib-add" primary @select="(k: string) => (k === 'file' ? chooseFiles() : (urlOpen = true))" />
          <MoreMenu label="素材库" :items="headMenu" testid="asset-lib-menu" @select="onHeadMenu" />
        </div>
        <div v-if="urlOpen" class="as-pick__url"><input v-model="urlText" type="url" placeholder="https://…" aria-label="图片网址" data-testid="asset-lib-url" @keydown.enter="onUrlOk"><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="asset-lib-url-ok" @click="onUrlOk">用这个网址</button><button class="trpg-btn trpg-btn--small" type="button" @click="urlOpen = false">不用了</button></div>
        <div v-if="L.section.value === 'unreachable' && L.unreachable.value.length" class="as-lib__batch" data-testid="asset-unreachable-bar">
          <span>这些在线素材现在读不到，离线副本（如果有）照常能用。</span>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy" data-testid="asset-refetch-all" @click="recoverMany('refetch')">{{ pickedIds.length ? '重新获取所选' : '全部重新获取' }}</button>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy || ro" :title="ro ? RO : ''" data-testid="asset-local-all" @click="recoverMany('local')">{{ pickedIds.length ? '所选保存为本地' : '全部保存为本地' }}</button>
        </div>
        <p v-if="L.error.value" class="as-pick__err" role="alert">{{ L.error.value }}<button class="trpg-btn trpg-btn--small" type="button" @click="L.reload()">重试</button></p>
        <p v-else-if="L.loading.value && isMine" class="as-pick__empty">读取中…</p>
        <div v-else-if="!tileShown.length" class="as-pick__empty" data-testid="asset-lib-empty">
          <p v-if="L.query.value">在「{{ L.crumb.value }}」里没有找到「{{ L.query.value }}」</p>
          <p v-else-if="libEmptyText">{{ libEmptyText }}</p>
          <p v-else>{{ emptyText }}</p>
          <button v-if="L.query.value" class="trpg-btn trpg-btn--small" type="button" @click="L.query.value = ''">清除筛选</button>
          <button v-else-if="isMine && !ro && L.section.value === 'mine'" class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" @click="chooseFiles">＋ 添加</button>
        </div>
        <template v-else>
          <div v-if="isMine && pickedIds.length" class="as-lib__pickrow"><span>已选 {{ pickedIds.length }} 个</span><button class="mn-link" type="button" @click="selectAllHere">全选这里</button></div>
          <div v-if="L.view.value === 'grid'" class="as-pick__grid" role="list" data-testid="asset-lib-grid">
            <template v-if="isMine">
              <AssetTile v-for="t in L.cardTiles.value" :key="t.key" :tile="t" :use="gridUse" :selected="false" :checked="pickedIds.includes(t.card!.id)" selectable :draggable="!ro && !!L.useOfTab.value" :tint="false" role="listitem" @select="(ev?: MouseEvent) => onMineClick(t, ev)" @toggle="() => toggle(t.card!.id, L.cardTiles.value.findIndex((x) => x.key === t.key))" @use="openCard(t.card!)" @dragstart="(ev: DragEvent) => onDragStart(t, ev)">
                <template #menu><MoreMenu :label="t.name" :items="menuFor()" testid="asset-tile-menu" @select="(k: string) => onTileMenu(t, k)" /></template>
              </AssetTile>
            </template>
            <template v-else>
              <AssetTile v-for="t in tileShown" :key="t.key" :tile="t" :use="gridUse" :selected="libSel.some((x) => x.key === t.key)" selectable :checked="libSel.some((x) => x.key === t.key)" :tint="L.section.value === 'builtin'" role="listitem" @select="(ev?: MouseEvent) => onLibClick(t, ev)" @toggle="onLibClick(t, { ctrlKey: true } as MouseEvent)" @use="viewCard(t)">
                <template #menu><MoreMenu :label="t.name" :items="[{ key: 'view', label: '看大图' }, { key: 'save', label: '存到我的素材…', disabled: ro, reason: ro ? RO : '' }]" testid="asset-tile-menu" @select="(k: string) => (k === 'view' ? viewCard(t) : onLibSave(t))" /></template>
              </AssetTile>
            </template>
            <p v-if="hasMore" class="as-pick__more" data-testid="asset-lib-more">已显示 {{ isMine ? L.cardTiles.value.length : tileShown.length }} 个，<button class="mn-link" type="button" @click="L.limit.value += PAGE">再显示 {{ PAGE }} 个</button></p>
          </div>
          <ul v-else class="as-lib__rows" data-testid="asset-lib-rows">
            <li class="as-row as-row--head" aria-hidden="true"><span /><span class="as-row__btn as-row__btn--head"><span /><span>名字</span><span>格式</span><span>大小</span><span>来源</span><span>用途</span></span><span /></li>
            <template v-if="isMine"><AssetRow v-for="t in L.cardTiles.value" :key="t.key" :card="t.card!" :source="sourceOf(t.card!)" :missing="L.missing.value.has(t.card!.id)" :checked="pickedIds.includes(t.card!.id)" selectable @open="(ev?: MouseEvent) => onMineClick(t, ev)" @toggle="() => toggle(t.card!.id)"><template #menu><MoreMenu :label="t.name" :items="menuFor()" testid="asset-tile-menu" @select="(k: string) => onTileMenu(t, k)" /></template></AssetRow></template>
            <li v-for="t in (isMine ? [] : tileShown)" :key="t.key" class="as-row"><button class="as-row__btn" type="button" @click="onLibClick(t)"><span class="as-row__name">{{ t.name }}</span><span class="as-row__cell">{{ t.sub }}</span></button></li>
            <li v-if="hasMore" class="as-pick__more"><button class="mn-link" type="button" @click="L.limit.value += PAGE">再显示 {{ PAGE }} 个</button></li>
          </ul>
        </template>
        <!-- 批量条（吸底） -->
        <div v-if="isMine && pickedIds.length" class="as-lib__bar" data-testid="asset-lib-bar">
          <strong>已选 {{ pickedIds.length }} 个</strong>
          <button v-if="L.useOfTab.value" class="trpg-btn trpg-btn--small" type="button" :disabled="ro" :title="ro ? RO : ''" data-testid="bar-move" @click="batchMove">移到分类…</button>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" :title="ro ? RO : ''" data-testid="bar-uses" @click="batchUses">改用途…</button>
          <button class="trpg-btn trpg-btn--small" type="button" data-testid="bar-export" @click="openExport('ids', pickedIds)">导出所选…</button>
          <button class="trpg-btn trpg-btn--small trpg-btn--danger" type="button" :disabled="ro" :title="ro ? RO : ''" data-testid="bar-delete" @click="delSelected">删除…</button>
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="bar-cancel" @click="clearPick">取消选择</button>
        </div>
        <div v-else-if="isPicker && libSel.length" class="as-lib__bar" data-testid="asset-lib-bar-lib">
          <strong>已选 {{ libSel.length }} 个</strong>
          <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="ro || busy" :title="ro ? RO : ''" data-testid="bar-save-lib" @click="saveFromLib">存到我的素材…</button>
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="libSel = []">取消选择</button>
        </div>
      </section>
    </div>
    <footer class="as-lib__foot" data-testid="asset-lib-foot">
      <span>我的素材占本机 {{ kb(L.storedBytes.value) }}（{{ L.cards.value.length }} 个素材）</span>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" :title="ro ? RO : ''" data-testid="asset-lib-clean" @click="openCleanup">清理没用到的文件…</button>
    </footer>
    <input ref="fileInput" type="file" multiple hidden accept="image/*,video/*,audio/*,.svg,.pdf,.glb" data-testid="asset-lib-file" @change="onFiles">
    <input ref="importInput" type="file" hidden accept=".trpgassets,.zip" data-testid="asset-lib-import-file" @change="onImportPick">
  </div>
</template>
