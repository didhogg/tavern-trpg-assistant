<script setup lang="ts">
// 职业与出身单元（驾驶员 11-25：页头框 ✎ → 这个弹窗）。宽屏左右两栏：左边这个人的职业 / 子职业 / 种族 / 背景行，右边选中那一行的资料，
// 改等级时右边走升级问答 / 降级确认；窄屏左边列表，点一行在同一个弹窗里翻到那一页（左上返回）。
// 加职业 / 兼职 / 选子职业 / 换种族背景 = 统一资料库页（左库右资料），在本弹窗里翻页。
import { computed, markRaw, ref, watch } from 'vue'
import type { EntryRef } from '../../library/scopes'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useUiStore } from '../../stores/ui'
import { useToastStore } from '../../stores/toast'
import BuildRows from './BuildRows.vue'
import OriginsDetail, { type OriginsView } from './OriginsDetail.vue'
import { background, species } from './view'
import { classBuilds, originId, type ClassBuild } from './view-tabs'
import { sameRef } from '../libview/usePickList'
import { openFields, openPick } from './edit-open'
import type { BuildAction } from './BuildRows.vue'

/** start：打开时选中哪一行（class:编号 / race / background），或直接进某个职业的改等级流程。 */
const props = defineProps<{ start?: string; level?: { classId: string; delta: number } }>()
const person = usePersonStore()
const modal = useModalStore()
const ui = useUiStore()
const toast = useToastStore()
const wide = computed(() => ui.layout === 'wide')
const s = computed(() => person.sheet!)
const cls = computed(() => classBuilds(s.value))

/** 一行对应的资料（名字、库条目、人物身上的编号）。 */
function entryOf(key: string): OriginsView | null {
  if (key.startsWith('class:')) {
    const c = cls.value.find((x) => x.id === key.slice(6))
    return c ? { kind: 'entry', key, itemId: c.id, itemType: 'class', name: c.name, ref: (c.ref ?? null) as EntryRef | null } : null
  }
  if (key.startsWith('sub:')) {
    const c = cls.value.find((x) => x.subclass?.id === key.slice(4))
    return c?.subclass ? { kind: 'entry', key, itemId: c.subclass.id, itemType: 'subclass', name: c.subclass.name, ref: (c.subclass.ref ?? null) as EntryRef | null, parent: { id: c.id, name: c.name, level: c.levels, ref: (c.ref ?? null) as EntryRef | null } } : null
  }
  if (key === 'race' || key === 'background') {
    const row = key === 'race' ? species(s.value) : background(s.value)
    return row ? { kind: 'entry', key, itemId: originId(s.value, key), itemType: key, name: row.name, ref: (row.ref ?? null) as EntryRef | null } : null
  }
  return null
}
const firstKey = (): string | null => (cls.value[0] ? `class:${cls.value[0].id}` : species(s.value) ? 'race' : background(s.value) ? 'background' : null)
const levelView = (c: ClassBuild, delta: number): OriginsView => ({ kind: 'level', key: `level:${c.id}:${c.levels + delta}`, classId: c.id, name: c.name, ref: (c.ref ?? null) as EntryRef | null, from: c.levels, to: c.levels + delta })
const redoLevelView = (c: ClassBuild, level: number): OriginsView => ({ kind: 'level', key: `redo:${c.id}:${level}`, classId: c.id, name: c.name, ref: (c.ref ?? null) as EntryRef | null, from: level, to: level, redo: { top: c.levels } })

