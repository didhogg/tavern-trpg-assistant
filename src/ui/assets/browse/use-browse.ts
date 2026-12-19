// 素材浏览的唯一状态（管理页和选择器共用，设计 §R2 / §R3 / §R4 / §R7）：分类树、当前选中、展开、搜索 / 来源 / 格式 / 排序 / 视图、结果分批、多选。
//   全部数据都来自 AssetCatalog 一套接口（tree / query），这里不拼装后端能给的东西；晚到的旧请求一律作废（序号 + AbortController）。
//   每个页签各记自己的「选中 + 展开」（只在内存里，切页签、开关窗口保留；重启插件回默认，设计 §R4.4）。
import { computed, reactive, ref, shallowRef, watch, type Ref } from 'vue'
import type { CampaignUse, OwnUse, CatalogItem, CatalogNode, QuickCounts, SortKey, ViewId } from '../../../core/assets/catalog'
import { activeUses, useDef, type UseId } from '../../../core/assets/registry/uses'
import { useAppStore } from '../../../stores/app'

export type UseTab = 'all' | UseId
/** 当前选中：左栏上段的固定视图，或下段树里的一个节点（唯一）。 */
export type Sel = { kind: 'view'; view: ViewId } | { kind: 'node'; id: string }
export interface TreeRowModel { node: CatalogNode; depth: number; open: boolean; kids: boolean; hit: boolean; deep: boolean }
export type TreeSort = 'manual' | 'name'
export type ViewMode = 'grid' | 'list'

interface Memory { sel: Sel; open: Set<string>; opened: boolean }
const memory = new Map<string, Memory>()
const PREFS = 'trpg.assetbrowse.prefs'
interface Prefs { treeSort: TreeSort; view: ViewMode; sort: SortKey; railW: number }
const readPrefs = (): Partial<Prefs> => { try { return JSON.parse(localStorage.getItem(PREFS) ?? '{}') as Partial<Prefs> } catch { return {} } }
const writePrefs = (p: Prefs): void => { try { localStorage.setItem(PREFS, JSON.stringify(p)) } catch { /* 浏览器不让存本机偏好就算了，不影响使用 */ } }

export interface BrowseOptions {
  /** 用哪个页签（管理页由顶部页签控制；选择器 = 锁定的用途）。 */
  tab: Ref<UseTab>
  /** 记忆分区：管理页和选择器各记各的。 */
  scope: string
  /** 本战役在用（调用方知道战役里放了什么）。 */
  campaign?: () => CampaignUse[]
  /** 本图自带（当前地图原件带的图标；没有 = 这一项不出现）。 */
  own?: () => OwnUse[]
  /** 选择器里格式不合的灰禁由后端按 use 给出；这里只需要知道是不是选择器。 */
  picker?: boolean
}

