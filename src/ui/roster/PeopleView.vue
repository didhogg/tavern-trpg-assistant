<script setup lang="ts">
import AiEye from '../ai/AiEye.vue'
import { computed, markRaw, ref, watch } from 'vue'
import type { RestKind } from '../../rules/kernel/rest'
import { useCampaignStore } from '../../stores/campaign'
import { CATEGORIES, SORTS, categoryOf, isTrashed, useRosterStore, type CategoryId, type ListView } from '../../stores/roster'
import { ROSTER_DENSITIES, useRosterDensity } from '../../stores/roster-view'
import Icon from '../kit/Icon.vue'
import { useModalStore } from '../../stores/modal'
import MoreMenu from '../kit/MoreMenu.vue'
import PeopleRow from './PeopleRow.vue'
import PeopleSelectBar from './PeopleSelectBar.vue'
import TemplatePage from './TemplatePage.vue'
import GroupRestDrawer from './GroupRestDrawer.vue'
import PersonPage from '../person/PersonPage.vue'
import { useCheckMultiStore } from '../../stores/check-multi'
import { usePersonStore } from '../../stores/person'
import { useOnShow } from '../kit/use-on-show'

const store = useRosterStore()
const campaign = useCampaignStore()
const modal = useModalStore()
const checkMulti = useCheckMultiStore()
const person = usePersonStore()
const density = useRosterDensity(() => store.view)
useOnShow(() => void store.ensure())
// 从人物页回到列表：人物页里的改动（升级、改名……）不在后台刷列表（会和下一步改动抢小窗），回来时刷一次
watch(() => person.id, (now, was) => { if (was && !now) void store.backToList() })

const tabs = computed(() => [...CATEGORIES.map((c) => ({ id: c.id as ListView, label: c.label })), { id: 'all' as ListView, label: '全部' }])
const trash = computed(() => store.view === 'trash')
const readOnly = computed(() => campaign.readOnly)
const first = computed(() => store.loading && !store.rows.length)
const stripTitle = computed(() => trash.value ? '回收站' : tabs.value.find((t) => t.id === store.view)?.label ?? '')
const sortLabel = computed(() => `排序：${SORTS.find((s) => s.id === store.sort)?.label}`)
const empty = computed(() => !store.loading && !store.error && !store.rows.length)
/** 分组那颗眼睛管整个分类（AI 开关树 people/<分类>）；「全部」= 全体人物；回收站没有。 */
const aiGroup = computed(() => (trash.value ? null : CATEGORIES.some((c) => c.id === store.view) ? `people/${store.view}` : store.view === 'all' ? 'people' : null))
const partyIds = computed(() => store.rows.filter((r) => !isTrashed(r) && categoryOf(r) === 'party').map((r) => r.id))

async function onMenu(id: string, key: string): Promise<void> {
  if (key === 'pin' || key === 'unpin') await store.pin([id], key === 'pin')
  else if (key === 'copy') await store.copy([id])
  else if (key === 'trash') await store.trashed([id], true)
  else if (key === 'restore') await store.trashed([id], false)
  else if (key === 'purge') await store.purge([id])
  else if (key.startsWith('move:')) await store.move([id], key.slice(5) as CategoryId)
}
async function bulk(kind: 'move' | 'copy' | 'remove' | 'restore', category?: string): Promise<void> {
  const ids = [...store.selected]
  if (!ids.length) return
  const done = kind === 'move' ? await store.move(ids, category as CategoryId)
    : kind === 'copy' ? await store.copy(ids)
      : kind === 'restore' ? await store.trashed(ids, false)
        : trash.value ? await store.purge(ids) : await store.trashed(ids, true)
  if (done) store.selected = []
}
function openGroupRest(kind: RestKind, actorIds: string[], clearSelection = false): void {
  if (!actorIds.length || readOnly.value) return
  modal.open({
    key: `group-rest-${kind}`,
    title: kind === 'short' ? '多人短休' : '多人长休',
    component: markRaw(GroupRestDrawer),
    props: { kind, actorIds, onApplied: () => { if (clearSelection) store.selected = [] } },
    variant: 'drawer',
    width: 640,
  })
}

