<script setup lang="ts">
import { computed } from 'vue'
import { useLibraryDiceStore } from '../../stores/library-dice'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'

/** 骰盘自由骰页顶上：从资料点来的这颗骰子要选 / 要填的（题目全由作者给，界面只摆出来、收答案）。 */
const lib = useLibraryDiceStore()
const plan = computed(() => lib.plan)
const option = computed(() => plan.value?.options[lib.choice.option ?? 0] ?? null)
const MOD_LABELS = { damage: ['重击', '减半'], d20: ['优势', '劣势'] } as const
const modOptions = computed(() => {
  const m = plan.value?.modifiers
  if (!m) return []
  const [shift, ctrl] = MOD_LABELS[m]
  return [{ value: 'none', label: '普通' }, { value: 'shift', label: shift }, { value: 'ctrl', label: ctrl }]
})
const levelOptions = computed(() => plan.value?.scaling?.levels.map((l) => ({ value: l.key, label: plan.value?.scaling?.mode === 'psi' ? `${l.key} 点` : `${l.key} 环` })) ?? [])
const num = (e: Event): number | undefined => {
  const v = (e.target as HTMLInputElement).value
  return v === '' || Number.isNaN(Number(v)) ? undefined : Number(v)
}
function setPrompt(i: number, e: Event): void {
  const next = [...(lib.choice.prompts ?? [])]
  next[i] = num(e) ?? 0
  void lib.update({ prompts: next })
}
</script>

<template>
  <section v-if="lib.active && plan" class="trpg-dlib" aria-label="资料骰子" data-testid="library-dice-bar">
    <div class="trpg-dlib__head">
      <Icon name="book-open" :size="14" />
      <span class="trpg-dlib__title">来自资料：{{ lib.label }}</span>
      <button type="button" class="trpg-btn trpg-btn--quiet trpg-btn--small" aria-label="收起资料骰子的选项" title="收起" @click="lib.dismiss()">
        <Icon name="x" :size="12" />
      </button>
    </div>
    <div v-if="plan.options.length > 1" class="trpg-dlib__row" role="group" aria-label="骰式">
      <span class="trpg-dfree__sec-title">骰式</span>
      <button
        v-for="(o, i) in plan.options" :key="i" type="button" class="trpg-btn trpg-btn--small"
        :aria-pressed="(lib.choice.option ?? 0) === i" data-testid="library-dice-option" @click="lib.update({ option: i })"
      >
        {{ o.label }}
      </button>
    </div>
    <label v-for="(p, i) in option?.prompts ?? []" :key="`p${i}`" class="trpg-dlib__row">
      <span class="trpg-dfree__sec-title">填数{{ (option?.prompts.length ?? 0) > 1 ? ` ${i + 1}` : '' }}</span>
      <input
        class="trpg-input trpg-dlib__num" type="number" :min="p.min" :max="p.max ?? undefined"
        :value="lib.choice.prompts?.[i] ?? p.default" data-testid="library-dice-prompt" @change="setPrompt(i, $event)" @keydown.stop
      >
    </label>
    <div v-if="plan.scaling" class="trpg-dlib__row">
      <span class="trpg-dfree__sec-title">{{ plan.scaling.mode === 'psi' ? '灵能点' : '施放环阶' }}</span>
      <SelectField
        :model-value="lib.choice.level ?? undefined" :options="levelOptions" :label="plan.scaling.mode === 'psi' ? '灵能点' : '施放环阶'"
        data-testid="library-dice-level" @update:model-value="lib.update({ level: $event ?? null })"
      />
    </div>
    <label v-if="option?.needs.pb" class="trpg-dlib__row">
      <span class="trpg-dfree__sec-title">熟练加值</span>
      <input class="trpg-input trpg-dlib__num" type="number" min="0" :value="lib.choice.pb" data-testid="library-dice-pb" @change="lib.update({ pb: num($event) })" @keydown.stop>
    </label>
    <label v-if="option?.needs.spellLevel" class="trpg-dlib__row">
      <span class="trpg-dfree__sec-title">法术环阶</span>
      <input class="trpg-input trpg-dlib__num" type="number" min="0" :value="lib.choice.spellLevel" @change="lib.update({ spellLevel: num($event) })" @keydown.stop>
    </label>
    <label v-if="option?.needs.classLevel" class="trpg-dlib__row">
      <span class="trpg-dfree__sec-title">职业等级</span>
      <input class="trpg-input trpg-dlib__num" type="number" min="0" :value="lib.choice.classLevel" @change="lib.update({ classLevel: num($event) })" @keydown.stop>
    </label>
    <div v-if="modOptions.length" class="trpg-dlib__row">
      <Segmented
        :model-value="lib.choice.mod ?? 'none'" :options="modOptions" label="掷法" data-testid="library-dice-mod"
        @update:model-value="lib.update({ mod: $event === 'none' ? null : ($event as 'shift' | 'ctrl') })"
      />
    </div>
    <p v-if="plan.success" class="trpg-dice__small trpg-dlib__hint">
      掷出 {{ plan.success.atLeast }} 或以上算「{{ plan.success.successText ?? '成功' }}」
    </p>
    <div v-if="lib.error" class="trpg-field__error" role="alert">{{ lib.error }}</div>
  </section>
</template>
