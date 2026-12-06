<script setup lang="ts">
// 模块的调整值抽屉（线框 p6-13b / u5-slots；P6-R 照 DiceCloud：每个数看来源、改底值）。字段全按 dnd5e 官方字段定义生成：
//   总数卡（调用方给显示的数）→ 组成（官方算出来的部分，只读）→ 调整值（改到这一块的效果：值 · 来源 · ×）+ 添加调整值（手动效果）
//   → 已移除的自动调整值（停用的效果，↺ 重新分配）→ 底值（官方存的字段）。全部先暂存，[保存] 一次写进人物 = 一条可撤销改动。
import { computed, onMounted, provide, reactive, ref, shallowReactive, watch } from 'vue'
import type { FieldEffect, ShownField, ShownFieldInfo } from '../../rules/kernel/people'
import type { SheetEdit } from '../../rules/kernel/frame/commands-sheet'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import FieldTree from './FieldTree.vue'
import HpComposition from './HpComposition.vue'
import StatComposition from './StatComposition.vue'

const props = defineProps<{
  target: { itemId?: string; path: string }
  title: string
  /** 窗口顶上的一句说明（这一块管什么、不管什么）。 */
  hint?: string
  /** 总数卡：显示的名字和数（调用方已在页面上显示的那个数）。 */
  total?: { label: string; value: string }
  /** “添加调整值”加到哪个字段上（数或公式）；不给就不能加调整值。 */
  addKey?: string
  /** 官方没给名字的分组按路径最后一段取名（属性、技能名表）。 */
  names?: Record<string, string>
  /** 编辑一件物品时它现在的名字（照 Tidy5e 物品表顶上的名字栏，可改）。 */
  itemName?: string
  /** 不在高级页出现的字段（例：属性值由属性弹窗的原始值负责）。 */
  omitPaths?: string[]
  /** 后端统一算出的当前值（只读，放在最上面，避免和官方底值混淆）。 */
  summary?: Array<{ label: string; value: string }>
  /** 「组成」用后端整理好的读数（hp = 最大生命，ac / init / concentration = 战斗卡三项），不列官方算出来的字段；说明句也收进 ⓘ。 */
  composition?: 'hp' | 'ac' | 'init' | 'concentration'
  /** 「底值」折进一个叫这个名字的折叠区（默认收起）。 */
  foldBase?: string
  /** 按这个分栏摆（技能窗口）：每栏 = 标题 + 要摆的字段（路径结尾，按这个顺序）；slot = 这一栏由外面插槽放；栏与栏之间一条淡色细线。不给就是原来的一整块「底值」。 */
  sections?: Array<{ title?: string; paths?: string[]; slot?: string; /** 属于哪一页（配合 page：只摆这一页的栏） */ page?: string; /** 没被别的栏认领的字段都放这一栏（动作的「效果」页：各类型的字段不同，官方模型给什么就摆什么） */ rest?: boolean; /** rest 栏里不摆的字段（路径结尾） */ skip?: string[]; /** 这一栏默认折起来 */ fold?: boolean }>
  /** 配合 sections 里的 page：只显示这一页的栏（其余仍在、暂存的改动不丢）。 */
  page?: string
  /** 不画「组成」（官方算出来、不存的数）：动作编辑页里那些算出来的数没有可看的意义。 */
  hideParts?: boolean
  /** 一览表（技能一览）：根下每个分组一行，列 = 这些字段（路径结尾）；行名取 names，按 names 的顺序。 */
  table?: string[]
  /** 这一块读不出来时什么也不画（嵌在别的窗口里的可有可无的一块）。 */
  silent?: boolean
  /** 内嵌（战斗格三项合并窗口）：不画底栏、不自己保存，改动由外面用 buildEdits 取走一次写。 */
  embedded?: boolean
}>()
const person = usePersonStore()
const modal = useModalStore()
const info = ref<ShownFieldInfo | null>(null)
const loading = ref(true)
const busy = ref(false)
const draft = reactive<Record<string, unknown>>({})
provide('pfDraft', draft)
const original = new Map<string, unknown>()
const omit = new Set(props.omitPaths ?? [])
function prune(n: ShownField): ShownField | null {
  if (omit.has(n.path)) return null
  if (!n.children) return n
  n.children = n.children.map(prune).filter((x): x is ShownField => !!x)
  return n.children.length ? n : null
}
// 浅响应：字段读完之后「改了几处」才会跟着重算（内嵌在别的窗口里时外面一开始就读了 pending）
const kinds = shallowReactive(new Map<string, ShownField>())
/** 暂存的效果操作：停用 / 重新启用 / 删除（手动的）。 */
const ops = reactive<Record<string, 'disable' | 'enable' | 'delete'>>({})
const added = ref<Array<{ value: string; note: string }>>([])
const nameDraft = ref(props.itemName ?? '')
const nameChanged = computed(() => props.itemName !== undefined && nameDraft.value.trim() !== '' && nameDraft.value.trim() !== props.itemName)
const adding = ref<{ value: number | string; note: string } | null>(null)
const addable = computed(() => !!adding.value && Number.isFinite(Number(adding.value.value)) && Number(adding.value.value) !== 0)

