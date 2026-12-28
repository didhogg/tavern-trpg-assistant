<script setup lang="ts">
// D09 页签④「从资料库选取」（设计 D09-4，2B-04）：按资料（书 / 冒险）→ 章节选图，多选，主图自动带玩家版，落点与页签② 同构，页签内一步 [确认导入]。
//   这里只交「要哪些、放哪儿」（libview/map-actions.ts importPicks → map.placeBook），整本、点名、补缺都是同一条；
//   列目录不取图，没有缩略图；取消 = 中断读取，0 写入；出错整批退回，保留勾选与落点可重试。
//   从【库】带预选进来（态 B）只显示预选那几张，[更改所选] 才展开完整选择。
import { againView, type Again, type AgainView } from '../../core/map/content/again'
import ImportAgainPage from './ImportAgainPage.vue'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { atlasesOf, scenesIn } from '../../core/map/atlas'
import { sameBook } from '../../core/map/book-origin'
import { emptyStateOf, matchRows, stateText, type MapListing, type MapRow } from '../../library/map-view'
import { brewSourceOf, officialSourceOf } from '../../library/sources'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useLibViewStore } from '../../stores/libview'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { useUiStore } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import { bookKey, importBlocker, importPicks, picksOf, NOT_GIVEN, loadPackListing, loadSetListing, type ImportOutcome, type MapPick } from '../libview/map-actions'
import { NAME_MAX } from './new-blank'
import type { AddIntent } from './import-flow'

const props = defineProps<{ intent: AddIntent }>()
const map = useMapStore()
const app = useAppStore()
const campaign = useCampaignStore()
const lib = useLibViewStore()
const modal = useModalStore()
const toast = useToastStore()
const ui = useUiStore()

const pre = computed(() => props.intent.library ?? null)
const blocker = computed(() => importBlocker())
const listing = shallowRef<MapListing | null>(null)
const loadError = ref('')
const expanded = ref(!pre.value)
const corpusChoice = ref('')
const chapterChoice = ref('__all__')
const q = ref('')
const picked = ref<Set<string>>(new Set())
const withPlayer = ref<Record<string, boolean>>({})
const phase = ref<'idle' | 'placing' | 'done'>('idle')
const failure = ref('')
const result = shallowRef<ImportOutcome | null>(null)
/** 这次导的都是整本：提示照整本的写法，写清缺什么。 */
const asWhole = ref(false)
const NEW = '__new__'
const TOP = '__top__'
const atlasChoice = ref(NEW)
/** 页面自己默认选的现成地图集（用户没改 = 不算指定）。 */
let defaultAtlas = ''
const newAtlasName = ref(pre.value?.atlasName ?? '')
const parentChoice = ref(TOP)
let ctl: AbortController | null = null

// ── 目录：从【库】带预选进来只读预选那几本的目录（库页刚读过，后端有缓存，秒开）；[更改所选] 或没有预选时才读整套已装资料
//   （算过的读后端缓存，没算过的第一次要几秒）。预选进来也用同一份目录找行，保证身份和主图 / 玩家版配对一致。
const fullLoading = ref(false)
let fullLoaded = false
async function loadFull(): Promise<void> {
  if (fullLoaded) return
  loadError.value = ''
  const codeSet = lib.campaignLib?.codeSet
  // 刷新后直接从地图页进来：本战役的资料库设置还在读（AddMapPage 打开时补读），读完由下面的 watch 再来；读不出来才报错
  if (!codeSet) { if (!lib.loading) loadError.value = lib.error ? `读取本战役的资料库设置失败：${lib.error}` : '还没有读到本战役的资料库'; return }
  fullLoading.value = true
  try {
    listing.value = await loadSetListing(map, [officialSourceOf(codeSet).id, brewSourceOf(codeSet).id])
    fullLoaded = true
  } catch (e) { console.error('[trpg-assistant] 读取资料库地图失败', e); loadError.value = e instanceof Error ? e.message : String(e) } finally { fullLoading.value = false }
}
async function loadPicked(): Promise<void> {
  loadError.value = ''
  try {
    const readers = (pre.value?.picks ?? []).map((p) => ({ set: p.set, prop: p.prop, id: p.corpus, name: p.corpusName }))
    listing.value = await loadPackListing(map, readers, () => undefined, () => true)
  } catch (e) { console.error('[trpg-assistant] 读取预选地图目录失败', e); loadError.value = e instanceof Error ? e.message : String(e) }
}
const load = (): Promise<void> => { if (!(pre.value && !expanded.value)) { fullLoaded = false; if (!lib.campaignLib && !lib.loading) void lib.load(app.svc(), campaign.owner?.ownerKey ?? null) } return pre.value && !expanded.value ? loadPicked() : loadFull() }
watch(expanded, (on) => {
  if (!on) return
  const first = pre.value?.picks[0]
  if (first && !corpusChoice.value) corpusChoice.value = corpusKey({ map: { ref: first } })
  void loadFull()
})
onMounted(async () => {
  await (pre.value ? loadPicked() : loadFull())
  if (pre.value?.whole) {
    const same = atlases.value.find((a) => a.name === defaultName.value) // 导过的再点一次：还放在那个同名地图集里
    if (same) atlasChoice.value = defaultAtlas = same._id
    await confirm(); return
  }
  if (pre.value) {
    for (const pick of pre.value.picks) for (const r of rowsOf(pick)) { picked.value.add(r.key); withPlayer.value[r.key] = true }
    picked.value = new Set(picked.value)
  }
})
// 资料库设置读出来（或读失败）后再来读目录；预选进来只读预选那几本，不等它
watch(() => [lib.campaignLib, lib.loading] as const, () => { if (!fullLoaded && !fullLoading.value && !(pre.value && !expanded.value)) void loadFull() })
onBeforeUnmount(() => ctl?.abort())