const current = ref<OriginsView | null>(null)
const listSeq = ref(0)
function show(v: OriginsView | null): void {
  if (!v) return
  listSeq.value++
  if (wide.value) { current.value = v; return }
  const page = { key: `origins-page:${v.key}`, title: v.kind === 'level' ? (v.redo ? `${v.name} ${v.to} 级 重新选` : `${v.name}改到 ${v.to} 级`) : v.name, component: markRaw(OriginsDetail), props: { view: v, page: true, onPickSubclass: pickSubclass, onChooseSubclass: chooseSubclass, onCompare: compareSubclass, onRedo: redoLevelById, onLevel: changeLevelById, onRemove: confirmRemove, onChange: changeOrigin, onPrimary: setPrimary }, variant: 'dialog' as const, width: 920, height: 720 }
  // 子职业作者导入代替选子职业那一页，返回仍回职业详情，不再多一层「选子职业」。
  if (v.kind === 'import' && modal.depth > 1) modal.replace(page)
  else modal.push(page)
}
function pick(key: string): void { show(entryOf(key)) }
function changeLevel(c: ClassBuild, delta: number): void { show(levelView(c, delta)) }
function pickSubclass(classId: string): void {
  const c = cls.value.find((x) => x.id === classId)
  if (!c) return
  if (!c.ref) { toast.error(`${c.name}在本战役库里没有资料，列不出它的${c.subclassTitle}`); return }
  show({ kind: 'pick', key: `pick:${c.id}`, classId: c.id, name: c.name, level: c.levels, ref: c.ref as EntryRef, subclassTitle: c.subclassTitle, current: c.subclass ? { id: c.subclass.id, name: c.subclass.name } : null, back: entryOf(`class:${c.id}`) ?? current.value ?? undefined })
}
/** 子职业比较表里直接点了某一条：跳过选条目列表，直接进作者导入；旧子职业的收回预览由 ImportAsk 显示。 */
function chooseSubclass(classId: string, ref: EntryRef, name: string): void {
  const c = cls.value.find((x) => x.id === classId)
  if (!c || c.subclass?.name === name) return
  show({ kind: 'import', key: `import:${c.id}:${ref.hash}`, name, ref, replace: c.subclass ? { id: c.subclass.id, name: c.subclass.name } : undefined, back: entryOf(`class:${c.id}`) ?? current.value ?? undefined })
}
function compareSubclass(classId: string): void {
  const c = cls.value.find((x) => x.id === classId)
  if (!c?.ref) return
  show({ kind: 'compare', key: `compare:${c.id}`, classId: c.id, name: c.name, ref: c.ref as EntryRef, subclassTitle: c.subclassTitle, current: c.subclass ? { id: c.subclass.id, name: c.subclass.name } : null })
}
function changeLevelById(classId: string, delta: number): void {
  const c = cls.value.find((x) => x.id === classId)
  if (c) changeLevel(c, delta)
}
function redoLevelById(classId: string, level: number): void {
  const c = cls.value.find((x) => x.id === classId)
  if (c) show(redoLevelView(c, level))
}
function confirmRemove(itemId: string, name: string, type: string): void {
  const back = current.value && current.value.kind !== 'remove' ? current.value : undefined
  show({ kind: 'remove', key: `remove:${itemId}`, itemId, name, type, back })
}
/** 回到这个职业 / 这一行的资料（升级做完、取消、降级做完）。 */
function back(): void {
  const v = current.value
  if (!v) return
  listSeq.value++
  current.value = v.kind === 'level' ? entryOf(`class:${v.classId}`) ?? entryOf(firstKey() ?? '') : v.kind === 'pick' || v.kind === 'import' || v.kind === 'remove' ? (v.back ?? entryOf(firstKey() ?? '')) : v
}

