<script setup lang="ts">
// 添加状态与效果（P8-6A，全插件唯一一个；页头 ＋、效果页「从库里加」、以后的棋子都开它）：用法和「加物品」一样——
// 左边点一行只是选中，右边看原文，按底栏的按钮才写。底栏该是哪一种在 core/status.ts（pickerBar），这里只画。
// 名单 = 官方状态登记 + 本战役开着的包里的状况 / 疾病 / 状态条目，不写死。宽屏两栏；窄屏点一行进原文页再返回。
import { computed, markRaw, nextTick, onMounted, ref, shallowRef, watch } from 'vue'
import { activeRows, levelOf, officialOf, pickerBar, pickerTag, remains, type ActiveRow, type LibStatus, type NamedStatus, type PickerBar, type StatusSheet } from '../../core/status'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useLibViewStore } from '../../stores/libview'
import { usePersonStore } from '../../stores/person'
import { useStatusNames } from '../../stores/status-names'
import { useStatusService } from '../../stores/status-service'
import { useToastStore } from '../../stores/toast'
import { useUiStore } from '../../stores/ui'
import ErrorBanner from '../libview/ErrorBanner.vue'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import EntryPage from '../libview/EntryPage.vue'
import { useNarrowPick } from '../libview/usePickList'
import { openNewEffect } from './effect-open'
import { categoryLabel, groupLabel } from './status-spec'
import NumIn from './table/NumIn.vue'
import { useActorName } from './use-actor-name'

const props = defineProps<{ actorId: string }>()
const app = useAppStore()
const campaign = useCampaignStore()
const lib = useLibViewStore()
const person = usePersonStore()
const ui = useUiStore()
const service = useStatusService()
const names = useStatusNames()
const toast = useToastStore()

const CardPane = markRaw(EntryPage)
const wide = computed(() => ui.layout === 'wide')
const scrollEl = ref<HTMLElement | null>(null)
const picked = ref<string | null>(null)
const { viewing, tap, backToList } = useNarrowPick(wide, picked, scrollEl)

const catalog = computed(() => names.catalog)
const sheet = shallowRef<StatusSheet | null>(null)
const error = ref('')
const loading = ref(true)
async function load(): Promise<void> {
  loading.value = true
  error.value = ''
  try {
    if (!lib.campaignLib || !lib.bound) await lib.load(app.svc(), campaign.owner?.ownerKey ?? null)
    const [, read] = await Promise.all([names.load(true), service.read(props.actorId)])
    sheet.value = read
  } catch (e) { error.value = e instanceof Error ? e.message : String(e) } finally { loading.value = false }
}
onMounted(load)

/** 正在看的这个人直接跟着页面读数走；别人的读数在每次写完后重读。 */
const now = computed<StatusSheet>(() => (person.id === props.actorId && person.sheet ? person.sheet as StatusSheet : sheet.value ?? {}))
const statuses = computed<NamedStatus[]>(() => names.statuses)
const active = computed(() => activeRows(now.value, statuses.value))
const ro = computed(() => campaign.readOnly)
const name = useActorName(() => props.actorId)

// ───── 名单 ─────
type Tab = 'all' | 'condition' | 'other' | 'disease'
const TABS: Array<{ id: Tab; label: string }> = [{ id: 'all', label: '全部' }, { id: 'condition', label: '状况' }, { id: 'other', label: '其他状态' }, { id: 'disease', label: '疾病' }]
const tab = ref<Tab>('all')
const query = ref('')
const source = ref('all')
const sources = computed(() => [{ value: 'all', label: '来源：全部' }, ...[...new Set(catalog.value.map((e) => e.source).filter(Boolean))].sort().map((s) => ({ value: s, label: s }))])

