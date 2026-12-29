<script setup lang="ts">
// 物品卡「活动」页签（驾驶员 12-06 批准方案 A）：这一件物品自己的动作 —— 列表 · ＋添加动作（先选类型）· 编辑（标识 / 激活 / 效果三页，字段由官方动作模型给）· 复制 · 收藏 · 删除。
// 改、加、删都经物品卡给的 commit（和卡里暂存的改动一起写一次、一条撤销）；动作的字段、类型清单、选项都是后端按官方给的，这里只摆控件。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { computed, ref, shallowRef } from 'vue'
import { usePersonStore } from '../../stores/person'
import type { SheetEdit } from '../../rules/kernel/frame/commands-sheet'
import type { ShownFieldInfo } from '../../rules/kernel/people'
import { askConfirm } from '../kit/confirm'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import FieldEditor from './FieldEditor.vue'
import { ACTIVITY_PAGES, ACTIVITY_SECTIONS, type ActivityPage } from './activity-spec'
import { openActionWorkflow } from '../workflow/entry'
import UseButton from './UseButton.vue'
import { activitiesShowOwnOne } from './use-button-text'

const props = defineProps<{ itemId: string; itemName: string; commit: (extra: SheetEdit[], label: string) => Promise<boolean> }>()
const emit = defineEmits<{ editing: [on: boolean] }>()
const person = usePersonStore()
const ro = computed(() => person.readOnly)
const item = computed<any>(() => ((person.sheet?.items ?? []) as any[]).find((i) => i.id === props.itemId) ?? null)
/** 动作的原始数据（编号 → 类型 / 名字…），和物品卡其余部分读同一份人物读数。 */
const raw = computed<Record<string, any>>(() => item.value?.system?.activities ?? {})
/** 官方按编号给的每条动作的显示名（走了中文出口）和时间 / 命中 / 豁免标签；官方自己的列表（itemContext.activities）滤掉了隐藏的、也不带编号，这里不用。 */
const shownById = computed(() => new Map(((person.sheet?.view?.base?.itemContext?.[props.itemId]?.allActivities ?? []) as any[]).map((r) => [String(r.id), r])))
/** 这件物品的全部动作，按官方排序。 */
const rows = computed<any[]>(() => Object.values(raw.value).sort((a: any, b: any) => (a.sort ?? 0) - (b.sort ?? 0)).map((a: any) => {
  const shown = shownById.value.get(String(a.id))
  return { id: String(a.id), name: shown?.name || '（未命名）', labels: shown?.labels ?? {}, hidden: !!shown?.hidden, canUse: shown?.canUse !== false, costs: shown?.costs ?? [], type: shown?.type ?? String(a.type ?? '') }
}))
function useAct(id: string): void {
  if (!person.id) return
  openActionWorkflow({ actorId: person.id, itemId: props.itemId, itemType: item.value?.type, itemDisplayName: props.itemName, activityId: id })
}
const view = ref<'list' | 'types' | 'edit'>('list')
const editId = ref<string | null>(null)
const page = ref<ActivityPage>('identity')
const editor = ref<InstanceType<typeof FieldEditor> | null>(null)
const types = ref<Array<{ value: string; label: any }>>([])
const busy = ref(false)
const draft = shallowRef<{ type: string; info: ShownFieldInfo; path: string } | null>(null)
const target = computed(() => ({ itemId: props.itemId, path: draft.value?.path ?? `system.activities.${editId.value}`, draftInfo: draft.value?.info }))
const editName = computed(() => String(draft.value ? types.value.find(t => t.value === draft.value?.type)?.label ?? '' : rows.value.find((r) => r.id === editId.value)?.name ?? ''))

