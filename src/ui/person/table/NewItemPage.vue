<script lang="ts">
// 自定义物品小窗的纯数据整理（单元测试直接调）：表单状态 → 人物里一件新物品的数据。
// 名称、大类、细分类、数量、稀有度、重量、价格、说明和字段编辑器交回的按类型设置，全部按官方字段形状拼，不另造字段。
import { descriptionHtml } from './feature-create'

export interface NewItemFormState {
  name: string
  kind: string
  kindLabel: string
  hasTypeField: boolean
  subtype: string
  subtypeLabel: string
  quantity: number | string
  rarity: string
  weight: number | string
  price: number | string
  description: string
  extra?: Record<string, unknown>
}

const isPlain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const cloneData = <T>(v: T): T => Array.isArray(v) ? v.map((x) => cloneData(x)) as T : isPlain(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, cloneData(x)])) as T : v
/** 嵌套合并（数组整个替换），返回新对象。 */
export function mergeSystem(base: Record<string, unknown>, patch: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base }
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue
    out[k] = isPlain(out[k]) && isPlain(v) ? mergeSystem(out[k], v) : cloneData(v)
  }
  return out
}
/** 扁平相对路径 `{ 'a.b': v }` → 嵌套对象 `{ a: { b: v } }`。 */
export function nestPaths(flat: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [path, value] of Object.entries(flat)) {
    const parts = path.split('.')
    let o = out
    for (const part of parts.slice(0, -1)) o = (o[part] ??= {}) as Record<string, unknown>
    o[parts.at(-1)!] = cloneData(value)
  }
  return out
}
export function newItemName(f: Pick<NewItemFormState, 'name' | 'kindLabel' | 'subtypeLabel'>): string {
  const typed = String(f.name ?? '').trim().slice(0, 120)
  if (typed) return typed
  return `新${String(f.subtypeLabel ?? '').trim() || String(f.kindLabel ?? '').trim() || '物品'}`
}
const numOrNull = (v: number | string): number | null => {
  if (v === '' || v === null || v === undefined) return null
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? n : null
}
export function buildNewItemData(f: NewItemFormState): { name: string; type: string; flags: { 'tavern-trpg': { named: boolean } }; system: Record<string, unknown> } {
  const extra = f.extra ? mergeSystem({}, f.extra) : {}
  const system: Record<string, unknown> = { ...extra }
  system.quantity = f.kind === 'container' ? 1 : Math.max(1, Math.trunc(Number(f.quantity) || 1))
  if (f.hasTypeField && f.subtype) {
    const type = isPlain(system.type) ? system.type : {}
    system.type = { ...type, value: f.subtype }
  } else if (f.hasTypeField && !f.subtype && isPlain(system.type) && 'value' in system.type) {
    const { value: _drop, ...rest } = system.type
    if (Object.keys(rest).length) system.type = rest; else delete system.type
  }
  if (f.rarity) system.rarities = [f.rarity]
  const weight = numOrNull(f.weight)
  if (weight !== null) system.weight = { ...(isPlain(system.weight) ? system.weight : {}), value: weight }
  const price = numOrNull(f.price)
  if (price !== null) system.price = { ...(isPlain(system.price) ? system.price : {}), value: price }
  if (String(f.description ?? '').trim()) system.description = { ...(isPlain(system.description) ? system.description : {}), value: descriptionHtml(String(f.description)) }
  return { name: newItemName(f), type: f.kind, flags: { 'tavern-trpg': { named: true } }, system }
}
</script>

<script setup lang="ts">
// 自定义物品小窗（第 2 批）：大类 + 细分类，按类型的设置直接嵌 FieldEditor（同一份登记表、同一个字段编辑器）；
// 只填名字就能加；能从现成物品改、去资料库新建，返回时填的还在；关窗问一句，加入一次一条撤销。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据与字段表没有类型声明 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type { ShownField, ShownFieldInfo } from '../../../rules/kernel/people'
import { usePersonStore } from '../../../stores/person'
import { useModalStore } from '../../../stores/modal'
import { useToastStore, type ToastAction } from '../../../stores/toast'
import { askConfirm } from '../../kit/confirm'
import Icon from '../../kit/Icon.vue'
import Switch from '../../kit/Switch.vue'
import FieldEditor from '../FieldEditor.vue'
import { openItemCard, openNewOwn, openPick } from '../edit-open'
import { DETAIL_STRUCTURAL, itemTabs, quickSections } from '../item-card-spec'
import { NEW_ITEM_LEAVE_KEY, itemLeave } from '../item-leave'
import { named } from '../view'

