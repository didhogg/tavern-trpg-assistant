<script setup lang="ts">
import { computed } from 'vue'
import { presetById, type CompareDir, type TargetPresetId } from '../../rules/dice'
import { useDicePrefsStore } from '../../stores/dice-prefs'
import Segmented from '../kit/Segmented.vue'
import Switch from '../kit/Switch.vue'

const props = defineProps<{ presetId: TargetPresetId }>()

const prefs = useDicePrefsStore()
const DIR_OPTIONS: Array<{ value: CompareDir; label: string }> = [
  { value: 'gte', label: '≥ 目标成功' },
  { value: 'lte', label: '≤ 目标成功' },
]

const def = computed(() => presetById(props.presetId))
const cocHint = computed(() => {
  if (!prefs.tiered || prefs.targetDir !== 'lte') return ''
  const v = Math.max(0, Number(prefs.targetValue) || 0)
  return `困难 ≤ ${Math.floor(v / 2)} · 极难 ≤ ${Math.floor(v / 5)}`
})

function setNum(field: 'targetValue' | 'critMin' | 'critMax' | 'fumbleMin' | 'fumbleMax' | 'strictSplit' | 'strictLowFumble' | 'strictHighFumble' | 'poolCritMargin', raw: string, min?: number): void {
  const n = Number(raw)
  const val = Number.isFinite(n) ? (min !== undefined ? Math.max(min, n) : n) : (min ?? 0)
  prefs[field] = val
  prefs.persist()
}
</script>