// 没有可选的图时按原因分开说（设计 D16-E 文案表）：资料没装 / 这本没下载 / 没整理完 / 读取失败 / 确无地图；列表有图但被筛光了才写「没有符合的地图」
const emptyView = computed(() => (listing.value ? emptyStateOf(listing.value, lib.officialMissing && !(pre.value && !expanded.value)) : null))
const emptyText = computed(() => (emptyView.value ? stateText(emptyView.value.state, emptyView.value.message) : null))
/** 「去下载 / 去重新安装」：回【库】的下载页（设计 D16-E：资料没装跳下载页；这本没下载 / 没整理完在这里没有具体的包可指，同样去下载页补装）。 */
function goDownload(): void { modal.closeThen(() => { ui.libraryTabRequest = 'download'; ui.go('library') }, true) }
const allRows = computed(() => listing.value?.rows ?? [])
const ofPick = (r: MapRow, p: { set: string; prop: string; corpus: string }): boolean => sameBook(r.map.ref, p)
const rowsOf = (pick: MapPick): MapRow[] => allRows.value.filter((r) => ofPick(r, pick) && pick.maps.includes(r.map.ref.map))
const corpusKey = (r: { map: { ref: { set: string; prop: string; corpus: string } } }): string => bookKey(r.map.ref)
const options = computed(() => {
  const m = new Map<string, { value: string; label: string; n: number }>()
  for (const r of allRows.value) { const k = corpusKey(r); const e = m.get(k) ?? { value: k, label: '', n: 0 }; e.n++; e.label = `${r.corpusName}（${r.map.ref.prop === 'adventure' ? '冒险' : '书'} · ${e.n} 图）`; m.set(k, e) }
  return [...m.values()]
})
watch(options, (o) => { if (!pre.value && !corpusChoice.value && o[0]) corpusChoice.value = o[0].value }, { immediate: true })
const chapterOptions = computed(() => {
  const seen = new Map<number, string>()
  for (const r of allRows.value) if (corpusKey(r) === corpusChoice.value && !seen.has(r.chapterIx)) seen.set(r.chapterIx, r.chapterName)
  return [{ value: '__all__', label: '全部章节' }, ...[...seen].sort((a, b) => a[0] - b[0]).map(([ix, name]) => ({ value: String(ix), label: name || '（无章节）' }))]
})
const chooserRows = computed(() => matchRows(allRows.value.filter((r) => corpusKey(r) === corpusChoice.value && (chapterChoice.value === '__all__' || String(r.chapterIx) === chapterChoice.value)), q.value))
const shownRows = computed(() => (expanded.value ? chooserRows.value : allRows.value.filter((r) => picked.value.has(r.key))))
const labelOf = (v: string, list: Array<{ value: string; label: string }>): string => list.find((o) => o.value === v)?.label ?? ''

