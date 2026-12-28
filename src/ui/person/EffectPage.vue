<script setup lang="ts">
// 效果表单（新建 / 编辑共用；照 Tidy5e 效果行「编辑」打开的官方效果表）：名字 · 说明 · 持续 · 改什么（每行 改哪一项 · 怎么改 · 改多少，可增删）。
// 持续空着 = 一直有效（归「被动效果」），填了归「临时效果」；改什么可以一条都没有（只当记号）。编辑时多一个停用开关。
// 改哪一项 = 这个人身上官方的数字 / 公式字段（名字取官方）；怎么改 = 官方改法。保存一次写入 = 一条撤销。
import { computed, onMounted, reactive, ref } from 'vue'
import type { ShownFieldInfo } from '../../rules/kernel/people'
import type { SheetEdit } from '../../rules/kernel/frame/commands-sheet'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useStatusService } from '../../stores/status-service'
import Combobox from '../kit/Combobox.vue'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import Switch from '../kit/Switch.vue'
import { effectTargets } from './effect-targets'
import { useActorName } from './use-actor-name'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { tokenTarget } from '../../stores/status-service'
import { useToastStore } from '../../stores/toast'

/** effectId 给了 = 编辑这条（itemId = 它挂在哪件物品上）；不给 = 新建。actorId = 写给这个人（不给 = 正在看的这个人）。 */
const props = defineProps<{ effectId?: string; itemId?: string | null; actorId?: string; initialName?: string; closeAll?: boolean }>()
const person = usePersonStore()
const modal = useModalStore()
const service = useStatusService()
const write = (label: string, edits: SheetEdit[]): Promise<boolean> => (props.actorId ? service.apply(props.actorId, label, edits) : person.edit(label, edits))
const toast = useToastStore()
const actorName = useActorName(() => props.actorId ?? person.id ?? '')
const info = ref<ShownFieldInfo | null>(null)
/* eslint-disable @typescript-eslint/no-explicit-any -- 人物效果数据没有类型声明 */
const current = computed<any>(() => props.effectId ? ((person.sheet?.effects ?? []) as any[]).find((e) => e.id === props.effectId) ?? null : null)
const isNew = !props.effectId
/** 说明：纯文字（库里来的效果可能是网页格式，没改过就不动它）。 */
const plain = (html: unknown): string => String(html ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim()
const initialDesc = plain(current.value?.description)
const form = reactive({
  name: String(current.value?.name ?? props.initialName ?? ''),
  desc: initialDesc,
  // Foundry 14：改动写 type 字符串（add / multiply / dnd5e.bonus…）；持续写 { value, units }（旧写法 rounds 也认）
  changes: ((current.value?.changes ?? []) as any[]).map((c) => ({ key: String(c.key ?? ''), mode: String(c.type ?? 'add'), value: String(c.value ?? '') })) as Array<{ key: string; mode: string; value: string }>,
  rounds: String(current.value?.durationSource?.value ?? ''),
  units: String(current.value?.durationSource?.units ?? 'rounds'),
  disabled: Boolean(current.value?.disabled),
})
/** 没有人物卡的棋子：只记名字、说明、持续，没有「改什么」（P8-6A）。 */
const bare = !!props.actorId && !!tokenTarget(props.actorId)
if (!form.changes.length && isNew && !bare) form.changes.push({ key: '', mode: 'add', value: '' })
const busy = ref(false)
const app = useAppStore(), campaign = useCampaignStore()
const UNITS = [{ value: 'rounds', label: '轮' }, { value: 'minutes', label: '分钟' }, { value: 'hours', label: '小时' }, { value: 'days', label: '天' }]
onMounted(async () => {
  if (bare) { info.value = { tree: [], modes: [], durationUnits: UNITS } as unknown as ShownFieldInfo; return }
  const who = props.actorId, key = campaign.owner?.ownerKey
  if (!who || who === person.id || !key) { info.value = await person.fields({ path: 'system' }); return }
  // 从地图给没打开着的人物新建
  const out = await app.svc().backend.people.fields(key, who, { path: 'system' })
  if (out.status === 'complete') info.value = out.result as unknown as ShownFieldInfo
  else toast.error(`读不出能改的项：${out.error ?? out.status}`)
})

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
    const duration = Number.isFinite(n) && n > 0 ? { value: n, units: form.units } : { value: null, units: form.units }
    const descChanged = form.desc.trim() !== initialDesc
    const description = form.desc.trim().split('\n').map((l) => `<p>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`).join('')
    if (!props.effectId) {
      const data = { name: form.name.trim(), system: { changes }, disabled: form.disabled, ...(duration.value ? { duration } : {}), ...(form.desc.trim() ? { description } : {}), flags: { 'tavern-trpg': { manual: true } } }
      if (await write(`加了效果「${data.name}」`, [{ kind: 'effectCreate', ...(props.itemId ? { itemId: props.itemId } : {}), data }])) { if (props.closeAll) modal.close(true); else modal.done() }
      return
    }
    const at = props.itemId ? { itemId: props.itemId } : {}
    const set = (path: string, value: unknown): SheetEdit => ({ kind: 'effect', effectId: props.effectId!, ...at, path, value })
    const edits = [set('name', form.name.trim()), set('system.changes', changes), set('disabled', form.disabled), set('duration', duration), ...(descChanged ? [set('description', description)] : [])]
    if (await write(`改了效果「${form.name.trim()}」`, edits)) modal.done()
  } finally { busy.value = false }
}
</script>

