<script setup lang="ts">
// 同构树的外壳：全部展开 / 全部收起（通用图标按钮）+ 节点。展开状态由入口持有（左栏记本机界面态，弹窗里只在内存）。
import { computed, onBeforeUnmount } from 'vue'
import Icon from '../../kit/Icon.vue'
import TreeNodes from './TreeNodes.vue'
import type { DropZone, TreeDrops, TreeNode } from './types'
import { clearDrag, dragging } from './drag'

const props = defineProps<{ nodes: TreeNode[]; expanded: Set<string>; label: string; zones?: (dragged: string, target: TreeNode) => DropZone[]; drops?: (dragged: string, target: TreeNode) => TreeDrops; toolbar?: boolean; testid?: string }>()
const emit = defineEmits<{ 'update:expanded': [v: Set<string>]; activate: [node: TreeNode]; menu: [node: TreeNode, key: string]; check: [node: TreeNode, on: boolean]; badge: [node: TreeNode, action: string]; drop: [dragged: string, target: TreeNode, zone: string] }>()
const all = computed(() => { const out: string[] = []; const walk = (l: TreeNode[]) => { for (const n of l) if (n.children.length) { out.push(n.id); walk(n.children) } }; walk(props.nodes); return out })
const allOpen = computed(() => all.value.length > 0 && all.value.every((id) => props.expanded.has(id)))
function toggle(id: string): void { const s = new Set(props.expanded); if (s.has(id)) s.delete(id); else s.add(id); emit('update:expanded', s) }
const toggleAll = () => emit('update:expanded', allOpen.value ? new Set() : new Set(all.value))
defineExpose({ toggleAll, allOpen })
// 树卸载（切页、关弹窗）时还在拖 = 清掉，不留指示线（设计 v6 §5.3 C2）
onBeforeUnmount(() => { if (dragging.value) clearDrag() })
</script>

<template>
  <div class="map-ttree" :data-testid="testid">
    <div v-if="toolbar" class="map-ttree__bar">
      <slot name="bar" />
      <button class="trpg-icon-btn" type="button" :aria-label="allOpen ? '全部收起' : '全部展开'" :title="allOpen ? '全部收起' : '全部展开'" :disabled="!all.length" data-testid="map-tree-all" @click="toggleAll">
        <Icon :name="allOpen ? 'arrows-in-line-vertical' : 'arrows-out-line-vertical'" :size="16" />
      </button>
    </div>
    <div role="tree" :aria-label="label">
      <TreeNodes
:nodes="nodes" :expanded="expanded" :zones="zones" :drops="drops" @toggle="toggle" @activate="emit('activate', $event)" @menu="(a, b) => emit('menu', a, b)"
        @check="(a, b) => emit('check', a, b)" @badge="(a, b) => emit('badge', a, b)" @drop="(a, b, c) => emit('drop', a, b, c)" />
      <slot name="empty" />
    </div>
  </div>
</template>
