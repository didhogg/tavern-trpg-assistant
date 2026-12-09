<script setup lang="ts">
import { computed } from 'vue'
import { useCheckMultiStore } from '../../stores/check-multi'
import type { ContestDefenderEntry } from '../../stores/check-multi-helpers'

const multi = useCheckMultiStore()
const res = computed(() => multi.contestResult)
const fillLabel = computed(() => (multi.fillState === 'done' ? '已填入 ✓' : multi.fillState === 'failed' ? '尚未填入，再试一次' : '填入酒馆输入框'))

const outcomeLabel = (d: ContestDefenderEntry): string => {
  if (!d.outcome) return d.error ?? '未完成'
  if (d.outcome === 'initiator') return `发起方胜 +${d.diff}`
  if (d.outcome === 'defender') return `应对方胜 +${Math.abs(d.diff ?? 0)}`
  return '平局 · 维持现状'
}
const outcomeTone = (d: ContestDefenderEntry): string => {
  if (d.outcome === 'initiator') return 'success'
  if (d.outcome === 'defender') return 'danger'
  return 'warn'
}
</script>

<template>
  <section v-if="res" class="trpg-dcheck__res trpg-dmulti__res" aria-label="对抗检定结果" aria-live="polite" data-testid="contest-result">
    <div class="trpg-dmulti__row-main trpg-dcontest__init-res">
      <span class="trpg-badge" data-tone="primary">发起</span>
      <b class="trpg-dmulti__total" :class="{ 'is-nat20': res.initiator.roll.natural === 20, 'is-nat1': res.initiator.roll.natural === 1 }" data-testid="contest-init-total">{{ res.initiator.roll.total }}</b>
      <span class="trpg-dmulti__who">
        <span class="trpg-dmulti__name">{{ res.initiator.name }} · {{ res.initiator.itemLabel }}</span>
        <small class="trpg-dice__small">{{ res.initiator.line }}</small>
      </span>
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :disabled="multi.contestRolling" @click="multi.rerollContestInitiator()">重掷</button>
    </div>

    <ul class="trpg-dmulti__rows" data-testid="contest-defender-rows">
      <li v-for="d in res.defenders" :key="d.actorId" class="trpg-dmulti__row">
        <div class="trpg-dmulti__row-main">
          <span class="trpg-dice__small">vs</span>
          <b class="trpg-dmulti__total">{{ d.total ?? '!' }}</b>
          <span class="trpg-dmulti__who">
            <span class="trpg-dmulti__name">{{ d.name }} · {{ d.itemLabel }}</span>
            <small v-if="d.error" class="trpg-field__error">{{ d.error }}</small>
            <small v-else class="trpg-dice__small">{{ d.line }}</small>
          </span>
          <span v-if="d.outcome" class="trpg-badge" :data-tone="outcomeTone(d)" data-testid="contest-outcome">{{ outcomeLabel(d) }}</span>
          <button v-if="!res.usePassive" type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet" :disabled="multi.contestRolling" @click="multi.rerollContestDefender(d.actorId)">重掷</button>
        </div>
      </li>
    </ul>

    <div class="trpg-dcheck__acts">
      <button type="button" class="trpg-btn trpg-btn--small" :disabled="multi.contestRolling" data-testid="contest-reroll-all" @click="multi.rollContest()">重掷整场</button>
      <span class="trpg-dcheck__spacer" />
      <button type="button" class="trpg-btn trpg-btn--small" data-testid="contest-copy" @click="multi.exportResult('contest', 'copy')">{{ multi.copied ? '已复制 ✓' : '复制' }}</button>
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" data-testid="contest-fill" @click="multi.exportResult('contest', 'fill')">{{ fillLabel }}</button>
    </div>
  </section>
</template>
