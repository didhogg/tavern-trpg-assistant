<script setup lang="ts">
import AiEye from '../ai/AiEye.vue'
import { bookNodeId } from '../../ai/books'
import { entryNodeId } from '../../ai/pool'
import { useAiStore } from '../../stores/ai'
import ErrorBanner from './ErrorBanner.vue'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useVirtual } from './useVirtual'
import type { ScopedSearchHit } from '../../library/scoped-search'
import { CODE_SETS, brewSourceOf, getSource, officialSourceOf } from '../../library/sources'
import { libraryHasMaps } from '../../rules/system-modules'
import { matchRows, type MapListing } from '../../library/map-view'
import { useMapStore } from '../../stores/map'
import { loadSetListing } from './map-actions'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useLibViewStore } from '../../stores/libview'
import Checkbox from '../kit/Checkbox.vue'
import GroupCheck from '../kit/GroupCheck.vue'
import Icon from '../kit/Icon.vue'
import { openEntry, openMapDetail, openReader } from './open'
import PickBox from '../kit/PickBox.vue'
import PickTable from './PickTable.vue'
import { hitLook, hitPick, lookKey, mapLook, mapPick, rowKeys, type LookAt } from './pick-library'
import { usePickStore, type Picked } from '../../stores/pick'
import type { ListCells } from '../../library/runtime/frame/sort-commands'
import { useCategoryNames } from './useCategoryNames'
import { BOOK_KEY, bookHits, hitBadge, hitCategories, hitCategoryKey, hitName, hitSource, loadAllHits, searchScopeGroups, withoutUnchecked, type ScopeRow } from './search-data'

/** picking = 正在挑东西（稿 §5.5.3）：每行多一个框，点名字是看卡；at = 右边正看着哪一条。平时不给，和原来一样。 */
const props = defineProps<{ picking?: boolean; at?: string }>()
const emit = defineEmits<{ look: [l: LookAt]; finish: [] }>()
const pick = usePickStore()
/** 全库数据搜索（U2b）：和包弹窗同一种弹窗，多一个可折叠的"书目范围"。默认折叠、折叠状态记住；默认全勾已开启的书，取消勾选只对这次搜索有效。 */
const ai = useAiStore()
const app = useAppStore()
const lib = useLibViewStore()
const campaign = useCampaignStore()
const categoryLabel = useCategoryNames()
const OPEN_KEY = 'search:books:open'

const q = ref('')
const hits = shallowRef<ScopedSearchHit[]>([])
const searching = ref(false)
const failed = ref<string | null>(null)
/** 挑的时候停在上次挑的那个类别（本机记着）。 */
const CAT_KEY = 'trpg:pick-cat'
const lastCat = (): string => { try { return localStorage.getItem(CAT_KEY) ?? 'all' } catch { return 'all' } }
const cat = ref(props.picking ? lastCat() : 'all')
watch(cat, (c) => { if (props.picking) try { localStorage.setItem(CAT_KEY, c) } catch (e) { console.warn('[trpg-assistant] 上次挑的类别没记住', e) } })
const scrollEl = ref<HTMLElement | null>(null)
const unchecked = ref<Set<string>>(new Set())
// 地图（设计 D16-A2，2B）：搜的是全部已装资料里的地图。后端按本记目录（版本缓存），已算过的秒回；第一次整理期间药丸显 …、提示行说明。
const MAPCAT = '__map'
const mapStore = useMapStore()
const mapsOn = computed(() => !!lib.campaignLib && libraryHasMaps(CODE_SETS[lib.campaignLib.codeSet]?.format))
const mapListing = ref<MapListing | null>(null)
const mapLoading = ref(false)
const mapError = ref<string | null>(null)
async function loadMaps(): Promise<void> {
  const codeSet = lib.campaignLib?.codeSet
  if (!mapsOn.value || !codeSet) return
  mapLoading.value = true
  mapError.value = null
  try { mapListing.value = await loadSetListing(mapStore, [officialSourceOf(codeSet).id, brewSourceOf(codeSet).id]) } catch (e) {
    console.error('[trpg-assistant] 读取地图目录失败', e)
    mapError.value = e instanceof Error ? e.message : String(e)
  } finally { mapLoading.value = false }
}
const expanded = computed(() => (app.settings?.library.collapsed ?? []).includes(OPEN_KEY))

