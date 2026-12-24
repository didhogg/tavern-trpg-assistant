<script setup lang="ts">
import AiEye from '../ai/AiEye.vue'
import { entryNodeId } from '../../ai/pool'
import ErrorBanner from './ErrorBanner.vue'
import { computed, onMounted, provide, ref, shallowRef, watch } from 'vue'
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import { chooseEntry, type EntryRef, type EntrySelection } from '../../library/scopes'
import type { ScopedDetail } from '../../library/scoped'
import type { AuthorLine } from '../../library/runtime/frame/field-commands'
import type { AuthorMarkup } from '../../library/runtime/frame/author-markup'
import { getSource } from '../../library/sources'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useLibViewStore } from '../../stores/libview'
import { useMapStore } from '../../stores/map'
import { DICE_SOURCE } from '../../stores/library-dice'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import Switch from '../kit/Switch.vue'
import ClassView from './ClassView.vue'
import { byLevel, flattenFeatures } from './class-data'
import EntryBody from './EntryBody.vue'
import EntryVersions from './EntryVersions.vue'
import MissingEntry from './MissingEntry.vue'
import ReinstallBlock from './ReinstallBlock.vue'
import { ownerByPack, ownerFromOpenPack } from './reinstall'
import FeatureLevels from './FeatureLevels.vue'
import { authorName, nameOf as itemName } from './pack-data'
import { entryPageKey, useEntryLangStore } from '../../stores/entrylang'
import EntryAssociations from './EntryAssociations.vue'
import ObjectNotesStrip from '../map-next/notes/ObjectNotesStrip.vue'
import AddRelated from '../map-next/related/AddRelated.vue'
import RelatedView from '../map-next/related/RelatedView.vue'
import { useLinks } from '../map-next/related/use-links'
import LegendaryCreatures from './LegendaryCreatures.vue'
import EntryImageRow from './EntryImageRow.vue'
import { sourceKey, type AssetCard } from '../../core/assets/records'
import { peopleProp } from '../../rules/kernel/card-types'
import AuthorFragment from './author-fragment'
import { ROLE_LABEL, type EntryImage, type EntryImageList } from '../../library/entry-images'
import CopyEntryPage from './CopyEntryPage.vue'
import EntryOverridesPage from './EntryOverridesPage.vue'
import { openMineById } from './mine-actions'
import { openEditMine, openHouseEditor } from './edit-flow'
import { packTitle, sideOf } from './mine'
import { useLibraryExport } from './export-menu'

/** 条目详情壳（U1b）：弹窗里的一页。在 sheet 弹窗里前进；‹ 返回由宿主给。 */
// bodyOnly：嵌在别处原地看原文（人物行动页展开一行）——只要正文，不带本战役开关、编辑、分页这些库页的操作
const props = defineProps<{ entryRef: EntryRef; selection?: EntrySelection; pageKey?: string; bodyOnly?: boolean }>()
const app = useAppStore()
const lib = useLibViewStore()
const campaign = useCampaignStore(), map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const { menu: exportItem, run: exportJson } = useLibraryExport('导出这个条目')

/** 这一条在【我的库】的哪个包里（✎ 直接编辑）；不是就 null。 */
const mineOf = computed(() => {
  const doc = detail.value?.docIdLocal
  const pair = doc ? lib.pairs?.find((p) => p.zh?.docIdLocal === doc || p.en?.docIdLocal === doc) : null
  if (!pair) return null
  const cs = pair.en?.docIdLocal === doc ? 'en' : 'cn'
  return { codeSet: cs, pack: { id: pair.id, name: packTitle(sideOf(pair, cs)) } }
})
function editThis(): void {
  const m = mineOf.value, d = detail.value
  if (!d) return
  // 官方 / 下载的条目：改成房规（P5.5 u7-13），原件不动
  if (!m) {
    if (!lib.campaignLib) return
    openHouseEditor(app.svc(), lib.campaignLib, { ref: d.ref, item: d.item, base: d.base }, () => void load()).catch((e: unknown) => { console.error('[trpg-assistant] 打开房规编辑失败', e); toast.error(e instanceof Error ? e.message : '没能打开编辑器') })
    return
  }
  openEditMine(app.svc(), m.codeSet, m.pack, d.ref.prop, d.ref.hash).catch((e: unknown) => { console.error('[trpg-assistant] 打开编辑器失败', e); toast.error(e instanceof Error ? e.message : '没能打开编辑器') })
}

