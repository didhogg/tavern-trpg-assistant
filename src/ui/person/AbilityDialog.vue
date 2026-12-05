<script setup lang="ts">
// 单项属性弹窗（页头卡片右上角齿轮打开）：原始值 / 固有调整 / 手动加成 / 覆盖 / 高级选项。
// 每个小操作立即写入 + 撤销；顶部只给“完成”。固有调整逐条 × / ↺，和整体面板同一条记录。
import { computed, onMounted, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import type { ShownAttributePanel } from '../../rules/kernel/person-views'
import Icon from '../kit/Icon.vue'
import { AUTO_COLUMNS, COLUMN_LABEL, signed, sourceText, sourceTitle, takeOne, restoreOne, valueText } from './attribute-actions'
import { openFields } from './edit-open'
import { ABILITY_SECTIONS } from './field-sections'
import { openManualAdjustments } from './unit-open'

type Row = ShownAttributePanel['abilities'][number]
type Adj = Row['columns'][keyof Row['columns']][number]

const props = defineProps<{ abilityKey: string; abilityName?: string }>()
const person = usePersonStore()
const modal = useModalStore()
const row = computed<Row | undefined>(() => person.attrPanel?.abilities.find((a) => a.key === props.abilityKey))
const title = computed(() => props.abilityName ?? row.value?.label ?? props.abilityKey)
const busy = ref(false)
const originalDraft = ref('')
const adding = ref<{ name: string; value: string } | null>(null)
const editing = ref<{ id: string; name: string; value: string } | null>(null)
const overrideDraft = ref('')
const manual = computed<Adj[]>(() => row.value?.columns.manual ?? [])
const override = computed<Adj | undefined>(() => row.value?.columns.override[0])

watch(() => row.value?.original, (v) => { if (v !== undefined) originalDraft.value = String(v) }, { immediate: true })
watch(override, (v) => { overrideDraft.value = v ? v.value : '' }, { immediate: true })
onMounted(async () => { if (!person.attrPanel) await person.loadAttributePanel() })

async function run(task: () => Promise<boolean>): Promise<void> {
  if (busy.value) return
  busy.value = true
  try { if (await task()) await person.loadAttributePanel() } finally { busy.value = false }
}
async function commitOriginal(): Promise<void> {
  const n = Number(originalDraft.value)
  if (!Number.isInteger(n) || n < 0) { originalDraft.value = String(row.value?.original ?? ''); return }
  if (n === row.value?.original) return
  await run(() => person.setAbilityOriginal(`${title.value}原始值改为 ${n}`, props.abilityKey, n))
  if (person.attrPanel) originalDraft.value = String(row.value?.original ?? n)
}
function take(a: Adj): void { if (!row.value) return; void run(() => takeOne(row.value!, a)) }
function back(a: Adj): void { if (!row.value) return; void run(() => restoreOne(row.value!, a)) }
function startManual(): void { adding.value = { name: '', value: '' }; editing.value = null }
async function addManual(): Promise<void> {
  const a = adding.value
  if (!a || String(a.value).trim() === '') return
  const n = Number(a.value)
  if (!Number.isFinite(n) || !Number.isInteger(n)) return
  await run(() => person.edit('添加手动加成', [{
    kind: 'effectCreate',
    data: { name: a.name.trim() || '手动加成', system: { changes: [{ key: `system.abilities.${props.abilityKey}.value`, type: 'add', value: n, priority: 200 }] }, flags: { 'tavern-trpg': { manual: true } } },
  }]))
  adding.value = null
}
function startEdit(a: Adj): void { editing.value = { id: a.id, name: a.effectName ?? a.sourceName ?? '手动加成', value: a.value }; adding.value = null }
async function saveEdit(a: Adj): Promise<void> {
  const e = editing.value
  if (!e) return
  const n = Number(e.value)
  if (!Number.isFinite(n) || !Number.isInteger(n)) return
  const name = String(e.name ?? '').trim() || '手动加成'
  await run(() => person.edit(`改手动加成 ${e.name}`, [
    { kind: 'effectDelete', effectId: a.effectId! },
    { kind: 'effectCreate', data: { name, system: { changes: [{ key: `system.abilities.${props.abilityKey}.value`, type: 'add', value: n, priority: 200 }] }, flags: { 'tavern-trpg': { manual: true } } } },
  ]))
  editing.value = null
}
function removeManual(a: Adj): void { void run(() => person.edit(`删除手动加成 ${a.effectName ?? ''}`.trim(), [{ kind: 'effectDelete', effectId: a.effectId! }])) }
function toggleManual(a: Adj): void { void run(() => person.edit(`${a.takenDown ? '启用' : '停用'}手动加成 ${a.effectName ?? ''}`.trim(), [{ kind: 'effect', effectId: a.effectId!, itemId: a.sourceItemId ?? undefined, path: 'disabled', value: !a.takenDown }])) }
async function setOverride(): Promise<void> {
  const n = Number(overrideDraft.value)
  if (!Number.isInteger(n) || n < 0) return
  const existing = override.value
  await run(() => person.edit(`${title.value}${existing ? '覆盖改为' : '设为覆盖'} ${n}`, [
    ...(existing?.effectId ? [{ kind: 'effectDelete' as const, effectId: existing.effectId }] : []),
    { kind: 'effectCreate', data: { name: '手动覆盖', system: { changes: [{ key: `system.abilities.${props.abilityKey}.value`, type: 'override', value: n, priority: 300 }] }, flags: { 'tavern-trpg': { manual: true } } } },
  ]))
}
function clearOverride(): void { const o = override.value; if (o?.effectId) void run(() => person.edit(`清除${title.value}覆盖`, [{ kind: 'effectDelete', effectId: o.effectId! }])) }
function manageManual(): void { openManualAdjustments(props.abilityKey, title.value) }
function advanced(): void {
  openFields(`${title.value}高级选项`, { path: `system.abilities.${props.abilityKey}` }, {
    width: 560,
    sections: ABILITY_SECTIONS,
    autoHeader: true,
    omitPaths: [`system.abilities.${props.abilityKey}.value`],
    summary: [
      { label: '调整值', value: signed(row.value?.mod ?? 0) },
      { label: '豁免', value: signed(row.value?.save ?? 0) },
      { label: '豁免熟练', value: row.value?.saveProf ? '熟练' : '不熟练' },
      { label: '最大属性值', value: String(row.value?.cap ?? 20) },
    ],
  })
}
</script>

<template>
  <div class="ability-dialog" data-testid="ability-dialog">
    <div v-if="person.attrLoading && !row" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div>
    <p v-else-if="person.attrError" class="ps-drawer-note" role="alert">{{ person.attrError }} <button class="trpg-btn trpg-btn--small" type="button" @click="person.loadAttributePanel()">重试</button></p>
    <template v-else-if="row">
      <div class="ad-summary">
        <span>原始 <b>{{ row.original }}</b></span><span class="ad-op">+</span>
        <span>固有调整 <b>{{ row.advancementTotal }}</b></span><span class="ad-op">=</span>
        <span>底值 <b>{{ row.storedBase }}</b></span>
        <span class="ad-gap" />
        <span>最终 <b>{{ row.final }}</b></span>
        <span class="ad-quiet">调整值 {{ signed(row.mod) }} · 豁免 {{ signed(row.save) }}</span>
      </div>
      <p class="ad-hint">改“原始值”时后端按当前固有调整反算底值；物品 / 效果 / 手动加成已算进最终值。</p>

      <section class="ad-card">
        <h4>原始值</h4>
        <div class="ad-inline">
          <input v-model="originalDraft" class="trpg-input ad-num" type="number" min="0" step="1" :disabled="person.readOnly || busy" aria-label="原始值" data-testid="ability-original" @keydown.enter.prevent="commitOriginal" @blur="commitOriginal">
          <span class="ad-quiet">0–{{ row.cap }} 的整数</span>
        </div>
      </section>

      <section class="ad-card">
        <h4>手动覆盖<small>锁最终值；清除后手动加成恢复生效</small></h4>
        <div class="ad-inline">
          <input v-model="overrideDraft" class="trpg-input ad-num" type="number" min="0" step="1" :disabled="person.readOnly || busy" aria-label="手动覆盖值" data-testid="ability-override">
          <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="person.readOnly || busy" @click="setOverride">{{ override ? '改覆盖' : '设置覆盖' }}</button>
          <button v-if="override" class="trpg-btn trpg-btn--small" type="button" :disabled="person.readOnly || busy" @click="clearOverride">清除覆盖</button>
        </div>
      </section>

      <section class="ad-card">
        <h4><span>手动加成</span><span class="ad-card-h4-actions"><button class="ad-card-gear" type="button" aria-label="管理手动加成" :disabled="person.readOnly" data-testid="ability-manual-manage" @click="manageManual"><Icon name="gear" :size="14" /></button><small>和整体面板 / 手动调整项目同一批</small></span></h4>
        <div v-for="a in manual" :key="a.id" class="ad-manual-row" :class="{ 'ad-manual-row--off': a.takenDown }">
          <template v-if="editing?.id === a.id">
            <input v-model="editing.name" class="trpg-input" aria-label="手动加成说明" placeholder="说明">
            <input v-model="editing.value" class="trpg-input ad-num" type="number" step="1" aria-label="手动加成数值">
            <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="busy" @click="saveEdit(a)">保存</button>
            <button class="trpg-btn trpg-btn--small" type="button" @click="editing = null">取消</button>
          </template>
          <template v-else>
            <span class="ad-chip-src">{{ a.effectName ?? '手动加成' }}</span>
            <b>{{ a.takenDown ? '（已停用）' : signed(a.value) }}</b>
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="person.readOnly || busy" @click="toggleManual(a)">{{ a.takenDown ? '启用' : '停用' }}</button>
            <button class="ad-chip-btn" type="button" aria-label="改手动加成" :disabled="person.readOnly || busy" @click="startEdit(a)"><Icon name="pencil-simple" :size="12" /></button>
            <button class="ad-chip-btn" type="button" aria-label="删手动加成" :disabled="person.readOnly || busy" @click="removeManual(a)"><Icon name="x" :size="12" /></button>
          </template>
        </div>
        <div v-if="adding" class="ad-manual-row">
          <input v-model="adding.name" class="trpg-input" aria-label="手动加成说明" placeholder="说明（如：主持人奖励）">
          <input v-model="adding.value" class="trpg-input ad-num" type="number" step="1" aria-label="手动加成数值" placeholder="+1">
          <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="busy" @click="addManual">加上</button>
          <button class="trpg-btn trpg-btn--small" type="button" @click="adding = null">取消</button>
        </div>
        <button v-else class="trpg-btn trpg-btn--small ad-add" type="button" :disabled="person.readOnly" data-testid="ability-manual-add" @click="startManual"><Icon name="plus" :size="13" />添加手动加成</button>
      </section>

      <section class="ad-card">
        <h4>固有调整<small>空的类别也保留；× 取下这一条，↺ 恢复自动</small></h4>
        <div v-for="col in AUTO_COLUMNS" :key="col" class="ad-fixed-row" :data-testid="`ability-fixed-${col}`">
          <span class="ad-fixed-name">{{ COLUMN_LABEL[col] }}</span>
          <div class="ad-fixed-list">
            <span v-if="!row.columns[col].length" class="ad-empty">—</span>
            <span v-for="a in row.columns[col]" :key="a.id" class="ad-chip" :class="{ 'ad-chip--gone': a.takenDown }" :data-testid="`ability-adjust-${a.id}`">
              <span class="ad-chip-src" :title="sourceTitle(a)">{{ sourceText(a) }}</span>
              <b>{{ valueText(a) }}</b>
              <button v-if="!a.takenDown" class="ad-chip-btn" type="button" :aria-label="`取下${title} ${valueText(a)}`" :disabled="person.readOnly || busy" @click="take(a)"><Icon name="x" :size="12" /></button>
              <button v-else class="ad-chip-btn" type="button" title="恢复自动数值" :aria-label="`恢复${title} ${valueText(a)}`" :disabled="person.readOnly || busy" @click="back(a)"><Icon name="arrow-counter-clockwise" :size="12" /></button>
            </span>
          </div>
        </div>
      </section>

      <section class="ad-card">
        <h4>高级选项<small>后端统一读数</small></h4>
        <div class="ad-adv-values">
          <span>调整值 <b>{{ signed(row.mod) }}</b></span>
          <span>豁免 <b>{{ signed(row.save) }}</b></span>
          <span>豁免熟练 <b>{{ row.saveProf ? '熟练' : '不熟练' }}</b></span>
          <span>最大属性值 <b>{{ row.cap }}</b></span>
        </div>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="person.readOnly" data-testid="ability-advanced" @click="advanced">打开官方字段…</button>
        <p class="ad-hint">上面是后端统一算出的当前值；下面是官方底值 / 额外加值，原始值只在本页改。</p>
      </section>
    </template>
    <div class="ad-foot"><span /><button class="trpg-btn" type="button" @click="modal.done()">完成</button></div>
  </div>
</template>
