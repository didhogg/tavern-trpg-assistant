<script setup lang="ts">
// P6 单元 1 人物详情外壳（线框 p6-6，驾驶员 2026-11-23 批准）：应用条 · 页头 · 分页条 · 左侧栏（技能）；分页内容从 A 批起逐页接上。
// 从人物列表点一行进来（整页，列表和详情不并排）；‹ 人物 回到列表。
import { computed, markRaw, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useUiStore } from '../../stores/ui'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useLibViewStore } from '../../stores/libview'
import { CATEGORIES, categoryOf, useRosterStore, type CategoryId } from '../../stores/roster'
import Icon from '../kit/Icon.vue'
import { openCurrentMissing } from '../saves/open-missing'
import { useMapNav } from '../map-next/nav'
import HeldEnd from '../map-next/object/HeldEnd.vue'
import HeldPane from '../map-next/object/HeldPane.vue'
import TabRow from '../map-next/object/TabRow.vue'
import { useHeld } from '../map-next/object/use-held'
import MoreMenu from '../kit/MoreMenu.vue'
import PersonSwitcher from './PersonSwitcher.vue'
import PersonHeader from './PersonHeader.vue'
import HistoryDrawer from './HistoryDrawer.vue'
import ActionsSettingsDrawer from './ActionsSettingsDrawer.vue'
import SkillList from './SkillList.vue'
import SkillsCard from './SkillsCard.vue'
import FavoritesList from './FavoritesList.vue'
import ActionsTab from './ActionsTab.vue'
import AttributesTab from './AttributesTab.vue'
import BagTab from './BagTab.vue'
import SpellsTab from './SpellsTab.vue'
import FeaturesTab from './FeaturesTab.vue'
import EffectsTab from './EffectsTab.vue'
import BioTab from './BioTab.vue'
import { tools } from './view'
import { systemSpec } from '../../rules/system-modules'
import AiEye from '../ai/AiEye.vue'
import AiTabMark from '../ai/AiTabMark.vue'

const person = usePersonStore()
const mapNav = useMapNav()
/** 回到点开这张卡时的那张图、那一层、那个镜头和选中。 */
function backToMap(): void { const at = mapNav.fromToken; mapNav.fromToken = null; useUiStore().go('map'); if (at) mapNav.backTo(at) }
const roster = useRosterStore()
const modal = useModalStore()
const ui = useUiStore()
const app = useAppStore()
const campaign = useCampaignStore()
const lib = useLibViewStore()
// 页里会打开库里的原文（种族 / 背景资料卡、行动展开），和从模板加入一样先读好库设置
onMounted(() => { if (!lib.campaignLib || !lib.bound) void lib.load(app.svc(), campaign.owner?.ownerKey ?? null) })

// 分页名单登记在体系模块表里（本页 = dnd5e 体系的人物面板，见 ui/shell/system-panels.ts）；AI 可见性按同一份分区送
const TABS = systemSpec('dnd5e')?.people?.tabs ?? []
/** AI 原位眼睛（T6）：体系登记里每个 AI 分区记着它在人物页哪里（at = 分页编号 / head）；按这个找这一页管哪几块。 */
const AI_ZONES = systemSpec('dnd5e')?.ai?.people ?? []
const aiBlocks = (at?: string): string[] => (person.id ? AI_ZONES.filter((z) => !at || z.at === at).map((z) => `actor/${person.id}/${z.id}`) : [])
const aiAll = computed(() => aiBlocks())
const tabLabel = (id: string): string => TABS.find((t) => t.id === id)?.label ?? id
const tab = ref<string>('action')
const currentParts = computed(() => [...(TABS.find(t => t.id === tab.value)?.parts ?? [])])
const syncParts = () => { void person.selectParts(currentParts.value.slice()) }
const currentPartsReady = computed(() => currentParts.value.every(part => person.sheet?.view?.parts?.[part] !== undefined))
watch(() => person.id, syncParts, { flush: 'sync' })
const tabsEl = ref<HTMLElement | null>(null)
const bodyEl = ref<HTMLElement | null>(null)
const barEl = ref<HTMLElement | null>(null)
const scroller = ref<HTMLElement | null>(null)
const barHeight = ref(0)
const viewHeight = ref(0)
let observer: ResizeObserver | undefined

onMounted(() => {
  syncParts()
  scroller.value = barEl.value?.closest<HTMLElement>('.trpg-content') ?? null
  const update = (): void => {
    barHeight.value = barEl.value?.offsetHeight ?? 0
    const height = scroller.value?.clientHeight ?? 0
    viewHeight.value = height
  }
  observer = new ResizeObserver(update)
  if (barEl.value) observer.observe(barEl.value)
  if (scroller.value) observer.observe(scroller.value)
  update()
})
onBeforeUnmount(() => observer?.disconnect())