const favId = (id: string): string => `.Item.${props.itemId}.Activity.${id}`
const favs = (): Array<{ type: string; id: string; sort?: number }> => (person.sheet?.system.favorites ?? []) as never
const isFav = (id: string): boolean => favs().some((f) => f.id === favId(id))
async function toggleFav(id: string, name: string): Promise<void> {
  const next = isFav(id) ? favs().filter((f) => f.id !== favId(id)) : [...favs(), { type: 'activity', id: favId(id), sort: (favs().length + 1) * 100000 }]
  await person.edit(isFav(id) ? `取消收藏${name}` : `收藏了${name}`, [{ kind: 'set', path: 'system.favorites', value: next }])
}

function go(to: 'list' | 'types' | 'edit', id: string | null = null): void {
  if (to !== 'edit' || id) draft.value = null
  view.value = to
  editId.value = id
  page.value = 'identity'
  emit('editing', to === 'edit')
}
async function openTypes(): Promise<void> {
  const info = await person.fields({ itemId: props.itemId, path: 'system.activities' })
  types.value = ((info?.activityTypes ?? []) as any[]).map((t) => ({ value: String(t.value), label: t.label }))
  go('types')
}
/** 先读内存草稿；离开不会写入。 */
async function create(type: string): Promise<void> {
  if (busy.value) return
  busy.value = true
  try {
    const info = await person.activityDraftFields(props.itemId, type)
    if (view.value !== 'types' || !info?.tree) return
    draft.value = { type, info, path: info.tree.path }
    go('edit')
  } finally { busy.value = false }
}
async function copy(id: string, name: string): Promise<void> {
  if (busy.value) return
  busy.value = true
  try { await props.commit([{ kind: 'activity', itemId: props.itemId, op: 'duplicate', id }], `复制了${props.itemName}的动作「${name}」`) } finally { busy.value = false }
}
async function remove(id: string, name: string): Promise<void> {
  if (!(await askConfirm({ title: '删除动作', message: `确定删除「${name}」？删除后可以用撤销找回。`, confirmLabel: '删除', danger: true }))) return
  if (busy.value) return
  busy.value = true
  try { await props.commit([{ kind: 'activity', itemId: props.itemId, op: 'delete', id }], `删除了${props.itemName}的动作「${name}」`) } finally { busy.value = false }
}
async function saveEdit(): Promise<void> {
  if (busy.value) return
  const edits = editor.value?.buildEdits() ?? []
  const current = draft.value
  if (current) {
    const data: Record<string, unknown> = {}
    const prefix = `${current.path}.`
    for (const edit of edits) {
      if (edit.kind !== 'item' || !edit.path.startsWith(prefix)) continue
      const keys = edit.path.slice(prefix.length).split('.')
      const key = keys.pop()!
      const parent = keys.reduce<Record<string, unknown>>((node, part) => (node[part] ??= {}) as Record<string, unknown>, data)
      parent[key] = edit.value
    }
    busy.value = true
    try { if (await props.commit([{ kind: 'activity', itemId: props.itemId, op: 'create', type: current.type, data }], `给${props.itemName}添加了动作`)) go('list') } finally { busy.value = false }
    return
  }
  if (!edits.length) { go('list'); return }
  busy.value = true
  try { if (await props.commit(edits, `调整了${props.itemName}的动作「${editName.value}」`)) go('list') } finally { busy.value = false }
}
const menu = (id: string) => [{ key: `edit:${id}`, label: '编辑', disabled: ro.value }, { key: `copy:${id}`, label: '复制一份', disabled: ro.value }, { key: `remove:${id}`, label: '删除', danger: true, disabled: ro.value }]
function onMenu(id: string, name: string, key: string): void {
  const [op] = key.split(':')
  if (op === 'edit') go('edit', id)
  else if (op === 'copy') void copy(id, name)
  else void remove(id, name)
}
const plain = (v: unknown): string => String(v ?? '')
</script>

