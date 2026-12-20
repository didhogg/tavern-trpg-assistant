<script setup lang="ts">
// 【库】→ 素材页 P1（设计 §R3）：我的素材（我加的 + 内置图标）。顶部用途页签（不带数字），下面是共用浏览外壳（左栏两段 + 右栏结果区，browse/）。
//   这里只管「管理动作」：添加、详情、改名、改用途、移到分类、删除 / 撤销、分类整理、导入导出、清理；浏览本身（树、搜索、分批、多选）全在 browse/ 里，和选择器共用。
//   写入全走后端：AssetTargets（添加 / 移动）、AssetOps（删除 / 改名 / 设置，内置图标记差别）、AssetManager（分类）。
import { computed, markRaw, onMounted, ref, watch } from 'vue'
import { previewAssetImport, readAssetBundle } from '../../core/assets/bundle'
import { parseNode, type CatalogItem, type CatalogNode } from '../../core/assets/catalog'
import type { CategoryNode } from '../../core/assets/registry/categories'
import { activeUses, useDef, type UseId } from '../../core/assets/registry/uses'
import type { AddContext } from '../../core/assets/target'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { askChoice } from '../kit/choice'
import { askConfirm } from '../kit/confirm'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import { useIconActions } from '../map-next/icon-actions'
import { useTileAssets } from '../map-next/tile-assets'
import AssetBatchPage from './AssetBatchPage.vue'
import AssetCleanupPage from './AssetCleanupPage.vue'
import AssetDetailPage from './AssetDetailPage.vue'
import AssetExportPage from './AssetExportPage.vue'
import AssetImportPage from './AssetImportPage.vue'
import AssetMovePage from './AssetMovePage.vue'
import AssetNamePage from './AssetNamePage.vue'
import AssetUsagePage from './AssetUsagePage.vue'
import AssetViewPage from './AssetViewPage.vue'
import CategoryFormPage from './CategoryFormPage.vue'
import CategoryPlacePage from './CategoryPlacePage.vue'
import RestorePage from './RestorePage.vue'
import AssetBrowser from './browse/AssetBrowser.vue'
import { useBrowse, type UseTab } from './browse/use-browse'
import { svgUrl } from './tiles'
import { useAdd } from './use-add'

const app = useAppStore()
const campaign = useCampaignStore()
const modal = useModalStore()
const toast = useToastStore()
const svc = app.svc()
const add = useAdd()
const icons = useIconActions()
const tileAssets = useTileAssets()
const TAB_KEY = 'trpg.assetlib.tab'
const readTab = (): UseTab => { try { const t = localStorage.getItem(TAB_KEY); return t && (t === 'all' || activeUses().some((u) => u.id === t)) ? (t as UseTab) : 'all' } catch { return 'all' } }
const tab = ref<UseTab>(readTab())
watch(tab, (t) => { try { localStorage.setItem(TAB_KEY, t) } catch { /* 存不了本机偏好就算了 */ } })
const b = useBrowse({ tab, scope: 'page', campaign: () => (campaign.hasCampaign ? (tab.value === 'sceneTile' ? tileAssets.campaignTiles() : icons.campaignIcons()) : []) })
const ro = computed(() => campaign.readOnly)
const RO = '只读窗口不能改'
const missing = ref<ReadonlySet<string>>(new Set())
onMounted(async () => { await b.start(); missing.value = await svc.assetRecovery.missingFiles(await svc.assetCenter.store.all()) })

// ───────── 当前入口（添加的默认落点）
const ctx = (): AddContext => ({ scope: 'mine', use: tab.value, nodeId: b.sel.value.kind === 'node' ? b.sel.value.id : null })
const afterSave = (): void => { void b.refresh() }
const addOpts = () => ({ readOnly: ro.value, onSaved: afterSave })
const addMenu = computed<MenuItem[]>(() => { const off = ro.value ? { disabled: true, reason: RO } : {}; return [{ key: 'file', label: '从电脑选文件…', ...off }, { key: 'url', label: '从网址…', ...off }, { key: 'lib', label: '从资料库导入…', ...off }] })
function runAdd(k: string, c: AddContext = ctx()): void {
  if (k === 'file') add.chooseFiles(c, addOpts())
  else if (k === 'url') void add.fromUrl(c, addOpts())
  else add.fromLibrary(c, { use: c.use ?? 'all', onSaved: afterSave })
}

