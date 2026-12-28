<script setup lang="ts">
// 左栏【棋子】（P8-6A §5.2）：只管「放什么上去」——NPC、敌人（名册里的本人，全战役一枚）、资料库条目、临时棋子。
// 已经在图上的棋子在【要素】里管，这里不列第二份。
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import type { EntryRef } from '../../../library/scopes'
import { findPersonToken } from '../../../core/map/token-data'
import { useAppStore } from '../../../stores/app'
import { useCampaignStore } from '../../../stores/campaign'
import { useMapStore } from '../../../stores/map'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { isTrashed, useRosterStore } from '../../../stores/roster'
import { useUiStore } from '../../../stores/ui'
import { useBrowse } from '../../assets/browse/use-browse'
import Icon from '../../kit/Icon.vue'
import Segmented from '../../kit/Segmented.vue'
import { wantTokens } from '../want-layer'
import TokenFace from './TokenFace.vue'
import PlaceHandle from './PlaceHandle.vue'
import { placeSource } from './place-source'
import { MAP_FLAG } from '../../../core/map/data'
import { tokenLook, type TokenLook } from '../../../core/map/token-look'
import { locateToken } from './open-token'
import { armed, startDrag, type PlaceSource } from './placing'

const emit = defineEmits<{ picked: [] }>()
const app = useAppStore(), campaign = useCampaignStore(), map = useMapStore(), tokens = useMapTokensStore(), roster = useRosterStore(), ui = useUiStore()
if (!roster.rows.length && !roster.loading) void roster.load()

type Tab = 'npc' | 'enemy' | 'lib' | 'temp'
const tab = ref<Tab>('npc')
const tabs = computed(() => [{ value: 'npc', label: 'NPC' }, { value: 'enemy', label: '敌人' }, ...(tokens.specs ? [{ value: 'lib', label: '资料' }] : []), { value: 'temp', label: '临时' }])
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
const people = computed(() => roster.rows.filter((r) => !isTrashed(r) && r.category === tab.value && match(r.name)))
const spots = computed(() => new Map(people.value.map((r) => [r.id, findPersonToken(map.wholeMap, r.id)])))
const where = (id: string): string => { const s = spots.value.get(id); return !s ? '' : s.folded ? '收在队伍里' : s.scene === map.current?._id ? '本图' : String(map.scenes.find((x) => x._id === s.scene)?.name ?? '别的图') }
/** 只读、没开图时不给拖（press / keyed 先挡掉），这里取到的一定能放。 */
const personSource = (id: string, name: string): PlaceSource => placeSource({ kind: 'actor', actor: id }, { name })!
function tapPerson(id: string, name: string): void {
  const s = spots.value.get(id)
  if (s) { locateToken(s); emit('picked') } else arm(personSource(id, name))
}