function jumpToTabs(focus = false): void {
  const body = bodyEl.value
  const tabs = tabsEl.value
  const sc = scroller.value
  if (!body || !tabs || !sc) return
  const target = tabs.querySelector<HTMLElement>('[aria-selected="true"]')
  if (focus && target) {
    const edge = tabs.getBoundingClientRect()
    const rect = target.getBoundingClientRect()
    tabs.scrollLeft += rect.left < edge.left ? rect.left - edge.left : Math.max(0, rect.right - edge.right)
    target.focus({ preventScroll: true })
  }
  const stickyTop = parseFloat(getComputedStyle(tabs).top) || 0
  const top = sc.scrollTop + body.getBoundingClientRect().top - sc.getBoundingClientRect().top - stickyTop - tabs.offsetHeight
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (Math.abs(top - sc.scrollTop) > 2) sc.scrollTo({ top: Math.max(0, top), behavior: calm ? 'auto' : 'smooth' })
}

function pick(id: string): void {
  tab.value = id
  syncParts()
  void nextTick(() => jumpToTabs())
}
const sideOpen = ref(ui.layout !== 'narrow')
watch(() => ui.layout, (l) => { if (l === 'narrow') sideOpen.value = false })

const name = computed(() => person.sheet?.name ?? person.row?.name ?? '')
const category = computed(() => (person.row ? categoryOf(person.row) : null))
const party = computed(() => category.value === 'party')
const moreItems = computed(() => [
  { key: 'copy', label: '复制一份', disabled: person.readOnly },
  ...CATEGORIES.filter((c) => c.id !== category.value).map((c) => ({ key: `move:${c.id}`, label: `移到${c.label}`, disabled: person.readOnly })),
  { key: 'trash', label: '删除（进回收站）', danger: true, disabled: person.readOnly },
])
async function onMore(key: string): Promise<void> {
  const who = person.id
  if (!who) return
  if (key === 'copy') await roster.copy([who])
  else if (key.startsWith('move:')) await roster.move([who], key.slice(5) as CategoryId)
  else if (key === 'trash' && await roster.trashed([who], true)) person.close()
}
const openHistory = () => modal.open({ key: 'person-history', title: '改动记录', component: markRaw(HistoryDrawer), variant: 'dialog', width: 560, height: 600 })
function openActionsSettings(): void {
  if (tab.value !== 'action') pick('action')
  modal.open({
    key: 'person-actions-settings',
    title: '行动页设置',
    component: markRaw(ActionsSettingsDrawer),
    props: { category: category.value ?? 'party' },
    variant: 'dialog',
    width: 560,
    height: 620,
  })
}
const toolRows = computed(() => (person.sheet ? tools(person.sheet) : []))
// 侧栏照 Tidy5e（CharacterSheetQuadroneSidebarRuntime 默认 [收藏, 技能与特质]，先显示收藏）
const sideTab = ref<'favs' | 'skills'>('favs')
const held = useHeld(() => ({ kind: 'actor', actor: person.id ?? '' }), () => name.value, () => !!person.id)
const sideTabs = [{ id: 'favs' as const, label: '收藏' }, { id: 'skills' as const, label: '技能' }]
const heldCount = (id: string): number => held.tabs.value.find((t) => t.id === id)?.count ?? 0
const heldPage = computed(() => (tab.value === 'notes' || tab.value === 'related' ? tab.value : null))
const missing = computed(() => person.row?.missing ?? [])
// 缺包（P7-7 ⑤）：点【去下载】弹出当前战役缺的包，勾选后在后台下载
</script>

<template>
  <div
class="ps" data-testid="person-page" :data-party="party || undefined"
    :style="{ '--ps-bar-h': `${barHeight}px`, '--ps-view-h': `${viewHeight}px` }">
    <div ref="barEl" class="ps-bar" data-testid="ps-bar">
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ps-back" @click="person.close()"><Icon name="caret-left" :size="14" />人物</button>
      <button v-if="mapNav.fromToken" class="trpg-btn trpg-btn--small" type="button" data-testid="ps-back-map" @click="backToMap">返回地图</button>
      <b class="ps-bar-name">{{ name }}</b>
      <PersonSwitcher />
      <AiEye v-if="person.id" :target="`actor/${person.id}`" :name="name" />
      <span v-if="ui.rulesStarting" class="trpg-badge" data-testid="ps-rules-starting" title="刷新后结算规则还在准备（约几秒）；现在的改动会排队，准备好后马上生效"><span class="trpg-spinner" aria-hidden="true" />规则准备中…</span>
      <span class="ps-bar-tools">
        <button
          class="trpg-icon-btn ps-bar-undo" type="button" aria-label="跳到人物分页" title="跳到人物分页" :disabled="!person.sheet"
          data-testid="ps-jump-tabs" @click="jumpToTabs(true)"><Icon name="caret-down" :size="18" /></button>
        <button class="trpg-icon-btn ps-bar-undo" type="button" aria-label="撤销" title="撤销" :disabled="person.readOnly" data-testid="ps-undo" @click="person.undo()"><Icon name="arrow-counter-clockwise" :size="18" /></button>
        <button class="trpg-icon-btn ps-bar-undo" type="button" aria-label="重做" title="重做" :disabled="person.readOnly || !person.canRedo" data-testid="ps-redo" @click="person.redo()"><Icon name="arrow-clockwise" :size="18" /></button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ps-history" @click="openHistory">改动记录</button>
        <MoreMenu label="更多操作" :items="moreItems" @select="onMore" />
      </span>
    </div>

    <p v-if="person.error" class="pp-error" role="alert">