// ───────── 素材操作
const idOf = (it: CatalogItem): string | null => it.card?.id ?? (it.input.kind === 'card' ? it.input.id : null)
const builtinOf = (it: CatalogItem): boolean => it.card?.source.kind === 'builtin'
function itemMenu(it: CatalogItem): MenuItem[] {
  const off = ro.value ? { disabled: true, reason: RO } : {}
  const id = idOf(it)
  if (!id) return [{ key: 'big', label: '看大图' }, ...(svc.assetTargets.draftFrom(it, ctx()) ? [{ key: 'save', label: '存到我的素材…', ...off }] : [])]
  return [
    { key: 'detail', label: '详情…' }, { key: 'big', label: '看大图' }, { key: 'rename', label: '改名…', ...off },
    ...(builtinOf(it) ? [] : [{ key: 'uses', label: '改用途…', ...off }]), { key: 'move', label: '移到分类…', ...off },
    ...(builtinOf(it) ? [] : [{ key: 'usage', label: '用在哪…' }]), { key: 'export', label: '导出…' }, { key: 'del', label: '删除…', danger: true, sep: true, ...off },
  ]
}
function openDetail(it: CatalogItem): void {
  const id = idOf(it)
  if (!id) { void viewBig(it); return }
  modal.push({ key: `asset-detail:${id}`, title: it.name, component: markRaw(AssetDetailPage), variant: 'dialog', width: 580, height: 640, props: { id, readOnly: ro.value, onChanged: () => void b.refresh() } })
}
function viewBig(it: CatalogItem): void {
  const source = it.svg ? { src: svgUrl(it.svg) } : { src: it.srcs[0] ?? '', ...(it.copy ? { copy: it.copy } : {}) }
  modal.push({ key: 'asset-view', title: it.name, component: markRaw(AssetViewPage), variant: 'dialog', width: 560, props: { source, name: it.name } })
}
async function renameItem(it: CatalogItem): Promise<void> {
  const id = idOf(it)
  if (!id) return
  const v = await askChoice<string | null>({ key: `asset-rename:${id}`, title: '改名', component: markRaw(AssetNamePage), props: (answer) => ({ label: '名字', initial: it.name, maxlength: 80, onAnswer: answer }) }, null)
  if (!v || v === it.name) return
  try { const u = await svc.assetOps.rename(id, v); void b.refresh(); toast.undoable(`已改名「${v}」`, async () => { await svc.assetOps.undo(u); void b.refresh() }) } catch (e) { toast.error(`没改成：${e instanceof Error ? e.message : String(e)}`) }
}
async function removeItems(ids: string[]): Promise<void> {
  if (ro.value || !ids.length) return
  try {
    const r = await svc.assetOps.remove(ids)
    b.checked.clear(); void b.refresh()
    const note = r.builtin ? `（其中 ${r.builtin} 个内置图标可在分类菜单里恢复）` : ''
    toast.undoable(ids.length === 1 && !r.builtin ? '已删除素材' : `已删除 ${r.removed} 个素材${note}`, async () => { await svc.assetOps.undo(r.undo); void b.refresh() })
  } catch (e) { toast.error(`没删成：${e instanceof Error ? e.message : String(e)}`) }
}
async function usesOf(ids: string[]): Promise<{ cards: CatalogItem[]; uses: UseId[] }> {
  const cards = b.items.value.filter((i) => { const id = idOf(i); return !!id && ids.includes(id) })
  const uses = [...new Set(cards.flatMap((c) => c.card?.uses.map((u) => u.use) ?? []))].filter((u): u is UseId => !!useDef(u)?.active)
  return { cards, uses }
}
async function moveItems(ids: string[]): Promise<void> {
  if (ro.value || !ids.length) return
  const { uses } = await usesOf(ids)
  const sel = b.selNode.value ? (parseNode(b.selNode.value.id).use as UseId | undefined) : undefined
  const list = uses.length ? uses : tab.value !== 'all' ? [tab.value] : []
  if (!list.length) { toast.error('这些素材还没有用途，先「改用途…」'); return }
  modal.push({ key: 'asset-move', title: '移到分类', component: markRaw(AssetMovePage), variant: 'dialog', width: 460, height: 380, props: { ids, uses: list, use: sel ?? (tab.value !== 'all' ? tab.value : list[0]), onDone: () => { b.checked.clear(); void b.refresh() } } })
}
async function changeUses(ids: string[]): Promise<void> {
  if (ro.value || !ids.length) return
  const { cards } = await usesOf(ids)
  const real = cards.filter((c) => c.card && c.card.source.kind !== 'builtin' && ids.includes(c.card.id))
  if (!real.length) { toast.error('内置图标只能用作地图图标，不能改用途'); return }
  const nodes: Record<string, CategoryNode[]> = {}
  for (const u of activeUses()) nodes[u.id] = await svc.assetCatalog.categoryNodes(u.id)
  const ans = await askChoice<Record<string, unknown> | null>({ key: 'asset-batch:uses', title: '改用途', component: markRaw(AssetBatchPage), props: (answer) => ({ mode: 'uses', cards: real.map((c) => c.card!), ...(tab.value !== 'all' ? { use: tab.value } : {}), uses: activeUses().map((u) => ({ id: u.id, label: u.label })), nodesOf: (u: string) => nodes[u] ?? [], onAnswer: answer }) }, null)
  if (!ans || ans.mode !== 'uses') return
  const r = await svc.assetManager.changeUses(real.map((c) => c.card!.id), { ...(ans.add ? { add: ans.add as { use: UseId; category: string | null } } : {}), ...(Array.isArray(ans.remove) && ans.remove.length ? { remove: ans.remove as string[] } : {}) })
  b.checked.clear(); void b.refresh()
  if (r.changed) toast.undoable(`已改 ${r.changed} 个素材`, async () => { await svc.assetManager.undo(r.undo); void b.refresh() })
  if (r.skipped.length) toast.error(`${r.skipped[0]!.name || '一个素材'}：${r.skipped[0]!.why}`)
}
function exportItems(ids: string[]): void { modal.push({ key: 'asset-export', title: '导出素材', component: markRaw(AssetExportPage), variant: 'dialog', width: 520, props: { initial: 'ids', ids } }) }
function onItemMenu(k: string, it: CatalogItem): void {
  const id = idOf(it)
  if (k === 'detail') openDetail(it)
  else if (k === 'big') viewBig(it)
  else if (k === 'rename') void renameItem(it)
  else if (k === 'uses' && id) void changeUses([id])
  else if (k === 'move' && id) void moveItems(b.checked.has(it.key) ? checkedIds() : [id])
  else if (k === 'usage' && id) modal.push({ key: `asset-usage:${id}`, title: `「${it.name}」用在哪`, component: markRaw(AssetUsagePage), variant: 'dialog', width: 560, props: { cardId: id, readOnly: ro.value } })
  else if (k === 'export' && id) exportItems([id])
  else if (k === 'del' && id) void removeItems(b.checked.has(it.key) ? checkedIds() : [id])
  else if (k === 'save') { const d = svc.assetTargets.draftFrom(it, ctx()); if (d) add.openSave([{ ...d, previewUrl: it.srcs[0] ?? '' }], ctx(), addOpts()) }
}
const checkedIds = (): string[] => b.items.value.filter((i) => b.checked.has(i.key)).map(idOf).filter((x): x is string => !!x)

