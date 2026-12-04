<script setup lang="ts">
// 一个属性的“手动调整”项目管理：新增 / 修改 / 删除 / 单条停用 / 全部停用启用。
// 和单项属性设置窗口里的手动加成是同一批 manual ActiveEffect，不是第二套数据。
import { computed, onMounted, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import type { ShownAttributePanel } from '../../rules/kernel/person-views'
import Icon from '../kit/Icon.vue'
import { signed, valueText } from './attribute-actions'

type Row = ShownAttributePanel['abilities'][number]
type Adj = Row['columns']['manual'][number]
const props = defineProps<{ abilityKey: string; abilityName?: string }>()
const person = usePersonStore()
const modal = useModalStore()
const row = computed<Row | undefined>(() => person.attrPanel?.abilities.find((a) => a.key === props.abilityKey))
const title = computed(() => props.abilityName ?? row.value?.label ?? props.abilityKey)
const manual = computed<Adj[]>(() => row.value?.columns.manual ?? [])
const busy = ref(false)
const adding = ref<{ name: string; value: string } | null>(null)
const editing = ref<{ id: string; name: string; value: string } | null>(null)
onMounted(async () => { if (!person.attrPanel) await person.loadAttributePanel() })

async function run(task: () => Promise<boolean>): Promise<void> {
  if (busy.value) return
  busy.value = true
  try { if (await task()) await person.loadAttributePanel() } finally { busy.value = false }
}
const data = (name: string, value: number): Record<string, unknown> => ({
  name: name.trim() || '手动加成',
  system: { changes: [{ key: `system.abilities.${props.abilityKey}.value`, type: 'add', value, priority: 200 }] },
  flags: { 'tavern-trpg': { manual: true } },
})
function startAdd(): void { adding.value = { name: '', value: '' }; editing.value = null }
async function add(): Promise<void> {
  const a = adding.value
  if (!a || String(a.value).trim() === '') return
  const n = Number(a.value)
  if (!Number.isInteger(n)) return
  await run(() => person.edit('添加手动加成', [{ kind: 'effectCreate', data: data(String(a.name), n) }]))
  adding.value = null
}
function startEdit(a: Adj): void { editing.value = { id: a.id, name: a.effectName ?? '手动加成', value: a.value }; adding.value = null }
async function save(a: Adj): Promise<void> {
  const e = editing.value
  if (!e) return
  const n = Number(e.value)
  if (!Number.isInteger(n)) return
  await run(() => person.edit(`改手动加成 ${e.name}`, [
    { kind: 'effectDelete', effectId: a.effectId! },
    { kind: 'effectCreate', data: data(String(e.name), n) },
  ]))
  editing.value = null
}
function remove(a: Adj): void { void run(() => person.edit(`删手动加成 ${a.effectName ?? ''}`.trim(), [{ kind: 'effectDelete', effectId: a.effectId! }])) }
function toggle(a: Adj): void { void run(() => person.edit(`${a.takenDown ? '启用' : '停用'}手动加成 ${a.effectName ?? ''}`.trim(), [{ kind: 'effect', effectId: a.effectId!, itemId: a.sourceItemId ?? undefined, path: 'disabled', value: !a.takenDown }])) }
function toggleAll(enabled: boolean): void {
  const rows = manual.value.filter((a) => !!a.effectId)
  if (!rows.length) return
  void run(() => person.edit(enabled ? '全部启用手动加成' : '全部停用手动加成', rows.map((a) => ({ kind: 'effect' as const, effectId: a.effectId!, itemId: a.sourceItemId ?? undefined, path: 'disabled', value: !enabled }))))
}
</script>

<template>
  <div class="manual-dialog" data-testid="manual-adjust-dialog">
    <p v-if="person.attrLoading && !row" class="ps-drawer-note">正在读取…</p>
    <p v-else-if="person.attrError" class="ps-drawer-note" role="alert">{{ person.attrError }} <button class="trpg-btn trpg-btn--small" type="button" @click="person.loadAttributePanel()">重试</button></p>
    <template v-else-if="row">
      <div class="md-head">
        <b>{{ title }} · 手动调整</b>
        <span>最终 {{ row.final }} · 调整值 {{ signed(row.mod) }}</span>
        <span class="md-gap" />
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy || person.readOnly || !manual.some((a) => !a.takenDown)" @click="toggleAll(false)">全部停用</button>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy || person.readOnly || !manual.some((a) => a.takenDown)" @click="toggleAll(true)">全部启用</button>
      </div>
      <div class="md-list">
        <div v-for="a in manual" :key="a.id" class="md-row" :class="{ 'md-row--off': a.takenDown }" :data-testid="`manual-adjust-${a.id}`">
          <template v-if="editing?.id === a.id">
            <input v-model="editing.name" class="trpg-input" aria-label="手动加成说明" placeholder="说明">
            <input v-model="editing.value" class="trpg-input md-num" type="number" step="1" aria-label="手动加成数值">
            <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="busy" @click="save(a)">保存</button>
            <button class="trpg-btn trpg-btn--small" type="button" @click="editing = null">取消</button>
          </template>
          <template v-else>
            <span class="md-name">{{ a.effectName ?? '手动加成' }}</span>
            <b class="md-value">{{ a.takenDown ? '（已停用）' : valueText(a) }}</b>
            <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy || person.readOnly" :data-testid="`manual-toggle-${a.id}`" @click="toggle(a)">{{ a.takenDown ? '启用' : '停用' }}</button>
            <button class="trpg-icon-btn" type="button" aria-label="改手动加成" :disabled="busy || person.readOnly" @click="startEdit(a)"><Icon name="pencil-simple" :size="13" /></button>
            <button class="trpg-icon-btn" type="button" aria-label="删手动加成" :disabled="busy || person.readOnly" @click="remove(a)"><Icon name="x" :size="13" /></button>
          </template>
        </div>
        <p v-if="!manual.length" class="ps-drawer-note">还没有手动加成。</p>
      </div>
      <div v-if="adding" class="md-add">
        <input v-model="adding.name" class="trpg-input" aria-label="手动加成说明" placeholder="说明（如：主持人奖励）">
        <input v-model="adding.value" class="trpg-input md-num" type="number" step="1" aria-label="手动加成数值" placeholder="+1">
        <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="busy" @click="add">加上</button>
        <button class="trpg-btn trpg-btn--small" type="button" @click="adding = null">取消</button>
      </div>
      <button v-else class="trpg-btn trpg-btn--small md-add-btn" type="button" :disabled="person.readOnly" data-testid="manual-adjust-add" @click="startAdd"><Icon name="plus" :size="13" />添加手动加成</button>
    </template>
    <div class="md-foot"><span /><button class="trpg-btn" type="button" @click="modal.done()">完成</button></div>
  </div>
</template>
