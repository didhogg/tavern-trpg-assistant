<script setup lang="ts">
// 左栏【棋子】（P8-6A §5.2）：只管「放什么上去」——NPC、敌人（名册里的本人，全战役一枚）、资料库条目、临时棋子。
// 已经在图上的棋子在【要素】里管，这里不列第二份。
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, inject, onMounted, ref, shallowRef, watch } from 'vue'
import type { EntryRef } from '../../../library/scopes'
import { findPersonToken } from '../../../core/map/token-data'
import { useAppStore } from '../../../stores/app'
import { useCampaignStore } from '../../../stores/campaign'
import { useMapStore } from '../../../stores/map'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { useModalStore } from '../../../stores/modal'
import { isTrashed, useRosterStore } from '../../../stores/roster'
import { useUiStore } from '../../../stores/ui'
import { useBrowse } from '../../assets/browse/use-browse'
import Icon from '../../kit/Icon.vue'
import Checkbox from '../../kit/Checkbox.vue'
import TabRow from '../object/TabRow.vue'
import { emptyFilter, facetValues, filterCount, filterRows, sortRows, type FilterRow } from '../../../core/map/entry-filter'
import { choices, firstList, type Shape } from '../../../library/format-choices'
import { addProp } from '../../../rules/kernel/card-types'
import { libView, nameDesc } from './source-view'
import { pickedLook } from './picked-look'
import { wantTokens } from '../want-layer'
import TokenFace from './TokenFace.vue'
import PlaceHandle from './PlaceHandle.vue'
import { placeSource } from './place-source'
import { MAP_FLAG } from '../../../core/map/data'
import { tokenLook, type TokenLook } from '../../../core/map/token-look'
import { locateToken } from './open-token'
import { armed, startDrag, type PlaceSource } from './placing'

const emit = defineEmits<{ picked: [] }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const app = useAppStore(), campaign = useCampaignStore(), map = useMapStore(), tokens = useMapTokensStore(), roster = useRosterStore(), ui = useUiStore()
if (!roster.rows.length && !roster.loading) void roster.load()

type Tab = 'npc' | 'enemy' | 'lib' | 'temp'
const tab = ref<Tab>('npc')
const tabs = computed(() => [{ id: 'npc' as Tab, label: 'NPC' }, { id: 'enemy' as Tab, label: '敌人' }, ...(tokens.specs ? [{ id: 'lib' as Tab, label: '资料' }] : []), { id: 'temp' as Tab, label: '临时' }])
const query = ref('')
const ro = computed(() => map.readOnly || !map.current)
const match = (name: string): boolean => name.toLowerCase().includes(query.value.trim().toLowerCase())

/** 点一下：进「轻点画布放下」，窄屏顺手收起左栏。 */
function arm(source: PlaceSource): void { armed.value = source; emit('picked') }
const press = (e: PointerEvent, source: () => PlaceSource, onTap?: () => void): void => { if (ro.value) return; const s = source(); startDrag(e, s, onTap ?? (() => arm(s))) }
/** 回车 / 空格和点一下一样。 */
const keyed = (source: () => PlaceSource): void => { if (!ro.value) arm(source()) }

