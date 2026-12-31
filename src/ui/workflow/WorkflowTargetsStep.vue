<script setup lang="ts">
import { computed, ref } from 'vue'
import { missileCountFor } from '../../core/action-map/plan'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import { useMapStore } from '../../stores/map'
import { enterActionMapPick } from './action-map-launch'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'

const wf = useActionWorkflowStore()
const map = useMapStore()
const cat = ref<'all' | 'enemy' | 'npc' | 'party'>('all')
const query = ref('')
const manualName = ref('')
const manualAc = ref('')

const hasTemplateAction = computed(() => !!wf.prep?.mapActions.some((m) => m.action === 'placeTemplate'))
const maxProjectiles = computed(() => wf.prep?.damageDistribution?.maxCount ?? null)
const canMultiMissile = computed(() => maxProjectiles.value !== null && maxProjectiles.value > 1)
const targetLimit = computed(() => (!canMultiMissile.value && wf.prep?.targetLimit && wf.prep.targetLimit > 1 ? wf.prep.targetLimit : null))
const totalMissiles = computed(() => wf.actionTargets.reduce((n, t) => n + missileCountFor(wf.mapDraft, t.id), 0))

async function submitManual(): Promise<void> {
  if (!manualName.value.trim()) return
  const acVal = manualAc.value.trim() ? Number(manualAc.value) : null
  await wf.addManualTarget(manualName.value, Number.isFinite(acVal) ? acVal : null)
  manualName.value = ''
  manualAc.value = ''
}

const catOptions = [
  { value: 'all', label: '全部' },
  { value: 'enemy', label: '敌人' },
  { value: 'npc', label: 'NPC' },
  { value: 'party', label: '队伍' },
]

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return wf.candidates.filter((c) => {
    if (cat.value !== 'all' && c.category !== cat.value) return false
    if (q && !c.name.toLowerCase().includes(q)) return false
    return true
  })
})

const needsTargetBlocker = computed(() => wf.hasBlocker('targetsList'))
</script>