async function setExpanded(open: boolean): Promise<void> {
  if (!app.settings || open === expanded.value) return
  const rest = app.settings.library.collapsed.filter((k) => k !== OPEN_KEY)
  try { await app.updateSettings({ library: { ...app.settings.library, collapsed: open ? [...rest, OPEN_KEY] : rest } }) } catch (e) { console.error('[trpg-assistant] 保存折叠状态失败', e) }
}

// 已安装并已开启的书 / 包：和书架、我的库同一份登记（作者分组 + 自制内容 + 我的库），P5-5 §11.3
const groups = computed(() => searchScopeGroups(lib.shelf?.groups ?? [], new Set(lib.minePacks.map((p) => p.docIdLocal)), (r) => r.view.visible && getSource(r.set).codeSet === lib.campaignLib?.codeSet))
const allRows = computed(() => groups.value.flatMap((g) => g.rows))
const isChecked = (r: ScopeRow): boolean => !r.sources.every((x) => unchecked.value.has(x))
const total = computed(() => allRows.value.length)
const checkedCount = computed(() => allRows.value.filter(isChecked).length)
const sourcesOf = (rows: readonly ScopeRow[]): string[] => rows.flatMap((r) => r.sources)
function setChecked(sources: string[], on: boolean): void {
  const next = new Set(unchecked.value)
  for (const s of sources) {
    if (on) next.delete(s)
    else next.add(s)
  }
  unchecked.value = next
}

let timer: ReturnType<typeof setTimeout> | undefined
let seq = 0
async function run(): Promise<void> {
  const term = q.value.trim()
  const mine = ++seq
  const c = lib.campaignLib
  if (!term) {
    // 空态：显示全部条目（边取边显示）
    hits.value = []
    if (!c) return
    searching.value = true
    failed.value = null
    try { await loadAllHits(app.svc(), c, (part) => { if (mine === seq) hits.value = part }) } catch (e) {
      console.error('[trpg-assistant] 读取全部条目失败', e)
      if (mine === seq) { failed.value = e instanceof Error ? e.message : String(e) }
    } finally { if (mine === seq) searching.value = false }
    return
  }
  if (!c) return
  searching.value = true
  failed.value = null
  try {
    const found = await app.svc().backend.library.scoped.search(c, term, { expand: true })
    if (mine === seq) hits.value = found
  } catch (e) {
    console.error('[trpg-assistant] 全库搜索失败', e)
    if (mine === seq) { failed.value = e instanceof Error ? e.message : String(e) }
  } finally {
    if (mine === seq) searching.value = false
  }
}
watch(q, () => { clearTimeout(timer); cat.value = 'all'; toTop(); timer = setTimeout(() => void run(), 100) })
/** 资料库要有人问才读进来。没去过【库】就从笔记、关联里来挑的，这里来问；读好了再搜，读完以前写正在读，不写没找到。 */
function needLib(): void { if (!lib.campaignLib && !lib.loading) void lib.load(app.svc(), campaign.owner?.ownerKey ?? null) }
const waiting = computed(() => !lib.campaignLib && !lib.error)
watch(() => lib.campaignLib, (c, old) => { if (c && !old) { failed.value = null; void run(); void loadMaps() } })
watch(() => lib.error, (e) => { if (e && !lib.campaignLib) failed.value = e }, { immediate: true })
const retry = (): void => { if (lib.campaignLib) void run(); else { failed.value = null; needLib() } }
onMounted(() => { needLib(); void run(); void loadMaps() })
onBeforeUnmount(() => clearTimeout(timer))