export type CustomItemAfterAdd = (itemId: string, name: string) => { hidden: boolean; clear: () => void } | null

const props = withDefaults(defineProps<{ type?: string; afterAdd?: CustomItemAfterAdd }>(), { type: undefined, afterAdd: undefined })
const person = usePersonStore()
const modal = useModalStore()
const toast = useToastStore()
const ro = computed(() => person.readOnly)
const msg = (e: unknown): string => (e instanceof Error ? e.message : String(e))

/** 大类 = 官方背包分组的类型（武器 / 装备 / 消耗品 / 工具 / 容器 / 战利品）；名字取官方分组名。 */
const kinds = computed(() => ((person.sheet?.view?.parts?.inventory?.sections ?? []) as any[]).filter((s) => s.groups?.type).map((s) => ({ key: String(s.groups.type), label: String(s.label ?? s.groups.type) })))
const kind = ref(props.type ?? 'loot')
const kindLabel = computed(() => kinds.value.find((k) => k.key === kind.value)?.label ?? kind.value)

const name = ref('')
const qty = ref<number | string>(1)
const subtype = ref('')
const initialSubtype = ref('')
const rarity = ref('')
const weight = ref<number | string>('')
const price = ref<number | string>('')
const desc = ref('')
const info = shallowRef<ShownFieldInfo | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const busy = ref(false)
const editor = ref<InstanceType<typeof FieldEditor> | null>(null)
const editorEpoch = ref(0)
const nameBox = ref<HTMLInputElement | null>(null)

const OPEN_AFTER_KEY = 'trpg-assistant:new-item-open-card'
const readOpenAfter = (): boolean => {
  try { return typeof localStorage !== 'undefined' && localStorage.getItem(OPEN_AFTER_KEY) === '1' } catch (e) { console.warn('[trpg-assistant] 读取自定义物品“添加后打开物品卡”失败', e); return false }
}
const openAfter = ref(readOpenAfter())
watch(openAfter, (v) => {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(OPEN_AFTER_KEY, v ? '1' : '0') } catch (e) { console.warn('[trpg-assistant] 保存自定义物品“添加后打开物品卡”失败', e) }
})

const leavesOf = (n: ShownField | null | undefined, out: ShownField[] = []): ShownField[] => {
  if (!n) return out
  if (n.children) { n.children.forEach((c) => leavesOf(c, out)); return out }
  out.push(n)
  return out
}
const leafOf = (tree: ShownField | null | undefined, path: string): ShownField | null => leavesOf(tree).find((n) => n.path === path) ?? null
const typeLeaf = computed(() => leafOf(info.value?.tree, 'system.type.value'))
const rarityLeaf = computed(() => leafOf(info.value?.tree, 'system.rarities'))
const hasTypeField = computed(() => !!typeLeaf.value)
const subtypeOptions = computed(() => {
  const base = (typeLeaf.value?.choices ?? []).map((c) => ({ value: String(c.value), label: String(c.label) }))
  if (!base.length) return []
  return kind.value === 'weapon' ? base : [{ value: '', label: '不选' }, ...base]
})
const subtypeLabel = computed(() => (subtype.value ? subtypeOptions.value.find((o) => o.value === subtype.value)?.label ?? '' : ''))
const rarityOptions = computed(() => [{ value: '', label: '无' }, ...(rarityLeaf.value?.choices ?? []).map((c) => ({ value: String(c.value), label: String(c.label) }))])
const sections = computed(() => quickSections(kind.value, {}, null))
const weightUnit = computed(() => named(person.glossary, 'weightUnits', 'lb'))
const coinUnit = computed(() => named(person.glossary, 'currencies', 'gp'))
const qtyNum = computed(() => Math.max(1, Math.trunc(Number(qty.value) || 1)))
const normalizeQty = (): void => { qty.value = qtyNum.value }
const bumpQty = (d: number): void => { qty.value = Math.max(1, qtyNum.value + d) }

