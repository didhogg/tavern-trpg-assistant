<script setup lang="ts">
// 人物加物品（线框 u4-pick；驾驶员 11-23 批）：和「从模板加入」同一个两栏页——左边库里的物品（本战役能看到的，和库同一份），
// 右边库里同一张资料卡；底栏 [加进背包 / 加这个职业 …]。选好后同一个弹窗里换成问答页（ask/ImportAsk.vue：作者「导入到人物」整路，
// 特性 / 熟练 / 起始装备随条目一起来，作者要问的一题一题答），确认后一条可撤销的改动。
import { computed, markRaw, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { addProps, type AddKind } from '../../rules/kernel/card-types'
import { usePersonStore } from '../../stores/person'
import { useUiStore } from '../../stores/ui'
import { useWarmupStore } from '../../stores/warmup'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import ErrorBanner from '../libview/ErrorBanner.vue'
import EntryPage from '../libview/EntryPage.vue'
import { pickKey, useNarrowPick, usePickList, type PickKeep } from '../libview/usePickList'
import ImportAsk from './ask/ImportAsk.vue'
import RacePickRows from './RacePickRows.vue'
import { raceKeyOf, raceParentOf } from './race-family'
import type { EntryRef } from '../../library/scopes'
import type { MulticlassGate } from '../../rules/kernel/person-views'
import { GATE_MODES, gateText, useGateMode } from './multiclass-gate'
import { openItemCard, openNewOwn } from './edit-open'
import { categoryLabel } from './status-spec'
import type { PickScope } from './pick-scope'
import { originKeys, refKeys } from './table/rows'

/**
 * choose：只选一条交回（职业流程里选子职业）——主按钮发 chosen，不进问答；later = 另给一个「稍后再选」按钮的字。
 * title：列表上方一句说明（如「为德鲁伊（2 级）选子职业」）。
 */
const props = withDefaults(defineProps<{ kind?: AddKind; replace?: { id: string; name: string }; keep?: PickKeep; choose?: boolean; later?: string; title?: string; backText?: string; query?: string; gate?: boolean; scope?: PickScope; editAfter?: boolean }>(),
  { kind: 'items', replace: undefined, keep: undefined, choose: false, gate: false, later: undefined, title: undefined, backText: undefined, query: undefined, scope: undefined, editAfter: false })
const emit = defineEmits<{ chosen: [ref: EntryRef, name: string]; later: []; back: [] }>()
const WORDS: Record<AddKind, { what: string; verb: string; eg: string }> = {
  items: { what: '物品', verb: '加进背包', eg: '治疗药水' }, conditions: { what: '状态或疾病', verb: '加给这个人', eg: '目盲' }, deities: { what: '神祇', verb: '选这位神', eg: '提尔' }, spells: { what: '法术', verb: '加进法术书', eg: '火焰箭' }, feats: { what: '专长', verb: '加给这个人', eg: '警觉' },
  races: { what: '种族', verb: '用这个种族', eg: '精灵' }, backgrounds: { what: '背景', verb: '用这个背景', eg: '侍僧' }, classes: { what: '职业', verb: '加这个职业', eg: '战士' },
  subclasses: { what: '子职业', verb: '选这个子职业', eg: '冠军' },
}
const words = computed(() => WORDS[props.kind])
const modal = useModalStore()
const toast = useToastStore()
/** 「加进来再改」的按钮字（自定义物品：从现成物品改）。 */
const verb = computed(() => (props.editAfter ? '加进来再改' : words.value.verb))
/** 职业行补生命骰、主属性（B3）：只读库条目自己的 system，不新增库字段。 */
function rowMeta(item: Record<string, unknown> | null | undefined): string {
  if (props.kind !== 'classes' || !item) return ''
  const system = (item as { system?: { hd?: { denomination?: string }; primaryAbility?: { value?: unknown } } }).system
  const hd = system?.hd?.denomination ? `生命骰 ${system.hd.denomination}` : ''
  const raw = system?.primaryAbility?.value
  const keys = Array.isArray(raw) ? raw : raw instanceof Set ? [...raw] : []
  const names = keys.map((key) => String((person.glossary?.tables?.abilities as Record<string, string> | undefined)?.[String(key)] ?? key))
  return [hd, names.length ? `主属性 ${names.join(' / ')}` : ''].filter(Boolean).join(' · ')
}
const person = usePersonStore()
/** 这一类东西人物页上不再有「新建」，选择页里给「去库里新建」（走库里同一套新建条目流程，存好回到这里选）：登记哪些类。法术是复杂条目，不做快捷新建（驾驶员 12-07）。 */
const NEW_IN_LIBRARY: AddKind[] = ['spells', 'items']
const newInLibrary = computed(() => NEW_IN_LIBRARY.includes(props.kind) && !props.choose)
/** 法术 / 状态：人物已经有的同一条（按库条目的编号对）；选择页上标「已有」，免得一条法术加两遍。 */
const owned = computed(() => {
  // 法术：人物身上的法术；状态 / 疾病：作者导入后是一件特性（和效果页同一份）
  const ownType = { spells: 'spell', conditions: 'feat' }[props.kind as string]
  if (!ownType || !person.sheet) return new Set<string>()
  const s = person.sheet
  return new Set(((s.items ?? []) as Array<{ id: string; type: string }>).filter((i) => i.type === ownType).flatMap((i) => originKeys(s, i.id)))
})
const isOwned = (r: EntryRef | null | undefined): boolean => !!r && refKeys(r).some((k) => owned.value.has(k))
const ui = useUiStore()
const scrollEl = ref<HTMLElement | null>(null)
const wide = computed(() => ui.layout === 'wide')
/** 组头「＋ 从库添加」带来的分类限制（只看这一组那一类；点「看全部」去掉）。 */
const scope = ref<PickScope | null>(props.scope ?? null)
const allow = shallowRef<Set<string> | null>(null)
const scoping = ref(false)
const { rows, error, q, source, sources, picked, load, shown, current, range, visible, ref_, lib } = usePickList((library) => {
  const prop = addProps(library.rule, props.kind)
  if (!prop) throw new Error(`这个规则没有${WORDS[props.kind].what}类条目`)
  return prop
}, scrollEl, WORDS[props.kind].what, props.keep, allow)
watch([rows, scope], async ([list, sc]) => {
  if (!list || !sc) { allow.value = null; return }
  if (sc.level !== undefined) { allow.value = new Set(list.filter((r) => Number((r.row.item as { level?: unknown } | null)?.level) === sc.level).map((r) => pickKey(r.row))); return }
  if (!sc.kind) { allow.value = null; return }
  // 物品：库里物品导入后是哪一类官方物品，由作者自己的判断算（后端 pickKinds）；一条都读不出来就不限制（不让列表变空）
  scoping.value = true
  const kinds = await person.pickKinds(list.map((r) => r.row.ref))
  scoping.value = false
  allow.value = kinds.some((k) => k) ? new Set(list.filter((_, i) => kinds[i] === sc.kind).map((r) => pickKey(r.row))) : null
}, { immediate: true })
/** 族头不是可选项；自动选到基础条目时，改选当前显示的第一个亚种。 */
watch(shown, () => {
  if (props.kind !== 'races' || !current.value || !rows.value) return
  const id = raceKeyOf(current.value.row.item)
  if (!id) return
  const baseSource = String((current.value.row.item as { source?: unknown } | null)?.source ?? '')
  const children = rows.value.filter((r) => (source.value === 'all' || r.row.source === source.value) && raceParentOf(r.row.item) === id && shown.value.some((x) => pickKey(x.row) === pickKey(r.row)))
  const child = children.find((r) => r.row.source === baseSource) ?? children[0]
  if (child) picked.value = pickKey(child.row)
}, { immediate: true, flush: 'post' })
if (props.query) q.value = props.query
/** 刚在库里新建的自制条目：库在后台整理好之前列表里还没有它，隔一会儿重读，最多等 30 秒。 */
const waitingNew = ref(!!props.query)
if (props.query) {
  let tries = 0
  const timer = setInterval(() => {
    if (shown.value.length || ++tries > 20) { clearInterval(timer); waitingNew.value = false; return }
    void load()
  }, 1500)
  onBeforeUnmount(() => clearInterval(timer))
}

// 兼职门槛：候选职业各自对照人物现在的属性（后端算，只读）；三档记在本机——严格 = 不满足的不能选，提示 = 写差在哪仍可选，不检查 = 不看
const { mode: gateMode, set: setGateMode } = useGateMode()
const gates = shallowRef(new Map<string, MulticlassGate | null>())
watch(() => (props.gate ? rows.value : null), async (list) => {
  if (!list) return
  const got = await person.multiclassGate(list.map((r) => r.row.ref))
  gates.value = new Map(list.map((r, i) => [pickKey(r.row), got[i] ?? null]))
}, { immediate: true })
const gateOf = (key: string): MulticlassGate | null => (props.gate && gateMode.value !== 'off' ? gates.value.get(key) ?? null : null)
const gateWhy = (key: string): string => { const gt = gateOf(key); return gt && !gt.ok ? gateText(gt, person.sheet, person.glossary) : '' }
const blocked = (key: string | null): boolean => !!key && gateMode.value === 'strict' && gateOf(key)?.ok === false

/** 选好了：同一个弹窗里换成问答页（作者「导入到人物」整路：特性、熟练、装备随条目一起来，要选的一题一题问）。 */
// 玩家挑条目的这几秒：作者导入要对照的官方资料没读过就先读（P7-8 ②，读过一次整次常驻）
useWarmupStore().ensureImport()
const asking = shallowRef<{ ref: EntryRef; name: string } | null>(null)
/** 问答页露面没有（P7-8 ①：作者没问题、直接写入的不换页，选择页按钮显示「正在加…」）。 */
const askShown = ref(false)
/** editAfter：选好加进来时先记下现有物品编号，加成功后等新物品出现在人物里再打开卡。 */
const beforeAdd = shallowRef<Set<string> | null>(null)
function add(): void {
  const cur = current.value
  if (!cur || person.readOnly || asking.value) return
  if (props.choose) { emit('chosen', cur.row.ref, String(cur.name)); return }
  if (props.editAfter) beforeAdd.value = new Set(((person.sheet?.items ?? []) as Array<{ id: string }>).map((i) => String(i.id)))
  askShown.value = false
  asking.value = { ref: cur.row.ref, name: String(cur.name) }
}
/** 等新物品出现在 person.sheet.items 里（importConfirm 写完不等人物重读），最多 10 秒；等不到 = null。 */
async function waitNewItem(before: Set<string>, ms: number): Promise<string | null> {
  const start = Date.now()
  for (;;) {
    const made = ((person.sheet?.items ?? []) as Array<{ id: string }>).find((i) => !before.has(String(i.id)))
    if (made) return String(made.id)
    if (Date.now() - start >= ms) return null
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
}
let waitingEdit = false
async function afterEdited(): Promise<void> {
  if (!props.editAfter || waitingEdit) return
  waitingEdit = true
  try {
    const id = await waitNewItem(beforeAdd.value ?? new Set<string>(), 10_000)
    if (id) {
      modal.popToRoot()
      openItemCard(id, 'detail', true)
    } else {
      toast.success('已加进背包')
      modal.close(true)
    }
  } finally { waitingEdit = false }
}
/** 窄屏：点一条先进资料页，资料页上才确认（驾驶员 11-25 评测：不跳过资料直接加；和从库里加人同一份走法）。 */
const { viewing, tap, backToList } = useNarrowPick(wide, picked, scrollEl)
const CardPane = markRaw(EntryPage)
</script>

<template>
  <ImportAsk v-if="asking" v-show="askShown" :entry-ref="asking.ref" :name="asking.name" :replace="replace" :embedded="editAfter" @shown="askShown = true" @back="asking = null" @done="afterEdited" />
  <div v-if="!asking || !askShown" class="tp" :data-viewing="viewing || undefined" data-testid="item-pick">
    <div v-show="wide || !viewing" class="tp-list">
      <p v-if="title" class="tp-title" data-testid="ip-title">{{ title }}</p>
      <div v-if="gate" class="tp-gate-mode" role="radiogroup" aria-label="兼职要求怎么管" data-testid="ip-gate-mode">
        <span>兼职要求</span>
        <button v-for="m in GATE_MODES" :key="m.value" type="button" class="trpg-btn trpg-btn--small" role="radio" :aria-checked="gateMode === m.value" :title="m.tip" :data-testid="`ip-gate-${m.value}`" @click="setGateMode(m.value)">{{ m.label }}</button>
      </div>
      <p v-if="scope" class="tp-scope" data-testid="ip-scope">{{ scoping ? '正在按分类筛选…' : `只看「${scope.label}」` }}<button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" data-testid="ip-scope-clear" @click="scope = null">看全部</button></p>
      <div class="lib-filter tp-search">
        <input v-model="q" class="trpg-input" type="search" :placeholder="`搜中英文名（如 ${words.eg}）`" :aria-label="`搜${words.what}的中英文名`" data-autofocus data-testid="ip-search" />
        <SelectField v-if="sources.length > 2" v-model="source" :options="sources" label="按来源筛选" data-testid="ip-source" />
      </div>
      <ErrorBanner v-if="error" :text="`没读出来：${error}`" what="读取物品" :actions="[{ label: '重试', run: load }]" />
      <div v-else-if="!rows" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /></div>
      <div v-else ref="scrollEl" class="lib-mscroll" :data-tall="(gate || kind === 'classes') || undefined">
        <div v-if="!shown.length" class="lib-state">
          <h3 v-if="waitingNew && q === query" data-testid="ip-waiting">刚存的「{{ query }}」正在整理进库，马上出现…</h3>
          <h3 v-else>{{ q.trim() ? `没找到「${q.trim()}」` : `库里开着的包里没有${words.what}` }}</h3>
          <p class="tp-hint">库里没有？到【库】页新建，再回来选。</p>
          <button v-if="q || source !== 'all'" type="button" class="trpg-btn trpg-btn--small" @click="q = ''; source = 'all'">清空筛选</button>
        </div>
        <RacePickRows v-else-if="kind === 'races'" :rows="shown" :all="rows" :picked="picked" :query="q" :source="source" :wide="wide" @pick="tap" />
        <div v-else class="lib-list" role="group" :aria-label="`${words.what}搜索结果`" :style="{ paddingTop: `${range.padTop}px`, paddingBottom: `${range.padBottom}px` }">
          <button v-for="r in visible" :key="pickKey(r.row)" class="lib-list__row tp-row" type="button" :aria-pressed="pickKey(r.row) === picked" :data-picked="pickKey(r.row) === picked || undefined" data-testid="ip-row" @click="tap(pickKey(r.row))">
            <span class="lib-name">{{ r.name }}<small v-if="kind === 'conditions'" class="tp-owned" data-testid="ip-category">{{ categoryLabel(r.row.ref.prop) }}</small><small v-if="isOwned(r.row.ref)" class="tp-owned" data-testid="ip-owned">已有</small><small v-if="rowMeta(r.row.item as Record<string, unknown>)" class="tp-row-meta">{{ rowMeta(r.row.item as Record<string, unknown>) }}</small><small v-if="gateWhy(pickKey(r.row))" class="tp-gate" :data-blocked="blocked(pickKey(r.row)) || undefined" :title="gateWhy(pickKey(r.row))" data-testid="ip-gate">{{ blocked(pickKey(r.row)) ? '✖ 不满足兼职要求：' : '⚠ 兼职要求：' }}{{ gateWhy(pickKey(r.row)) }}</small></span><span class="lib-src lib-end">{{ r.row.source ?? '' }}</span>
            <Icon v-if="!wide" name="caret-right" :size="14" class="tp-go" />
          </button>
        </div>
      </div>
      <div class="lib-count">{{ rows ? `共 ${shown.length} 条` : '正在读取…' }}<button v-if="newInLibrary" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet tp-newlib" :disabled="person.readOnly" data-testid="ip-new-in-library" @click="openNewOwn(kind)"><Icon name="plus" :size="13" />找不到？去库里新建{{ words.what }}</button></div>
    </div>
    <div v-if="wide || viewing" class="tp-card">
      <button v-if="!wide" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet tp-back" data-testid="ip-back-list" @click="backToList"><Icon name="caret-left" :size="14" />回到列表</button>
      <component :is="CardPane" v-if="ref_ && lib.campaignLib" :key="picked ?? ''" :entry-ref="ref_" :page-key="`item:${picked}`" body-only />
    </div>
    <div v-if="wide || viewing || later || backText" class="tp-bar">
      <button v-if="backText" class="trpg-btn" type="button" data-testid="ip-back" @click="emit('back')"><Icon name="caret-left" :size="14" />{{ backText }}</button>
      <span v-if="current && (wide || viewing)" class="tp-added">{{ current.name }}<small v-if="isOwned(current.row.ref)" class="tp-owned" data-testid="ip-owned-note">{{ kind === 'conditions' ? '已经加给这个人了' : '已经在你的法术书里了' }}</small></span>
      <span class="tp-gap" />
      <small v-if="picked && blocked(picked)" class="tp-gate-why" data-testid="ip-gate-why">{{ gateWhy(picked) }}；严格档不能选</small>
      <button v-if="later" class="trpg-btn" type="button" data-testid="ip-later" @click="emit('later')">{{ later }}</button>
      <button v-if="wide || viewing" class="trpg-btn trpg-btn--primary" type="button" :disabled="!ref_ || person.readOnly || blocked(picked)" data-testid="ip-add" :aria-busy="!!asking || undefined" @click="add"><Icon :name="choose ? 'check' : 'plus'" :size="14" />{{ asking ? '正在加…' : verb }}</button>
    </div>
  </div>
</template>
