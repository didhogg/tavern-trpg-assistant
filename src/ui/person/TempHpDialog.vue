<script setup lang="ts">
// 临时值（页头生命卡的「临时值」按钮，驾驶员 12-05）：生命 / 临时生命 / 临时上限三个数，都能「设为 / 加 / 减」一个数字或骰式。
// 交互照 DiceCloud 的 IncrementMenu：[＋][－] 两个开关都不按 = 设为这个数（框里是现在的数）；按 ＋ 是加，按 － 是减；空框里敲 + / - 键也能切。
// 骰式识别和计算全交给作者骰子程序（骰盘同一套，stores/dice.ts）：数字、算式直接出结果；含骰子的要先掷，掷出什么看得见。
// 结果先给预览（写明「现在 → 之后」），点「应用」才一次 edit 写进人物（一条撤销）；没应用就关掉 = 什么都没写。
// 扣血的「先扣临时生命」、加血不超实际上限由官方 applyDamage 算（person.hpAfter，只算不写）；这里不分伤害类型，不挨抗性。
import { computed, reactive, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useDiceStore } from '../../stores/dice'
import { wholeAmount } from '../../rules/dice'
import { signed } from './view'

type Kind = 'hp' | 'temp' | 'tempmax'
type Op = 'set' | 'add' | 'sub'
type Status = 'empty' | 'checking' | 'invalid' | 'needs-roll' | 'ready'
interface Row { kind: Kind; op: Op; text: string; status: Status; total: number | null; shown: string; seq: number }

const person = usePersonStore()
const modal = useModalStore()
const dice = useDiceStore()
const hp = person.sheet?.system.attributes.hp
const was = { value: Number(hp?.value ?? 0), temp: Number(hp?.temp ?? 0), tempmax: Number(hp?.tempmax ?? 0), max: Number(hp?.effectiveMax ?? hp?.max ?? 0) }
const LABEL: Record<Kind, string> = { hp: '生命', temp: '临时生命', tempmax: '临时上限' }
const current = (k: Kind): number => was[k === 'hp' ? 'value' : k]
const rows = reactive<Record<Kind, Row>>({
  hp: { kind: 'hp', op: 'set', text: String(was.value), status: 'empty', total: null, shown: '', seq: 0 },
  temp: { kind: 'temp', op: 'set', text: String(was.temp), status: 'empty', total: null, shown: '', seq: 0 },
  tempmax: { kind: 'tempmax', op: 'set', text: String(was.tempmax), status: 'empty', total: null, shown: '', seq: 0 },
})
const order: Kind[] = ['hp', 'temp', 'tempmax']
const busy = ref(false)

// ---- 骰式识别（作者骰子程序）----
async function evaluate(row: Row): Promise<void> {
  const seq = ++row.seq
  const f = row.text.trim()
  row.total = null; row.shown = ''
  if (!f || (row.op === 'set' && f === String(current(row.kind)))) { row.status = 'empty'; return }
  row.status = 'checking'
  const peek = await dice.peekFormula(f)
  if (seq !== row.seq) return
  if (peek.status === 'complete') { row.status = 'ready'; row.total = peek.total; row.shown = peek.text && peek.text !== String(peek.total) ? `${peek.text} = ${fmt(peek.total)}` : fmt(peek.total) }
  else if (peek.status === 'missing') row.status = 'needs-roll'
  else row.status = 'invalid'
}
async function roll(row: Row): Promise<void> {
  if (row.status !== 'needs-roll') return
  const seq = ++row.seq
  const r = await dice.rollFormula(row.text.trim())
  if (seq !== row.seq) return
  if (r.status === 'complete') { row.status = 'ready'; row.total = r.total; row.shown = `${row.text.trim()}：${r.text ?? ''} = ${fmt(r.total)}` } else row.status = 'invalid'
}
const timers = new Map<Kind, ReturnType<typeof setTimeout>>()
function onText(row: Row): void {
  row.status = 'checking'; row.total = null
  clearTimeout(timers.get(row.kind))
  timers.set(row.kind, setTimeout(() => void evaluate(row), 150))
}
function setOp(row: Row, op: Op): void {
  row.op = row.op === op ? 'set' : op
  row.text = row.op === 'set' ? String(current(row.kind)) : ''
  void evaluate(row)
}
function onKey(e: KeyboardEvent, row: Row): void {
  if (e.isComposing) return
  const el = e.target as HTMLInputElement
  // 空框里、或整段数字选中时敲 + / -：不是打字，是切「加 / 减」（和 DiceCloud 一样）；框里已有内容时 + - 就是骰式里的加减号
  if ((e.key === '+' || e.key === '-') && (!el.value || (el.selectionStart === 0 && el.selectionEnd === el.value.length))) { e.preventDefault(); setOp(row, e.key === '+' ? 'add' : 'sub'); return }
  if (e.key === 'Enter') {
    e.preventDefault()
    if (row.status === 'needs-roll') void roll(row)
    else if (canApply.value) void apply()
  }
}

