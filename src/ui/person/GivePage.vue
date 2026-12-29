<script lang="ts">
import { computed, ref, type Ref } from 'vue'
import type { RosterRow } from '../../rules/kernel/people'
import { CATEGORIES, isPinned, isTrashed } from '../../stores/roster'
import { freshFolds, useFolds } from '../kit/tree/folds'
import { plainRows } from '../kit/tree/plain'
import { hitRanges } from '../../core/map/journal'

export interface GiveNode { key: string; parent: string | null; name: string; actor?: RosterRow }

export function useGiveRows(actors: Ref<RosterRow[]>) {
  const query = ref(''), order = ref<'manual' | 'name'>('manual')
  const nodes = computed<GiveNode[]>(() => CATEGORIES.flatMap(({ id, label }): GiveNode[] => {
    const allowed = actors.value.filter((a) => a.category === id && !isTrashed(a))
    const manual = [...allowed.filter(isPinned), ...allowed.filter((a) => !isPinned(a))]
    if (order.value === 'name') manual.sort((a, b) => a.name.localeCompare(b.name, 'zh'))
    const kids = manual.map((a) => ({ key: a.id, parent: id, name: a.name, actor: a }))
    return kids.length ? [{ key: id, parent: null, name: label }, ...kids] : []
  }))
  const matches = computed(() => nodes.value.filter((n) => n.parent && (!query.value.trim() || hitRanges(n.name, query.value.trim()).length)))
  const members = (key: string) => nodes.value.filter((n) => n.parent === key)
  const folds = useFolds(ref(freshFolds()), { query, first: (k) => k === 'party', all: () => nodes.value.filter((n) => !n.parent && members(n.key).length).map((n) => n.key), stay: () => [] })
  const rows = computed(() => plainRows(nodes.value.filter((n) => n.parent ? matches.value.includes(n) : members(n.key).length), {
    id: (n) => n.key, parent: (n) => n.parent, name: (n) => n.name, kind: (n) => n.parent ? 'actor' : 'group',
    query: query.value, open: (id, fallback) => folds.isOpen(id, fallback),
  }))
  return { query, order, nodes, rows, members, folds }
}
</script>

<script setup lang="ts">
// 交给…（第 5 批）：把物品从这张人物卡交给另一张人物卡（队伍 / NPC / 敌人同一张列表，不分类别）。
// 单件可选给几个 / 全部；多件每件整叠给。规则、预览都在内核（previewGive / giveItems），这里只摆界面。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { onMounted, shallowRef, watch } from 'vue'
import { useCampaignStore } from '../../stores/campaign'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useRosterStore } from '../../stores/roster'
import { savedRoster } from '../../rules/kernel/people-roster'
import type { KernelCampaign } from '../../schemas/kernel'
import type { GivePreview, GiveRequest } from '../../rules/kernel/frame/commands-give'
import { named } from './view'
import { shownName } from './table/rows'
import { bagIcon } from './table/bag-display'
import { giveCounter, otherActors } from './give-targets'
import Icon from '../kit/Icon.vue'
import PersonLine from '../roster/PersonLine.vue'
import TreeTop from '../kit/tree/TreeTop.vue'
import TreeView from '../kit/tree/TreeView.vue'
import NumIn from './table/NumIn.vue'

