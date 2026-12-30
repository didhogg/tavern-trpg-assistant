<script lang="ts">
// 自定义法术小窗的纯数据整理（单元测试直接调）：表单状态 → 人物里一件新法术的数据，含官方 spell 字段与内置活动。
// 数据形状照 dnd5e 6.1 SpellData / Activities；选项由调用方从内核读到的清单给，不在这里写死。
import { descriptionHtml } from './feature-create'
import { mergeSystem, nestPaths } from './NewItemPage.vue'
import { parseFreeFormula } from '../../../rules/dice'

/** “添加后打开法术卡”的本机记忆键（和自定义物品分开）。 */
export const NEW_SPELL_OPEN_AFTER_KEY = 'trpg-assistant:new-spell-open-card'
export type NewSpellEffect = 'utility' | 'attack' | 'save' | 'heal'
export interface NewSpellFormState {
  name: string
  level: number | string
  school: string
  /** 从库里加同一职业法术时的施法方式；没有职业用官方字段默认值（空串）。 */
  method?: string
  /** 0 未准备 / 1 已准备 / 2 始终准备；不给走官方字段默认值 0。 */
  prepared?: number
  sourceItem?: string | null
  effect: NewSpellEffect
  attackMode?: 'ranged' | 'melee'
  damageFormula?: string
  damageType?: string
  saveAbility?: string
  saveOn?: 'half' | 'none'
  healingFormula?: string
  description?: string
  /** 折叠区 FieldEditor 交回的 `{ 相对路径: 值 }`（flat，nestPaths 后并进 system）。 */
  extra?: Record<string, unknown>
}
export interface NewSpellData { [key: string]: unknown; name: string; type: 'spell'; flags: { 'tavern-trpg': { named: true; manual: true } }; system: Record<string, unknown> }

export function newSpellLevel(level: number | string | undefined): number {
  if (level === '' || level === undefined || level === null) return 1
  const n = Number(level)
  if (!Number.isFinite(n)) return 1
  return Math.min(9, Math.max(0, Math.trunc(n)))
}
export function newSpellName(f: Pick<NewSpellFormState, 'name' | 'level'>): string {
  const typed = String(f.name ?? '').trim().slice(0, 120)
  if (typed) return typed
  const level = newSpellLevel(f.level)
  return level === 0 ? '新戏法' : `新 ${level} 环法术`
}
/** 骰式只认官方骰式解析得了的；@mod / @abilities.* 这类官方取值先换成 0 再交同一解析器。空串 = 合法（没有伤害）。 */
export function spellFormulaError(raw: string): string | null {
  const t = String(raw ?? '').trim()
  if (!t) return null
  const masked = t.replace(/@[A-Za-z_][A-Za-z0-9_.]*/g, '0')
  const parsed = parseFreeFormula(masked)
  return parsed.ok ? null : '骰式解析不了'
}
function damagePart(raw: string | undefined, type: string, label: string): Record<string, unknown> | null {
  const formula = String(raw ?? '').trim()
  if (!formula) return null
  const err = spellFormulaError(formula)
  if (err) throw new Error(`${label}${err}：${formula}`)
  const types = type ? [type] : []
  const simple = /^(\d*)d(\d+)\s*([+-]\s*.+)?$/i.exec(formula)
  if (simple) {
    const count = Number(simple[1] || 1)
    const denomination = Number(simple[2])
    const rest = String(simple[3] ?? '').trim()
    if (!rest) return { number: count, denomination, bonus: '', types }
    if (rest.startsWith('+')) return { number: count, denomination, bonus: rest.slice(1).trim(), types }
  }
  return { custom: { enabled: true, formula }, types }
}
function newActivityId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let out = ''
  for (let i = 0; i < 16; i++) out += chars[Math.trunc(Math.random() * chars.length)]
  return out || 'activity00000001'
}
function buildActivity(f: NewSpellFormState, level: number, id: string): Record<string, unknown> {
  const base = { _id: id, consumption: { spellSlot: level > 0 } }
  const effect = f.effect ?? 'utility'
  if (effect === 'attack') {
    const part = damagePart(f.damageFormula, String(f.damageType ?? ''), '伤害骰')
    return {
      ...base, type: 'attack',
      attack: { ability: '', bonus: '', flat: false, type: { value: f.attackMode === 'melee' ? 'melee' : 'ranged', classification: 'spell' } },
      damage: { parts: part ? [part] : [] },
    }
  }
  if (effect === 'save') {
    const part = damagePart(f.damageFormula, String(f.damageType ?? ''), '伤害骰')
    return {
      ...base, type: 'save',
      save: { ability: f.saveAbility ? [f.saveAbility] : [], dc: { calculation: 'spellcasting' } },
      damage: { onSave: f.saveOn === 'none' ? 'none' : (f.saveOn === 'half' ? 'half' : (level === 0 ? 'none' : 'half')), parts: part ? [part] : [] },
    }
  }
  if (effect === 'heal') {
    const part = damagePart(f.healingFormula, 'healing', '治疗骰')
    return { ...base, type: 'heal', healing: part ?? {} }
  }
  if (effect !== 'utility') throw new Error(`不认识的施放效果：${String(effect)}`)
  return { ...base, type: 'utility' }
}