const pickedRows = computed(() => allRows.value.filter((r) => picked.value.has(r.key)))
const count = computed(() => pickedRows.value.reduce((n, r) => n + 1 + (r.players.length && withPlayer.value[r.key] !== false ? r.players.length : 0), 0))
const playerCount = computed(() => pickedRows.value.reduce((n, r) => n + (r.players.length && withPlayer.value[r.key] !== false ? r.players.length : 0), 0))
/** 要整本的那几本：只认「全部章节、没有搜索」下点的全选；之后去掉哪张或哪份玩家版，就回到点名的几张。 */
const wholeBooks = ref<Set<string>>(new Set())
const notWhole = (r: MapRow): void => { if (wholeBooks.value.delete(corpusKey(r))) wholeBooks.value = new Set(wholeBooks.value) }
const toggle = (r: MapRow, on: boolean): void => { const next = new Set(picked.value); if (on) { next.add(r.key); withPlayer.value[r.key] ??= true } else { next.delete(r.key); notWhole(r) } picked.value = next }
const setPlayer = (r: MapRow, on: boolean): void => { withPlayer.value[r.key] = on; if (!on) notWhole(r) }
const allOn = computed(() => chooserRows.value.length > 0 && chooserRows.value.every((r) => picked.value.has(r.key)))
function toggleAll(on: boolean): void {
  const next = new Set(picked.value)
  for (const r of chooserRows.value) { if (on) { next.add(r.key); withPlayer.value[r.key] ??= true } else { next.delete(r.key); notWhole(r) } }
  picked.value = next
  if (on && chapterChoice.value === '__all__' && !q.value.trim() && chooserRows.value.every((r) => withPlayer.value[r.key] !== false)) wholeBooks.value = new Set([...wholeBooks.value, corpusChoice.value])
}

// ── 落点（和页签② 同一套：地图集 + 上级地图）
const atlases = computed(() => atlasesOf(map.mapView))
const defaultName = computed(() => (pre.value?.atlasName || options.value.find((o) => o.value === corpusChoice.value)?.label.replace(/（.*$/, '') || '资料库地图').slice(0, NAME_MAX))
const atlasOptions = computed(() => [{ value: NEW, label: `新建地图集「${(newAtlasName.value || defaultName.value)}」（默认）` }, ...atlases.value.map((a) => ({ value: a._id, label: a.name }))])
const inAtlas = computed(() => (atlasChoice.value === NEW ? [] : scenesIn(map.mapView, atlasChoice.value)))
const parentOptions = computed(() => [{ value: TOP, label: '放在集顶层（无上级）' }, ...inAtlas.value.map((s) => ({ value: s._id, label: s.name }))])
const atlasNameErr = computed(() => (atlasChoice.value === NEW && !(newAtlasName.value || defaultName.value).trim() ? '请填写地图集名称' : ''))

function picksOfSelection(only?: ImportOutcome['failed']): MapPick[] {
  // 整本：这本的全部图（含玩家版）；没带图的冒险也导，进来的是笔记
  if (pre.value?.whole && !only) return pre.value.picks.map((p) => {
    const seen = new Set<string>() // 同一张图片在两章各引一次的，作者只出一份
    const rows = allRows.value.filter((r) => ofPick(r, p) && !(r.map.urls[0] && seen.has(r.map.urls[0])) && !!seen.add(r.map.urls[0] ?? r.key))
    return { ...p, maps: rows.flatMap((r) => [r.map.ref.map, ...r.players.map((x) => x.ref.map)]) }
  })
  return picksOf(allRows.value, picked.value, withPlayer.value, wholeBooks.value, only)
}

