<script setup lang="ts">
import { computed } from 'vue'
import type { ActionSummonData, ActionTeleportData } from '../../rules/kernel/workflow-types'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import { enterActionMapPick } from './action-map-launch'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'

const wf = useActionWorkflowStore()
const p = computed(() => wf.prep)

const summonData = computed(() => {
  const m = p.value?.mapActions.find((x) => x.action === 'placeSummons')
  return m ? (m.data as unknown as ActionSummonData) : null
})
const teleportData = computed(() => {
  const m = p.value?.mapActions.find((x) => x.action === 'planTeleport')
  return m ? (m.data as unknown as ActionTeleportData) : null
})
const templateData = computed(() => p.value?.mapActions.find((x) => x.action === 'placeTemplate') ?? null)
const summonProfileOptions = computed(() => (summonData.value?.availableProfiles ?? []).map((pr) => ({
  value: pr.id,
  label: `${pr.name}${pr.count && pr.count > 1 ? ` ×${pr.count}` : ''}`,
})))
const invalidSummonProfile = computed(() => {
  const chosen = wf.recipe?.usage.profile
  const list = summonData.value?.availableProfiles ?? []
  return !!chosen && list.length > 0 && !list.some((x) => x.id === chosen)
})
const hasNoTargetMapAction = computed(() => !wf.steps.includes('targets') && (!!teleportData.value || !!summonData.value))

function setOverride(patch: Record<string, unknown>): void {
  void wf.refreshPrepare({ ...(wf.recipe?.usage ?? {}), ...patch })
}

function toggleResource(keyPath: 'consume.resources' | 'cause.resources', idx: number, checked: boolean): void {
  if (!p.value) return
  const base = keyPath === 'consume.resources' ? [...p.value.usage.consumeResources] : [...p.value.usage.causeResources]
  const next = checked ? [...new Set([...base, idx])] : base.filter((x) => x !== idx)
  setOverride(keyPath === 'consume.resources' ? { consumeResources: next } : { causeResources: next })
}

const activityOptions = computed(() => (p.value?.activities ?? []).map((a) => ({
  value: a.id,
  label: `${a.name}${a.activationLabel ? ` (${a.activationLabel})` : ''}`,
})))

const slotSelectOptions = computed(() => (p.value?.slotOptions ?? []).map((s) => ({
  value: s.value,
  label: s.disabled ? `${s.label} [已耗尽]` : s.label,
})))

const concEndOptions = computed(() => {
  if (!p.value) return []
  const list = p.value.concentration.activeEffects.map((e) => ({ value: e.id, label: e.label }))
  return p.value.concentration.mustReplace ? [{ value: '', label: '请选择要顶替的旧专注…' }, ...list] : [{ value: '', label: '不结束现有专注' }, ...list]
})
</script>