const off = computed(() => (readOnly.value ? { disabled: true, reason: '插件在另一个窗口里已打开，这个窗口只能查看' } : {}))
const NEW_ITEMS = computed(() => [{ key: 'blank', label: '直接新建（空白人物卡）', ...off.value }, { key: 'template', label: '从库里加…', ...off.value }])
const PARTY_REST_ITEMS = computed(() => [
  { key: 'short', label: '全队短休', ...(readOnly.value || !partyIds.value.length ? { disabled: true, reason: readOnly.value ? '插件在另一个窗口里已打开，这个窗口只能查看' : '队伍里还没有人物' } : {}) },
  { key: 'long', label: '全队长休', ...(readOnly.value || !partyIds.value.length ? { disabled: true, reason: readOnly.value ? '插件在另一个窗口里已打开，这个窗口只能查看' : '队伍里还没有人物' } : {}) },
])
const creating = ref(false)
async function onNew(key: string): Promise<void> {
  if (key === 'blank') {
    if (creating.value) return
    const category = CATEGORIES.some((c) => c.id === store.view) ? (store.view as CategoryId) : 'party'
    creating.value = true
    try {
      const id = await store.addBlank(`新人物 ${store.counts.all + 1}`, category)
      if (id) person.open(id)
    } finally { creating.value = false }
    return
  }
  if (key === 'template') modal.open({ key: 'roster-template', title: '从库里加', component: markRaw(TemplatePage), variant: 'dialog', width: 920, height: 680, onLeave: () => void store.refresh() })
}
const headerMenu = computed(() => [trash.value ? { key: 'back', label: '回到人物列表' } : { key: 'trash', label: `回收站（${store.counts.trash}）` }])
</script>

