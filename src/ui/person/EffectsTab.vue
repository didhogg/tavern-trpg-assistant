<script setup lang="ts">
// 效果页（照 Tidy5e tabs/ActorEffectsTab.svelte；12-08 重做：效果表换成背包 / 法术 / 特性同一套公共表格 DocTable）：
//   顶上唯一的 ＋ 添加（状态与效果窗口）；下面四块都能折叠：当前状态（和页头同一个状态栏，换行全列）、临时效果、被动效果、未生效
//   （列 来源 · 持续；行 开关 · 📖 展开看改动和说明 · ⋯ 看来源 / 启用停用 / 编辑 / 收藏 / 复制 / 删除）。
// 写入经人物 store（可撤销），界面不算规则。
/* eslint-disable @typescript-eslint/no-explicit-any -- 人物效果数据没有类型声明 */
import { computed, onMounted, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'
import StatusBar from './StatusBar.vue'
import { openEffectEditor } from './effect-open'
import { openStatusPicker } from './status-open'
import { useStatusRows } from './use-status-rows'
import DocTable from './table/DocTable.vue'
import TableBar from './table/TableBar.vue'
import type { DocGroup, DocRow } from './table/rows'
import { shownName, shownRef } from './table/rows'
import { openEntry } from '../libview/open'
import { openFields } from './edit-open'
import { effectGroups, type EffectRow } from './view-tabs'
import { changeLine, effectTargets } from './effect-targets'
import type { ShownFieldInfo } from '../../rules/kernel/people'

const person = usePersonStore()
const status = useStatusRows()
const statusOpen = ref(true)
const ro = computed(() => person.readOnly)
const query = ref('')
const expand = ref<boolean | null>(null)
const effects = computed<any[]>(() => (person.sheet?.effects ?? []) as any[])
const raw = (e: { id: string }): any => effects.value.find((x) => x.id === e.id) ?? {}
const isConc = (e: EffectRow): boolean => (raw(e).statuses ?? []).includes('concentrating')
const at = (e: EffectRow) => (e.parentId ? { itemId: e.parentId } : {})

// ---- 展开里要显示的「这条效果改什么」：字段名取官方（和新建弹窗同一份名字表）----
const info = ref<ShownFieldInfo | null>(null)
onMounted(async () => { try { info.value = await person.fields({ path: 'system' }) } catch (e) { console.warn('[trpg-assistant] 效果字段名没取到', e) } })
const targets = computed(() => effectTargets(info.value?.tree, person.glossary, effects.value.flatMap((e) => ((e.changes ?? []) as any[]).map((c) => String(c.key ?? '')))))
const modes = computed(() => (info.value?.modes ?? []).map((m) => ({ value: String(m.value), label: String(m.label) })))
const plain = (html: unknown): string => String(html ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim()
function describe(e: EffectRow): string {
  const r = raw(e)
  const changes = ((r.changes ?? []) as any[]).map((c) => `· ${changeLine({ key: String(c.key ?? ''), mode: String(c.type ?? 'add'), value: String(c.value ?? '') }, targets.value, modes.value)}`)
  const text = plain(r.description)
  const statuses = ((r.statuses ?? []) as string[]).filter((s) => s !== 'concentrating')
  const status = statuses.length ? [`带来状态：${statuses.map((s) => String(person.glossary?.statuses.find((x) => x.id === s)?.name ?? s)).join('、')}`] : []
  return [...(text ? [text] : []), ...(changes.length ? ['改动：', ...changes] : ['这条效果没有改动，只是一个记录。']), ...status].join('\n')
}

// ---- 效果表：官方分组 → 公共表格的分组 / 行 ----
const EMPTY: Record<string, string> = {
  temporary: '没有临时效果。点右上角的「添加」加状态、疾病或自己写一条。',
  passive: '没有被动效果。装备、种族带来的会出现在这里。',
  inactive: '没有停用或被压制的效果。',
}
const match = (e: EffectRow): boolean => { const n = query.value.trim().toLowerCase(); return !n || e.name.toLowerCase().includes(n) || e.source.toLowerCase().includes(n) }
const rowOf = (e: EffectRow): DocRow => ({
  id: e.id, name: e.name, subtitle: raw(e).suppressed ? '被规则压制，现在不生效' : '', type: 'effect', source: e.source || '手动', description: describe(e),
  item: { system: {} }, labels: {}, ctx: { duration: e.duration }, children: [],
})
const groups = computed<DocGroup[]>(() => person.sheet
  ? effectGroups(person.sheet).map((g) => ({ key: g.key, label: g.label, type: null, slot: null, pips: [], usesSlots: false, dataset: { info: g.info }, rows: g.rows.filter(match).map(rowOf) }))
  : [])
const rows = computed(() => new Map((person.sheet ? effectGroups(person.sheet) : []).flatMap((g) => g.rows).map((e) => [e.id, e])))
/** 装备、种族带着的被动效果：这里是锁（点了看来源），要停用走 ⋯。 */
const carried = computed(() => new Set(person.sheet ? effectGroups(person.sheet).find((g) => g.key === 'passive')!.rows.filter((e) => e.parentId).map((e) => e.id) : []))
function seeSource(e: EffectRow): void {
  const ref = shownRef(person.sheet!, e.parentId!), name = shownName(person.sheet!, e.parentId!)
  if (ref) openEntry(ref as never, name)
  else openFields(name, { itemId: e.parentId!, path: 'system' }, { width: 680, itemName: name })
}
const emptyText = (g: DocGroup): string => query.value.trim() ? '没有符合搜索的效果。' : EMPTY[g.key] ?? String(g.dataset?.info ?? '')
watch(expand, (v) => { if (v !== null) statusOpen.value = v })
const add = (): void => { if (person.id) openStatusPicker(person.id) }

const toggleEffect = (e: EffectRow, on: boolean): void => { void person.edit(`${on ? '启用' : '停用'}效果「${e.name}」`, [{ kind: 'effect', effectId: e.id, ...at(e), path: 'disabled', value: !on }]) }
const breakConc = (e: EffectRow): void => { void person.edit('打断专注', [{ kind: 'effectDelete', effectId: e.id, ...at(e) }]) }
/** 官方收藏里效果的编号写法（.ActiveEffect.编号，挂在物品上 = .Item.物品.ActiveEffect.编号）。 */
const favId = (e: EffectRow): string => e.parentId ? `.Item.${e.parentId}.ActiveEffect.${e.id}` : `.ActiveEffect.${e.id}`
const favs = computed<Array<{ type: string; id: string; sort?: number }>>(() => (person.sheet?.system.favorites ?? []) as never)
const isFav = (e: EffectRow): boolean => favs.value.some((f) => f.id === favId(e))
const menu = (r: DocRow) => {
  const e = rows.value.get(r.id)
  if (!e) return []
  return [
    ...(e.parentId ? [{ key: 'source', label: `看来源：${shownName(person.sheet!, e.parentId)}` }] : []),
    isConc(e) ? { key: 'conc', label: '打断专注', disabled: ro.value } : { key: 'toggle', label: e.disabled ? '启用' : '停用', disabled: ro.value || !e.toggleable },
    { key: 'edit', label: '编辑', disabled: ro.value },
    { key: 'fav', label: isFav(e) ? '取消收藏' : '收藏到侧栏', disabled: ro.value },
    { key: 'dup', label: '复制一份', disabled: ro.value },
    { key: 'remove', label: '删除', danger: true, disabled: ro.value },
  ]
}
function onMenu(r: DocRow, key: string): void {
  const e = rows.value.get(r.id)
  if (!e) return
  const x = raw(e)
  if (key === 'source' && e.parentId) seeSource(e)
  else if (key === 'conc') breakConc(e)
  else if (key === 'toggle') toggleEffect(e, e.disabled)
  else if (key === 'edit') openEffectEditor(`编辑效果「${e.name}」`, { effectId: e.id, itemId: e.parentId })
  else if (key === 'fav') {
    const next = isFav(e) ? favs.value.filter((f) => f.id !== favId(e)) : [...favs.value, { type: 'effect', id: favId(e), sort: (favs.value.length + 1) * 100000 }]
    void person.edit(isFav(e) ? `取消收藏${e.name}` : `收藏了${e.name}`, [{ kind: 'set', path: 'system.favorites', value: next }])
  }
  else if (key === 'dup') void person.edit(`复制了效果「${e.name}」`, [{ kind: 'effectCreate', ...at(e), data: { name: `${e.name}（副本）`, img: x.img, system: { changes: x.changes ?? [] }, disabled: !!x.disabled, duration: x.durationSource ?? {}, statuses: (x.statuses ?? []).filter((s: string) => s !== 'concentrating'), flags: { 'tavern-trpg': { manual: true } } } }])
  else if (key === 'remove') void person.edit(`删除了效果「${e.name}」`, [{ kind: 'effectDelete', effectId: e.id, ...at(e) }])
}
</script>

<template>
  <div class="ps-effects" data-testid="ps-effects">
    <div class="ps-eff-head">
      <b>效果</b>
      <button class="trpg-btn trpg-btn--primary trpg-btn--small" type="button" :disabled="ro || !person.glossary" data-testid="ps-eff-add-status" @click="add"><Icon name="plus" :size="14" />添加</button>
    </div>
    <TableBar v-model:query="query" v-model:expand="expand" :controls="null" placeholder="搜效果（名字、来源）" testid="ps-eff" />
    <section class="dt-grp" :data-collapsed="!statusOpen || undefined" data-testid="ps-eff-now">
      <header class="dt-head"><button type="button" class="dt-fold" :aria-expanded="statusOpen" data-testid="ps-eff-now-fold" @click="statusOpen = !statusOpen"><Icon name="caret-right" :size="12" /><b>当前状态</b><small>{{ status.rows.value.length }}</small></button></header>
      <StatusBar v-if="statusOpen" wrap :rows="status.rows.value.filter((r) => !query.trim() || r.name.includes(query.trim()))" :readonly="ro" :busy="status.busy.value" @dismiss="status.dismiss" @level="status.level" @see="status.see" />
    </section>
    <DocTable
      domain="effect" :groups="groups" :expand="expand" testid="ps-eff" tab="effects"
      :row-menu="menu" :empty="emptyText" @row-menu="onMenu">
      <template #toggle="{ row }">
        <template v-if="rows.get(row.id)">
          <button v-if="isConc(rows.get(row.id)!)" class="dt-act" type="button" data-on aria-label="打断专注" title="专注中（点了打断专注）" :disabled="ro" @click="breakConc(rows.get(row.id)!)"><Icon name="sparkle" :size="15" /></button>
          <button v-else-if="carried.has(row.id)" class="dt-act" type="button" :aria-label="`${row.name}是东西带着的，看来源`" title="装备、种族带着的；点了看来源，停用在 ⋯ 里" data-testid="ps-eff-lock" @click="seeSource(rows.get(row.id)!)"><Icon name="lock" :size="15" /></button>
          <Switch v-else :model-value="!rows.get(row.id)!.disabled" :label="`${row.name}生效`" :disabled="ro || !rows.get(row.id)!.toggleable" @update:model-value="(v: boolean) => toggleEffect(rows.get(row.id)!, v)" />
        </template>
      </template>
    </DocTable>
  </div>
</template>
