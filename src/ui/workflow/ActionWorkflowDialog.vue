<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { stepTitle } from '../../stores/action-workflow-helpers'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import { useModalStore } from '../../stores/modal'
import { useAutoFill } from '../person/auto-fill'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'
import WorkflowCheckStep from './WorkflowCheckStep.vue'
import WorkflowConfigStep from './WorkflowConfigStep.vue'
import WorkflowDamageStep from './WorkflowDamageStep.vue'
import WorkflowEffectsStep from './WorkflowEffectsStep.vue'
import WorkflowSummaryStep from './WorkflowSummaryStep.vue'
import WorkflowTargetsStep from './WorkflowTargetsStep.vue'

const props = defineProps<{ actorId: string; itemId: string; itemDisplayName?: string; activityId?: string | null; mode?: 'create' | 'openDraft' | 'resume' }>()
const wf = useActionWorkflowStore()
const modal = useModalStore()
const autoFill = useAutoFill('actionWorkflow')

onMounted(() => {
  // 从地图挑选返回（mode === 'resume'）且已有同一草稿时，绝不重置 recipe 或已掷骰点
  if (props.mode === 'resume' && wf.hasDraft) return
  void wf.open(props.actorId, props.itemId, props.activityId, props.itemDisplayName, { mode: props.mode ?? 'create' })
})

const currentIdx = computed(() => wf.steps.indexOf(wf.currentStep))
const isFirst = computed(() => currentIdx.value <= 0)
const isLast = computed(() => wf.currentStep === 'summary')

function stepState(step: (typeof wf.steps)[number]): 'current' | 'blocked' | 'done' | 'pending' {
  if (wf.currentStep === step) return 'current'
  if (wf.blockersForStep(step).length) return 'blocked'
  if (wf.visitedSteps.has(step) || wf.steps.indexOf(step) < currentIdx.value) return 'done'
  return 'pending'
}

async function onConfirm(): Promise<void> {
  const ok = await wf.confirmCommit(autoFill.value)
  // 若仅填入输入框失败，保持汇总页打开以便点「重试填入输入框」（不会重复提交）
  if (ok && !wf.lastAutoFillFailed) modal.done()
}

function onRetryFill(): void {
  if (wf.retryAutoFill()) modal.done()
}
</script>

<template>
  <div class="pf wf-dialog" data-testid="wf-dialog">
    <div class="wf-top-bar">
      <div class="wf-stepper" role="navigation" aria-label="行动步骤">
        <template v-for="(s, idx) in wf.steps" :key="s">
          <div v-if="idx > 0" class="wf-step-line" :class="{ 'is-done': idx <= currentIdx }" />
          <button
            type="button"
            class="wf-step-node"
            :class="`is-${stepState(s)}`"
            :data-testid="`wf-node-${s}`"
            @click="wf.goStep(s)"
          >
            <span class="wf-step-dot">
              <Icon v-if="wf.blockersForStep(s).length" name="warning" :size="12" />
              <Icon v-else-if="stepState(s) === 'done'" name="check" :size="12" />
              <template v-else>{{ idx + 1 }}</template>
            </span>
            <span class="wf-step-label">{{ stepTitle(s, wf.prep) }}</span>
          </button>
        </template>
      </div>
      <label class="wf-auto-switch" title="开启后下次点[用]/[施]将自动尝试直达汇总">
        <Icon name="lightning" :size="14" />
        <span>自动</span>
        <Switch :model-value="wf.autoMode" label="自动模式" data-testid="wf-auto-toggle" @update:model-value="wf.setAutoMode" />
      </label>
    </div>

    <div v-if="wf.banner" class="wf-banner" role="alert" data-testid="wf-banner">
      <Icon name="warning" :size="17" />
      <div class="wf-banner__body">
        <strong>{{ wf.banner.title }}</strong>
        <p>{{ wf.banner.items.map((x) => `${stepTitle(x.step, wf.prep)} · ${x.label}：${x.detail}`).join('；') }}</p>
      </div>
      <button
        v-if="wf.banner.items[0] && wf.banner.items[0].step !== wf.currentStep"
        type="button"
        class="trpg-btn trpg-btn--small"
        data-testid="wf-banner-jump"
        @click="wf.goStep(wf.banner!.items[0]!.step)"
      >前往填写</button>
    </div>

    <div v-if="wf.returnStep && wf.currentStep !== 'summary'" class="wf-return-bar" data-testid="wf-return-bar">
      <span>正在微调「{{ stepTitle(wf.currentStep, wf.prep) }}」，改完后可一键回到汇总。</span>
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="wf.busy" data-testid="wf-return-summary" @click="wf.returnToSummary()">直接回汇总</button>
    </div>

    <div class="pf-body wf-body" :aria-busy="wf.loading || wf.busy || wf.committing">
      <p v-if="wf.error" class="trpg-field__error" role="alert" data-testid="wf-error">{{ wf.error }}</p>
      <p v-if="wf.loading" class="ps-drawer-note">正在读取规则数据与候选目标…</p>
      <template v-else-if="wf.prep">
        <WorkflowConfigStep v-if="wf.currentStep === 'config'" />
        <WorkflowTargetsStep v-else-if="wf.currentStep === 'targets'" />
        <WorkflowCheckStep v-else-if="wf.currentStep === 'check'" />
        <WorkflowDamageStep v-else-if="wf.currentStep === 'damage'" />
        <WorkflowEffectsStep v-else-if="wf.currentStep === 'effects'" />
        <WorkflowSummaryStep v-else-if="wf.currentStep === 'summary'" />
      </template>
    </div>

    <div class="pf-foot">
      <div class="pf-foot-row wf-foot-row">
        <Checkbox v-if="isLast" v-model="autoFill" class="pf-autofill" data-testid="wf-auto-fill">结果一并填入输入框</Checkbox>
        <button v-else type="button" class="trpg-btn trpg-btn--small" :disabled="wf.loading || wf.busy" data-testid="wf-auto-run" @click="wf.runAutoToSummary()">
          <Icon name="lightning" :size="13" /> 全自动算到底
        </button>
        <span class="pf-gap" />
        <button type="button" class="trpg-btn" :disabled="wf.committing" @click="modal.done()">{{ wf.committed ? '完成关闭' : '取消' }}</button>
        <button v-if="!isFirst && !wf.committed" type="button" class="trpg-btn" :disabled="wf.busy || wf.committing" data-testid="wf-prev" @click="wf.prevStep()">上一步</button>
        <button v-if="!isLast" type="button" class="trpg-btn trpg-btn--primary" :disabled="wf.loading || wf.busy" data-testid="wf-next" @click="wf.nextStep()">下一步</button>
        <button v-else-if="wf.committed && wf.lastAutoFillFailed" type="button" class="trpg-btn trpg-btn--primary" data-testid="wf-retry-autofill-foot" @click="onRetryFill">重试填入输入框</button>
        <button v-else-if="!wf.committed" type="button" class="trpg-btn trpg-btn--primary" :disabled="wf.loading || wf.busy || wf.committing || wf.blockers.length > 0" data-testid="wf-confirm" @click="onConfirm">
          {{ wf.committing ? '正在写入…' : '确认应用全部改动' }}
        </button>
      </div>
    </div>
  </div>
</template>
