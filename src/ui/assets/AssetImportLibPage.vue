<script setup lang="ts">
// 从资料库导入 A18 第 1 页「挑图」（设计 §R12.1）：左 = 两层树（条目类别 → 书，官方与自制合并，不分组、不加「自制」标签），右 = 图片格子（按作者角色筛，滚到底自动续读）。
//   资料库只在这里出现：挑好点 [下一步] 换到统一的存入确认页（§R11），存进我的素材；选择器里走同一条路，主按钮写「导入并使用」。
//   树里不显示数字（棋子图数不准）；读失败的书行尾 [!]，点开写原因 + [重试]，其余书照常；没装资料给出口。
import { computed, markRaw, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { libraryRoleFor, type CatalogItem, type CatalogNode, type RoleFilter } from '../../core/assets/catalog'
import type { AddContext } from '../../core/assets/target'
import type { AssetCard } from '../../core/assets/records'
import type { UseId } from '../../core/assets/registry/uses'
import { useAppStore } from '../../stores/app'
import { useLibViewStore } from '../../stores/libview'
import { useModalStore } from '../../stores/modal'
import { useUiStore } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import AssetSavePage from './AssetSavePage.vue'
import AssetTile from './AssetTile.vue'
import { plainRows } from '../kit/tree/plain'
import TreeTop from '../kit/tree/TreeTop.vue'
import TreeView from '../kit/tree/TreeView.vue'
import type { TreeApi, TreeRow } from '../kit/tree/types'
import { useAutoMore } from './browse/use-auto-more'

const props = defineProps<{
  /** 从哪个用途入口进来（决定默认看哪个作者角色）；全部 / 地图图标 = 'all'。 */
  use: 'all' | UseId
  ctx: AddContext
  useAfter?: boolean
  /** 战役里没开的书（来源编号小写）：素材页只标灰字，选择器里不能勾。 */
  closedBooks?: ReadonlySet<string>
  inPicker?: boolean
  onSaved: (cards: AssetCard[]) => void
}>()
const app = useAppStore()
const modal = useModalStore()
const ui = useUiStore()
const lib = useLibViewStore()
const svc = app.svc()
const catalog = svc.assetCatalog
const entry = libraryRoleFor(props.use === 'all' ? null : props.use)
const role = ref<RoleFilter>(entry.role)
const q = ref('')
const treeFilter = ref('')
const nodes = shallowRef<CatalogNode[]>([])
const open = reactive(new Set<string>())
const sel = ref<string | null>(null)
const portraitDeclared = ref(false)
const treeNote = ref('')
const treeErr = ref('')
const loadingTree = ref(true)
const badBooks = reactive(new Map<string, string>())
const bookNotes = reactive(new Map<string, string>())

const items = shallowRef<CatalogItem[]>([])
const cursor = ref<string | null>(null)
const done = ref(false)
const loading = ref(false)
const loadingMore = ref(false)
const err = ref('')
const note = ref('')
const total = ref<number | null>(null)
const picked = reactive(new Map<string, CatalogItem>())
const scroller = ref<HTMLElement | null>(null)
const sentinel = ref<HTMLElement | null>(null)
let seq = 0
let abort: AbortController | null = null

const filter = () => ({ scope: 'library' as const, use: props.use, role: role.value, ...(q.value.trim() ? { q: q.value.trim() } : {}) })
async function loadTree(): Promise<void> {
  loadingTree.value = true
  try {
    const r = await catalog.children(filter(), null)
    nodes.value = r.nodes; portraitDeclared.value = !!r.portraitDeclared; treeNote.value = r.note ?? ''; treeErr.value = r.errors[0]?.why ?? ''
    // 战役里没开的书：书名后浅灰标出（来源由已装资料的书目表提供）
    for (const n of nodes.value) bookNotes.delete(n.id)
  } catch (e) { treeErr.value = e instanceof Error ? e.message : String(e) } finally { loadingTree.value = false }
}
async function expand(n: CatalogNode): Promise<void> {
  if (open.has(n.id)) { open.delete(n.id); return }
  open.add(n.id)
  if (nodes.value.some((x) => x.parent === n.id)) return
  try {
    const r = await catalog.children(filter(), n.id)
    nodes.value = [...nodes.value, ...r.nodes]
    for (const e of r.errors) if (e.node) badBooks.set(e.node, e.why)
  } catch (e) { badBooks.set(n.id, e instanceof Error ? e.message : String(e)) }
}
async function reload(): Promise<void> {
  abort?.abort(); abort = new AbortController()
  const mine = ++seq
  loading.value = true; loadingMore.value = false; err.value = ''; cursor.value = null; done.value = false
  try {
    const r = await catalog.query(filter(), sel.value, { signal: abort.signal, limit: 60 })
    if (mine !== seq) return
    items.value = r.items; cursor.value = r.cursor; done.value = r.done; total.value = r.total; note.value = r.note ?? ''
    mark(r.errors)
  } catch (e) { if (mine === seq) { items.value = []; err.value = e instanceof Error ? e.message : String(e); done.value = true } } finally { if (mine === seq) loading.value = false }
}
function mark(errors: Array<{ where: string; why: string; node?: string }>): void { for (const e of errors) if (e.node) badBooks.set(e.node, e.why); else if (!err.value) err.value = e.why }
async function more(): Promise<void> {
  if (loading.value || loadingMore.value || done.value || !cursor.value) return
  const mine = seq; loadingMore.value = true
  try {
    const r = await catalog.query(filter(), sel.value, { cursor: cursor.value, limit: 60, ...(abort ? { signal: abort.signal } : {}) })
    if (mine !== seq) return
    const have = new Set(items.value.map((i) => i.key))
    items.value = [...items.value, ...r.items.filter((i) => !have.has(i.key))]
    cursor.value = r.cursor; done.value = r.done; mark(r.errors)
  } catch (e) { if (mine === seq) err.value = e instanceof Error ? e.message : String(e) } finally { if (mine === seq) loadingMore.value = false }
}
useAutoMore(scroller, sentinel, () => !done.value && !loading.value && !loadingMore.value && !err.value, () => void more(), [() => items.value.length, loadingMore, loading])
let timer: ReturnType<typeof setTimeout> | undefined
watch(q, () => { clearTimeout(timer); timer = setTimeout(() => void reload(), 300) })
watch(role, async () => { badBooks.clear(); open.clear(); await loadTree(); await reload() })
onMounted(async () => {
  await loadTree(); await reload()
  // 战役里没开的书
  const c = lib.campaignLib
  if (c) try { for (const r of await svc.backend.library.scoped.catalog(c)) if (!r.inScope) closed.add(r.source.toLowerCase()) } catch (e) { console.warn('[trpg-assistant] 读不到本战役开了哪些书（不影响导入）', e) }
})
const closed = reactive(new Set<string>(props.closedBooks ?? []))
const isClosed = (n: CatalogNode): boolean => n.kind === 'book' && closed.has((/\|(.+)$/.exec(n.id)?.[1] ?? '').toLowerCase())
const itemClosed = (it: CatalogItem): boolean => props.inPicker && it.input.kind === 'library' && closed.has((it.book ?? '').toLowerCase())

// ── 树：全部图片 + 类别 › 书（书点开类别才去读）
const ALL = 'all', found = ref(new Map<string, boolean>()), tree = ref<TreeApi | null>(null)
watch(treeFilter, () => { found.value = new Map() })
type Row = TreeRow & { node: CatalogNode | null }
const rows = computed((): Row[] => [
  ...(treeFilter.value.trim() ? [] : [{ key: ALL, kind: 'all', depth: 0, name: '全部图片', path: '全部图片', node: null, ...(sel.value === null ? { current: true } : {}) }]),
  ...plainRows(nodes.value, { id: (n) => n.id, parent: (n) => n.parent, name: (n) => n.label, kind: (n) => n.kind, query: treeFilter.value, open: (id, fallback) => found.value.get(id) ?? fallback ?? open.has(id), more: (n) => n.kind === 'prop' })
    .map((r) => ({ ...r, ...(r.node.kind === 'prop' ? { icon: 'folder-simple' } : { icon: 'book' }), ...(sel.value === r.key ? { current: true } : {}) })),
])
function fold(r: Row): void {
  if (!r.node) return
  if (treeFilter.value.trim()) { found.value = new Map(found.value).set(r.key, !r.open); if (!r.open && !open.has(r.key)) void expand(r.node) } else void expand(r.node)
}
const kinds = computed(() => nodes.value.filter((n) => n.kind === 'prop')), allOpen = computed(() => kinds.value.length > 0 && kinds.value.every((n) => open.has(n.id)))
async function toggleAll(): Promise<void> { if (allOpen.value) open.clear(); else for (const n of kinds.value) if (!open.has(n.id)) await expand(n) }
const first = (): void => { const r = rows.value.find((x) => x.hits); if (r?.node) pick(r.node) }
function pick(n: CatalogNode | null): void { sel.value = n?.id ?? null; void reload() }
const crumb = computed(() => { const n = nodes.value.find((x) => x.id === sel.value); const up = n?.parent ? nodes.value.find((x) => x.id === n.parent) : null; return ['资料库图片', ...(up ? [up.label] : []), ...(n ? [n.label] : [])].join(' › ') })
const roleOptions = computed(() => [{ value: 'all', label: '全部' }, { value: 'token', label: '棋子图' }, ...(portraitDeclared.value ? [{ value: 'portrait', label: '肖像' }] : []), { value: 'art', label: '插图' }])
const tog = (it: CatalogItem): void => { if (itemClosed(it) || it.disabled) return; if (picked.has(it.key)) picked.delete(it.key); else picked.set(it.key, it) }
const noLib = computed(() => !loadingTree.value && !nodes.value.length && !treeErr.value)

function next(): void {
  const drafts = [...picked.values()].map((it) => svc.assetTargets.draftFrom(it, props.ctx)).filter((d): d is NonNullable<typeof d> => !!d).map((d) => { const it = picked.get(d.id)!; return { ...d, srcs: it.srcs } })
  if (!drafts.length) return
  modal.push({ key: 'asset-save', title: `存入我的素材（${drafts.length} 项）`, component: markRaw(AssetSavePage), variant: 'dialog', width: 640, height: 600, props: { items: drafts, ctx: props.ctx, ...(props.useAfter ? { useAfter: true } : {}), onSaved: async (cards: AssetCard[]) => { props.onSaved(cards); if (cards.length) { picked.clear(); void reload() } } } })
}
function goDownload(): void { modal.close(); ui.libraryTabRequest = 'download' }
</script>

<template>
  <div class="as-three as-imp" data-testid="asset-import-lib">
    <p v-if="entry.note && role === 'all'" class="as-imp__tip" role="status" data-testid="asset-import-tip">{{ entry.note }}</p>
    <div class="as-imp__main">
      <aside class="as-imp__tree" aria-label="资料库的类别和书">
        <TreeTop v-model:query="treeFilter" placeholder="搜类别或书…" :all-open="allOpen" testid="asset-import-tree" @all="toggleAll" @down="tree?.focus(true)" @enter="first" />
        <p v-if="loadingTree" class="as-rail__note" role="status">读取中…</p>
        <div v-else-if="treeErr" class="as-rail__note" role="alert">没读出来：{{ treeErr }} <button class="trpg-btn trpg-btn--small" type="button" @click="loadTree()">重试</button></div>
        <div v-else-if="noLib" class="as-rail__note" data-testid="asset-import-nolib"><p>{{ treeNote || '还没有装资料' }}</p><button class="trpg-btn trpg-btn--small" type="button" @click="goDownload">去下载</button></div>
        <div v-else-if="treeFilter.trim() && !rows.length" class="tv-none"><p>没有找到「{{ treeFilter.trim() }}」</p><button class="trpg-btn trpg-btn--small" type="button" @click="treeFilter = ''">清空搜索</button></div>
        <TreeView v-else ref="tree" :rows="rows" label="资料库的类别和书" testid="asset-import-nodes" @open="(r) => pick(r.node)" @toggle="fold">
          <template #mark="{ row }"><em v-if="row.node && isClosed(row.node)" class="mn-left__tag" title="这个战役没开这本书">本战役未启用</em></template>
          <template #after="{ row }"><span v-if="badBooks.has(row.key)" class="as-imp__bad" :title="badBooks.get(row.key)"><Icon name="warning" :size="14" /></span></template>
        </TreeView>
        <p class="as-rail__note">地图请在地图模块导入</p>
      </aside>
      <section class="as-imp__pane">
        <div class="as-res__head"><b data-testid="asset-import-crumb">{{ crumb }}</b><small v-if="done && total !== null && !loading" class="as-res__count">共 {{ total }} 张</small></div>
        <div class="as-res__tools">
          <label class="as-res__search"><Icon name="magnifying-glass" :size="14" /><input v-model="q" type="search" placeholder="搜索条目名或图题…" aria-label="搜索条目名或图题" data-testid="asset-import-search"></label>
          <Segmented v-model="role" label="作者角色" :options="roleOptions" data-testid="asset-import-role" />
        </div>
        <div ref="scroller" class="as-res__scroll" data-testid="asset-import-scroll">
          <div v-if="items.length" class="as-res__grid">
            <AssetTile
v-for="it in items" :key="it.key" :tile="itemClosed(it) ? { ...it, disabled: '本战役未启用这本书' } : it" :use="{ shape: it.role === 'token' ? 'round' : 'original' } as never" :selectable="!itemClosed(it) && !it.disabled" :checked="picked.has(it.key)" :selected="picked.has(it.key)"
              @select="tog(it)" @toggle="tog(it)" />
          </div>
          <div v-if="loading && !items.length" class="as-res__state" role="status"><Icon name="circle-notch" :size="18" class="as-spin" />读取中…</div>
          <div v-else-if="!loading && !items.length && !err" class="as-res__state" data-testid="asset-import-empty"><p>{{ note || (q ? '没有找到' : '这一层没有可导入的图') }}</p></div>
          <div v-if="err" class="as-res__state as-res__state--err" role="alert"><p>没读出来：{{ err }}</p><button class="trpg-btn trpg-btn--small" type="button" data-testid="asset-import-retry" @click="items.length ? more() : reload()">重试</button></div>
          <div v-for="[nid, why] in [...badBooks]" :key="nid" class="as-res__state as-res__state--err" role="alert"><p>{{ nodes.find((x) => x.id === nid)?.label ?? '一本书' }}没读出来：{{ why }}</p><button class="trpg-btn trpg-btn--small" type="button" @click="badBooks.delete(nid); reload()">重试</button></div>
          <div ref="sentinel" class="as-res__tail" aria-hidden="true"><Icon v-if="loadingMore" name="circle-notch" :size="16" class="as-spin" /></div>
          <p v-if="done && items.length && !err" class="as-res__end">已经全部列出</p>
        </div>
      </section>
    </div>
    <div class="as-three__foot as-imp__foot">
      <span class="as-imp__count" role="status" data-testid="asset-import-count">已选 {{ picked.size }} 张</span>
      <button class="trpg-btn" type="button" data-testid="asset-import-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!picked.size" data-testid="asset-import-next" @click="next">下一步</button>
    </div>
  </div>
</template>