// ───────── 分类操作
const useOfNode = (n: CatalogNode): UseId | null => (parseNode(n.id).use as UseId | undefined) ?? null
const catIdOf = (n: CatalogNode): string | null => parseNode(n.id).category ?? null
const sibs = (n: CatalogNode): CatalogNode[] => b.nodes.value.filter((x) => x.parent === n.parent && x.kind === 'category')
function nodeMenu(n: CatalogNode): MenuItem[] {
  const off = ro.value ? { disabled: true, reason: RO } : {}
  const addTo: MenuItem = { key: 'add', label: '添加到这里', children: [{ key: 'add-file', label: '从电脑选文件…', ...off }, { key: 'add-url', label: '从网址…', ...off }, { key: 'add-lib', label: '从资料库导入…', ...off }] }
  if (n.kind === 'use') return [{ key: 'newcat', label: '新建分类…', ...off }, addTo, { key: 'export-use', label: '导出这个用途…' }]
  if (n.kind !== 'category') return []
  const list = sibs(n); const i = list.findIndex((x) => x.id === n.id)
  const byName = b.treeSort.value === 'name'
  const why = (dis: boolean): Partial<MenuItem> => (byName ? { disabled: true, reason: '按名称排列中，先切到手动顺序' } : dis ? { disabled: true } : off)
  return [
    { key: 'rename', label: '改名…', ...off }, { key: 'newsub', label: '新建子分类…', ...off }, addTo,
    { key: 'order', label: '整理位置', ...off, children: [
      { key: 'up', label: '上移', ...why(i <= 0) }, { key: 'down', label: '下移', ...why(i >= list.length - 1) },
      { key: 'first', label: '移到最前', ...why(i <= 0) }, { key: 'last', label: '移到最后', ...why(i >= list.length - 1) },
      { key: 'pos', label: '移到指定位置…', ...(byName ? why(false) : off) }, { key: 'parent', label: '改上级…', ...off },
    ] },
    { key: 'export-cat', label: '导出这个分类…' }, { key: 'del', label: '删除分类…', danger: true, sep: true, ...off },
  ]
}
async function nodesFor(use: string): Promise<CategoryNode[]> { return svc.assetCatalog.categoryNodes(use) }
async function onNodeMenu(k: string, n: CatalogNode): Promise<void> {
  const use = useOfNode(n)
  if (!use) return
  const c: AddContext = { scope: 'mine', use, nodeId: n.id }
  if (k.startsWith('add-')) { runAdd(k.slice(4) === 'lib' ? 'lib' : k.slice(4), c); return }
  if (k === 'newcat' || k === 'newsub') { newCategory(use, k === 'newsub' ? catIdOf(n) : null); return }
  const all = await nodesFor(use)
  const node = all.find((x) => x.id === catIdOf(n))
  if (k === 'export-use') { modal.push({ key: 'asset-export', title: '导出素材', component: markRaw(AssetExportPage), variant: 'dialog', width: 520, props: { initial: 'use', use, useLabel: useDef(use)?.label ?? use } }); return }
  if (!node) return
  if (k === 'export-cat') { modal.push({ key: 'asset-export', title: '导出素材', component: markRaw(AssetExportPage), variant: 'dialog', width: 520, props: { initial: 'category', use, useLabel: useDef(use)?.label ?? use, category: node.id, categoryLabel: node.name } }); return }
  if (k === 'rename') { modal.push({ key: `asset-cat-rename:${node.id}`, title: '改名', component: markRaw(CategoryFormPage), variant: 'dialog', width: 460, height: 360, props: { mode: 'rename', uses: [use], use, node, onDone: () => void b.refresh() } }); return }
  if (k === 'pos' || k === 'parent') { modal.push({ key: `asset-cat-place:${node.id}`, title: k === 'pos' ? '移到指定位置' : '改上级', component: markRaw(CategoryPlacePage), variant: 'dialog', width: 460, height: 520, props: { mode: k === 'pos' ? 'position' : 'parent', use, node, nodes: all, onDone: () => void b.refresh() } }); return }
  if (k === 'del') { await deleteCategory(use, node, all, n); return }
  const list = all.filter((x) => x.parent === node.parent && !x.hidden).sort((x, y) => x.order - y.order)
  const i = list.findIndex((x) => x.id === node.id)
  try {
    let undo = null
    if (k === 'up' || k === 'down') undo = await svc.assetManager.moveCategory(use, node, k === 'up' ? -1 : 1, all)
    else if (k === 'first') undo = await svc.assetManager.placeCategory(use, node, { parent: node.parent, before: list[0]?.id ?? null }, all)
    else if (k === 'last') undo = await svc.assetManager.placeCategory(use, node, { parent: node.parent, before: null }, all)
    if (undo) toast.undoable(`已移动「${node.name}」`, async () => { await svc.assetManager.undo(undo!); void b.refresh() })
    void i
    void b.refresh()
  } catch (e) { toast.error(`没移动成功：${e instanceof Error ? e.message : String(e)}`) }
}
function newCategory(use?: UseId, parent?: string | null): void {
  const sel = b.selNode.value
  const selUse = sel ? useOfNode(sel) : null
  const u = use ?? selUse ?? (tab.value !== 'all' ? tab.value : activeUses()[0]!.id)
  const par = parent !== undefined ? parent : sel && sel.kind === 'category' && selUse === u ? parseNode(sel.id).category ?? null : null
  const choices = tab.value === 'all' && !use && !selUse ? activeUses().map((x) => x.id) : [u]
  modal.push({ key: 'asset-cat-new', title: '新建分类', component: markRaw(CategoryFormPage), variant: 'dialog', width: 460, height: 440, props: { mode: 'new', uses: choices, use: u, parent: par, onDone: async (r: { id: string }) => { await b.refresh(); const id = `u:${u}/c:${r.id}`; b.reveal(id); b.selectNode(id) } } })
}
async function deleteCategory(use: UseId, node: CategoryNode, all: CategoryNode[], n: CatalogNode): Promise<void> {
  const up = node.parent ? all.find((x) => x.id === node.parent)?.name : null
  const kids = all.filter((x) => x.parent === node.id && !x.hidden).length
  const ok = await askConfirm({
    title: `删除分类「${node.name}」`, message: '会发生什么', confirmLabel: '删除分类', danger: true,
    details: [`直接放在里面的素材移到「${up ?? '未分类'}」`, ...(kids ? [`${kids} 个子分类上移一级${up ? `，挂到「${up}」下面` : '，变成顶层'}`] : []), '素材本身不会被删除', ...(node.fromDefault ? ['这是默认分类：可以用左栏 [⋯] 里的「恢复默认分类」找回'] : [])],
  })
  if (!ok) return
  try {
    const r = await svc.assetManager.deleteCategory(use, node, all)
    const sel = b.sel.value
    b.selectView('all'); if (sel.kind === 'node' && sel.id !== n.id) b.selectNode(sel.id)
    await b.refresh()
    toast.undoable(`已删除分类「${node.name}」`, async () => { await svc.assetManager.undo(r.undo); void b.refresh() })
  } catch (e) { toast.error(`没有删除成功：${e instanceof Error ? e.message : String(e)}`) }
}
async function onDropCategory(src: string, target: string, zone: 'before' | 'into' | 'after'): Promise<void> {
  const use = parseNode(src).use
  const sId = parseNode(src).category; const tId = parseNode(target).category
  if (!use || !sId || !tId) return
  const all = await nodesFor(use)
  const s = all.find((x) => x.id === sId); const t = all.find((x) => x.id === tId)
  if (!s || !t) return
  try {
    const sibsOf = all.filter((x) => x.parent === t.parent && !x.hidden && x.id !== s.id).sort((x, y) => x.order - y.order)
    const place = zone === 'into' ? { parent: t.id } : zone === 'before' ? { parent: t.parent, before: t.id } : { parent: t.parent, before: sibsOf[sibsOf.findIndex((x) => x.id === t.id) + 1]?.id ?? null }
    const undo = await svc.assetManager.placeCategory(use, s, place, all)
    if (zone === 'into') b.open.add(`u:${use}/c:${t.id}`)
    await b.refresh()
    if (undo) toast.undoable(`已移动「${s.name}」`, async () => { await svc.assetManager.undo(undo); void b.refresh() })
  } catch (e) { toast.error(`没移动成功：${e instanceof Error ? e.message : String(e)}`) }
}
async function onDropCards(keys: string[], target: string): Promise<void> {
  const p = parseNode(target)
  if (!p.use) return
  const ids = b.items.value.filter((i) => keys.includes(i.key)).map(idOf).filter((x): x is string => !!x)
  try {
    const r = await svc.assetTargets.move(ids, p.use as UseId, p.category ?? null)
    if ('error' in r) { toast.error(r.error); return }
    b.checked.clear(); void b.refresh()
    if (r.changed) toast.undoable(`已移动 ${r.changed} 个素材`, async () => { await svc.assetManager.undo(r.undo); void b.refresh() })
    else if (r.skipped.length) toast.error('要改用途请用「改用途…」')
  } catch (e) { toast.error(`没移动成功：${e instanceof Error ? e.message : String(e)}`) }
}