/** 版本管理（条目 ⋯ 里的「管理」和【版本】标签里的按钮同一个页）。 */
function openVersionManage(): void {
  const d = detail.value
  if (!d) return
  modal.push({ key: `ovr:${props.pageKey ?? d.ref.hash}`, title: '版本管理', component: EntryOverridesPage, variant: 'sheet', props: { entryRef: d.ref, name: itemName(d.item) }, onLeave: () => void load() })
}

/** 条目 ⋯：复制成我的（P5.5 u7-6，单条进选的包）。 */
function onEntryMenu(key: string): void {
  const d = detail.value
  if (!d) return
  if (key === 'export') {
    const c = lib.campaignLib
    if (!c) { toast.error('库还没准备好，请重新打开这个条目'); return }
    const selection = d.docIdLocal ? { docIdLocal: d.docIdLocal } : props.selection
    const target = { kind: 'entry' as const, campaign: c, ref: props.entryRef, selection }
    void authorName(app.svc(), codeSet.value, d.ref.prop, d.item).then((name) => exportJson(target, name))
    return
  }
  if (key === 'manage') { openVersionManage(); return }
  if (key !== 'copy') return
  modal.push({ key: `copy:${props.pageKey ?? d.ref.hash}`, title: '复制成我的', component: CopyEntryPage, variant: 'sheet', props: { entryRef: d.ref, name: itemName(d.item), onDone: (id: string, cs: string) => void openMineById(app.svc(), id, cs) } })
}

type State = { kind: 'loading' } | { kind: 'ok'; d: ScopedDetail } | { kind: 'none' } | { kind: 'error'; message: string }
const state = shallowRef<State>({ kind: 'loading' })
const detail = computed(() => state.value.kind === 'ok' ? state.value.d : null)
// 页里的骰子点了交给骰盘时，说明写上这是哪一条（P7-12）
provide(DICE_SOURCE, computed(() => (detail.value ? itemName(detail.value.item) : '')))
const tab = ref('body')
/** 这一条在本战役里的笔记和关联都挂在它身上。 */
const holder = computed(() => ({ kind: 'entry' as const, set: props.entryRef.set, prop: props.entryRef.prop, hash: props.entryRef.hash }))
/** 点开过【关联】才算（要认全部笔记里的标签），点开以后页签上才有数。 */
const relatedOn = ref(false)
watch(tab, (t) => { if (t === 'related') relatedOn.value = true })
const links = useLinks(() => holder.value, () => relatedOn.value && !!campaign.owner)
const tabs = [['body', '正文'], ['background', '背景'], ['images', '图片'], ['related', '关联'], ['versions', '版本']] as const
const enabled = ref(true)
/** 中 / En 切换：只是同一个来源的另一种语言版本（作者的配对）；对不上就灰掉。 */
const langs = useEntryLangStore()
// 后端给的「为什么没有另一种语言」→ 标题栏切换按钮的悬停说明
const WHY: Record<string, string> = {
  'not-installed': '另一种语言的资料还没装', 'not-paired': '作者没给这一条配另一种语言', 'not-found': '另一种语言里找不到这一条',
  'pack-unpaired': '这个包没有配对的另一种语言包', 'structure-differs': '两种语言的包结构不一样，对不上', 'no-english-name': '这条自制条目没写英文名（ENG_name），对不上',
  'no-counterpart': '另一种语言里没有这一条', 'not-official': '另一种语言里没有这一条',
}
async function loadCounterpart(d: ScopedDetail): Promise<void> {
  langs.set(props.entryRef, { other: null, reason: null, loading: true }, props.selection)
  try {
    const cp = await app.svc().backend.library.counterparts.counterpart(d.ref, { docIdLocal: d.docIdLocal })
    langs.set(props.entryRef, { other: cp.status === 'found' ? cp.refs[0] : null, reason: cp.status === 'ambiguous' ? '另一种语言里有好几条对得上，没法确定是哪一条' : cp.reason ? WHY[cp.reason] ?? '另一种语言里没有这一条' : null, loading: false }, props.selection)
  } catch (e) {
    console.error('[trpg-assistant] 读取另一种语言失败', e)
    langs.set(props.entryRef, { other: null, reason: '这次没查出另一种语言（出错了，重新打开这一条再试）', loading: false }, props.selection)
  }
}
const codeSet = computed(() => getSource(props.entryRef.set).codeSet)
const sourceLine = ref('')
/** 种族页：亚种直接全部列出（R94）；亚种在作者数据里是带 raceName 的独立条目。 */
/** 作者函数翻译的摘要行（法术的成分 / 持续时间、神祇的阵营、职业的熟练…，B-36）与职业每级熟练加值。 */
const authorLines = shallowRef<AuthorLine[]>([])
const authorPb = ref<string[] | null>(null)
const subraces = ref<Array<{ name: string; entries: unknown; ref: EntryRef }>>([])
/**
 * 整条正文的作者渲染（P5-5 §11.5）：每类由哪些部分组成、怎么画都照作者（含怪物的传奇动作 / 巢穴 / 区域效应、表格的掷骰范围）。
 * pending = 还在画；null = 作者这一类没有整条渲染（职业 / 子职用自己的页面），退回下面的通用正文。
 */