interface Item { key: string; name: string; entry: LibStatus | null; status: NamedStatus | null }
const statusItem = (s: NamedStatus): Item => ({ key: `status:${s.id}`, name: s.name, entry: s.entry, status: s })
const entryItem = (e: LibStatus): Item => ({ key: `entry:${e.prop}:${e.name}`, name: e.name, entry: e, status: null })
const listed = computed(() => statuses.value.filter((s) => s.hud !== false && s.special !== 'CONCENTRATING'))
const loose = computed(() => catalog.value.filter((e) => !officialOf(e, statuses.value)))
const everything = computed(() => [...listed.value.map(statusItem), ...loose.value.map(entryItem)])
const barOf = (i: Item): PickerBar => pickerBar(now.value, active.value, statuses.value, { statusId: i.status?.id ?? null, entry: i.entry })
const tags = computed(() => new Map(everything.value.map((i) => [i.key, pickerTag(barOf(i))])))
const matches = (i: Item): boolean => {
  const q = query.value.trim().toLowerCase()
  return (!q || [i.name, i.entry?.english ?? '', ...(i.status?.other ?? [])].some((n) => n.toLowerCase().includes(q)))
    && (source.value === 'all' || i.entry?.source === source.value)
}
interface Section { key: string; label: string; tab: Tab; items: Item[] }
const sections = computed<Section[]>(() => {
  const groups = [...new Set(listed.value.map((s) => s.group).filter((g): g is string => !!g))]
  const all: Section[] = [
    { key: 'condition', label: '状况', tab: 'condition', items: listed.value.filter((s) => s.condition && !s.group).map(statusItem) },
    ...groups.map((g): Section => ({ key: `group:${g}`, label: `${groupLabel(g)}（只能有一个）`, tab: 'condition', items: listed.value.filter((s) => s.group === g).map(statusItem) })),
    { key: 'other', label: '其他状态', tab: 'other', items: [...listed.value.filter((s) => !s.condition && !s.group).map(statusItem), ...loose.value.filter((e) => e.prop !== 'disease').map(entryItem)] },
    { key: 'disease', label: categoryLabel('disease'), tab: 'disease', items: loose.value.filter((e) => e.prop === 'disease').map(entryItem) },
  ]
  // 搜索时跨页签全搜
  return all.map((s) => ({ ...s, items: s.items.filter(matches) })).filter((s) => s.items.length && (query.value.trim() || tab.value === 'all' || tab.value === s.tab))
})
const shownItems = computed(() => sections.value.flatMap((s) => s.items))
const closed = ref(new Set<string>())
const fold = (key: string): void => { const n = new Set(closed.value); if (n.has(key)) n.delete(key); else n.add(key); closed.value = n }
/** 宽屏右边一直有东西看：没选、或选中的被筛掉了，就选第一条（和加物品一样）。 */
watch([shownItems, wide, loading], () => {
  if (!wide.value || loading.value || shownItems.value.some((i) => i.key === picked.value)) return
  picked.value = shownItems.value[0]?.key ?? null
}, { immediate: true })

// ───── 右边和底栏 ─────
const current = computed(() => everything.value.find((i) => i.key === picked.value) ?? null)
const bar = computed<PickerBar | null>(() => (current.value ? barOf(current.value) : null))
const facts = (s: NamedStatus): string => [s.coverBonus ? `AC 和敏捷豁免 +${s.coverBonus}` : '', s.levels ? `最多 ${s.levels} 级` : '', s.group ? '同组只能有一个' : ''].filter(Boolean).join('；')
/** 「来自昏迷」里点昏迷：跳到那一行（筛掉了的话先放开筛选）。 */
async function goto(statusId: string): Promise<void> {
  const key = `status:${statusId}`
  if (!shownItems.value.some((i) => i.key === key)) { query.value = ''; source.value = 'all'; tab.value = 'all' }
  closed.value = new Set()
  picked.value = key
  await nextTick()
  scrollEl.value?.querySelector('[data-picked]')?.scrollIntoView({ block: 'nearest' })
}

/** 写的时候按钮点不动，连点两下只写一次；写失败由操作层提示，界面照读数不变。 */
const busy = ref(false)
async function run(action: () => Promise<boolean>): Promise<void> {
  if (busy.value || ro.value) return
  busy.value = true
  try {
    await action()
    if (person.id !== props.actorId) sheet.value = await service.read(props.actorId)
  } finally { busy.value = false }
}
function add(): void {
  const i = current.value
  if (!i) return
  void run(() => (i.status ? service.toggleStatus(props.actorId, i.status.id, i.name, true) : service.toggleEntry(props.actorId, i.entry!, true)))
}
/** 和页头的 × 同一个动作：能关的来源一次全关、一步撤销。 */
function remove(row: ActiveRow | null): void {
  const i = current.value
  if (!i) return
  if (!row) { void run(() => service.toggleEntry(props.actorId, i.entry!, false)); return }
  const left = remains(row)
  void run(async () => { const ok = await service.dismiss(props.actorId, row); if (ok && left) toast.info(left); return ok })
}
/** 有等级的：加减只改这一格，按「确定」才写一次。 */
const draft = ref(0)
watch(() => [picked.value, current.value?.status ? levelOf(now.value, current.value.status.id) : 0] as const, ([, level]) => { draft.value = level }, { immediate: true })
const confirmLevel = (): void => { const i = current.value; if (i?.status) void run(() => service.setLevel(props.actorId, i.status!.id, i.name, draft.value)) }
const createNew = (): void => openNewEffect(props.actorId, shownItems.value.length ? '' : query.value.trim(), true)
</script>

