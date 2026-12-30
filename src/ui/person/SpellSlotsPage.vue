<script setup lang="ts">
// 法术位窗口（第 3 批 §4）：最上面自动 / 手动 + 1～9 环勾选，下面现有法术环位与契约魔法（有才出现）。
// 数据全取只读 spellSetup；写入全走现有 person.edit；数字换算走纯函数 spell-limits / spell-slot-actions。
import { computed, nextTick, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useSpellSetup } from './use-spell-setup'
import { slotAutoEdits, slotLabel, slotMaxEdits, slotResetEdits, slotToggleEdits, slotValueEdits, type SlotView } from './spell-slot-actions'
import { slotValueChange } from '../../rules/kernel/frame/spell-limits'
import Checkbox from '../kit/Checkbox.vue'
import Segmented from '../kit/Segmented.vue'
import Icon from '../kit/Icon.vue'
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
const pact = computed(() => slots.value.filter((s) => s.pact))
const dataManual = computed(() => regular.value.some((s) => s.override !== null))
const manual = computed(() => manualLocal.value || dataManual.value)
const mode = computed(() => (manual.value ? 'manual' : 'auto'))
const modeOptions = computed(() => [
  { value: 'auto', label: '自动', disabled: ro.value },
  { value: 'manual', label: '手动', disabled: ro.value },
])
const activeRegular = computed(() => regular.value.filter((s) => s.max > 0))
const rowLabel = (s: SlotView): string => s.pact ? (s.level ? `${s.level} 环` : '契约魔法') : `${s.level ?? ''} 环`.trim()

async function edit(label: string, edits: ReturnType<typeof slotMaxEdits>): Promise<boolean> {
  if (ro.value || busy.value || !edits?.length) return false
  busy.value = true
  try { return await person.edit(label, edits) } finally { busy.value = false }
}
function setMode(next: string | undefined): void {
  if (ro.value) return
  if (next === 'manual') { manualLocal.value = true; return }
  manualLocal.value = false
  if (!dataManual.value) return
  void edit('法术位切回自动', slotAutoEdits(slots.value))
}
function toggle(slot: SlotView, on: boolean): void {
  if (ro.value) return
  void edit(`${on ? '勾上' : '去掉'}${rowLabel(slot)}`, slotToggleEdits(slot, on))
}
function setMax(slot: SlotView, next: number): void {
  const edits = slotMaxEdits(slot, next)
  if (edits) void edit(`${slotLabel(slot)}法术位上限 ${next}`, edits)
}
function resetMax(slot: SlotView): void {
  const edits = slotResetEdits(slot)
  if (edits) void edit(`${rowLabel(slot)}法术位用回默认`, edits)
}
function setValue(slot: SlotView, next: number): void {
  const edits = slotValueEdits(slot, next)
  if (edits) void edit(`${rowLabel(slot)}法术位剩 ${slotValueChange(slot.max, next)}`, edits)
}

const rowEls = new Map<string, HTMLElement>()
function setRowEl(key: string, el: Element | null): void {
  if (el instanceof HTMLElement) rowEls.set(key, el); else rowEls.delete(key)
}
watch([setup, () => props.slot], async () => {
  if (!setup.value || !props.slot) return
  await nextTick()
  rowEls.get(props.slot)?.scrollIntoView({ block: 'nearest' }) // 只在看不见时滚，最上面的 [环位] 尽量留着
}, { immediate: true, flush: 'post' })
</script>

