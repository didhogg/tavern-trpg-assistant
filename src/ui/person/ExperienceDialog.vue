<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { showExperience } from './view'
import Checkbox from '../kit/Checkbox.vue'
import { useResultFill } from './auto-fill'

const props = defineProps<{ embedded?: boolean }>()
const person = usePersonStore()
const modal = useModalStore()
const { autoFill, report } = useResultFill('experience')
const showXp = computed(() => !!person.sheet && showExperience(person.sheet))
const xp = computed(() => person.sheet?.system.details?.xp)
const current = computed(() => Number(xp.value?.value ?? 0))
const threshold = computed(() => Number.isFinite(xp.value?.max) && xp.value.max > 0 ? Number(xp.value.max) : null)
const correcting = ref(!showXp.value)
const draft = ref(correcting.value ? String(current.value) : '')
const busy = ref(false)
const input = ref<HTMLInputElement | null>(null)
const format = (n: number): string => n.toLocaleString('zh-CN')
const amount = computed(() => /^[0-9]+$/.test(String(draft.value)) ? Number(draft.value) : NaN)
const total = computed(() => correcting.value ? amount.value : current.value + amount.value)
const valid = computed(() => Number.isSafeInteger(total.value) && total.value >= 0
  && (correcting.value ? total.value !== current.value : amount.value > 0))
const distance = computed(() => threshold.value === null ? null : threshold.value - total.value)
const submitLabel = computed(() => correcting.value ? '保存更正' : valid.value ? `加入 ${format(amount.value)} XP` : '加入经验')

async function switchMode(): Promise<void> {
  correcting.value = !correcting.value
  draft.value = correcting.value ? String(current.value) : ''
  await nextTick()
  input.value?.focus()
  input.value?.select()
}

async function save(): Promise<void> {
  if (busy.value || person.readOnly || !valid.value) return
  busy.value = true
  const name = person.sheet?.name ?? ''
  const from = current.value, to = total.value, fixing = correcting.value, gained = amount.value
  try {
    const done = correcting.value
      ? await person.edit(`经验更正为 ${format(total.value)} XP`, [{ kind: 'set', path: 'system.details.xp.value', value: total.value }])
      : await person.awardExperience(amount.value)
    if (done) {
      const line = fixing ? `经验更正为 ${format(to)} XP（原 ${format(from)} XP）` : `获得 ${format(gained)} XP（${format(from)} → ${format(to)} XP）`
      report({ source: 'experience', title: `${name} · 经验`, subtitle: line, note: line, expression: '经验', formula: '经验', mode: 'normal', total: to, line, details: [line], applied: true })
    }
    if (done && !props.embedded) modal.done()
    else if (done) draft.value = correcting.value ? String(current.value) : ''
  } finally { busy.value = false }
}
</script>

<template>
  <form class="pf" :class="{ 'pf--embedded': embedded }" data-testid="experience-dialog" @submit.prevent="save">
    <div class="pf-body">
      <div class="pf-row">
        <label class="pf-label" for="person-xp-value">{{ correcting ? '更正后的总经验' : '本次获得' }}</label>
        <div class="pf-control pf-xp-input">
          <input id="person-xp-value" ref="input" v-model="draft" inputmode="numeric" class="trpg-input"
                 aria-describedby="person-xp-preview" :disabled="person.readOnly || busy" :data-autofocus="!embedded || undefined" data-testid="experience-input">
          <span>XP</span>
        </div>
      </div>
      <div id="person-xp-preview" class="pf-total" aria-live="polite" data-testid="experience-preview">
        <span>当前 <b>{{ format(current) }}</b> XP</span>
        <span v-if="valid">{{ correcting ? '更正后' : '加入后' }} <b>{{ format(total) }}</b> XP</span>
      </div>
      <p v-if="valid && showXp && distance !== null" class="pf-intro" aria-live="polite">
        <template v-if="distance > 0">距下一级还差 {{ format(distance) }} XP</template>
        <template v-else>已达到下一级门槛<template v-if="distance < 0">，多出 {{ format(-distance) }} XP</template></template>
      </p>
      <p v-else-if="draft && !valid && !(correcting && total === current)" class="pf-intro" role="status">
        {{ correcting ? '请输入有效的非负整数经验值。' : '请输入有效的正整数经验值。' }}
      </p>
    </div>
    <div class="pf-foot">
      <Checkbox v-model="autoFill" class="pf-autofill" data-testid="experience-autofill">结果一并填入输入框</Checkbox>
      <button v-if="showXp" class="trpg-btn trpg-btn--quiet" type="button" :disabled="busy || person.readOnly" @click="switchMode()">
        {{ correcting ? '加经验' : '更正经验' }}
      </button>
      <span class="pf-gap" />
      <button v-if="!embedded" class="trpg-btn" type="button" :disabled="busy" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!valid || busy || person.readOnly" data-testid="experience-submit">
        {{ busy ? '正在保存…' : submitLabel }}
      </button>
    </div>
  </form>
</template>