let loadSeq = 0
async function loadKind(next: string): Promise<void> {
  const seq = ++loadSeq
  loading.value = true
  error.value = null
  info.value = null
  subtype.value = ''
  initialSubtype.value = ''
  editor.value = null
  editorEpoch.value++
  try {
    let got = await person.itemDraftFields({ type: next }, {})
    if (seq !== loadSeq || kind.value !== next) return
    if (!got?.tree) throw new Error('没有读到物品的字段')
    const leaf = leafOf(got.tree, 'system.type.value')
    const choices = (leaf?.choices ?? []).map((c) => String(c.value))
    const own = leaf ? String(leaf.value ?? '') : ''
    const sub = leaf ? (next === 'weapon' ? (own && choices.includes(own) ? own : choices[0] ?? '') : '') : ''
    if (leaf && own !== sub) {
      const second = await person.itemDraftFields({ type: next }, { type: { value: sub } })
      if (seq !== loadSeq || kind.value !== next) return
      if (!second?.tree) throw new Error('没有读到物品的字段')
      got = second
    }
    info.value = got
    subtype.value = sub
    initialSubtype.value = sub
    loading.value = false
  } catch (e) {
    if (seq === loadSeq && kind.value === next) { error.value = msg(e); loading.value = false }
  }
}
onMounted(() => {
  void loadKind(kind.value)
  void nextTick(() => nameBox.value?.focus())
})

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v ?? null)) as T
function withSubtype(system: Record<string, unknown>): Record<string, unknown> {
  const out = clone(system && typeof system === 'object' && !Array.isArray(system) ? system : {})
  if (hasTypeField.value) {
    const type = out.type && typeof out.type === 'object' && !Array.isArray(out.type) ? out.type as Record<string, unknown> : {}
    out.type = { ...type, value: subtype.value }
  }
  return out
}
function nestedFromEditor(): Record<string, unknown> {
  const flat = editor.value?.patch?.() ?? {}
  return nestPaths(flat)
}
let subSeq = 0
async function refreshBySubtype(): Promise<void> {
  const seq = ++subSeq
  const forKind = kind.value
  try {
    const fresh = await person.itemDraftFields({ type: forKind }, withSubtype(nestedFromEditor()))
    if (seq !== subSeq || kind.value !== forKind) return
    if (fresh?.tree) info.value = fresh
  } catch (e) { if (seq === subSeq) toast.error(`重新读取字段失败：${msg(e)}`) }
}
async function setSubtype(next: string): Promise<void> {
  if (next === subtype.value) return
  subtype.value = next
  await refreshBySubtype()
}
async function setKind(next: string): Promise<void> {
  if (next === kind.value) return
  kind.value = next
  if (next === 'container') qty.value = 1
  await loadKind(next)
}
async function restructure(system: Record<string, unknown>): Promise<ShownFieldInfo | null> {
  return person.itemDraftFields({ type: kind.value }, withSubtype(system ?? {}))
}
function buildItemData(): ReturnType<typeof buildNewItemData> {
  return buildNewItemData({
    name: name.value, kind: kind.value, kindLabel: kindLabel.value, hasTypeField: hasTypeField.value,
    subtype: subtype.value, subtypeLabel: subtypeLabel.value, quantity: qty.value, rarity: rarity.value,
    weight: weight.value, price: price.value, description: desc.value, extra: nestedFromEditor(),
  })
}
function hasInput(): boolean {
  if (name.value.trim()) return true
  if (kind.value !== 'container' && qtyNum.value !== 1) return true
  if (rarity.value) return true
  if (String(weight.value).trim() !== '' || String(price.value).trim() !== '' || desc.value.trim() !== '') return true
  if (subtype.value !== initialSubtype.value) return true
  return Object.keys(editor.value?.patch?.() ?? {}).length > 0
}