// ───── 名册 ─────
/** 还没放上图的库条目、素材：按「本插件放的棋子」的默认样子画。 */
const plain = (name: string, src?: string): TokenLook => tokenLook({ name, texture: { src }, flags: { [MAP_FLAG]: { appearance: {} } } })
const people = computed(() => roster.rows.filter((r) => !isTrashed(r) && r.category === tab.value && match(r.name)).sort((a, b) => (nameDesc.value ? -1 : 1) * a.name.localeCompare(b.name, 'zh')))
const spots = computed(() => new Map(people.value.map((r) => [r.id, findPersonToken(map.wholeMap, r.id)])))
/** 限知：队伍里的人照写在哪；别人只有现在看得见才写，免得把没见到的位置说出来。 */
const told = (id: string, s: { folded?: string; token: { _id: string } }): boolean => map.local?.sight !== 'limited' || !!s.folded || map.members.some((m) => m.id === id) || map.sceneObjects.items.some((i) => i.key === `tokens:${s.token._id}`)
const where = (id: string): string => { const s = spots.value.get(id); return !s || !told(id, s) ? '' : s.folded ? '收在队伍里' : s.scene === map.current?._id ? '本图' : String(map.scenes.find((x) => x._id === s.scene)?.name ?? '别的图') }
/** 只读、没开图时不给拖（press / keyed 先挡掉），这里取到的一定能放。 */
const personSource = (id: string, name: string): PlaceSource => placeSource({ kind: 'actor', actor: id }, { name })!
function tapPerson(id: string, name: string): void {
  const s = spots.value.get(id)
  if (s) { locateToken(s); emit('picked') } else arm(personSource(id, name))
}

