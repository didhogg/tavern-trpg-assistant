<script setup lang="ts">
import { computed } from 'vue'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import type { CheckAdvMode } from '../../rules/kernel/checks'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'

const wf = useActionWorkflowStore()
const p = computed(() => wf.prep)
const isHeal = computed(() => !!p.value?.selected.isHeal)
const modeOpts = [
  { value: 'rule', label: '按规则' },
  { value: 'adv', label: '优势' },
  { value: 'dis', label: '劣势' },
]

function toggleCrit(next: boolean): void {
  wf.damageCritical = next
  wf.damageResult = null
  wf.previews = []
}

function setConcMode(tid: string, mode: CheckAdvMode): void {
  const cur = wf.concStates[tid] ?? { mode: 'rule', bonus: '', result: null, manualPassed: null }
  wf.concStates = { ...wf.concStates, [tid]: { ...cur, mode } }
}

function setConcManual(tid: string, passed: boolean): void {
  const cur = wf.concStates[tid] ?? { mode: 'rule', bonus: '', result: null, manualPassed: null }
  wf.concStates = { ...wf.concStates, [tid]: { ...cur, manualPassed: passed } }
}

function concEffectivePassed(tid: string): boolean {
  const cs = wf.concStates[tid]
  if (!cs) return true
  if (cs.manualPassed !== null) return cs.manualPassed
  return cs.result ? cs.result.passed : true
}
</script>

<template>
  <div v-if="p" class="wf-step" data-testid="wf-step-damage">
    <div class="wf-card">
      <div class="wf-card-head">
        <b>{{ isHeal ? '治疗 / 临时生命' : '伤害掷骰' }}</b>
        <span v-if="!wf.damageResult" class="wf-req-tag" data-testid="wf-req-damage">
          <Icon name="warning" :size="13" /> 待掷{{ isHeal ? '治疗' : '伤害' }}公式
        </span>
      </div>
      <div class="wf-roll-controls">
        <Checkbox v-if="!isHeal" :model-value="wf.damageCritical" data-testid="wf-crit-toggle" @update:model-value="toggleCrit">重击 / 暴击骰</Checkbox>
        <input v-model="wf.damageBonus" type="text" class="trpg-input wf-bonus" placeholder="额外公式如 +1d6">
        <span class="wf-gap" />
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="wf.busy" data-testid="wf-roll-damage" @click="wf.rollDamage()">
          {{ wf.damageResult ? '重掷' : isHeal ? '掷治疗' : '掷伤害' }}
        </button>
      </div>
      <div v-if="wf.damageResult" class="wf-dmg-total" data-testid="wf-dmg-total">
        <span>公式：{{ wf.damageResult.formula }}</span>
        <strong>总计 {{ wf.damageResult.total }}</strong>
        <span v-for="(part, i) in wf.damageResult.parts" :key="i" class="wf-badge">{{ part.total }} {{ part.typeLabel || '' }}</span>
      </div>
    </div>

    <div v-if="wf.previews.length" class="wf-previews" data-testid="wf-target-previews">
      <div v-for="prev in wf.previews" :key="prev.actorId" class="wf-card" :data-testid="`wf-preview-${prev.actorId}`">
        <div class="wf-card-head">
          <strong>{{ prev.actorName }}</strong>
          <span class="wf-gap" />
          <span class="wf-hp-change">HP {{ prev.hpBefore }} → <b>{{ prev.hpAfter }}</b> / {{ prev.max }}</span>
          <span v-if="prev.tempAfter !== prev.tempBefore" class="wf-hp-change">临时 {{ prev.tempBefore }} → <b>{{ prev.tempAfter }}</b></span>
        </div>
        <ul v-if="prev.rows.length" class="wf-dmg-rows">
          <li v-for="(r, idx) in prev.rows" :key="idx">
            <span>{{ r.type || '普通' }}：{{ r.from }} → <b>{{ Math.abs(r.to) }}</b></span>
            <small v-if="r.notes.length" class="wf-muted">（{{ r.notes.join(' · ') }}）</small>
          </li>
        </ul>
        <div v-if="prev.concentrationCheck" class="wf-conc-victim" :data-testid="`wf-victim-conc-${prev.actorId}`">
          <div class="wf-roll-controls">
            <span>受创专注检定（DC {{ prev.concentrationCheck.dc }}，失血 {{ prev.concentrationCheck.lost }}）</span>
            <Segmented :model-value="wf.concStates[prev.actorId]?.mode ?? 'rule'" :options="modeOpts" label="专注检定优劣势" @update:model-value="setConcMode(prev.actorId, $event as CheckAdvMode)" />
            <button type="button" class="trpg-btn trpg-btn--small" :disabled="wf.busy" :data-testid="`wf-roll-conc-${prev.actorId}`" @click="wf.rollTargetConcentration(prev.actorId)">
              {{ wf.concStates[prev.actorId]?.result ? '重掷专注' : '掷专注' }}
            </button>
          </div>
          <div class="wf-verdict-row">
            <span v-if="wf.concStates[prev.actorId]?.result" class="wf-roll-num">
              <b>{{ wf.concStates[prev.actorId]!.result!.total }}</b>
              <em class="wf-tag" :class="concEffectivePassed(prev.actorId) ? 'wf-tag--hit' : 'wf-tag--miss'">
                {{ concEffectivePassed(prev.actorId) ? '专注维持' : '专注打断' }}
              </em>
            </span>
            <span v-else class="wf-muted">未掷专注（默认维持，可手判打断或点右掷骰）</span>
            <span class="wf-gap" />
            <button type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-selected': concEffectivePassed(prev.actorId) }" @click="setConcManual(prev.actorId, true)">维持</button>
            <button type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-selected': !concEffectivePassed(prev.actorId) }" @click="setConcManual(prev.actorId, false)">打断</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
