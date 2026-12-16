<script setup lang="ts">
// 同构树的节点（递归，设计 v6 §5.2 / §5.3 C1–C2）：展开 / 收起、点名字、[⋯] 菜单、勾选、拖动。
//   [!] 一律在图标和名字最前面（点开问题小窗，移进小窗不消失）。名字太长省略，悬停看完整路径；超过 4 级不再加缩进，改画浅竖线。
//   拖放 = 三分区落点（drops）：拖到一行的上 1/4 / 中 1/2 / 下 1/4，入口说这三段各能做什么；能放的那段才出指示（上下 2px 横线、中间浅底细框），
//   旁边一行小字说明会做什么。目标收起时在中段停 0.6 秒自动展开。拖放和 [⋯] 菜单走同一条命令（入口里实现），触屏和键盘用菜单完成同样的事。
//   旧式落点按钮（zones）只剩导入工作台在用（B3 换成统一添加页时一起换）。
import { computed, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import Checkbox from '../../kit/Checkbox.vue'
import IssuePopover from '../../kit/IssuePopover.vue'
import type { DropZone, TreeDrops, TreeNode } from './types'
import { clearDrag, dragging, dropAt, startDrag } from './drag'

const props = defineProps<{ nodes: TreeNode[]; expanded: Set<string>; depth?: number; zones?: (dragged: string, target: TreeNode) => DropZone[]; drops?: (dragged: string, target: TreeNode) => TreeDrops }>()
const emit = defineEmits<{ toggle: [id: string]; activate: [node: TreeNode]; menu: [node: TreeNode, key: string]; check: [node: TreeNode, on: boolean]; badge: [node: TreeNode, action: string]; drop: [dragged: string, target: TreeNode, zone: string] }>()
/** 缩进封顶的级数（每级多宽在样式里：--tree-indent，窄屏缩小）。 */
const CAP = 4
const depth = computed(() => props.depth ?? 0)
const deep = computed(() => Math.max(0, depth.value - CAP))
const over = ref<string | null>(null)
const ICON: Record<string, string> = { atlas: 'books', map: 'map-trifold', level: 'stack', file: 'scroll', group: 'folder-simple', note: 'book-open-text' }
const open = (n: TreeNode) => props.expanded.has(n.id)
/** 名字按搜索字切开（不分大小写），命中的那几段高亮。 */
function pieces(n: TreeNode): Array<{ t: string; hit: boolean }> {
  const q = n.highlight?.trim().toLowerCase()
  if (!q) return [{ t: n.name, hit: false }]
  const out: Array<{ t: string; hit: boolean }> = []
  const low = n.name.toLowerCase()
  let i = 0
  for (let at = low.indexOf(q); at >= 0; at = low.indexOf(q, at + q.length)) { if (at > i) out.push({ t: n.name.slice(i, at), hit: false }); out.push({ t: n.name.slice(at, at + q.length), hit: true }); i = at + q.length }
  if (i < n.name.length) out.push({ t: n.name.slice(i), hit: false })
  return out
}

function onStart(e: DragEvent, n: TreeNode): void {
  startDrag(n.id)
  e.dataTransfer?.setData('text/plain', n.name)
  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
}

// ───── 三分区落点 ─────
const dropsFor = (n: TreeNode): TreeDrops => { const d = dragging.value; return d && d !== n.id && props.drops ? props.drops(d, n) : {} }
const zoneOf = (e: DragEvent, row: HTMLElement): 'before' | 'inside' | 'after' => { const r = row.getBoundingClientRect(); const f = (e.clientY - r.top) / Math.max(1, r.height); return f < 0.25 ? 'before' : f > 0.75 ? 'after' : 'inside' }
const hintOf = (n: TreeNode): string => { const at = dropAt.value; return at && at.id === n.id ? dropsFor(n)[at.zone]?.label ?? '' : '' }
let openTimer: ReturnType<typeof setTimeout> | null = null
let openFor: string | null = null
const cancelOpen = () => { if (openTimer) clearTimeout(openTimer); openTimer = null; openFor = null }
function armOpen(n: TreeNode): void {
  if (openFor === n.id) return
  cancelOpen()
  openFor = n.id
  openTimer = setTimeout(() => { if (dropAt.value?.id === n.id && dropAt.value.zone === 'inside' && !open(n)) emit('toggle', n.id); openTimer = null }, 600)
}
function onOver(e: DragEvent, n: TreeNode): void {
  if (props.drops) {
    const zone = zoneOf(e, e.currentTarget as HTMLElement)
    if (!dropsFor(n)[zone]) { if (dropAt.value?.id === n.id) dropAt.value = null; cancelOpen(); return }
    e.preventDefault()
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
    if (dropAt.value?.id !== n.id || dropAt.value.zone !== zone) dropAt.value = { id: n.id, zone }
    if (zone === 'inside' && n.children.length && !open(n)) armOpen(n)
    else cancelOpen()
    return
  }
  if (legacyZones(n).length) { e.preventDefault(); over.value = n.id }
}
function onLeave(e: DragEvent, n: TreeNode): void {
  const to = e.relatedTarget as Node | null
  if (to && (e.currentTarget as HTMLElement).contains(to)) return
  if (dropAt.value?.id === n.id) dropAt.value = null
  if (over.value === n.id) over.value = null
  cancelOpen()
}
function onRowDrop(e: DragEvent, n: TreeNode): void {
  if (props.drops) {
    const d = dragging.value, at = dropAt.value
    const spec = at && at.id === n.id ? dropsFor(n)[at.zone] : undefined
    cancelOpen()
    clearDrag()
    if (d && spec) { e.preventDefault(); emit('drop', d, n, spec.key) }
    return
  }
  const z = legacyZones(n)
  if (z.length === 1) { e.preventDefault(); onLegacyDrop(n, z[0]!.key) }
}

// ───── 旧式落点按钮（导入工作台） ─────
const legacyZones = (n: TreeNode): DropZone[] => (dragging.value && dragging.value !== n.id && props.zones ? props.zones(dragging.value, n) : [])
function onLegacyDrop(n: TreeNode, zone: string): void {
  const d = dragging.value
  clearDrag(); over.value = null
  if (d) emit('drop', d, n, zone)
}

function onKey(e: KeyboardEvent, n: TreeNode): void {
  if (!n.children.length) return
  if ((e.key === 'ArrowRight' && !open(n)) || (e.key === 'ArrowLeft' && open(n))) { e.preventDefault(); emit('toggle', n.id) }
}
</script>

<template>
  <template v-for="n in nodes" :key="n.id">
    <div
class="map-tnode map-row" role="treeitem" v-bind="n.attrs ?? {}" :aria-level="depth + 1" :aria-expanded="n.children.length ? open(n) : undefined" :data-kind="n.kind" :data-current="n.current ? 'true' : undefined" :data-muted="n.muted ? 'true' : undefined"
      :data-over="over === n.id ? 'true' : undefined" :data-drop="dropAt?.id === n.id ? dropAt.zone : undefined" :data-dragging="dragging === n.id ? 'true' : undefined" :data-node="n.id" :data-testid="n.testid"
      :style="{ '--depth': String(Math.min(depth, CAP)) }"
      @dragover="onOver($event, n)" @dragleave="onLeave($event, n)" @drop="onRowDrop($event, n)">
      <span v-if="deep" class="map-tnode__deep" :style="{ width: `${deep * 4}px` }" aria-hidden="true" />
      <button class="map-row__twist" type="button" :aria-hidden="!n.children.length" :aria-label="open(n) ? '收起' : '展开'" :tabindex="n.children.length ? 0 : -1" @click="emit('toggle', n.id)">
        <Icon :name="open(n) ? 'caret-down' : 'caret-right'" :size="14" />
      </button>
      <span v-if="n.drag" class="map-tnode__grip" draggable="true" :aria-label="`拖动「${n.name}」`" @dragstart="onStart($event, n)" @dragend="clearDrag(); over = null; cancelOpen()"><Icon name="dots-six-vertical" :size="14" /></span>
      <IssuePopover v-if="n.warn || n.issues?.length" :title="`「${n.name}」有问题`" :issues="n.issues?.length ? n.issues : [{ text: n.warn! }]" :label="n.warn ?? undefined" :test-id="n.warnTestid ?? 'map-tnode-warn'" side="top" />
      <Checkbox v-if="n.check" :model-value="n.check.on" :disabled="n.check.disabled" :label="n.check.label" @update:model-value="emit('check', n, $event)" />
      <button class="map-tnode__name map-row__name" type="button" :aria-current="n.current ? 'page' : undefined" @click="emit('activate', n)" @keydown="onKey($event, n)">
        <Icon :name="n.icon ?? ICON[n.kind] ?? 'scroll'" :size="14" />
        <span class="map-row__label" :title="n.path ?? n.name"><template v-for="(p, i) in pieces(n)" :key="i"><mark v-if="p.hit" class="map-tnode__hit">{{ p.t }}</mark><template v-else>{{ p.t }}</template></template></span>
      </button>
      <span v-if="n.meta" class="map-row__meta map-tnode__meta" :title="n.meta">{{ n.meta }}</span>
      <template v-for="b in n.badges ?? []" :key="b.text">
        <button v-if="b.action" class="map-tnode__badge" type="button" :data-tone="b.tone ?? 'muted'" :title="b.title" :data-testid="b.testid" @click="emit('badge', n, b.action)">{{ b.text }}</button>
        <span v-else class="map-tnode__badge" :data-tone="b.tone ?? 'muted'" :title="b.title" :aria-label="b.title" :data-testid="b.testid">{{ b.text }}</span>
      </template>
      <MoreMenu v-if="n.menu?.length" :label="n.name" :items="n.menu" :testid="n.menuTestid ?? 'map-tnode-more'" @select="emit('menu', n, $event)" />
      <span v-if="hintOf(n)" class="map-tnode__drop-hint" data-testid="map-drop-hint">{{ hintOf(n) }}</span>
      <span v-if="over === n.id && legacyZones(n).length" class="map-tnode__zones">
        <span v-for="z in legacyZones(n)" :key="z.key" class="map-tnode__zone" :data-zone="z.key" @dragover.prevent.stop @drop.prevent.stop="onLegacyDrop(n, z.key)">{{ z.label }}</span>
      </span>
    </div>
    <div v-if="n.children.length && open(n)" role="group">
      <TreeNodes
:nodes="n.children" :expanded="expanded" :depth="depth + 1" :zones="zones" :drops="drops" @toggle="emit('toggle', $event)" @activate="emit('activate', $event)"
        @menu="(a, b) => emit('menu', a, b)" @check="(a, b) => emit('check', a, b)" @badge="(a, b) => emit('badge', a, b)" @drop="(a, b, c) => emit('drop', a, b, c)" />
    </div>
  </template>
</template>
