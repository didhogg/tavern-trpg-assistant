<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RestHealth, RestKind, RestRollGroup } from '../../rules/kernel/rest'
import { REST_HEALTH_MODES, useGroupRest } from '../../stores/group-rest'
import type { GroupRestMemberState } from '../../stores/group-rest-format'
import { useCampaignStore } from '../../stores/campaign'
import { useDiceStore } from '../../stores/dice'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Checkbox from '../kit/Checkbox.vue'
import SelectField from '../kit/SelectField.vue'
import RestTiming from '../person/RestTiming.vue'
import { useAutoFill } from '../person/auto-fill'
import GroupRestMember from './GroupRestMember.vue'

const props = defineProps<{ kind: RestKind; actorIds: string[]; onApplied?: () => void }>()
const modal = useModalStore()
const campaign = useCampaignStore()
const dice = useDiceStore()
const toast = useToastStore()
const autoFill = useAutoFill(props.kind === 'short' ? 'shortRest' : 'longRest')
const title = props.kind === 'short' ? '短休' : '长休'
const modes = REST_HEALTH_MODES(props.kind)

const rest = useGroupRest(props.kind, props.actorIds)
const rerollScope = ref<'all' | RestRollGroup>('all')
const rollScopeOptions = [{ value: 'all', label: '全部骰' }, { value: 'health', label: '仅回血' }, { value: 'recovery', label: '仅恢复次数' }]
const disabled = computed(() => rest.saving.value || campaign.readOnly)
const confirmable = computed(() => rest.includedCount.value > 0 && !rest.anyBusy.value && !rest.anyError.value && !disabled.value)
const globalHealthLabel = computed(() => modes.find((m) => m.value === rest.globalPlan.health)?.label ?? '')

function mutateMember(m: GroupRestMemberState, fn: (target: GroupRestMemberState) => void, refresh = true): void {
  fn(m)
  if (refresh) rest.refreshMember(m.id)
}

async function confirm(): Promise<void> {
  if (!confirmable.value) return
  const key = modal.top?.key
  const out = await rest.confirmAll()
  if (!out?.ok) return
  const r = out.record
  const rec = dice.record({
    source: 'rest',
    title: r.title,
    subtitle: r.subtitle,
    note: r.note,
    expression: `多人${title}`,
    formula: `多人${title}`,
    mode: 'normal',
    total: r.total,
    line: r.line,
    details: r.details,
    applied: true,
  })
  if (autoFill.value && !dice.fill(rec)) {
    toast.info(`已完成多人${title}，但未找到酒馆输入框，可在骰盘「最近」里手动复制或填入`)
  }
  props.onApplied?.()
  if (modal.top?.key === key) modal.done()
}
</script>

<template>
  <div class="pf rest-drawer" :data-testid="`group-rest-${kind}`">
    <section class="rest-summary" aria-live="polite">
      <b>多人{{ title }}</b>
      <strong data-testid="gr-summary">共 {{ rest.members.length }} 人 · 已参与 {{ rest.includedCount.value }} 人</strong>
      <span class="rest-muted">{{ rest.loading.value ? '正在读取…' : rest.anyBusy.value ? '更新中…' : '待确认' }}</span>
    </section>

    <div class="pf-body" :aria-busy="rest.anyBusy.value || rest.saving.value">
      <p v-if="rest.error.value" class="trpg-field__error" role="alert">{{ rest.error.value }}</p>

      <div class="rest-fields">
        <span>全员生命恢复方式</span>
        <SelectField :model-value="rest.globalPlan.health" label="全员生命恢复方式" :options="modes" :disabled="disabled" data-testid="gr-health-mode" @update:model-value="rest.globalPlan.health = $event as RestHealth" />
        <label v-if="rest.globalPlan.health === 'formula'">骰式 <input v-model="rest.globalPlan.formula" type="text" class="trpg-input rest-formula" placeholder="例如 2d6+2" :disabled="disabled" data-testid="gr-formula"></label>
        <label v-if="rest.globalPlan.health === 'fixed' || rest.globalPlan.health === 'percent'">{{ rest.globalPlan.health === 'fixed' ? '恢复点数' : '恢复生命上限的百分比' }}
          <input v-model.number="rest.globalPlan.amount" type="number" min="0" :max="rest.globalPlan.health === 'percent' ? 100 : undefined" class="trpg-input rest-number" :disabled="disabled">
        </label>
      </div>

      <RestTiming v-model:duration="rest.globalPlan.duration" v-model:periods="rest.globalPlan.periods" :available="rest.availablePeriods.value" :disabled="disabled" />

      <div class="gr-toolbar">
        <b>成员预览与单人微调</b>
        <div class="gr-toolbar-btns">
          <button type="button" class="ps-link-btn" :disabled="disabled" @click="rest.setAllIncluded(true)">全选参与</button>
          <button type="button" class="ps-link-btn" :disabled="disabled" @click="rest.setAllExpanded(true)">全员展开</button>
          <button type="button" class="ps-link-btn" :disabled="disabled" @click="rest.setAllExpanded(false)">全部收起</button>
        </div>
      </div>

      <div class="gr-list" data-testid="gr-list">
        <GroupRestMember
          v-for="m in rest.members"
          :key="m.id"
          :member="m"
          :kind="kind"
          :global-health="rest.globalPlan.health"
          :global-health-label="globalHealthLabel"
          :disabled="disabled"
          @toggle="rest.setIncluded(m.id, $event)"
          @refresh="rest.refreshMember(m.id, $event)"
          @mutate="(fn, ref) => mutateMember(m, fn, ref)"
        />
      </div>
    </div>

    <div class="pf-foot rest-foot">
      <div v-if="rest.anyRandom.value" class="rest-reroll">
        <button type="button" class="trpg-btn" data-testid="gr-reroll-all" :disabled="disabled || rest.anyBusy.value" @click="rest.refreshAll(rerollScope, true)">全员重掷</button>
        <SelectField v-model="rerollScope" label="重掷范围" :options="rollScopeOptions" :disabled="disabled || rest.anyBusy.value" />
      </div>
      <div class="pf-foot-row">
        <Checkbox v-model="autoFill" class="pf-autofill" data-testid="group-rest-autofill">结果一并填入输入框</Checkbox>
        <span class="pf-gap" />
        <button type="button" class="trpg-btn" :disabled="rest.saving.value" @click="modal.done()">取消</button>
        <button type="button" class="trpg-btn trpg-btn--primary" data-testid="group-rest-confirm" :disabled="!confirmable" @click="confirm">
          {{ rest.saving.value ? '正在写入…' : rest.anyBusy.value ? '正在预览…' : `确认${title}（${rest.includedCount.value} 人）` }}
        </button>
      </div>
    </div>
  </div>
</template>
