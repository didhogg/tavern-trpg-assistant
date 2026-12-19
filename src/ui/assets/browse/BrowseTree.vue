<script setup lang="ts">
// 素材左栏（设计 §R3–§R5，和地图左栏同一套样式 mn-tree__*）：上段固定视图 + 下段分类树（任意层可展开 / 收起，选中唯一，展开和选中分开）。
//   管理页多出 分类 [＋][⋯]、行尾 [⋯]、拖动整理；选择器只有浏览（同一棵树、同一套点法），没有改动类入口。
import { computed, ref } from 'vue'
import type { CatalogNode, ViewId } from '../../../core/assets/catalog'
import { parseNode } from '../../../core/assets/catalog/path'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import { beginDrag, dragState, endDrag } from './drag-state'
import type { Browse, TreeRowModel } from './use-browse'

const props = defineProps<{
  b: Browse
  /** 管理页：有 [＋] [⋯]、行尾菜单、拖动整理。 */
  manage?: boolean
  /** 本战役在用这一行要不要有（调用方给了战役在用才有）。 */
  campaign?: boolean
  /** 本图自带这一行要不要有（调用方给了本图自带、并且有图标才有）。 */
  own?: boolean
  readOnly?: boolean
  menuOf?: (n: CatalogNode) => MenuItem[]
  headMenu?: MenuItem[]
}>()
const emit = defineEmits<{
  newCategory: []; menu: [key: string, node: CatalogNode]; headMenu: [key: string]
  dropCategory: [src: string, target: string, zone: 'before' | 'into' | 'after']
  dropCards: [keys: string[], target: string]
  picked: []
}>()
const b = props.b
const INDENT_CAP = 4
const rowStyle = (depth: number) => ({ paddingLeft: `calc(var(--mn-gut, 14px) + ${4 + Math.min(depth, INDENT_CAP) * 12}px)`, '--mn-line-x': `calc(var(--mn-gut, 14px) + ${4 + Math.min(depth, INDENT_CAP) * 12 + 16}px)` })
const views = computed(() => [
  { id: 'all' as ViewId, label: '全部', icon: null as string | null, count: b.quick.value.all, show: true },
  { id: 'recent' as ViewId, label: '最近用过', icon: 'clock' as string | null, count: b.quick.value.recent, show: true },
  { id: 'campaign' as ViewId, label: '本战役在用', icon: 'bookmark' as string | null, count: b.quick.value.campaign, show: !!props.campaign },
  { id: 'own' as ViewId, label: '本图自带', icon: 'map-trifold' as string | null, count: b.quick.value.own, show: !!props.own && b.quick.value.own > 0 },
  { id: 'unreachable' as ViewId, label: '读不到的在线素材', icon: 'warning' as string | null, count: b.quick.value.unreachable, show: b.quick.value.unreachable > 0 },
].filter((v) => v.show))
const isViewSel = (v: ViewId): boolean => b.sel.value.kind === 'view' && b.sel.value.view === v
/** 当前选中节点的上级链（名字加粗，不加小圆点；完整路径在右边面包屑里）。 */
const upIds = computed(() => { const s = new Set<string>(); let c = b.selNode.value; while (c?.parent) { s.add(c.parent); c = b.byId.value.get(c.parent) ?? null } return s })
const isSel = (r: TreeRowModel): boolean => b.sel.value.kind === 'node' && b.sel.value.id === r.node.id
const pathTip = (r: TreeRowModel): string => { const out: string[] = []; let c: CatalogNode | undefined = r.node; while (c) { out.unshift(c.label); c = c.parent ? b.byId.value.get(c.parent) : undefined } return out.join(' › ') }
const draggable = (r: TreeRowModel): boolean => !!props.manage && !props.readOnly && r.node.kind === 'category' && !b.treeFilter.value.trim()