/** 表单 → 人物里的新法术数据（一次 person.create 写入：标记、归属、活动都在这份数据里）。 */
export function buildNewSpellData(f: NewSpellFormState, activityId?: string): NewSpellData {
  const level = newSpellLevel(f.level)
  const method = String(f.method ?? '')
  const prepared = Number.isFinite(Number(f.prepared)) ? Math.max(0, Math.min(2, Math.trunc(Number(f.prepared)))) : 0
  const extra = f.extra ? nestPaths(mergeSystem({}, f.extra)) : {}
  if (extra.level !== undefined || extra.school !== undefined || extra.method !== undefined || extra.prepared !== undefined) {
    // 上面几格由卡片固定表单负责，折叠区交回的不覆盖它们
    delete extra.level; delete extra.school; delete extra.method; delete extra.prepared
  }
  const id = activityId || newActivityId()
  const activity = buildActivity(f, level, id)
  const system: Record<string, unknown> = {
    ...mergeSystem({}, extra),
    level,
    school: String(f.school ?? ''),
    method,
    prepared,
    properties: Array.isArray((extra as Record<string, unknown>).properties) ? (extra as Record<string, unknown>).properties : [],
    activation: mergeSystem({ type: 'action', value: 1 }, (extra.activation as Record<string, unknown> | undefined) ?? {}),
    activities: { ...(((extra.activities as Record<string, unknown> | undefined) ?? {})), [id]: activity },
  }
  const source = String(f.sourceItem ?? '').trim()
  if (source) system.sourceItem = source
  const desc = String(f.description ?? '').trim()
  if (desc) system.description = { ...(system.description && typeof system.description === 'object' && !Array.isArray(system.description) ? system.description as Record<string, unknown> : {}), value: descriptionHtml(desc) }
  return {
    name: newSpellName(f),
    type: 'spell',
    flags: { 'tavern-trpg': { named: true, manual: true } },
    system,
  }
}
</script>

<script setup lang="ts">
// 自定义法术小窗（第 5 批）：和自定义物品小窗同一套结构——上面固定表单，中间四种施放效果，折起来用现有 FieldEditor 填施法时间 / 射程 / 持续 / 成分与说明；
// 留空名字也能加；选项全部从内核（官方字段表 / 本地术语表）读；能从现成法术改、去资料库新建；未保存关窗要问；加入一次写入一条撤销。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据与字段表没有类型声明 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import type { ShownField, ShownFieldInfo } from '../../../rules/kernel/people'
import { usePersonStore } from '../../../stores/person'
import { useModalStore } from '../../../stores/modal'
import { useToastStore, type ToastAction } from '../../../stores/toast'
import { askConfirm } from '../../kit/confirm'
import Icon from '../../kit/Icon.vue'
import Switch from '../../kit/Switch.vue'
import FieldEditor from '../FieldEditor.vue'
import { openItemCard, openNewOwn, openPick } from '../edit-open'
import { DETAIL_SECTIONS, DETAIL_STRUCTURAL, itemTabs } from '../item-card-spec'
import { NEW_SPELL_LEAVE_KEY, itemLeave } from '../item-leave'

export type CustomSpellAfterAdd = (itemId: string, name: string) => { hidden: boolean; clear: () => void } | null
const props = withDefaults(defineProps<{ level?: number; afterAdd?: CustomSpellAfterAdd }>(), { level: undefined, afterAdd: undefined })
const person = usePersonStore()
const modal = useModalStore()
const toast = useToastStore()
const ro = computed(() => person.readOnly)
const msg = (e: unknown): string => (e instanceof Error ? e.message : String(e))