const htmlToText = (html: string): string => html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim()
const textToHtml = (text: string): string => text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')}</p>`).join('')

function collect(n: ShownField): void {
  if (n.children) { n.children.forEach(collect); return }
  if (n.derived) return
  kinds.set(n.path, n)
  const v = n.kind === 'html' ? htmlToText(String(n.value ?? '')) : n.kind === 'select' ? String(n.value ?? '') : n.kind === 'number' ? (n.value ?? '') : n.kind === 'multi' || n.kind === 'tags' ? [...((n.value as unknown[]) ?? [])].map(String) : n.kind === 'records' ? ((n.value as Array<Record<string, unknown>>) ?? []).map((r) => ({ ...r })) : n.value ?? (n.kind === 'boolean' ? false : '')
  original.set(n.path, JSON.stringify(v))
  draft[n.path] = v
}
/** 读这一块的字段（打开时读一次；之后人物被写过——保存、撤销重做、用回自动——再读一次，暂存的改动作废）。 */
async function load(): Promise<void> {
  kinds.clear(); original.clear()
  for (const k of Object.keys(draft)) delete draft[k]
  for (const k of Object.keys(ops)) delete ops[k]
  added.value = []
  info.value = await person.fields(props.target)
  if (info.value?.tree) info.value = { ...info.value, tree: prune(info.value.tree) }
  if (info.value?.tree) collect(info.value.tree)
  loading.value = false
}
onMounted(load)
watch(() => person.sheet, () => { if (!loading.value && !busy.value) void load() })

