<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { countOf, DICE_FACES, heroSides, type Builder, type RollMode } from '../../rules/dice'
import { useDiceStore } from '../../stores/dice'
import DieIcon from '../kit/DieIcon.vue'
import Icon from '../kit/Icon.vue'

const props = withDefaults(defineProps<{ animate?: boolean }>(), { animate: true })
const emit = defineEmits<{ rolled: [] }>()

const dice = useDiceStore()
const MODES: Array<{ value: RollMode; label: string }> = [
  { value: 'adv', label: '优势' }, { value: 'normal', label: '普通' }, { value: 'dis', label: '劣势' },
]
const maxSides = (b: Builder): number => b.dice.reduce((m, d) => Math.max(m, d.sides), 0)

const rolling = ref(false)
const shownId = ref<number | null>(dice.last?.id ?? null)
const tumble = ref(20)
const presetOpen = ref(false)
const presetName = ref('')
let timer: ReturnType<typeof setInterval> | undefined

onBeforeUnmount(() => clearInterval(timer))
watch(() => dice.last, (val) => {
  if (!val) shownId.value = null
})

async function roll(): Promise<void> {
  if (rolling.value || !dice.canRoll) return
  const previous = shownId.value
  const sides = heroSides(maxSides(dice.builder))
  const started = Date.now()
  rolling.value = true
  shownId.value = null
  if (props.animate) {
    tumble.value = Math.ceil(Math.random() * sides)
    timer = setInterval(() => (tumble.value = Math.ceil(Math.random() * sides)), 70)
  }
  const rec = await dice.roll()
  const finish = (): void => {
    clearInterval(timer)
    rolling.value = false
    shownId.value = rec ? rec.id : previous
    if (rec) emit('rolled')
  }
  if (!rec || !props.animate) finish()
  else setTimeout(finish, Math.max(0, 460 - (Date.now() - started)))
}

function savePreset(): void {
  if (!dice.text.trim()) return
  dice.savePreset(presetName.value)
  presetName.value = ''
}

const shown = computed(() => (dice.last && dice.lastResult && shownId.value === dice.last.id ? { rec: dice.last, result: dice.lastResult } : null))
const heroKind = computed(() => {
  if (!shown.value || rolling.value) return heroSides(maxSides(dice.builder))
  return heroSides(Math.max(0, ...shown.value.result.dice.map((d) => d.sides)))
})
type Mini = { key: string; kind: 'const'; value: number } | { key: string; kind: 'die'; sides: number; value: number; dim: boolean }
const minis = computed<Mini[]>(() => {
  if (!shown.value) return []
  const out: Mini[] = []
  shown.value.result.dice.forEach((d, i) => out.push({ key: `${d.sides}-${i}`, kind: 'die', sides: d.sides, value: d.value, dim: d.dim }))
  if (shown.value.result.mod) out.push({ key: 'c', kind: 'const', value: shown.value.result.mod })
  return out
})
const bonusText = (n: number): string => `${n > 0 ? '+' : '−'}${Math.abs(n)}`
const modText = computed(() => (dice.builder.mod > 0 ? `+${dice.builder.mod}` : String(dice.builder.mod)))
const fillLabel = computed(() => (dice.fillState === 'done' ? '已填入 ✓' : dice.fillState === 'failed' ? '尚未填入，再试一次' : '填入输入框'))
const hint = computed(() => (dice.canMode ? '' : '优势劣势只对单个 1d20 有效'))
const onFormula = (e: Event): void => dice.setText((e.target as HTMLInputElement).value)
</script>

<template>
  <div class="trpg-dice__body">
    <div>
      <div class="trpg-dice__lbl">
        <label for="trpg-dice-formula">骰式</label>
        <div class="trpg-dice__lbl-ops">
          <button
            class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button"
            :aria-expanded="presetOpen" data-testid="dice-presets-btn" @click="presetOpen = !presetOpen"
          >