// ───── 资料库 ─────
interface LibRow extends FilterRow { key: string; ref: EntryRef; note: string; size: number }
const entries = shallowRef<LibRow[]>([])
const loading = ref(false), failed = ref('')
/** 代号 → 中文名（作者格式表给的）。 */
const names = shallowRef<Record<string, Record<string, string>>>({})
let loadedFor = ''
async function loadEntries(): Promise<void> {
  const owner = campaign.owner?.ownerKey, spec = tokens.specs
  if (!owner || !spec || loadedFor === `${owner}|${campaign.contextVersion}`) return
  loadedFor = `${owner}|${campaign.contextVersion}`
  loading.value = true; failed.value = ''
  try {
    const library = await app.svc().backend.kernelSave.libraryOf(owner), out: LibRow[] = []
    const race = addProp(library.rule, 'races'), format = race ? await app.svc().backend.library.custom.fields(library.codeSet, race) : null
    names.value = Object.fromEntries(spec.facets.flatMap((f) => (typeof f.names === 'object' ? [[f.id, Object.fromEntries(choices(firstList(format?.fields.find((x) => x.name === (f.names as { raceField: string }).raceField)?.shape as Shape | undefined)).map((c) => [c.value, c.label]))]] : [])))
    for (const e of spec.entries) {
      for (const row of await app.svc().backend.library.scoped.query(library, e.prop)) {
        const item = (row.item ?? {}) as Record<string, unknown>
        const name = String(item.name ?? '')
        if (!name) continue
        const source = String(row.source ?? item.source ?? '')
        const facets = Object.fromEntries(spec.facets.map((f) => [f.id, f.names === 'entry' ? [e.prop] : f.id === 'source' ? (source ? [source] : []) : f.values(item)]))
        const keys = Object.fromEntries(spec.sorts.map((x) => [x.id, x.id === 'source' ? source || null : x.key?.(item) ?? null]))
        const cr = spec.sorts.find((x) => x.range), rank = cr ? keys[cr.id] : null
        out.push({ key: `${e.prop}|${(row.ref as EntryRef).set}|${(row.ref as EntryRef).hash}`, ref: row.ref as EntryRef, name, size: spec.stats(item).size ?? 1, facets, keys, note: [typeof rank === 'number' ? `CR ${cr!.text?.(rank) ?? rank}` : e.label, source].filter(Boolean).join(' · ') })
      }
    }
    entries.value = out
  } catch (e) { loadedFor = ''; failed.value = e instanceof Error ? e.message : String(e) } finally { loading.value = false }
}
const sorted = computed(() => sortRows(entries.value, libView.value.sort, libView.value.desc))
const found = computed(() => { const q = query.value.trim().toLowerCase(); return filterRows(sorted.value, libView.value.filter).filter((r) => !q || r.name.toLowerCase().includes(q) || r.note.toLowerCase().includes(q) || r.ref.hash.includes(q)) })
/** 同一个中文名的几种代号合成一项（作者数据里同一种类型可能写法不一）。 */
function byLabel(values: readonly string[], label: (v: string) => string): Array<{ label: string; values: string[] }> {
  const out = new Map<string, string[]>()
  for (const v of values) out.set(label(v), [...(out.get(label(v)) ?? []), v])
  return [...out].map(([name, list]) => ({ label: name, values: list })).sort((a, b) => a.label.localeCompare(b.label, 'zh'))
}
/** 筛选浮层里列什么：只列当前资料里有的。 */
const groups = computed(() => (tokens.specs?.facets ?? []).map((f) => ({
  id: f.id, label: f.label,
  options: byLabel(facetValues(entries.value, f.id), (value) => (f.names === 'entry' ? tokens.specs!.entries.find((e) => e.prop === value)?.label ?? value : names.value[f.id]?.[value] ?? value)),
})).filter((g) => g.options.length > 1 || libView.value.filter.picked[g.id]?.length))
const ranges = computed(() => (tokens.specs?.sorts ?? []).filter((x) => x.range).map((x) => ({
  id: x.id, label: x.label,
  options: [...new Set(entries.value.map((r) => r.keys[x.id]).filter((n): n is number => typeof n === 'number'))].sort((a, b) => a - b).map((n) => ({ value: n, label: x.text?.(n) ?? String(n) })),
})).filter((g) => g.options.length > 1))
const count = computed(() => filterCount(libView.value.filter))
const pickedOf = (id: string): string[] => libView.value.filter.picked[id] ?? []
function toggle(id: string, values: readonly string[], on: boolean): void {
  const rest = pickedOf(id).filter((x) => !values.includes(x))
  libView.value = { ...libView.value, filter: { ...libView.value.filter, picked: { ...libView.value.filter.picked, [id]: on ? [...rest, ...values] : rest } } }
}
function bound(id: string, side: 'from' | 'to', raw: string): void {
  const had = libView.value.filter.ranges[id] ?? { from: null, to: null }
  libView.value = { ...libView.value, filter: { ...libView.value.filter, ranges: { ...libView.value.filter.ranges, [id]: { ...had, [side]: raw === '' ? null : Number(raw) } } } }
}
const clearFilter = (): void => { libView.value = { ...libView.value, filter: emptyFilter() } }
const SORT_NAME = [{ id: 'name', label: '名称' }]
const sortOptions = computed(() => (tab.value === 'lib' ? tokens.specs?.sorts ?? [] : tab.value === 'temp' ? [...SORT_NAME, { id: 'added', label: '加入时间' }] : SORT_NAME))
const sortNow = computed(() => (tab.value === 'lib' ? libView.value.sort : tab.value === 'temp' ? (skins.sort.value === 'name' ? 'name' : 'added') : 'name'))
function setSort(id: string): void {
  if (tab.value === 'lib') libView.value = { ...libView.value, sort: id }
  else if (tab.value === 'temp') skins.sort.value = id === 'name' ? 'name' : 'added'
}
const canReverse = computed(() => tab.value !== 'temp')
const reversed = computed(() => (tab.value === 'lib' ? libView.value.desc : nameDesc.value))
function reverse(): void { if (tab.value === 'lib') libView.value = { ...libView.value, desc: !libView.value.desc }; else nameDesc.value = !nameDesc.value }
/** 到底自动接着读。 */
const shown = ref(80)
watch([query, libView, tab], () => { shown.value = 80 })
function scrolled(e: Event): void { const el = e.target as HTMLElement; if (el.scrollTop + el.clientHeight > el.scrollHeight - 200) { if (tab.value === 'lib') shown.value += 80; if (tab.value === 'temp') void skins.more() } }
const entrySource = (r: LibRow): PlaceSource => placeSource({ kind: 'entry', ...r.ref }, { name: r.name, size: r.size })!

