// 【库】→ 素材页 A06 的数据与整理动作（设计 §9.5.1 / §11.1）。界面（AssetLibTab.vue）只管摆。
//   「我的素材」读本机全部卡片（一次读出、浏览时不扫存档 / 地图）；用途页签读用途登记；分类树 = 默认分类 + 用户自建（mergeCategories）。
//   快捷 / 资料库 / 内置三个只读分区直接复用选择器的数据（use-picker.ts，同一套目录与「已存」判断），不另写第二份。
//   整理动作（批量改用途 / 移分类 / 删除 / 分类管理）都走 AssetManager / AssetStore，成功后提示条 6 秒内可撤销。
import { computed, reactive, ref, shallowRef, watch } from 'vue'
import { categoryPath, mergeCategories, type CategoryNode } from '../../core/assets/registry/categories'
import { formatOf } from '../../core/assets/registry/formats'
import { activeUses, defaultSettings, useDef, type UseId } from '../../core/assets/registry/uses'
import type { Undo } from '../../core/assets/manage'
import type { AssetCard } from '../../core/assets/records'
import { assetHashOf } from '../../core/files/asset-ref'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useToastStore } from '../../stores/toast'
import { loadCreatureTypes } from '../person/trait-options'
import type { Tile } from './tiles'
import { usePicker, type CampaignUse } from './use-picker'

export type LibSection = 'mine' | 'recent' | 'campaign' | 'library' | 'builtin' | 'unreachable' | 'unset'
export type SortKey = 'name' | 'added' | 'used'
export const PAGE = 60
const PREFS_KEY = 'trpg.assetlib.prefs'
interface Prefs { tab: string; section: LibSection; category: string | null | 'all'; view: 'grid' | 'list'; sort: SortKey; collapsed: string[] }
const readPrefs = (): Partial<Prefs> => { try { return JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') as Partial<Prefs> } catch { return {} } }
const writePrefs = (p: Prefs): void => { try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)) } catch { /* 浏览器不让存本机偏好就算了，不影响使用 */ } }