/** 组成：官方算出来、不存的数（有值的才列）。 */
const parts = computed(() => {
  const out: Array<{ label: string; value: string }> = []
  const walk = (n: ShownField): void => {
    if (n.children) { n.children.forEach(walk); return }
    // 只列有官方名字的（没名字的是官方内部用的数）
    if (!n.derived || !n.label || n.value === null || n.value === undefined || n.value === '' || n.value === 0) return
    const choice = n.choices?.find((c) => String(c.value) === String(n.value))
    out.push({ label: String(n.label ?? n.path.split('.').pop()), value: choice ? String(choice.label) : Array.isArray(n.value) ? n.value.join('、') : String(n.value) })
  }
  if (info.value?.tree) walk(info.value.tree)
  return out
})
/** 后端记的「自动给的原样」（手改过的字段；sheet.autoValues）。分栏标题旁的 ↺ 用它：这一栏里有字段在账里就出现。 */
const autoPaths = computed(() => Object.keys((person.sheet?.autoValues ?? {}) as Record<string, unknown>))
const sectionAuto = (i: number): string[] => (sectionNodes.value[i]?.children ?? []).map((n) => n.path).filter((p) => autoPaths.value.includes(p))
const revertSection = (i: number, title?: string): void => { void person.revert(`${props.title}${title ? `的${title}` : ''}用回自动`, sectionAuto(i)) }
/** 字段路径 = 基准路径 + 「.」+ 给的相对路径（整段相等，不是「结尾一样」：不然 max 会把 attack.roll.max 也认进来）；相对路径以「.*」结尾 = 这一组下面所有能改的字段（如伤害 damage.base.*）。 */
const matches = (n: ShownField, suffix: string, base: string = props.target.path): boolean => (suffix.endsWith('.*') ? n.path.startsWith(`${base}.${suffix.slice(0, -1)}`) : n.path === `${base}.${suffix}`)
/** 分栏：每栏的字段节点（只摆能改的，按给的顺序）。 */
const sectionNodes = computed<Array<ShownField | null>>(() => {
  void loading.value
  const all = [...kinds.values()]
  const claimed = (n: ShownField): boolean => (props.sections ?? []).some((sec) => sec.paths?.some((sx) => matches(n, sx)))
  return (props.sections ?? []).map((sec, i) => sec.paths ? { path: `section-${i}`, label: null, hint: null, children: sec.paths.flatMap((sx) => all.filter((n) => matches(n, sx))) } as ShownField
    : sec.rest ? { path: `section-${i}`, label: null, hint: null, children: all.filter((n) => !claimed(n) && !(sec.skip ?? []).some((sx) => matches(n, sx))) } as ShownField : null)
})
/** 一览表：每个技能一行，每列一个字段节点；按调用方给的名字表排顺序。 */
const tableRows = computed(() => {
  void loading.value
  const groups = (info.value?.tree?.children ?? []).filter((c) => c.children)
  const order = Object.keys(props.names ?? {})
  const rank = (c: ShownField): number => { const i = order.indexOf(c.path.split('.').pop() ?? ''); return i < 0 ? order.length : i }
  return [...groups].sort((a, b) => rank(a) - rank(b)).map((grp) => ({
    key: grp.path.split('.').pop() ?? grp.path,
    name: props.names?.[grp.path.split('.').pop() ?? ''] ?? String(grp.label ?? grp.path),
    cells: (props.table ?? []).map((sx) => ({ suffix: sx, node: ((): ShownField | null => { const hit = grp.children?.flatMap((c) => (c.children ? c.children : [c])).find((n) => matches(n, sx, grp.path) && !n.derived); return hit ? ({ path: `cell-${hit.path}`, label: null, hint: null, children: [hit] } as ShownField) : null })() })),
  }))
})
const tableHeads = computed(() => (props.table ?? []).map((sx) => String([...kinds.values()].find((n) => n.path.endsWith(`.${sx}`))?.label ?? sx)))
const effects = computed(() => (info.value?.effects ?? []) as unknown as FieldEffect[])
const stateOf = (e: FieldEffect): 'on' | 'off' | 'gone' => ops[e.effect] === 'delete' ? 'gone' : ops[e.effect] === 'disable' ? 'off' : ops[e.effect] === 'enable' ? 'on' : e.disabled ? 'off' : 'on'
const activeRows = computed(() => effects.value.filter((e) => stateOf(e) === 'on'))
const removedRows = computed(() => effects.value.filter((e) => stateOf(e) === 'off' && !e.manual))
const signed = (raw: unknown): string => { const v = String(raw ?? '').trim(); return /^-?\d+(\.\d+)?$/.test(v) ? (Number(v) >= 0 ? `+${Number(v)}` : `−${Math.abs(Number(v))}`) : v }
function remove(e: FieldEffect): void { ops[e.effect] = e.manual ? 'delete' : 'disable' }
function restore(e: FieldEffect): void { if (e.disabled) ops[e.effect] = 'enable'; else delete ops[e.effect] }
function restoreAll(): void { for (const e of effects.value) if (!e.manual && stateOf(e) === 'off') restore(e) }
function confirmAdd(): void {
  if (!adding.value || !addable.value) return
  added.value.push({ value: String(Number(adding.value.value)), note: adding.value.note.trim() })
  adding.value = null
}

function valueOf(path: string): { ok: boolean; value?: unknown } {
  const n = kinds.get(path)!
  const v = draft[path]
  if (n.kind === 'number') {
    if (v === '' || v === null || v === undefined) return n.nullable ? { ok: true, value: null } : { ok: false }
    const num = Number(v)
    return Number.isFinite(num) ? { ok: true, value: n.integer ? Math.round(num) : num } : { ok: false }
  }
  if (n.kind === 'select') return { ok: true, value: n.numeric ? Number(v) : v === '' && n.value === null ? null : v }
  if (n.kind === 'html') return { ok: true, value: textToHtml(String(v ?? '')) }
  // 响应式代理不能跨小窗传（DataCloneError）：转成普通数据再交
  if (n.kind === 'records') return { ok: true, value: Array.isArray(v) ? JSON.parse(JSON.stringify(v)) : [] }
  return { ok: true, value: v }
}
const changedPaths = computed(() => [...kinds.keys()].filter((p) => JSON.stringify(draft[p]) !== original.get(p)))
const pending = computed(() => changedPaths.value.length + Object.keys(ops).length + added.value.length + (nameChanged.value ? 1 : 0))
/** 暂存的改动整理成这个人物上的一批编辑（保存时交给 person.edit；内嵌时由外面合并）。 */
function buildEdits(): SheetEdit[] {
  const edits: SheetEdit[] = []
  if (nameChanged.value && props.target.itemId) edits.push({ kind: 'item', itemId: props.target.itemId, path: 'name', value: nameDraft.value.trim() }, { kind: 'item', itemId: props.target.itemId, path: 'flags.tavern-trpg.named', value: true })
  for (const path of changedPaths.value) {
    const got = valueOf(path)
    if (got.ok) edits.push(props.target.itemId ? { kind: 'item', itemId: props.target.itemId, path, value: got.value } : { kind: 'set', path, value: got.value })
  }
  for (const [effectId, op] of Object.entries(ops)) {
    const e = effects.value.find((x) => x.effect === effectId)
    if (!e) continue
    const at = e.itemId ? { itemId: e.itemId } : {}
    edits.push(op === 'delete' ? { kind: 'effectDelete', effectId, ...at } : { kind: 'effect', effectId, ...at, path: 'disabled', value: op === 'disable' })
  }
  for (const a of added.value) {
    edits.push({ kind: 'effectCreate', data: { name: a.note || '手动', system: { changes: [{ key: props.addKey!, type: 'add', value: a.value }] }, flags: { 'tavern-trpg': { manual: true } } } })
  }
  return edits
}
async function save(): Promise<void> {
  if (props.embedded || busy.value) return
  if (!pending.value) { modal.done(); return }
  busy.value = true
  try {
    const edits = buildEdits()
    if (!edits.length || await person.edit(`改了${props.title}`, edits)) modal.done()
  } finally { busy.value = false }
}
defineExpose({ buildEdits, pending })
</script>