<template>
  <div class="ia" data-testid="ic-acts">
    <template v-if="view === 'list'">
      <div v-if="rows.length" class="ia-bar">
        <span class="ia-count">{{ rows.length }} 个动作</span>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="ia-add" @click="openTypes"><Icon name="plus" :size="14" />添加动作</button>
      </div>
      <ul v-if="rows.length" class="ic-acts">
        <li v-for="a in rows" :key="a.id" :data-act="a.id">
          <button class="ic-act-name ia-open" type="button" :aria-label="`编辑动作${plain(a.name)}`" :disabled="ro" data-testid="ia-open" @click="go('edit', a.id)"><b>{{ a.name }}</b><small v-if="a.labels?.activation">{{ a.labels.activation }}</small><small v-if="a.labels?.toHit">命中 {{ a.labels.toHit }}</small><small v-if="a.labels?.save">{{ a.labels.save }}</small><small v-if="a.hidden">（现在不可用）</small></button>
          <UseButton v-if="!a.hidden && a.canUse" :verb="item?.type === 'spell' ? '施' : '用'" :name="plain(a.name)" :costs="a.costs" :recovery="person.sheet?.view?.base?.itemContext?.[props.itemId]?.recovery ?? []" :show-own-one="activitiesShowOwnOne(rows)" :disabled="ro" data-testid="ia-use" @click.stop="useAct(a.id)" />
          <button class="dt-act" type="button" :data-on="isFav(a.id) || undefined" :aria-pressed="isFav(a.id)" :aria-label="isFav(a.id) ? `取消收藏动作${plain(a.name)}` : `收藏动作${plain(a.name)}`" :title="isFav(a.id) ? '已收藏到侧栏（点了取消）' : '收藏到侧栏'" :disabled="ro" data-testid="ia-fav" @click="toggleFav(a.id, plain(a.name))"><Icon :name="isFav(a.id) ? 'star-fill' : 'star'" :size="15" /></button>
          <MoreMenu :label="`动作${plain(a.name)}`" :items="menu(a.id)" testid="ia-menu" @select="onMenu(a.id, plain(a.name), $event)" />
        </li>
      </ul>
      <div v-else class="ia-empty">
        <p class="ps-drawer-note">这件物品没有动作。</p>
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="ro" data-testid="ia-add" @click="openTypes"><Icon name="plus" :size="14" />添加动作</button>
      </div>
    </template>

    <template v-else-if="view === 'types'">
      <div class="ia-bar"><button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ia-back" @click="go('list')">‹ 返回</button><span class="ia-count">选一种动作类型</span></div>
      <ul class="ia-types" data-testid="ia-types">
        <li v-for="t in types" :key="t.value">
          <button class="ia-type" type="button" :disabled="ro || busy" :data-type="t.value" data-testid="ia-type" @click="create(t.value)"><span>{{ t.label }}</span></button>
        </li>
      </ul>
    </template>

    <template v-else>
      <div class="ia-bar"><button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ia-back" @click="go('list')">‹ 返回</button><span class="ia-count" data-testid="ia-title">{{ itemName }} › {{ editName }}</span></div>
      <div class="ic-tabs ia-pages" role="tablist" aria-label="动作内容">
        <button v-for="p in ACTIVITY_PAGES" :key="p.key" type="button" role="tab" class="ic-tab" :aria-selected="page === p.key" :data-testid="`ia-page-${p.key}`" @click="page = p.key">{{ p.label }}</button>
      </div>
      <FieldEditor :key="target.path" ref="editor" embedded :target="target" :title="editName" :sections="ACTIVITY_SECTIONS" :page="page" hide-parts />
      <div class="ia-foot">
        <small v-if="editor?.pending" class="pf-count">改了 {{ editor.pending }} 处</small>
        <button class="trpg-btn" type="button" @click="go('list')">返回（不保存）</button>
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="ro || busy" data-testid="ia-save" @click="saveEdit">{{ busy ? '正在保存…' : '保存这个动作' }}</button>
      </div>
    </template>
  </div>
</template>