const INDENT_CAP = 4
export function useBrowse(o: BrowseOptions) {
  const svc = useAppStore().svc()
  const catalog = svc.assetCatalog
  const prefs = readPrefs()
  const treeSort = ref<TreeSort>(prefs.treeSort ?? 'manual')
  const viewMode = ref<ViewMode>(prefs.view ?? 'grid')
  const sort = ref<SortKey>(prefs.sort ?? 'added')
  const q = ref('')
  const source = ref<'all' | 'mine' | 'builtin'>('all')
  const format = ref('all')
  const treeFilter = ref('')

  const nodes = shallowRef<CatalogNode[]>([])
  const quick = ref<QuickCounts>({ all: 0, recent: 0, campaign: 0, unreachable: 0, own: 0 })
  const treeLoading = ref(true)
  const treeError = ref('')
  const sel = ref<Sel>({ kind: 'view', view: 'all' })
  const open = reactive(new Set<string>())

  const items = shallowRef<CatalogItem[]>([])
  const total = ref<number | null>(null)
  const cursor = ref<string | null>(null)
  const done = ref(false)
  const loading = ref(false)
  const loadingMore = ref(false)
  const error = ref('')
  const note = ref('')
  let seq = 0
  let abort: AbortController | null = null
  const checked = reactive(new Set<string>())
  const picked = ref<string | null>(null)

  const useLabel = computed(() => (o.tab.value === 'all' ? '全部' : useDef(o.tab.value)?.label ?? ''))
  const memKey = (): string => `${o.scope}:${o.tab.value}`
  function remember(): void { memory.set(memKey(), { sel: sel.value, open: new Set(open), opened: true }) }
  function restore(): void {
    const m = memory.get(memKey())
    open.clear()
    if (m) { sel.value = m.sel; for (const id of m.open) open.add(id) } else { sel.value = { kind: 'view', view: 'all' } }
  }

  // ───────── 树 ─────────
  const byId = computed(() => new Map(nodes.value.map((n) => [n.id, n])))
  const kidsOf = computed(() => { const m = new Map<string | null, CatalogNode[]>(); for (const n of nodes.value) { const k = n.parent && byId.value.has(n.parent) ? n.parent : null; m.set(k, [...(m.get(k) ?? []), n]) } return m })
  const filterText = computed(() => treeFilter.value.normalize('NFKC').trim().toLowerCase())
  /** 筛选时：命中的分类 + 它们的祖先。 */
  const keep = computed<Set<string> | null>(() => {
    const f = filterText.value
    if (!f) return null
    const k = new Set<string>()
    for (const n of nodes.value) if (n.label.toLowerCase().includes(f)) { let c: CatalogNode | undefined = n; while (c && !k.has(c.id)) { k.add(c.id); c = c.parent ? byId.value.get(c.parent) : undefined } }
    return k
  })
  const rows = computed<TreeRowModel[]>(() => {
    const out: TreeRowModel[] = []
    const walk = (parent: string | null, depth: number): void => {
      let list = kidsOf.value.get(parent) ?? []
      if (treeSort.value === 'name') {
        // 未分类 / 未定用途永远最后
        const tail = list.filter((n) => n.kind === 'uncategorized' || n.kind === 'unset')
        list = [...list.filter((n) => !tail.includes(n)).sort((a, b) => a.label.localeCompare(b.label, 'zh')), ...tail]
      }
      for (const n of list) {
        if (keep.value && !keep.value.has(n.id)) continue
        const kids = (kidsOf.value.get(n.id)?.length ?? 0) > 0
        const isOpen = keep.value ? true : open.has(n.id)
        out.push({ node: n, depth, open: isOpen, kids, hit: !!filterText.value && n.label.toLowerCase().includes(filterText.value), deep: depth > INDENT_CAP })
        if (kids && isOpen) walk(n.id, depth + 1)
      }
    }
    walk(null, 0)
    return out
  })
  /** 第一层：全部页签 = 各用途分组（带文件夹）；具体页签 = 这个用途自己的分类。 */
  const selNode = computed(() => (sel.value.kind === 'node' ? byId.value.get(sel.value.id) ?? null : null))
  const crumbs = computed<Array<{ label: string; sel: Sel }>>(() => {
    const head = { label: useLabel.value, sel: { kind: 'view', view: 'all' } as Sel }
    if (sel.value.kind === 'view') return [head, ...(sel.value.view === 'all' ? [] : [{ label: ({ recent: '最近用过', campaign: '本战役在用', unreachable: '读不到的在线素材', own: '本图自带', all: '' })[sel.value.view], sel: sel.value }])]
    const chain: CatalogNode[] = []
    let c = selNode.value
    while (c) { chain.unshift(c); c = c.parent ? byId.value.get(c.parent) ?? null : null }
    // 具体页签的第一层分类前面不再重复用途名；全部页签的用途组本身就是「棋子」这样的段
    return [head, ...chain.map((n) => ({ label: n.label, sel: { kind: 'node', id: n.id } as Sel }))]
  })

  async function reloadTree(): Promise<void> {
    treeLoading.value = true
    try {
      const r = await catalog.tree({ use: o.tab.value, ...(o.campaign ? { campaign: o.campaign() } : {}), ...(o.own ? { own: o.own() } : {}) })
      nodes.value = r.nodes
      quick.value = r.quick
      treeError.value = ''
      // 选中的节点没了（被删 / 被移走）：回到「全部」
      if (sel.value.kind === 'node' && !r.nodes.some((n) => n.id === (sel.value as { id: string }).id)) sel.value = { kind: 'view', view: 'all' }
      if (sel.value.kind === 'view' && sel.value.view === 'unreachable' && !r.quick.unreachable) sel.value = { kind: 'view', view: 'all' }
      // 首次打开：全部页签展开第一层之外不展开；具体页签顶层本来就是分类
    } catch (e) { treeError.value = e instanceof Error ? e.message : String(e) } finally { treeLoading.value = false }
  }

  // ───────── 结果 ─────────
  const filter = () => ({
    scope: 'mine' as const, use: o.tab.value, source: source.value, sort: sort.value,
    ...(q.value.trim() ? { q: q.value.trim() } : {}), ...(format.value !== 'all' ? { format: format.value } : {}),
    ...(sel.value.kind === 'view' && sel.value.view !== 'all' ? { view: sel.value.view } : {}),
    ...(o.campaign ? { campaign: o.campaign() } : {}),
    ...(o.own ? { own: o.own() } : {}),
  })
  const nodeArg = (): string | null => (sel.value.kind === 'node' ? sel.value.id : null)

  /** 重新从头读（切节点 / 页签 / 搜索 / 筛选 / 排序）：旧请求作废。 */
  async function reload(): Promise<void> {
    abort?.abort()
    const mine = ++seq
    abort = new AbortController()
    loading.value = true; loadingMore.value = false; error.value = ''; note.value = ''
    cursor.value = null; done.value = false
    try {
      const r = await catalog.query(filter(), nodeArg(), { signal: abort.signal, limit: 60 })
      if (mine !== seq) return
      items.value = r.items; cursor.value = r.cursor; done.value = r.done; total.value = r.total; note.value = r.note ?? ''
      if (r.errors.length) error.value = r.errors[0]!.why
    } catch (e) {
      if (mine === seq) { items.value = []; error.value = e instanceof Error ? e.message : String(e); done.value = true }
    } finally { if (mine === seq) loading.value = false }
  }
  /** 往下续读一批（滚到底自动调；失败原位重试，已显示的不消失）。 */
  async function more(): Promise<void> {
    if (loading.value || loadingMore.value || done.value || !cursor.value) return
    const mine = seq
    loadingMore.value = true; error.value = ''
    try {
      const r = await catalog.query(filter(), nodeArg(), { cursor: cursor.value, limit: 60, ...(abort ? { signal: abort.signal } : {}) })
      if (mine !== seq) return
      const have = new Set(items.value.map((i) => i.key))
      items.value = [...items.value, ...r.items.filter((i) => !have.has(i.key))]
      cursor.value = r.cursor; done.value = r.done; total.value = r.total
    } catch (e) { if (mine === seq) error.value = e instanceof Error ? e.message : String(e) } finally { if (mine === seq) loadingMore.value = false }
  }

  async function refresh(): Promise<void> { await reloadTree(); await reload() }

  // ───────── 动作 ─────────
  function selectView(view: ViewId): void { sel.value = { kind: 'view', view }; checked.clear(); remember(); void reload() }
  function selectNode(id: string): void { sel.value = { kind: 'node', id }; checked.clear(); remember(); void reload() }
  function selectSel(s: Sel): void { if (s.kind === 'view') selectView(s.view); else selectNode(s.id) }
  function toggle(id: string): void { if (open.has(id)) open.delete(id); else open.add(id); remember() }
  /** 选中被别处改变（导入完、移动完、点面包屑）：展开到目标。 */
  function reveal(id: string): void { let c = byId.value.get(id); while (c?.parent) { open.add(c.parent); c = byId.value.get(c.parent) } remember() }
  const allOpen = computed(() => nodes.value.filter((n) => n.expandable).every((n) => open.has(n.id)))
  function toggleAll(): void {
    if (allOpen.value) { open.clear(); const keepOpen = selNode.value; let c = keepOpen; while (c?.parent) { open.add(c.parent); c = byId.value.get(c.parent) ?? null } }
    else for (const n of nodes.value) if (n.expandable) open.add(n.id)
    remember()
  }

  // 记本机偏好
  watch([treeSort, viewMode, sort], () => writePrefs({ treeSort: treeSort.value, view: viewMode.value, sort: sort.value, railW: prefs.railW ?? 260 }))
  // 搜索停 300ms 才读
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(q, () => { clearTimeout(timer); timer = setTimeout(() => void reload(), 300) })
  watch([source, format, sort], () => void reload())
  // 页签切换：换一份记忆，重读树和结果
  watch(o.tab, async () => { restore(); checked.clear(); q.value = ''; source.value = 'all'; format.value = 'all'; await reloadTree(); reveal(sel.value.kind === 'node' ? sel.value.id : ''); await reload() })

  async function start(): Promise<void> { restore(); await reloadTree(); await reload() }

  const activeTabs = computed(() => activeUses())
  const formats = computed(() => [...new Set(items.value.map((i) => i.card?.format ?? 'image'))])
  return {
    tab: o.tab, nodes, quick, rows, crumbs, selNode, sel, open, treeFilter, treeSort, treeLoading, treeError, allOpen, toggleAll,
    q, source, format, sort, viewMode, items, total, done, loading, loadingMore, error, note, checked, picked, formats, activeTabs, useLabel,
    start, reload, more, refresh, reloadTree, selectView, selectNode, selectSel, toggle, reveal, byId,
  }
}
export type Browse = ReturnType<typeof useBrowse>