<template>
  <form class="pf" data-testid="effect-page" @submit.prevent="save">
    <div v-if="!info" class="pf-body"><div class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div></div>
    <div v-else class="pf-body">
      <section class="pf-card">
        <div class="pf-fields" style="padding: var(--sp-3)">
          <div class="pf-row"><label class="pf-label" for="ae-name">名字<small class="pf-hint">必填</small></label><div class="pf-control"><input id="ae-name" v-model="form.name" class="trpg-input" placeholder="如：守护者的祝福" data-testid="ae-name"></div></div>
          <div class="pf-row"><label class="pf-label" for="ae-desc">说明</label><div class="pf-control"><textarea id="ae-desc" v-model="form.desc" class="trpg-input" rows="2" data-testid="ae-desc" /></div></div>
          <div class="pf-row"><label class="pf-label" for="ae-rounds">持续<small class="pf-hint">空着就是一直有效；不会自己倒数</small></label><div class="pf-control pf-dur"><input id="ae-rounds" v-model="form.rounds" class="trpg-input pf-num" type="number" min="1" data-testid="ae-dur"><SelectField v-if="units.length" v-model="form.units" label="持续单位" :options="units" /></div></div>
          <div v-if="!isNew" class="pf-row"><span class="pf-label">停用</span><div class="pf-control"><Switch v-model="form.disabled" label="停用这条效果" /></div></div>
        </div>
      </section>
      <section v-if="!bare" class="pf-card" data-testid="ae-changes">
        <h4>改什么<small>可以不填，只当记号</small></h4>
        <div v-for="(c, i) in form.changes" :key="i" class="pf-change">
          <Combobox v-model="c.key" label="改哪一项" :options="targets" :max="400" placeholder="搜：AC、力量、豁免、先攻…" />
          <SelectField v-model="c.mode" label="怎么改" :options="modes" />
          <input v-model="c.value" class="trpg-input pf-num" placeholder="1 或 1d4" aria-label="改多少" :data-testid="i ? undefined : 'ae-value'">
          <button class="trpg-icon-btn pf-x" type="button" :aria-label="`去掉第 ${i + 1} 条改动`" @click="form.changes.splice(i, 1)"><Icon name="x" :size="14" /></button>
        </div>
        <button class="trpg-btn trpg-btn--small pf-add" type="button" data-testid="ae-add-change" @click="form.changes.push({ key: '', mode: 'add', value: '' })"><Icon name="plus" :size="14" />{{ form.changes.length ? '再加一项' : '加一项' }}</button>
      </section>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" data-testid="ae-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!ok || busy || person.readOnly" data-testid="ae-save">{{ effectId ? '保存' : itemId ? '加上' : `加给${actorName}` }}</button>
    </div>
  </form>
</template>