/** 战役里已经有其中的图时换成问话页。 */
const asking = shallowRef<{ view: AgainView; title: string; only?: ImportOutcome['failed'] } | null>(null)
/** 上次导入用的选择：只给「重试失败项」接着用。 */
let chosen: Again | undefined
async function askAgain(only?: ImportOutcome['failed']): Promise<boolean> {
  const atlas = atlasChoice.value === NEW ? { name: (newAtlasName.value || defaultName.value).trim() } : { id: atlasChoice.value }
  const names = new Map(allRows.value.flatMap((r) => [[r.map.ref.map, r.name] as const, ...r.players.map((p) => [p.ref.map, r.name] as const)]))
  const got = await Promise.all(picksOfSelection(only).map((p) => map.bookAgain({ set: p.set, prop: p.prop, corpus: p.corpus, maps: p.maps, ...(p.whole ? { whole: true } : {}) }, names, atlas)))
  const hits = got.flatMap((x) => x.hits)
  if (!hits.length) return false
  asking.value = { view: againView(map.wholeMap, hits, got.reduce((n, x) => n + x.total, 0), { ...atlas, auto: atlasChoice.value === defaultAtlas }), title: defaultName.value, ...(only ? { only } : {}) }
  return true
}
function answer(again: Again): void { const only = asking.value?.only; asking.value = null; void confirm(only, again) }
async function confirm(only?: ImportOutcome['failed'], again?: Again): Promise<void> {
  if (blocker.value || phase.value === 'placing') return
  const offer = map.beforeImport()
  if (pre.value?.whole && loadError.value) return
  failure.value = ''
  if (!only && !again) try { if (await askAgain()) return } catch (e) { failure.value = e instanceof Error ? e.message : String(e); return }
  chosen = again
  phase.value = 'placing'
  ctl = new AbortController()
  try {
    const atlas = atlasChoice.value === NEW ? { name: (newAtlasName.value || defaultName.value).trim() } : { id: atlasChoice.value }
    const target = { atlas: result.value?.atlasId && only ? { id: result.value.atlasId } : atlas, parent: atlasChoice.value === NEW || parentChoice.value === TOP ? null : parentChoice.value, ...(chosen ? { again: chosen, auto: atlasChoice.value === defaultAtlas } : {}) }
    const picks = picksOfSelection(only), whole = picks.length > 0 && picks.every((p) => p.whole)
    asWhole.value = whole
    const out = await importPicks(map, picks, target, ctl.signal)
    const prev = result.value
    result.value = only && prev ? { ...out, landed: prev.landed + out.landed, firstScene: prev.firstScene ?? out.firstScene, atlasId: prev.atlasId ?? out.atlasId } : out
    if (out.landed === 0 && !out.notes && out.failed.length && !(whole && !out.failed.some((f) => f.reason !== NOT_GIVEN))) { failure.value = out.failed[0]!.reason; phase.value = 'idle'; return }
    phase.value = 'done'
    // 整本：正文进来了就算导完，没进来的图写在提示里（再点一次会补）
    if (!out.failed.length || whole) finish(result.value, offer)
  } catch (e) {
    if (ctl.signal.aborted) { phase.value = 'idle'; return }
    console.error('[trpg-assistant] 从资料库导入没成功', e)
    failure.value = e instanceof Error ? e.message : String(e)
    phase.value = 'idle'
  }
}
/** 完成：从【库】来的回原位并给轻提示（带「去看地图」）；从地图页来的直接打开第一张新地图。 */
/** 整本导完说清楚：进来了什么、哪些没取到。 */
function summary(out: ImportOutcome): string {
  const lost = out.failed.map((f) => allRows.value.find((r) => ofPick(r, f.pick) && (r.map.ref.map === f.map || r.players.some((p) => p.ref.map === f.map)))?.name).filter((x): x is string => !!x)
  // 没标题的图，作者拿网址里的文件名当名字：还原成人看的字
  const names = [...new Set(lost.map((x) => { try { return decodeURIComponent(x) } catch { return x } }))]
  const said = [...(names.length ? [`${names.length} 张图没导进来（${names.slice(0, 5).join('、')}${names.length > 5 ? ' 等' : ''}），可以再导一次`] : []), ...out.problems.filter((p) => /没取|没补上|还是没取到|补上了|对不上|没有自动放|读不懂|量不到|书目里|没成功|没给出/.test(p) && !(names.length && /量不到/.test(p)))]
  if (!out.landed && !out.notes) return [out.failed.length || out.problems.some((p) => /没取到|没补上/.test(p)) ? '这次没有新东西进来' : '这次没有新东西进来', ...said].join('；')
  return [`已导入：${[...(out.scenes ? [`${out.scenes} 张图`] : []), ...(out.notes ? [`${out.notes} 篇笔记`] : [])].join('、') || '缺的部分已补上'}`, ...(out.walls || out.lights ? ['另存下墙和灯，现在还不画'] : []), ...said].join('；')
}
function finish(out: ImportOutcome, offer?: ReturnType<typeof map.beforeImport>): void {
  const first = out.firstScene
  // 玩家版并在主图上，不另算张数；笔记几篇、哪些没取到和整本导一样写
  const extra = [...(out.notes ? [`${out.notes} 篇笔记`] : []), ...out.problems.filter((p) => /没取|没补上|还是没取到|补上了|对不上|没有自动放|读不懂|量不到|书目里|没成功|没给出/.test(p))]
  const msg = asWhole.value ? summary(out) : [pickedRows.value.length === 1 ? `已导入「${pickedRows.value[0]!.name}」到当前战役` : `已导入 ${out.scenes} 张地图到「${(newAtlasName.value || defaultName.value).trim()}」`, ...extra].join('；')
  const goMap = (): void => { modal.close(true); ui.go('map'); if (first) void map.open(first) }
  const see = first ? [{ label: '查看已导入地图', run: goMap }] : []
  if (pre.value?.from === 'library' && modal.depth > 1) modal.pop()
  else { modal.close(true); if (first) void map.open(first) }
  if (offer && out.changed) offer(msg, pre.value?.from === 'library' ? see : [])
  else if (pre.value?.from === 'library' || asWhole.value) toast.push('success', msg, { actions: see, ms: 6000 })
}
function cancel(): void { ctl?.abort(); if (modal.depth > 1) modal.pop(); else modal.close(true) }
function retryFailed(): void { if (result.value) void confirm(result.value.failed, chosen) }
async function reload(): Promise<void> { await load(); if (!loadError.value) await confirm() }
const gotoImported = (): void => { if (result.value) finish(result.value) }
const step = computed(() => map.importStep)
function stop(): void { ctl?.abort(); cancel() }
</script>

