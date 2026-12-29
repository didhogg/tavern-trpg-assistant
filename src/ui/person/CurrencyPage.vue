<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useCampaignStore } from '../../stores/campaign'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { usePickStore } from '../../stores/pick'
import { savedRoster } from '../../rules/kernel/people-roster'
import type { KernelCampaign } from '../../schemas/kernel'
import { purseKey, type Coins, type CoinPreview, type CoinPurses, type CoinRequest, type Purse } from '../../rules/kernel/frame/coins'
import { openPick } from '../kit/open-pick'
import SelectField from '../kit/SelectField.vue'
import Segmented from '../kit/Segmented.vue'
import CoinFields, { parseCoinFields } from './CoinFields.vue'
import CoinTransfer from './CoinTransfer.vue'
import PickPursesPage, { pickPurse } from './PickPursesPage.vue'
import { coinName } from './view'
import type { CurrencyStart } from './currency-start'

const props = defineProps<{ start?: CurrencyStart }>()
const person = usePersonStore(), modal = useModalStore(), campaign = useCampaignStore()
const pick = usePickStore()
const actorId = person.id, context = campaign.contextVersion
const active = computed(() => !!actorId && person.id === actorId && campaign.contextVersion === context)
const keys = computed(() => info.value?.keys ?? [])
const info = shallowRef<CoinPurses | null>(null), preview = shallowRef<CoinPreview | null>(null)
const reading = ref(true), calculating = ref(false), saving = ref(false)
const readError = ref(''), previewError = ref(''), saveError = ref('')
const tab = ref<'cash' | 'transfer' | 'convert'>(props.start?.tab ?? (props.start?.from || props.start?.to?.length ? 'transfer' : 'cash')), cash = ref<'add' | 'spend'>('spend'), fields = ref<Record<string, string>>({})
const source = ref(purseKey(props.start?.from ?? { actorId: actorId ?? '' }))
const recipients = ref<Purse[]>((props.start?.to ?? []).map((p) => ({ ...p }))), each = ref(false), removed = ref('')
const roster = computed(() => savedRoster((campaign.workspace?.data.kernel as KernelCampaign | undefined)?.actors ?? []))
const living = computed(() => roster.value.filter(a => a.adjustments.trashed !== true))
const peopleInfo = shallowRef<CoinPurses | null>(null), pickerLoading = ref(false)
const who = computed(() => person.sheet?.name ?? person.row?.name ?? '')
const name = (key: string, short = false) => coinName(person.glossary, key, short ? 'short' : 'full')
const describe = (coins: Coins, short = false, unit = '', join = ' · ') => keys.value.flatMap(k => coins[k] ? [`${coins[k]}${unit || ' '}${name(k, short)}`] : []).join(join)
const purseName = (row: CoinPurses['wallets'][number]) => row.purse.containerId ? row.path.join(' › ') : '随身'
const wallets = computed(() => (info.value?.wallets ?? []).filter(w => w.purse.actorId === actorId && !!w.currency))
const wallet = computed(() => wallets.value.find(w => purseKey(w.purse) === source.value))
const options = computed(() => wallets.value.map(w => ({ value: purseKey(w.purse), label: tab.value === 'transfer' ? `${who.value} · ${purseName(w)}` : purseName(w) })))
const walletName = (p: Purse) => p.containerId ? wallets.value.find(w => purseKey(w.purse) === purseKey(p))?.path.join(' › ') ?? '容器' : p.actorId === actorId ? `${who.value} · 随身` : living.value.find(a => a.id === p.actorId)?.name ?? '收款人'
const remove = (p: Purse) => { recipients.value = recipients.value.filter(r => purseKey(r) !== purseKey(p)); if (recipients.value.length < 2) each.value = false }
const getWallet = (key: string) => (info.value?.wallets ?? []).find(w => purseKey(w.purse) === key) ?? peopleInfo.value?.wallets.find(w => purseKey(w.purse) === key)
const containers = () => (info.value?.wallets ?? []).filter(w => w.purse.containerId && w.purse.actorId === actorId)
const pickerOpen = computed(() => modal.top?.component === PickPursesPage)
const parsed = computed(() => parseCoinFields(keys.value, fields.value))
const request = computed<CoinRequest | null>(() => {
  if (!wallet.value || reading.value || !active.value) return null
  if (tab.value === 'convert') return { op: 'convert', purse: wallet.value.purse }
  const { amounts, invalid } = parsed.value
  if (invalid.length || !Object.keys(amounts).length) return null
  if (tab.value === 'transfer') return recipients.value.length ? { op: 'transfer', from: wallet.value.purse, to: recipients.value, amounts, each: each.value && recipients.value.length > 1 } : null
  return { op: cash.value, purse: wallet.value.purse, amounts }
})