<template>
  <div class="pf sp-page" data-testid="spell-slots-page">
    <div class="pf-body">
      <p class="ps-drawer-note sp-lead">点数字就能改，改完自动保存。长休后回满到上限。</p>
      <p v-if="error" class="sp-error" role="alert" data-testid="sp-error">法术位没读出来：{{ error }} <button class="trpg-btn trpg-btn--small" type="button" @click="reload">重试</button></p>
      <p v-else-if="loading && !setup" class="ps-drawer-note sp-loading" role="status">正在读取…</p>
      <template v-else-if="setup">
        <section class="sp-panel sp-modes" data-testid="sp-modes">
          <h3 class="sp-panel-title">环位</h3>
          <Segmented :model-value="mode" :options="modeOptions" label="环位设置" @update:model-value="setMode" />
          <p class="sp-help">自动 = 按职业等级给；手动 = 自己勾哪几环、自己定几个</p>
          <div class="sp-checks" role="group" aria-label="勾选环位">
            <Checkbox
              v-for="s in regular" :key="s.key" :model-value="s.max > 0" :disabled="ro || busy" :label="`${s.level} 环`"
                :data-testid="`sp-check-${s.key}`" @update:model-value="(on: boolean) => toggle(s, on)">
                {{ s.level }} 环
            </Checkbox>
          </div>
        </section>

        <section class="sp-panel" data-testid="sp-existing">
          <h3 class="sp-panel-title">现有法术环位</h3>
          <div class="sp-grid sp-grid-head" aria-hidden="true">
            <span>环阶</span><span>格子</span><span>还剩</span><span /><span>上限</span><span />
          </div>
          <div v-for="s in activeRegular" :key="s.key" :ref="(el) => setRowEl(s.key, el as Element | null)" class="sp-grid sp-row" :data-slot="s.key" :data-testid="`sp-row-${s.key}`">
            <span class="sp-level">{{ rowLabel(s) }}</span>
            <PoolPips
              :value="s.value" :max="s.max" :name="rowLabel(s)" :limit="10"
              :readonly="ro" :busy="busy" hint-mode="slot" :show-text="false" @set="(v) => setValue(s, v)" />
            <NumIn :value="s.value" :max="s.max" :label="`${rowLabel(s)}还剩`" :disabled="ro || busy" :data-testid="`sp-value-${s.key}`" @set="(v) => setValue(s, v)" />
            <span class="sp-slash" aria-hidden="true">/</span>
            <NumIn :value="s.max" strict resettable :label="`${rowLabel(s)}上限`" :disabled="ro || busy" :data-testid="`sp-max-${s.key}`" @set="(v) => setMax(s, v)" @reset="resetMax(s)" />
            <button
              v-if="s.override !== null" class="sp-reset" type="button" :disabled="ro || busy"
              :aria-label="`${rowLabel(s)}用回默认 ${s.defaultMax}`" :title="`用回默认 ${s.defaultMax}`" :data-testid="`sp-reset-${s.key}`"
              @click="resetMax(s)"
            >
              默认 {{ s.defaultMax }}<Icon name="arrow-counter-clockwise" :size="12" />
            </button>
          </div>
          <p v-if="!activeRegular.length" class="ps-drawer-note">现在没有普通法术位。</p>
        </section>

        <section v-if="pact.length" class="sp-panel" data-testid="sp-pact">
          <h3 class="sp-panel-title">契约魔法 · 短休就回满</h3>
          <div class="sp-grid sp-grid-head" aria-hidden="true">
            <span>环阶</span><span>格子</span><span>还剩</span><span /><span>上限</span><span />
          </div>
          <div v-for="s in pact" :key="s.key" :ref="(el) => setRowEl(s.key, el as Element | null)" class="sp-grid sp-row" :data-slot="s.key" :data-testid="`sp-row-${s.key}`">
            <span class="sp-level">{{ rowLabel(s) }}</span>
            <PoolPips
              :value="s.value" :max="s.max" :name="rowLabel(s)" :limit="10"
              :readonly="ro" :busy="busy" hint-mode="slot" :show-text="false" @set="(v) => setValue(s, v)" />
            <NumIn :value="s.value" :max="s.max" :label="`${rowLabel(s)}还剩`" :disabled="ro || busy" :data-testid="`sp-value-${s.key}`" @set="(v) => setValue(s, v)" />
            <span class="sp-slash" aria-hidden="true">/</span>
            <NumIn :value="s.max" strict resettable :label="`契约魔法${rowLabel(s)}上限`" :disabled="ro || busy" :data-testid="`sp-max-${s.key}`" @set="(v) => setMax(s, v)" @reset="resetMax(s)" />
            <button
              v-if="s.override !== null" class="sp-reset" type="button" :disabled="ro || busy"
              :aria-label="`${rowLabel(s)}用回默认 ${s.defaultMax}`" :title="`用回默认 ${s.defaultMax}`" :data-testid="`sp-reset-${s.key}`"
              @click="resetMax(s)"
            >
              默认 {{ s.defaultMax }}<Icon name="arrow-counter-clockwise" :size="12" />
            </button>
          </div>
        </section>
      </template>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" data-testid="sp-close" @click="modal.done()">关闭</button>
    </div>
  </div>
</template>
