<script setup lang="ts">
// 施法与法术位设置（第 5 次返修）：自动态只读现有栏位（圆点与剩余可点改），手动调整才展开勾选、官方全施法者表填入、上限 / 默认 ↺、全部恢复自动。
// 数据全取只读 spellSetup；写入全走现有 person.edit；数字换算 / 写入计划走纯函数 spell-limits、spell-slot-actions。
import { computed, nextTick, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useSpellSetup } from './use-spell-setup'
import {
  allAutoEdits, isSpellSetupManual, limitToggleEdits, slotFillCasterEdits, slotLevelToggleEdits,
  slotMaxEdits, slotResetEdits, slotToggleEdits, slotValueEdits, spellLimitResetEdits, spellLimitValueEdits,
  type LimitManual, type SlotView,
} from './spell-slot-actions'
import { slotValueChange, type SpellLimit } from '../../rules/kernel/frame/spell-limits'
import Checkbox from '../kit/Checkbox.vue'
import Segmented from '../kit/Segmented.vue'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import NumIn from './table/NumIn.vue'
import PoolPips from './PoolPips.vue'

const props = defineProps<{ slot?: string | null }>()
const person = usePersonStore()
const modal = useModalStore()
const ro = computed(() => person.readOnly)
const { setup, loading, error, reload } = useSpellSetup()
const busy = ref(false)
const manualLocal = ref(false)
const slots = computed<SlotView[]>(() => setup.value?.slots ?? [])
const regular = computed(() => slots.value.filter((s) => !s.pact))
const pact = computed(() => slots.value.find((s) => s.pact) ?? null)
const classLabels = computed(() => {
  const cards = ((person.sheet?.view?.parts?.spells?.spellcasting ?? []) as Array<Record<string, unknown>>)
  return (setup.value?.classes ?? []).map((_, i) => String(cards[i]?.label ?? '').replace(/\s*施法$/, '').trim() || `职业 ${i + 1}`)
})
interface LimitRow { id: string; itemId: string | null; kind: 'cantrips' | 'known'; label: string; checkLabel: string; limit: SpellLimit }
const limitRows = computed<LimitRow[]>(() => {
  const classes = setup.value?.classes ?? []
  const out: LimitRow[] = []
  classes.forEach((cls, i) => {
    const who = classes.length > 1 ? ` · ${classLabels.value[i]}` : ''
    out.push({ id: `cantrips:${cls.itemId}`, itemId: cls.itemId, kind: 'cantrips', label: `戏法${who}`, checkLabel: `戏法${who}`, limit: cls.cantrips })
    if (cls.known) out.push({ id: `known:${cls.itemId}`, itemId: cls.itemId, kind: 'known', label: `已学法术${who}`, checkLabel: '', limit: cls.known })
  })
  if (!classes.length && setup.value?.actorCantrips) out.push({ id: 'cantrips:actor', itemId: null, kind: 'cantrips', label: '戏法', checkLabel: '戏法', limit: setup.value.actorCantrips })
  return out
})
const limitManuals = computed<LimitManual[]>(() => limitRows.value.map((r) => ({ itemId: r.itemId, key: r.kind, manual: r.limit.manual })))
const dataManual = computed(() => isSpellSetupManual(slots.value, limitManuals.value))
const manual = computed(() => manualLocal.value || dataManual.value)
const mode = computed(() => (manual.value ? 'manual' : 'auto'))
const modeOptions = computed(() => [
  { value: 'auto', label: '自动（按职业等级）', disabled: ro.value },
  { value: 'manual', label: '手动调整', disabled: ro.value },
])
const activeSlots = computed(() => slots.value.filter((s) => s.max > 0))
const activeLimits = computed(() => limitRows.value.filter((r) => r.limit.max > 0))
const cantripChecks = computed(() => limitRows.value.filter((r) => r.kind === 'cantrips'))
const fillLevels = computed(() => Array.from({ length: 20 }, (_, i) => ({ key: String(i + 1), label: `${i + 1} 级` })))
const table = computed(() => setup.value?.slotTable ?? [])
const rowLabel = (s: SlotView): string => s.pact ? (s.level ? `契约魔法 · ${s.level} 环` : '契约魔法') : `${s.level ?? ''} 环`.trim()