<template>
  <div class="trpg-dfree__preset-body" :data-testid="`free-preset-editor-${presetId}`">
    <template v-if="presetId === 'basic'">
      <Segmented
        :model-value="prefs.targetDir" label="判定方向" :options="DIR_OPTIONS"
        data-testid="free-set-dir" @update:model-value="prefs.targetDir = $event as CompareDir; prefs.persist()"
      />
      <label class="trpg-dfree__inline-lbl">
        <span>默认{{ def.targetLabel }}</span>
        <input
          :value="prefs.targetValue" type="number" class="trpg-input trpg-dfree__dc-input"
          data-testid="free-set-target" @input="setNum('targetValue', ($event.target as HTMLInputElement).value)"
        />
      </label>
    </template>

    <template v-else-if="presetId === 'dnd20' || presetId === 'dnd19'">
      <label class="trpg-dfree__inline-lbl">
        <span>默认{{ def.targetLabel }}</span>
        <input
          :value="prefs.targetValue" type="number" class="trpg-input trpg-dfree__dc-input"
          data-testid="free-set-target" @input="setNum('targetValue', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <div class="trpg-dfree__grid2">
        <label class="trpg-dfree__inline-lbl">
          <span>大成功</span>
          <input
            :value="prefs.critMin" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大成功最小"
            data-testid="free-set-crit-min" @input="setNum('critMin', ($event.target as HTMLInputElement).value, 0)"
          />
          <span>~</span>
          <input
            :value="prefs.critMax" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大成功最大"
            data-testid="free-set-crit-max" @input="setNum('critMax', ($event.target as HTMLInputElement).value, 0)"
          />
        </label>
        <label class="trpg-dfree__inline-lbl">
          <span>大失败</span>
          <input
            :value="prefs.fumbleMin" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大失败最小"
            data-testid="free-set-fumble-min" @input="setNum('fumbleMin', ($event.target as HTMLInputElement).value, 0)"
          />
          <span>~</span>
          <input
            :value="prefs.fumbleMax" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大失败最大"
            data-testid="free-set-fumble-max" @input="setNum('fumbleMax', ($event.target as HTMLInputElement).value, 0)"
          />
        </label>
      </div>
    </template>

    <template v-else-if="presetId === 'coc7'">
      <div class="trpg-dfree__dc-row">
        <label class="trpg-dfree__inline-lbl">
          <span>默认{{ def.targetLabel }}</span>
          <input
            :value="prefs.targetValue" type="number" min="1" class="trpg-input trpg-dfree__dc-input"
            data-testid="free-set-target" @input="setNum('targetValue', ($event.target as HTMLInputElement).value, 1)"
          />
        </label>
        <span v-if="cocHint" class="trpg-dice__small">{{ cocHint }}</span>
      </div>
      <div class="trpg-dfree__set-row">
        <span>自动分级（困难 1/2 · 极难 1/5）</span>
        <Switch v-model="prefs.tiered" label="自动分级" data-testid="free-set-tiered" @update:model-value="prefs.persist()" />
      </div>
      <div class="trpg-dfree__grid2">
        <label class="trpg-dfree__inline-lbl">
          <span>大成功</span>
          <input
            :value="prefs.critMin" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大成功最小"
            data-testid="free-set-crit-min" @input="setNum('critMin', ($event.target as HTMLInputElement).value, 0)"
          />
          <span>~</span>
          <input
            :value="prefs.critMax" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大成功最大"
            data-testid="free-set-crit-max" @input="setNum('critMax', ($event.target as HTMLInputElement).value, 0)"
          />
        </label>
        <label class="trpg-dfree__inline-lbl">
          <span>大失败</span>
          <input
            :value="prefs.fumbleMin" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大失败最小"
            data-testid="free-set-fumble-min" @input="setNum('fumbleMin', ($event.target as HTMLInputElement).value, 0)"
          />
          <span>~</span>
          <input
            :value="prefs.fumbleMax" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大失败最大"
            data-testid="free-set-fumble-max" @input="setNum('fumbleMax', ($event.target as HTMLInputElement).value, 0)"
          />
        </label>
      </div>
    </template>

    <template v-else-if="presetId === 'coc7Strict'">
      <div class="trpg-dfree__dc-row">
        <label class="trpg-dfree__inline-lbl">
          <span>默认{{ def.targetLabel }}</span>
          <input
            :value="prefs.targetValue" type="number" min="1" class="trpg-input trpg-dfree__dc-input"
            data-testid="free-set-target" @input="setNum('targetValue', ($event.target as HTMLInputElement).value, 1)"
          />
        </label>
        <span v-if="cocHint" class="trpg-dice__small">{{ cocHint }}</span>
      </div>
      <div class="trpg-dfree__set-row">
        <span>自动分级（困难 1/2 · 极难 1/5）</span>
        <Switch v-model="prefs.tiered" label="自动分级" data-testid="free-set-tiered" @update:model-value="prefs.persist()" />
      </div>
      <label class="trpg-dfree__inline-lbl">
        <span>大成功</span>
        <input
          :value="prefs.critMin" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大成功最小"
          data-testid="free-set-crit-min" @input="setNum('critMin', ($event.target as HTMLInputElement).value, 0)"
        />
        <span>~</span>
        <input
          :value="prefs.critMax" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大成功最大"
          data-testid="free-set-crit-max" @input="setNum('critMax', ($event.target as HTMLInputElement).value, 0)"
        />
      </label>
      <div class="trpg-dfree__strict-rule" data-testid="free-set-strict-rule">
        <span>目标 &lt;</span>
        <input
          :value="prefs.strictSplit" type="number" min="1" max="100" class="trpg-input trpg-dfree__tiny-num"
          aria-label="严格大失败分界值" data-testid="free-set-strict-split"
          @input="setNum('strictSplit', ($event.target as HTMLInputElement).value, 1)"
        />
        <span>时</span>
        <input
          :value="prefs.strictLowFumble" type="number" min="1" max="100" class="trpg-input trpg-dfree__tiny-num"
          aria-label="低目标大失败起点" data-testid="free-set-strict-low"
          @input="setNum('strictLowFumble', ($event.target as HTMLInputElement).value, 1)"
        />
        <span>~100 大失败，否则</span>
        <input
          :value="prefs.strictHighFumble" type="number" min="1" max="100" class="trpg-input trpg-dfree__tiny-num"
          aria-label="高目标大失败起点" data-testid="free-set-strict-high"
          @input="setNum('strictHighFumble', ($event.target as HTMLInputElement).value, 1)"
        />
        <span>~100 大失败</span>
      </div>
    </template>

    <template v-else-if="presetId === 'pool'">
      <div class="trpg-dfree__strict-rule">
        <span>默认{{ def.targetLabel }}</span>
        <input
          :value="prefs.targetValue" type="number" min="1" class="trpg-input trpg-dfree__tiny-num"
          data-testid="free-set-target" @input="setNum('targetValue', ($event.target as HTMLInputElement).value, 1)"
        />
        <span>· 超出 +</span>
        <input
          :value="prefs.poolCritMargin" type="number" min="0" class="trpg-input trpg-dfree__tiny-num"
          aria-label="超额大成功阈值" data-testid="free-set-pool-margin"
          @input="setNum('poolCritMargin', ($event.target as HTMLInputElement).value, 0)"
        />
        <span>成功大成功（0 关）</span>
      </div>
      <div class="trpg-dfree__set-row">
        <span>无成功且出现大失败骰 (✗) 判大失败</span>
        <Switch v-model="prefs.poolBotchFumble" label="大失败骰判定" data-testid="free-set-pool-botch" @update:model-value="prefs.persist()" />
      </div>
    </template>

    <template v-else>
      <Segmented
        :model-value="prefs.targetDir" label="判定方向" :options="DIR_OPTIONS"
        data-testid="free-set-dir" @update:model-value="prefs.targetDir = $event as CompareDir; prefs.persist()"
      />
      <label class="trpg-dfree__inline-lbl">
        <span>默认{{ def.targetLabel }}</span>
        <input
          :value="prefs.targetValue" type="number" class="trpg-input trpg-dfree__dc-input"
          data-testid="free-set-target" @input="setNum('targetValue', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <div class="trpg-dfree__grid2">
        <label class="trpg-dfree__inline-lbl">
          <span>大成功</span>
          <input
            :value="prefs.critMin" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大成功最小"
            data-testid="free-set-crit-min" @input="setNum('critMin', ($event.target as HTMLInputElement).value, 0)"
          />
          <span>~</span>
          <input
            :value="prefs.critMax" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大成功最大"
            data-testid="free-set-crit-max" @input="setNum('critMax', ($event.target as HTMLInputElement).value, 0)"
          />
        </label>
        <label class="trpg-dfree__inline-lbl">
          <span>大失败</span>
          <input
            :value="prefs.fumbleMin" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大失败最小"
            data-testid="free-set-fumble-min" @input="setNum('fumbleMin', ($event.target as HTMLInputElement).value, 0)"
          />
          <span>~</span>
          <input
            :value="prefs.fumbleMax" type="number" min="0" class="trpg-input trpg-dfree__tiny-num" aria-label="大失败最大"
            data-testid="free-set-fumble-max" @input="setNum('fumbleMax', ($event.target as HTMLInputElement).value, 0)"
          />
        </label>
      </div>
      <div v-if="prefs.targetDir === 'lte'" class="trpg-dfree__set-row">
        <span>自动分级（困难 1/2 · 极难 1/5）</span>
        <Switch v-model="prefs.tiered" label="自动分级" data-testid="free-set-tiered" @update:model-value="prefs.persist()" />
      </div>
    </template>
  </div>
</template>