const entity = shallowRef<AuthorMarkup | null | 'pending'>('pending')
const OWN_VIEWS = new Set(['class', 'subclass'])
async function loadEntity(item: unknown): Promise<void> {
  entity.value = 'pending'
  if (OWN_VIEWS.has(props.entryRef.prop)) { entity.value = null; return }
  try {
    entity.value = await (await app.svc().backend.library.service.frameOf(codeSet.value)).call('renderEntity', props.entryRef.prop, JSON.parse(JSON.stringify(item)))
  } catch (e) {
    console.warn('[trpg-assistant] 作者没能画出这一条，用通用正文显示', e)
    entity.value = null
  }
}
/** 条目的作者图按角色分组（后端 images.ofEntry：棋子图 = 作者的 getTokenUrl，三种情况分开；条目页和素材库读同一份，这里不判来源）。 */
const imageList = ref<EntryImageList | null>(null)
async function loadImages(d: { item: unknown; fluff?: unknown }): Promise<void> {
  imageList.value = null
  try { imageList.value = await app.svc().backend.library.images.ofEntry({ set: props.entryRef.set, codeSet: codeSet.value, prop: props.entryRef.prop, entry: props.entryRef.hash, item: d.item, fluff: d.fluff as { entries?: unknown; images?: unknown } | null }) } catch (e) { console.warn('[trpg-assistant] 整理条目图片失败', e) }
}
/** 已存过的卡（同一张图按来源身份判：资料库 = 来源身份 + 条目编号 + 作者给的图片路径），行尾小字「已存」。 */
const savedCards = ref<AssetCard[]>([])
async function refreshSaved(): Promise<void> { try { savedCards.value = (await app.svc().assetCenter.store.all()).filter((c) => c.source.kind === 'library') } catch (e) { console.warn('[trpg-assistant] 读取已存素材失败', e) } }
const savedOf = (im: EntryImage): AssetCard[] => savedCards.value.filter((c) => c.source.kind === 'library' && sourceKey(c.source) === sourceKey({ kind: 'library', set: props.entryRef.set, prop: props.entryRef.prop, entry: props.entryRef.hash, href: (im.href ?? '') as never, role: im.role, candidates: [] }))
/** 条目是怪物（棋子 / 头像默认分类预填「敌人」）及它的生物类型（作者数据里 type 的写法：字符串，或 { type }）。 */
const isEnemy = computed(() => props.entryRef.prop === (lib.campaignLib ? peopleProp(lib.campaignLib.rule) : 'monster'))
const creatureType = computed(() => { const t = (state.value.kind === 'ok' ? (state.value.d.item as { type?: unknown }).type : undefined); const v = typeof t === 'string' ? t : t && typeof t === 'object' && typeof (t as { type?: unknown }).type === 'string' ? (t as { type: string }).type : undefined; return v })
onMounted(() => void refreshSaved())
async function loadExtras(item: unknown): Promise<void> {
  const s = app.svc().backend.library
  subraces.value = []
  authorLines.value = []
  authorPb.value = null
  try {
    const af = await (await s.service.frameOf(codeSet.value)).call('authorFields', props.entryRef.prop, JSON.parse(JSON.stringify(item)))
    authorLines.value = af.lines
    authorPb.value = af.pb
    const c = lib.campaignLib
    const me = item as { name?: string; source?: string; raceName?: string } | null
    if (props.entryRef.prop === 'race' && c && me && !me.raceName) {
      const all = await s.scoped.query({ ...c, codeSet: codeSet.value }, 'race', { source: me.source, mode: 'browse', packDocIdLocal: detail.value?.docIdLocal })
      subraces.value = all.filter((r) => {
        const race = r.item as { raceName?: string; raceSource?: string }
        return race.raceName === me.name && (race.raceSource ?? r.source) === me.source
      }).map((r) => ({ name: itemName(r.item), entries: (r.item as { entries?: unknown }).entries ?? null, ref: r.ref }))
    }
  } catch (e) { console.error('[trpg-assistant] 读取职业字段 / 亚种失败', e) }
}
/** 来源行：书的全名（作者的 sourceNames）+ 页码；名字取不到就退回来源缩写。 */
async function sourceText(item: unknown, source: string | null): Promise<string> {
  if (!source) return ''
  let name = source
  try { name = (await (await app.svc().backend.library.service.frameOf(codeSet.value)).call('sourceNames', [source]))[source]?.full ?? source } catch (e) { console.error('[trpg-assistant] 读取书名失败', e) }
  const page = (item as { page?: unknown } | null)?.page
  return `${name}${typeof page === 'number' ? ` · 第 ${page} 页` : ''} · ${source}`
}