async function edit(label: string, edits: ReturnType<typeof slotMaxEdits>): Promise<boolean> {
  if (ro.value || busy.value || !edits?.length) return false
  busy.value = true
  try { return await person.edit(label, edits) } finally { busy.value = false }
}
function restoreAll(): void {
  if (ro.value || busy.value) return
  manualLocal.value = false
  if (!dataManual.value) return
  void edit('全部恢复自动', allAutoEdits(slots.value, limitManuals.value))
}
function setMode(next: string | undefined): void {
  if (ro.value) return
  if (next === 'manual') { manualLocal.value = true; return }
  restoreAll()
}
function toggleSlot(s: SlotView, on: boolean): void {
  if (ro.value) return
  const edits = s.pact ? slotToggleEdits(s, on) : slotLevelToggleEdits(slots.value, s.level ?? 0, on, table.value)
  void edit(`${on ? '勾上' : '去掉'}${s.level} 环`, edits)
}
function toggleLimit(row: LimitRow, on: boolean): void {
  if (ro.value) return
  void edit(`${on ? '勾上' : '去掉'}${row.label}`, limitToggleEdits(row.itemId, row.kind, row.limit.default, row.limit.manual, on, 2))
}
function fillLevel(key: string): void {
  if (ro.value) return
  void edit(`按全施法者 ${key} 级填入`, slotFillCasterEdits(slots.value, Number(key), table.value))
}
function setMax(s: SlotView, next: number): void {
  if (!manual.value) return
  const edits = slotMaxEdits(s, next)
  if (edits) void edit(`${rowLabel(s)}法术位上限 ${next}`, edits)
}
function resetMax(s: SlotView): void {
  if (!manual.value) return
  const edits = slotResetEdits(s)
  if (edits) void edit(`${rowLabel(s)}法术位用回默认`, edits)
}
function setLimitMax(row: LimitRow, next: number): void {
  if (!manual.value) return
  const edits = spellLimitValueEdits(row.itemId, row.kind, row.limit.manual, row.limit.default, next)
  if (edits) void edit(`${row.label}上限 ${next}`, edits)
}
function resetLimit(row: LimitRow): void {
  if (!manual.value) return
  const edits = spellLimitResetEdits(row.itemId, row.kind, row.limit.manual)
  if (edits.length) void edit(`${row.label}用回默认`, edits)
}
function setValue(s: SlotView, next: number): void {
  const edits = slotValueEdits(s, next)
  if (edits) void edit(`${rowLabel(s)}法术位剩 ${slotValueChange(s.max, next)}`, edits)
}

const rowEls = new Map<string, HTMLElement>()
function setRowEl(key: string, el: Element | null): void {
  if (el instanceof HTMLElement) rowEls.set(key, el); else rowEls.delete(key)
}
watch([setup, () => props.slot], async () => {
  if (!setup.value || !props.slot) return
  await nextTick()
  rowEls.get(props.slot)?.scrollIntoView({ block: 'nearest' })
}, { immediate: true, flush: 'post' })
</script>