<template>
  <form class="pf" :class="{ 'pf--embedded': embedded }" :data-testid="embedded ? 'field-editor-part' : 'field-editor'" @submit.prevent="save">
    <div v-if="loading" class="pf-body"><div class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div></div>
    <template v-else-if="info?.tree">
      <div class="pf-body">
        <p v-if="hint" class="pf-intro">{{ hint }}</p>
        <div v-if="summary?.length" class="pf-summary" data-testid="pf-summary">
          <span v-for="s in summary" :key="s.label"><small>{{ s.label }}</small><b>{{ s.value }}</b></span>
        </div>
        <p v-if="summary?.length" class="pf-summary-note">上面是后端统一算出的当前值；下面官方字段里是底值 / 额外加值，改它们会参与重算。</p>
        <label v-if="itemName !== undefined" class="pf-name"><span>名字</span><input v-model="nameDraft" class="trpg-input" maxlength="120" :disabled="person.readOnly" data-testid="pf-item-name"></label>
        <div v-if="total" class="pf-total" data-testid="pf-total">
          <span>{{ total.label }}</span><b>{{ total.value }}</b>
        </div>
        <HpComposition v-if="composition === 'hp'" />
        <StatComposition v-else-if="composition" :kind="composition" />
        <section v-else-if="parts.length && !hideParts" class="pf-card" data-testid="pf-parts">
          <h4>组成<small>官方算出来的，改下面的调整值和底值就会变</small></h4>
          <div v-for="p in parts" :key="p.label" class="pf-entry"><span>{{ p.label }}</span><b>{{ p.value }}</b><em class="pf-src">算出</em></div>
        </section>

        <section v-if="activeRows.length || addKey || added.length" class="pf-card" data-testid="pf-effects">
          <h4>调整值</h4>
          <div v-for="e in activeRows" :key="`${e.effect}:${e.key}`" class="pf-entry" :data-manual="e.manual || undefined">
            <span>{{ e.name }}<small v-if="e.keyLabel"> · {{ e.keyLabel }}</small></span>
            <b>{{ e.modeCode === 'add' ? signed(e.value) : `${e.mode} ${e.value}` }}</b>
            <em class="pf-src" :data-kind="e.manual ? 'manual' : 'auto'">{{ e.manual ? '手动' : e.origin ?? '效果' }}</em>
            <button class="trpg-icon-btn pf-x" type="button" :aria-label="`移除${e.name}`" :disabled="person.readOnly" @click="remove(e)"><Icon name="x" :size="14" /></button>
          </div>
          <div v-for="(a, i) in added" :key="`new-${i}`" class="pf-entry" data-manual>
            <span>{{ a.note || '手动' }}</span><b>{{ signed(a.value) }}</b><em class="pf-src" data-kind="manual">手动</em>
            <button class="trpg-icon-btn pf-x" type="button" aria-label="去掉这一条" @click="added.splice(i, 1)"><Icon name="x" :size="14" /></button>
          </div>
          <div v-if="adding" class="pf-add-row">
            <input v-model="adding.note" class="trpg-input" placeholder="说明（如：主持人奖励）" aria-label="调整值说明">
            <input v-model="adding.value" class="trpg-input pf-num" type="number" step="1" aria-label="加多少（可为负）" data-testid="pf-add-value" @keydown.enter.prevent="confirmAdd">
            <button class="trpg-btn trpg-btn--small" type="button" :disabled="!addable" @click="confirmAdd">加上</button>
          </div>
          <button v-else-if="addKey" class="trpg-btn trpg-btn--small pf-add" type="button" :disabled="person.readOnly" data-testid="pf-add" @click="adding = { value: 0, note: '' }"><Icon name="plus" :size="14" />添加调整值</button>
        </section>

        <section v-if="removedRows.length" class="pf-card pf-removed" data-testid="pf-removed">
          <h4>已移除的自动调整值<small>点「重新分配」放回去</small></h4>
          <div v-for="e in removedRows" :key="`${e.effect}:${e.key}`" class="pf-entry">
            <span><s>{{ e.name }}</s></span><b>{{ signed(e.value) }}</b><em class="pf-src">{{ e.origin ?? '效果' }}</em>
            <button class="trpg-btn trpg-btn--small" type="button" :disabled="person.readOnly" @click="restore(e)"><Icon name="arrow-counter-clockwise" :size="12" />重新分配</button>
          </div>
        </section>

        <div v-if="table" class="pf-table" data-testid="pf-table" :style="{ '--pf-cols': table.length }">
          <div class="pf-table-row pf-table-head"><span>技能</span><span v-for="(h, i) in tableHeads" :key="i">{{ h }}</span></div>
          <div v-for="r in tableRows" :key="r.key" class="pf-table-row" :data-key="r.key">
            <span class="pf-table-name">{{ r.name }}</span>
            <span v-for="c in r.cells" :key="c.suffix" class="pf-table-cell"><FieldTree v-if="c.node" :node="c.node" :read-only="person.readOnly" :no-segment="true" /></span>
          </div>
        </div>
        <div v-else-if="sections" class="pf-sections" data-testid="pf-sections">
          <template v-for="(sec, i) in sections" :key="i">
            <section v-if="sec.slot" v-show="!page || sec.page === page" class="pf-sec" :data-slot="sec.slot"><h4 v-if="sec.title" class="pf-sec-title">{{ sec.title }}</h4><slot :name="sec.slot" /></section>
            <details v-else-if="sec.fold && sectionNodes[i]?.children?.length" v-show="!page || sec.page === page" class="pf-sec pf-sec-fold" :data-sec="i">
              <summary class="pf-sec-title"><Icon name="caret-right" :size="12" /><span>{{ sec.title }}</span></summary>
              <FieldTree :node="sectionNodes[i]!" :read-only="person.readOnly" />
            </details>
            <section v-else-if="sectionNodes[i]?.children?.length" v-show="!page || sec.page === page" class="pf-sec" :data-sec="i">
              <h4 v-if="sec.title || sectionAuto(i).length" class="pf-sec-title"><span>{{ sec.title }}</span><button v-if="sectionAuto(i).length" class="trpg-icon-btn pf-sec-revert" type="button" :disabled="person.readOnly" :aria-label="`${sec.title ?? '这一项'}用回自动`" title="这一栏用回自动" :data-testid="`pf-sec-revert-${i}`" @click="revertSection(i, sec.title)"><Icon name="arrow-counter-clockwise" :size="14" /></button></h4>
              <FieldTree :node="sectionNodes[i]!" :read-only="person.readOnly" />
            </section>
          </template>
        </div>
        <details v-else-if="kinds.size && foldBase" class="pf-fold" data-testid="pf-fold">
          <summary><Icon name="caret-right" :size="12" />{{ foldBase }}</summary>
          <section class="pf-card pf-base">
            <h4>底值</h4>
            <FieldTree :node="info.tree" :read-only="person.readOnly" :names="names" :fold-hints="!!composition" />
          </section>
        </details>
        <section v-else-if="kinds.size" class="pf-card pf-base">
          <h4>底值</h4>
          <FieldTree :node="info.tree" :read-only="person.readOnly" :names="names" :fold-hints="!!composition" />
        </section>
      </div>
      <div v-if="!embedded" class="pf-foot">
        <button v-if="removedRows.length" class="trpg-btn" type="button" :disabled="person.readOnly" @click="restoreAll">全部重新分配</button>
        <span class="pf-gap" />
        <small v-if="pending" class="pf-count">改了 {{ pending }} 处</small>
        <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
        <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="person.readOnly || busy || !pending" data-testid="pf-save">{{ busy ? '正在保存…' : '保存' }}</button>
      </div>
    </template>
    <div v-else-if="!silent" class="pf-body"><p class="ps-drawer-note">这一块读不出来。</p></div>
  </form>
</template>
