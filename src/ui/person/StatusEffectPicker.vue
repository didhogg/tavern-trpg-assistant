<script setup lang="ts">
// 添加状态与效果（P8-6A，全插件唯一一个；页头 ＋、效果页 ＋ 添加、以后的棋子都开它）：左边搜和点、点一下加再点一下去掉、不关窗；右边看库里原文。
// 名单 = 官方状态登记 + 本战役开着的包里的状况 / 疾病 / 状态条目，不写死。宽屏两栏；窄屏点名字或 ⓘ 滑进原文再返回。
import { computed, markRaw, onMounted, ref, shallowRef } from 'vue'
import { activeRows, entryOn, manualOn, officialOf, levelOf, levelPath, type ActiveRow, type LibStatus, type StatusMeta, type StatusSheet } from '../../core/status'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useLibViewStore } from '../../stores/libview'
import { useModalStore } from '../../stores/modal'
import { usePersonStore } from '../../stores/person'
import { useStatusService } from '../../stores/status-service'
import { useUiStore } from '../../stores/ui'
import ErrorBanner from '../libview/ErrorBanner.vue'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import EntryPage from '../libview/EntryPage.vue'
import { useNarrowPick } from '../libview/usePickList'
import EffectPage from './EffectPage.vue'
import { categoryLabel, groupLabel } from './status-spec'
import NumIn from './table/NumIn.vue'

const props = defineProps<{ actorId: string }>()
const app = useAppStore()
const campaign = useCampaignStore()
const lib = useLibViewStore()
const modal = useModalStore()
const person = usePersonStore()
const ui = useUiStore()
const service = useStatusService()

const CardPane = markRaw(EntryPage)
const wide = computed(() => ui.layout === 'wide')
const scrollEl = ref<HTMLElement | null>(null)
const picked = ref<string | null>(null)
const { viewing, tap, backToList } = useNarrowPick(wide, picked, scrollEl)

const catalog = shallowRef<LibStatus[]>([])
const sheet = shallowRef<StatusSheet | null>(null)
const error = ref('')
const loading = ref(true)
async function load(): Promise<void> {
  loading.value = true
  error.value = ''
  try {
    if (!lib.campaignLib || !lib.bound) await lib.load(app.svc(), campaign.owner?.ownerKey ?? null)
    const [entries, read] = await Promise.all([service.listCatalog(), service.read(props.actorId)])
    catalog.value = entries
    sheet.value = read
  } catch (e) { error.value = e instanceof Error ? e.message : String(e) } finally { loading.value = false }
}
onMounted(load)

/** 正在看的这个人直接跟着页面读数走；别人的读数在每次写完后重读。 */
const now = computed<StatusSheet>(() => (person.id === props.actorId && person.sheet ? person.sheet as StatusSheet : sheet.value ?? {}))
const statuses = computed<StatusMeta[]>(() => (person.glossary?.statuses ?? []) as StatusMeta[])
const active = computed(() => activeRows(now.value, statuses.value))
const ro = computed(() => campaign.readOnly)
const name = computed(() => (person.id === props.actorId ? String(person.sheet?.name ?? '') : ''))

const busy = ref<string | null>(null)
async function run(key: string, action: () => Promise<boolean>): Promise<void> {
  if (busy.value || ro.value) return
  busy.value = key
  try {
    await action()
    if (person.id !== props.actorId) sheet.value = await service.read(props.actorId)
  } finally { busy.value = null }
}

// ───── 名单 ─────
type Tab = 'all' | 'condition' | 'other' | 'disease' | 'custom'
const TABS: Array<{ id: Tab; label: string }> = [{ id: 'all', label: '全部' }, { id: 'condition', label: '状况' }, { id: 'other', label: '其他状态' }, { id: 'disease', label: '疾病' }, { id: 'custom', label: '自定义' }]
const tab = ref<Tab>('all')
const query = ref('')
const source = ref('all')
const sources = computed(() => [{ value: 'all', label: '来源：全部' }, ...[...new Set(catalog.value.map((e) => e.source).filter(Boolean))].sort().map((s) => ({ value: s, label: s }))])

