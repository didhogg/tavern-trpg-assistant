<script setup lang="ts">
import { computed } from 'vue'
import { useDiceStore, type FreeRollView } from '../../stores/dice'
import DieIcon from '../kit/DieIcon.vue'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'

const props = defineProps<{
  rolling: boolean
  tumble: number | string
  animOn: boolean
  shown: FreeRollView | null
}>()

const emit = defineEmits<{
  'toggle-anim': []
  reroll: []
}>()

const dice = useDiceStore()

const currentRec = computed(() =>
  props.shown ? dice.history.find((h) => h.id === props.shown!.recordId) ?? dice.last ?? undefined : undefined,
)
const fillLabel = computed(() => (dice.fillState === 'done' ? '已填入 ✓' : dice.fillState === 'failed' ? '尚未填入，再试一次' : '填入酒馆输入框'))
const heroKind = computed(() => props.shown?.self.primarySides ?? (Number(dice.keepTarget?.sides) || 20))
const heroSpecial = computed(() => props.shown?.self.dice[0]?.special)
const naturalTone = computed(() => {
  if (props.shown?.target?.tone === 'gold') return 'is-nat20'
  if (props.shown?.target?.tone === 'danger') return 'is-nat1'
  if (props.shown?.self.natural === 20) return 'is-nat20'
  if (props.shown?.self.natural === 1) return 'is-nat1'
  return ''
})
</script>

<template>
  <section class="trpg-dice__result" aria-label="结果" aria-live="polite" data-testid="free-result">
    <div class="trpg-dfree__anim-bar" data-testid="free-anim-bar">
      <span class="trpg-dice__small">
        骰盘动画<template v-if="animOn"> · SVG 旋转</template>
      </span>
      <Switch
        :model-value="animOn" label="启用骰盘动画" data-testid="free-anim-switch"
        @update:model-value="emit('toggle-anim')"
      />
    </div>

    <div
      v-if="animOn"
      class="trpg-dice__hero"
      :class="[{ 'is-rolling': rolling }, naturalTone]"
      data-testid="dice-hero"
    >
      <DieIcon :sides="heroKind" :special="heroSpecial" :value="rolling ? tumble : shown?.self.total" />
    </div>

    <template v-if="shown && shown.kind === 'opposed' && shown.opposed">
      <div class="trpg-dfree__opposed" data-testid="free-opposed-result">
        <div class="trpg-dfree__opp-head">
          <strong>{{ shown.note || '我方' }} vs {{ shown.opposed.oppName }}</strong>
          <span class="trpg-badge" :data-tone="shown.opposed.outcome.tone">{{ shown.opposed.outcome.label }}</span>
        </div>
        <div class="trpg-dfree__opp-grid">
          <div class="trpg-dfree__opp-side" :class="{ 'is-win': shown.opposed.outcome.winner === 'self' }">
            <small>{{ shown.note || '我方' }}</small>
            <b>{{ shown.self.total }}</b>
            <span>{{ shown.self.expression }}</span>
          </div>
          <div class="trpg-dfree__opp-side" :class="{ 'is-win': shown.opposed.outcome.winner === 'opponent' }">
            <small>{{ shown.opposed.oppName }}</small>
            <b>{{ shown.opposed.oppTotal }}</b>
            <span>{{ shown.opposed.oppFormula }}</span>
          </div>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="trpg-dice__line" data-testid="dice-line">
        <template v-if="shown">
          <span v-if="shown.note" class="trpg-dfree__res-note">{{ shown.note }}</span>
          <span>{{ currentRec?.line ?? `${shown.self.expression} = ${shown.self.total}` }}</span>
          <span v-if="shown.target" class="trpg-badge" :data-tone="shown.target.tone" data-testid="free-target-badge">{{ shown.target.label }}</span>
          <span v-else-if="shown.self.natural" class="trpg-badge" :data-tone="shown.self.natural === 20 ? 'gold' : 'danger'">天然 {{ shown.self.natural }}</span>
        </template>
        <template v-else-if="!rolling">点「掷骰」，结果会落在这里</template>
      </div>
    </template>

    <span class="trpg-sr-only" data-testid="dice-total">{{ shown?.self.total }}</span>

    <div v-if="shown?.self.dice.length" class="trpg-dice__minis" data-testid="free-dice-minis">
      <span
        v-for="(c, i) in shown.self.dice" :key="i"
        class="trpg-dice__mini trpg-dfree__chip"
        :class="{ 'is-dim': c.dim, 'is-success': c.success, 'is-failure': c.failure, 'is-crit': c.crit, 'is-fumble': c.fumble }"
        :title="c.oldValue !== undefined ? `由 ${c.oldValue} 重骰为 ${c.value}` : c.dim ? '已舍弃' : undefined"
      >
        <DieIcon :sides="c.sides" :special="c.special" :value="c.display" />
        <i v-if="c.exploded" class="trpg-dfree__tag" aria-label="爆炸">⚡</i>
        <i v-else-if="c.rerolled" class="trpg-dfree__tag" aria-label="重骰">↻</i>
        <i v-else-if="c.success" class="trpg-dfree__tag is-ok" aria-label="成功">✓</i>
        <i v-else-if="c.failure" class="trpg-dfree__tag is-bad" aria-label="扣除">✗</i>
      </span>
    </div>

    <div class="trpg-dfree__res-acts">
      <button type="button" class="trpg-btn trpg-btn--small" :disabled="rolling || !dice.canRoll" data-testid="free-reroll" @click="emit('reroll')">
        <Icon name="arrow-clockwise" :size="14" />再掷一次
      </button>
      <button type="button" class="trpg-btn trpg-btn--small" :disabled="!shown" data-testid="free-copy" @click="dice.copy(currentRec)">
        {{ dice.copied ? '已复制 ✓' : '复制' }}
      </button>
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" :disabled="!shown" data-testid="free-fill" @click="dice.fill(currentRec)">
        {{ fillLabel }}
      </button>
    </div>
  </section>
</template>