let skipLeave = false, asking = false
function drop(): void { skipLeave = true; modal.done(); skipLeave = false }
const leave = (again: () => void): boolean => {
  if (skipLeave || busy.value || !hasInput()) return true
  if (!asking) {
    asking = true
    void askConfirm({ title: '还没加入背包', message: '还没加入背包，不要了吗？', confirmLabel: '不要了，关掉', cancelLabel: '回去', danger: true }).then((ok) => {
      asking = false
      if (ok) { skipLeave = true; again(); skipLeave = false }
    })
  }
  return false
}
itemLeave.set(NEW_ITEM_LEAVE_KEY, leave)
onBeforeUnmount(() => { if (itemLeave.get(NEW_ITEM_LEAVE_KEY) === leave) itemLeave.delete(NEW_ITEM_LEAVE_KEY) })

function onNameKeydown(e: KeyboardEvent): void {
  if (e.key !== 'Enter' || e.isComposing) return
  e.preventDefault()
  void add()
}
async function add(): Promise<void> {
  if (busy.value || ro.value) return
  busy.value = true
  const before = new Set(((person.sheet?.items ?? []) as any[]).map((i) => String(i.id)))
  const data = buildItemData()
  const title = data.name
  try {
    const ok = await person.create(`新建了${title}`, [data], { quiet: true })
    if (!ok) return
    const made = ((person.sheet?.items ?? []) as any[]).find((i) => !before.has(String(i.id)))
    const itemId = made ? String(made.id) : ''
    const filterNote = itemId && props.afterAdd ? props.afterAdd(itemId, title) : null
    const actions: ToastAction[] = []
    if (filterNote?.hidden) actions.push({ label: '清除筛选', run: filterNote.clear })
    if (itemId && made && itemTabs(String(made.type)).includes('acts') && !Object.keys(made.system?.activities ?? {}).length) {
      actions.push({ label: '添加动作', run: () => {
        const key = `person-item-card:${itemId}`
        if (modal.visible && modal.top?.key === key) openItemCard(itemId, 'acts', true)
        else openItemCard(itemId, 'acts')
      } })
    }
    const message = `已加入背包：${title}${filterNote?.hidden ? '（当前筛选下看不到）' : ''}`
    toast.push('undo', message, { undo: () => person.undo(), actions })
    if (itemId && openAfter.value) {
      skipLeave = true
      openItemCard(itemId, undefined, true)
      skipLeave = false
    } else {
      skipLeave = true
      modal.done()
      skipLeave = false
    }
  } catch (e) {
    toast.error(`加入背包失败：${msg(e)}`)
  } finally {
    busy.value = false
  }
}
function fromExisting(): void {
  if (ro.value || busy.value) return
  const scope = kinds.value.some((k) => k.key === kind.value) ? { label: kindLabel.value, kind: kind.value } : undefined
  openPick('items', undefined, undefined, '选一件来改', undefined, undefined, scope, true)
}
function toLibrary(): void {
  if (ro.value || busy.value) return
  void openNewOwn('items', { replace: true })
}
</script>