interface Item { key: string; name: string; on: boolean; external: boolean; level: number | null; entry: LibStatus | null; status: StatusMeta | null }
const official = computed(() => {
  const by = new Map<string, LibStatus>()
  for (const e of catalog.value) { const s = officialOf(e, statuses.value); if (s && !by.has(s.id)) by.set(s.id, e) }
  return by
})
function statusItem(s: StatusMeta): Item {
  const on = manualOn(active.value, s.id)
  return { key: `status:${s.id}`, name: s.name, on, external: !on && active.value.some((r) => r.statusId === s.id), level: levelPath(s.id) ? levelOf(now.value, s.id) : null, entry: official.value.get(s.id) ?? null, status: s }
}
const entryItem = (e: LibStatus): Item => ({ key: `entry:${e.prop}:${e.name}`, name: e.name, on: entryOn(now.value, e), external: false, level: null, entry: e, status: null })
const listed = computed(() => statuses.value.filter((s) => s.hud !== false && s.special !== 'CONCENTRATING'))
const matches = (i: Item): boolean => {
  const q = query.value.trim().toLowerCase()
  return (!q || i.name.toLowerCase().includes(q) || (i.entry?.english ?? i.status?.id ?? '').toLowerCase().includes(q))
    && (source.value === 'all' || i.entry?.source === source.value)
}
const loose = computed(() => catalog.value.filter((e) => !officialOf(e, statuses.value)))
interface Section { key: string; label: string; tab: Tab; items: Item[]; group?: string; rows?: boolean }
const sections = computed<Section[]>(() => {
  const groups = [...new Set(listed.value.map((s) => s.group).filter((g): g is string => !!g))]
  const all: Section[] = [
    { key: 'condition', label: '状况', tab: 'condition', items: listed.value.filter((s) => s.condition && !s.group).map(statusItem) },
    ...groups.map((g): Section => ({ key: `group:${g}`, label: `${groupLabel(g)}（只能有一个）`, tab: 'condition', group: g, items: listed.value.filter((s) => s.group === g).map(statusItem) })),
    { key: 'other', label: '其他状态', tab: 'other', items: [...listed.value.filter((s) => !s.condition && !s.group).map(statusItem), ...loose.value.filter((e) => e.prop !== 'disease').map(entryItem)] },
    { key: 'disease', label: categoryLabel('disease'), tab: 'disease', rows: true, items: loose.value.filter((e) => e.prop === 'disease').map(entryItem) },
  ]
  // 搜索时跨页签全搜
  return all.map((s) => ({ ...s, items: s.items.filter(matches) })).filter((s) => s.items.length && (query.value.trim() || tab.value === 'all' || tab.value === s.tab))
})
const closed = ref(new Set<string>())
const fold = (key: string): void => { const n = new Set(closed.value); if (n.has(key)) n.delete(key); else n.add(key); closed.value = n }

function toggle(i: Item): void {
  if (i.status && i.level !== null) { setLevel(i, i.level ? 0 : 1); return }
  if (i.status) { void run(i.key, () => service.toggleStatus(props.actorId, i.status!.id, i.name, !i.on)); return }
  void run(i.key, () => service.toggleEntry(props.actorId, i.entry!, !i.on))
}
const setLevel = (i: Item, v: number): void => { void run(i.key, () => service.setLevel(props.actorId, i.status!.id, i.name, v)) }
/** 同组里现在开着的那个换成「无」。 */
const groupNone = (s: Section): void => { const on = s.items.find((i) => i.on); if (on) toggle(on) }
function dismissRow(r: ActiveRow): void {
  const first = r.sources.find((s) => s.dismiss)
  if (first) void run(r.key, () => service.dismiss(props.actorId, r.name, first))
}

// ───── 右边 ─────
const everything = computed(() => [...listed.value.map(statusItem), ...loose.value.map(entryItem)])
const current = computed(() => everything.value.find((i) => i.key === picked.value) ?? null)
const facts = (s: StatusMeta): string => [s.coverBonus ? `AC 和敏捷豁免 +${s.coverBonus}` : '', s.levels ? `最多 ${s.levels} 级` : '', s.group ? '同组只能有一个' : ''].filter(Boolean).join('；')

// ───── 自定义 ─────
const custom = computed(() => (now.value.effects ?? []).filter((e) => e.mark?.kind === 'custom') as Array<{ id: string; name?: string; disabled?: boolean; from?: { itemId: string } | null }>)
const forms = ref(0)
const save = (label: string, edits: Parameters<typeof service.apply>[2]): Promise<boolean> => service.apply(props.actorId, label, edits)
const toggleCustom = (e: { id: string; name?: string; disabled?: boolean }): void => {
  void run(`custom:${e.id}`, () => save(`${e.disabled ? '启用' : '停用'}效果「${e.name ?? ''}」`, [{ kind: 'effect', effectId: e.id, path: 'disabled', value: !e.disabled }]))
}
</script>