// ───────── 拖动 ─────────
const hint = ref<{ id: string; zone: 'before' | 'into' | 'after'; ok: boolean; text: string } | null>(null)
const useOf = (id: string): string => parseNode(id).use ?? ''
function zoneOf(e: DragEvent, el: HTMLElement): 'before' | 'into' | 'after' {
  const r = el.getBoundingClientRect(); const y = (e.clientY - r.top) / Math.max(1, r.height)
  return y < 0.25 ? 'before' : y > 0.75 ? 'after' : 'into'
}
function onDragStart(e: DragEvent, r: TreeRowModel): void {
  if (!draggable(r) || !e.dataTransfer) { e.preventDefault(); return }
  e.dataTransfer.setData('text/plain', r.node.label); e.dataTransfer.effectAllowed = 'move'
  beginDrag('category', [r.node.id], useOf(r.node.id))
}
function onDragOver(e: DragEvent, r: TreeRowModel): void {
  if (dragState.kind === 'none' || props.readOnly) return
  const el = e.currentTarget as HTMLElement
  const target = r.node
  if (dragState.kind === 'cards') {
    const ok = target.kind === 'category' || target.kind === 'uncategorized' || target.kind === 'use'
    hint.value = { id: target.id, zone: 'into', ok, text: ok ? `放进「${target.label}」` : '这里不能放素材' }
    if (ok) { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'move' }
    return
  }
  // 拖分类
  const src = dragState.ids[0]!
  let ok = target.kind === 'category' && target.id !== src
  let text = ''
  const z = zoneOf(e, el)
  if (target.kind !== 'category') { ok = false; text = target.kind === 'use' || target.kind === 'unset' || target.kind === 'uncategorized' ? '这里不能放分类' : '这里不能放分类' }
  else if (useOf(target.id) !== dragState.use) { ok = false; text = '分类不能换用途' }
  else if (b.treeFilter.value.trim() && z !== 'into') { ok = false; text = '筛选时不能调整顺序，清空后再拖' }
  else if (b.treeSort.value === 'name' && z !== 'into') { ok = false; text = '按名称排列中，只能放进分类里' }
  else {
    // 不能放进自己或自己的后代里
    let c: CatalogNode | undefined = target
    while (c) { if (c.id === src) { ok = false; text = '不能放进自己里面'; break } c = c.parent ? b.byId.value.get(c.parent) : undefined }
    if (ok) text = z === 'into' ? `放进「${target.label}」里面` : z === 'before' ? `放在「${target.label}」之前` : `放在「${target.label}」之后`
  }
  hint.value = { id: target.id, zone: z, ok, text }
  if (ok) { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'move' }
}
function onDrop(e: DragEvent, r: TreeRowModel): void {
  const h = hint.value
  hint.value = null
  if (!h?.ok) { endDrag(); return }
  e.preventDefault()
  if (dragState.kind === 'cards') emit('dropCards', [...dragState.ids], r.node.id)
  else if (dragState.kind === 'category') emit('dropCategory', dragState.ids[0]!, r.node.id, h.zone)
  endDrag()
}
const onDragEnd = (): void => { hint.value = null; endDrag() }
const dropClass = (r: TreeRowModel): string => (hint.value?.id === r.node.id && hint.value.ok ? `is-drop-${hint.value.zone}` : '')

function pick(r: TreeRowModel): void {
  b.selectNode(r.node.id)
  emit('picked')
}
function pickView(v: ViewId): void { b.selectView(v); emit('picked') }
function onTog(r: TreeRowModel): void { if (!b.treeFilter.value.trim()) b.toggle(r.node.id) }
</script>