async function choose() {
  if (!wallet.value || !active.value) return
  const from = wallet.value.purse
  openPick({ title: '选择收款人', done: '选好了', many: true,
    state: key => !pickerLoading.value && !getWallet(key)?.currency ? { no: '没有钱包' } : null,
    lost: () => active.value && wallets.value.some(w => purseKey(w.purse) === purseKey(from)) ? null : '转出钱包已不在',
    has: key => living.value.some(a => purseKey({ actorId: a.id }) === key) || containers().some(w => purseKey(w.purse) === key),
    finish: list => {
      if (pickerLoading.value) throw Error('钱包还在读取，请稍等')
      const valid = list.flatMap(p => { const w = getWallet(p.key); return w?.currency ? [w.purse] : [] })
      if (valid.length !== list.length) throw Error('请去掉没有钱包的收款人')
      recipients.value = valid; removed.value = ''
      if (valid.length < 2) each.value = false
    },
  }, '选择收款人', PickPursesPage, { width: 500, height: 560 }, { actors: () => living.value, containers, source: from, wallet: getWallet, loaded: () => !pickerLoading.value, coinKeys: () => keys.value })
  for (const r of recipients.value) pick.toggle(pickPurse(r, walletName(r)))
}

let readSeq = 0, previewSeq = 0, shownOp = ''
watch([active, () => campaign.workspace?.data.kernel], async () => {
  const n = ++readSeq
  readError.value = ''
  if (!actorId || !active.value) { info.value = null; reading.value = false; return }
  reading.value = true
  try {
    const found = await person.coinPurses([actorId])
    if (n !== readSeq) return
    info.value = found
    if (!wallet.value && wallets.value[0]) source.value = purseKey(wallets.value[0].purse)
    if (!wallets.value.length) readError.value = '没有可用的钱包'
  } catch (error) { if (n === readSeq) { info.value = null; readError.value = error instanceof Error ? error.message : String(error) } }
  finally { if (n === readSeq) reading.value = false }
}, { immediate: true, flush: 'sync' })

let pickSeq = 0
watch([pickerOpen, () => campaign.workspace?.data.kernel], async ([open]) => {
  const n = ++pickSeq
  if (!open || !active.value) { pickerLoading.value = false; return }
  pickerLoading.value = true
  try { const data = await person.coinPurses(living.value.map(a => a.id)); if (n === pickSeq) peopleInfo.value = data }
  catch (error) { if (n === pickSeq) { peopleInfo.value = null; console.warn('[trpg-assistant] 读取收款钱包失败', error) } }
  finally { if (n === pickSeq) pickerLoading.value = false }
}, { flush: 'sync' })

watch([living, wallets, source, active], () => {
  if (!info.value) return
  const invalid = recipients.value.filter(p => !active.value || purseKey(p) === source.value || (p.containerId ? !wallets.value.some(w => purseKey(w.purse) === purseKey(p)) : !(p.actorId === actorId || living.value.some(a => a.id === p.actorId))))
  if (invalid.length) { removed.value = '已去掉不再可用的收款钱包'; for (const p of invalid) remove(p) }
}, { flush: 'sync' })

watch(request, async (req) => {
  const n = ++previewSeq
  // 边打字边算：同一种操作先留着上一次的结果，不闪；算完之前确认按钮是灰的
  if (!req || req.op !== shownOp) preview.value = null
  shownOp = req?.op ?? ''; previewError.value = ''; calculating.value = !!req
  try { const result = await person.previewCoins(req); if (n === previewSeq) preview.value = result }
  catch (error) { if (n === previewSeq) preview.value = null; if (n === previewSeq) previewError.value = error instanceof Error ? error.message : String(error) }
  finally { if (n === previewSeq) calculating.value = false }
}, { immediate: true, flush: 'sync' })
watch([tab, cash, source, fields, recipients, each], () => { saveError.value = '' }, { flush: 'sync' })
onBeforeUnmount(() => { readSeq++; previewSeq++; pickSeq++; void person.previewCoins(null) })

