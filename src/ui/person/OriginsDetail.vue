<script setup lang="ts">
// 职业与出身弹窗的右边（窄屏是翻进来的一页）：选中那一行的资料，或改等级的流程（驾驶员 11-25：升级 / 降级在右边显示 / 选择）。
//   资料：库里同一张资料卡（没有库条目的自定义条目只给「编辑」）。
//   升级：作者「导入到人物」同一个职业、选到目标等级，作者要问的题一题一题在这里答，答完列出会加上什么再确认（一条撤销）。
//   降级：官方退回成长（forLevelChange），先在这里确认。
import { computed, markRaw, onMounted, ref, shallowRef, watch } from 'vue'
import type { EntryRef } from '../../library/scopes'
import { useLibViewStore } from '../../stores/libview'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import EntryPage from '../libview/EntryPage.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import Term from '../kit/Term.vue'
import { openEntry } from '../libview/open'
import { classBuilds } from './view-tabs'
import { useRaceFamily } from './race-family'
import ImportAsk from './ask/ImportAsk.vue'
import LevelParts from './LevelParts.vue'
import OriginsGrants from './OriginsGrants.vue'
import OriginsSubclasses from './OriginsSubclasses.vue'
import RemoveConfirm from './RemoveConfirm.vue'
import OriginsDetailSelf from './OriginsDetail.vue'
import { openFields } from './edit-open'

export type OriginsView =
  | { kind: 'entry'; key: string; itemId: string | null; itemType: 'class' | 'subclass' | 'race' | 'background'; name: string; ref: EntryRef | null; parent?: { id: string; name: string; level: number; ref: EntryRef | null }; spellcasting?: { ability: string; dc: number } | null }
  /** 子职业比较：独立页，只读；选一个仍回到换子职业预览。 */
  | { kind: 'compare'; key: string; classId: string; name: string; ref: EntryRef | null; subclassTitle: string; current: { id: string; name: string } | null }
  /** 选子职业：同一个右栏壳里的子职业列表；选中后进入作者导入。 */
  | { kind: 'pick'; key: string; classId: string; name: string; level: number; ref: EntryRef; subclassTitle: string; current: { id: string; name: string } | null; back?: OriginsView }
  /** 子职业作者导入：同一个右栏壳里的 ImportAsk（会去掉 / 会加上都在这里）。 */
  | { kind: 'import'; key: string; name: string; ref: EntryRef; replace?: { id: string; name: string }; back?: OriginsView }
  /** 删除：和详情同一个右栏壳，内嵌删除预览；back = 取消后回哪一页。 */
  | { kind: 'remove'; key: string; itemId: string; name: string; type: string; back?: OriginsView }
  /** 改等级：to > from 升级（作者问答），to < from 降级（先演练再确认）；redo = 重新选第 to 级（top = 职业现在几级，更高的几级按原选择升回）。 */
  | { kind: 'level'; key: string; classId: string; name: string; ref: EntryRef | null; from: number; to: number; redo?: { top: number } }

