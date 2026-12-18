<script setup lang="ts">
import ErrorBanner from './ErrorBanner.vue'
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { useVirtual } from './useVirtual'
import type { ListCells, SortDir } from '../../library/sorting'
import { CODE_SETS, getSource } from '../../library/sources'
import { useAppStore } from '../../stores/app'
import { useLibViewStore } from '../../stores/libview'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import { askConfirm } from '../kit/confirm'
import { loadPackRows, matchName, type PackRow } from './pack-data'
import { openEntry, openMapDetail, openManage, openReader } from './open'
import PackMapTable from './PackMapTable.vue'
import { libraryHasMaps } from '../../rules/system-modules'
import { listingOf, matchRows, type MapListing } from '../../library/map-view'
import { useMapStore } from '../../stores/map'
import { useLibMapsStore } from '../../stores/libmaps'
import { loadPackListing } from './map-actions'
import { openEditMine, openNewEntry } from './edit-flow'
import { usePending } from './mine'
import { useToastStore } from '../../stores/toast'
import { registeredCategories } from './registry'
import { useCategoryNames } from './useCategoryNames'

/** 包 / 书弹窗的列表页（U1a + U3）：搜索与类别药丸始终显示；选"全部"平铺；点行弹窗内换成详情。不出现"书目来源"勾选（进包就是只看这个来源）。 */
const props = defineProps<{ set: string; source: string; name: string; abv?: string; kind?: 'book' | 'adventure'; corpora?: Array<{ prop: string; id: string; name: string }>; docIdLocal?: string; mine?: { id: string; codeSet: string } }>()
const app = useAppStore()
const categoryLabel = useCategoryNames()
const lib = useLibViewStore()

const rows = shallowRef<PackRow[]>([])
const loading = ref(true)
const failed = ref<string | null>(null)
const q = ref('')
const cat = ref('all')
const sortBy = ref('none')
const dir = ref<SortDir>('asc')
const cells = ref<ListCells | null>(null)
const scrollEl = ref<HTMLElement | null>(null)
const sorted = ref<PackRow[] | null>(null)
const codeSet = computed(() => getSource(props.set).codeSet)

// 地图（设计 D16，2B）：书 / 冒险里作者标成地图的图，列在包页里当一个类别；目录来自后端按本取的地图目录（不取图）。官方包和自制包同一条路。
const MAPCAT = '__map'
const mapStore = useMapStore()
const libMaps = useLibMapsStore()
// 官方包 / 自制包同一条路：只要这一包里有书 / 冒险、数据格式登记了地图（dnd5e 的 5etools 格式），就读它的地图目录
const mapsOn = computed(() => (!!props.kind || !!props.mine || !!props.docIdLocal) && libraryHasMaps(CODE_SETS[codeSet.value]?.format))
const mapListing = ref<MapListing | null>(null)
const mapError = ref<string | null>(null)
let mapSeq = 0
async function loadMaps(): Promise<void> {
  if (!mapsOn.value) return
  const mine = ++mapSeq
  mapError.value = null
  const total = readers.value.filter((r) => r.prop === 'adventure' || r.prop === 'book').length
  if (!total) { mapListing.value = null; return }
  mapListing.value = listingOf([], total)
  try {
    const l = await loadPackListing(mapStore, readers.value, (part) => { if (mine === mapSeq) mapListing.value = part }, () => mine === mapSeq)
    if (mine === mapSeq) { mapListing.value = l; libMaps.setPack(libMaps.packKey(props.set, props.source, props.docIdLocal), l) }
  } catch (e) {
    console.error('[trpg-assistant] 读取地图目录失败', e)
    if (mine === mapSeq) mapError.value = e instanceof Error ? e.message : String(e)
  }
}
const mapPill = computed<string | null>(() => {
  const l = mapListing.value
  if (!mapsOn.value || !l) return null
  if (l.loaded < l.total) return '…'
  if (l.rows.length) return String(l.rows.length)
  return l.problems.length ? '!' : null
})
const mapMatched = computed(() => matchRows(mapListing.value?.rows ?? [], q.value))
const shownMapRows = computed(() => (cat.value === 'all' ? mapMatched.value : []))
const packRef = computed(() => ({ set: props.set, source: props.source, name: props.name }))

