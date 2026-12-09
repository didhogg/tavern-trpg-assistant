<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useDiceStore } from '../../stores/dice'
import { useToastStore } from '../../stores/toast'
import Checkbox from '../kit/Checkbox.vue'
import { useAutoFill } from './auto-fill'

const person = usePersonStore()
const modal = useModalStore()
const dice = useDiceStore()
const toast = useToastStore()
const autoFill = useAutoFill('inspiration')

const note = ref('')
const saving = ref(false)
const owner = person.id
const current = computed(() => !!person.sheet?.system.attributes?.inspiration)
const ro = computed(() => person.readOnly || saving.value || owner !== person.id)

async function confirm(): Promise<void> {
  if (ro.value || !person.sheet) return
  saving.value = true
  const wasOn = current.value
  const next = !wasOn
  const actionLabel = next ? '获得灵感' : '消耗 / 取消灵感'
  const actorName = person.sheet.name ?? ''
  const noteText = note.value.trim()
  try {
    const ok = await person.edit(next ? '获得灵感' : '取消灵感', [{ kind: 'set', path: 'system.attributes.inspiration', value: next }])
    if (!ok) return
    const stateLabel = `${wasOn ? '已有灵感' : '无灵感'} → ${next ? '已有灵感' : '无灵感'}`
    const line = `${actionLabel}（${stateLabel}）${noteText ? `：${noteText}` : ''}`
    const rec = dice.record({
      source: 'inspiration',
      title: `${actorName} · 灵感`,
      subtitle: noteText ? `${stateLabel} · ${noteText}` : stateLabel,
      note: noteText || actionLabel,
      expression: '灵感',
      formula: '灵感',
      mode: 'normal',
      total: next ? 1 : 0,
      line,
      details: [stateLabel, ...(noteText ? [`备注：${noteText}`] : [])],
      applied: true,
    })
    if (autoFill.value && !dice.fill(rec)) {
      toast.info('已更新灵感，但未找到酒馆输入框，可在骰盘「最近」里手动复制或填入')
    }
    modal.done()
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="pf" data-testid="ps-drawer-inspiration" @submit.prevent="confirm">
    <section class="rest-summary" aria-live="polite" data-testid="ps-insp-summary">
      <b>英雄灵感</b>
      <strong>{{ current ? '已有灵感 → 消耗 / 取消灵感' : '无灵感 → 获得灵感' }}</strong>
    </section>
    <div class="pf-body">
      <p class="ps-drawer-note">获得英雄灵感后，可在检定、攻击或豁免时消耗以获得优势或重掷。</p>
      <label class="ps-field">
        <span>备注（可选）</span>
        <input v-model="note" type="text" class="trpg-input" placeholder="例如 扮演精彩 / 消耗于感知检定" :disabled="ro" data-testid="ps-insp-note" />
      </label>
    </div>
    <div class="pf-foot">
      <Checkbox v-model="autoFill" class="pf-autofill" data-testid="ps-insp-autofill">结果一并填入输入框</Checkbox>
      <span class="pf-gap" />
      <button type="button" class="trpg-btn" :disabled="saving" @click="modal.done()">取消</button>
      <button type="submit" class="trpg-btn trpg-btn--primary" :disabled="ro" data-testid="ps-insp-confirm">
        {{ saving ? '正在写入…' : current ? '确认消耗灵感' : '确认获得灵感' }}
      </button>
    </div>
  </form>
</template>
