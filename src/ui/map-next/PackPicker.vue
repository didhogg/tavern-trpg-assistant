<script setup lang="ts">
// 模组包挑地图（单元 3C，设计 §10）：作者的目录树 + 每张图一个勾，文件夹的勾带下级；挑了部分才出现余料那一行。这里只发出「挑了哪些」。
import { computed, ref } from 'vue'
import { leftoverLine, packTree, type PickNode } from '../../core/map/content/foundry-import'
import type { FoundryPackage } from '../../core/map/content/foundry-package'
import Icon from '../kit/Icon.vue'

export interface PackPick { off: ReadonlySet<string>; extras: boolean }
const props = defineProps<{ pkg: FoundryPackage; title: string; pick: PackPick; disabled?: boolean }>()
const emit = defineEmits<{ change: [pick: PackPick] }>()

const tree = computed(() => packTree(props.pkg))
const shut = ref<ReadonlySet<string>>(new Set())
const under = (n: PickNode): string[] => (n.map ? [n.map] : n.children.flatMap(under))
interface Line { node: PickNode; depth: number; maps: string[] }
const lines = computed(() => {
  const out: Line[] = []
  const walk = (list: readonly PickNode[], depth: number): void => { for (const node of list) { out.push({ node, depth, maps: under(node) }); if (!shut.value.has(node.key)) walk(node.children, depth + 1) } }
  walk(tree.value, 1)
  return out
})
const all = computed(() => [...new Set(tree.value.flatMap(under))])
const chosen = computed(() => all.value.filter((m) => !props.pick.off.has(m)))
const state = (maps: readonly string[]): 'all' | 'some' | 'none' => { const n = maps.filter((m) => !props.pick.off.has(m)).length; return !n ? 'none' : n === new Set(maps).size ? 'all' : 'some' }
function set(maps: readonly string[], on: boolean): void {
  const off = new Set(props.pick.off)
  for (const m of maps) if (on) off.delete(m); else off.add(m)
  emit('change', { off, extras: off.size ? props.pick.extras : false })
}
function fold(key: string): void { const next = new Set(shut.value); if (!next.delete(key)) next.add(key); shut.value = next }
const rest = computed(() => (props.pick.off.size && chosen.value.length ? leftoverLine(props.pkg, chosen.value) : ''))
</script>

<template>
  <div class="mn-pick" data-testid="pack-picker">
    <label class="mn-prev__row mn-pick__head" style="--d: 0">
      <input type="checkbox" :checked="state(all) === 'all'" :indeterminate="state(all) === 'some'" :disabled="disabled" data-testid="pack-pick-all" @change="set(all, ($event.target as HTMLInputElement).checked)" />
      <span class="mn-prev__name" :title="title">{{ title }}</span><span class="mn-prev__meta" data-testid="pack-pick-count">已选 {{ chosen.length }} / {{ all.length }}</span>
    </label>
    <ul class="mn-prev__tree">
      <li v-for="l in lines" :key="l.node.key" class="mn-prev__row" :style="{ '--d': l.depth }" :data-testid="l.node.map ? 'pack-pick-map' : 'pack-pick-folder'">
        <button v-if="!l.node.map" class="mn-pick__fold" type="button" :aria-expanded="!shut.has(l.node.key)" :aria-label="shut.has(l.node.key) ? `展开「${l.node.name}」` : `收起「${l.node.name}」`" @click="fold(l.node.key)"><Icon :name="shut.has(l.node.key) ? 'caret-right' : 'caret-down'" :size="12" /></button>
        <label class="mn-pick__label">
          <input type="checkbox" :checked="state(l.maps) === 'all'" :indeterminate="state(l.maps) === 'some'" :disabled="disabled" :aria-label="l.node.name" @change="set(l.maps, ($event.target as HTMLInputElement).checked)" />
          <span class="mn-prev__name" :title="l.node.name">{{ l.node.name }}</span>
        </label>
        <span v-if="l.node.map" class="mn-prev__meta">{{ l.node.levels }} 层{{ l.node.pins ? ` · 图钉 ${l.node.pins}` : '' }}{{ l.node.notes ? ` · 笔记 ${l.node.notes}` : '' }}</span>
      </li>
    </ul>
    <template v-if="pick.off.size && chosen.length">
      <label class="mn-prev__row mn-pick__rest" style="--d: 1"><input type="checkbox" :checked="pick.extras" :disabled="disabled" data-testid="pack-pick-extras" @change="emit('change', { off: pick.off, extras: ($event.target as HTMLInputElement).checked })" />同时保留包内其余未用到的资料</label>
      <p v-if="rest" class="mn-prev__note mn-pick__line" data-testid="pack-pick-rest">{{ rest }}</p>
    </template>
  </div>
</template>
