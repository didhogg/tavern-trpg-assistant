<script setup lang="ts">
// 人物列表“紧凑”那一行里的三截：头像、名字后面的小标、血和 AC。人物列表和【关联 · 人物】共用，外面只管怎么摆。
import type { RosterRow } from '../../rules/kernel/people'
import { isPinned } from '../../stores/roster'
import Icon from '../kit/Icon.vue'
import { crText } from '../person/view'
import { usePersonLine } from './person-line'

const props = withDefaults(defineProps<{ row: RosterRow; part: 'avatar' | 'tags' | 'hp' | 'ac'; size?: number; /** 小标里要不要写「状态 几个」。 */ states?: boolean }>(), { size: 20, states: true })
const { usesCr, rank, pills, hp, hpMax, pct, tempPct, isLow, isDown, broken, src } = usePersonLine(() => props.row)
</script>

<template>
  <span v-if="part === 'avatar'" class="pp-avatar" :data-down="isDown || undefined" aria-hidden="true">
    <img v-if="src" :src="src" alt="" @error="broken = true" />
    <Icon v-else :name="row.type === 'character' || row.type === null ? 'user' : 'skull'" :size="size" />
    <span v-if="isDown" class="pp-avatar__down">倒</span>
  </span>
  <template v-else-if="part === 'tags'">
    <span class="pp-rank" data-testid="pp-rank" :aria-label="usesCr ? `挑战等级 ${crText(row.cr)}` : `总等级 ${row.level || '未设置'}`">{{ rank }}</span>
    <span v-if="row.inspiration" class="pp-insp" title="拥有灵感"><Icon name="star-fill" :size="12" /></span>
    <Icon v-if="isPinned(row)" name="push-pin-fill" :size="12" />
    <span v-if="row.exhaustion > 0" class="pp-badge pp-badge--warn">力竭 {{ row.exhaustion }}</span>
    <span v-if="states && pills.length" class="pp-pill pp-pill--more" :title="pills.join('、')">状态 {{ pills.length }}</span>
  </template>
  <div v-else-if="part === 'hp'" class="pp-hp">
    <template v-if="hp">
      <span class="pp-hp__num"><b>{{ hp.value }}</b> / {{ hpMax }}<em v-if="hp.temp"> +{{ hp.temp }}</em><span v-if="isDown" class="pp-badge pp-badge--danger">倒</span><span v-else-if="isLow" class="pp-badge pp-badge--danger">危</span></span>
      <span class="pp-bar" role="img" :aria-label="`生命 ${hp.value} / ${hpMax}`"><i :style="{ width: `${pct}%` }" :data-low="isLow || undefined" /><u v-if="tempPct" :style="{ width: `${tempPct}%` }" /></span>
      <slot name="hd" />
    </template>
    <span v-else class="pp-hp__none" aria-label="数值读不到">—</span>
  </div>
  <div v-else class="pp-ac" data-testid="pp-ac"><span v-if="row.loaded && row.ac !== null" class="pp-ac__box"><small>AC</small><b>{{ row.ac }}</b></span></div>
</template>
