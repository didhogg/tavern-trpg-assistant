<script setup lang="ts">
// 点编辑里的药丸，正下方出来的小窗（稿 §5.4.3）：一个架子，上面填，名字和网址左下角 [打开]（骰式、检定不在小窗里掷，要掷切到查看或 Ctrl+点），右下角 [删除]。改一格药丸马上跟着变；填错了写哪里不对，药丸先保持原样。
//   写成什么标签在 core/map/note-pill-edit.ts，这里只有几格。
import { computed, nextTick, onMounted, ref } from 'vue'
import { addDie, builderRange, builderText, EMPTY_BUILDER, parseFreeFormula } from '../../../rules/dice'
import { checkGroups, readPill, systemKindOf, writePill, type PillModel, type PillOut } from '../../../core/map/note-pill-edit'
import type { SystemNotesSpec } from '../../../rules/system-modules'
import Icon from '../../kit/Icon.vue'
import CardBar from './CardBar.vue'
import PickField from './PickField.vue'

const props = defineProps<{
  raw: string; text: string | null; spec: SystemNotesSpec | null
  /** 从单子里刚加的：几格空着等填。 */
  blank?: PillModel | null
  /** 名字一类：现在叫什么、是什么（人物、地点…）、还在不在。 */
  about?: { name: string; kind: string; icon: string; why?: string } | null
  /** 能换成卡片、整张。 */
  looks?: boolean
  /** 能去它那种界面里换一个。 */
  swap?: boolean
}>()
const emit = defineEmits<{ change: [out: PillOut]; go: [e: MouseEvent]; drop: []; done: []; look: [l: 'card' | 'full']; swap: [] }>()

const model = ref<PillModel | null>(props.blank ?? readPill(props.raw, props.text))
const m = computed(() => model.value as PillModel)
const why = ref(''), root = ref<HTMLElement | null>(null)
const off = computed(() => { const k = model.value && systemKindOf(model.value); return k && !props.spec?.pills.some((p) => p.id === k.id) ? `这个战役的规则里没有「${k.label}」` : '' })
const valid = (f: string): string | null => { const r = parseFreeFormula(f); return r.ok ? null : `这个骰式掷不了：${r.error}` }
/** 改了一格：写得成就写进正文，写不成说一句，正文里那颗不动。 */
function set(change: Record<string, unknown>): void {
  model.value = { ...m.value, ...change } as PillModel
  let next = model.value
  if (next.kind === 'link') {
    // 地址少写了开头就补上；显示的字空着就用名字、网址自己
    const to = web.value || props.blank ? next.to && !/^[a-z]+:/i.test(next.to) ? `https://${next.to}` : next.to : next.to
    if ((web.value || props.blank) && !/^https?:\/\/[^\s/]+\.?[^\s|{}]*$/i.test(to)) { why.value = to ? '这不像一个网址' : '先写地址'; return }
    next = { ...next, to, text: next.text.trim() || props.about?.name || to.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') }
  }
  const out = writePill(next, props.spec, valid)
  if ('why' in out) { why.value = out.why; return }
  why.value = ''
  emit('change', out)
}
const val = (e: Event): string => (e.target as HTMLInputElement).value
const int = (e: Event): number | null => { const s = val(e).trim(); return /^[+-]?\d+$/.test(s) ? Number(s) : null }
const web = computed(() => m.value?.kind === 'link' && /^https?:/i.test(m.value.to))
const title = computed(() => { switch (model.value?.kind) { case 'dice': return model.value.damage === null ? '骰式' : '伤害'; case 'check': return '检定、豁免'; case 'hit': return '命中'; case 'initiative': return '先攻'; case 'recharge': return '充能'; case 'chance': return '几率'; case 'link': return web.value ? '网址' : props.about ? `${props.about.name} · ${props.about.kind}` : '名字'; default: return props.about ? `${props.about.name} · ${props.about.kind}` : '' } })

// ───── 骰式 ─────
const FACES = [4, 6, 8, 10, 12, 20, 100]
const simple = computed(() => { if (m.value?.kind !== 'dice') return null; const f = m.value.formula.trim(); if (!f) return EMPTY_BUILDER; const r = parseFreeFormula(f); return r.ok ? r.simple : null })
const range = computed(() => (simple.value?.dice.length ? builderRange(simple.value) : null))
const add = (sides: number): void => { if (simple.value) set({ formula: builderText(addDie(simple.value, sides)).replace(/ /g, '') }) }
const damageTypes = computed(() => [{ id: 'type', label: '类型', options: [{ value: '', label: '不写' }, ...(props.spec?.damageTypes ?? []).map((d) => ({ value: d.tag, label: d.label }))] }])
// ───── 检定 ─────
const whats = computed(() => checkGroups(props.spec).map((g) => ({ id: g.id, label: g.label, options: g.options.map((o) => ({ value: o.what, label: o.label })) })))
const dcName = computed(() => (m.value?.kind === 'check' ? props.spec?.dcs.find((d) => d.value === (m.value as { dc: number | null }).dc)?.label ?? '' : ''))

function key(e: KeyboardEvent): void { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && !(e.target as HTMLElement).closest('button')) { e.preventDefault(); emit('done') } }
onMounted(() => void nextTick(() => { const i = root.value?.querySelector<HTMLInputElement>('[data-first] input, input[data-first]') ?? root.value?.querySelector<HTMLInputElement>('input'); i?.focus({ preventScroll: true }); i?.select() }))
</script>