const props = defineProps<{ view: OriginsView; page?: boolean; onPickSubclass?: (classId: string) => void; onChooseSubclass?: (classId: string, ref: EntryRef, name: string) => void; onCompare?: (classId: string) => void; onRedo?: (classId: string, level: number) => void; onLevel?: (classId: string, delta: number) => void; onRemove?: (itemId: string, name: string, type: string) => void; onChange?: (kind: 'class' | 'subclass' | 'race' | 'background', id: string, name: string) => void; onPrimary?: (classId: string) => void }>()
const emit = defineEmits<{ back: []; go: [view: OriginsView]; pickSubclass: [classId: string]; chooseSubclass: [classId: string, ref: EntryRef, name: string]; compare: [classId: string]; redo: [classId: string, level: number]; level: [classId: string, delta: number]; remove: [itemId: string, name: string, type: string]; change: [kind: 'class' | 'subclass' | 'race' | 'background', id: string, name: string]; primary: [classId: string] }>()
const requestPickSubclass = (classId: string): void => { if (props.onPickSubclass) props.onPickSubclass(classId); else emit('pickSubclass', classId) }
const requestRedo = (classId: string, level: number): void => { if (props.onRedo) props.onRedo(classId, level); else emit('redo', classId, level) }
const redoGrowth = (level: number): void => { const x = v.value; if (x.kind === 'entry' && x.itemType === 'class' && x.itemId) requestRedo(x.itemId, level) }
const requestChooseSubclass = (classId: string, ref: EntryRef, name: string): void => { if (props.onChooseSubclass) props.onChooseSubclass(classId, ref, name); else emit('chooseSubclass', classId, ref, name) }
const requestLevel = (classId: string, delta: number): void => { if (props.onLevel) props.onLevel(classId, delta); else emit('level', classId, delta) }
const requestRemove = (itemId: string, name: string, type: string): void => { if (props.onRemove) props.onRemove(itemId, name, type); else emit('remove', itemId, name, type) }
const requestChange = (kind: 'class' | 'subclass' | 'race' | 'background', id: string, name: string): void => { if (props.onChange) props.onChange(kind, id, name); else emit('change', kind, id, name) }
const requestPrimary = (classId: string): void => { if (props.onPrimary) props.onPrimary(classId); else emit('primary', classId) }
const moreItems = computed(() => {
  const x = v.value
  if (x.kind !== 'entry') return []
  if (x.itemType === 'class') return [
    { key: 'change', label: '更换该职业…', disabled: person.readOnly },
    ...(currentClass.value && !currentClass.value.original ? [{ key: 'primary', label: '设置为主职业', disabled: person.readOnly }] : []),
    { key: 'remove', label: '删除该职业…', danger: true, disabled: person.readOnly },
  ]
  const title = x.itemType === 'subclass' ? '子职业' : x.itemType === 'race' ? '种族' : '背景'
  return [
    { key: 'change', label: `更换该${title}…`, disabled: person.readOnly },
    { key: 'remove', label: `删除该${title}…`, danger: true, disabled: person.readOnly },
  ]
})
function onMore(key: string): void {
  const x = v.value
  if (x.kind !== 'entry') return
  if (key === 'change') {
    if (x.itemType === 'subclass' && x.parent) requestPickSubclass(x.parent.id)
    else if (x.itemId) requestChange(x.itemType, x.itemId, x.name)
    return
  }
  if (key === 'primary' && x.itemId) requestPrimary(x.itemId)
  else if (key === 'remove' && x.itemId) requestRemove(x.itemId, x.name, x.itemType)
}
const person = usePersonStore()
const modal = useModalStore()
const lib = useLibViewStore()
const CardPane = markRaw(EntryPage)
const v = computed(() => props.view)
const raceFamily = useRaceFamily(computed(() => v.value.kind === 'entry' && v.value.itemType === 'race' ? v.value.ref : null))
const raceBase = computed(() => raceFamily.value?.base ?? null)
type Tab = 'overview' | 'info' | 'subclass' | 'growth'
const tab = ref<Tab>('overview')
const tabs = computed<Array<{ key: Tab; label: string }>>(() => {
  if (v.value.kind !== 'entry') return []
  if (v.value.itemType === 'class') return [{ key: 'overview', label: '概览' }, { key: 'info', label: '资料' }, { key: 'growth', label: '成长' }]
  if (v.value.itemType === 'subclass') return [{ key: 'overview', label: '概览' }, { key: 'info', label: '资料' }, { key: 'growth', label: '成长' }]
  return [{ key: 'overview', label: '概览' }, { key: 'info', label: '资料' }]
})
watch(() => v.value.key, () => { tab.value = 'overview' })
const parentView = (): OriginsView | null => {
  const x = v.value
  return x.kind === 'entry' && x.parent ? { kind: 'entry', key: `class:${x.parent.id}`, itemId: x.parent.id, itemType: 'class', name: x.parent.name, ref: x.parent.ref } : null
}
const compareBack = (): OriginsView | null => {
  const x = v.value
  return x.kind === 'compare' ? { kind: 'entry', key: `class:${x.classId}`, itemId: x.classId, itemType: 'class', name: x.name, ref: x.ref } : null
}
const chooseCompareRow = (row: { ref: EntryRef; name: string }): void => {
  const x = v.value
  if (x.kind === 'compare') requestChooseSubclass(x.classId, row.ref, row.name)
}
const choosePickRow = (row: { ref: EntryRef; name: string }): void => {
  const x = v.value
  if (x.kind === 'pick') requestChooseSubclass(x.classId, row.ref, row.name)
}
const currentClass = computed(() => {
  const x = v.value
  return x.kind === 'entry' && x.itemType === 'class' && person.sheet ? classBuilds(person.sheet).find((c) => c.id === x.itemId) : null
})
const abilityLabel = (key: string): string => String((person.glossary?.tables?.abilities as Record<string, string> | undefined)?.[key] ?? key)
/** 流程做完 / 返回：宽屏回到这一行的资料，窄屏退回列表。 */
const leave = (): void => { if (props.page) modal.done(); else emit('back') }
/** 去另一页（重新选）：宽屏换右边，窄屏在弹窗里翻一页。 */
function go(next: OriginsView): void {
  if (!props.page) { emit('go', next); return }
  modal.push({ key: `origins-page:${next.key}`, title: `${next.name} 重新选`, component: markRaw(OriginsDetailSelf), props: { view: next, page: true, onPickSubclass: props.onPickSubclass, onChooseSubclass: props.onChooseSubclass, onCompare: props.onCompare, onRedo: props.onRedo, onLevel: props.onLevel, onRemove: props.onRemove }, variant: 'dialog', width: 920, height: 720 })
}
// 降级：先在小窗里演练（官方真降一次再按存档退回），列出会收回什么
const preview = shallowRef<Awaited<ReturnType<typeof person.levelPreview>>>(null)
const previewing = ref(false)
onMounted(async () => {
  const x = v.value
  if (x.kind !== 'level' || x.to >= x.from) return
  previewing.value = true
  preview.value = await person.levelPreview(x.classId, x.to - x.from)
  previewing.value = false
})
async function down(): Promise<void> {
  if (v.value.kind !== 'level') return
  if (await person.level(`${v.value.name}降到 ${v.value.to} 级`, v.value.classId, v.value.to - v.value.from)) leave()
}
</script>