type GiveInfo = GivePreview & { notes: number; links: number }
const props = defineProps<{ itemIds: string[]; /** 交完清掉选择模式里的勾选（批量条传进来）。 */ onDone?: () => void }>()
const person = usePersonStore(), campaign = useCampaignStore(), modal = useModalStore(), roster = useRosterStore()
const actorId = person.id, context = campaign.contextVersion
const active = computed(() => !!actorId && person.id === actorId && campaign.contextVersion === context)
const saving = ref(false), saveError = ref(''), previewError = ref(''), previewLoading = ref(false)
const preview = shallowRef<GiveInfo | null>(null), toId = ref<string | null>(null)
const roots = computed<any[]>(() => ((person.sheet?.items ?? []) as any[]).filter((i) => props.itemIds.includes(String(i.id))))
const itemsGone = computed(() => !!person.sheet && props.itemIds.some((id) => !roots.value.some((i) => String(i.id) === id)))
const single = computed<any | null>(() => props.itemIds.length === 1 ? roots.value[0] ?? null : null)
const singleQty = computed(() => Math.max(1, Math.floor(Number(single.value?.system?.quantity ?? 1))))
const canPickQty = computed(() => !!single.value && single.value.type !== 'container' && singleQty.value > 1)
const qty = ref(1)
const nameOf = (id: string): string => shownName(person.sheet!, id) || String(roots.value.find((i) => String(i.id) === id)?.name ?? (preview.value?.rows.find((r) => r.itemId === id)?.name ?? ''))
const fromName = computed(() => person.sheet?.name ?? preview.value?.from.name ?? '')

const actors = computed<RosterRow[]>(() => {
  const live = roster.rows
  const list = live.length ? live : savedRoster(((campaign.workspace?.data.kernel as KernelCampaign | undefined)?.actors ?? []))
  return otherActors(list, actorId ?? '')
})
onMounted(() => {
  if (!roster.rows.length) void roster.load().catch(() => undefined)
  else void roster.refresh().catch(() => undefined)
})
const { query, order, rows, members, folds } = useGiveRows(actors)
const unitLabel = computed(() => {
  const code = preview.value?.weight.unit ?? ((person.sheet?.items ?? []) as any[]).find((i) => i?.system?.weight?.units)?.system.weight.units ?? 'lb'
  return named(person.glossary, 'weightUnits', code) || String(code)
})
const fmt = (n: number): string => String(Math.round(n * 100) / 100)
const weightText = (a: RosterRow): string => a.weight ? `负重 ${fmt(a.weight.value)} / ${a.weight.max === null ? '不限' : fmt(a.weight.max)} ${unitLabel.value}` : ''
const toName = computed(() => actors.value.find((a) => a.id === toId.value)?.name ?? preview.value?.to.name ?? '')
const toggle = (key: string): void => { folds.setOpen(key, !folds.isOpen(key)) }
function select(id: string): void { if (saving.value || !active.value) return; toId.value = id; saveError.value = '' }
function openRow(node: GiveNode): void { if (node.actor) select(node.actor.id); else toggle(node.key) }
watch(() => props.itemIds.join(','), () => { saveError.value = '' })

const request = computed<GiveRequest | null>(() => {
  if (!active.value || itemsGone.value || !actorId || !toId.value || !roots.value.length) return null
  const items = props.itemIds.length === 1 && canPickQty.value
    ? [{ itemId: String(props.itemIds[0]), quantity: Math.min(singleQty.value, Math.max(1, Math.floor(qty.value || 1))) }]
    : props.itemIds.map((itemId) => ({ itemId }))
  return { from: actorId, to: toId.value, items }
})
let previewSeq = 0
watch(request, async (req) => {
  const n = ++previewSeq
  previewError.value = ''
  if (!req || !active.value) { preview.value = null; previewLoading.value = false; return }
  previewLoading.value = true // 上一次的结果留着，算好再换，页面不跳
  try {
    const got = await person.previewGive(req)
    if (n !== previewSeq) return
    preview.value = got
    if (!got) previewError.value = '没能算出结果，请重试'
  } catch (error) {
    if (n !== previewSeq) return
    preview.value = null; previewError.value = error instanceof Error ? error.message : String(error)
  } finally { if (n === previewSeq) previewLoading.value = false }
}, { immediate: true })
watch([toId, qty], () => { saveError.value = '' })

