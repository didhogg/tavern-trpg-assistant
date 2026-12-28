<script setup lang="ts">
// 生命值的加减（右栏和底部快捷栏同一个）：-5 -1 +1 +5，输入框里 +3 / -3 是加减、纯数字是改成这个数。
import { computed, ref } from 'vue'
import { useMapTokensStore } from '../../../stores/map-tokens'

const props = defineProps<{ scene: string; id: string; compact?: boolean }>()
const tokens = useMapTokensStore()
const found = computed(() => tokens.spot(props.scene, props.id))
const hp = computed(() => (found.value ? tokens.hpOf(found.value.token) : null))
const linked = computed(() => !!(found.value?.token.flags as { 'trpg-assistant'?: { personId?: string } } | undefined)?.['trpg-assistant']?.personId)
const text = ref(''), adding = ref(false), max = ref('')
const step = (n: number): void => { if (hp.value) void tokens.setHp(props.scene, props.id, { delta: n }) }
function enter(): void {
  const raw = text.value.normalize('NFKC').replace(/\s/g, ''), m = /^([+-]?)(\d{1,5})$/.exec(raw)
  if (!m || !hp.value) return
  const n = Number(m[2])
  text.value = ''
  void tokens.setHp(props.scene, props.id, m[1] ? { delta: m[1] === '-' ? -n : n } : { value: n })
}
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
  <div class="mn-tkhp" data-testid="token-hp" :data-compact="compact || undefined">
    <template v-if="hp">
      <div class="mn-tkhp__line">
        <span>生命值</span><b data-testid="token-hp-value">{{ hp.value }}</b><span>/</span>
        <input v-if="!linked && !compact" class="trpg-input mn-tkhp__max" type="text" inputmode="numeric" aria-label="生命上限" :value="hp.max" data-testid="token-hp-max" @change="setMax(($event.target as HTMLInputElement).value)">
        <span v-else>{{ hp.max }}</span>
        <label v-if="!compact" class="mn-tkhp__temp">临时<input class="trpg-input mn-tkhp__max" type="text" inputmode="numeric" aria-label="临时生命" :value="hp.temp" data-testid="token-hp-temp" @change="setTemp(($event.target as HTMLInputElement).value)"></label>
        <span v-else-if="hp.temp" class="mn-tk-muted">临时 {{ hp.temp }}</span>
      </div>
      <div v-if="!compact" class="mn-tkhp__bar"><i :style="{ width: `${Math.round(Math.min(1, hp.value / Math.max(1, hp.max)) * 100)}%` }" /></div>
      <div class="mn-tkhp__steps">
        <button v-for="n in [-5, -1]" :key="n" type="button" class="trpg-btn trpg-btn--small" :data-testid="`token-hp-${n}`" @click="step(n)">{{ n }}</button>
        <input v-model="text" class="trpg-input" type="text" autocomplete="off" aria-label="输入加减或新的生命值" placeholder="±值" data-testid="token-hp-input" @keydown.enter="enter">
        <button v-for="n in [1, 5]" :key="n" type="button" class="trpg-btn trpg-btn--small" :data-testid="`token-hp+${n}`" @click="step(n)">+{{ n }}</button>
      </div>
    </template>
    <template v-else-if="!linked">
      <button v-if="!adding" type="button" class="trpg-btn trpg-btn--small" data-testid="token-hp-add" @click="adding = true">＋ 添加生命值</button>
      <form v-else class="mn-tkhp__steps" @submit.prevent="add"><input v-model="max" class="trpg-input" type="text" inputmode="numeric" aria-label="生命上限" placeholder="上限" data-testid="token-hp-new"><button type="submit" class="trpg-btn trpg-btn--small">好</button></form>
    </template>
  </div>
</template>
