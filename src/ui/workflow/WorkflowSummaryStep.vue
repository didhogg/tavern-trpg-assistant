<script setup lang="ts">
import { computed, ref } from 'vue'
import { copyText } from '../../host/clipboard'
import { effectiveHitOf, effectiveSavePassedOf, hasTargetDelta } from '../../stores/action-workflow-helpers'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import Icon from '../kit/Icon.vue'

const wf = useActionWorkflowStore()
const p = computed(() => wf.prep)
const copied = ref(false)

async function copySummary(): Promise<void> {
  if (!wf.summaryLine) return
  if (await copyText(wf.summaryLine)) {
    copied.value = true
    setTimeout(() => (copied.value = false), 1800)
  }
}

const changedPreviews = computed(() => wf.previews.filter(hasTargetDelta))

function previewDeltaText(prev: (typeof wf.previews)[number]): string {
  const parts: string[] = []
  if (prev.hpAfter !== prev.hpBefore || prev.appliedAmount !== 0) parts.push(`HP ${prev.hpBefore} → ${prev.hpAfter}`)
  if (prev.tempAfter !== prev.tempBefore) parts.push(`临时 ${prev.tempBefore} → ${prev.tempAfter}`)
  if (prev.acAfter !== prev.acBefore) parts.push(`AC ${prev.acBefore} → ${prev.acAfter}`)
  if (prev.concentrationCheck) parts.push(`专注 ${prev.concentrationEnded ? '打断' : '维持'}`)
  if (prev.effectsApplied.length) parts.push(`效果 ${prev.effectsApplied.map((e) => e.name).join('、')}`)
  return parts.join(' · ')
}

const configLines = computed(() => {
  if (!p.value) return []
  const lines = [`活动：${p.value.selected.name}`]
  if (p.value.usage.consumeSpellSlot && p.value.usage.spellSlot) {
    const s = p.value.slotOptions.find((o) => o.value === p.value!.usage.spellSlot)
    if (s) lines.push(`法术位：${s.label}`)
  } else if (p.value.usage.hasScalingNumber) {
    lines.push(`升阶档位：${p.value.usage.scalingValue}`)
  }
  const resNames = p.value.resources.filter((r) => r.checked).map((r) => r.label)
  if (resNames.length) lines.push(`消耗：${resNames.join('、')}`)
  if (p.value.usage.concentrationBegin) lines.push('开启专注')
  if (wf.report?.casterSummary?.length) lines.push(...wf.report.casterSummary)
  return lines
})
</script>

