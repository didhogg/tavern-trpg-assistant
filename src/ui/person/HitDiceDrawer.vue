<script setup lang="ts">
import { computed, nextTick, ref, shallowRef } from 'vue'
import type { HitDiePreview } from '../../stores/person-hit-dice'
import { usePersonStore } from '../../stores/person'
import { useDiceStore } from '../../stores/dice'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { errorText } from '../format'
import Checkbox from '../kit/Checkbox.vue'
import Stepper from '../kit/Stepper.vue'
import { dieName } from './view'
import { useAutoFill } from './auto-fill'

interface Pool {
  id: string | null
  name: string
  denomination: string
  remaining: number
  max: number
  spent: number
}

const person = usePersonStore()
const dice = useDiceStore()
const modal = useModalStore()
const toast = useToastStore()
const autoFill = useAutoFill('hitDice')
const hp = computed(() => person.sheet?.system.attributes.hp)
const full = computed(() => hp.value?.value >= (hp.value?.effectiveMax ?? hp.value?.max))
const busy = ref(false)
const error = ref('')
const pending = shallowRef<{ preview: HitDiePreview; name: string } | null>(null)
const previewPanel = ref<HTMLElement | null>(null)
const locked = computed(() => person.readOnly || busy.value || !!pending.value)

const pools = computed<Pool[]>(() => {
  const sheet = person.sheet
  if (!sheet) return []
  const pool = (id: string | null, name: string, hd: { denomination: unknown; value: number; max: number; spent?: number }): Pool => ({
    id, name, denomination: dieName(hd.denomination), remaining: hd.value, max: hd.max, spent: hd.spent ?? 0,
  })
  const hd = sheet.system.attributes.hd
  if (sheet.type === 'npc' || sheet.system.isNPC) return hd?.max ? [pool(null, '本体', hd)] : []
  const classes = (sheet.items ?? []) as Array<{ id: string; name: string; type: string; system: { hd?: Parameters<typeof pool>[2] } }>
  const names = new Map<string, string>((sheet.shown?.items ?? []).map((item: { id: string; name: string }) => [item.id, item.name]))
  return classes.flatMap(({ id, name, type, system }) => type === 'class' && system.hd?.max ? [pool(id, names.get(id) ?? name, system.hd)] : [])
})

async function adjust(row: Pool, delta: number): Promise<void> {
  if (locked.value) return
  busy.value = true
  error.value = ''
  try {
    const value = row.spent + delta
    const ok = await person.edit(`${row.name}生命骰：${delta > 0 ? '少一颗' : '还回一颗'}`, [row.id
      ? { kind: 'item', itemId: row.id, path: 'system.hd.spent', value }
      : { kind: 'set', path: 'system.attributes.hd.spent', value }])
    if (!ok) error.value = '生命骰数量未能调整'
  } finally { busy.value = false }
}

async function roll(row: Pool): Promise<void> {
  if (locked.value || !row.remaining || !row.denomination || full.value) return
  busy.value = true
  error.value = ''
  try {
    pending.value = { preview: await person.previewHitDie(row.id, row.denomination), name: row.name }
    await nextTick()
    previewPanel.value?.scrollIntoView({ block: 'nearest' })
  }
  catch (err) { error.value = errorText(err) }
  finally { busy.value = false }
}

async function apply(): Promise<void> {
  const selection = pending.value
  if (!selection || busy.value || person.readOnly) return
  busy.value = true
  try {
    const { before, after, denomination, constitution, total } = selection.preview.result
    const ok = await person.confirmHitDie(`${selection.name}生命骰：生命 ${before.hp} → ${after.hp}`, selection.preview)
    if (ok) {
      const modStr = constitution >= 0 ? `+${constitution}` : String(constitution)
      const rec = dice.record({
        source: 'hitDie',
        title: `${person.sheet?.name ?? ''} · ${selection.name}生命骰`,
        subtitle: `生命 ${before.hp} → ${after.hp} · 生命骰 ${before.remaining} → ${after.remaining}`,
        note: `${selection.name}生命骰`,
        expression: `1${denomination}${modStr}`,
        formula: `1${denomination}${modStr}`,
        mode: 'normal',
        total,
        line: `1${denomination}(${selection.preview.point}) + 体质 ${constitution} = ${total} · 生命 ${before.hp}→${after.hp} · 生命骰 ${before.remaining}/${before.max}→${after.remaining}/${after.max}`,
        details: [
          `骰点 ${selection.preview.point} · 体质调整值 ${constitution} · 合计 ${total}`,
          `生命 ${before.hp} → ${after.hp}`,
          `${selection.name}生命骰 ${before.remaining}/${before.max} → ${after.remaining}/${after.max}`,
        ],
        applied: true,
      })
      if (autoFill.value && !dice.fill(rec)) {
        toast.info('已应用生命骰，但未找到酒馆输入框，可在骰盘「最近」里手动复制或填入')
      }
    }
    pending.value = null
    if (!ok) error.value = '生命骰未应用，请重新预览'
  } finally { busy.value = false }
}
</script>