// ---- 结果（先预览）----
/** 小数最多留两位显示（作者程序给 3.3333333333333335）。 */
const fmt = (n: number): string => String(Number(n.toFixed(2)))
const whole = (row: Row): number | null => (row.total === null ? null : wholeAmount(row.total))
interface Result { value: number; temp: number; tempmax: number }
const result = ref<Result>({ value: was.value, temp: was.temp, tempmax: was.tempmax })
let compute = 0
async function recompute(): Promise<void> {
  const my = ++compute
  const next: Result = { value: was.value, temp: was.temp, tempmax: was.tempmax }
  const h = rows.hp; const hw = whole(h)
  if (h.status === 'ready' && hw !== null) {
    if (h.op === 'set') next.value = Math.min(Math.max(hw, 0), was.max)
    else {
      const after = await person.hpAfter(h.op === 'sub' ? hw : -hw)
      if (my !== compute) return
      if (after) { next.value = after.value; next.temp = after.temp }
    }
  }
  const t = rows.temp; const tw = whole(t)
  if (t.status === 'ready' && tw !== null) next.temp = Math.max(0, t.op === 'set' ? tw : t.op === 'add' ? next.temp + tw : next.temp - tw)
  const m = rows.tempmax; const mw = whole(m)
  if (m.status === 'ready' && mw !== null) next.tempmax = m.op === 'set' ? mw : m.op === 'add' ? was.tempmax + mw : was.tempmax - mw
  if (my === compute) result.value = next
}
watch(() => order.map((k) => `${rows[k].status}|${rows[k].op}|${rows[k].total}`), () => void recompute(), { deep: false })

const frac = (row: Row): string => (row.total !== null && !Number.isInteger(row.total) ? `（取整 ${wholeAmount(row.total)}）` : '')
function preview(row: Row): string {
  switch (row.status) {
    case 'empty': return row.kind === 'hp' ? `现在 ${was.value} / ${was.max}` : `现在 ${current(row.kind)}`
    case 'checking': return '…'
    case 'invalid': return '不认识这个写法（可以写数字、1d4+2、(1d6+1)*2）'
    case 'needs-roll': return '含骰子：按 Enter 或点「掷」，掷出什么会写在这里'
    default: break
  }
  const r = result.value
  const head = `${row.shown}${frac(row)}`
  if (row.kind === 'hp') return `${head} → 生命 ${was.value} → ${r.value} / ${was.max}${r.temp !== was.temp && rows.temp.status !== 'ready' ? `，临时生命 ${was.temp} → ${r.temp}` : ''}`
  if (row.kind === 'temp') return `${head} → 临时生命 ${was.temp} → ${r.temp}`
  return `${head} → 临时上限 ${signed(was.tempmax)} → ${signed(r.tempmax)}`
}
const pending = computed(() => order.some((k) => ['checking', 'invalid', 'needs-roll'].includes(rows[k].status)))
const changes = computed(() => {
  const r = result.value
  const out: Array<{ path: string; value: number; text: string }> = []
  if (r.value !== was.value) out.push({ path: 'system.attributes.hp.value', value: r.value, text: `生命 ${was.value}→${r.value}` })
  if (r.temp !== was.temp) out.push({ path: 'system.attributes.hp.temp', value: r.temp, text: `临时生命 ${was.temp}→${r.temp}` })
  if (r.tempmax !== was.tempmax) out.push({ path: 'system.attributes.hp.tempmax', value: r.tempmax, text: `临时上限 ${was.tempmax}→${r.tempmax}` })
  return out
})
const canApply = computed(() => !busy.value && !person.readOnly && !pending.value && changes.value.length > 0)