/** 交出的物品那一块：容器连里面的一起给（和交给谁无关，换人时不闪）。 */
const inside = ref<Record<string, string>>({})
watch(preview, (p) => {
  if (!p) return
  inside.value = Object.fromEntries(p.containers.flatMap((c) => {
    const what = [c.count ? `${c.count} 件东西` : '', c.hasCoins ? '钱币' : ''].filter(Boolean).join('和')
    return what ? [[c.itemId, `连里面${c.count ? ' ' : '的'}${what}一起给`]] : []
  }))
})
/** 交出以后那一块：对物品的影响。 */
const effects = computed<string[]>(() => {
  const p = preview.value
  if (!p) return []
  const off = [p.willUnequip ? '会卸下' : '', p.willUnattune ? (p.willUnequip ? '并解除同调' : '会解除同调') : ''].filter(Boolean).join('，')
  const along = [p.notes ? `${p.notes} 篇笔记` : '', p.links ? `${p.links} 项关联` : ''].filter(Boolean).join('、')
  return [off, along ? `${along}跟着走` : ''].filter(Boolean)
})
const ready = computed(() => active.value && !itemsGone.value && !!toId.value && !!preview.value && !previewLoading.value && !saving.value && !person.readOnly)
const confirmLabel = computed(() => saving.value ? '正在保存…' : toId.value && toName.value ? `交给${toName.value}` : '交给…')

function toastLabel(req: GiveRequest, to: string): string {
  if (props.itemIds.length === 1) {
    const item = single.value
    const n = req.items[0]?.quantity ?? singleQty.value
    return `已把 ${n} ${giveCounter(item)}${nameOf(String(item?.id ?? props.itemIds[0]))}交给${to}`
  }
  return `已把 ${props.itemIds.length} 件物品交给${to}`
}
async function save(): Promise<void> {
  const req = request.value
  if (!ready.value || !req || !toId.value) return
  saving.value = true; saveError.value = ''
  const page = modal.top, to = toName.value || '对方', label = toastLabel(req, to)
  try {
    if (await person.giveItems(req, label)) {
      if (modal.top === page) modal.done()
      props.onDone?.()
    } else saveError.value = person.giveWriteError || '物品没有保存，请重试'
  } finally { saving.value = false }
}
function enter(event: KeyboardEvent): void {
  if (event.isComposing || event.defaultPrevented || (event.target as Element).closest('button, input, [role="tree"]')) return
  event.preventDefault(); void save()
}
</script>