<template>
  <div class="pf" data-testid="ps-drawer-hitDice">
    <div class="pf-body ps-drawer">
      <p v-if="hp" class="ps-hit-dice-summary">
        <span>当前生命 <b>{{ hp.value }} / {{ hp.effectiveMax ?? hp.max }}</b></span>
        <small v-if="full">生命已满</small>
      </p>
      <p v-if="!pools.length" class="ps-drawer-note">这个人物没有生命骰。</p>
      <div v-for="row in pools" :key="row.id ?? 'actor'" class="ps-drawer-row ps-hit-dice-row" data-testid="ps-hit-die-pool">
        <span class="ps-drawer-label"><b>{{ row.name }}</b> {{ row.denomination }}</span>
        <div class="ps-hit-dice-controls">
          <Stepper
            :value="`${row.remaining} / ${row.max}`" :minus-label="`${row.name}生命骰少一颗`" :plus-label="`${row.name}生命骰还回一颗`"
            :minus-disabled="locked || row.remaining <= 0" :plus-disabled="locked || row.spent <= 0"
            @minus="adjust(row, 1)" @plus="adjust(row, -1)" />
          <button type="button" class="trpg-btn trpg-btn--small" data-testid="ps-hit-die-roll" :disabled="locked || full || row.remaining <= 0 || !row.denomination" @click="roll(row)">
            {{ row.remaining > 0 ? `掷${row.name} ${row.denomination}` : '已用完' }}
          </button>
        </div>
      </div>
      <p v-if="error" class="ps-drawer-note ps-drawer-note--warn" role="alert" data-testid="ps-hit-die-error">{{ error }}</p>
      <section v-if="pending" ref="previewPanel" class="ps-hit-dice-preview" data-testid="ps-hit-die-preview" aria-label="生命骰结算预览">
        <div aria-live="polite">
          <strong>待应用 · {{ pending.name }} {{ pending.preview.result.denomination }}</strong>
          <p class="ps-drawer-note">骰点 {{ pending.preview.point }} · 体质调整值 {{ pending.preview.result.constitution }} · 掷骰合计 {{ pending.preview.result.total }}</p>
          <dl>
            <dt>生命</dt><dd>{{ pending.preview.result.before.hp }} → {{ pending.preview.result.after.hp }}</dd>
            <dt>{{ pending.name }}生命骰</dt><dd>{{ pending.preview.result.before.remaining }}/{{ pending.preview.result.before.max }} → {{ pending.preview.result.after.remaining }}/{{ pending.preview.result.after.max }}</dd>
          </dl>
        </div>
      </section>
      <p v-else-if="busy" class="ps-drawer-note" role="status">正在处理生命骰…</p>
    </div>
    <div class="pf-foot">
      <Checkbox v-model="autoFill" class="pf-autofill" data-testid="ps-hit-die-autofill">结果一并填入输入框</Checkbox>
      <span class="pf-gap" />
      <template v-if="pending">
        <button type="button" class="trpg-btn" :disabled="busy" @click="pending = null">取消</button>
        <button type="button" class="trpg-btn trpg-btn--primary" data-testid="ps-hit-die-confirm" :disabled="busy || person.readOnly" @click="apply">
          {{ busy ? '正在应用…' : '确认应用' }}
        </button>
      </template>
      <button v-else type="button" class="trpg-btn" :disabled="busy" @click="modal.done()">关闭</button>
    </div>
  </div>
</template>