<template>
  <PersonPage v-if="person.id" />
  <div v-else class="pp" data-testid="people-view">
    <div class="pp-top">
      <div v-if="trash" class="pp-title"><button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="store.setView('party')"><Icon name="caret-left" :size="14" />人物</button><b>回收站</b></div>
      <div v-else class="pp-tabs" role="group" aria-label="人物分类">
        <button v-for="t in tabs" :key="t.id" type="button" :aria-pressed="store.view === t.id" :data-testid="`pp-tab-${t.id}`" @click="store.setView(t.id)">{{ t.label }}<small>{{ store.counts[t.id] }}</small></button>
      </div>
      <div class="pp-tools">
        <div class="pp-density" role="group" aria-label="列表视图">
          <button v-for="d in ROSTER_DENSITIES" :key="d.id" type="button" :aria-pressed="density === d.id" :data-testid="`pp-density-${d.id}`" @click="density = d.id">{{ d.label }}</button>
        </div>
        <MoreMenu label="排序" :text="sortLabel" :items="SORTS.map((s) => ({ key: s.id, label: s.label }))" @select="(k) => (store.sort = k as 'manual' | 'name')" />
        <MoreMenu v-if="!trash && store.view === 'party'" label="集体休息" text="集体休息" testid="pp-party-rest" :items="PARTY_REST_ITEMS" @select="(k) => openGroupRest(k as RestKind, partyIds)" />
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="pp-select" :aria-pressed="store.selecting" @click="store.toggleSelecting()">{{ store.selecting ? '完成' : '选择' }}</button>
        <span v-if="creating" class="pp-busy" role="status" data-testid="pp-creating">正在新建…</span>
        <MoreMenu v-if="!trash" label="新建" text="＋ 新建" primary :items="NEW_ITEMS" @select="onNew" />
        <MoreMenu label="人物页" :items="headerMenu" @select="(k) => store.setView(k === 'back' ? 'party' : 'trash')" />
      </div>
    </div>
    <label class="pp-search"><Icon name="magnifying-glass" :size="16" /><input v-model="store.query" class="trpg-input" type="search" placeholder="搜名字、职业、种族、标签（只在这个分类里找）" aria-label="搜人物" data-testid="pp-search" /></label>

    <p v-if="store.error" class="pp-error" role="alert"><Icon name="warning" :size="16" />读取人物失败：{{ store.error }}<button class="trpg-btn trpg-btn--small" type="button" @click="store.load()">重试</button></p>
    <p v-if="readOnly" class="pp-note"><Icon name="lock" :size="14" />插件在另一个窗口里已打开，这个窗口只能查看，增删改都先停用。</p>

    <ul v-if="first" class="pp-list" aria-busy="true"><li v-for="n in 3" :key="n" class="pp-row"><span class="trpg-skeleton pp-skel" /></li></ul>
    <div v-else-if="empty" class="pp-empty"><b>这个战役里还没有人物</b></div>
    <template v-else>
      <p v-if="store.view === 'enemy' && !trash && store.difficulty" class="pp-diff" data-testid="pp-difficulty">
        <b>难度目标</b>
        <template v-if="!store.difficulty.partySize">队伍栏还没有人物，算不了难度</template>
        <template v-else-if="!store.difficulty.thresholds">队伍里没有带等级的玩家角色，算不了难度</template>
        <template v-else>
          <span class="pp-diff__rating" :data-rating="store.difficulty.rating">{{ store.difficulty.label }}</span>
          <span>对队伍 {{ store.difficulty.partySize }} 人（平均 {{ store.difficulty.partyLevel }} 级）</span>
          <span>敌人总经验 {{ store.difficulty.xp }}</span>
          <span class="pp-diff__lines">低 {{ store.difficulty.thresholds.low }} · 中等 {{ store.difficulty.thresholds.moderate }} · 高 {{ store.difficulty.thresholds.high }}</span>
        </template>
      </p>
      <div class="pp-strip" :data-density="density" :data-trash="trash || undefined">
        <span class="pp-strip__title">{{ stripTitle }}<small>{{ store.visible.length }}</small></span>
        <template v-if="density === 'detailed'">
          <span class="pp-strip__hint">详细卡片</span>
          <AiEye v-if="aiGroup" :target="aiGroup" :name="stripTitle" />
        </template>
        <template v-else>
          <span class="pp-strip__col" data-testid="pp-col-hp">生命</span>
          <span class="pp-strip__col" data-testid="pp-col-ac">AC</span>
          <span class="pp-strip__col pp-strip__extra" data-testid="pp-col-extra">{{ density === 'compact' ? '速度' : '速度/察觉' }}</span>
          <span class="pp-strip__ai"><AiEye v-if="aiGroup" :target="aiGroup" :name="stripTitle" /></span>
        </template>
      </div>
      <ul v-if="store.visible.length" class="pp-list" :data-density="density" data-testid="pp-list">
        <PeopleRow
          v-for="r in store.visible" :key="r.id" :row="r" :info="store.loaded[r.id]" :selecting="store.selecting" :selected="store.selected.includes(r.id)" :trash="trash" :read-only="readOnly" :density="density"
          @toggle="store.toggle(r.id)" @menu="(k) => onMenu(r.id, k)" @retry="store.load()" @open="person.open(r.id)" />
      </ul>
      <div v-else class="pp-empty">
        <b>{{ store.query ? '没有找到' : trash ? '回收站是空的' : `${stripTitle}里还没有人物` }}</b>
        <p v-if="store.elsewhere">在「{{ store.elsewhere.label }}」里有 {{ store.elsewhere.n }} 个。<button class="trpg-btn trpg-btn--small" type="button" @click="store.setView(store.elsewhere.id)">去看</button></p>
        <p v-else-if="store.query">换个关键词，或点「全部」一起找。</p>
      </div>
    </template>
    <PeopleSelectBar
      v-if="store.selecting" :count="store.selected.length" :total="store.visible.length" :trash="trash" :disabled="readOnly"
      @all="store.selectAllVisible()" @move="(c) => bulk('move', c)" @copy="bulk('copy')" @remove="bulk('remove')" @restore="bulk('restore')" @roll="(k) => checkMulti.openGroupFromRoster([...store.selected], k)" @rest="(k) => openGroupRest(k, [...store.selected], true)" />
  </div>
</template>