// 不打字时，书架上开着的书也列（打了字的由搜索自己给）
/** 这次挑只要某几类（如给棋子套资料）：别的类别、书、地图都不列。 */
const onlyProps = computed(() => (props.picking ? pick.job?.props ?? null : null))
const visibleHits = computed(() => {
  const all = withoutUnchecked(q.value.trim() ? hits.value : [...hits.value, ...bookHits(allRows.value.map((r) => r.row))], unchecked.value)
  return onlyProps.value ? all.filter((h) => h.target.kind === 'entry' && onlyProps.value!.includes(h.ref.prop)) : all
})
const pills = computed(() => hitCategories(visibleHits.value, categoryLabel))
const list = computed(() => (cat.value === 'all' ? visibleHits.value : cat.value === MAPCAT ? [] : visibleHits.value.filter((h) => hitCategoryKey(h) === cat.value)))
const { range, toTop } = useVirtual(scrollEl, computed(() => list.value.length))
const windowed = computed(() => list.value.slice(range.value.start, range.value.end))
const blocked = computed(() => hits.value.length - withoutUnchecked(hits.value, unchecked.value).length)
// 地图行：只留已开启并勾选的书 / 冒险的来源（和条目搜索同一份范围）
const mapAllowed = computed(() => new Set(sourcesOf(allRows.value).filter((x) => !unchecked.value.has(x))))
const mapMatched = computed(() => matchRows((mapListing.value?.rows ?? []).filter((r) => mapAllowed.value.has(r.source)), q.value))
const shownMaps = computed(() => (!onlyProps.value && (cat.value === 'all' || cat.value === MAPCAT) ? mapMatched.value : []))
const mapPill = computed<string | null>(() => (!mapsOn.value || onlyProps.value ? null : mapLoading.value ? '…' : mapMatched.value.length ? String(mapMatched.value.length) : null))

function open(h: ScopedSearchHit): void {
  if (h.target.kind === 'entry') openEntry(h.ref, hitName(h), h.variant?.docIdLocal ? { docIdLocal: h.variant.docIdLocal } : h.variant?.kind === 'base' ? { original: true } : undefined)
  else if (h.target.kind === 'corpus') openReader({ set: h.target.set ?? h.ref.set, prop: h.target.prop, id: h.target.id, name: hitName(h) })
  else if (h.target.kind === 'document') openReader({ set: h.ref.set, prop: 'document', id: h.target.id, name: hitName(h) })
}
// ───── 挑的时候 ─────
/** 选了一个类别：列出作者那几列；作者没给列的照原来的一行一条。 */
const cells = shallowRef<ListCells | null>(null)
let cellSeq = 0
watch([cat, () => lib.campaignLib?.codeSet], async ([c, set]) => {
  const mine = ++cellSeq
  cells.value = null
  if (!props.picking || !set || c === 'all' || c === 'other' || c === MAPCAT || c === BOOK_KEY) return
  try { const got = await app.svc().backend.library.sorting.cells(set, c); if (mine === cellSeq) cells.value = got } catch (e) { console.error('[trpg-assistant] 读取列表列失败', e) }
}, { immediate: true })
// 记着的那个类别这次没有：回到全部
watch([searching, pills], () => { if (props.picking && !searching.value && hits.value.length && cat.value !== 'all' && cat.value !== MAPCAT && !pills.value.some((p) => p.key === cat.value)) cat.value = 'all' })
const acts = (p: Picked, l: LookAt): Parameters<typeof rowKeys>[1] => ({ toggle: () => pick.toggle(p), look: () => emit('look', l), finish: () => emit('finish') })
const only = (p: Picked): void => { if (pick.only(p)) emit('finish') }
/** 从搜索框按 ↓ 走进列表。 */
function intoList(e: KeyboardEvent): void { if (!props.picking || e.isComposing || e.keyCode === 229) return; const root = (e.currentTarget as HTMLElement).closest('[data-testid="search-page"]'); if (e.key === 'ArrowDown') { e.preventDefault(); root?.querySelector<HTMLElement>('[data-pick-row]')?.focus() } else if (e.key === 'Enter' && pick.ready) { e.preventDefault(); emit('finish') } }
/** 给 AI 的那个编号：整本的和阅读器、书籍管理用同一个。 */
const pickOf = (h: ScopedSearchHit): ReturnType<typeof hitPick> => hitPick(h, !!pick.job?.quick)
const aiNode = (h: ScopedSearchHit): string => { const l = hitLook(h); return l.kind === 'book' ? bookNodeId(l) : entryNodeId(h.ref) }
/** 这一条已设为给 AI（行尾眼睛常亮）；没设的只在鼠标停在这行时淡入（执行文档 §6.4）。 */
const aiOn = (h: ScopedSearchHit): boolean => {
  const n = ai.look(aiNode(h))
  return !!n && n.mode !== 'off'
}
</script>