// 书 / 冒险本身是"书"类别里的一条条目（点进去是阅读器，不在包外壳上放按钮）；官方的从书目索引找，自制的用包里带的正文
const readers = ref<Array<{ set: string; prop: string; id: string; name: string; hash?: string }>>([])
const readerError = ref<string | null>(null)
async function loadReaders(): Promise<void> {
  readerError.value = null
  if (props.corpora?.length) { readers.value = props.corpora.map((c) => ({ set: props.set, prop: c.prop, id: c.id, name: c.name })); return }
  try {
    const library = app.svc().backend.library
    if (props.mine && props.docIdLocal) {
      const view = await library.currentView()
      const [packs, corpora] = await Promise.all([library.brewPacks.list(props.set, view), library.service.brewCorpora(props.set, view)])
      const pack = packs.find((p) => p.docIdLocal === props.docIdLocal)
      readers.value = Object.entries(corpora).flatMap(([prop, list]) => list
        .filter((r) => pack?.hashes[prop]?.includes(r.hash))
        .map(({ id, name, hash }) => ({ set: props.set, prop, id, name, hash })))
      return
    }
    if (!props.kind) return
    const index = await library.links.corpusIndex(codeSet.value)
    const found: Array<{ set: string; prop: string; id: string; name: string; hash?: string }> = []
    for (const [prop, m] of index) for (const [hash, providers] of m) { const r = providers[0]; if (r && r.source === props.source && (r.set ?? props.set) === props.set) found.push({ set: props.set, prop, id: r.id, name: r.name ?? props.name, hash }) }
    readers.value = found
  } catch (e) {
    console.error('[trpg-assistant] 读取书目索引失败', e)
    readerError.value = e instanceof Error ? e.message : String(e)
  }
}
async function load(): Promise<void> {
  const c = lib.campaignLib
  if (!c) return
  loading.value = true
  failed.value = null
  try {
    rows.value = await loadPackRows(app.svc(), c, props.set, props.source, (part) => { rows.value = part }, props.docIdLocal)
  } catch (e) {
    console.error('[trpg-assistant] 读取包内容失败', e)
    failed.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
}
// 我的库的包：刚存的条目要等后台整理完才进列表（整理中），整理完自动重读（P5.5 u7-3 / U2）
const pending = usePending(() => app.svc(), () => (props.mine ? [props.mine.codeSet] : []), () => { void load(); void loadReaders() })
const packPending = computed(() => !!props.mine && pending.packs.value.has(props.mine.id))
watch(() => lib.pairs, () => { if (props.mine) void pending.check() })
watch(readers, () => void loadMaps())
onMounted(() => { void load(); void loadReaders(); if (props.mine) void pending.check() })

const pills = computed(() => {
  const count = new Map<string, number>()
  for (const r of rows.value) count.set(r.prop, (count.get(r.prop) ?? 0) + 1)
  return registeredCategories([...count].map(([prop, n]) => ({ prop, n })))
})
const shownReaders = computed(() => (cat.value === 'all' || cat.value === 'book' ? readers.value.filter((r) => !q.value.trim() || r.name.toLowerCase().includes(q.value.trim().toLowerCase())) : []))
const byCat = computed(() => (cat.value === 'all' ? rows.value : rows.value.filter((r) => r.prop === cat.value)))
const filtered = computed(() => matchName(sorted.value && cat.value !== 'all' ? sorted.value : byCat.value, q.value))
const { range, toTop } = useVirtual(scrollEl, computed(() => filtered.value.length))
const visible = computed(() => filtered.value.slice(range.value.start, range.value.end))
// 列与每列显示什么都来自作者列表页（B-35）；来源列不用作者的文字（带标记），我们自己在行尾灰字标
const cols = computed(() => (cells.value?.columns ?? []).map((c, i) => ({ ...c, i, text: c.sort === 'concentration' ? c.title ?? c.text : c.text })).filter((c) => c.sort !== 'source'))
const nameCol = computed(() => cols.value.find((c) => c.sort === 'name')?.i ?? 0)
function cellValue(row: PackRow, column: typeof cols.value[number]): string {
  if (column.i === nameCol.value) return row.name
  const value = cells.value?.cells[row.ref.hash]?.[column.i] ?? ''
  return column.sort === 'concentration' && value ? (codeSet.value === 'cn' ? '需要' : 'Required') : value
}
function sortOn(key: string): void {
  if (sortBy.value !== key) { sortBy.value = key; dir.value = 'asc' } else if (dir.value === 'asc') dir.value = 'desc'
  else sortBy.value = 'none'
}

// 选了具体类别 → 问后端这一类有哪些能排序的列（作者没有定义的类别没有排序列，就不显示排序）
watch(cat, async (prop) => {
  toTop()
  sortBy.value = 'none'
  sorted.value = null
  cells.value = null
  if (prop === 'all') return
  try { cells.value = await app.svc().backend.library.sorting.cells(codeSet.value, prop) } catch (e) { console.error('[trpg-assistant] 读取列表列失败', e) }
})
/** 排序没成功：横幅说明，列表按原顺序显示（P5-5 §12.3） */
const sortError = ref<string | null>(null)
watch([sortBy, dir], async () => {
  sortError.value = null
  if (cat.value === 'all' || sortBy.value === 'none') { sorted.value = null; return }
  try {
    sorted.value = await app.svc().backend.library.sorting.sort(codeSet.value, cat.value, byCat.value, (r) => r.ref.hash, sortBy.value, dir.value)
  } catch (e) {
    console.error('[trpg-assistant] 排序失败', e)
    sortError.value = e instanceof Error ? e.message : String(e)
    sorted.value = null
  }
})
watch(q, () => toTop())
const toast = useToastStore()
/** 我的库的包：行尾 ✎ 打开编辑器（P5.5 u7-3）；书 / 冒险那几行也一样。 */
function edit(prop: string, hash: string | undefined): void {
  if (!props.mine || !hash) return
  openEditMine(app.svc(), props.mine.codeSet, { id: props.mine.id, name: props.name }, prop, hash).catch((e: unknown) => { console.error('[trpg-assistant] 打开编辑器失败', e); toast.error(e instanceof Error ? e.message : '没能打开编辑器') })
}
/**
 * 我的库的包：行尾 ⋯ → 删除（所有类别同一个，书 / 冒险的正文由后端一起删）。先问一次；删完提示里能撤销（custom.undo，每条一步）。
 * 按作者编号删（导入来的条目没有 uniqueId 也能删）。
 */
const ROW_MENU = [{ key: 'delete', label: '删除', danger: true }]
/** 书 / 冒险一行的 ⋯：只有自制的删除（导出在阅读器页头 ⋯，P7-7 ⑥）。 */
async function onReaderMenu(r: { prop: string; name: string; hash?: string }, key: string): Promise<void> {
  if (key === 'delete') await removeRow(r.prop, r.hash, r.name)
}
async function removeRow(prop: string, hash: string | undefined, name: string): Promise<void> {
  const m = props.mine
  if (!m || !hash) return
  if (!(await askConfirm({ title: `删除「${name}」？`, message: '从这个包里删掉。删掉后可以在提示里撤销。', confirmLabel: '删除', cancelLabel: '先不了', danger: true }))) return
  try {
    const c = app.svc().backend.library.custom
    const r = await c.deleteEntries(m.codeSet, prop, [{ hash }], { pack: m.id })
    const reload = () => { void load(); void loadReaders() }
    reload()
    toast.push('undo', `已删除「${name}」`, { undo: async () => { for (const uid of r.uniqueIds) await c.undo(m.codeSet, prop, uid); reload() } })
  } catch (e) { console.error('[trpg-assistant] 删除没成功', e); toast.error(e instanceof Error ? e.message : '没删掉') }
}
</script>

<template>
  <div class="lib-mbody" data-testid="pack-page">
    <div class="lib-filter">
      <input v-model="q" class="trpg-input" type="search" :placeholder="mine ? '搜索这个包里的条目' : '搜索这本书里的条目'" :aria-label="mine ? '搜索这个包里的条目' : '搜索这本书里的条目'" data-autofocus />
      <button v-if="mine" class="trpg-btn trpg-btn--primary" type="button" data-testid="pack-new-entry" @click="openNewEntry(mine.codeSet, { id: mine.id, name })"><Icon name="plus" :size="16" />新建条目</button>
    </div>
    <div class="lib-pills" role="group" aria-label="类别">
      <button class="trpg-pill" type="button" :aria-pressed="cat === 'all'" @click="cat = 'all'">全部<small>{{ rows.length + readers.length + (mapListing?.rows.length ?? 0) }}</small></button>
      <button v-if="readers.length" class="trpg-pill" type="button" :aria-pressed="cat === 'book'" @click="cat = 'book'">书<small>{{ readers.length }}</small></button>
      <button v-if="mapPill" class="trpg-pill" type="button" :aria-pressed="cat === MAPCAT" data-testid="pill-map" @click="cat = MAPCAT">地图<small>{{ mapPill }}</small></button>
      <button v-for="p in pills" :key="p.prop" class="trpg-pill" type="button" :aria-pressed="cat === p.prop" @click="cat = p.prop">{{ categoryLabel(p.prop) }}<small>{{ p.n }}</small></button>
    </div>
    <ErrorBanner v-if="sortError && !failed" :text="`排序没有成功，先按原顺序显示：${sortError}`" what="排序" dismissible @dismiss="sortError = null" />
    <ErrorBanner v-if="readerError && !failed" :text="`书目没读出来：${readerError}`" what="读取书目" :actions="[{ label: '重试', run: loadReaders }]" />
    <template v-if="failed">
      <ErrorBanner :text="`这个包没读出来：${failed}`" what="读取这个包" :actions="[{ label: '重试', run: load }]" />
      <div class="lib-state"><h3>这个包暂时读不出来</h3><p class="lib-muted">点顶部提示里的【重试】再读一次。</p></div>
    </template>
    <div v-else-if="loading && !rows.length" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div>
    <div v-else ref="scrollEl" class="lib-mscroll">
      <PackMapTable v-if="cat === MAPCAT && mapListing" :listing="mapListing" :rows="mapMatched" :pack="packRef" @retry="loadMaps" @manage="openManage({ set, source, name, ...(kind ? { kind } : {}) })" />
      <div v-else-if="!filtered.length && !shownReaders.length && !shownMapRows.length" class="lib-state"><h3>{{ q ? '没有符合的' : packPending ? '刚存的条目正在整理' : '这个包里没有可显示的条目' }}</h3><p v-if="!q && packPending" class="lib-muted">整理完就出现在这里，一般十几秒。</p><button v-if="q" class="trpg-btn" type="button" @click="q = ''">清空筛选</button></div>
      <div v-else-if="cat === 'book'" class="lib-list" role="list">
        <div v-for="r in shownReaders" :key="`r${r.prop}:${r.id}`" :class="['lib-list__row', mine && 'lib-list__row--edit']" role="listitem" data-testid="book-row">
          <button class="lib-list__open" type="button" @click="openReader(r)"><span class="lib-name">{{ r.name }}</span><span class="trpg-badge">{{ r.prop === 'adventure' ? '冒险' : '书' }}</span></button>
          <button v-if="mine" class="trpg-icon-btn lib-end" type="button" :aria-label="`编辑 ${r.name}`" data-testid="book-edit" @click="edit(r.prop, r.hash)"><Icon name="pencil-simple" :size="18" /></button>
          <MoreMenu v-if="mine" :label="r.name" :items="ROW_MENU" @select="(key: string) => onReaderMenu(r, key)" />
        </div>
      </div>
      <div v-else-if="cat !== 'all' && cols.length" class="lib-tablewrap" data-testid="pack-table">
        <table class="lib-table">
          <thead>
            <tr>
              <th v-for="c in cols" :key="c.i" :aria-sort="c.sort && sortBy === c.sort ? (dir === 'asc' ? 'ascending' : 'descending') : undefined">
                <button v-if="c.sort" class="lib-th" type="button" :title="c.title ?? undefined" @click="sortOn(c.sort)">{{ c.text }}<Icon :name="sortBy === c.sort && dir === 'desc' ? 'sort-descending' : 'sort-ascending'" :size="14" :class="{ 'lib-sortable': sortBy !== c.sort }" /></button>
                <template v-else>{{ c.text }}</template>
              </th>
              <th class="lib-src">来源</th>
              <th v-if="mine" aria-label="编辑" />
            </tr>
          </thead>
          <tbody>
            <tr v-if="range.padTop" aria-hidden="true" class="lib-spacer" :style="{ height: `${range.padTop}px` }"><td :colspan="cols.length + 1" /></tr>
            <tr v-for="r in visible" :key="`${r.ref.prop}:${r.ref.hash}:${r.selection && 'docIdLocal' in r.selection ? r.selection.docIdLocal : ''}`" tabindex="0" :data-off="r.off" @click="openEntry(r.ref, r.name, r.selection)" @keydown.enter="openEntry(r.ref, r.name, r.selection)">
              <td v-for="c in cols" :key="c.i" :class="{ 'lib-name': c.i === nameCol }">{{ cellValue(r, c) }}</td>
              <td class="lib-src">{{ r.pack ?? abv ?? r.source ?? '' }}</td>
              <td v-if="mine" @click.stop><span class="lib-inline"><button class="trpg-icon-btn" type="button" :aria-label="`编辑 ${r.name}`" @click="edit(r.ref.prop, r.ref.hash)"><Icon name="pencil-simple" :size="16" /></button><MoreMenu :label="r.name" :items="ROW_MENU" @select="() => removeRow(r.ref.prop, r.ref.hash, r.name)" /></span></td>
            </tr>
            <tr v-if="range.padBottom" aria-hidden="true" class="lib-spacer" :style="{ height: `${range.padBottom}px` }"><td :colspan="cols.length + 1" /></tr>
          </tbody>
        </table>
      </div>
      <div v-else class="lib-list" role="list" :style="{ paddingTop: `${range.padTop}px`, paddingBottom: `${range.padBottom}px` }">
        <div v-for="r in shownReaders" :key="`r${r.prop}:${r.id}`" :class="['lib-list__row', mine && 'lib-list__row--edit']" role="listitem" data-testid="book-row">
          <button class="lib-list__open" type="button" @click="openReader(r)"><span class="lib-name">{{ r.name }}</span><span class="trpg-badge">{{ r.prop === 'adventure' ? '冒险' : '书' }}</span></button>
          <button v-if="mine" class="trpg-icon-btn lib-end" type="button" :aria-label="`编辑 ${r.name}`" data-testid="book-edit" @click="edit(r.prop, r.hash)"><Icon name="pencil-simple" :size="18" /></button>
          <MoreMenu v-if="mine" :label="r.name" :items="ROW_MENU" @select="(key: string) => onReaderMenu(r, key)" />
        </div>
        <button v-for="r in shownMapRows" :key="`map:${r.key}`" class="lib-list__row" type="button" role="listitem" data-testid="map-list-row" @click="openMapDetail({ ...r.map.ref, name: r.name, pack: packRef })">
          <span class="lib-name">{{ r.name }}</span><span class="trpg-badge">地图</span><span class="lib-src lib-end">{{ r.source }}</span>
        </button>
        <template v-if="mine">
          <div v-for="r in visible" :key="`${r.ref.prop}:${r.ref.hash}`" class="lib-list__row lib-list__row--edit" role="listitem" data-testid="mine-row">
            <button class="lib-list__open" type="button" :data-off="r.off" @click="openEntry(r.ref, r.name, r.selection)"><span class="lib-name">{{ r.name }}</span><span v-if="cat === 'all'" class="trpg-badge">{{ categoryLabel(r.prop) }}</span></button>
            <button class="trpg-icon-btn lib-end" type="button" :aria-label="`编辑 ${r.name}`" data-testid="mine-edit" @click="edit(r.ref.prop, r.ref.hash)"><Icon name="pencil-simple" :size="18" /></button>
            <MoreMenu :label="r.name" :items="ROW_MENU" @select="() => removeRow(r.ref.prop, r.ref.hash, r.name)" />
          </div>
        </template>
        <button v-for="r in mine ? [] : visible" :key="`${r.ref.prop}:${r.ref.hash}:${r.selection && 'docIdLocal' in r.selection ? r.selection.docIdLocal : ''}`" class="lib-list__row" type="button" role="listitem" :data-off="r.off" @click="openEntry(r.ref, r.name, r.selection)">
          <span class="lib-name">{{ r.name }}</span>
          <span v-if="cat === 'all'" class="trpg-badge">{{ categoryLabel(r.prop) }}</span>
          <span class="lib-src lib-end">{{ r.pack ?? abv ?? r.source ?? '' }}</span>
        </button>
      </div>
    </div>
    <ErrorBanner v-if="mapError" :text="`地图目录没读出来：${mapError}`" what="读取地图目录" :actions="[{ label: '重试', run: loadMaps }]" />
    <div class="lib-count">{{ loading ? '正在读取…' : cat === MAPCAT ? `共 ${mapMatched.length} 条` : `共 ${filtered.length + shownReaders.length + shownMapRows.length} 条` }}<span v-if="cat === MAPCAT" class="lib-end lib-faint" data-testid="map-scope">使用状态仅核对当前战役与已读地图库，不扫描其他存档</span><span v-if="packPending" class="lib-pending" data-testid="pack-pending"> · <Icon name="arrow-clockwise" :size="12" />整理中：刚存的条目整理完就出现在列表里</span></div>
  </div>
</template>
