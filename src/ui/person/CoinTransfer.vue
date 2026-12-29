<script setup lang="ts">
import { computed } from 'vue'
import type { Coins, CoinPreview, Purse } from '../../rules/kernel/frame/coins'
import { purseKey } from '../../rules/kernel/frame/coins'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ recipients: Purse[]; amounts: Coins; result: CoinPreview | null; saving: boolean; walletName: (purse: Purse) => string; coinName: (key: string, short?: boolean) => string; describe: (coins: Coins, short?: boolean, unit?: string, join?: string) => string }>()
const emit = defineEmits<{ pick: []; remove: [purse: Purse] }>()
const each = defineModel<boolean>({ required: true })
const input = computed(() => props.describe(props.amounts, true, '', '、'))
const shares = computed(() => props.recipients.some(p => p.containerId) ? '份' : '人')
const split = computed(() => props.result?.split)
</script>

<template>
  <div class="coin-recipients">
    <span>给</span>
    <div class="coin-chips" data-testid="coin-recipients">
      <button v-for="p in recipients" :key="purseKey(p)" class="trpg-btn trpg-btn--small" type="button" :disabled="saving" :aria-label="`去掉 ${walletName(p)}`" @click="emit('remove', p)">{{ walletName(p) }}<Icon name="x" :size="12" /></button>
    </div>
    <button type="button" class="trpg-btn trpg-btn--small" data-testid="coin-pick-open" :disabled="saving" @click="emit('pick')"><Icon name="plus" :size="14" />选择收款人</button>
  </div>
  <slot />
  <div v-if="recipients.length > 1" class="coin-modes" role="group" aria-label="分法">
    <label><input v-model="each" type="radio" :value="false" :disabled="saving" name="coin-split">一共给 {{ input || '这些' }}，{{ recipients.length }} {{ shares }}分</label>
    <small v-if="split">每{{ shares }}得 {{ describe(split.perShare, true, '', '、') || '0' }}<template v-for="r in split.extra" :key="purseKey(r.purse)">，{{ walletName(r.purse) }}多得 {{ describe(r.amounts, true, '', '、') }}</template></small>
    <label><input v-model="each" type="radio" :value="true" :disabled="saving" name="coin-split">给每{{ shares }} {{ input || '这么多' }}</label>
    <small v-if="split">一共要 {{ split.eachTotal ? describe(split.eachTotal, true, '', '、') : '超出安全整数范围' }}</small>
  </div>
  <div v-if="result?.shortage" class="coin-result"><p class="coin-error" role="alert">{{ coinName(result.shortage.key, true) }}不够：要 {{ result.shortage.need }}，现有 {{ result.shortage.have }}</p></div>
  <div v-else-if="result?.rows.length" class="coin-result coin-transfer-list" aria-live="polite" data-testid="coin-transfer-result">
    <p v-for="row in result.rows" :key="purseKey(row.purse)">
      <b>{{ walletName(row.purse) }}</b>
      <span v-for="k in row.changed" :key="k">{{ row.before[k] }} → {{ row.after[k] }} {{ coinName(k) }}</span>
      <span v-if="!row.changed.length">不变</span>
    </p>
  </div>
</template>
