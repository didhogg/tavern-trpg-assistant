<script setup lang="ts">
// 生命区（驾驶员 12-05）：当前生命点一下，数字原地变成输入框（浅色框、大小不变），直接敲新数字；回车或点框外 = 写入，Esc = 还原。
// 不飘提示、不填加减值；数字只能到官方算好的实际上限（超过的收成上限，防止存下 99 后上限一抬血量凭空涨满）。
// 伤害 / 治疗的计算（先扣临时生命、抗性免疫易伤、专注）是骰盘接线阶段的事，不在这里。
// 临时生命 / 临时上限在页头生命卡的「临时值」弹窗里改；这里只显示：数字旁的标记和血量条上的黄段。
import { computed, nextTick, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { signed } from './view'

const person = usePersonStore()
const hp = computed(() => person.sheet?.system.attributes.hp ?? null)
/** 官方算好的实际上限（上限 + 临时上限）。 */
const effMax = computed(() => Number(hp.value?.effectiveMax ?? hp.value?.max ?? 0))
const value = computed(() => Number(hp.value?.value ?? 0))
const temp = computed(() => Number(hp.value?.temp ?? 0))
const tempmax = computed(() => Number(hp.value?.tempmax ?? 0))
// 血量条（只是显示比例，不涉及规则）：总长取「上限 / 实际上限 / 当前 + 临时」里最大的，条不会骗人；
// 红 = 当前生命，黄 = 临时生命，斜纹 = 被临时上限压掉的那一段（贴在条尾）。
const span = computed(() => Math.max(Number(hp.value?.max ?? 0), effMax.value, value.value + temp.value, 1))
const share = (n: number): string => `${Math.min(100, Math.max(0, (n / span.value) * 100))}%`
const cut = computed(() => Math.max(0, Number(hp.value?.max ?? 0) - effMax.value))
const barLabel = computed(() => `生命 ${value.value} / ${effMax.value}${temp.value ? `，临时 ${temp.value}` : ''}${tempmax.value ? `，临时上限 ${signed(tempmax.value)}` : ''}`)

const editing = ref(false)
const text = ref('')
const composing = ref(false)
const busy = ref(false)
const input = ref<HTMLInputElement | null>(null)
const digits = (raw: string): string => raw.normalize('NFKC').replace(/\D/g, '').slice(0, 5)

async function start(): Promise<void> {
  if (person.readOnly || !hp.value) return
  text.value = String(value.value)
  editing.value = true
  await nextTick()
  input.value?.focus()
  input.value?.select()
}
function onInput(): void { if (!composing.value) text.value = digits(text.value) }
/** 回车 / 点框外：写入新数字（超过实际上限收成上限；没改或没填不写）。 */
async function commit(): Promise<void> {
  if (!editing.value || composing.value || busy.value) return
  editing.value = false
  const raw = digits(text.value)
  if (!raw) return
  const n = Math.min(Number(raw), effMax.value)
  if (n === value.value) return
  busy.value = true
  try { await person.edit(`生命设为 ${n}`, [{ kind: 'set', path: 'system.attributes.hp.value', value: n }]) } finally { busy.value = false }
}
const cancel = (): void => { editing.value = false }
</script>

<template>
  <div v-if="hp" class="ps-hp" data-testid="ps-hp">
    <div class="ps-hp-line">
      <input
v-if="editing" ref="input" v-model="text" class="ps-hp-input" inputmode="numeric" autocomplete="off" aria-label="改当前生命" data-testid="ps-hp-input" :style="{ width: `${Math.max(text.length, 1)}ch` }"
        @input="onInput" @compositionstart="composing = true" @compositionend="composing = false; onInput()" @keydown.enter.prevent="commit" @keydown.esc.prevent="cancel" @blur="commit">
      <button v-else class="ps-hp-now" type="button" aria-label="当前生命，点一下直接改" :disabled="person.readOnly" data-testid="ps-hp-now" @click="start">{{ value }}</button>
      <span class="ps-hp-max">/ {{ effMax }}</span>
      <span v-if="temp" class="ps-hp-tag" data-kind="temp" data-testid="ps-hp-temp">+{{ temp }} 临时</span>
      <span v-if="tempmax" class="ps-hp-tag" data-kind="tempmax" data-testid="ps-hp-tempmax">上限 {{ signed(tempmax) }}</span>
    </div>
    <div class="ps-hp-bar" role="img" :aria-label="barLabel" data-testid="ps-hp-bar">
      <i class="ps-hp-cur" :style="{ width: share(value) }" />
      <i v-if="temp" class="ps-hp-tmp" :style="{ width: share(temp) }" />
      <i v-if="cut" class="ps-hp-cut" :style="{ width: share(cut) }" />
    </div>
  </div>
</template>