const name = ref('')
const level = ref<number>(props.level ?? 1)
const school = ref('')
const method = ref('')
const prepared = ref(0)
const ownerKey = ref('')
const effect = ref<NewSpellEffect>('utility')
const attackMode = ref<'ranged' | 'melee'>('ranged')
const damageFormula = ref('')
const damageType = ref('')
const saveAbility = ref('')
const saveOn = ref<'half' | 'none'>('half')
const healingFormula = ref('')
const desc = ref('')

const info = shallowRef<ShownFieldInfo | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const busy = ref(false)
const editor = ref<InstanceType<typeof FieldEditor> | null>(null)
const editorEpoch = ref(0)
const editorProps = ref<Record<string, unknown>>({})
const nameBox = ref<HTMLInputElement | null>(null)

const OPEN_AFTER_KEY = NEW_SPELL_OPEN_AFTER_KEY
const readOpenAfter = (): boolean => {
  try { return typeof localStorage !== 'undefined' && localStorage.getItem(OPEN_AFTER_KEY) === '1' } catch (e) { console.warn('[trpg-assistant] 读取自定义法术“添加后打开法术卡”失败', e); return false }
}
const openAfter = ref(readOpenAfter())
const writeOpenAfter = (v: boolean): void => {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(OPEN_AFTER_KEY, v ? '1' : '0') } catch (e) { console.warn('[trpg-assistant] 保存自定义法术“添加后打开法术卡”失败', e) }
}

const leavesOf = (n: ShownField | null | undefined, out: ShownField[] = []): ShownField[] => {
  if (!n) return out
  if (n.children) { n.children.forEach((c) => leavesOf(c, out)); return out }
  out.push(n)
  return out
}
const leafOf = (tree: ShownField | null | undefined, path: string): ShownField | null => leavesOf(tree).find((n) => n.path === path) ?? null
const levelLeaf = computed(() => leafOf(info.value?.tree, 'system.level'))
const schoolLeaf = computed(() => leafOf(info.value?.tree, 'system.school'))
const methodLeaf = computed(() => leafOf(info.value?.tree, 'system.method'))
const abilityLeaf = computed(() => leafOf(info.value?.tree, 'system.ability'))
const levelOptions = computed(() => (levelLeaf.value?.choices ?? []).map((c) => ({ value: Number(c.value), label: String(c.label ?? c.value) })))
const schoolOptions = computed(() => (schoolLeaf.value?.choices ?? []).filter((c) => String(c.value) !== '').map((c) => ({ value: String(c.value), label: String(c.label ?? c.value) })))
const methodOptions = computed(() => (methodLeaf.value?.choices ?? []).map((c) => ({ value: String(c.value), label: String(c.label ?? '') || '默认' })))
const abilityOptions = computed(() => (abilityLeaf.value?.choices ?? []).filter((c) => String(c.value) !== '').map((c) => ({ value: String(c.value), label: String(c.label ?? c.value) })))
const damageTypeOptions = computed(() => Object.entries<any>((person.glossary as any)?.tables?.damageTypes ?? {})
  .map(([value, label]) => ({ value, label: String(label ?? value) }))
  .sort((a, b) => a.label.localeCompare(b.label, 'zh-Hans')))

/** 可归属的施法职业（职业标识 → 官方来源写法 class:<标识>），和从库加法术同一口径。 */
const casters = computed(() => ((person.sheet?.items ?? []) as any[])
  .filter((i) => i.type === 'class' && i.system?.spellcasting && i.system.spellcasting.progression !== 'none')
  .map((i) => ({ itemId: String(i.id), sourceKey: `class:${String(i.system?.identifier ?? '')}`, label: String(i.name ?? ''), progression: String(i.system?.spellcasting?.progression ?? ''), levels: Number(i.system?.levels ?? 0) }))
  .sort((a, b) => b.levels - a.levels))
const sourceItem = computed<string | null>(() => {
  if (!casters.value.length) return null
  if (casters.value.length === 1) return casters.value[0]!.sourceKey
  return ownerKey.value || casters.value[0]!.sourceKey
})
const classMethod = (progression: string): string => (progression === 'pact' ? 'pact' : 'spell')
function applyOwner(key: string): void {
  ownerKey.value = key
  const c = casters.value.find((x) => x.sourceKey === key) ?? casters.value[0] ?? null
  if (!c) { method.value = ''; prepared.value = 0; return }
  const want = classMethod(c.progression)
  method.value = methodOptions.value.some((o) => o.value === want) ? want : ''
  prepared.value = 1
}
function setOwner(key: string): void { applyOwner(key) }