// ───── 临时 ─────
const skins = useBrowse({ tab: computed(() => 'token') as never, scope: 'token-source' })
let skinsStarted = false
watch(tab, (t) => {
  query.value = ''
  if (t === 'lib') void loadEntries()
  if (t === 'temp') readSkins()
})
/** 第一次读全套，以后只重读这一页：在别处刚存进素材库的图，回来就看得到。 */
function readSkins(): void { if (!skinsStarted) { skinsStarted = true; void skins.start() } else void skins.reload() }
const modal = useModalStore()
watch(() => modal.isOpen, (open) => { if (!open && tab.value === 'temp') readSkins() })
watch(query, (q) => { if (tab.value === 'temp') skins.q.value = q })
const blank: PlaceSource = { label: '临时棋子', size: 1, run: (at, snap) => tokens.placeBlank(at, '', snap) }
const skinSource = (it: (typeof skins.items.value)[number]): PlaceSource => ({
  label: it.name, size: 1, run: async (at, snap) => {
    const got = await app.svc().assetCenter.pick('token', it.input)
    if (got.ok) await tokens.placeBlank(at, got.picked.src, snap, await pickedLook(got.picked))
    else failed.value = got.why
  },
})
onMounted(() => { if (map.local?.ui.leftTab === 'tokens' && tab.value === 'lib') void loadEntries() })
const toFeatures = (): void => { wantTokens.value = true; if (map.local) map.local.ui.leftTab = 'features' }
const onMapCount = computed(() => (map.current?.tokens as unknown[] | undefined)?.length ?? 0)
</script>