<template>
  <div v-if="p" class="wf-step" data-testid="wf-step-summary">
    <div class="wf-card">
      <div class="wf-card-head">
        <b>① 准备与消耗</b>
        <span class="wf-gap" />
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="wf-back-config" @click="wf.editFromSummary('config')">回去改</button>
      </div>
      <p class="wf-muted">{{ configLines.join(' · ') || '无需额外资源消耗' }}</p>
      <p v-if="p.selected.degraded && p.selected.degradedReason" class="wf-info-inline">
        <Icon name="info" :size="14" /> {{ p.selected.degradedReason }}
      </p>
    </div>

    <div v-if="wf.steps.includes('targets')" class="wf-card">
      <div class="wf-card-head">
        <b>② 目标</b>
        <span class="wf-gap" />
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="wf-back-targets" @click="wf.editFromSummary('targets')">回去改</button>
      </div>
      <p v-if="wf.skipTargets" class="wf-muted">不选目标，仅扣除自身资源与记录掷骰</p>
      <p v-else class="wf-muted">{{ wf.actionTargets.map((t) => `${t.name}${t.kind === 'token' ? '（棋子）' : t.kind === 'manual' ? '（手填）' : ''}`).join('、') || wf.selectedTargetIds.map((id) => wf.targetsMap[id]?.name ?? id).join('、') || '未选' }}（{{ wf.applyToTargets ? '同步改目标数据' : '只看不改目标' }}）</p>
    </div>

    <div v-if="wf.steps.includes('check')" class="wf-card">
      <div class="wf-card-head">
        <b>③ {{ p.selected.hasAttack ? '命中' : p.selected.hasSave ? '豁免' : p.selected.hasCheck ? '检定' : '公式' }}</b>
        <span class="wf-gap" />
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="wf-back-check" @click="wf.editFromSummary('check')">回去改</button>
      </div>
      <ul v-if="wf.attacks.length" class="wf-sum-list">
        <li v-for="(a, i) in wf.attacks" :key="a.id">
          第 {{ i + 1 }} 发（{{ wf.attackTargetMap[a.index] ? (wf.actionTargets.find((t) => t.id === wf.attackTargetMap[a.index])?.name ?? '独立目标') : a.targetId ? wf.targetsMap[a.targetId]?.name : '无目标' }}）：{{ a.result?.total ?? '手判' }} · {{ effectiveHitOf(a) ? (a.result?.critical ? '暴击命中' : '命中') : '未中' }}<template v-if="effectiveHitOf(a) && a.damage"> · 伤害 {{ a.damage.total }}</template>
        </li>
      </ul>
      <ul v-else-if="wf.saves.length || (wf.actionPlan?.tokenOutcomes.length)" class="wf-sum-list">
        <li v-for="s in wf.saves" :key="s.actorId">{{ s.actorName }}：{{ s.result?.total ?? '手判' }} · {{ effectiveSavePassedOf(s) ? '通过' : '失败' }}</li>
        <li v-for="tok in wf.actionPlan?.tokenOutcomes ?? []" :key="tok.targetId">{{ tok.name }}（棋子）：{{ tok.savePassed === null ? '待判定' : tok.savePassed ? '豁免通过' : '豁免失败' }}</li>
      </ul>
      <p v-else-if="wf.utilityResult" class="wf-muted">公式结果：{{ wf.utilityResult.total }}（{{ wf.utilityResult.formula }}）</p>
      <p v-else-if="wf.checks.length" class="wf-muted">{{ wf.checks.map((c) => `${c.actorName} ${c.result?.total ?? '-'}`).join(' · ') }}</p>
    </div>

    <div v-if="wf.steps.includes('damage')" class="wf-card">
      <div class="wf-card-head">
        <b>④ {{ p.selected.isHeal ? '治疗与血量变化' : '伤害与受创' }}</b>
        <span class="wf-gap" />
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="wf-back-damage" @click="wf.editFromSummary('damage')">回去改</button>
      </div>
      <p v-if="wf.damageResult"><b>总计 {{ wf.damageResult.total }}</b>（{{ wf.damageResult.formula }}）</p>
      <ul v-if="changedPreviews.length || wf.actionPlan?.tokenOutcomes.length" class="wf-sum-list">
        <li v-for="prev in changedPreviews" :key="prev.actorId">
          {{ prev.actorName }}：{{ previewDeltaText(prev) }}
        </li>
        <li v-for="tok in wf.actionPlan?.tokenOutcomes ?? []" :key="tok.targetId">
          {{ tok.name }}（棋子）：HP {{ tok.hpBefore }} → {{ tok.hpAfter }}<template v-if="tok.notes.length">（{{ tok.notes.join(' · ') }}）</template>
        </li>
      </ul>
    </div>

    <div v-if="wf.steps.includes('effects')" class="wf-card">
      <div class="wf-card-head">
        <b>⑤ 附带效果</b>
        <span class="wf-gap" />
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="wf-back-effects" @click="wf.editFromSummary('effects')">回去改</button>
      </div>
      <p class="wf-muted">
        {{ wf.previews.filter((t) => t.effectsApplied.length).map((t) => `${t.actorName}：${t.effectsApplied.map((e) => e.name + (e.refreshed ? '（刷新）' : '')).join('、')}`).join(' · ') || '不挂载额外效果' }}
      </p>
      <p v-if="wf.report?.enchanted" class="wf-muted">附魔：{{ wf.report.enchanted }}</p>
      <p v-if="wf.report?.formApplied.length" class="wf-muted">形态：{{ wf.report.formApplied.join('、') }}</p>
    </div>

    <div class="wf-card wf-log-card">
      <div class="wf-card-head">
        <b>战报预览</b>
        <span class="wf-gap" />
        <button v-if="wf.lastAutoFillFailed" type="button" class="trpg-btn trpg-btn--small" data-testid="wf-retry-autofill" @click="wf.retryAutoFill()">
          重试填入输入框
        </button>
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="wf-copy" @click="copySummary">
          <Icon :name="copied ? 'check' : 'copy'" :size="13" /> {{ copied ? '已复制' : '复制战报' }}
        </button>
      </div>
      <pre class="wf-log-pre" data-testid="wf-log-preview">{{ wf.summaryLine }}</pre>
    </div>
  </div>
</template>
