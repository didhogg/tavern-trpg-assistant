<script setup lang="ts">
// 生命（右栏和底部快捷栏同一个，P8-6A §8.2）：当前值点一下直接改；填数量点「伤害 / 治疗」，伤害先扣临时生命。
//   数量框回车 = 伤害；写 -5 是伤害 5，+5 是治疗 5。
import { computed, nextTick, ref } from 'vue'
import { hpShares } from '../../../core/map/token-hp'
import { useMapStore } from '../../../stores/map'
import { useMapTokensStore } from '../../../stores/map-tokens'

const props = defineProps<{ scene: string; id: string }>()
const map = useMapStore(), tokens = useMapTokensStore()
const found = computed(() => tokens.spot(props.scene, props.id))
const hp = computed(() => (found.value ? tokens.hpOf(found.value.token) : null))
const linked = computed(() => !!(found.value?.token.flags as { 'trpg-assistant'?: { personId?: string } } | undefined)?.['trpg-assistant']?.personId)
const ro = computed(() => map.readOnly)
const bar = computed(() => (hp.value ? hpShares(hp.value) : null))
const digits = (raw: string): number | null => { const s = raw.normalize('NFKC').replace(/\s/g, ''); return /^\d{1,5}$/.test(s) ? Number(s) : null }

const editing = ref(false), now = ref(''), nowBox = ref<HTMLInputElement | null>(null)
async function start(): Promise<void> {
  if (ro.value || !hp.value) return
  now.value = String(hp.value.value); editing.value = true
  await nextTick(); nowBox.value?.focus(); nowBox.value?.select()
}
function commit(): void {
  if (!editing.value) return
  editing.value = false
  const n = digits(now.value)
  if (n !== null && hp.value && n !== hp.value.value) void tokens.setHp(props.scene, props.id, { value: n })
}

const amount = ref(''), amountBox = ref<HTMLInputElement | null>(null)
/** 空着点按钮不写，焦点回到数量框；写完清空，焦点留着，接着扣下一次。 */
function apply(kind: 'damage' | 'heal'): void {
  const n = digits(amount.value.replace(/^\s*[+\-＋－]/, ''))
  if (n !== null && n > 0 && hp.value) { amount.value = ''; void tokens.setHp(props.scene, props.id, { [kind]: n }) }
  amountBox.value?.focus()
}
const enter = (): void => apply(/^\s*[+＋]/.test(amount.value) ? 'heal' : 'damage')

const adding = ref(false), max = ref('')
function add(): void {
  const n = Number(max.value)
  if (!Number.isFinite(n) || n < 1) return
  adding.value = false; max.value = ''
  void tokens.setHp(props.scene, props.id, { value: n, max: n })
}
function setTemp(v: string): void { const n = Number(v.trim() || 0); if (Number.isFinite(n) && n >= 0) void tokens.setHp(props.scene, props.id, { temp: n }) }
function setMax(v: string): void { const n = Number(v); if (Number.isFinite(n) && n >= 1) void tokens.setHp(props.scene, props.id, { max: n }) }
</script>

<template>
  <div class="mn-tkhp" data-testid="token-hp">
    <template v-if="hp">
      <div class="mn-tkhp__line">
        <span>生命</span>
        <input v-if="editing" ref="nowBox" v-model="now" class="trpg-input mn-tkhp__max" type="text" inputmode="numeric" autocomplete="off" aria-label="改当前生命" data-testid="token-hp-now-input" @keydown.enter.prevent="commit" @keydown.esc.stop.prevent="editing = false" @blur="commit">
        <button v-else type="button" class="mn-tkhp__now" aria-label="当前生命，点一下直接改" :disabled="ro" data-testid="token-hp-value" @click="start">{{ hp.value }}</button>
        <span>/</span>
        <input v-if="!linked" class="trpg-input mn-tkhp__max" type="text" inputmode="numeric" aria-label="生命上限" :value="hp.max" :disabled="ro" data-testid="token-hp-max" @change="setMax(($event.target as HTMLInputElement).value)">
        <span v-else>{{ hp.max }}</span>
        <label class="mn-tkhp__temp">临时<input class="trpg-input mn-tkhp__max" type="text" inputmode="numeric" aria-label="临时生命" :value="hp.temp" :disabled="ro" data-testid="token-hp-temp" @change="setTemp(($event.target as HTMLInputElement).value)"></label>
      </div>
      <div v-if="bar" class="mn-tkhp__bar" data-testid="token-hp-bar"><i :style="{ width: `${bar.value}%` }" /><b :style="{ width: `${bar.temp}%` }" /></div>
      <div v-if="!ro" class="mn-tkhp__act">
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="token-hp-damage" @click="apply('damage')">− 伤害</button>
        <input ref="amountBox" v-model="amount" class="trpg-input" type="text" inputmode="numeric" autocomplete="off" aria-label="伤害或治疗的数量" placeholder="数量" data-testid="token-hp-input" @keydown.enter.prevent="enter">
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="token-hp-heal" @click="apply('heal')">＋ 治疗</button>
      </div>
    </template>
    <template v-else-if="!linked && !ro">
      <button v-if="!adding" type="button" class="trpg-btn trpg-btn--small" data-testid="token-hp-add" @click="adding = true">＋ 添加生命值</button>
      <form v-else class="mn-tkhp__act" @submit.prevent="add"><input v-model="max" class="trpg-input" type="text" inputmode="numeric" aria-label="生命上限" placeholder="上限" data-testid="token-hp-new"><button type="submit" class="trpg-btn trpg-btn--small">好</button></form>
    </template>
  </div>
</template>
