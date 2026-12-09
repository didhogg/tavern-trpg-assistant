<script setup lang="ts">
import { computed } from 'vue'
import { presetById, TARGET_PRESETS, type CompareDir, type KeepMode, type OpposedCompare, type TargetMode, type TargetPresetId } from '../../rules/dice'
import { useDicePrefsStore } from '../../stores/dice-prefs'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'

const prefs = useDicePrefsStore()

const TARGET_MODES: Array<{ value: TargetMode; label: string }> = [
  { value: 'single', label: '单方目标' },
  { value: 'opposed', label: '双方对抗' },
]
const DIR_OPTIONS: Array<{ value: CompareDir; label: string }> = [
  { value: 'gte', label: '≥ 目标成功' },
  { value: 'lte', label: '≤ 目标成功' },
]
const OPP_KIND_OPTIONS: Array<{ value: 'roll' | 'fixed'; label: string }> = [
  { value: 'roll', label: '对方掷骰' },
  { value: 'fixed', label: '固定被动值' },
]
const OPP_KEEP_OPTIONS: Array<{ value: KeepMode; label: string }> = [
  { value: 'normal', label: '普通' },
  { value: 'kh', label: '取高' },
  { value: 'kl', label: '取低' },
]
const OPP_COMPARE_OPTIONS: Array<{ value: OpposedCompare; label: string }> = [
  { value: 'high', label: '点数比高' },
  { value: 'low', label: '点数比低' },
  { value: 'tier', label: '成功等级比拼' },
]

const presetOptions = TARGET_PRESETS.map((p) => ({ value: p.id, label: p.label }))
const currentPreset = computed(() => presetById(prefs.targetPreset))
const cocHint = computed(() => {
  if (!prefs.tiered || prefs.targetDir !== 'lte') return ''
  const v = Math.max(0, Number(prefs.targetValue) || 0)
  return `困难 ≤ ${Math.floor(v / 2)} · 极难 ≤ ${Math.floor(v / 5)}`
})

function onTargetInput(raw: string): void {
  const n = Number(raw)
  prefs.targetValue = Number.isFinite(n) ? n : 0
  prefs.persist()
}
function onOppFixedInput(raw: string): void {
  const n = Number(raw)
  prefs.oppFixed = Number.isFinite(n) ? n : 0
  prefs.persist()
}
function onOppTierInput(raw: string): void {
  const n = Number(raw)
  prefs.oppTierTarget = Number.isFinite(n) ? n : 0
  prefs.persist()
}
</script>

<template>
  <section class="trpg-dfree__box" aria-label="目标判定" data-testid="free-target-bar">
    <div class="trpg-dfree__box-head">
      <Segmented
        :model-value="prefs.targetMode" label="判定模式" :options="TARGET_MODES" data-testid="free-target-mode"
        @update:model-value="prefs.targetMode = $event as TargetMode; prefs.persist()"
      />
    </div>

    <template v-if="prefs.targetMode === 'single'">
      <div class="trpg-dfree__grid2">
        <SelectField
          :model-value="prefs.targetPreset" label="判定预设" :options="presetOptions"
          data-testid="free-target-preset" @update:model-value="prefs.applyPreset(($event ?? 'dnd20') as TargetPresetId)"
        />
        <Segmented
          :model-value="prefs.targetDir" label="判定方向" :options="DIR_OPTIONS"
          @update:model-value="prefs.targetDir = $event as CompareDir; prefs.persist()"
        />
      </div>

      <div class="trpg-dfree__dc-row">
        <label class="trpg-dfree__dc-label" for="trpg-free-dc">{{ currentPreset.targetLabel }}</label>
        <input
          id="trpg-free-dc" :value="prefs.targetValue" class="trpg-input trpg-dfree__dc-input"
          type="number" data-testid="free-target-dc" @input="onTargetInput(($event.target as HTMLInputElement).value)" @keydown.stop
        />
        <div class="trpg-dcheck__chips" role="group" aria-label="常用难度">
          <button
            v-for="q in currentPreset.quickTargets" :key="q" type="button" class="trpg-btn trpg-btn--small trpg-dcheck__chip"
            :data-active="prefs.targetValue === q" @click="prefs.targetValue = q; prefs.persist()"
          >
{{ q }}
</button>
        </div>
      </div>

      <p v-if="cocHint" class="trpg-dice__small" data-testid="free-coc-hint">{{ cocHint }}</p>
    </template>

    <template v-else>
      <div class="trpg-dfree__grid2">
        <Segmented
          :model-value="prefs.oppKind" label="对方方式" :options="OPP_KIND_OPTIONS" data-testid="free-opp-kind"
          @update:model-value="prefs.oppKind = $event as 'roll' | 'fixed'; prefs.persist()"
        />
        <input
          :value="prefs.oppNote" class="trpg-input" type="text" placeholder="对方备注（可选），如 守卫察觉"
          aria-label="对方备注" data-testid="free-opp-note"
          @input="prefs.oppNote = ($event.target as HTMLInputElement).value; prefs.persist()" @keydown.stop
        />
      </div>

      <div v-if="prefs.oppKind === 'roll'" class="trpg-dfree__grid2">
        <input
          :value="prefs.oppFormula" class="trpg-input" type="text" placeholder="对方骰式，如 1d20+3"
          aria-label="对方骰式" data-testid="free-opp-formula"
          @input="prefs.oppFormula = ($event.target as HTMLInputElement).value; prefs.persist()" @keydown.stop
        />
        <Segmented
          :model-value="prefs.oppKeepMode" label="对方取舍" :options="OPP_KEEP_OPTIONS"
          @update:model-value="prefs.oppKeepMode = $event as KeepMode; prefs.persist()"
        />
      </div>
      <div v-else class="trpg-dfree__dc-row">
        <label class="trpg-dfree__dc-label" for="trpg-free-opp-fixed">对方被动 / 固定值</label>
        <input
          id="trpg-free-opp-fixed" :value="prefs.oppFixed" class="trpg-input trpg-dfree__dc-input"
          type="number" data-testid="free-opp-fixed" @input="onOppFixedInput(($event.target as HTMLInputElement).value)" @keydown.stop
        />
      </div>

      <Segmented
        :model-value="prefs.oppCompare" label="比拼方式" :options="OPP_COMPARE_OPTIONS" data-testid="free-opp-compare"
        @update:model-value="prefs.oppCompare = $event as OpposedCompare; prefs.persist()"
      />
      <div v-if="prefs.oppCompare === 'tier'" class="trpg-dfree__grid2">
        <label class="trpg-dfree__inline-lbl">
          <span>我方目标</span>
          <input
            :value="prefs.targetValue" class="trpg-input trpg-dfree__dc-input" type="number"
            @input="onTargetInput(($event.target as HTMLInputElement).value)" @keydown.stop
          />
        </label>
        <label class="trpg-dfree__inline-lbl">
          <span>对方目标</span>
          <input
            :value="prefs.oppTierTarget" class="trpg-input trpg-dfree__dc-input" type="number"
            @input="onOppTierInput(($event.target as HTMLInputElement).value)" @keydown.stop
          />
        </label>
      </div>
    </template>
  </section>
</template>