<Icon name="warning" :size="16" />读取人物失败：{{ person.error }}
      <button class="trpg-btn trpg-btn--small" type="button" @click="person.reload()">重试</button>
</p>
    <p v-else-if="missing.length" class="pp-note" data-testid="ps-missing"><Icon name="warning" :size="16" />缺 {{ missing.length }} 项资料：{{ missing.join('、') }}；其余照常。<button class="trpg-btn trpg-btn--small" type="button" data-testid="ps-missing-get" @click="openCurrentMissing">去下载</button></p>

    <div v-if="!person.sheet" class="ps-skeleton" aria-busy="true" data-testid="ps-loading">{{ person.error ? '' : '正在读取人物…' }}</div>
    <template v-else>
      <PersonHeader :key="person.id ?? undefined" :party="party" />
      <div ref="tabsEl" class="ps-tabs" role="tablist" aria-label="人物分页">
        <button class="ps-side-toggle" type="button" :aria-pressed="sideOpen" :aria-label="sideOpen ? '收起侧栏' : '打开侧栏'" @click="sideOpen = !sideOpen"><Icon :name="sideOpen ? 'caret-left' : 'caret-right'" :size="14" /></button>
        <template v-for="t in TABS" :key="t.id">
          <span v-if="t.id === 'action'" class="ps-tab-wrap" :data-active="tab === 'action' || undefined">
            <button type="button" role="tab" :aria-selected="tab === t.id" :data-testid="`ps-tab-${t.id}`" @click="pick(t.id)">{{ t.label }}<AiTabMark :zones="aiBlocks(t.id)" :all="aiAll" /></button>
            <button class="ps-tab-gear" type="button" aria-label="行动页设置" title="行动页设置" data-testid="ps-action-gear" @click="openActionsSettings"><Icon name="gear" :size="13" /></button>
          </span>
          <button v-else type="button" role="tab" :aria-selected="tab === t.id" :data-testid="`ps-tab-${t.id}`" @click="pick(t.id)">{{ t.label }}<small v-if="heldCount(t.id)" class="ps-tab-n">{{ heldCount(t.id) }}</small><AiTabMark :zones="aiBlocks(t.id)" :all="aiAll" /></button>
        </template>
      </div>
      <div ref="bodyEl" class="ps-body" :data-side="sideOpen || undefined">
        <aside v-if="sideOpen" class="ps-side" data-testid="ps-side">
          <TabRow v-model="sideTab" :tabs="sideTabs" label="侧栏" />
          <template v-if="sideTab === 'skills'">
            <SkillsCard compact testid="ps-side-skills-card" list-testid="ps-side-skills" />
            <section v-if="toolRows.length" class="sk" data-compact data-testid="ps-side-tools">
              <header class="sk-head"><h3>工具熟练</h3></header>
              <SkillList :rows="toolRows" :passive="false" kind="tools" />
            </section>
          </template>
          <template v-else>
            <FavoritesList />
          </template>
        </aside>
        <section class="ps-tab" role="tabpanel" :data-testid="`ps-panel-${tab}`">
          <span v-if="aiBlocks(tab).length" class="ps-tab-ai" data-testid="ps-tab-ai"><AiEye :target="aiBlocks(tab)" :name="`${name}·${tabLabel(tab)}`" /></span>
          <p v-if="person.partsError" class="pp-error" role="alert">{{ person.partsError }} <button type="button" class="trpg-btn trpg-btn--small" @click="pick(tab)">重试</button></p>
          <p v-else-if="!currentPartsReady" role="status">正在读取{{ tabLabel(tab) }}…</p>
          <ActionsTab v-else-if="tab === 'action'" />
          <AttributesTab v-else-if="tab === 'attr'" />
          <BagTab v-else-if="tab === 'bag'" />
          <SpellsTab v-else-if="tab === 'spell'" />
          <FeaturesTab v-else-if="tab === 'feat'" />
          <EffectsTab v-else-if="tab === 'effect'" />
          <BioTab v-else-if="tab === 'bio'" />
          <div v-else-if="heldPage && person.id" class="ps-held">
            <div class="ps-held-add"><HeldEnd :held="held" :page="heldPage" /></div>
            <HeldPane :held="held" :page="heldPage" />
          </div>
        </section>
      </div>
    </template>
  </div>
</template>
