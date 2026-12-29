<script setup lang="ts">
// 物品卡（背包里点「调整这件物品」/ 法术行 ⋯ →「编辑」）：战役里调整人物手里这一件，不是改库里的条目。
// 头部条（数量 · 重量 · 价格 · 剩余次数）· 开关（已装备 · 已同调 · 已鉴定）· 放在（容器 · 出现在行动页）· 页签 说明 / 详情 / 活动 / 效果。
// 头部条、开关、放在先暂存，和「说明」「详情」里改的字段一起，点「保存」一次写进人物（一条撤销）。
// 「活动」页签（ItemActivities.vue）：这件物品自己的动作 —— 列表 · 添加 · 编辑 · 复制 · 收藏 · 删除；动作的改动经下面的 commit 和卡里暂存的改动一起写一次。
// 详情里的字段清单见 item-card-spec.ts（照官方各类物品的详情模板）；字段名字与选项名由官方字段定义给。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import type { SheetEdit } from '../../rules/kernel/frame/commands-sheet'
import { coinName, named } from './view'
import { shownName } from './table/rows'
import FieldEditor from './FieldEditor.vue'
import ItemActivities from './ItemActivities.vue'
import ItemDescription from './ItemDescription.vue'
import ItemEffects from './ItemEffects.vue'
import { askConfirm } from '../kit/confirm'
import HeldEnd from '../map-next/object/HeldEnd.vue'
import HeldPane from '../map-next/object/HeldPane.vue'
import TabRow from '../map-next/object/TabRow.vue'
import { useHeld, type HeldPage } from '../map-next/object/use-held'
import { itemLeave } from './item-leave'
import { DETAIL_STRUCTURAL, HEAD_PATHS, KIND_COUNTER, KIND_NOUN, itemTabs, visibleSections, type HeadKey, type ItemTab } from './item-card-spec'

const props = defineProps<{ itemId: string; startTab?: ItemTab }>()
const person = usePersonStore()
const modal = useModalStore()
const item = computed<any>(() => ((person.sheet?.items ?? []) as any[]).find((i) => i.id === props.itemId) ?? null)
const s = computed<any>(() => item.value?.system ?? {})
const shown = computed(() => shownName(person.sheet!, props.itemId) || String(item.value?.name ?? ''))
// 名字框的起点 = 人物页上显示的中文名（存档里存的是作者导入时的英文原名）；没改字就不写，存档原名不动
const nameDraft = ref(shown.value)
const inActions = (): boolean => ((person.sheet?.view?.parts?.actions?.sections ?? []) as any[]).some((sec) => (sec.items ?? []).some((i: any) => i.id === props.itemId))
const start = (): Record<HeadKey, unknown> => ({
  quantity: s.value.quantity ?? 1, weight: s.value.weight?.value ?? 0, price: s.value.price?.value ?? 0, spent: s.value.uses?.spent ?? 0,
  equipped: !!s.value.equipped, attuned: !!s.value.attuned, identified: s.value.identified !== false, container: s.value.container ?? null,
  actionList: inActions(),
})
const original = start()
const d = reactive<Record<HeadKey, any>>({ ...original } as never)
const headEdits = computed<SheetEdit[]>(() => (Object.keys(HEAD_PATHS) as HeadKey[]).filter((k) => JSON.stringify(d[k]) !== JSON.stringify(original[k])).map((k) => ({ kind: 'item', itemId: props.itemId, path: HEAD_PATHS[k], value: ['quantity', 'weight', 'price', 'spent'].includes(k) ? Number(d[k]) : d[k] })))
const nameChanged = computed(() => nameDraft.value.trim() !== '' && nameDraft.value.trim() !== shown.value)
const descEd = ref<InstanceType<typeof ItemDescription> | null>(null)
const detailEd = ref<InstanceType<typeof FieldEditor> | null>(null)
const pending = computed(() => headEdits.value.length + (nameChanged.value ? 1 : 0) + Number(descEd.value?.pending ?? 0) + Number(detailEd.value?.pending ?? 0))