<template>
  <div class="od" data-testid="origins-detail">
    <template v-if="v.kind === 'pick'">
      <h3 class="od-title" data-testid="origins-pick-title">为{{ v.name }}（{{ v.level }} 级）选{{ v.subclassTitle }}</h3>
      <p class="od-parent"><button type="button" class="text-link" @click="go(v.back!)">{{ v.name }}</button> 的子职业；勾选后点「选这个子职业」，先看会去掉 / 会加上什么。</p>
      <OriginsSubclasses v-if="v.ref" :class-ref="v.ref" :class-name="v.name" :subclass-title="v.subclassTitle" :current="v.current" @choose="choosePickRow" />
    </template>
    <template v-else-if="v.kind === 'import'">
      <ImportAsk :entry-ref="v.ref" :name="v.name" :replace="v.replace" embedded back-text="取消更换" @back="leave" @done="leave" />
    </template>
    <template v-else-if="v.kind === 'remove'">
      <RemoveConfirm :item-id="v.itemId" :name="v.name" :type="v.type" embedded @back="leave" @done="leave" />
    </template>
    <template v-else-if="v.kind === 'compare'">
      <h3 class="od-title">比较{{ v.subclassTitle }}</h3>
      <p class="od-parent"><button type="button" class="text-link" @click="go(compareBack()!)">{{ v.name }}</button> 的子职业；最多勾 3 个。</p>
      <OriginsSubclasses v-if="v.ref" :class-ref="v.ref" :class-name="v.name" :subclass-title="v.subclassTitle" :current="v.current" @choose="chooseCompareRow" />
    </template>
    <template v-else-if="v.kind === 'level' && v.redo && v.ref">
      <p v-if="v.redo.top > v.to" class="od-hint" data-testid="origins-redo-note">只重选第 {{ v.to }} 级；第 {{ v.to + 1 }} 到 {{ v.redo.top }} 级按原来的选择原样升回。</p>
      <ImportAsk :key="v.key" :entry-ref="v.ref" :name="v.name" :level="v.to" :redo-level="{ classId: v.classId, level: v.to, top: v.redo.top }" embedded back-text="取消重新选" @back="leave" @done="leave" />
    </template>
    <template v-else-if="v.kind === 'entry'">
      <h3 class="od-title" data-testid="origins-detail-title">
        {{ v.name }}
        <small v-if="currentClass" class="od-parent">{{ currentClass.levels }} 级{{ currentClass.spellcasting ? ` · ${abilityLabel(currentClass.spellcasting.ability)} DC ${currentClass.spellcasting.dc}` : '' }}</small>
        <span v-if="currentClass" class="od-role" :data-original="currentClass.original || undefined">{{ currentClass.original ? '主职' : '兼职' }}</span>
        <small v-if="v.parent" class="od-parent">属于 <button type="button" class="text-link" @click="go(parentView()!)">{{ v.parent.name }} {{ v.parent.level }} 级</button></small>
      </h3>
      <p v-if="raceBase" class="od-parent" data-testid="origins-race-base">
        基础种族：<Term v-if="raceBase.ref" :label="`查看${raceBase.name}`" @open="openEntry(raceBase.ref, raceBase.name)">{{ raceBase.name }}</Term>
        <span v-else>{{ raceBase.name }}</span>
      </p>
      <div class="od-top-actions">
        <template v-if="v.itemType === 'class' && currentClass">
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="person.readOnly" data-testid="origins-level-up" @click="requestLevel(currentClass.id, 1)">升级</button>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="person.readOnly || currentClass.levels <= 1" data-testid="origins-level-down" @click="requestLevel(currentClass.id, -1)">降级</button>
        </template>
        <MoreMenu v-if="moreItems.length" label="更多操作" :items="moreItems" @select="onMore" />
      </div>
      <nav class="od-tabs" role="tablist" aria-label="条目资料">
        <button v-for="t in tabs" :key="t.key" type="button" role="tab" :aria-selected="tab === t.key" :data-testid="`origins-tab-${t.key}`" @click="tab = t.key">{{ t.label }}</button>
      </nav>
      <div v-if="tab === 'overview'" class="od-tabpane od-overview">
        <dl v-if="currentClass || v.itemType === 'subclass'" class="od-facts" data-testid="origins-overview-facts">
          <template v-if="currentClass">
            <dt>等级</dt><dd>{{ currentClass.levels }} 级</dd>
            <template v-if="currentClass.spellcasting"><dt>施法</dt><dd>{{ abilityLabel(currentClass.spellcasting.ability) }} DC {{ currentClass.spellcasting.dc }}</dd></template>
            <template v-if="currentClass.hitDice?.denomination"><dt>生命骰</dt><dd>剩 {{ currentClass.hitDice.value }}/{{ currentClass.hitDice.max }} {{ currentClass.hitDice.denomination }}</dd></template>
            <template v-if="currentClass.original"><dt>身份</dt><dd>原始职业</dd></template>
            <template v-if="currentClass.subclass"><dt>当前{{ currentClass.subclassTitle }}</dt><dd>{{ currentClass.subclass.name }}</dd></template>
          </template>
          <template v-else-if="v.itemType === 'subclass'">
            <dt>所属职业</dt><dd>{{ v.parent?.name ?? '未归属职业' }}</dd>
            <dt>所属等级</dt><dd>{{ v.parent?.level ?? 0 }} 级</dd>
            <template v-if="v.spellcasting"><dt>施法</dt><dd>{{ abilityLabel(v.spellcasting.ability) }} DC {{ v.spellcasting.dc }}</dd></template>
          </template>
        </dl>
        <template v-if="v.itemType === 'race' || v.itemType === 'background'">
          <h4 class="od-sub">它带来的</h4>
          <OriginsGrants v-if="v.itemId" :key="v.itemId" :item-id="v.itemId" :source="v.name" :origin-ref="v.ref" />
        </template>
        <p v-else-if="v.itemType === 'class'" class="od-hint">逐级实际选择和成长在“成长”里看；这里不重复铺一遍。</p>
      </div>
      <div v-else-if="tab === 'info'" class="od-tabpane">
        <component :is="CardPane" v-if="v.ref && lib.campaignLib" :key="v.key" :entry-ref="v.ref" :page-key="`origins:${v.key}`" body-only />
        <div v-else class="od-empty">
          <p>{{ v.name }} 是自定义条目，库里没有它的资料。</p>
          <button v-if="v.itemId" class="trpg-btn trpg-btn--small" type="button" :disabled="person.readOnly" @click="openFields(v.name, { itemId: v.itemId, path: 'system' }, { width: 680, itemName: v.name })">编辑</button>
        </div>
      </div>
      <div v-else-if="tab === 'growth'" class="od-tabpane">
        <LevelParts v-if="v.itemId" :item-ids="[v.itemId]" :class-id="v.itemType === 'class' ? v.itemId : undefined" :source="v.name" @redo="redoGrowth" />
      </div>
    </template>
    <template v-else-if="v.to > v.from && v.ref">
      <ImportAsk :key="v.key" :entry-ref="v.ref" :name="v.name" :level="v.to" embedded back-text="取消升级" @back="leave" @done="leave" />
    </template>
    <div v-else-if="v.to > v.from" class="od-empty"><p>{{ v.name }} 是自定义职业，库里没有它的成长资料，不能按作者升级。</p></div>
    <div v-else class="od-confirm" data-testid="origins-level-down">
      <h3>{{ v.name }}：{{ v.from }} 级改到 {{ v.to }} 级</h3>
      <p v-if="previewing" class="od-hint">正在算会收回什么…</p>
      <template v-else-if="preview">
        <p>会收回（官方退回第 {{ v.to + 1 }} 到 {{ v.from }} 级的成长）：</p>
        <ul class="od-removed" data-testid="origins-level-down-list">
          <li v-for="it in preview.removed" :key="it.id">{{ it.name }}</li>
          <li v-if="!preview.removed.length" class="od-hint">没有特性或物品会被收回</li>
        </ul>
        <p>生命上限 {{ preview.hp.from }} → {{ preview.hp.to }}，总等级 {{ preview.level.from }} → {{ preview.level.to }}</p>
      </template>
      <p v-else class="od-hint">没算出会收回什么；确认后由官方按成长记录退回，可以撤销。</p>
      <div class="od-actions">
        <button class="trpg-btn" type="button" @click="leave">取消</button>
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="person.readOnly" data-testid="origins-level-down-ok" @click="down">确认降到 {{ v.to }} 级</button>
      </div>
    </div>
  </div>
</template>
