<script setup lang="ts">
import { computed } from 'vue'
import { concPassedOf, effectiveHitOf } from '../../stores/action-workflow-helpers'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import type { CheckAdvMode } from '../../rules/kernel/checks'
import type { ActionTargetOut } from '../../rules/kernel/workflow-types'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'

const wf = useActionWorkflowStore()
const p = computed(() => wf.prep)
const isHeal = computed(() => !!p.value?.selected.isHeal)
/** 攻击类每一发命中各掷一次伤害（官方一样：卡上每次「伤害」按钮跟着上一发攻击）。 */
const perAttack = computed(() => !!p.value?.selected.hasAttack)
const hitRows = computed(() => wf.attacks.filter(effectiveHitOf))
const modeOpts = [
  { value: 'rule', label: '按规则' },
  { value: 'adv', label: '优势' },
  { value: 'dis', label: '劣势' },
]
const concPlan = (tid: string) => wf.recipe?.conc[tid]
const concPassed = (t: ActionTargetOut) => (wf.recipe ? concPassedOf(t, wf.recipe) : true)
const typeOf = (index: number) => wf.recipe?.damageTypes[String(index)] ?? ''
</script>

<template>
  <div v-if="p" class="wf-step" data-testid="wf-step-damage">
    <div class="wf-card">
      <div class="wf-card-head">
        <b>{{ isHeal ? '治疗 / 临时生命' : '伤害掷骰' }}</b>
        <span class="wf-gap" />
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="wf.busy" data-testid="wf-roll-damage" @click="wf.rollDamage()">
          {{ perAttack ? '命中的各发都掷' : (wf.damageResult ? '重掷' : isHeal ? '掷治疗' : '掷伤害') }}
        </button>
      </div>
      <div class="wf-roll-controls">
        <Checkbox v-if="!isHeal && !perAttack" :model-value="wf.damageCritical" data-testid="wf-crit-toggle" @update:model-value="wf.damageCritical = $event">重击 / 暴击骰</Checkbox>
        <input :value="wf.damageBonus" type="text" class="trpg-input wf-bonus" placeholder="额外公式如 +1d6" @change="wf.damageBonus = ($event.target as HTMLInputElement).value">
        <SelectField
          v-for="c in p.damageChoices"
          :key="c.index"
          :model-value="typeOf(c.index) || c.options[0]?.value || ''"
          :label="`伤害类型（${c.label}）`"
          :options="c.options"
          :data-testid="`wf-dmg-type-${c.index}`"
          @update:model-value="wf.setDamageType(c.index, String($event ?? ''))"
        />
      </div>
      <template v-if="perAttack">
        <p v-if="!hitRows.length" class="ps-drawer-note">没有命中的攻击，不用掷伤害。</p>
        <div v-for="row in hitRows" :key="row.id" class="wf-dmg-total" :data-testid="`wf-dmg-${row.id}`">
          <span>第 {{ row.index + 1 }} 发 · {{ row.targetId ? wf.targetsMap[row.targetId]?.name : '无目标' }}<em v-if="row.result?.critical" class="wf-tag wf-tag--crit">暴击</em></span>
          <template v-if="row.damage">
            <strong>{{ row.damage.total }}</strong>
            <span class="wf-muted">{{ row.damage.formula }}</span>
            <span v-for="(part, i) in row.damage.parts" :key="i" class="wf-badge">{{ part.total }} {{ part.typeLabel || '' }}</span>
          </template>
          <span v-else class="wf-req-tag" data-testid="wf-req-damage"><Icon name="warning" :size="13" /> 待掷伤害</span>
          <span class="wf-gap" />
          <button type="button" class="trpg-btn trpg-btn--small" :disabled="wf.busy" :data-testid="`wf-roll-dmg-${row.id}`" @click="wf.rollAttackDamage(row.id)">{{ row.damage ? '重掷' : '掷伤害' }}</button>
        </div>
      </template>
      <template v-else>
        <span v-if="!wf.damageResult" class="wf-req-tag" data-testid="wf-req-damage"><Icon name="warning" :size="13" /> 待掷{{ isHeal ? '治疗' : '伤害' }}公式</span>
        <div v-else class="wf-dmg-total" data-testid="wf-dmg-total">
          <span>公式：{{ wf.damageResult.formula }}</span>
          <strong>{{ p.damageDistribution ? '每发' : '总计' }} {{ wf.damageResult.total }}</strong>
          <span v-for="(part, i) in wf.damageResult.parts" :key="i" class="wf-badge">{{ part.total }} {{ part.typeLabel || '' }}</span>
        </div>
      </template>
    </div>

    <div v-if="wf.previews.length || wf.actionPlan?.tokenOutcomes.length" class="wf-previews" data-testid="wf-target-previews">
      <div v-for="tok in (wf.actionPlan?.tokenOutcomes ?? [])" :key="tok.targetId" class="wf-card" :data-testid="`wf-tok-preview-${tok.targetId}`">
        <div class="wf-card-head">
          <strong>{{ tok.name }} <small class="wf-pill">独立棋子</small></strong>
          <span class="wf-gap" />
          <span class="wf-hp-change">HP {{ tok.hpBefore }} → <b>{{ tok.hpAfter }}</b> / {{ tok.max }}</span>
          <span v-if="tok.tempAfter !== tok.tempBefore" class="wf-hp-change">临时 {{ tok.tempBefore }} → <b>{{ tok.tempAfter }}</b></span>
        </div>
        <p v-if="tok.notes.length" class="wf-muted">{{ tok.notes.join(' · ') }}</p>
      </div>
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
            <Segmented :model-value="concPlan(prev.actorId)?.mode ?? 'rule'" :options="modeOpts" label="专注检定优劣势" @update:model-value="wf.setConc(prev.actorId, { mode: $event as CheckAdvMode })" />
            <button type="button" class="trpg-btn trpg-btn--small" :disabled="wf.busy" :data-testid="`wf-roll-conc-${prev.actorId}`" @click="wf.rollTargetConcentration(prev.actorId)">
              {{ prev.conc ? '重掷专注' : '掷专注' }}
            </button>
          </div>
          <div class="wf-verdict-row">
            <span v-if="prev.conc" class="wf-roll-num">
              <b>{{ prev.conc.total }}</b>
              <em class="wf-tag" :class="concPassed(prev) ? 'wf-tag--hit' : 'wf-tag--miss'">{{ concPassed(prev) ? '专注维持' : '专注打断' }}</em>
            </span>
            <span v-else class="wf-muted">未掷专注（默认维持，可手判打断或点右掷骰）</span>
            <span class="wf-gap" />
            <button type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-selected': concPassed(prev) }" @click="wf.setConc(prev.actorId, { manualPassed: true })">维持</button>
            <button type="button" class="trpg-btn trpg-btn--small" :class="{ 'is-selected': !concPassed(prev) }" @click="wf.setConc(prev.actorId, { manualPassed: false })">打断</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