<template>
  <div class="as-rail" data-testid="asset-rail" @dragend="onDragEnd" @keydown.esc="onDragEnd">
    <div class="as-rail__quick" role="tree" aria-label="看全与快捷" data-testid="asset-quick">
      <div v-for="v in views" :key="v.id" class="mn-tree__row as-rail__view" :class="{ 'is-cur': isViewSel(v.id) }" role="treeitem" :aria-selected="isViewSel(v.id)" :data-testid="`asset-view-${v.id}`" :style="{ paddingLeft: 'calc(var(--mn-gut, 14px) + 4px)' }">
        <button class="mn-tree__main" type="button" :aria-current="isViewSel(v.id) ? 'true' : undefined" @click="pickView(v.id)">
          <Icon v-if="v.icon" :name="v.icon" :size="15" /><span v-else class="as-rail__ico" aria-hidden="true" /><span class="mn-tree__name">{{ v.label }}</span><em class="mn-tree__meta" :aria-label="`${v.count} 个素材`">{{ v.count }}</em>
        </button>
      </div>
    </div>
    <div class="as-rail__head">
      <strong>分类</strong>
      <span v-if="manage" class="as-rail__acts">
        <button class="trpg-icon-btn" type="button" aria-label="新建分类" title="新建分类" :disabled="readOnly" data-testid="asset-cat-new" @click="emit('newCategory')"><Icon name="plus" :size="15" /></button>
        <MoreMenu v-if="headMenu" label="素材库管理" :items="headMenu" testid="asset-head-menu" @select="(k: string) => emit('headMenu', k)" />
      </span>
    </div>
    <div class="as-rail__tools">
      <label class="as-rail__filter"><Icon name="magnifying-glass" :size="14" /><input v-model="b.treeFilter.value" type="search" placeholder="筛选分类名…" aria-label="筛选分类名" data-testid="asset-tree-filter"></label>
      <MoreMenu label="分类排序" :items="[{ key: 'manual', label: `${b.treeSort.value === 'manual' ? '✓ ' : ''}手动顺序` }, { key: 'name', label: `${b.treeSort.value === 'name' ? '✓ ' : ''}按名称` }]" icon="sort-ascending" testid="asset-tree-sort" @select="(k: string) => (b.treeSort.value = k as 'manual' | 'name')" />
      <button class="trpg-icon-btn" type="button" :aria-label="b.allOpen.value ? '全部收起' : '全部展开'" :title="b.allOpen.value ? '全部收起' : '全部展开'" data-testid="asset-tree-toggle-all" @click="b.toggleAll()"><Icon :name="b.allOpen.value ? 'arrows-in-line-vertical' : 'arrows-out-line-vertical'" :size="15" /></button>
    </div>
    <div class="mn-tree as-rail__tree" :class="{ 'is-dragging': dragState.kind !== 'none' }" role="tree" aria-label="分类" data-testid="asset-tree">
      <p v-if="b.treeLoading.value && !b.rows.value.length" class="as-rail__note" role="status">读取中…</p>
      <div v-else-if="b.treeError.value" class="as-rail__note" role="alert">分类没读出来：{{ b.treeError.value }} <button class="trpg-btn trpg-btn--small" type="button" @click="b.refresh()">重试</button></div>
      <div v-else-if="b.treeFilter.value.trim() && !b.rows.value.length" class="mn-tree__none" data-testid="asset-tree-none"><p>没有找到匹配的分类</p><button class="trpg-btn trpg-btn--small" type="button" @click="b.treeFilter.value = ''">清除筛选</button></div>
      <div
v-for="r in b.rows.value" :key="r.node.id" class="mn-tree__row" :class="[dropClass(r), { 'is-cur': isSel(r), 'is-up': upIds.has(r.node.id), 'is-deep': r.deep, 'is-legacy': r.node.legacy }]" role="treeitem"
        :aria-expanded="r.kids ? r.open : undefined" :aria-selected="isSel(r)" :aria-level="r.depth + 1" :data-testid="`asset-node-${r.node.id}`" :data-node="r.node.id" :draggable="draggable(r)" :style="rowStyle(r.depth)"
        @dragstart="onDragStart($event, r)" @dragover="onDragOver($event, r)" @dragleave="hint = null" @drop="onDrop($event, r)">
        <span v-if="draggable(r)" class="mn-tree__grip" aria-hidden="true"><Icon name="dots-six-vertical" :size="14" /></span>
        <button v-if="r.kids" class="mn-tree__tog" type="button" :aria-label="r.open ? `收起「${r.node.label}」` : `展开「${r.node.label}」`" :data-testid="`asset-tog-${r.node.id}`" @click.stop="onTog(r)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button><span v-else class="mn-tree__tog is-blank" />
        <button class="mn-tree__main" type="button" :title="pathTip(r)" :aria-current="isSel(r) ? 'true' : undefined" @click="pick(r)">
          <Icon v-if="r.node.kind === 'use'" name="folder-simple" :size="16" />
          <span class="mn-tree__name" :class="{ 'is-hit': r.hit }">{{ r.node.label }}</span>
          <em v-if="r.node.legacy" class="mn-left__tag" title="以前版本的默认分类，可以改名、移动或删除">旧版分类</em>
          <em v-if="r.node.count !== null" class="mn-tree__meta" :aria-label="`${r.node.count} 个素材`">{{ r.node.count }}</em>
        </button>
        <MoreMenu v-if="manage && menuOf && menuOf(r.node).length" :label="r.node.label" :items="menuOf(r.node)" :testid="`asset-node-menu-${r.node.id}`" @select="(k: string) => emit('menu', k, r.node)" />
      </div>
    </div>
    <p v-if="hint && dragState.kind !== 'none'" class="as-rail__hint" :class="{ 'is-bad': !hint.ok }" role="status" data-testid="asset-drop-hint">{{ hint.text }}</p>
  </div>
</template>
