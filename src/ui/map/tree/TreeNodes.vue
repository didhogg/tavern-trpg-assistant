<script setup lang="ts">
// 同构树的节点（递归，设计 M09 / M11）：展开 / 收起、点名字、[⋯] 菜单、勾选、拖动。拖到一项上：入口给出能放的落点（zones），
//   悬停时在这一行里显示成几个落点按钮，放到哪个按钮上就是哪个动作；没有落点 = 不能放。拖放与 [⋯] 菜单走同一条命令（入口里实现），
//   触屏和键盘用菜单完成同样的事。
import { computed, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import Checkbox from '../../kit/Checkbox.vue'
import IssuePopover from '../../kit/IssuePopover.vue'
import type { DropZone, TreeNode } from './types'
import { dragging } from './drag'

const props = defineProps<{ nodes: TreeNode[]; expanded: Set<string>; depth?: number; zones?: (dragged: string, target: TreeNode) => DropZone[] }>()
const emit = defineEmits<{ toggle: [id: string]; activate: [node: TreeNode]; menu: [node: TreeNode, key: string]; check: [node: TreeNode, on: boolean]; badge: [node: TreeNode, action: string]; drop: [dragged: string, target: TreeNode, zone: string] }>()
const depth = computed(() => props.depth ?? 0)
const over = ref<string | null>(null)
const ICON: Record<string, string> = { atlas: 'books', map: 'map-trifold', level: 'stack', file: 'scroll', group: 'folder-simple', note: 'book-open-text' }
const open = (n: TreeNode) => props.expanded.has(n.id)
const zonesFor = (n: TreeNode): DropZone[] => (dragging.value && dragging.value !== n.id && props.zones ? props.zones(dragging.value, n) : [])
function onStart(e: DragEvent, n: TreeNode): void {
  dragging.value = n.id
  e.dataTransfer?.setData('text/plain', n.name)
  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
}
function onOver(e: DragEvent, n: TreeNode): void { if (zonesFor(n).length) { e.preventDefault(); over.value = n.id } }
function onDrop(n: TreeNode, zone: string): void {
  const d = dragging.value
  dragging.value = null; over.value = null
  if (d) emit('drop', d, n, zone)
}
/** 直接放在行上（没对准落点按钮）：只有一个落点时就是它。 */
function onRowDrop(e: DragEvent, n: TreeNode): void { const z = zonesFor(n); if (z.length === 1) { e.preventDefault(); onDrop(n, z[0]!.key) } }
function onKey(e: KeyboardEvent, n: TreeNode): void {
  if (!n.children.length) return
  if ((e.key === 'ArrowRight' && !open(n)) || (e.key === 'ArrowLeft' && open(n))) { e.preventDefault(); emit('toggle', n.id) }
}
</script>

<template>
  <template v-for="n in nodes" :key="n.id">
    <div
class="map-tnode map-row" role="treeitem" v-bind="n.attrs ?? {}" :aria-level="depth + 1" :aria-expanded="n.children.length ? open(n) : undefined" :data-kind="n.kind" :data-current="n.current ? 'true' : undefined" :data-muted="n.muted ? 'true' : undefined"
      :data-over="over === n.id ? 'true' : undefined" :data-node="n.id" :data-testid="n.testid" :style="{ paddingLeft: `${depth * 14}px` }"
      @dragover="onOver($event, n)" @dragleave="over = over === n.id ? null : over" @drop="onRowDrop($event, n)">
      <button class="map-row__twist" type="button" :aria-hidden="!n.children.length" :aria-label="open(n) ? '收起' : '展开'" :tabindex="n.children.length ? 0 : -1" @click="emit('toggle', n.id)">
        <Icon :name="open(n) ? 'caret-down' : 'caret-right'" :size="14" />
      </button>
      <span v-if="n.drag" class="map-tnode__grip" draggable="true" :aria-label="`拖动「${n.name}」`" @dragstart="onStart($event, n)" @dragend="dragging = null; over = null"><Icon name="dots-six-vertical" :size="14" /></span>
      <Checkbox v-if="n.check" :model-value="n.check.on" :disabled="n.check.disabled" :label="n.check.label" @update:model-value="emit('check', n, $event)" />
      <button class="map-tnode__name map-row__name" type="button" :aria-current="n.current ? 'page' : undefined" @click="emit('activate', n)" @keydown="onKey($event, n)">
        <Icon :name="n.icon ?? ICON[n.kind] ?? 'scroll'" :size="14" />
        <span class="map-row__label" :title="n.name">{{ n.name }}</span>
        <span v-if="n.meta" class="map-row__meta">{{ n.meta }}</span>
      </button>
      <template v-for="b in n.badges ?? []" :key="b.text">
        <button v-if="b.action" class="map-tnode__badge" type="button" :data-tone="b.tone ?? 'muted'" :title="b.title" :data-testid="b.testid" @click="emit('badge', n, b.action)">{{ b.text }}</button>
        <span v-else class="map-tnode__badge" :data-tone="b.tone ?? 'muted'" :title="b.title" :aria-label="b.title" :data-testid="b.testid">{{ b.text }}</span>
      </template>
      <IssuePopover v-if="n.warn || n.issues?.length" :title="`「${n.name}」有问题`" :issues="n.issues?.length ? n.issues : [{ text: n.warn! }]" :label="n.warn ?? undefined" :test-id="n.warnTestid ?? 'map-tnode-warn'" side="top" />
      <MoreMenu v-if="n.menu?.length" :label="n.name" :items="n.menu" :testid="n.menuTestid ?? 'map-tnode-more'" @select="emit('menu', n, $event)" />
      <span v-if="over === n.id && zonesFor(n).length" class="map-tnode__zones">
        <span v-for="z in zonesFor(n)" :key="z.key" class="map-tnode__zone" :data-zone="z.key" @dragover.prevent.stop @drop.prevent.stop="onDrop(n, z.key)">{{ z.label }}</span>
      </span>
    </div>
    <div v-if="n.children.length && open(n)" role="group">
      <TreeNodes
:nodes="n.children" :expanded="expanded" :depth="depth + 1" :zones="zones" @toggle="emit('toggle', $event)" @activate="emit('activate', $event)"
        @menu="(a, b) => emit('menu', a, b)" @check="(a, b) => emit('check', a, b)" @badge="(a, b) => emit('badge', a, b)" @drop="(a, b, c) => emit('drop', a, b, c)" />
    </div>
  </template>
</template>