// ───── 资料库 ─────
interface LibRow { key: string; ref: EntryRef; name: string; note: string; size: number }
const kind = ref('all')
const kinds = computed(() => [{ value: 'all', label: '全部' }, ...(tokens.specs?.entries ?? []).map((e) => ({ value: e.prop, label: e.label }))])
const entries = shallowRef<LibRow[]>([])
const loading = ref(false), failed = ref('')
let loadedFor = ''
async function loadEntries(): Promise<void> {
  const owner = campaign.owner?.ownerKey, spec = tokens.specs
  if (!owner || !spec || loadedFor === `${owner}|${campaign.contextVersion}`) return
  loadedFor = `${owner}|${campaign.contextVersion}`
  loading.value = true; failed.value = ''
  try {
    const library = await app.svc().backend.kernelSave.libraryOf(owner), out: LibRow[] = []
    for (const e of spec.entries) {
      for (const row of await app.svc().backend.library.scoped.query(library, e.prop)) {
        const item = (row.item ?? {}) as Record<string, unknown>
        const name = String(item.name ?? '')
        if (!name) continue
        const cr = (item.cr as { cr?: unknown } | undefined)?.cr ?? item.cr
        out.push({ key: `${e.prop}|${(row.ref as EntryRef).set}|${(row.ref as EntryRef).hash}`, ref: row.ref as EntryRef, name, size: spec.stats(item).size ?? 1, note: [typeof cr === 'string' ? `CR ${cr}` : e.label, String(row.source ?? item.source ?? '')].filter(Boolean).join(' · ') })
      }
    }
    entries.value = out
  } catch (e) { loadedFor = ''; failed.value = e instanceof Error ? e.message : String(e) } finally { loading.value = false }
}
const found = computed(() => { const q = query.value.trim().toLowerCase(); return entries.value.filter((r) => (kind.value === 'all' || r.ref.prop === kind.value) && (!q || r.name.toLowerCase().includes(q) || r.note.toLowerCase().includes(q) || r.ref.hash.includes(q))) })
/** 到底自动接着读。 */
const shown = ref(80)
watch([query, kind, tab], () => { shown.value = 80 })
function scrolled(e: Event): void { const el = e.target as HTMLElement; if (el.scrollTop + el.clientHeight > el.scrollHeight - 200) { if (tab.value === 'lib') shown.value += 80; if (tab.value === 'temp') void skins.more() } }
const entrySource = (r: LibRow): PlaceSource => placeSource({ kind: 'entry', ...r.ref }, { name: r.name, size: r.size })!

// ───── 临时 ─────
const skins = useBrowse({ tab: computed(() => 'token') as never, scope: 'token-source' })
let skinsStarted = false
watch(tab, (t) => {
  query.value = ''
  if (t === 'lib') void loadEntries()
  if (t === 'temp' && !skinsStarted) { skinsStarted = true; void skins.start() }
})
watch(query, (q) => { if (tab.value === 'temp') skins.q.value = q })
const blank: PlaceSource = { label: '临时棋子', size: 1, run: (at, snap) => tokens.placeBlank(at, '', snap) }
const skinSource = (it: (typeof skins.items.value)[number]): PlaceSource => ({
  label: it.name, size: 1, run: async (at, snap) => {
    const got = await app.svc().assetCenter.pick('token', it.input)
    if (got.ok) await tokens.placeBlank(at, got.picked.src, snap)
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
    <Segmented v-model="tab" class="mn-tks__tabs" label="来源" :options="tabs" />
    <input v-model="query" class="trpg-input mn-tks__search" type="search" aria-label="搜索" :placeholder="tab === 'lib' ? '名字、挑战等级、来源' : '搜名字'" data-testid="token-search">
    <p v-if="!map.current" class="mn-tk-muted mn-tks__hint">先打开一张地图。</p>

    <div class="mn-tks__list" data-testid="token-source-list" @scroll.passive="scrolled">
      <template v-if="tab === 'npc' || tab === 'enemy'">
        <button v-for="r in people" :key="r.id" type="button" class="mn-tks__row" :disabled="ro" data-testid="token-source-person" @pointerdown="press($event, () => personSource(r.id, r.name), () => tapPerson(r.id, r.name))" @keydown.enter.prevent="tapPerson(r.id, r.name)" @dragstart.prevent>
          <PlaceHandle><TokenFace :look="tokens.personLook(r.id)" /></PlaceHandle><span class="mn-tks__name">{{ r.name }}</span><span class="mn-tk-muted">{{ where(r.id) }}</span>
        </button>
        <p v-if="!people.length" class="mn-tk-muted mn-tks__hint">{{ roster.loading ? '正在读…' : query ? '没有找到。' : `名册里还没有${tab === 'npc' ? ' NPC' : '敌人'}。` }} <button v-if="!roster.loading && !query" type="button" class="mn-link" @click="ui.go('people')">去人物页</button></p>
      </template>
      <template v-else-if="tab === 'lib'">
        <Segmented v-model="kind" label="类别" :options="kinds" />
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
