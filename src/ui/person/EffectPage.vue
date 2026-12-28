<script setup lang="ts">
// 效果页（新建 / 编辑共用；照 Tidy5e 效果行「编辑」打开的官方效果表）：名字 · 说明 · 持续 · 停用 · 改动列表（每行 改哪一项 · 怎么改 · 改多少，可增删）。
// 三种效果各有各的预设和说明（驾驶员 12-08）：临时（有时限，默认 1 轮）、被动（一直生效，没有持续）、未激活（先放着，默认停用）。改动可以一条都没有（只记名字和说明）。
// 改哪一项 = 这个人身上官方的数字 / 公式字段（名字取官方）；怎么改 = 官方改法。保存一次写入 = 一条撤销。
import { computed, onMounted, reactive, ref } from 'vue'
import type { ShownFieldInfo } from '../../rules/kernel/people'
import type { SheetEdit } from '../../rules/kernel/frame/commands-sheet'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import Combobox from '../kit/Combobox.vue'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import Switch from '../kit/Switch.vue'
import { effectTargets } from './effect-targets'

export type EffectKind = 'temporary' | 'passive' | 'inactive'
/** effectId 给了 = 编辑这条（itemId = 它挂在哪件物品上）；不给 = 新建（kind = 组头「＋」是哪一组）。 */
/** save = 写到哪（不给 = 正在看的这个人）；embedded = 嵌在添加面板里，做完交回 done、不关窗；mark = 新建时记在效果上的记号。 */
const props = defineProps<{ effectId?: string; itemId?: string | null; kind?: EffectKind; embedded?: boolean; mark?: string; saveTo?: (label: string, edits: SheetEdit[]) => Promise<boolean> }>()
const emit = defineEmits<{ done: [] }>()
const INTRO: Record<EffectKind, string> = {
  temporary: '有时限的效果，比如祝福术的加值、主持人给的临时奖励。持续只是备注，不会自己倒数，到时候在表里停用或删掉。',
  passive: '一直生效的效果，比如装备、种族带来的加值。没有持续时间。',
  inactive: '先放着、要用时再打开的效果，比如备用的护符。加上之后是停用的，在表里打开开关才生效。',
}
const person = usePersonStore()
const modal = useModalStore()
const write = (label: string, edits: SheetEdit[]): Promise<boolean> => (props.saveTo ? props.saveTo(label, edits) : person.edit(label, edits))
const finish = (): void => { if (props.embedded) emit('done'); else modal.done() }
const info = ref<ShownFieldInfo | null>(null)
/* eslint-disable @typescript-eslint/no-explicit-any -- 人物效果数据没有类型声明 */
const current = computed<any>(() => props.effectId ? ((person.sheet?.effects ?? []) as any[]).find((e) => e.id === props.effectId) ?? null : null)
/** 新建时这一种效果的预设；编辑时按这条效果本身的样子。 */
const isNew = !props.effectId
const showDuration = computed(() => !isNew || props.kind === 'temporary' || !props.kind)
const showDisabled = computed(() => !isNew || props.kind !== 'inactive')
/** 说明：纯文字（库里来的效果可能是网页格式，没改过就不动它）。 */
const plain = (html: unknown): string => String(html ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim()
const initialDesc = plain(current.value?.description)
const form = reactive({
  name: String(current.value?.name ?? ''),
  desc: initialDesc,
  // Foundry 14：改动写 type 字符串（add / multiply / dnd5e.bonus…）；持续写 { value, units }（旧写法 rounds 也认）
  changes: ((current.value?.changes ?? []) as any[]).map((c) => ({ key: String(c.key ?? ''), mode: String(c.type ?? 'add'), value: String(c.value ?? '') })) as Array<{ key: string; mode: string; value: string }>,
  rounds: String(current.value ? (current.value.durationSource?.value ?? '') : props.kind === 'temporary' ? 1 : ''),
  units: String(current.value?.durationSource?.units ?? (props.kind === 'temporary' ? 'rounds' : 'seconds')),
  disabled: Boolean(current.value?.disabled ?? props.kind === 'inactive'),
})
if (!form.changes.length && isNew) form.changes.push({ key: '', mode: 'add', value: '' })
const busy = ref(false)
onMounted(async () => { info.value = await person.fields({ path: 'system' }) })

/** 能改的项：官方存的数字 / 公式字段，名字 = 上一层名字 · 本项名字（effect-targets.ts）；已有改动里的键不在列表里也要能显示。 */
const targets = computed(() => effectTargets(info.value?.tree, person.glossary, form.changes.map((c) => c.key)))
const modes = computed(() => (info.value?.modes ?? []).map((m) => ({ value: String(m.value), label: String(m.label) })))
const units = computed(() => (info.value?.durationUnits ?? []).map((u) => ({ value: String(u.value), label: String(u.label) })))
const filled = computed(() => form.changes.filter((c) => c.key && c.value.trim() !== ''))
const ok = computed(() => !!form.name.trim())
async function save(): Promise<void> {
  if (!ok.value || busy.value) return
  busy.value = true
  try {
    const n = Number(form.rounds)
    const changes = filled.value.map((c) => ({ key: c.key, type: c.mode, value: c.value.trim() }))
    const duration = showDuration.value && Number.isFinite(n) && n > 0 ? { value: n, units: form.units } : { value: null, units: form.units }
    const descChanged = form.desc.trim() !== initialDesc
    const description = form.desc.trim().split('\n').map((l) => `<p>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`).join('')
    if (!props.effectId) {
      const data = { name: form.name.trim(), system: { changes }, disabled: form.disabled, ...(duration.value ? { duration } : {}), ...(form.desc.trim() ? { description } : {}), flags: { 'tavern-trpg': { manual: true, ...(props.mark ? { kind: props.mark } : {}) } } }
      if (await write(`加了效果「${data.name}」`, [{ kind: 'effectCreate', ...(props.itemId ? { itemId: props.itemId } : {}), data }])) finish()
      return
    }
    const at = props.itemId ? { itemId: props.itemId } : {}
    const set = (path: string, value: unknown): SheetEdit => ({ kind: 'effect', effectId: props.effectId!, ...at, path, value })
    const edits = [set('name', form.name.trim()), set('system.changes', changes), set('disabled', form.disabled), set('duration', duration), ...(descChanged ? [set('description', description)] : [])]
    if (await write(`改了效果「${form.name.trim()}」`, edits)) finish()
  } finally { busy.value = false }
}
</script>

<template>
  <form class="pf" data-testid="effect-page" @submit.prevent="save">
    <div v-if="!info" class="pf-body"><div class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div></div>
    <div v-else class="pf-body">
      <p v-if="isNew" class="pf-intro" data-testid="ae-intro">{{ INTRO[kind ?? 'temporary'] }}</p>
      <section class="pf-card">
        <div class="pf-fields" style="padding: var(--sp-3)">
          <div class="pf-row"><label class="pf-label" for="ae-name">名字</label><div class="pf-control"><input id="ae-name" v-model="form.name" class="trpg-input" placeholder="如：祝福术" data-testid="ae-name"></div></div>
          <div class="pf-row"><label class="pf-label" for="ae-desc">说明<small class="pf-hint">可不填；展开这条效果时显示</small></label><div class="pf-control"><textarea id="ae-desc" v-model="form.desc" class="trpg-input" rows="2" placeholder="这条效果是怎么来的、有什么限制" data-testid="ae-desc" /></div></div>
          <div v-if="showDuration" class="pf-row"><label class="pf-label" for="ae-rounds">持续备注<small class="pf-hint">仅供查阅，可手动停用或移除</small></label><div class="pf-control pf-dur"><input id="ae-rounds" v-model="form.rounds" class="trpg-input pf-num" type="number" min="1" data-testid="ae-dur"><SelectField v-if="units.length" v-model="form.units" label="持续单位" :options="units" /></div></div>
          <div v-if="showDisabled" class="pf-row"><span class="pf-label">停用</span><div class="pf-control"><Switch v-model="form.disabled" label="停用这条效果" /></div></div>
        </div>
      </section>
      <section class="pf-card" data-testid="ae-changes">
        <h4>改动<small>可以一条都没有；一条效果能同时改好几项</small></h4>
        <p v-if="!form.changes.length" class="pf-hint" style="padding: 0 var(--sp-3)" data-testid="ae-no-changes">现在没有改动：这条效果只是一个带说明的记录。</p>
        <div v-for="(c, i) in form.changes" :key="i" class="pf-change">
          <Combobox v-model="c.key" label="改哪一项" :options="targets" :max="400" placeholder="搜：AC、力量、豁免、先攻…" />
          <SelectField v-model="c.mode" label="怎么改" :options="modes" />
          <input v-model="c.value" class="trpg-input pf-num" placeholder="1 或 1d4" aria-label="改多少" :data-testid="i ? undefined : 'ae-value'">
          <button class="trpg-icon-btn pf-x" type="button" :aria-label="`去掉第 ${i + 1} 条改动`" @click="form.changes.splice(i, 1)"><Icon name="x" :size="14" /></button>
        </div>
        <button class="trpg-btn trpg-btn--small pf-add" type="button" data-testid="ae-add-change" @click="form.changes.push({ key: '', mode: 'add', value: '' })"><Icon name="plus" :size="14" />{{ form.changes.length ? '再加一条改动' : '加一条改动' }}</button>
      </section>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="finish">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!ok || busy || person.readOnly" data-testid="ae-save">{{ effectId ? '保存' : '加上' }}</button>
    </div>
  </form>
</template>