<template>
  <div class="tp sp" :data-viewing="viewing || undefined" data-testid="status-picker">
    <div v-show="wide || !viewing" class="tp-list">
      <div class="sp-head">
        <div class="lib-filter tp-search">
          <input v-model="query" class="trpg-input" type="search" placeholder="搜中英文名（如 倒地、prone）" aria-label="搜状态、疾病和效果" data-autofocus data-testid="sp-search">
          <SelectField v-if="sources.length > 2" v-model="source" :options="sources" label="按来源筛选" />
        </div>
        <div class="sp-tabs" role="tablist" aria-label="分类">
          <button v-for="t in TABS" :key="t.id" type="button" role="tab" class="trpg-btn trpg-btn--small" :aria-selected="tab === t.id" :data-testid="`sp-tab-${t.id}`" @click="tab = t.id">{{ t.label }}</button>
        </div>
      </div>
      <ErrorBanner v-if="error" :text="`没读出来：${error}`" what="读取状态名单" :actions="[{ label: '重试', run: load }]" />
      <div v-else-if="loading" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /></div>
      <div v-else ref="scrollEl" class="lib-mscroll sp-scroll">
        <section v-if="active.length && !query.trim()" class="sp-sec" data-testid="sp-sec-active">
          <button type="button" class="sp-fold" :aria-expanded="!closed.has('active')" @click="fold('active')"><Icon :name="closed.has('active') ? 'caret-right' : 'caret-down'" :size="13" />已生效（{{ active.length }}）</button>
          <div v-if="!closed.has('active')" class="ps-conds">
            <button v-for="r in active" :key="r.key" type="button" class="ps-cond" aria-pressed="true" :disabled="ro || !r.sources.some((s) => s.dismiss)" :title="r.sources.map((s) => s.label).join('、')" @click="dismissRow(r)">
              <Icon :name="r.sources.some((s) => s.dismiss) ? 'check' : 'lock'" :size="13" />{{ r.name }}<small v-if="r.level !== null">{{ r.level }}</small>
            </button>
          </div>
        </section>
        <section v-for="s in sections" :key="s.key" class="sp-sec" :data-testid="`sp-sec-${s.key}`">
          <button type="button" class="sp-fold" :aria-expanded="!closed.has(s.key)" @click="fold(s.key)"><Icon :name="closed.has(s.key) ? 'caret-right' : 'caret-down'" :size="13" />{{ s.label }}</button>
          <div v-if="!closed.has(s.key)" class="ps-conds" :data-rows="s.rows || undefined">
            <button v-if="s.group" type="button" class="ps-cond" :aria-pressed="!s.items.some((i) => i.on)" :disabled="ro || !!busy" data-testid="sp-none" @click="groupNone(s)">无</button>
            <span v-for="i in s.items" :key="i.key" class="ps-cond-wrap" :data-testid="`sp-item-${i.status?.id ?? i.name}`">
              <span v-if="i.level !== null" class="ps-cond ps-cond--level" :data-on="i.on || undefined">{{ i.name }}
                <NumIn :value="i.level" :min="0" :max="i.status?.levels ?? 6" step :label="`${i.name}等级`" :disabled="ro || !!busy" @set="(v: number) => setLevel(i, v)" />
              </span>
              <button v-else type="button" class="ps-cond" :aria-pressed="i.on" :disabled="ro" :aria-busy="busy === i.key || undefined" :title="i.external ? '别的东西带来的，再点是另外手动加一份' : undefined" @click="toggle(i); if (wide) picked = i.key">
                <Icon v-if="i.on" name="check" :size="13" /><Icon v-else-if="i.external" name="lock" :size="13" />{{ i.name }}<small v-if="s.rows && i.entry?.source">{{ i.entry.source }}</small>
              </button>
              <button type="button" class="ps-cond-info" :aria-label="`看「${i.name}」的说明`" data-testid="sp-info" @click="tap(i.key)"><Icon name="info" :size="14" /></button>
            </span>
          </div>
        </section>
        <section v-if="tab === 'custom' && !query.trim()" class="sp-sec" data-testid="sp-sec-custom">
          <div v-if="custom.length" class="ps-conds">
            <button v-for="e in custom" :key="e.id" type="button" class="ps-cond" :aria-pressed="!e.disabled" :disabled="ro" @click="toggleCustom(e)"><Icon v-if="!e.disabled" name="check" :size="13" />{{ e.name }}</button>
          </div>
          <EffectPage :key="forms" embedded mark="custom" kind="passive" :save-to="save" @done="forms++" />
        </section>
        <p v-if="!sections.length && tab !== 'custom'" class="ps-drawer-note">{{ query.trim() || source !== 'all' ? '没有符合的。' : '这套资料里没有这一类。' }}</p>
      </div>
    </div>
    <div v-if="wide || viewing" class="tp-card" data-testid="sp-card">
      <button v-if="!wide" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet tp-back" data-testid="sp-back" @click="backToList"><Icon name="caret-left" :size="14" />回到列表</button>
      <template v-if="current">
        <component :is="CardPane" v-if="current.entry && lib.campaignLib" :key="current.key" :entry-ref="current.entry.refs[0]!" :page-key="`status:${current.key}`" body-only />
        <div v-else class="sp-plain">
          <h3>{{ current.name }}</h3>
          <p>{{ current.status ? facts(current.status) : '' }}</p>
          <p class="ps-drawer-note">这套资料里没有它的原文。</p>
        </div>
      </template>
      <p v-else class="ps-drawer-note sp-plain">点名字旁的 ⓘ 在这里看原文。</p>
    </div>
    <div class="tp-bar">
      <span class="tp-added">{{ name }} 已生效 {{ active.length }} 项；连续点不关窗</span>
      <span class="tp-gap" />
      <button class="trpg-btn trpg-btn--primary" type="button" data-testid="sp-done" @click="modal.done()">完成</button>
    </div>
  </div>
</template>
