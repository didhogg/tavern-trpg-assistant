<script setup lang="ts">
// 高度一行（P8-6B 指令 §3.1①⑤）：常用的不用开弹窗。几枚一起时升降保留各自高低差。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapMovementStore } from '../../../stores/map-movement'
import { useMapTokensStore } from '../../../stores/map-tokens'

const props = defineProps<{ ids: string[] }>()
const emit = defineEmits<{ ruler: [] }>()
const map = useMapStore(), movement = useMapMovementStore(), tokens = useMapTokensStore()

const tokenOf = (id: string) => (map.current ? tokens.spot(map.current._id, id)?.token ?? null : null)
const many = computed(() => props.ids.length > 1)
const above = computed(() => { const t = props.ids[0] ? tokenOf(props.ids[0]) : null; return t ? movement.aboveOf(t) : 0 })
const locked = computed(() => map.readOnly || props.ids.every((id) => tokenOf(id)?.locked === true))
const unit = computed(() => (!map.gridOn || map.gridOn.units === 'ft' ? '尺' : map.gridOn.units))
const why = computed(() => (map.readOnly ? '这个窗口只能查看' : '位置锁着，先解开才能改高度'))
const nudge = (dir: 1 | -1, e: MouseEvent): void => void movement.rise(props.ids, dir * (e.shiftKey ? 1 : movement.heightStep))
const same = ref(false)
function setSame(e: Event): void {
  const v = Number((e.target as HTMLInputElement).value.replace(/−/g, '-'))
  if (Number.isFinite(v)) void movement.setAbove(props.ids, v)
  same.value = false
}
</script>

<template>
  <div class="mn-alt" data-testid="token-height">
    <template v-if="many">
      <button type="button" class="trpg-btn trpg-btn--small" :disabled="locked" :title="locked ? why : ''" data-testid="token-height-down" @click="nudge(-1, $event)">− 一起降</button>
      <button type="button" class="trpg-btn trpg-btn--small" :disabled="locked" :title="locked ? why : ''" data-testid="token-height-up" @click="nudge(1, $event)">＋ 一起升</button>
      <button type="button" class="trpg-btn trpg-btn--small" :disabled="locked" data-testid="token-height-land" @click="movement.setAbove(ids, 0)">全部落地</button>
      <input v-if="same" class="trpg-input mn-altr__input" type="text" inputmode="numeric" aria-label="设成这么高" data-testid="token-height-same-input" @change="setSame" @keydown.esc.stop="same = false">
      <button v-else type="button" class="trpg-btn trpg-btn--small" :disabled="locked" data-testid="token-height-same" @click="same = true">设成一样高…</button>
    </template>
    <template v-else>
      <span>高度</span>
      <button type="button" class="trpg-btn trpg-btn--small" :disabled="locked" :title="locked ? why : ''" aria-label="降一格" data-testid="token-height-down" @click="nudge(-1, $event)">−</button>
      <button type="button" class="trpg-btn trpg-btn--small mn-alt__now" title="打开高度尺" data-testid="token-height-now" @click="emit('ruler')">{{ above > 0 ? `▲ ${above} ${unit}` : above < 0 ? `▼ ${-above} ${unit}` : '地面' }}</button>
      <button type="button" class="trpg-btn trpg-btn--small" :disabled="locked" :title="locked ? why : ''" aria-label="升一格" data-testid="token-height-up" @click="nudge(1, $event)">＋</button>
      <button v-if="above" type="button" class="trpg-btn trpg-btn--small" :disabled="locked" data-testid="token-height-land" @click="movement.setAbove(ids, 0)">落地</button>
    </template>
    <span v-if="locked && !map.readOnly" class="mn-tk-muted">{{ why }}</span>
  </div>
</template>