async function apply(): Promise<void> {
  if (!canApply.value) return
  busy.value = true
  try {
    const edits = changes.value.map((c) => ({ kind: 'set' as const, path: c.path, value: c.value }))
    const summary = changes.value.map((c) => c.text).join('，')
    if (await person.edit(`加减：${summary}`, edits)) {
      dice.record({
        source: 'tempHp',
        title: `${person.sheet?.name ?? ''} · 临时值调整`,
        subtitle: summary,
        note: '临时值调整',
        expression: summary,
        formula: summary,
        mode: 'normal',
        total: result.value.value,
        line: summary,
        details: order.filter((k) => rows[k].status === 'ready').map((k) => `${LABEL[k]}：${rows[k].shown}${frac(rows[k])}`),
        applied: true,
      })
      modal.done()
    }
  } finally { busy.value = false }
}
const pick = (e: FocusEvent): void => (e.target as HTMLInputElement).select()
const ids: Record<Kind, string> = { hp: 'ps-adj-hp', temp: 'ps-temp', tempmax: 'ps-tempmax' }
</script>

<template>
  <form class="pf" data-testid="ps-temp-dialog" @submit.prevent="apply">
    <div class="pf-body ps-adj">
      <div v-for="k in order" :key="k" class="ps-adj-row" :data-kind="k" :data-status="rows[k].status" :data-testid="`ps-adj-${k}`">
        <div class="ps-adj-head"><b>{{ LABEL[k] }}</b><small>现在 {{ k === 'hp' ? `${was.value} / ${was.max}` : current(k) }}</small></div>
        <div class="ps-adj-ctrl">
          <span class="ps-adj-ops" role="group" :aria-label="`${LABEL[k]}怎么改`">
            <button type="button" class="trpg-btn trpg-btn--small ps-adj-op" :aria-pressed="rows[k].op === 'add'" :aria-label="`${LABEL[k]}加`" :disabled="person.readOnly" :data-testid="`ps-adj-${k}-add`" @click="setOp(rows[k], 'add')">＋</button>
            <button type="button" class="trpg-btn trpg-btn--small ps-adj-op" :aria-pressed="rows[k].op === 'sub'" :aria-label="`${LABEL[k]}减`" :disabled="person.readOnly" :data-testid="`ps-adj-${k}-sub`" @click="setOp(rows[k], 'sub')">－</button>
          </span>
          <input
v-model="rows[k].text" class="trpg-input ps-adj-input" :aria-label="`${LABEL[k]}：${rows[k].op === 'set' ? '设为' : rows[k].op === 'add' ? '加' : '减'}，可写数字或骰式`" autocomplete="off" :disabled="person.readOnly" :data-autofocus="k === 'hp' || undefined" :data-testid="k === 'hp' ? 'ps-adj-hp-input' : `${ids[k]}-input`"
            @input="onText(rows[k])" @focus="pick" @keydown="onKey($event, rows[k])">
          <button type="button" class="trpg-btn trpg-btn--small ps-adj-roll" :disabled="rows[k].status !== 'needs-roll'" :data-testid="`ps-adj-${k}-roll`" @click="roll(rows[k])">掷</button>
        </div>
        <p class="ps-adj-preview" :data-bad="rows[k].status === 'invalid' || undefined" aria-live="polite" :data-testid="`ps-adj-${k}-preview`">{{ preview(rows[k]) }}</p>
      </div>
    </div>
    <div class="pf-foot">
      <small v-if="changes.length" class="pf-count">将改 {{ changes.length }} 项，点「应用」才写入</small>
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canApply" data-testid="ps-temp-save">应用</button>
    </div>
  </form>
</template>
