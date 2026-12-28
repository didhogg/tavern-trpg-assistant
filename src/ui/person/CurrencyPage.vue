<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useCampaignStore } from '../../stores/campaign'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { purseKey, type Coins, type CoinPreview, type CoinPurses, type CoinRequest } from '../../rules/kernel/frame/coins'
import SelectField from '../kit/SelectField.vue'
import Segmented from '../kit/Segmented.vue'
import CoinFields, { parseCoinFields } from './CoinFields.vue'
import { coinName } from './view'

const person = usePersonStore(), modal = useModalStore(), campaign = useCampaignStore()
const actorId = person.id, context = campaign.contextVersion
const active = computed(() => !!actorId && person.id === actorId && campaign.contextVersion === context)
const keys = computed(() => info.value?.keys ?? [])
const info = shallowRef<CoinPurses | null>(null), preview = shallowRef<CoinPreview | null>(null)
const reading = ref(true), calculating = ref(false), saving = ref(false)
const readError = ref(''), previewError = ref(''), saveError = ref('')
const tab = ref('cash'), cash = ref<'add' | 'spend'>('spend'), fields = ref<Record<string, string>>({})
const source = ref(purseKey({ actorId: actorId ?? '' }))
const name = (key: string, short = false) => coinName(person.glossary, key, short ? 'short' : 'full')
const describe = (coins: Coins, short = false, unit = '', join = ' · ') => keys.value.flatMap(k => coins[k] ? [`${coins[k]}${unit || ' '}${name(k, short)}`] : []).join(join)
const purseName = (row: CoinPurses['wallets'][number]) => row.purse.containerId ? row.path.join(' › ') : '随身'
const wallets = computed(() => (info.value?.wallets ?? []).filter(w => w.purse.actorId === actorId && !!w.currency))
const wallet = computed(() => wallets.value.find(w => purseKey(w.purse) === source.value))
const options = computed(() => wallets.value.map(w => ({ value: purseKey(w.purse), label: purseName(w) })))
const parsed = computed(() => parseCoinFields(keys.value, fields.value))
const request = computed<CoinRequest | null>(() => {
  if (!wallet.value || reading.value || !active.value) return null
  if (tab.value === 'convert') return { op: 'convert', purse: wallet.value.purse }
  const { amounts, invalid } = parsed.value
  return invalid.length || !Object.keys(amounts).length ? null : { op: cash.value, purse: wallet.value.purse, amounts }
})

let readSeq = 0, previewSeq = 0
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

watch(request, async (req) => {
  const n = ++previewSeq
  preview.value = null; previewError.value = ''; calculating.value = !!req
  try { const result = await person.previewCoins(req); if (n === previewSeq) preview.value = result }
  catch (error) { if (n === previewSeq) previewError.value = error instanceof Error ? error.message : String(error) }
  finally { if (n === previewSeq) calculating.value = false }
}, { immediate: true, flush: 'sync' })
watch([tab, cash, source, fields], () => { saveError.value = '' }, { flush: 'sync' })
onBeforeUnmount(() => { readSeq++; previewSeq++; void person.previewCoins(null) })

const changeLine = computed(() => {
  const c = preview.value?.change
  if (!c) return ''
  const split = describe(c.broken, true, ' 枚', '、'), used = describe(c.used, true, ' 枚', '、'), returned = describe(c.returned, true, ' 枚', '、')
  return `${c.missing.map(k => name(k, true)).join('、')}不够：${[split && `拆开 ${split}`, used && `用 ${used} 抵`, returned && `找回 ${returned}`].filter(Boolean).join('，')}`
})
const after = computed(() => preview.value?.rows[0]?.after)
const action = computed(() => tab.value === 'convert' ? '换算' : cash.value === 'spend' ? '确认支出' : '确认收入')
const ready = computed(() => !!request.value && active.value && !person.readOnly && !saving.value && !calculating.value && !!preview.value?.changed)
async function save() {
  const req = request.value
  if (!ready.value || !req) return
  saving.value = true; saveError.value = ''
  const page = modal.top
  const who = person.sheet?.name ?? person.row?.name ?? ''
  const label = req.op === 'convert' ? `${who}换算钱币` : `${who}${req.op === 'spend' ? '支出' : '收入'} ${describe(req.amounts, true, '', '、')}`
  try {
    if (await person.applyCoins(req, label)) { if (modal.top === page) modal.done() }
    else saveError.value = person.coinWriteError || '钱币没有保存，请重试'
  } finally { saving.value = false }
}
function enter(event: KeyboardEvent) {
  if (event.isComposing || event.defaultPrevented || (event.target as Element).closest('button, [role="combobox"]')) return
  event.preventDefault(); void save()
}
</script>

<template>
  <div class="pf coin-page" data-testid="currency-page" @keydown.enter="enter">
    <div class="pf-body coin-body">
      <Segmented v-model="tab" label="钱币管理" :options="[{ value: 'cash', label: '收支', disabled: saving }, { value: 'convert', label: '换算', disabled: saving }]" />
      <div class="coin-wallet"><span>钱包</span><SelectField :model-value="source" label="钱包" :options="options" placeholder="正在算…" :disabled="saving || !options.length" @update:model-value="v => { if (v) source = v }" /></div>
      <template v-if="tab === 'cash'">
        <Segmented v-model="cash" label="收支方向" :options="[{ value: 'spend', label: '支出', disabled: saving }, { value: 'add', label: '收入', disabled: saving }]" />
        <CoinFields v-if="wallet?.currency" v-model="fields" :keys="keys" :glossary="person.glossary" :balance="wallet.currency" :invalid="parsed.invalid" :disabled="saving" />
      </template>
      <p v-if="!active" class="pf-error coin-error" role="alert">战役已切换，或这个人物已不在</p>
      <p v-else-if="readError || previewError" class="pf-error coin-error" role="alert">{{ readError || previewError }}</p>
      <p v-else-if="reading || calculating" class="coin-status" role="status">正在算…</p>
      <div v-else-if="preview" class="coin-result" aria-live="polite" data-testid="coin-result">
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