<template>
  <div class="wf-step" data-testid="wf-step-targets">
    <div class="wf-target-bar">
      <Segmented v-model="cat" :options="catOptions" label="目标筛选分类" />
      <input v-model="query" type="search" class="trpg-input wf-search" placeholder="搜目标名字">
      <button v-if="map.current" type="button" class="trpg-btn trpg-btn--small" data-testid="wf-pick-map-targets" @click="enterActionMapPick('target')">从地图挑目标</button>
      <button v-if="map.current && hasTemplateAction" type="button" class="trpg-btn trpg-btn--small" data-testid="wf-pick-map-template" @click="enterActionMapPick('template')">去地图放模板</button>
    </div>

    <p v-if="!map.current" class="wf-muted" data-testid="wf-no-map-hint">当前未打开地图，可直接点选人物或手填目标（纯文字照常结算）。</p>

    <div v-if="wf.actionTargets.length" class="wf-card" data-testid="wf-selected-targets">
      <div class="wf-card-head">
        <b>已选目标（{{ wf.actionTargets.length }}）</b>
        <span v-if="canMultiMissile" class="wf-muted">已分配 {{ totalMissiles }} / {{ maxProjectiles }} 发</span>
        <span v-else-if="targetLimit" class="wf-muted" data-testid="wf-target-limit">官方目标上限：{{ targetLimit }} 个</span>
      </div>
      <div v-for="t in wf.actionTargets" :key="t.id" class="wf-roll-controls" :data-testid="`wf-picked-${t.id}`">
        <strong>{{ t.name }}</strong>
        <small class="wf-pill">{{ t.kind === 'person' ? '同步人物 · 自动改数' : t.kind === 'token' ? '独立棋子 · 记在棋子' : '手填目标 · 仅记战报' }}</small>
        <span class="wf-gap" />
        <template v-if="canMultiMissile">
          <button type="button" class="trpg-btn trpg-btn--small" :data-testid="`wf-missile-dec-${t.id}`" @click="wf.setMissileCountForTarget(t.id, Math.max(0, missileCountFor(wf.mapDraft, t.id) - 1))">−</button>
          <span :data-testid="`wf-missile-cnt-${t.id}`">{{ missileCountFor(wf.mapDraft, t.id) }} 发</span>
          <button type="button" class="trpg-btn trpg-btn--small" :disabled="maxProjectiles !== null && totalMissiles >= maxProjectiles" :data-testid="`wf-missile-inc-${t.id}`" @click="wf.setMissileCountForTarget(t.id, missileCountFor(wf.mapDraft, t.id) + 1)">+</button>
        </template>
        <button type="button" class="ps-link-btn" :data-testid="`wf-remove-target-${t.id}`" @click="wf.removeActionTarget(t.id)">移除</button>
      </div>
    </div>

    <div class="wf-roll-controls" data-testid="wf-manual-target-form">
      <input v-model="manualName" type="text" class="trpg-input wf-search" placeholder="手填目标名（仅记战报）" data-testid="wf-manual-name" @keydown.enter.prevent="submitManual">
      <input v-model="manualAc" type="number" class="trpg-input wf-num" placeholder="AC" data-testid="wf-manual-ac">
      <button type="button" class="trpg-btn trpg-btn--small" data-testid="wf-add-manual" @click="submitManual">+ 添加手填</button>
    </div>

    <div class="wf-target-opts" :class="{ 'is-blocked': needsTargetBlocker }">
      <div class="wf-target-opts__left">
        <Checkbox v-model="wf.applyToTargets" :disabled="wf.skipTargets" data-testid="wf-apply-targets">结算时同步修改目标数据</Checkbox>
        <span v-if="needsTargetBlocker" class="wf-req-tag" data-testid="wf-req-targets">
          <Icon name="warning" :size="13" /> 请至少选 1 个目标或点击右侧跳过
        </span>
      </div>
      <button
        type="button"
        class="trpg-btn trpg-btn--small"
        :class="{ 'is-selected': wf.skipTargets }"
        data-testid="wf-skip-targets"
        @click="wf.chooseSkipTargets()"
      >
        不选目标，仅扣资源与掷骰
      </button>
    </div>

    <p v-if="wf.prep?.targetHint.typeLabel" class="wf-muted">
      官方范围/目标提示：{{ wf.prep.targetHint.typeLabel }}
      <template v-if="wf.prep.damageHint"> · {{ wf.prep.damageHint }}</template>
    </p>

    <div class="wf-target-list" data-testid="wf-target-list">
      <button
        v-for="t in filtered"
        :key="t.actorId"
        type="button"
        class="wf-target-card"
        :class="{ 'is-selected': wf.selectedTargetIds.includes(t.actorId) }"
        :data-testid="`wf-target-${t.actorId}`"
        @click="wf.toggleTarget(t.actorId)"
      >
        <div class="wf-target-card__top">
          <Icon :name="wf.selectedTargetIds.includes(t.actorId) ? 'check-circle' : 'circle-notch'" :size="15" />
          <strong>{{ t.name }}</strong>
          <small class="wf-pill">{{ t.category === 'enemy' ? '敌人' : t.category === 'npc' ? 'NPC' : '队伍' }}</small>
          <span class="wf-gap" />
          <span class="wf-stat">AC {{ t.ac }}</span>
          <span class="wf-stat">HP {{ t.hp.value }}/{{ t.hp.max }}<template v-if="t.hp.temp"> +{{ t.hp.temp }}</template></span>
        </div>
        <div v-if="t.concentrationCount || t.traits.dr.length || t.traits.di.length || t.traits.dv.length" class="wf-target-card__tags">
          <span v-if="t.concentrationCount" class="wf-badge wf-badge--conc">专注中 ({{ t.concentrationCount }})</span>
          <span v-if="t.traits.di.length" class="wf-badge">免疫 {{ t.traits.di.join('、') }}</span>
          <span v-if="t.traits.dr.length" class="wf-badge">抗性 {{ t.traits.dr.join('、') }}</span>
          <span v-if="t.traits.dv.length" class="wf-badge wf-badge--vuln">易伤 {{ t.traits.dv.join('、') }}</span>
        </div>
      </button>
      <p v-if="!filtered.length" class="ps-drawer-note">没有符合条件的目标人物。</p>
    </div>
  </div>
</template>