常用骰式 <Icon :name="presetOpen ? 'caret-up' : 'caret-down'" :size="12" />
</button>
        </div>
      </div>
      <div class="trpg-dice__row">
        <input
          id="trpg-dice-formula" :value="dice.text" class="trpg-input trpg-dice__formula"
          type="text" autocomplete="off" spellcheck="false" placeholder="点骰子，或写 2d6+3"
          :aria-invalid="!!dice.error" @input="onFormula" @keydown.stop @keydown.enter.prevent="roll"
        />
        <button class="trpg-btn trpg-btn--quiet" type="button" :disabled="!dice.text" @click="dice.clear()">清空</button>
      </div>
      <div class="trpg-field__error trpg-dice__err" role="alert">{{ dice.error }}</div>

      <div v-if="presetOpen" class="trpg-dice__presets" data-testid="dice-presets-panel">
        <div class="trpg-dice__preset-save">
          <input
            v-model="presetName" class="trpg-input" type="text" placeholder="名称（留空用当前骰式）"
            aria-label="常用骰式名称" @keydown.stop @keydown.enter.prevent="savePreset"
          />
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="!dice.text.trim()" data-testid="dice-preset-save" @click="savePreset">保存当前</button>
        </div>
        <p v-if="!dice.presets.length" class="trpg-dice__small">还没有保存的常用骰式。</p>
        <ul v-else class="trpg-dice__preset-list">
          <li v-for="p in dice.presets" :key="p.id">
            <button type="button" class="trpg-dice__preset-load" @click="dice.loadPreset(p.id); presetOpen = false">
              <b>{{ p.name }}</b><small>{{ p.formula }}</small>
            </button>
            <button type="button" class="trpg-icon-btn" :aria-label="`移除常用骰式 ${p.name}`" @click="dice.removePreset(p.id)"><Icon name="x" :size="14" /></button>
          </li>
        </ul>
      </div>
    </div>

    <div class="trpg-dice__faces" role="group" aria-label="骰子">
      <div v-for="f in DICE_FACES" :key="f" class="trpg-dice__face">
        <button
          class="trpg-dice__die" type="button" :data-n="countOf(dice.builder, f)"
          :aria-label="`加一颗 d${f}${countOf(dice.builder, f) ? `，现有 ${countOf(dice.builder, f)} 颗` : ''}`"
          @click="dice.addOne(f)"
        >
          <DieIcon :sides="f" /><span>d{{ f }}</span>
          <span v-if="countOf(dice.builder, f)" class="trpg-dice__cnt">×{{ countOf(dice.builder, f) }}</span>
        </button>
        <button v-if="countOf(dice.builder, f)" class="trpg-dice__minus" type="button" :aria-label="`减一颗 d${f}`" @click="dice.removeOne(f)">−</button>
      </div>
    </div>

    <div class="trpg-dice__adjust">
      <div class="trpg-dice__step" role="group" aria-label="加减值">
        <span class="trpg-dice__small">加减值</span>
        <button type="button" aria-label="减 1" @click="dice.step(-1)">−</button>
        <output data-testid="dice-mod">{{ modText }}</output>
        <button type="button" aria-label="加 1" @click="dice.step(1)">+</button>
      </div>
      <div>
        <div class="trpg-seg" :class="{ 'is-off': !dice.canMode }" role="group" aria-label="d20 掷法">
          <button
            v-for="m in MODES" :key="m.value" type="button" :disabled="!dice.canMode"
            :aria-pressed="(dice.canMode ? dice.mode : 'normal') === m.value" @click="dice.setMode(m.value)"
          >
{{ m.label }}
</button>
        </div>
        <div class="trpg-dice__small" data-testid="dice-hint">{{ hint }}</div>
      </div>
    </div>

    <button
      class="trpg-btn trpg-btn--primary trpg-dice__roll" type="button"
      :disabled="!dice.canRoll || rolling" :title="dice.canRoll ? undefined : '先选一个骰子'"
      data-testid="dice-roll" @click="roll"
    >
<Icon name="dice-five" :size="22" />掷骰
</button>

    <section class="trpg-dice__result" aria-label="结果" aria-live="polite">
      <div class="trpg-dice__hero" :class="{ 'is-rolling': rolling, 'is-nat20': shown?.rec.natural === 20, 'is-nat1': shown?.rec.natural === 1 }" data-testid="dice-hero">
        <DieIcon :sides="heroKind" :value="rolling ? tumble : shown?.rec.total" />
      </div>
      <div class="trpg-dice__line" data-testid="dice-line">
        <template v-if="shown">{{ shown.rec.line }} <span v-if="shown.rec.natural" class="trpg-badge" :data-tone="shown.rec.natural === 20 ? 'gold' : 'danger'">天然 {{ shown.rec.natural }}</span></template>
        <template v-else-if="!rolling">点「掷骰」，结果会落在这里</template>
      </div>
      <span class="trpg-sr-only" data-testid="dice-total">{{ shown?.rec.total }}</span>
      <div class="trpg-dice__minis">
        <template v-for="m in minis" :key="m.key">
          <span v-if="m.kind === 'const'" class="trpg-dice__const">{{ bonusText(m.value) }}</span>
          <span v-else class="trpg-dice__mini" :class="{ 'is-dim': m.dim }" :title="m.dim ? '没有采用' : undefined"><DieIcon :sides="m.sides" :value="m.value" /></span>
        </template>
      </div>
      <div class="trpg-dice__send">
        <input
          :value="dice.note" class="trpg-input" type="text" placeholder="说明（可空），如：感知检定"
          aria-label="说明" autocomplete="off" @input="dice.setNote(($event.target as HTMLInputElement).value)" @keydown.stop
        />
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!shown" @click="dice.fill()">{{ fillLabel }}</button>
        <button class="trpg-btn" type="button" :disabled="!shown" @click="dice.copy()">{{ dice.copied ? '已复制 ✓' : '复制' }}</button>
      </div>
    </section>
  </div>
</template>
