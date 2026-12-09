<script setup lang="ts">
import { computed } from 'vue'
import { effectiveHitOf } from '../../stores/action-workflow-helpers'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import Checkbox from '../kit/Checkbox.vue'

const wf = useActionWorkflowStore()
const p = computed(() => wf.prep)

const eligibleTargets = computed(() => {
  if (!p.value) return []
  return wf.selectedTargetIds.filter((tid) => {
    if (!p.value!.selected.hasAttack) return true
    return wf.attacks.some((a) => a.targetId === tid && effectiveHitOf(a))
  })
})

function hasEffect(tid: string, eid: string): boolean {
  return (wf.selectedEffectIds[tid] ?? []).includes(eid)
}

function toggleEffect(tid: string, eid: string, on: boolean): void {
  const cur = wf.selectedEffectIds[tid] ?? []
  const next = on ? [...new Set([...cur, eid])] : cur.filter((x) => x !== eid)
  wf.selectedEffectIds = { ...wf.selectedEffectIds, [tid]: next }
}
</script>

<template>
  <div v-if="p" class="wf-step" data-testid="wf-step-effects">
    <p v-if="!eligibleTargets.length" class="ps-drawer-note">当前没有命中或选中的目标，无需挂载状态效果。</p>
    <div v-for="tid in eligibleTargets" :key="tid" class="wf-card">
      <div class="wf-card-head"><strong>{{ wf.targetsMap[tid]?.name ?? tid }}</strong></div>
      <div v-for="eff in p.effects" :key="eff.id" class="wf-check-row">
        <Checkbox :model-value="hasEffect(tid, eff.id)" @update:model-value="toggleEffect(tid, eff.id, $event)">
          <span>{{ eff.name }}</span>
          <small v-if="eff.durationLabel" class="wf-muted"> · {{ eff.durationLabel }}</small>
        </Checkbox>
      </div>
    </div>
  </div>
</template>