const changeLine = computed(() => {
  const c = preview.value?.change
  if (!c) return ''
  const split = describe(c.broken, true, ' 枚', '、'), used = describe(c.used, true, ' 枚', '、'), returned = describe(c.returned, true, ' 枚', '、')
  return `${c.missing.map(k => name(k, true)).join('、')}不够：${[split && `拆开 ${split}`, used && `用 ${used} 抵`, returned && `找回 ${returned}`].filter(Boolean).join('，')}`
})
const after = computed(() => preview.value?.rows[0]?.after)
const action = computed(() => tab.value === 'transfer' ? '确认转账' : tab.value === 'convert' ? '换算' : cash.value === 'spend' ? '确认支出' : '确认收入')
const ready = computed(() => !!request.value && active.value && !person.readOnly && !saving.value && !calculating.value && !!preview.value?.changed)
async function save() {
  const req = request.value
  if (!ready.value || !req) return
  saving.value = true; saveError.value = ''
  const page = modal.top
  const names = recipients.value.map(walletName)
  const to = names.length > 3 ? `${names[0]}等 ${names.length} ${recipients.value.some(p => p.containerId) ? '份' : '人'}` : names.join('、')
  const label = req.op === 'transfer' ? `${who.value}转给${to}共 ${describe(preview.value?.split?.total ?? {}, true, '', '、')}` : req.op === 'convert' ? `${who.value}换算钱币` : `${who.value}${req.op === 'spend' ? '支出' : '收入'} ${describe(req.amounts, true, '', '、')}`
  try {
    if (await person.applyCoins(req, label)) { if (modal.top === page) modal.done() }
    else saveError.value = person.coinWriteError || '钱币没有保存，请重试'
  } finally { saving.value = false; await nextTick() }
}
function enter(event: KeyboardEvent) {
  if (event.isComposing || event.defaultPrevented || (event.target as Element).closest('button, [role="combobox"]')) return
  event.preventDefault(); void save()
}
</script>

<template>
  <div class="pf coin-page" data-testid="currency-page" @keydown.enter="enter">
    <div class="pf-body coin-body">
      <Segmented v-model="tab" label="钱币管理" :options="[{ value: 'cash', label: '收支', disabled: saving }, { value: 'transfer', label: '转账', disabled: saving }, { value: 'convert', label: '换算', disabled: saving }]" />
      <div class="coin-wallet"><span>{{ tab === 'transfer' ? '从' : '钱包' }}</span><SelectField :key="tab === 'transfer' ? 'from' : 'purse'" :model-value="source" :label="tab === 'transfer' ? '从' : '钱包'" :options="options" placeholder="正在算…" :disabled="saving || !options.length" @update:model-value="v => { if (v) source = v }" /></div>
      <template v-if="tab === 'cash'">
        <Segmented v-model="cash" label="收支方向" :options="[{ value: 'spend', label: '支出', disabled: saving }, { value: 'add', label: '收入', disabled: saving }]" />
        <CoinFields v-if="wallet?.currency" v-model="fields" :keys="keys" :glossary="person.glossary" :balance="wallet.currency" :invalid="parsed.invalid" :disabled="saving" />
      </template>
      <CoinTransfer v-else-if="tab === 'transfer' && wallet?.currency" v-model="each" :recipients="recipients" :amounts="parsed.amounts" :result="preview" :saving="saving" :wallet-name="walletName" :coin-name="name" :describe="describe" @pick="choose" @remove="remove">
        <CoinFields v-model="fields" :keys="keys" :glossary="person.glossary" :balance="wallet.currency" :invalid="parsed.invalid" :disabled="saving" />
      </CoinTransfer>
      <p v-if="!active" class="pf-error coin-error" role="alert">战役已切换，或这个人物已不在</p>
      <p v-else-if="readError || previewError" class="pf-error coin-error" role="alert">{{ readError || previewError }}</p>
      <p v-else-if="(reading || calculating) && !preview" class="coin-status" role="status">正在算…</p>
      <div v-else-if="preview && tab !== 'transfer'" class="coin-result" aria-live="polite" data-testid="coin-result">
        <p v-if="preview.shortfall" class="pf-error coin-error">还差 {{ describe(preview.shortfall) }}</p>
        <template v-else-if="tab === 'convert'">
          <p><b>现在</b> {{ describe(preview.rows[0].before) || '0' }}</p>
          <p v-if="preview.changed"><b>换算后</b> {{ describe(after!) || '0' }}</p>
          <p v-else>已经是最少枚数了</p>
        </template>
        <template v-else-if="after">
          <p v-if="changeLine">{{ changeLine }}</p>
          <p v-if="cash === 'spend'">{{ describe(after) ? `付完剩：${describe(after)}` : '付完一枚不剩' }}</p>
          <p v-else>收下后：{{ describe(after) }}</p>
        </template>
      </div>
      <p v-if="removed && tab === 'transfer'" class="coin-status" role="status">{{ removed }}</p>
      <p v-if="person.readOnly" class="coin-status">插件在另一个窗口里已打开，这个窗口只能查看。</p>
      <p v-if="saveError" class="pf-error coin-error" role="alert">{{ saveError }}</p>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" :disabled="saving" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!ready" :aria-busy="saving" :data-testid="tab === 'convert' ? 'currency-convert' : 'coin-confirm'" @click="save">{{ saving ? '正在保存…' : action }}</button>
    </div>
  </div>
</template>