const sourceText = (c: AssetCard): string => (c.source.kind === 'local' ? '本机文件' : c.source.kind === 'online' ? '在线网址' : c.source.kind === 'library' ? `资料库 · ${c.source.title ?? c.name}` : '内置')
export const kb = (n: number): string => (n < 1024 ? '不到 1 KB' : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`)

export function useAssetLib(inCampaign: () => CampaignUse[]) {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const toast = useToastStore()
  const svc = app.svc()
  const center = svc.assetCenter
  const manager = svc.assetManager
  const prefs = readPrefs()
  const tab = ref<string>(prefs.tab ?? 'all')
  const section = ref<LibSection>(prefs.section ?? 'mine')
  const category = ref<string | null | 'all'>(prefs.category === undefined ? 'all' : prefs.category)
  const view = ref<'grid' | 'list'>(prefs.view ?? 'grid')
  const sort = ref<SortKey>(prefs.sort ?? 'used')
  const query = ref('')
  const format = ref('all')
  const limit = ref(PAGE)
  const collapsed = reactive(new Set<string>(prefs.collapsed ?? []))
  const cards = shallowRef<AssetCard[]>([])
  const missing = shallowRef<Set<string>>(new Set())
  const nodes = shallowRef<Record<string, CategoryNode[]>>({})
  const loading = ref(true)
  const error = ref('')
  const readOnly = computed(() => campaign.readOnly)
  const uses = activeUses()

  // 只读分区：每个有真实接入的用途各一个选择器数据（「全部」页签借「插图」那份，接受面最宽）
  const pickers = Object.fromEntries(uses.map((u) => [u.id, usePicker(u.id, { ...(u.id === 'icon' ? { inCampaign } : {}), subCategories: loadCreatureTypes })])) as Record<string, ReturnType<typeof usePicker>>
  const pickerUse = computed<UseId>(() => (tab.value === 'all' ? 'illustration' : (tab.value as UseId)))
  const picker = computed(() => pickers[pickerUse.value]!)
  const useOfTab = computed(() => (tab.value === 'all' ? null : useDef(tab.value) ?? null))

  async function reload(): Promise<void> {
    try {
      const all = await center.store.all()
      cards.value = all
      missing.value = await svc.assetRecovery.missingFiles(all)
      const subs = await loadCreatureTypes().catch(() => [])
      const out: Record<string, CategoryNode[]> = {}
      for (const u of uses) out[u.id] = mergeCategories(u.id, u.categories, subs, await center.store.categoriesOf(u.id))
      nodes.value = out
      error.value = ''
    } catch (e) { error.value = e instanceof Error ? e.message : String(e) } finally { loading.value = false }
  }

  // ── 派生
  const tabCounts = computed(() => Object.fromEntries([['all', cards.value.length], ...uses.map((u) => [u.id, cards.value.filter((c) => c.uses.some((x) => x.use === u.id)).length])]))
  const curNodes = computed<CategoryNode[]>(() => (useOfTab.value ? nodes.value[useOfTab.value.id] ?? [] : []))
  const visibleNodes = computed(() => curNodes.value.filter((n) => !n.hidden))
  const hiddenNodes = computed(() => curNodes.value.filter((n) => n.hidden))
  const catOf = (c: AssetCard, use: string): string | null => c.uses.find((x) => x.use === use)?.category ?? null
  const inCategory = (c: AssetCard): boolean => {
    const u = useOfTab.value
    if (!u || category.value === 'all') return true
    const cid = catOf(c, u.id)
    if (category.value === null) return cid === null
    const node = curNodes.value.find((n) => n.id === category.value)
    return cid === category.value || (!!node && !node.parent && curNodes.value.some((n) => n.id === cid && n.parent === category.value))
  }
  /** 分类旁的数量（主分类含子分类）。 */
  const countIn = (id: string | null): number => {
    const u = useOfTab.value
    if (!u) return 0
    const kids = curNodes.value.filter((n) => n.parent === id).map((n) => n.id)
    return cards.value.filter((c) => { if (!c.uses.some((x) => x.use === u.id)) return false; const cid = catOf(c, u.id); return id === null ? cid === null : cid === id || kids.includes(cid ?? '') }).length
  }
  const unreachable = computed(() => cards.value.filter((c) => c.health?.ok === false && (c.source.kind === 'online' || c.source.kind === 'library')))
  const unsetCount = computed(() => cards.value.filter((c) => !c.uses.length).length)
  const formats = computed(() => [...new Set(cards.value.map((c) => c.format))].map((f) => ({ value: f, label: formatOf(f as never).label })))

  const minePool = computed<AssetCard[]>(() => {
    let list = cards.value
    if (section.value === 'unreachable') return unreachable.value
    if (section.value === 'unset') list = list.filter((c) => !c.uses.length)
    else {
      if (useOfTab.value) list = list.filter((c) => c.uses.some((x) => x.use === useOfTab.value!.id)).filter(inCategory)
    }
    const q = query.value.normalize('NFKC').trim().toLowerCase()
    if (q) list = list.filter((c) => `${c.name} ${sourceText(c)}`.toLowerCase().includes(q))
    if (format.value !== 'all') list = list.filter((c) => c.format === format.value)
    const key = (c: AssetCard): number => (sort.value === 'added' ? c.createdAt : (c.usedAt ?? c.updatedAt))
    return [...list].sort((a, b) => (sort.value === 'name' ? a.name.localeCompare(b.name, 'zh') : key(b) - key(a)))
  })
  const cardTiles = computed<Tile[]>(() => minePool.value.slice(0, limit.value).map((c): Tile => {
    const u = useOfTab.value
    const src = c.file?.src ?? (c.source.kind === 'online' ? c.source.url : c.source.kind === 'library' ? c.source.candidates[0] ?? '' : '')
    const use = u ? c.uses.find((x) => x.use === u.id) : undefined
    return {
      key: `card:${c.id}`, name: c.name, sub: u ? categoryPath(curNodes.value, use?.category ?? null) : c.uses.map((x) => useDef(x.use)?.label ?? x.use).join(' · ') || '未定用途', srcs: [src].filter(Boolean), ...(c.copy ? { copy: c.copy.src } : {}),
      input: { kind: 'card', id: c.id }, card: c, ...(missing.value.has(c.id) ? { disabled: '本机找不到这个文件' } : {}),
      ...(c.source.kind === 'online' ? { badge: 'link' as const } : c.source.kind === 'library' ? { badge: 'library' as const } : {}),
      ...(u?.id === 'token' && use ? { corner: `${use.settings.width ?? 1}×${use.settings.height ?? 1}` } : {}),
    }
  }))
  const more = computed(() => minePool.value.length > limit.value)
  const crumb = computed(() => {
    const u = useOfTab.value
    const head = u?.label ?? '全部'
    if (section.value === 'unreachable') return '读不到的在线素材'
    if (section.value === 'unset') return `${head} › 未定用途`
    if (section.value === 'recent') return `${head} › 最近用过`
    if (section.value === 'campaign') return `${head} › 本战役在用`
    if (section.value === 'library') return `${head} › 资料库`
    if (section.value === 'builtin') return `${head} › 内置`
    return u && category.value !== 'all' ? `${head} › ${categoryPath(curNodes.value, category.value)}` : `${head} › 我的素材`
  })

  // ── 本机偏好
  watch([tab, section, category, view, sort, () => collapsed.size], () => writePrefs({ tab: tab.value, section: section.value, category: category.value, view: view.value, sort: sort.value, collapsed: [...collapsed] }))
  watch([tab, section, category, query, format], () => { limit.value = PAGE })

  // ── 整理动作（都可撤销）
  const undoToast = (say: string, undo: Undo): void => { toast.undoable(say, async () => { await manager.undo(undo); await reload() }) }
  async function removeCards(ids: readonly string[]): Promise<void> {
    if (readOnly.value || !ids.length) return
    const gone: AssetCard[] = []
    for (const id of ids) { const c = await center.store.remove(id); if (c) { gone.push(c); await center.recent.forgetCard(id) } }
    await reload()
    if (gone.length) toast.undoable(gone.length === 1 ? `已删除「${gone[0]!.name}」` : `已删除 ${gone.length} 个素材`, async () => { for (const c of gone) await center.store.restore(c); await reload() })
  }
  async function changeUses(ids: readonly string[], change: Parameters<typeof manager.changeUses>[1]): Promise<{ skipped: string[] }> {
    const r = await manager.changeUses(ids, change)
    await reload()
    if (r.changed) undoToast(`已改 ${r.changed} 个素材`, r.undo)
    return { skipped: r.skipped.map((s) => `${s.name || '一个素材'}：${s.why}`) }
  }
  async function moveTo(ids: readonly string[], use: string, cat: string | null): Promise<void> {
    const r = await manager.moveToCategory(ids, use, cat)
    await reload()
    if (r.changed) undoToast(`已移动 ${r.changed} 个素材`, r.undo)
    else if (r.skipped.length) toast.error(r.skipped[0]!.why)
  }
  async function newCategory(parent: string | null, name: string): Promise<void> {
    const u = useOfTab.value
    if (!u || readOnly.value) return
    try { const r = await manager.createCategory(u.id, parent, name, curNodes.value); await reload(); undoToast(`已新建分类「${name.trim()}」`, r.undo) } catch (e) { toast.error(e instanceof Error ? e.message : String(e)) }
  }
  async function renameCategory(node: CategoryNode, name: string): Promise<void> {
    const u = useOfTab.value
    if (!u) return
    try { undoToast('已改名', await manager.renameCategory(u.id, node, name, curNodes.value)); await reload() } catch (e) { toast.error(e instanceof Error ? e.message : String(e)) }
  }
  async function moveCategory(node: CategoryNode, dir: -1 | 1): Promise<void> {
    const u = useOfTab.value
    if (!u) return
    const undo = await manager.moveCategory(u.id, node, dir, curNodes.value)
    await reload()
    if (undo) undoToast('已调整顺序', undo)
  }
  async function hideCategory(node: CategoryNode, hidden: boolean): Promise<void> {
    const u = useOfTab.value
    if (!u) return
    undoToast(hidden ? `已隐藏分类「${node.name}」` : `已显示分类「${node.name}」`, await manager.setHidden(u.id, node, hidden))
    if (hidden && category.value === node.id) category.value = 'all'
    await reload()
  }
  async function deleteCategory(node: CategoryNode): Promise<void> {
    const u = useOfTab.value
    if (!u) return
    try {
      const r = await manager.deleteCategory(u.id, node, curNodes.value)
      if (category.value === node.id) category.value = 'all'
      await reload()
      undoToast(`已删除分类「${node.name}」${r.moved ? `，${r.moved} 个素材已移到${node.parent ? '上一级' : '未分类'}` : ''}`, r.undo)
    } catch (e) { toast.error(e instanceof Error ? e.message : String(e)) }
  }

  const hashOf = (c: AssetCard): string | null => assetHashOf(c.file?.src) ?? assetHashOf(c.copy?.src)
  const storedBytes = computed(() => { const seen = new Map<string, number>(); for (const c of cards.value) for (const f of [c.file, c.copy]) { const h = f && assetHashOf(f.src); if (h) seen.set(h, f!.size) } return [...seen.values()].reduce((n, s) => n + s, 0) })

  return { tab, section, category, view, sort, query, format, limit, collapsed, cards, missing, nodes, loading, error, readOnly, uses, pickers, pickerUse, picker, useOfTab, reload, tabCounts, curNodes, visibleNodes, hiddenNodes, countIn, unreachable, unsetCount, formats, minePool, cardTiles, more, crumb, removeCards, changeUses, moveTo, newCategory, renameCategory, moveCategory, hideCategory, deleteCategory, hashOf, storedBytes, sourceText, defaultSettings }
}