// ───────── 素材库管理（左栏「分类」头 [⋯]）
const headMenu = computed<MenuItem[]>(() => [
  { key: 'import', label: '导入素材包…', ...(ro.value ? { disabled: true, reason: RO } : {}) }, { key: 'export', label: '导出素材…' }, { key: 'clean', label: '本机占用与清理…', ...(ro.value ? { disabled: true, reason: RO } : {}) },
  { key: 'rcat', label: '恢复默认分类…', sep: true, ...(ro.value ? { disabled: true, reason: RO } : {}) }, ...(tab.value === 'all' || tab.value === 'icon' ? [{ key: 'rbuiltin', label: '恢复内置图标…', ...(ro.value ? { disabled: true, reason: RO } : {}) }] : []),
])
function onHeadMenu(k: string): void {
  if (k === 'import') { const i = document.createElement('input'); i.type = 'file'; i.accept = '.trpgassets,.zip'; i.onchange = () => { if (i.files?.[0]) void importFile(i.files[0]) }; i.click() }
  else if (k === 'export') modal.push({ key: 'asset-export', title: '导出素材', component: markRaw(AssetExportPage), variant: 'dialog', width: 520, props: { initial: tab.value === 'all' ? 'all' : 'use', ...(tab.value !== 'all' ? { use: tab.value, useLabel: useDef(tab.value)?.label } : {}) } })
  else if (k === 'clean') modal.push({ key: 'asset-cleanup', title: '本机占用与清理', component: markRaw(AssetCleanupPage), variant: 'dialog', width: 560, props: { onChanged: () => void b.refresh() } })
  else if (k === 'rcat') { const u = tab.value === 'all' ? (b.selNode.value ? useOfNode(b.selNode.value) : null) ?? activeUses()[0]!.id : tab.value; modal.push({ key: 'asset-restore-cat', title: `恢复默认分类 · ${useDef(u)?.label ?? ''}`, component: markRaw(RestorePage), variant: 'dialog', width: 480, height: 460, props: { kind: 'categories', use: u, onDone: () => void b.refresh() } }) }
  else if (k === 'rbuiltin') modal.push({ key: 'asset-restore-builtin', title: '恢复内置图标', component: markRaw(RestorePage), variant: 'dialog', width: 480, height: 360, props: { kind: 'builtin', use: 'icon', onDone: () => void b.refresh() } })
}
async function importFile(f: File): Promise<void> {
  try {
    const parsed = readAssetBundle(new Uint8Array(await f.arrayBuffer()))
    const preview = await previewAssetImport(svc.db, parsed)
    modal.open({ key: 'asset-import', title: '导入素材 · 预览', component: markRaw(AssetImportPage), variant: 'dialog', width: 560, props: { fileName: f.name, parsed, preview, onDone: () => void b.refresh() } })
  } catch (e) { toast.error(`这个文件没法导入：${e instanceof Error ? e.message : String(e)}`) }
}