<template>
  <form class="pf np" data-testid="new-item" @submit.prevent="add">
    <div class="pf-body">
      <div class="np-form">
        <label class="np-field np-field--wide"><span class="pf-label">名称</span><input ref="nameBox" v-model="name" class="trpg-input" type="text" maxlength="120" :placeholder="`新${subtypeLabel || kindLabel}`" :disabled="ro || busy" data-testid="new-name" data-autofocus autofocus @keydown="onNameKeydown"></label>
        <div class="np-grid">
          <label class="np-field"><span class="pf-label">大类</span>
            <select :value="kind" class="trpg-input" :disabled="ro || busy" data-testid="new-kind" @change="setKind(($event.target as HTMLSelectElement).value)">
              <option v-for="k in kinds" :key="k.key" :value="k.key">{{ k.label }}</option>
            </select>
          </label>
          <span v-if="loading" class="np-field np-field--skel" aria-busy="true"><span class="pf-label">细分类</span><span class="lib-skel"><i /></span></span>
          <label v-else-if="hasTypeField" class="np-field"><span class="pf-label">细分类</span>
            <select :value="subtype" class="trpg-input" :disabled="ro || busy" data-testid="new-subtype" @change="setSubtype(($event.target as HTMLSelectElement).value)">
              <option v-for="o in subtypeOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
          </label>
          <label v-if="kind !== 'container'" class="np-field"><span class="pf-label">数量</span>
            <span class="np-qty">
              <button class="np-step" type="button" :disabled="ro || busy || qtyNum <= 1" aria-label="数量减一" data-testid="new-qty-minus" @click="bumpQty(-1)"><Icon name="minus" :size="14" /></button>
              <input v-model="qty" class="trpg-input np-qty-input" type="number" min="1" step="1" inputmode="numeric" :disabled="ro || busy" data-testid="new-quantity" @change="normalizeQty">
              <button class="np-step" type="button" :disabled="ro || busy" aria-label="数量加一" data-testid="new-qty-plus" @click="bumpQty(1)"><Icon name="plus" :size="14" /></button>
            </span>
          </label>
          <label class="np-field"><span class="pf-label">稀有度</span>
            <select v-model="rarity" class="trpg-input" :disabled="ro || busy" data-testid="new-rarity">
              <option v-for="o in rarityOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
          </label>
        </div>

        <div v-if="loading || error || sections.length" class="np-type" data-testid="new-type">
          <div v-if="loading" class="lib-skel np-skel" aria-busy="true" data-testid="new-type-loading"><i /><i style="width:70%" /><i style="width:45%" /></div>
          <div v-else-if="error" class="np-error" role="alert" data-testid="new-type-error">
            <p class="pf-err">{{ error }}</p>
            <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro || busy" data-testid="new-retry" @click="loadKind(kind)">重试</button>
          </div>
          <template v-else-if="info && sections.length">
            <FieldEditor :key="editorEpoch" ref="editor" embedded hide-parts :target="{ path: 'system', draftInfo: info }" :title="kindLabel" :sections="sections" :structural="DETAIL_STRUCTURAL" :restructure="restructure" />
          </template>
        </div>

        <details class="np-more" data-testid="new-more">
          <summary><Icon name="caret-right" :size="12" />重量、价格与说明</summary>
          <div class="np-more-body">
            <div class="np-grid">
              <label class="np-field"><span class="pf-label">重量（{{ weightUnit }}）</span><input v-model="weight" class="trpg-input" type="number" min="0" step="any" :disabled="ro || busy" data-testid="new-weight"></label>
              <label class="np-field"><span class="pf-label">价格（{{ coinUnit }}）</span><input v-model="price" class="trpg-input" type="number" min="0" step="any" :disabled="ro || busy" data-testid="new-price"></label>
            </div>
            <label class="np-field np-field--wide"><span class="pf-label">说明</span><textarea v-model="desc" class="trpg-input pf-text" rows="4" :disabled="ro || busy" data-testid="new-desc" /></label>
          </div>
        </details>

        <label class="np-toggle"><span>添加后打开物品卡</span><Switch v-model="openAfter" label="添加后打开物品卡" :disabled="ro || busy" data-testid="new-open-after" /></label>
        <p v-if="ro" class="pf-err" role="note" data-testid="new-readonly">这个窗口只能查看，不能加入背包。</p>
      </div>
    </div>
    <div class="pf-foot np-foot">
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro || busy" data-testid="new-from-existing" @click="fromExisting">从现成物品改 →</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro || busy" data-testid="new-in-library" @click="toLibrary">去资料库新建 →</button>
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" :disabled="busy" data-testid="new-cancel" @click="drop">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="ro || busy" :title="ro ? '这个窗口只能查看，不能加入背包' : undefined" data-testid="new-add">{{ busy ? '正在加入…' : '加入背包' }}</button>
    </div>
  </form>
</template>