<template>
  <div ref="root" class="nw-form" data-testid="note-pill-form" @keydown="key">
    <h5 v-if="title" class="nw-form__title"><Icon v-if="about" :name="about.icon" :size="14" />{{ title }}</h5>
    <p v-if="off" class="nw-form__why">{{ off }}。这几个字照样留着。</p>
    <template v-else-if="model">
      <template v-if="m.kind === 'dice'">
        <label class="nw-form__row"><span>骰式</span><input data-first class="nw-field" type="text" spellcheck="false" autocomplete="off" placeholder="2d6+3" :value="m.formula" data-testid="pill-formula" @input="set({ formula: val($event) })"></label>
        <div class="nw-form__chips" role="group" aria-label="加一颗"><button v-for="f in FACES" :key="f" type="button" class="nw-chip" :disabled="!simple" :title="`加一颗 d${f}`" @click="add(f)">d{{ f }}</button></div>
        <div v-if="spec?.damageTypes.length" class="nw-form__row"><span>当作</span><div class="nw-mode" role="group" aria-label="当作"><button type="button" :aria-pressed="m.damage === null" data-testid="pill-as-dice" @click="set({ damage: null })">骰式</button><button type="button" :aria-pressed="m.damage !== null" data-testid="pill-as-damage" @click="set({ damage: m.damage ?? '' })">伤害</button></div></div>
        <div v-if="m.damage !== null" class="nw-form__row"><span>类型</span><PickField :model-value="m.damage" :groups="damageTypes" label="伤害类型" testid="pill-damage" @update:model-value="set({ damage: $event })" /></div>
        <p v-if="range" class="nw-form__say"><span>最少 {{ range.min }}</span><span>平均 {{ range.avg }}</span><span>最多 {{ range.max }}</span></p>
      </template>
      <template v-else-if="m.kind === 'check'">
        <div class="nw-form__row"><span>查什么</span><PickField data-first :model-value="m.what" :groups="whats" label="查什么" placeholder="可以不写" testid="pill-what" @update:model-value="set({ what: $event })" /></div>
        <label class="nw-form__row"><span>难度</span><input class="nw-field nw-field--num" type="text" inputmode="numeric" autocomplete="off" placeholder="15" :value="m.dc ?? ''" data-testid="pill-dc" @input="set({ dc: int($event) })"><em>{{ dcName }}</em></label>
        <div class="nw-form__chips" role="group" aria-label="常用难度"><button v-for="d in spec?.dcs ?? []" :key="d.value" type="button" class="nw-chip" :aria-pressed="m.dc === d.value" :title="d.label" @click="set({ dc: d.value })">{{ d.value }}</button></div>
      </template>
      <label v-else-if="m.kind === 'hit' || m.kind === 'initiative'" class="nw-form__row"><span>d20 加</span><input data-first class="nw-field nw-field--num" type="text" autocomplete="off" placeholder="+5" :value="m.value === null ? '' : m.value < 0 ? m.value : `+${m.value}`" data-testid="pill-number" @change="set({ value: int($event) })" @input="int($event) !== null && set({ value: int($event) })"></label>
      <label v-else-if="m.kind === 'recharge'" class="nw-form__row"><span>d6 掷出</span><input data-first class="nw-field nw-field--num" type="text" inputmode="numeric" autocomplete="off" placeholder="5" :value="m.value ?? ''" data-testid="pill-number" @input="set({ value: int($event) })"><em>到 6 就充好</em></label>
      <template v-else-if="m.kind === 'chance'">
        <label class="nw-form__row"><span>几率</span><input data-first class="nw-field nw-field--num" type="text" inputmode="numeric" autocomplete="off" placeholder="25" :value="m.value ?? ''" data-testid="pill-number" @input="set({ value: int($event) })"><em>%</em></label>
        <label class="nw-form__row"><span>成了写</span><input class="nw-field" type="text" autocomplete="off" placeholder="成了" :value="m.yes" data-testid="pill-yes" @input="set({ yes: val($event) })"></label>
        <label class="nw-form__row"><span>没成就写</span><input class="nw-field" type="text" autocomplete="off" placeholder="没成" :value="m.no" data-testid="pill-no" @input="set({ no: val($event) })"></label>
      </template>
      <template v-else-if="m.kind === 'link'">
        <label v-if="web || blank" class="nw-form__row"><span>地址</span><input data-first class="nw-field" type="url" autocomplete="off" spellcheck="false" placeholder="https://" :value="m.to" data-testid="pill-url" @input="set({ to: val($event).trim() })"></label>
        <label class="nw-form__row"><span>显示成</span><input class="nw-field" type="text" autocomplete="off" :placeholder="about?.name ?? '显示的字'" :value="m.text" data-testid="pill-text" @input="set({ text: val($event) })"></label>
        <div v-if="looks && !about?.why" class="nw-form__row"><span>样子</span><CardBar look="name" bare @look="(l) => l !== 'name' && emit('look', l)" /></div>
        <p v-if="about?.why" class="nw-form__why">{{ about.why }}</p>
      </template>
      <p v-if="why" class="nw-form__why" role="alert" data-testid="pill-why">{{ why }}</p>
    </template>
    <footer class="nw-form__foot">
      <button v-if="!off && model?.kind === 'link'" class="nw-btn" type="button" :disabled="!!why" data-testid="pill-go" @click="emit('go', $event)">打开</button>
      <button v-if="swap" class="nw-btn nw-btn--quiet" type="button" data-testid="pill-swap" @click="emit('swap')">换成别的…</button>
      <button class="nw-btn nw-btn--quiet" type="button" data-testid="pill-drop" @click="emit('drop')">删除</button>
    </footer>
  </div>
</template>