async function load(): Promise<void> {
  state.value = { kind: 'loading' }
  const s = app.svc()
  const c = lib.campaignLib
  if (!c) { state.value = { kind: 'error', message: '还没有读取库设置' }; return }
  try {
    const d = await s.backend.library.scoped.detail(c, props.entryRef, { browse: true, selection: props.selection })
    if (!d || 'hidden' in d) {
      state.value = { kind: 'none' }
      return
    }
    sourceLine.value = ''
    state.value = { kind: 'ok', d }
    enabled.value = !d.closed
    // 后端说这一条还在整理（存完立刻发布、后台停手一会儿（BREW_QUIET_MS）才解析，§14）：整理完重读一次。只在这一处等，别的地方不用各自等（C2）
    if (d.pending) void s.backend.library.brewQueue.settled().then(() => { if (state.value.kind === 'ok' && state.value.d === d) void load() })
    void loadExtras(d.item)
    void loadEntity(d.item)
    void loadImages(d)
    void loadCounterpart(d)
    sourceLine.value = await sourceText(d.item, d.source)
    const name = await authorName(app.svc(), codeSet.value, props.entryRef.prop, d.item)
    modal.setTitle(props.pageKey ?? entryPageKey(props.entryRef, props.selection), props.entryRef.prop === 'legendaryGroup' ? `${name} · 传奇组` : name)
  } catch (e) {
    console.error('[trpg-assistant] 读取条目失败', e)
    state.value = { kind: 'error', message: e instanceof Error ? e.message : String(e) }
  }
}
onMounted(() => void load())

/** 作者画不出来时的退路：条目自己的 entries。 */
const plainEntries = computed(() => (detail.value?.item as { entries?: unknown } | null)?.entries ?? null)
// 缺数据时这一条归哪个包（自制按包编号；从包列表点进来的按栈底的包），给【重新下载这个包】（P5-5 §11.2）
const packOwner = computed(() => (props.selection && 'docIdLocal' in props.selection ? ownerByPack(props.selection.docIdLocal) : null) ?? ownerFromOpenPack(props.pageKey))
const fluff = computed(() => detail.value?.fluff as { entries?: unknown[]; images?: unknown[] } | null)
const hasImages = computed(() => !!imageList.value?.images.length)