const type = computed(() => String(item.value?.type ?? ''))
const sections = computed(() => visibleSections(type.value, s.value, person.sheet?.view?.base?.itemContext?.[props.itemId]))
/** 改了细分类 / 属性 / 自定义伤害：把界面上还没保存的值交给后端内存副本重取字段表（不写存档）。 */
const restructure = (system: Record<string, unknown>) => person.itemDraftFields({ itemId: props.itemId }, system)
/** 这一类物品有哪几个页签（登记表 item-card-spec.ts ITEM_TABS）。 */
const tabs = computed(() => itemTabs(type.value))
const TAB_NAMES: Record<ItemTab, string> = { desc: '说明', detail: '详情', acts: '活动', effects: '效果' }
const tab = ref<ItemTab | HeldPage>(props.startTab && itemTabs(String(item.value?.type ?? '')).includes(props.startTab) ? props.startTab : 'desc')
/** 这一件的笔记和关联（持有人 + 物品实例双键：两件同类物品各写各的）；资料卡走【库】条目，不在这里。 */
const held = useHeld(() => ({ kind: 'item', actor: person.id ?? '', item: props.itemId }), () => shown.value, () => !!person.id)
const row = computed(() => [...tabs.value.map((t) => ({ id: t as ItemTab | HeldPage, label: TAB_NAMES[t], ...(t === 'acts' ? { count: acts.value.length } : {}) })), ...(person.id ? held.tabs.value : [])])
const onHeld = computed(() => tab.value === 'notes' || tab.value === 'related')
/** 人物页上这件物品的小字（官方副标题：类型 · 动作）。 */
const subtitle = computed(() => String(person.sheet?.view?.base?.itemContext?.[props.itemId]?.subtitle ?? '').trim())
/** 这一类物品叫什么（详情登记表第一栏的名字）：详情页开头用它说明为什么字段和别的物品不一样。 */
const kind = computed(() => sections.value[0]?.title ?? '')
const hasQuantity = computed(() => 'quantity' in s.value)
const hasUses = computed(() => Number(s.value.uses?.max) > 0 || (typeof s.value.uses?.max === 'string' && s.value.uses.max !== ''))
const usesMax = computed(() => Number(s.value.uses?.max ?? 0))
/** 框里填剩余次数，存的时候换算成已用（system.uses.spent）。 */
const remain = computed({
  get: () => Math.max(0, usesMax.value - Number(d.spent ?? 0)),
  set: (v: number) => { d.spent = Math.max(0, usesMax.value - Math.max(0, Number(v) || 0)) },
})
const needsAttune = computed(() => !!s.value.attunement)
const boxes = computed(() => ((person.sheet?.items ?? []) as any[]).filter((c) => c.type === 'container' && c.id !== props.itemId).map((c) => ({ id: String(c.id), name: shownName(person.sheet!, String(c.id)) || String(c.name ?? '') })))
const weightUnit = computed(() => named(person.glossary, 'weightUnits', s.value.weight?.units))
const coin = computed(() => coinName(person.glossary, s.value.price?.denomination))
const acts = computed<string[]>(() => Object.keys(s.value.activities ?? {}))
const busy = ref(false)
/** 正在编辑某条动作：卡自己的底栏先收起，免得有两个「保存」。 */
const actEditing = ref(false)

/** 卡里暂存的全部改动（头部条、名字、说明、详情）。 */
function stagedEdits(): SheetEdit[] {
  const edits: SheetEdit[] = [...headEdits.value]
  if (nameChanged.value) edits.push({ kind: 'item', itemId: props.itemId, path: 'name', value: nameDraft.value.trim() }, { kind: 'item', itemId: props.itemId, path: 'flags.tavern-trpg.named', value: true })
  edits.push(...(descEd.value?.buildEdits() ?? []), ...(detailEd.value?.buildEdits() ?? []))
  return edits
}
/** 写进人物（一条撤销）：卡里暂存的改动 + 这次额外的（动作的添加 / 编辑 / 复制 / 删除）。写完卡里的起点换成新值，卡留着不关。 */
async function commit(extra: SheetEdit[], label: string): Promise<boolean> {
  const edits = [...stagedEdits(), ...extra]
  if (!edits.length) return true
  if (!(await person.edit(label, edits))) return false
  // 「出现在行动页」读的是行动页那一分部，写完不一定已刷新：这一项沿用卡上现在的值，其余按写完的人物重读
  const fresh = { ...start(), actionList: d.actionList }
  Object.assign(original, fresh)
  Object.assign(d, fresh)
  nameDraft.value = shown.value
  descEd.value?.reset()
  return true
}
/** 只关自己：存的工夫上面又开了别的窗口，就留着（已经存好了）。 */
function shut(): void { if (modal.top?.key === `person-item-card:${props.itemId}`) modal.done() }
async function save(): Promise<void> {
  if (busy.value) return
  if (!stagedEdits().length) { shut(); return }
  busy.value = true
  try { if (await commit([], `调整了${shown.value}`)) shut() } finally { busy.value = false }
}
/** 没保存就离开：先问一句，选了“不要了”接着做刚才那件事。按 [取消] 是明说不要了，不问。 */
let skip = false, asking = false
function drop(): void { skip = true; modal.done(); skip = false }
const leave = (again: () => void): boolean => {
  if (skip || !pending.value || busy.value) return true
  if (!asking) {
    asking = true
    void askConfirm({ title: '还没保存', message: `改了 ${pending.value} 处还没保存`, confirmLabel: '不要了，关掉', cancelLabel: '回去', danger: true }).then((ok) => { asking = false; if (ok) { skip = true; again(); skip = false } })
  }
  return false
}
itemLeave.set(props.itemId, leave)
onBeforeUnmount(() => { if (itemLeave.get(props.itemId) === leave) itemLeave.delete(props.itemId) })
</script>