<template>
  <div class="tp sp" :data-viewing="viewing || undefined" data-testid="status-picker">
    <div v-show="wide || !viewing" class="tp-list">
      <div class="sp-head">
        <div class="lib-filter tp-search">
          <input v-model="query" class="trpg-input" type="search" placeholder="搜中英文名（如 倒地、prone）" aria-label="搜状态和疾病" data-autofocus data-testid="sp-search">
          <SelectField v-if="sources.length > 2" v-model="source" :options="sources" label="按来源筛选" />
        </div>
        <div class="sp-tabs" role="tablist" aria-label="分类">
          <button v-for="t in TABS" :key="t.id" type="button" role="tab" class="trpg-btn trpg-btn--small" :aria-selected="tab === t.id" :data-testid="`sp-tab-${t.id}`" @click="tab = t.id">{{ t.label }}</button>
        </div>
      </div>
      <ErrorBanner v-if="error" :text="`没读出来：${error}`" what="读取状态名单" :actions="[{ label: '重试', run: load }]" />
      <div v-else-if="loading" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /></div>
      <div v-else ref="scrollEl" class="lib-mscroll sp-scroll">
        <section v-for="s in sections" :key="s.key" class="sp-sec" :data-testid="`sp-sec-${s.key}`">
          <button type="button" class="sp-fold" :aria-expanded="!closed.has(s.key)" @click="fold(s.key)"><Icon :name="closed.has(s.key) ? 'caret-right' : 'caret-down'" :size="13" />{{ s.label }}</button>
          <div v-if="!closed.has(s.key)" class="lib-list" role="group" :aria-label="s.label">
            <button v-for="i in s.items" :key="i.key" class="lib-list__row tp-row" type="button" :aria-pressed="i.key === picked" :data-picked="i.key === picked || undefined" :data-testid="`sp-item-${i.status?.id ?? i.name}`" @click="tap(i.key)">
              <span class="lib-name">{{ i.name }}<small v-if="tags.get(i.key)" class="tp-owned" data-testid="sp-tag">{{ tags.get(i.key) }}</small></span><span class="lib-src lib-end">{{ s.key === 'disease' ? i.entry?.source ?? '' : '' }}</span>
              <Icon v-if="!wide" name="caret-right" :size="14" class="tp-go" />
            </button>
          </div>
        </section>
        <div v-if="!sections.length" class="lib-state" data-testid="sp-empty"><h3>{{ query.trim() ? `没有找到「${query.trim()}」` : '没有找到' }}</h3></div>
      </div>
      <div class="lib-count">{{ loading ? '正在读取…' : `共 ${shownItems.length} 条` }}<button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet tp-newlib" :disabled="ro" data-testid="sp-new" @click="createNew"><Icon name="plus" :size="13" />新建效果</button></div>
    </div>
    <div v-if="wide || viewing" class="tp-card" data-testid="sp-card">
      <button v-if="!wide" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet tp-back" data-testid="sp-back" @click="backToList"><Icon name="caret-left" :size="14" />回到列表</button>
      <template v-if="current">
        <h3 class="sp-title" data-testid="sp-title">{{ current.name }}</h3>
        <component :is="CardPane" v-if="current.entry && lib.campaignLib" :key="current.key" :entry-ref="current.entry.refs[0]!" :page-key="`status:${current.key}`" body-only />
        <div v-else class="sp-plain">
          <p>{{ current.status ? facts(current.status) : '' }}</p>
          <p class="ps-drawer-note">这套资料里没有它的原文。</p>
        </div>
      </template>
    </div>
    <div v-if="wide || viewing" class="tp-bar" data-testid="sp-bar" :data-kind="bar?.kind">
      <template v-if="current && bar">
        <span class="tp-added">{{ current.name }}</span>
        <template v-if="bar.kind === 'swap'"><span class="sp-note">会换掉：{{ bar.replaces.join('、') }}</span></template>
        <template v-else-if="bar.kind === 'manual'">
          <span class="sp-note">已加上</span>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro || busy" data-testid="sp-remove" @click="remove(bar.row)">去掉</button>
        </template>
        <template v-else-if="bar.kind === 'brought' || bar.kind === 'mixed'">
          <span class="sp-note">来源：{{ bar.from.join('、') }}<template v-if="bar.kind === 'brought'"> · 只停用效果<template v-if="bar.keeps.length">，{{ bar.keeps.join('、') }}还在</template></template></span>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro || busy" data-testid="sp-remove" @click="remove(bar.row)">去掉</button>
        </template>
        <span v-else-if="bar.kind === 'derived'" class="sp-note">来自<button type="button" class="sp-jump" data-testid="sp-jump" @click="goto(bar.via)">{{ bar.from }}</button>，去掉{{ bar.from }}它才会没</span>
        <span v-else-if="bar.kind === 'auto'" class="sp-note">{{ bar.why }}</span>
        <template v-else-if="bar.kind === 'level'">
          <span class="sp-note">等级</span>
          <NumIn :value="draft" :min="0" :max="bar.max" step :label="`${current.name}等级`" :disabled="ro || busy" @set="(v: number) => (draft = v)" />
          <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="ro || busy || draft === bar.level" data-testid="sp-confirm" @click="confirmLevel">确定</button>
        </template>
        <template v-else-if="bar.kind === 'disabled'">
          <span class="sp-note">已停用</span>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro || busy" data-testid="sp-enable" @click="add">重新启用</button>
        </template>
        <span class="tp-gap" />
        <button v-if="bar.kind === 'add' || bar.kind === 'swap'" class="trpg-btn trpg-btn--primary" type="button" :disabled="ro || busy" :aria-busy="busy || undefined" data-testid="sp-add" @click="add"><Icon name="plus" :size="14" />加给{{ name }}</button>
      </template>
    </div>
  </div>
</template>
