<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { countOf, DICE_FACES, KEEP_HELP, type KeepMode } from '../../rules/dice'
import { useDicePrefsStore } from '../../stores/dice-prefs'
import { useDiceStore } from '../../stores/dice'
import DieIcon from '../kit/DieIcon.vue'
import HelpPopover from '../kit/HelpPopover.vue'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import Switch from '../kit/Switch.vue'
import FreeAdvancedBar from './FreeAdvancedBar.vue'
import FreeResult from './FreeResult.vue'
import FreeSettingsDrawer from './FreeSettingsDrawer.vue'
import FreeTargetBar from './FreeTargetBar.vue'
import LibraryDiceBar from './LibraryDiceBar.vue'

const props = withDefaults(defineProps<{ animate?: boolean; wide?: boolean }>(), { animate: true, wide: false })
const emit = defineEmits<{ rolled: []; 'toggle-anim': [] }>()

const dice = useDiceStore()
const prefs = useDicePrefsStore()

const KEEP_OPTIONS: Array<{ value: KeepMode; label: string }> = [
  { value: 'normal', label: '普通' },
  { value: 'kh', label: '取高' },
  { value: 'kl', label: '取低' },
]

const rolling = ref(false)
const shownId = ref<number | null>(dice.last?.id ?? null)
const tumble = ref<number | string>(20)
let timer: ReturnType<typeof setInterval> | undefined

onBeforeUnmount(() => clearInterval(timer))
watch(() => dice.last, (val) => {
  if (!val) shownId.value = null
})

async function roll(): Promise<void> {
  if (rolling.value || !dice.canRoll) return
  const previous = shownId.value
  const sides = Number(dice.keepTarget?.sides) || 20
  const started = Date.now()
  rolling.value = true
  shownId.value = null
  if (props.animate) {
    tumble.value = Math.ceil(Math.random() * sides)
    timer = setInterval(() => {
      tumble.value = Math.ceil(Math.random() * sides)
    }, 70)
  }
  const rec = await dice.roll()
  const finish = (): void => {
    clearInterval(timer)
    rolling.value = false
    shownId.value = rec ? rec.id : previous
    if (rec) emit('rolled')
  }
  if (!rec || !props.animate) finish()
  else setTimeout(finish, Math.max(0, 420 - (Date.now() - started)))
}

const shown = computed(() => (dice.lastFree && shownId.value === dice.lastFree.recordId ? dice.lastFree : null))
const showKeepPoolCount = computed(() => !!dice.keepTarget && dice.keepTarget.count > 1 && dice.keepMode !== 'normal')
const repeatLabel = (note: string, formula: string): string => (note ? `${note} · ${formula}` : formula)

defineExpose({ rolling, tumble, shown, roll })
</script>

<template>
  <FreeSettingsDrawer v-if="dice.settingsOpen" :anim-on="props.animate" @toggle-anim="emit('toggle-anim')" />

  <div v-else class="trpg-dice__body trpg-dfree">
    <div class="trpg-dfree__top-row">
      <input
        :value="dice.note" class="trpg-input" type="text" placeholder="备注/事件（可空），如：侦查 / 说服守卫"
        aria-label="说明" autocomplete="off" data-testid="free-note-input"
        @input="dice.setNote(($event.target as HTMLInputElement).value)" @keydown.stop
      />
      <label class="trpg-dfree__sw-lbl">
        <span>目标</span>
        <Switch v-model="prefs.targetOn" label="目标判定" data-testid="free-target-switch" @update:model-value="prefs.persist()" />
      </label>
    </div>

    <FreeTargetBar v-if="prefs.targetOn" />

    <LibraryDiceBar />

    <div>
      <div class="trpg-dice__row">
        <input
          id="trpg-dice-formula" :value="dice.text" class="trpg-input trpg-dice__formula"
          type="text" autocomplete="off" spellcheck="false" aria-label="骰式"
          placeholder="点多面骰拼装，或手写 (2d6+4)*1.5 / 4d6kh3"
          :aria-invalid="!!dice.error" @input="dice.setText(($event.target as HTMLInputElement).value)"
          @keydown.stop @keydown.enter.prevent="roll"
        />
        <button class="trpg-btn trpg-btn--quiet trpg-btn--small" type="button" :disabled="!dice.text" @click="dice.clear()">清空</button>
        <button
          class="trpg-btn trpg-btn--quiet trpg-btn--small" type="button" title="常用骰式与保存"
          data-testid="dice-presets-btn" @click="dice.openSettings('anim')"
        >