<template>
  <div class="mn-importlib" data-testid="map-add-library">
    <ImportAgainPage v-if="asking" :view="asking.view" :title="asking.title" @go="answer" @back="asking = null" />
    <div v-show="!asking" class="mn-again-rest">
    <template v-if="phase === 'done' && result && result.failed.length">
      <div class="lib-banner lib-banner--warn" data-testid="lib-import-result"><Icon name="warning" :size="16" /><span>已导入 {{ result.landed }} 张地图，{{ result.failed.length }} 张未能导入</span></div>
      <ul class="mn-importlib__fail"><li v-for="f in result.failed" :key="`${f.pick.corpus}:${f.map}`">{{ f.pick.corpusName }} · {{ f.map.replace('href:', '') }}：{{ f.reason }}</li></ul>
      <div class="mn-importlib__foot"><button class="trpg-btn" type="button" @click="cancel">返回原处</button><button class="trpg-btn" type="button" data-testid="lib-retry" @click="retryFailed">重试失败项</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="!result.landed" @click="gotoImported">查看已导入地图</button></div>
    </template>
    <template v-else-if="pre?.whole && (failure || loadError || blocker)">
      <div class="lib-banner lib-banner--warn" data-testid="lib-import-error"><Icon name="warning" :size="16" /><span>{{ blocker ?? (failure || `读取资料库失败：${loadError}`) }}</span></div>
      <div class="mn-importlib__foot"><button class="trpg-btn" type="button" data-testid="lib-cancel" @click="cancel">取消</button><button class="trpg-btn trpg-btn--primary" type="button" data-testid="lib-retry" :disabled="!!blocker || phase === 'placing'" @click="loadError ? reload() : confirm()">重试</button></div>
    </template>
    <template v-else-if="pre?.whole">
      <div class="mn-import__busy" role="status" data-testid="lib-whole-busy"><Icon name="circle-notch" :size="16" class="mn-spin" /><span>{{ step ? `${step.step}（${step.done}/${step.total}）` : '正在读这本书…' }}</span></div>
      <div class="mn-importlib__foot"><button class="trpg-btn" type="button" data-testid="lib-stop" @click="stop">停止</button></div>
    </template>
    <template v-else>
      <div v-if="blocker" class="lib-banner" data-testid="lib-import-blocked"><Icon name="info" :size="16" /><span>{{ blocker }}</span></div>
      <div v-if="loadError" class="lib-banner lib-banner--warn"><Icon name="warning" :size="16" /><span>读取资料库地图失败：{{ loadError }}</span><button class="trpg-btn" type="button" @click="load">重试</button></div>
      <div v-if="!listing && !loadError" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div>
      <template v-else-if="listing">
        <div v-if="pre && !expanded" class="lib-banner" data-testid="lib-preselected"><Icon name="info" :size="16" /><span>已预选 {{ pickedRows.length }} 张地图{{ playerCount ? `（含 ${playerCount} 份玩家版）` : '' }}</span><button class="trpg-btn" type="button" data-testid="lib-change" @click="expanded = true">更改所选</button></div>
        <div v-if="expanded && fullLoading" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /></div>
        <div v-if="expanded" class="mn-importlib__filters">
          <SelectField v-model="corpusChoice" label="资料" :options="options" :selected-label="labelOf(corpusChoice, options)" data-testid="lib-corpus" />
          <SelectField v-model="chapterChoice" label="章节" :options="chapterOptions" :selected-label="labelOf(chapterChoice, chapterOptions)" data-testid="lib-chapter" />
          <input v-model="q" class="trpg-input" type="search" placeholder="搜图名…" aria-label="搜图名" />
        </div>
        <div v-if="expanded" class="mn-importlib__all"><label><input type="checkbox" :checked="allOn" @change="toggleAll(($event.target as HTMLInputElement).checked)" /> 全选当前（{{ chooserRows.length }}）</label><span class="lib-muted">已选 {{ pickedRows.length }} 张{{ playerCount ? `（含 ${playerCount} 份玩家版）` : '' }}</span></div>
        <div v-if="listing.problems.length && expanded" class="lib-muted" data-testid="lib-problems">有 {{ listing.problems.length }} 本资料的地图目录未能读取，没有列在这里。</div>
        <div class="mn-importlib__list" role="list">
          <div v-for="r in shownRows" :key="r.key" class="mn-importlib__row" role="listitem" data-testid="lib-row">
            <label><input type="checkbox" :checked="picked.has(r.key)" :data-testid="`lib-pick-${r.map.ref.map}`" @change="toggle(r, ($event.target as HTMLInputElement).checked)" /> <span class="mn-importlib__name">{{ r.name }}</span><span v-if="r.orphanPlayer" class="trpg-badge">玩家版</span></label>
            <small class="lib-muted">{{ r.chapterName }}{{ r.regions ? ` · ${r.regions} 区块` : '' }}{{ r.players.length ? ' · 含玩家版' : '' }}</small>
            <label v-if="r.players.length && picked.has(r.key)" class="mn-importlib__player"><input type="checkbox" :checked="withPlayer[r.key] !== false" @change="setPlayer(r, ($event.target as HTMLInputElement).checked)" /> 同时导入玩家版（{{ r.name }} · 玩家版）</label>
          </div>
          <div v-if="!shownRows.length" class="lib-state" data-testid="lib-state" :data-state="emptyView?.state ?? 'filtered'">
            <template v-if="emptyText">
              <h3>{{ emptyText.title }}</h3><p class="lib-muted">{{ emptyText.body }}</p>
              <button v-if="emptyText.action === 'retry'" class="trpg-btn" type="button" data-testid="lib-state-retry" @click="load"><Icon name="arrow-clockwise" :size="14" />重试</button>
              <button v-else-if="emptyText.action" class="trpg-btn" type="button" data-testid="lib-state-go" @click="goDownload">{{ emptyText.action === 'download' ? '去下载' : '去重新安装' }}</button>
            </template>
            <h3 v-else>没有符合的地图</h3>
          </div>
        </div>
        <div class="mn-importlib__target">
          <SelectField v-model="atlasChoice" label="放到地图集" :options="atlasOptions" :selected-label="labelOf(atlasChoice, atlasOptions)" data-testid="lib-atlas" />
          <input v-if="atlasChoice === NEW" v-model="newAtlasName" class="trpg-input" type="text" :maxlength="NAME_MAX" :placeholder="defaultName" aria-label="新地图集的名称" data-testid="lib-atlas-name" />
          <span v-if="atlasNameErr" class="trpg-field__err"><Icon name="warning" :size="14" />{{ atlasNameErr }}</span>
          <SelectField v-model="parentChoice" label="上级地图" :options="parentOptions" :selected-label="labelOf(parentChoice, parentOptions) || '放在集顶层（无上级）'" :disabled="atlasChoice === NEW || !inAtlas.length" data-testid="lib-parent" />
        </div>
        <div v-if="failure" class="lib-banner lib-banner--warn" data-testid="lib-import-error"><Icon name="warning" :size="16" /><span>{{ failure }}</span></div>
        <div class="mn-importlib__foot"><button class="trpg-btn" type="button" data-testid="lib-cancel" @click="cancel">取消</button><button class="trpg-btn trpg-btn--primary" type="button" data-testid="lib-confirm" :disabled="!!blocker || (!count && !pre?.whole) || !!atlasNameErr || phase === 'placing'" :title="blocker ?? undefined" @click="confirm()">{{ phase === 'placing' ? '正在导入…' : `确认导入（${count} 张）` }}</button></div>
      </template>
    </template>
    </div>
  </div>
</template>