let initial = { level: 1, school: '', method: '', prepared: 0, sourceItem: null as string | null, effect: 'utility' as NewSpellEffect, attackMode: 'ranged' as 'ranged' | 'melee', damageFormula: '', damageType: '', saveAbility: '', saveOn: 'half' as 'half' | 'none', healingFormula: '', ownerKey: '' }
function snapshot(): typeof initial {
  return { level: level.value, school: school.value, method: method.value, prepared: prepared.value, sourceItem: sourceItem.value, effect: effect.value, attackMode: attackMode.value, damageFormula: damageFormula.value, damageType: damageType.value, saveAbility: saveAbility.value, saveOn: saveOn.value, healingFormula: healingFormula.value, ownerKey: ownerKey.value }
}
let loadSeq = 0
async function loadInfo(): Promise<void> {
  const seq = ++loadSeq
  loading.value = true
  error.value = null
  info.value = null
  editor.value = null
  editorEpoch.value++
  editorProps.value = {}
  try {
    const got = await person.itemDraftFields({ type: 'spell' }, {})
    if (seq !== loadSeq) return
    if (!got?.tree) throw new Error('没有读到法术的字段')
    const lv = leafOf(got.tree, 'system.level')
    const sc = leafOf(got.tree, 'system.school')
    const me = leafOf(got.tree, 'system.method')
    const ab = leafOf(got.tree, 'system.ability')
    const lvOpts = (lv?.choices ?? []).map((c) => Number(c.value)).filter(Number.isFinite)
    const scOpts = (sc?.choices ?? []).map((c) => String(c.value)).filter(Boolean)
    const meOpts = (me?.choices ?? []).map((c) => String(c.value))
    const abOpts = (ab?.choices ?? []).map((c) => String(c.value)).filter(Boolean)
    const dmg = Object.keys((person.glossary as any)?.tables?.damageTypes ?? {})
    if (!lvOpts.length || !scOpts.length || !meOpts.length || !abOpts.length || !dmg.length) throw new Error('没有读到法术选项')
    info.value = got
    if (!lvOpts.includes(level.value)) level.value = Number(lv?.value ?? lvOpts[0])
    const ownSchool = String(sc?.value ?? '')
    school.value = scOpts.includes(ownSchool) ? ownSchool : scOpts[0]!
    const classes = casters.value
    applyOwner(classes.length > 1 ? (ownerKey.value || classes[0]!.sourceKey) : (classes[0]?.sourceKey ?? ''))
    if (!damageType.value || !dmg.includes(damageType.value)) damageType.value = Object.keys((person.glossary as any)?.tables?.damageTypes ?? {}).sort((a, b) => String((person.glossary as any).tables.damageTypes[a]).localeCompare(String((person.glossary as any).tables.damageTypes[b]), 'zh-Hans'))[0] ?? ''
    if (!saveAbility.value || !abOpts.includes(saveAbility.value)) saveAbility.value = abOpts[0]!
    initial = snapshot()
    loading.value = false
    void nextTick(() => nameBox.value?.focus())
  } catch (e) {
    if (seq === loadSeq) { error.value = msg(e); loading.value = false }
  }
}
onMounted(() => { void loadInfo() })

function syncEditor(): void { void nextTick(() => { editorProps.value = editor.value?.patch?.() ?? {} }) }
const hasMaterial = computed(() => {
  const p = editorProps.value.properties
  return Array.isArray(p) ? p.map(String).includes('material') : false
})
const foldSections = computed(() => {
  const base = DETAIL_SECTIONS.spell
  const spellSec = base.find((s) => s.title === '法术')
  const matSec = base.find((s) => s.title === '材料')
  const castSec = base.find((s) => s.title === '施放')
  const out = [] as typeof base
  const props = spellSec?.paths.filter((p) => p === 'properties') ?? []
  if (props.length) out.push({ title: '成分', paths: props })
  if (hasMaterial.value && matSec) out.push(matSec)
  const cast = castSec?.paths.filter((p) => !p.startsWith('target.')) ?? []
  if (cast.length) out.push({ title: '施放', paths: cast })
  return out
})
function nestedFromEditor(): Record<string, unknown> {
  const flat = editor.value?.patch?.() ?? {}
  return nestPaths(flat)
}
async function restructure(system: Record<string, unknown>): Promise<ShownFieldInfo | null> {
  return person.itemDraftFields({ type: 'spell' }, system ?? {})
}