// ───────── 拖文件进来、键盘
const dropOn = ref(false)
function onFileDrop(ev: DragEvent): void {
  dropOn.value = false
  const files = [...(ev.dataTransfer?.files ?? [])]
  if (!files.length) return
  ev.preventDefault()
  const bundle = files.find((f) => /\.trpgassets$/i.test(f.name))
  if (bundle) { void importFile(bundle); return }
  if (!ro.value) void add.fromFiles(files, ctx(), addOpts())
}
function onKey(e: KeyboardEvent): void {
  const t = e.target as HTMLElement | null
  if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
  if (e.key === 'Escape' && b.checked.size) { b.checked.clear(); e.stopPropagation() }
  else if (e.key === 'Delete' && b.checked.size) void removeItems(checkedIds())
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') { e.preventDefault(); for (const i of b.items.value) b.checked.add(i.key) }
}
const sourceOf = (it: CatalogItem): string => {
  const s = it.card?.source
  if (!s) return it.badge === 'library' ? '资料库' : it.badge === 'builtin' ? '内置' : '网址'
  return s.kind === 'local' ? '我加的' : s.kind === 'online' ? '网址' : s.kind === 'library' ? `资料库 · ${s.title ?? it.name}` : `内置 · ${s.pack === 'phosphor' ? 'Phosphor' : s.pack === 'game-icons' ? 'Game-icons' : s.pack}`
}
const selCount = computed(() => b.checked.size)
const tabs = computed(() => [{ id: 'all' as UseTab, label: '全部' }, ...activeUses().map((u) => ({ id: u.id as UseTab, label: u.label }))])
</script>