<template>
  <div class="mn-tks" data-testid="token-sources">
    <div class="mn-tks__top">
      <b>放置棋子</b>
      <button type="button" class="mn-link" data-testid="token-on-map" @click="toFeatures">在场棋子（{{ onMapCount }}）<Icon name="caret-right" :size="10" /></button>
    </div>
    <TabRow v-model="tab" class="mn-tks__tabs" label="来源" :tabs="tabs" />
    <input v-model="query" class="trpg-input mn-tks__search" type="search" aria-label="搜索" :placeholder="tab === 'lib' ? '名字、挑战等级、来源' : '搜名字'" data-testid="token-search">
    <div class="mn-tks__ctl">
      <label class="mn-tks__sort"><Icon :name="reversed && canReverse ? 'sort-descending' : 'sort-ascending'" :size="14" /><select class="trpg-input" aria-label="排序" :value="sortNow" data-testid="token-sort" @change="setSort(($event.target as HTMLSelectElement).value)"><option v-for="x in sortOptions" :key="x.id" :value="x.id">{{ x.label }}</option></select></label>
      <button v-if="canReverse" type="button" class="mn-iconbtn" :aria-label="reversed ? '现在是倒序，点一下正过来' : '现在是正序，点一下反过来'" :title="reversed ? '倒序' : '正序'" :aria-pressed="reversed" data-testid="token-sort-reverse" @click="reverse"><Icon name="arrows-down-up" :size="14" /></button>
      <PopoverRoot v-if="tab === 'lib'">
        <PopoverTrigger as-child><button type="button" class="trpg-btn trpg-btn--small" data-testid="token-filter"><Icon name="funnel" :size="14" />筛选{{ count ? ` ${count}` : '' }}</button></PopoverTrigger>
        <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
          <PopoverContent class="mn-tks__pop" side="bottom" align="start" :side-offset="6" :collision-padding="8" data-testid="token-filter-pop">
            <button type="button" class="mn-link" :disabled="!count" data-testid="token-filter-clear" @click="clearFilter">清空</button>
            <fieldset v-for="g in ranges" :key="g.id" class="mn-tks__range">
              <legend>{{ g.label }}</legend>
              <select class="trpg-input" :aria-label="`${g.label}从`" :value="libView.filter.ranges[g.id]?.from ?? ''" :data-testid="`token-filter-${g.id}-from`" @change="bound(g.id, 'from', ($event.target as HTMLSelectElement).value)"><option value="">不限</option><option v-for="o in g.options" :key="o.value" :value="o.value">{{ o.label }}</option></select>
              <span>到</span>
              <select class="trpg-input" :aria-label="`${g.label}到`" :value="libView.filter.ranges[g.id]?.to ?? ''" :data-testid="`token-filter-${g.id}-to`" @change="bound(g.id, 'to', ($event.target as HTMLSelectElement).value)"><option value="">不限</option><option v-for="o in g.options" :key="o.value" :value="o.value">{{ o.label }}</option></select>
            </fieldset>
            <fieldset v-for="g in groups" :key="g.id" class="mn-tks__facet" :data-testid="`token-filter-${g.id}`">
              <legend>{{ g.label }}</legend>
              <Checkbox v-for="o in g.options" :key="o.label" :model-value="o.values.some((v) => pickedOf(g.id).includes(v))" :label="o.label" @update:model-value="toggle(g.id, o.values, $event === true)">{{ o.label }}</Checkbox>
            </fieldset>
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
    </div>
    <p v-if="!map.current" class="mn-tk-muted mn-tks__hint">先打开一张地图。</p>

    <div class="mn-tks__list" data-testid="token-source-list" @scroll.passive="scrolled">
      <template v-if="tab === 'npc' || tab === 'enemy'">
        <button v-for="r in people" :key="r.id" type="button" class="mn-tks__row" :disabled="ro" data-testid="token-source-person" @pointerdown="press($event, () => personSource(r.id, r.name), () => tapPerson(r.id, r.name))" @keydown.enter.prevent="tapPerson(r.id, r.name)" @dragstart.prevent>
          <PlaceHandle><TokenFace :look="tokens.personLook(r.id)" /></PlaceHandle><span class="mn-tks__name">{{ r.name }}</span><span class="mn-tk-muted">{{ where(r.id) }}</span>
        </button>
        <p v-if="!people.length" class="mn-tk-muted mn-tks__hint">{{ roster.loading ? '正在读…' : query ? '没有找到。' : `名册里还没有${tab === 'npc' ? ' NPC' : '敌人'}。` }} <button v-if="!roster.loading && !query" type="button" class="mn-link" @click="ui.go('people')">去人物页</button></p>
      </template>
      <template v-else-if="tab === 'lib'">
        <p v-if="failed" role="alert">资料没读出来：{{ failed }}</p>
        <p v-else-if="loading" class="mn-tk-muted" aria-busy="true">正在读资料…</p>
        <button v-for="r in found.slice(0, shown)" :key="r.key" type="button" class="mn-tks__row" :disabled="ro" data-testid="token-source-entry" @pointerdown="press($event, () => entrySource(r))" @keydown.enter.prevent="keyed(() => entrySource(r))" @dragstart.prevent>
          <PlaceHandle :entry="r.ref" :name="r.name" /><span class="mn-tks__name">{{ r.name }}</span><span class="mn-tk-muted">{{ r.note }}</span>
        </button>
        <p v-if="!loading && !failed && !found.length" class="mn-tk-muted mn-tks__hint">没有找到。</p>
      </template>
      <template v-else>
        <button type="button" class="trpg-btn trpg-btn--small" :disabled="ro" data-testid="token-source-blank" @pointerdown="press($event, () => blank)" @keydown.enter.prevent="keyed(() => blank)">＋ 新建空白临时棋子</button>
        <p v-if="failed || skins.error.value" role="alert">{{ failed || skins.error.value }}</p>
        <div class="mn-tks__grid">
          <button v-for="it in skins.items.value" :key="it.key" type="button" class="mn-tks__skin" :disabled="ro || !!it.disabled" :title="it.name" data-testid="token-source-skin" @pointerdown="press($event, () => skinSource(it))" @keydown.enter.prevent="keyed(() => skinSource(it))" @dragstart.prevent>
            <TokenFace big :look="plain(it.name, it.srcs[0])" :copy="it.copy" /><span>{{ it.name }}</span>
          </button>
        </div>
        <p v-if="!skins.loading.value && !skins.items.value.length" class="mn-tk-muted mn-tks__hint">素材库里还没有棋子图。</p>
      </template>
    </div>
  </div>
</template>