const formulaError = computed<string | null>(() => {
  if (effect.value === 'attack' || effect.value === 'save') {
    const err = spellFormulaError(damageFormula.value)
    return err ? `伤害骰${err}；留空 = 没有伤害` : null
  }
  if (effect.value === 'heal') {
    const err = spellFormulaError(healingFormula.value)
    return err ? `治疗骰${err}；留空 = 没有治疗` : null
  }
  return null
})
const placeholder = computed(() => newSpellName({ name: '', level: level.value }))

function buildSpellData(): ReturnType<typeof buildNewSpellData> {
  return buildNewSpellData({
    name: name.value, level: level.value, school: school.value, method: method.value, prepared: prepared.value, sourceItem: sourceItem.value,
    effect: effect.value, attackMode: attackMode.value, damageFormula: damageFormula.value, damageType: damageType.value,
    saveAbility: saveAbility.value, saveOn: saveOn.value, healingFormula: healingFormula.value, description: desc.value,
    extra: nestedFromEditor(),
  })
}
function hasInput(): boolean {
  if (name.value.trim()) return true
  if (desc.value.trim()) return true
  if (Object.keys(editor.value?.patch?.() ?? {}).length > 0) return true
  return JSON.stringify(snapshot()) !== JSON.stringify(initial)
}

let skipLeave = false, asking = false
function drop(): void { skipLeave = true; modal.done(); skipLeave = false }
const leave = (again: () => void): boolean => {
  if (skipLeave || busy.value || !hasInput()) return true
  if (!asking) {
    asking = true
    void askConfirm({ title: '还没加入法术表', message: '还没加入法术表，不要了吗？', confirmLabel: '不要了，关掉', cancelLabel: '回去', danger: true }).then((ok) => {
      asking = false
      if (ok) { skipLeave = true; again(); skipLeave = false }
    })
  }
  return false
}
itemLeave.set(NEW_SPELL_LEAVE_KEY, leave)
onBeforeUnmount(() => { if (itemLeave.get(NEW_SPELL_LEAVE_KEY) === leave) itemLeave.delete(NEW_SPELL_LEAVE_KEY) })

function onNameKeydown(e: KeyboardEvent): void {
  if (e.key !== 'Enter' || e.isComposing) return
  e.preventDefault()
  void add()
}
function addMoreAction(itemId: string): ToastAction {
  return { label: '添加更多动作', run: () => {
    const key = `person-item-card:${itemId}`
    if (modal.visible && modal.top?.key === key) openItemCard(itemId, 'acts', true)
    else openItemCard(itemId, 'acts')
  } }
}
async function add(): Promise<void> {
  if (busy.value || ro.value || loading.value || error.value || formulaError.value) return
  busy.value = true
  const before = new Set(((person.sheet?.items ?? []) as any[]).map((i) => String(i.id)))
  let data: ReturnType<typeof buildNewSpellData>
  try { data = buildSpellData() } catch (e) { toast.error(`加入法术表失败：${msg(e)}`); busy.value = false; return }
  const title = data.name
  try {
    const ok = await person.create(`新建了${title}`, [data], { quiet: true })
    if (!ok) return
    const made = ((person.sheet?.items ?? []) as any[]).find((i) => !before.has(String(i.id)) && i.type === 'spell') ?? ((person.sheet?.items ?? []) as any[]).find((i) => !before.has(String(i.id)))
    const itemId = made ? String(made.id) : ''
    const filterNote = itemId && props.afterAdd ? props.afterAdd(itemId, title) : null
    const actions: ToastAction[] = []
    if (filterNote?.hidden) actions.push({ label: '清除筛选', run: filterNote.clear })
    if (itemId && made && itemTabs(String(made.type)).includes('acts')) actions.push(addMoreAction(itemId))
    const message = `已加入法术表：${title}${filterNote?.hidden ? '（当前筛选下看不到）' : ''}`
    toast.push('undo', message, { undo: () => person.undo(), actions })
    if (itemId && openAfter.value) {
      skipLeave = true
      openItemCard(itemId, 'acts', true)
      skipLeave = false
    } else {
      skipLeave = true
      modal.done()
      skipLeave = false
    }
  } catch (e) {
    toast.error(`加入法术表失败：${msg(e)}`)
  } finally {
    busy.value = false
  }
}
function fromExisting(): void {
  if (ro.value || busy.value) return
  openPick('spells', undefined, undefined, '选一个来改', undefined, undefined, undefined, true)
}
function toLibrary(): void {
  if (ro.value || busy.value) return
  void openNewOwn('spells', { replace: true })
}
</script>

