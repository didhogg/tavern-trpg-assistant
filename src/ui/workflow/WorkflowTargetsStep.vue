<script setup lang="ts">
import { computed, ref } from 'vue'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'

const wf = useActionWorkflowStore()
const cat = ref<'all' | 'enemy' | 'npc' | 'party'>('all')
const query = ref('')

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
      >不选目标，仅扣资源与掷骰</button>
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