async function setEnabled(next: boolean): Promise<void> {
  const owner = campaign.owner?.ownerKey
  if (!owner || !lib.bound) return
  const ks = app.svc().backend.kernelSave
  const cur = await ks.libraryOf(owner)
  await ks.setLibrary(owner, { ...cur, ...chooseEntry(cur, detail.value?.ref ?? props.entryRef, next) })
  enabled.value = next
  toast.success(next ? '已在本战役启用这一条' : '已在本战役停用这一条')
}
</script>

<template>
  <div class="lib-mbody" data-testid="entry-page">
    <div v-if="state.kind === 'loading'" class="lib-skel" aria-busy="true"><i style="width:55%;height:22px" /><i /><i style="width:90%" /><i style="width:70%" /></div>
    <ReinstallBlock v-else-if="state.kind === 'none' && packOwner" :owner="packOwner" title="这个包里缺了这一条" @done="load" />
    <MissingEntry v-else-if="state.kind === 'none'" :entry-ref="entryRef" @retry="load" />
    <ReinstallBlock v-else-if="state.kind === 'error' && packOwner" :owner="packOwner" title="这一条读不出来" :detail="state.message" @done="load" />
    <template v-else-if="state.kind === 'error'">
      <ErrorBanner :text="`这一条没读出来：${state.message}`" what="读取这一条" :actions="[{ label: '重试', run: load }]" />
      <div class="lib-state"><h3>这一条暂时读不出来</h3><p class="lib-muted">点顶部提示里的【重试】再读一次。</p></div>
    </template>
    <template v-else>
      <div v-if="!bodyOnly" class="lib-dtools">
        <span class="trpg-switch-wrap"><Switch :model-value="enabled" label="本战役启用这一条" :disabled="!lib.bound" @update:model-value="setEnabled" /><span>本战役启用</span></span>
        <span class="lib-end">
          <AiEye v-if="detail" :target="entryNodeId(detail.ref)" :name="itemName(detail.item)" />
          <button class="trpg-icon-btn" type="button" :aria-label="mineOf ? '编辑这一条' : '改成房规（原件不动）'" :title="mineOf ? '编辑这一条' : '改成房规（原件不动）'" data-testid="entry-edit" @click="editThis"><Icon name="pencil-simple" :size="18" /></button>
          <MoreMenu label="这一条" :items="[{ key: 'copy', label: '复制成我的' }, { key: 'manage', label: '版本管理' }, exportItem]" @select="onEntryMenu" />
        </span>
      </div>
      <!-- 战役里对这一条资料的批注和关联（笔记在顶部一条，关联在下面的「关联」页签；只存在当前战役；缺书时按原身份保留，不按同名认领；原资料不改） -->
      <ObjectNotesStrip v-if="!bodyOnly && state.kind === 'ok'" :holder="holder" :title="itemName(state.d.item)" />
      <TabsRoot v-model="tab" class="lib-entrytabs">
        <TabsList v-if="!bodyOnly" class="lib-pills lib-entrytabs__list" aria-label="条目内容">
          <TabsTrigger v-for="[value, label] in tabs" :key="value" :value="value" class="trpg-pill">{{ label }}<template v-if="value === 'related' && campaign.owner && links.count.value"> {{ links.count.value }}</template></TabsTrigger>
          <span v-if="tab === 'related' && campaign.owner && !map.readOnly" class="lib-entrytabs__add"><AddRelated :holder="holder" :block="links.block.value" :title="state.kind === 'ok' ? itemName(state.d.item) : undefined" /></span>
        </TabsList>
        <TabsContent value="body" class="lib-mscroll">
          <div class="lib-dbody">
            <div v-if="state.d.pending" class="lib-banner" data-testid="entry-pending"><span class="lib-pending"><Icon name="arrow-clockwise" :size="12" />更新中</span><span>刚改的内容还在后台整理，整理完这里自动换成新的。</span></div>
            <div v-if="state.d.closed" class="lib-banner"><span>这本书在本战役里是关着的，内容照常可以看。</span></div>
            <div class="lib-srcline">{{ sourceLine || '未知来源' }}</div>
            <LegendaryCreatures v-if="entryRef.prop === 'legendaryGroup'" :detail="state.d" />
            <div v-if="entity === 'pending'" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div>
            <!-- 作者整条渲染（§11.5）：数值块、正文、传奇组、表格都照作者 -->
            <AuthorFragment v-else-if="entity" :markup="entity" :code-set="codeSet" class="lib-entity" data-testid="entry-author" />
            <ClassView v-else-if="entryRef.prop === 'class'" :item="state.d.item" :entry-ref="state.d.ref" :code-set="codeSet" :doc-id-local="state.d.docIdLocal" :author-lines="authorLines" :pb="authorPb" />
            <FeatureLevels v-else-if="entryRef.prop === 'subclass'" :levels="byLevel(flattenFeatures((state.d.item as { subclassFeatures?: unknown }).subclassFeatures))" :code-set="codeSet" :open-upto="3" />
            <!-- 作者也画不出来：条目自己的正文 -->
            <EntryBody v-else-if="plainEntries" :block="plainEntries" :code-set="codeSet" />
            <p v-else class="lib-muted">这一条没有正文。</p>
            <template v-if="subraces.length">
              <h3>亚种</h3>
              <div v-for="sr in subraces" :key="sr.ref.hash" class="lib-block" data-testid="subrace"><b>{{ sr.name }}</b><EntryBody :block="sr.entries" :code-set="codeSet" /></div>
            </template>
          </div>
        </TabsContent>
        <TabsContent value="background" class="lib-mscroll">
          <div class="lib-dbody">
            <template v-if="state.d.fluffError"><ErrorBanner :text="`这次没能读取背景：${state.d.fluffError}`" what="读取背景" :actions="[{ label: '重试', run: load }]" /><p class="lib-muted">背景这次没读出来。</p></template>
            <EntryBody v-else-if="fluff?.entries?.length" :block="fluff.entries" :code-set="codeSet" />
            <p v-else class="lib-muted">这份资料没有单独的背景说明。</p>
          </div>
        </TabsContent>
        <TabsContent value="images" class="lib-mscroll">
          <div class="lib-dbody">
            <p v-if="imageList?.token.state === 'failed'" class="lib-muted" data-testid="entry-token-failed">棋子图这次没读出来：{{ imageList.token.reason }}</p>
            <template v-if="hasImages">
              <section v-for="g in imageList!.groups" :key="g.role" class="lib-imggroup" :data-testid="`entry-images-${g.role}`">
                <h4 class="lib-imggroup__h">{{ ROLE_LABEL[g.role] }}</h4>
                <div class="lib-gallery lib-gallery--rows"><EntryImageRow v-for="im in g.items" :key="im.key" :im="im" :code-set="codeSet" :set="entryRef.set" :prop="entryRef.prop" :entry="entryRef.hash" :entry-name="itemName(state.d.item)" :saved="savedOf(im)" :read-only="campaign.readOnly" :enemy="isEnemy" :creature-type="creatureType" @changed="refreshSaved" /></div>
              </section>
            </template>
            <template v-else-if="state.d.fluffError"><ErrorBanner :text="`这次没能读取配图：${state.d.fluffError}`" what="读取配图" :actions="[{ label: '重试', run: load }]" /><p class="lib-muted">配图这次没读出来。</p></template>
            <p v-else class="lib-muted">这份资料没有配图。</p>
          </div>
        </TabsContent>
        <TabsContent value="related" class="lib-mscroll">
          <div class="lib-dbody">
            <template v-if="tab === 'related'">
              <RelatedView v-if="campaign.owner" :holder="holder" :links="links" :title="itemName(state.d.item)" />
              <section :class="{ 'rl-book': !!campaign.owner }" data-testid="entry-book-related"><h4 v-if="campaign.owner">原书里的</h4><EntryAssociations :detail="state.d" :code-set="codeSet" /></section>
            </template>
          </div>
        </TabsContent>
        <TabsContent value="versions" class="lib-mscroll">
          <div class="lib-dbody">
            <EntryVersions :key="`${entryRef.hash}-${state.d.version.altId}`" :detail="state.d" :entry-ref="state.d.ref" @changed="load" @manage="openVersionManage" />
          </div>
        </TabsContent>
      </TabsRoot>
    </template>
  </div>
</template>