<template>
  <div class="lib-mbody" data-testid="search-page">
    <div class="lib-filter">
      <input v-model="q" class="trpg-input" type="search" placeholder="输入名字，如 火球术（不输入时列出全部）" aria-label="搜索全部已开启的书" data-autofocus @keydown="intoList" />
    </div>
    <details class="lib-fold lib-fold--bar" :open="expanded" data-testid="search-books" @toggle="setExpanded(($event.target as HTMLDetailsElement).open)">
      <summary><span>书目范围</span><small>已勾选 {{ checkedCount }} / {{ total }}</small><span class="lib-end"><Icon :name="expanded ? 'caret-down' : 'caret-right'" :size="14" /></span></summary>
      <div class="lib-fold__body">
        <p class="lib-muted" style="margin: 0">取消勾选某些书 / 包，可以在这次搜索里临时屏蔽它们；下次进来重新全部勾选。</p>
        <div class="lib-sec" style="padding: 0">全部<span class="lib-end"><GroupCheck :selected="checkedCount" :total="total" label="全部" @change="(all: boolean) => setChecked(sourcesOf(allRows), all)" /></span></div>
        <template v-for="g in groups" :key="g.key">
          <div class="lib-sec" style="padding: 0" data-testid="search-scope-group">{{ g.name }}<span class="lib-end"><GroupCheck :selected="g.rows.filter(isChecked).length" :total="g.rows.length" :label="g.name" @change="(all: boolean) => setChecked(sourcesOf(g.rows), all)" /></span></div>
          <Checkbox v-for="r in g.rows" :key="r.key" :model-value="isChecked(r)" @update:model-value="(v: boolean) => setChecked(r.sources, v)">{{ r.name }}</Checkbox>
        </template>
        <p v-if="!groups.length" class="lib-muted" style="margin: 0">还没有已开启的书。</p>
      </div>
    </details>
    <div v-if="pills.length || mapPill" class="lib-pills" role="group" aria-label="类别">
      <button class="trpg-pill" type="button" :aria-pressed="cat === 'all'" @click="cat = 'all'">全部<small>{{ visibleHits.length + (onlyProps ? 0 : mapMatched.length) }}</small></button>
      <button v-if="mapPill" class="trpg-pill" type="button" :aria-pressed="cat === MAPCAT" data-testid="pill-map" @click="cat = MAPCAT">地图<small>{{ mapPill }}</small></button>
      <button v-for="p in pills" :key="p.key" class="trpg-pill" type="button" :aria-pressed="cat === p.key" @click="cat = p.key">{{ p.label }}<small>{{ p.n }}</small></button>
    </div>
    <div v-if="blocked" class="lib-banner" style="margin: 0 var(--sp-4) var(--sp-2)"><Icon name="info" :size="16" /><span>已屏蔽 {{ blocked }} 条（取消勾选的书）。</span></div>
    <div v-if="mapLoading && (cat === MAPCAT || cat === 'all')" class="lib-banner" style="margin: 0 var(--sp-4) var(--sp-2)" data-testid="map-organizing"><Icon name="info" :size="16" /><span>正在整理地图目录…（第一次整理后永久秒出）</span></div>
    <ErrorBanner v-if="mapError" :text="`地图目录没读出来：${mapError}`" what="读取地图目录" :actions="[{ label: '重试', run: loadMaps }]" />
    <ErrorBanner v-else-if="mapListing?.problems.length && (cat === MAPCAT || cat === 'all')" :text="`有 ${mapListing.problems.length} 本资料的地图目录未能读取（${mapListing.problems.map((p) => p.name).join('、')}）`" what="读取地图目录" :actions="[{ label: '重试', run: loadMaps }]" />
    <PickTable v-if="picking && cells && !failed && list.length" :key="cat" :hits="list" :cells="cells" :code-set="lib.campaignLib!.codeSet" :prop="cat" :at="at ?? ''" @look="emit('look', $event)" @finish="emit('finish')" />
    <div v-else ref="scrollEl" class="lib-mscroll" :data-pick-rows="picking || undefined">
      <template v-if="failed">
        <ErrorBanner :text="`搜索没有成功：${failed}`" what="搜索" :actions="[{ label: '重试', run: retry }]" />
        <div class="lib-state"><h3>这次没搜出来</h3><p class="lib-muted">点顶部提示里的【重试】再搜一次；上次的结果还在。</p></div>
      </template>
 <div v-else-if="(searching || waiting) && !hits.length" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /></div>
      <div v-else-if="!list.length && !shownMaps.length" class="lib-state"><h3>{{ q.trim() ? `没找到「${q.trim()}」` : '还没有可显示的条目' }}</h3><button v-if="q.trim()" class="trpg-btn" type="button" @click="q = ''">清空</button></div>
      <div v-else class="lib-list" role="list" data-testid="search-results" :style="{ paddingTop: `${range.padTop}px`, paddingBottom: `${range.padBottom}px` }">
        <div v-for="(h, i) in windowed" :key="`${h.ref.set}:${h.ref.prop}:${h.ref.hash}:${h.variant?.altId ?? ''}:${range.start + i}`" class="lib-list__row lib-list__row--ai" role="listitem" :data-ai-on="aiOn(h) ? 'true' : undefined">
          <PickBox v-if="picking" :pick="pickOf(h)" />
          <button class="lib-list__open" type="button" :data-pick-row="picking || undefined" :data-picked="(picking && at === lookKey(hitLook(h))) || undefined" @click="picking ? emit('look', hitLook(h)) : open(h)" @dblclick="picking && only(pickOf(h))" @keydown="picking && rowKeys($event, acts(pickOf(h), hitLook(h)))">
            <span class="lib-name">{{ hitName(h) }}</span>
            <small v-if="picking && pick.why(pickOf(h).key)" class="pk-why">{{ pick.why(pickOf(h).key) }}</small>
            <span class="trpg-badge">{{ hitBadge(h, categoryLabel) }}</span>
            <span v-if="h.variant" class="trpg-badge" data-tone="primary">同名</span>
            <span class="lib-src lib-end">{{ h.variant?.pack ?? hitSource(h) ?? '' }}</span>
          </button>
          <span v-if="!picking" class="lib-list__ai"><AiEye :target="aiNode(h)" :name="hitName(h)" /></span>
        </div>
        <template v-if="picking">
          <div v-for="r in shownMaps" :key="`map:${r.key}`" class="lib-list__row lib-list__row--ai" role="listitem" data-testid="map-list-row">
            <PickBox :pick="mapPick(r)" />
            <button class="lib-list__open" type="button" data-pick-row :data-picked="at === lookKey(mapLook(r)) || undefined" @click="emit('look', mapLook(r))" @dblclick="only(mapPick(r))" @keydown="rowKeys($event, acts(mapPick(r), mapLook(r)))">
              <span class="lib-name">{{ r.name }}</span><small v-if="pick.why(mapPick(r).key)" class="pk-why">{{ pick.why(mapPick(r).key) }}</small><span class="trpg-badge">地图</span><span class="lib-src lib-end">{{ r.source }}</span>
            </button>
          </div>
        </template>
        <button v-for="r in picking ? [] : shownMaps" :key="`map:${r.key}`" class="lib-list__row" type="button" role="listitem" data-testid="map-list-row" @click="openMapDetail({ ...r.map.ref, name: r.name })">
          <span class="lib-name">{{ r.name }}</span><span class="trpg-badge">地图</span><span class="lib-src lib-end">{{ r.source }}</span>
        </button>
      </div>
    </div>
    <div class="lib-count">{{ searching ? '正在读取…' : `共 ${list.length + shownMaps.length} 条` }}<span v-if="cat === MAPCAT" class="lib-end lib-faint" data-testid="map-scope">使用状态仅核对当前战役与已读地图库，不扫描其他存档</span></div>
  </div>
</template>