<Icon name="star" :size="14" />存
</button>
      </div>
      <div class="trpg-field__error trpg-dice__err" role="alert">{{ dice.error }}</div>
    </div>

    <section class="trpg-dfree__poly-sec" aria-label="快捷多面骰">
      <div class="trpg-dfree__poly-head">
        <div class="trpg-dfree__poly-left">
          <span class="trpg-dfree__sec-title">多面骰</span>
          <Segmented
            :model-value="dice.keepMode" label="快捷取舍" :options="KEEP_OPTIONS" data-testid="free-keep-seg"
            @update:model-value="dice.setKeepMode($event as KeepMode)"
          />
          <HelpPopover :title="KEEP_HELP.title" :lines="KEEP_HELP.lines" test-id="free-keep-help" />
        </div>
        <label class="trpg-dfree__sw-lbl">
          <span>高阶</span>
          <Switch v-model="prefs.advancedOn" label="高阶骰法" data-testid="free-adv-switch" @update:model-value="prefs.persist()" />
        </label>
      </div>

      <div v-if="showKeepPoolCount && dice.keepTarget" class="trpg-dfree__keep-pool" data-testid="free-keep-pool">
        <span class="trpg-dice__small">骰池保留</span>
        <button type="button" class="trpg-btn trpg-btn--small" :disabled="dice.keepTarget.keepCount <= 1" @click="dice.setKeepCount(dice.keepTarget.keepCount - 1)">−</button>
        <b>{{ dice.keepTarget.keepCount }} 颗</b>
        <button type="button" class="trpg-btn trpg-btn--small" :disabled="dice.keepTarget.keepCount >= dice.keepTarget.count" @click="dice.setKeepCount(dice.keepTarget.keepCount + 1)">+</button>
      </div>

      <div class="trpg-dfree__faces" role="group" aria-label="骰子">
        <div v-for="f in DICE_FACES" :key="f" class="trpg-dice__face">
          <button
            class="trpg-dice__die" type="button" :data-n="countOf(dice.builder, f)"
            :aria-label="`加一颗 d${f}${countOf(dice.builder, f) ? `，现有 ${countOf(dice.builder, f)} 颗` : ''}`"
            @click="dice.addOne(f)"
          >
            <DieIcon :sides="f" :special="f === 2 ? 'coin' : undefined" />
            <span>{{ f === 2 ? 'd2币' : `d${f}` }}</span>
            <span v-if="countOf(dice.builder, f)" class="trpg-dice__cnt">×{{ countOf(dice.builder, f) }}</span>
          </button>
          <button v-if="countOf(dice.builder, f)" class="trpg-dice__minus" type="button" :aria-label="`减一颗 d${f}`" @click="dice.removeOne(f)">−</button>
        </div>
      </div>

      <FreeAdvancedBar v-if="prefs.advancedOn" />
    </section>

    <button
      class="trpg-btn trpg-btn--primary trpg-dice__roll" type="button"
      :disabled="!dice.canRoll || rolling" :title="dice.canRoll ? undefined : '先选一个骰子'"
      data-testid="dice-roll" @click="roll"
    >
      <Icon name="dice-five" :size="20" />掷骰
    </button>

    <FreeResult
      v-if="!props.wide" :rolling="rolling" :tumble="tumble" :anim-on="props.animate" :shown="shown"
      @toggle-anim="emit('toggle-anim')" @reroll="roll"
    />

    <div v-if="dice.recentFree.length" class="trpg-dfree__repeat" aria-label="快速重复" data-testid="free-quick-repeat">
      <span class="trpg-dice__small">快速重复</span>
      <div class="trpg-dfree__repeat-list">
        <div v-for="r in dice.recentFree" :key="r.id" class="trpg-dfree__repeat-pill">
          <button type="button" class="trpg-dfree__repeat-go" :title="`再次投掷：${r.formula}`" @click="dice.repeatRecord(r).then((rec) => { if (rec) shownId = rec.id })">
            <Icon name="arrow-clockwise" :size="12" />
            <span>{{ repeatLabel(r.note, r.formula) }}</span>
          </button>
          <button type="button" class="trpg-dfree__repeat-edit" :aria-label="`回填修改 ${r.formula}`" title="回填到上方修改" @click="dice.loadRecord(r)">
            <Icon name="pencil-simple" :size="12" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