// 打开时：指定的改等级流程 > 指定的行 > 第一行（宽屏右边不空着）
const startClass = props.level ? cls.value.find((c) => c.id === props.level!.classId) : undefined
if (startClass && props.level) show(levelView(startClass, props.level.delta))
else if (wide.value) current.value = entryOf(props.start ?? firstKey() ?? '')
// 人物变了（加了职业、换了种族、删了一行）：选中的行不在了就换到第一行，名字跟着更新
watch(() => person.sheet?.levels, levels => { if (levels === undefined) void person.loadLevels() }, { immediate: true })
watch(() => person.sheet, () => {
  const v = current.value
  if (!wide.value || v?.kind === 'level' || v?.kind === 'pick' || v?.kind === 'import' || v?.kind === 'remove' || v?.kind === 'compare') return
  current.value = (v && entryOf(v.key)) ?? entryOf(firstKey() ?? '')
})
function changeOrigin(kind: 'class' | 'subclass' | 'race' | 'background', id: string, name: string): void {
  if (kind === 'class') { openPick('classes', { id, name }); return }
  if (kind === 'race') { openPick('races', { id, name }); return }
  if (kind === 'background') { openPick('backgrounds', { id, name }); return }
}
function setPrimary(classId: string): void {
  const c = cls.value.find((x) => x.id === classId)
  if (c) void person.edit(`把${c.name}设为主职业`, [{ kind: 'set', path: 'system.details.originalClass', value: c.id }])
}
/** 左列只发动作，所有入口在这里落到同一套右栏流程。 */
function onBuildAction(a: BuildAction): void {
  if (a.action === 'view') { show(entryOf(a.kind === 'class' && a.id ? `class:${a.id}` : a.kind === 'subclass' && a.id ? `sub:${a.id}` : a.kind === 'race' ? 'race' : a.kind === 'background' ? 'background' : '')); return }
  if (a.action === 'edit' && a.id) { openFields(a.name ?? '', { itemId: a.id, path: 'system' }, { width: 680, itemName: a.name }); return }
  if (a.action === 'change-class' && a.id) { openPick('classes', { id: a.id, name: a.name ?? '' }); return }
  if (a.action === 'primary-class' && a.id) { const c = cls.value.find((x) => x.id === a.id); if (c) void person.edit(`把${c.name}设为主职业`, [{ kind: 'set', path: 'system.details.originalClass', value: c.id }]); return }
  if (a.action === 'remove' && a.id) { confirmRemove(a.id, a.name ?? '', a.type ?? a.kind ?? 'item'); return }
  if (a.action === 'original' && a.id) { const c = cls.value.find((x) => x.id === a.id); if (c) void person.edit(`把${c.name}设为原始职业`, [{ kind: 'set', path: 'system.details.originalClass', value: c.id }]); return }
  if (a.action === 'choose-subclass' || a.action === 'change-subclass') { if (a.kind === 'orphan') { openPick('subclasses'); return } if (a.classId ?? a.id) pickSubclass(a.classId ?? a.id!); return }
  if (a.action === 'change-origin' && a.id) { openPick(a.kind === 'race' ? 'races' : 'backgrounds', { id: a.id, name: a.name ?? '' }); return }
  if (a.action === 'multiclass') { openPick('classes', undefined, (_item, ref) => !cls.value.some((c) => sameRef(c.ref as EntryRef, ref)), '兼职：加一个新职业（从 1 级开始）'); return }
  if (a.action === 'add-class') { openPick('classes'); return }
  if (a.action === 'add-race') { openPick('races'); return }
  if (a.action === 'add-background') { openPick('backgrounds') }
}
const selected = computed(() => {
  const v = current.value
  if (!v) return null
  if (v.kind === 'entry') return v.key
  if (v.kind === 'remove') return null
  if (v.kind === 'import') return v.back?.kind === 'entry' ? v.back.key : null
  return `class:${v.classId}`
})
</script>

<template>
  <div class="od-wrap" :data-wide="wide || undefined" data-testid="origins-dialog">
    <div class="od-list"><BuildRows :key="listSeq" :selected="selected" @pick="pick" @level="changeLevel" @action="onBuildAction" /></div>
    <div v-if="wide" class="od-side">
      <OriginsDetail v-if="current" :key="current.key" :view="current" @back="back" @go="show" @pick-subclass="pickSubclass" @choose-subclass="chooseSubclass" @compare="compareSubclass" @redo="redoLevelById" @level="changeLevelById" @remove="confirmRemove" @change="changeOrigin" @primary="setPrimary" />
      <p v-else class="od-hint">先在左边选职业、种族或背景。</p>
    </div>
  </div>
</template>