<template>
  <div class="pf give-page" data-testid="give-page" @keydown.enter="enter">
    <div class="pf-body">
      <p v-if="!active" class="pf-error coin-error" role="alert" data-testid="give-gone">战役已切换，或这个人物已不在</p>
      <p v-else-if="itemsGone" class="pf-error coin-error" role="alert" data-testid="give-gone">要交出的物品已经不在了</p>
      <section class="pf-card coin-pick give-pick">
        <h4>交给谁</h4>
        <TreeTop v-model:query="query" placeholder="搜人物…" :sort="order" :all-open="folds.allOpen.value" testid="give-pick" @sort="order = $event" @all="folds.toggleAll" />
        <div class="coin-pick-scroll">
          <p v-if="!actors.length" class="coin-status" data-testid="give-none">战役里还没有别的人物</p>
          <p v-else-if="query.trim() && !rows.length" class="coin-status">没有找到「{{ query.trim() }}」</p>
          <TreeView v-if="rows.length" :rows="rows" label="交给谁" testid="give-pick-tree" :keys="(event, row) => { if (event.key !== ' ' || (event.target as Element).closest('button,input')) return false; openRow(row.node); return true }" @open="(row) => openRow(row.node)" @toggle="(row) => toggle(row.key)">
            <template #before="{ row }">
              <input v-if="row.node.actor" class="give-radio" type="radio" name="give-to" :checked="toId === row.node.actor.id" :disabled="saving || !active" :aria-label="`交给 ${row.name}`" @click.stop @change="select(row.node.actor.id)">
            </template>
            <template #icon="{ row }">
              <PersonLine v-if="row.node.actor" part="avatar" :row="row.node.actor" :size="16" class="tv-icon" />
            </template>
            <template #after="{ row }">
              <small v-if="row.node.actor" class="coin-pick-count">{{ weightText(row.node.actor) }}</small>
              <small v-else class="coin-pick-count">{{ members(row.node.key).length }}</small>
            </template>
          </TreeView>
        </div>
      </section>

      <section v-if="roots.length" class="pf-card give-block" :class="{ 'give-block--many': !single }">
        <h4>交出的物品<small v-if="!single">{{ roots.length }} 件</small></h4>
        <ul class="give-items" data-testid="give-items">
          <li v-for="item in roots" :key="String(item.id)">
            <Icon :name="bagIcon(item)" :size="16" />
            <span class="give-items__name">{{ nameOf(String(item.id)) }}<small v-if="inside[String(item.id)]" data-testid="give-inside">{{ inside[String(item.id)] }}</small></span>
            <span v-if="canPickQty" class="give-qty"><NumIn :value="qty" :min="1" :max="singleQty" step label="给几个" :disabled="saving || !active" @set="(v) => (qty = v)" /><span data-testid="give-have">/ {{ singleQty }} {{ giveCounter(item) }}</span><button class="trpg-btn trpg-btn--small" type="button" :disabled="saving || !active" data-testid="give-all" @click="qty = singleQty">全部</button></span>
            <span v-else class="give-qty">{{ Math.max(1, Number(item.system?.quantity ?? 1)) }} {{ giveCounter(item) }}</span>
          </li>
        </ul>
      </section>

      <section class="pf-card give-block" :class="{ 'give-block--many': !single }" aria-live="polite">
        <h4>交出以后</h4>
        <div class="give-after">
          <p v-if="previewError" class="pf-error coin-error" role="alert">{{ previewError }}</p>
          <p v-else-if="!preview" class="coin-status" role="status">{{ previewLoading ? '正在算…' : '先选交给谁' }}</p>
          <div v-else class="give-after__in" data-testid="give-result" :aria-busy="previewLoading">
            <div v-if="preview.rows.length > 1" class="give-scroll"><table class="give-table">
              <thead><tr><th scope="col"><span class="trpg-sr-only">物品</span></th><th scope="col">{{ fromName }}</th><th scope="col">{{ preview.to.name }}</th></tr></thead>
              <tbody><tr v-for="row in preview.rows" :key="row.itemId"><th scope="row">{{ nameOf(row.itemId) }}</th><td>{{ row.fromBefore }} → {{ row.fromAfter }}</td><td>{{ row.toBefore }} → {{ row.toAfter }}</td></tr></tbody>
            </table></div>
            <dl class="give-lines">
              <template v-if="preview.rows.length === 1">
                <dt>{{ fromName }}</dt><dd>{{ preview.rows[0]!.fromBefore }} → {{ preview.rows[0]!.fromAfter }} {{ giveCounter(single) }}</dd>
                <dt>{{ preview.to.name }}</dt><dd>{{ preview.rows[0]!.toBefore }} → {{ preview.rows[0]!.toAfter }} {{ giveCounter(single) }}</dd>
              </template>
              <dt>{{ preview.to.name }}负重</dt>
              <dd :class="{ 'coin-error': preview.weight.over }" data-testid="give-weight">{{ fmt(preview.weight.before) }} → {{ fmt(preview.weight.after) }}{{ preview.weight.max === null ? '' : ` / ${fmt(preview.weight.max)}` }} {{ unitLabel }}<template v-if="preview.weight.over">，超重了</template></dd>
            </dl>
            <ul v-if="effects.length" class="give-effects" data-testid="give-warnings"><li v-for="(w, i) in effects" :key="i">{{ w }}</li></ul>
          </div>
        </div>
      </section>
      <p v-if="person.readOnly" class="coin-status">插件在另一个窗口里已打开，这个窗口只能查看。</p>
      <p v-if="saveError" class="pf-error coin-error" role="alert" data-testid="give-error">{{ saveError }}</p>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" :disabled="saving" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!ready" :aria-busy="saving" data-testid="give-confirm" @click="save">{{ confirmLabel }}</button>
    </div>
  </div>
</template>