<template>
  <form class="pf np ns-page" data-testid="new-spell" @submit.prevent="add">
    <div class="pf-body">
      <div class="np-form">
        <label class="np-field np-field--wide"><span class="pf-label">名称</span><input ref="nameBox" v-model="name" class="trpg-input" type="text" maxlength="120" :placeholder="placeholder" :disabled="ro || busy" data-testid="new-spell-name" data-autofocus autofocus @keydown="onNameKeydown"></label>

        <div class="np-grid ns-grid">
          <label class="np-field"><span class="pf-label">环阶</span>
            <select v-model="level" class="trpg-input" :disabled="ro || busy || loading || !!error" data-testid="new-spell-level">
              <option v-for="o in levelOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
          </label>
          <label class="np-field"><span class="pf-label">学派</span>
            <select v-model="school" class="trpg-input" :disabled="ro || busy || loading || !!error" data-testid="new-spell-school">
              <option v-for="o in schoolOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
          </label>
          <label class="np-field"><span class="pf-label">施法方式</span>
            <select v-model="method" class="trpg-input" :disabled="ro || busy || loading || !!error" data-testid="new-spell-method">
              <option v-for="o in methodOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
          </label>
          <label v-if="casters.length > 1" class="np-field"><span class="pf-label">归属职业</span>
            <select :value="sourceItem ?? ''" class="trpg-input" :disabled="ro || busy || loading || !!error" data-testid="new-spell-owner" @change="setOwner(($event.target as HTMLSelectElement).value)">
              <option v-for="c in casters" :key="c.sourceKey" :value="c.sourceKey">{{ c.label }}</option>
            </select>
          </label>
        </div>

        <div class="np-fx" data-testid="new-spell-fx">
          <div class="np-fx-head">
            <span class="pf-label">施放效果</span>
            <small>建好就能直接点 [施] 扣法术位并掷骰</small>
          </div>
          <div class="np-fx-tabs" role="radiogroup" aria-label="施放效果">
            <button type="button" class="np-fx-tab" role="radio" :aria-checked="effect === 'utility'" :disabled="ro || busy" data-testid="new-spell-effect-utility" @click="effect = 'utility'">仅施放（扣位）</button>
            <button type="button" class="np-fx-tab" role="radio" :aria-checked="effect === 'attack'" :disabled="ro || busy" data-testid="new-spell-effect-attack" @click="effect = 'attack'">法术攻击</button>
            <button type="button" class="np-fx-tab" role="radio" :aria-checked="effect === 'save'" :disabled="ro || busy" data-testid="new-spell-effect-save" @click="effect = 'save'">要求豁免</button>
            <button type="button" class="np-fx-tab" role="radio" :aria-checked="effect === 'heal'" :disabled="ro || busy" data-testid="new-spell-effect-heal" @click="effect = 'heal'">治疗</button>
          </div>
          <div v-if="loading" class="lib-skel np-skel" aria-busy="true" data-testid="new-spell-loading"><i /><i style="width:70%" /><i style="width:45%" /></div>
          <div v-else-if="error" class="np-error" role="alert" data-testid="new-spell-error">
            <p class="pf-err">{{ error }}</p>
            <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro || busy" data-testid="new-spell-retry" @click="loadInfo">重试</button>
          </div>
          <template v-else>
            <div v-if="effect === 'attack'" class="np-fx-sub" data-testid="new-spell-fx-sub">
              <label class="np-field"><span class="pf-label">方式</span>
                <select v-model="attackMode" class="trpg-input" :disabled="ro || busy" data-testid="new-spell-attack-mode"><option value="ranged">远程</option><option value="melee">近战</option></select>
              </label>
              <label class="np-field"><span class="pf-label">伤害骰</span>
                <input v-model="damageFormula" class="trpg-input" type="text" placeholder="如 2d8，可留空" :disabled="ro || busy" data-testid="new-spell-damage-formula">
              </label>
              <p v-if="formulaError" class="pf-err np-fx-err" role="alert" data-testid="new-spell-formula-error">{{ formulaError }}</p>
              <label class="np-field"><span class="pf-label">伤害类型</span>
                <select v-model="damageType" class="trpg-input" :disabled="ro || busy" data-testid="new-spell-damage-type"><option v-for="o in damageTypeOptions" :key="o.value" :value="o.value">{{ o.label }}</option></select>
              </label>
            </div>
            <div v-else-if="effect === 'save'" class="np-fx-sub" data-testid="new-spell-fx-sub">
              <label class="np-field"><span class="pf-label">豁免属性</span>
                <select v-model="saveAbility" class="trpg-input" :disabled="ro || busy" data-testid="new-spell-save-ability"><option v-for="o in abilityOptions" :key="o.value" :value="o.value">{{ o.label }}</option></select>
              </label>
              <label class="np-field"><span class="pf-label">伤害骰</span>
                <input v-model="damageFormula" class="trpg-input" type="text" placeholder="如 2d8，可留空" :disabled="ro || busy" data-testid="new-spell-damage-formula">
              </label>
              <p v-if="formulaError" class="pf-err np-fx-err" role="alert" data-testid="new-spell-formula-error">{{ formulaError }}</p>
              <label class="np-field"><span class="pf-label">伤害类型</span>
                <select v-model="damageType" class="trpg-input" :disabled="ro || busy" data-testid="new-spell-damage-type"><option v-for="o in damageTypeOptions" :key="o.value" :value="o.value">{{ o.label }}</option></select>
              </label>
              <label class="np-field"><span class="pf-label">通过</span>
                <select v-model="saveOn" class="trpg-input" :disabled="ro || busy" data-testid="new-spell-save-on"><option value="half">减半</option><option value="none">无效</option></select>
              </label>
            </div>
            <div v-else-if="effect === 'heal'" class="np-fx-sub" data-testid="new-spell-fx-sub">
              <label class="np-field"><span class="pf-label">治疗骰</span>
                <input v-model="healingFormula" class="trpg-input" type="text" placeholder="如 1d8 + @mod，可留空" :disabled="ro || busy" data-testid="new-spell-heal-formula">
              </label>
              <p v-if="formulaError" class="pf-err np-fx-err" role="alert" data-testid="new-spell-formula-error">{{ formulaError }}</p>
            </div>
            <p class="np-fx-note">需要冰刃术这类多效果、升环或附带状态？建好后在法术卡「活动」里加。</p>
          </template>
        </div>

        <details class="np-more" data-testid="new-spell-more">
          <summary><Icon name="caret-right" :size="12" />施法时间、射程、持续、成分与说明</summary>
          <div class="np-more-body">
            <div v-if="error" class="np-error" role="alert"><p class="pf-err">{{ error }}</p><button class="trpg-btn trpg-btn--small" type="button" :disabled="ro || busy" @click="loadInfo">重试</button></div>
            <template v-else-if="info">
              <FieldEditor :key="editorEpoch" ref="editor" embedded hide-parts :target="{ path: 'system', draftInfo: info }" title="法术" :sections="foldSections" :structural="DETAIL_STRUCTURAL" :restructure="restructure" @input="syncEditor" @change="syncEditor" @click="syncEditor" />
            </template>
            <label class="np-field np-field--wide"><span class="pf-label">说明</span><textarea v-model="desc" class="trpg-input pf-text" rows="4" :disabled="ro || busy" data-testid="new-spell-desc" /></label>
          </div>
        </details>

        <label class="np-toggle"><span>添加后打开法术卡</span><Switch v-model="openAfter" label="添加后打开法术卡" :disabled="ro || busy" data-testid="new-spell-open-after" @update:model-value="writeOpenAfter" /></label>
        <p v-if="ro" class="pf-err" role="note" data-testid="new-spell-readonly">这个窗口只能查看，不能加入法术表。</p>
      </div>
    </div>
    <div class="pf-foot np-foot">
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro || busy" data-testid="new-spell-from-existing" @click="fromExisting">从现成法术改 →</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro || busy" data-testid="new-spell-in-library" @click="toLibrary">去资料库新建 →</button>
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" :disabled="busy" data-testid="new-spell-cancel" @click="drop">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="ro || busy || loading || !!error || !!formulaError" :title="ro ? '这个窗口只能查看，不能加入法术表' : formulaError ?? undefined" data-testid="new-spell-add">{{ busy ? '正在加入…' : '加入法术表' }}</button>
    </div>
  </form>
</template>