<template>
  <div v-if="p" class="wf-step" data-testid="wf-step-config">
    <div v-if="p.activities.length > 1" class="wf-card">
      <div class="wf-card-head"><b>选择活动</b></div>
      <SelectField
        :model-value="p.selected.id"
        label="选择活动"
        :options="activityOptions"
        :disabled="wf.busy"
        data-testid="wf-activity-select"
        @update:model-value="setOverride({ activityId: $event, spellSlot: undefined, scalingValue: undefined })"
      />
    </div>

    <div v-if="wf.invalidation" class="wf-card is-blocked" data-testid="wf-invalidation">
      <div class="wf-card-head">
        <b><Icon name="warning" :size="14" /> 地图或目标已变化</b>
      </div>
      <p class="wf-muted">{{ wf.invalidation.reason }}</p>
      <div class="wf-row-grid">
        <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" data-testid="wf-inv-repick" @click="enterActionMapPick(teleportData ? 'teleport' : summonData ? 'summon' : templateData ? 'template' : 'target')">回地图重选</button>
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="wf-inv-text" @click="wf.clearInvalidationToText()">改用纯文字继续</button>
      </div>
    </div>

    <div v-if="p.selected.degraded && p.selected.degradedReason" class="wf-info-box" data-testid="wf-degraded-note">
      <Icon name="info" :size="16" />
      <span>{{ p.selected.degradedReason }}</span>
    </div>

    <div v-if="summonData && summonProfileOptions.length" class="wf-card" :class="{ 'is-blocked': invalidSummonProfile }" data-testid="wf-summon-config">
      <div class="wf-card-head">
        <b>召唤方案</b>
        <span v-if="invalidSummonProfile" class="wf-req-tag"><Icon name="warning" :size="13" /> 当前环阶不可用</span>
      </div>
      <SelectField
        :model-value="wf.recipe?.usage.profile ?? summonData.profile ?? ''"
        label="召唤方案"
        :options="summonProfileOptions"
        :disabled="wf.busy"
        data-testid="wf-summon-profile"
        @update:model-value="wf.setProfile(String($event ?? ''))"
      />
      <p v-if="wf.mapDraft.summon?.positions.length" class="wf-muted">已定落点：{{ wf.mapDraft.summon.positions.length }} 处</p>
      <button type="button" class="trpg-btn trpg-btn--small" data-testid="wf-go-summon-map" @click="enterActionMapPick('summon')">去地图放召唤物</button>
    </div>

    <div v-if="teleportData" class="wf-card" data-testid="wf-teleport-config">
      <div class="wf-card-head">
        <b>传送落点</b>
        <span v-if="teleportData.distance" class="wf-muted">射程 {{ teleportData.distance }} {{ teleportData.units || 'ft' }}</span>
      </div>
      <p v-if="wf.mapDraft.teleport" class="wf-muted">
        已选落点 ({{ Math.round(wf.mapDraft.teleport.to.x) }}, {{ Math.round(wf.mapDraft.teleport.to.y) }})
        <span v-if="wf.mapDraft.teleport.softWarnings.length"> · {{ wf.mapDraft.teleport.softWarnings[0] }}</span>
      </p>
      <button type="button" class="trpg-btn trpg-btn--small" data-testid="wf-go-teleport-map" @click="enterActionMapPick('teleport')">去地图选传送点</button>
    </div>

    <div v-if="hasNoTargetMapAction && !summonData && !teleportData" class="wf-card">
      <button type="button" class="trpg-btn trpg-btn--small" @click="enterActionMapPick('template')">去地图放置范围</button>
    </div>

    <div v-if="p.slotOptions.length || p.usage.hasScalingNumber || p.spellLevelFixed" class="wf-card" :class="{ 'is-blocked': wf.hasBlocker('spellSlot') }">
      <div class="wf-card-head">
        <b>施放环阶 / 升阶</b>
        <span v-if="wf.hasBlocker('spellSlot')" class="wf-req-tag" data-testid="wf-req-spellSlot">
          <Icon name="warning" :size="13" /> 缺少可用法术位
        </span>
      </div>
      <div v-if="p.spellLevelFixed" class="wf-muted">卷轴 / 固定环阶：{{ p.spellLevel }} 环</div>
      <SelectField
        v-else-if="p.slotOptions.length"
        :model-value="p.usage.spellSlot ?? ''"
        label="法术位环阶"
        :options="slotSelectOptions"
        :disabled="wf.busy"
        data-testid="wf-slot-select"
        @update:model-value="setOverride({ spellSlot: $event })"
      />
      <label v-if="p.usage.hasScalingNumber" class="wf-inline-field">
        <span>升阶档位</span>
        <input
          type="number"
          min="1"
          :max="p.usage.scalingMax ?? 99"
          :value="p.usage.scalingValue"
          :disabled="wf.busy"
          class="trpg-input wf-num"
          data-testid="wf-scaling-input"
          @change="setOverride({ scalingValue: Number(($event.target as HTMLInputElement).value) || 1 })"
        >
      </label>
    </div>

    <div v-if="p.usage.hasActionConsume || p.usage.hasSpellSlotConsume || p.resources.length" class="wf-card">
      <div class="wf-card-head"><b>资源消耗</b></div>
      <div v-if="p.usage.hasActionConsume" class="wf-check-row" :class="{ 'is-blocked': wf.hasBlocker('consumeAction') }">
        <Checkbox
          :model-value="p.usage.consumeAction"
          :disabled="wf.busy"
          data-testid="wf-consume-action"
          @update:model-value="setOverride({ consumeAction: $event })"
        >{{ p.usage.actionLabel ?? '消耗行动次数' }}</Checkbox>
        <span v-if="wf.hasBlocker('consumeAction')" class="wf-req-tag"><Icon name="warning" :size="13" /> 次数不足</span>
      </div>
      <div v-if="p.usage.hasSpellSlotConsume" class="wf-check-row">
        <Checkbox
          :model-value="p.usage.consumeSpellSlot"
          :disabled="wf.busy"
          data-testid="wf-consume-slot"
          @update:model-value="setOverride({ consumeSpellSlot: $event })"
        >消耗法术位</Checkbox>
      </div>
      <div
        v-for="res in p.resources"
        :key="`${res.keyPath}-${res.index}`"
        class="wf-check-row"
        :class="{ 'is-blocked': wf.hasBlocker(`resource:${res.keyPath}:${res.index}`) }"
      >
        <Checkbox
          :model-value="res.checked"
          :disabled="wf.busy"
          :data-testid="`wf-consume-res-${res.index}`"
          @update:model-value="toggleResource(res.keyPath, res.index, $event)"
        >
          <span>{{ res.label }}</span>
          <small v-if="res.hint" class="wf-muted"> · {{ res.hint }}</small>
        </Checkbox>
        <span v-if="wf.hasBlocker(`resource:${res.keyPath}:${res.index}`)" class="wf-req-tag" :data-testid="`wf-req-res-${res.index}`">
          <Icon name="warning" :size="13" /> {{ res.warnText || '不足' }}
        </span>
      </div>
    </div>

    <div v-if="p.attackModes.length || p.ammunitionOptions.length" class="wf-card">
      <div class="wf-card-head"><b>攻击方式与弹药</b></div>
      <div class="wf-row-grid">
        <SelectField
          v-if="p.attackModes.length"
          :model-value="p.usage.attackMode"
          label="攻击模式"
          :options="p.attackModes"
          :disabled="wf.busy"
          @update:model-value="setOverride({ attackMode: $event })"
        />
        <SelectField
          v-if="p.ammunitionOptions.length"
          :model-value="p.usage.ammunition"
          label="弹药"
          :options="[{ value: '', label: '不消耗弹药' }, ...p.ammunitionOptions]"
          :disabled="wf.busy"
          @update:model-value="setOverride({ ammunition: $event })"
        />
      </div>
    </div>

    <div v-if="p.concentration.requires" class="wf-card" :class="{ 'is-blocked': wf.hasBlocker('concentrationEnd') || wf.hasBlocker('concentrationBegin') }">
      <div class="wf-card-head">
        <b>专注状态</b>
        <span v-if="wf.hasBlocker('concentrationEnd')" class="wf-req-tag" data-testid="wf-req-conc">
          <Icon name="warning" :size="13" /> 必选顶替旧专注
        </span>
        <span v-else-if="wf.hasBlocker('concentrationBegin')" class="wf-req-tag">
          <Icon name="warning" :size="13" /> 专注上限为 0
        </span>
      </div>
      <Checkbox
        :model-value="p.usage.concentrationBegin"
        :disabled="wf.busy"
        data-testid="wf-conc-begin"
        @update:model-value="setOverride({ concentrationBegin: $event })"
      >施放时进入专注（当前 {{ p.concentration.activeEffects.length }}/{{ p.concentration.limit }}）</Checkbox>
      <div v-if="p.usage.concentrationBegin && p.concentration.activeEffects.length" class="wf-sub-row">
        <SelectField
          :model-value="p.usage.concentrationEnd ?? ''"
          label="结束现有专注"
          :options="concEndOptions"
          :disabled="wf.busy"
          data-testid="wf-conc-end"
          @update:model-value="setOverride({ concentrationEnd: $event || null })"
        />
      </div>
    </div>
  </div>
</template>