<template>
  <form v-if="item" class="pf ic" data-testid="item-card" @submit.prevent="save">
    <div class="pf-body">
      <div>
        <div class="ic-title" data-testid="ic-title">
          <label class="ic-name-cell"><span>名字</span><input v-model="nameDraft" type="text" class="trpg-input ic-name-input" data-testid="ic-name" :disabled="person.readOnly"></label>
          <p v-if="subtitle" class="ic-sub" data-testid="ic-sub">{{ subtitle }}</p>
        </div>
        <div v-if="hasQuantity" class="ic-head" data-testid="ic-head">
          <label><span>数量</span><input v-model.number="d.quantity" type="number" min="0" step="1" class="trpg-input" data-testid="ic-quantity" :disabled="person.readOnly"></label>
          <label><span>重量{{ weightUnit ? `（${weightUnit}）` : '' }}</span><input v-model.number="d.weight" type="number" min="0" step="any" class="trpg-input" data-testid="ic-weight" :disabled="person.readOnly"></label>
          <label><span>价格{{ coin ? `（${coin}）` : '' }}</span><input v-model.number="d.price" type="number" min="0" step="any" class="trpg-input" data-testid="ic-price" :disabled="person.readOnly"></label>
          <label v-if="hasUses"><span>剩余次数（共 {{ s.uses.max }}）</span><input v-model.number="remain" type="number" min="0" :max="usesMax" step="1" class="trpg-input" data-testid="ic-spent" :disabled="person.readOnly"></label>
        </div>
        <div v-if="hasQuantity" class="ic-switches" data-testid="ic-switches">
          <label v-if="'equipped' in s"><input v-model="d.equipped" type="checkbox" data-testid="ic-equipped" :disabled="person.readOnly">已装备</label>
          <label v-if="needsAttune"><input v-model="d.attuned" type="checkbox" data-testid="ic-attuned" :disabled="person.readOnly">已同调<small v-if="s.attunement === 'required'">（需要同调）</small></label>
          <label v-if="'identified' in s"><input v-model="d.identified" type="checkbox" data-testid="ic-identified" :disabled="person.readOnly">已鉴定</label>
          <span class="ic-place" data-testid="ic-place">
          <label v-if="'container' in s"><span>放在</span>
            <select v-model="d.container" class="trpg-input" data-testid="ic-container" :disabled="person.readOnly">
              <option :value="null">不放进容器</option>
              <option v-for="b in boxes" :key="b.id" :value="b.id">{{ b.name }}</option>
            </select>
          </label>
          <label class="ic-check"><input v-model="d.actionList" type="checkbox" data-testid="ic-actionlist" :disabled="person.readOnly">出现在行动页</label>
          </span>
        </div>
        <TabRow v-model="tab" class="ic-tabrow" :tabs="row" label="物品内容"><template #end><HeldEnd :held="held" :page="tab" /></template></TabRow>
        <section v-show="tab === 'desc'" role="tabpanel">
          <ItemDescription ref="descEd" :item-id="itemId" />
        </section>
        <section v-show="tab === 'detail'" role="tabpanel" data-testid="ic-detail">
          <p v-if="kind" class="ps-drawer-note ic-kind" data-testid="ic-kind">这{{ KIND_COUNTER[type] ?? '件' }}{{ KIND_NOUN[type] ?? '物品' }}属于「{{ kind }}」类，这里只列这一类才有的设置。</p>
          <FieldEditor v-if="sections.length" ref="detailEd" embedded :target="{ itemId, path: 'system' }" :title="shown" :sections="sections" :structural="DETAIL_STRUCTURAL" :restructure="restructure" />
          <p v-else class="ps-drawer-note">这一类物品没有可调的详情字段。</p>
        </section>
        <section v-if="tabs.includes('acts')" v-show="tab === 'acts'" role="tabpanel">
          <ItemActivities :item-id="itemId" :item-name="shown" :commit="commit" @editing="actEditing = $event" />
        </section>
        <section v-if="tabs.includes('effects')" v-show="tab === 'effects'" role="tabpanel">
          <ItemEffects :item-id="itemId" />
        </section>
        <HeldPane v-if="onHeld" :held="held" :page="tab as HeldPage" />
      </div>
    </div>
    <div v-if="!actEditing && (!onHeld || pending)" class="pf-foot">
      <small v-if="pending" class="pf-count">改了 {{ pending }} 处</small>
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="drop">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="person.readOnly || busy || !pending" data-testid="ic-save">{{ busy ? '正在保存…' : '保存' }}</button>
    </div>
  </form>
</template>
