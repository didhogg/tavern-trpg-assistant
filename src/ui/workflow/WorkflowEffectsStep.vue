<script setup lang="ts">
import { computed } from 'vue'
import type { ActionTokenTarget } from '../../core/action-map/types'
import { effectiveHitOf } from '../../stores/action-workflow-helpers'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import Checkbox from '../kit/Checkbox.vue'
import SelectField from '../kit/SelectField.vue'

const wf = useActionWorkflowStore()
const p = computed(() => wf.prep)

/** 能挂效果的目标：攻击类只给被命中的目标（与默认勾选同一规则）。 */
const eligibleTargets = computed(() => {
  if (!p.value) return []
  return wf.selectedTargetIds.filter((tid) => !p.value!.selected.hasAttack || wf.attacks.some((a) => a.targetId === tid && effectiveHitOf(a)))
})
const applied = (tid: string) => wf.previews.find((t) => t.actorId === tid)

const tokenTargets = computed(() => wf.actionTargets.filter((t): t is ActionTokenTarget => t.kind === 'token'))
function hasTokenEffect(targetId: string, name: string): boolean {
  return (wf.mapDraft.tokenEffects[targetId] ?? []).some((e) => e.kind === 'effectCreate' && (e.data as { name?: string })?.name === name)
}

function hasEffect(tid: string, eid: string): boolean {
  return (wf.selectedEffectIds[tid] ?? []).includes(eid)
}

const enchantItems = computed(() => [
  { value: '', label: '不附魔' },
  ...(p.value?.enchant?.items ?? []).map((it) => ({ value: `${it.actorId}|${it.itemId}`, label: `${it.actorName}：${it.name}` })),
])
const enchantPick = computed(() => (wf.recipe?.enchant ? `${wf.recipe.enchant.actorId}|${wf.recipe.enchant.itemId}` : ''))
function pickEnchant(v: string): void {
  const [actorId, itemId] = v.split('|')
  void wf.setEnchant(actorId && itemId ? { actorId, itemId } : null)
}
</script>

<template>
  <div v-if="p" class="wf-step" data-testid="wf-step-effects">
    <template v-if="p.effects.length">
      <p v-if="!eligibleTargets.length && !tokenTargets.length" class="ps-drawer-note">当前没有命中或选中的目标，无需挂载状态效果。</p>
      <div v-for="tok in tokenTargets" :key="tok.id" class="wf-card" :data-testid="`wf-tok-effects-${tok.id}`">
        <div class="wf-card-head">
          <strong>{{ tok.name }} <small class="wf-pill">独立棋子记号</small></strong>
        </div>
        <div v-for="eff in p.effects" :key="eff.id" class="wf-check-row">
          <Checkbox
            :model-value="hasTokenEffect(tok.id, eff.name)"
            @update:model-value="wf.toggleTokenEffect(tok.id, { kind: 'effectCreate', data: { name: eff.name } }, $event)"
          >
            <span>{{ eff.name }}</span>
            <small v-if="eff.durationLabel" class="wf-muted"> · {{ eff.durationLabel }}</small>
          </Checkbox>
        </div>
      </div>
      <div v-for="tid in eligibleTargets" :key="tid" class="wf-card" :data-testid="`wf-effects-${tid}`">
        <div class="wf-card-head">
          <strong>{{ wf.targetsMap[tid]?.name ?? tid }}</strong>
          <span class="wf-gap" />
          <span v-if="applied(tid) && applied(tid)!.acAfter !== applied(tid)!.acBefore" class="wf-hp-change">AC {{ applied(tid)!.acBefore }} → <b>{{ applied(tid)!.acAfter }}</b></span>
        </div>
        <div v-for="eff in p.effects" :key="eff.id" class="wf-check-row">
          <Checkbox :model-value="hasEffect(tid, eff.id)" @update:model-value="wf.toggleEffect(tid, eff.id, $event)">
            <span>{{ eff.name }}</span>
            <small v-if="eff.durationLabel" class="wf-muted"> · {{ eff.durationLabel }}</small>
          </Checkbox>
        </div>
      </div>
    </template>
    <div v-if="p.enchant" class="wf-card" data-testid="wf-enchant">
      <div class="wf-card-head"><strong>附魔哪件物品</strong></div>
      <SelectField
        v-if="p.enchant.profiles.length > 1"
        :model-value="wf.recipe?.usage.profile ?? p.enchant.profiles[0]?.value ?? ''"
        label="附魔方案"
        :options="p.enchant.profiles"
        @update:model-value="wf.setProfile(String($event ?? ''))"
      />
      <SelectField :model-value="enchantPick" label="物品" :options="enchantItems" @update:model-value="pickEnchant(String($event ?? ''))" />
      <p v-if="!p.enchant.items.length" class="wf-muted">没有符合官方附魔条件的物品。</p>
    </div>
    <p v-if="p.form" class="wf-muted" data-testid="wf-form">形态变形：确认后按官方把所选形态的效果挂到施法者身上（结果见汇总）。</p>
  </div>
</template>