<template>
  <div class="as-lib2" data-testid="asset-lib" @keydown="onKey" @dragover="(e) => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); dropOn = true } }" @dragleave="dropOn = false" @drop="onFileDrop">
    <div class="as-lib2__tabs" role="tablist" aria-label="用途" data-testid="asset-lib-uses">
      <button v-for="t in tabs" :key="t.id" class="as-lib2__tab" :class="{ 'is-on': tab === t.id }" role="tab" type="button" :aria-selected="tab === t.id" :data-testid="`asset-use-${t.id}`" @click="tab = t.id">{{ t.label }}</button>
    </div>
    <AssetBrowser
:b="b" manage :read-only="ro" :campaign="campaign.hasCampaign" :missing="missing" :source-of="sourceOf" :menu-of="itemMenu" :node-menu-of="nodeMenu" :head-menu="headMenu"
      @open="openDetail" @use="openDetail" @menu="onItemMenu" @node-menu="onNodeMenu" @head-menu="onHeadMenu" @new-category="newCategory()" @add="runAdd('file')" @drop-category="onDropCategory" @drop-cards="onDropCards">
      <template #tools><MoreMenu label="添加" text="＋ 添加" primary :items="addMenu" testid="asset-add" @select="(k: string) => runAdd(k)" /></template>
      <template #multibar>
        <div v-if="selCount" class="as-multibar" role="toolbar" aria-label="已选素材的操作" data-testid="asset-multibar">
          <span>已选 {{ selCount }} 张</span>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" @click="changeUses(checkedIds())">改用途…</button>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="asset-multi-move" @click="moveItems(checkedIds())">移到分类…</button>
          <button class="trpg-btn trpg-btn--small" type="button" @click="exportItems(checkedIds())">导出…</button>
          <button class="trpg-btn trpg-btn--small trpg-btn--danger" type="button" :disabled="ro" data-testid="asset-multi-del" @click="removeItems(checkedIds())">删除…</button>
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="b.checked.clear()">取消选择</button>
        </div>
      </template>
    </AssetBrowser>
    <p v-if="dropOn" class="as-lib2__drop" role="status">松手添加到「{{ b.crumbs.value.map((c) => c.label).join(' › ') }}」</p>
  </div>
</template>