<template>
  <div class="pf sp-page" data-testid="spell-slots-page">
    <div class="pf-body">
      <p v-if="error" class="sp-error" role="alert" data-testid="sp-error">法术位没读出来：{{ error }} <button class="trpg-btn trpg-btn--small" type="button" @click="reload">重试</button></p>
      <p v-else-if="loading && !setup" class="ps-drawer-note sp-loading" role="status">正在读取…</p>
      <template v-else-if="setup">
        <section class="sp-panel sp-modes" data-testid="sp-modes">
          <h3 class="sp-panel-title">模式</h3>
          <Segmented :model-value="mode" :options="modeOptions" label="施法与法术位设置模式" @update:model-value="setMode" />
          <p class="sp-help">{{ manual ? '手动调整：勾哪几环、契约魔法、戏法 / 已学上限都由你定；单行默认 N ↺ 只清这一项。' : '按当前职业等级自动计算；点圆点或还剩可直接改当前剩余，上限是自动值。' }}</p>
        </section>

        <section v-if="manual" class="sp-panel" data-testid="sp-manual-controls">
          <div class="sp-controls-head">
            <h3 class="sp-panel-title">启用栏位</h3>
            <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro || busy" data-testid="sp-all-auto" @click="restoreAll"><Icon name="arrow-counter-clockwise" :size="13" />全部恢复自动</button>
          </div>
          <div class="sp-subhead">
            <b>普通环位</b>
            <MoreMenu label="按全施法者等级填入" text="按全施法者等级填入" :items="fillLevels" :disabled="ro || busy" testid="sp-fill-level" @select="fillLevel" />
          </div>
          <div class="sp-checks" role="group" aria-label="勾选普通环位">
            <Checkbox v-for="s in regular" :key="s.key" :model-value="s.max > 0" :disabled="ro || busy" :label="`${s.level} 环`" :data-testid="`sp-check-${s.key}`" @update:model-value="(on: boolean) => toggleSlot(s, on)">{{ s.level }} 环</Checkbox>
          </div>
          <div class="sp-subhead sp-subhead--other"><b>其他栏位</b></div>
          <div class="sp-checks sp-checks--other" role="group" aria-label="勾选其他栏位">
            <Checkbox v-for="row in cantripChecks" :key="row.id" :model-value="row.limit.max > 0" :disabled="ro || busy" :label="row.checkLabel" :data-testid="`sp-check-cantrips-${row.itemId ?? 'actor'}`" @update:model-value="(on: boolean) => toggleLimit(row, on)">{{ row.checkLabel }}</Checkbox>
            <Checkbox v-if="pact" :model-value="pact.max > 0" :disabled="ro || busy" label="契约魔法（短休）" data-testid="sp-check-pact" @update:model-value="(on: boolean) => toggleSlot(pact!, on)">契约魔法（短休）</Checkbox>
          </div>
        </section>

        <section class="sp-panel" data-testid="sp-existing">
          <h3 class="sp-panel-title">现有施法栏位</h3>
          <div class="sp-grid sp-grid-head" aria-hidden="true">
            <span>栏位</span><span>格子</span><span>当前</span><span /><span>上限</span><span />
          </div>
          <template v-for="s in activeSlots" :key="s.key">
            <div :ref="(el) => setRowEl(s.key, el as Element | null)" class="sp-grid sp-row" :data-slot="s.key" :data-testid="`sp-row-${s.key}`">
              <span class="sp-level">{{ rowLabel(s) }}</span>
              <PoolPips :value="s.value" :max="s.max" :name="rowLabel(s)" :limit="10" :readonly="ro" :busy="busy" hint-mode="slot" :show-text="false" @set="(v) => setValue(s, v)" />
              <NumIn :value="s.value" :max="s.max" :label="`${rowLabel(s)}还剩`" :disabled="ro || busy" :data-testid="`sp-value-${s.key}`" @set="(v) => setValue(s, v)" />
              <span class="sp-slash" aria-hidden="true">/</span>
              <template v-if="manual">
                <NumIn :value="s.max" strict :label="`${rowLabel(s)}上限`" :disabled="ro || busy" :data-testid="`sp-max-${s.key}`" @set="(v) => setMax(s, v)" />
              </template>
              <b v-else class="sp-max-text" :data-testid="`sp-max-${s.key}`">{{ s.max }}</b>
              <button v-if="manual && s.override !== null" class="sp-reset" type="button" :disabled="ro || busy" :aria-label="`${rowLabel(s)}用回默认 ${s.defaultMax}`" :title="`用回默认 ${s.defaultMax}`" :data-testid="`sp-reset-${s.key}`" @click="resetMax(s)">默认 {{ s.defaultMax }}<Icon name="arrow-counter-clockwise" :size="12" /></button>
              <span v-else />
            </div>
          </template>
          <template v-for="row in activeLimits" :key="row.id">
            <div class="sp-grid sp-row" :data-limit="row.kind" :data-testid="`sp-row-limit-${row.kind}-${row.itemId ?? 'actor'}`">
              <span class="sp-level">{{ row.label }}</span>
              <span class="sp-unlimited">{{ row.kind === 'cantrips' ? '无限' : '—' }}</span>
              <span class="sp-count"><b data-testid="sp-limit-count">{{ row.limit.count }}</b><em v-if="row.limit.over" class="ps-limit-over">超 {{ row.limit.over }} 个</em></span>
              <span class="sp-slash" aria-hidden="true">/</span>
              <template v-if="manual">
                <NumIn :value="row.limit.max" strict :label="`${row.label}上限`" :disabled="ro || busy" :data-testid="`sp-limit-max-${row.kind}-${row.itemId ?? 'actor'}`" @set="(v) => setLimitMax(row, v)" />
              </template>
              <b v-else class="sp-max-text" :data-testid="`sp-limit-max-${row.kind}-${row.itemId ?? 'actor'}`">{{ row.limit.max }}</b>
              <button v-if="manual && row.limit.manual !== null" class="sp-reset" type="button" :disabled="ro || busy" :aria-label="`${row.label}用回默认`" :title="`用回默认${row.limit.default === null ? '（没有默认）' : ` ${row.limit.default}`}`" :data-testid="`sp-limit-reset-${row.kind}-${row.itemId ?? 'actor'}`" @click="resetLimit(row)">默认 {{ row.limit.default ?? '—' }}<Icon name="arrow-counter-clockwise" :size="12" /></button>
              <span v-else />
            </div>
          </template>
          <p v-if="!activeSlots.length && !activeLimits.length" class="ps-drawer-note">现在没有法术栏位。</p>
        </section>
      </template>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" data-testid="sp-close" @click="modal.done()">关闭</button>
    </div>
  </div>
</template>
