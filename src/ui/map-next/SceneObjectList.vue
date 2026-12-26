<script setup lang="ts">
// 左栏【要素】的「场景物件」和「头顶」（单元 3A，设计 §2）：分类、逐条列、单个和整类开关、点名字定位。
//   显示什么只读 map.sceneObjects（core/map/scene-view.ts）；勾只记在本机。
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { VIEW_CATEGORIES, withCategory, withItem, type ViewItem } from '../../core/map/scene-view'
import { useMapStore } from '../../stores/map'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import { useMapNav } from './nav'

const props = defineProps<{ query: string }>()
const map = useMapStore(), nav = useMapNav()
const open = reactive(new Set<string>())
const match = (i: ViewItem): boolean => !props.query.trim() || i.name.toLowerCase().includes(props.query.trim().toLowerCase())
// 图块、图钉、有数据层的绘图已经各有自己的那一行，这里不再列一遍
const groups = computed(() => VIEW_CATEGORIES.filter((c) => c.id !== 'tile' && c.id !== 'pin' && !(c.id === 'drawing' && map.drawingsHaveLayer)).map((c) => ({ ...c, all: map.sceneObjects.items.filter((i) => i.category === c.id) }))
  .map((g) => ({ ...g, rows: g.all.filter(match) })).filter((g) => g.rows.length))
const state = (rows: readonly ViewItem[]): 'on' | 'off' | 'mixed' => (rows.every((r) => r.checked) ? 'on' : rows.some((r) => r.checked) ? 'mixed' : 'off')
const marks = (): ReadonlySet<string> => map.hiddenKeys
/** 整类：类的记号和这一类里单件的记号一起归位。 */
function setGroup(g: { id: (typeof VIEW_CATEGORIES)[number]['id']; all: ViewItem[] }, on: boolean): void {
  const own = new Set(g.all.flatMap((i) => [i.key, `+${i.key}`]))
  map.setHidden(withCategory(new Set([...marks()].filter((k) => !own.has(k))), g.id, on))
}
const setOne = (i: ViewItem, on: boolean): void => map.setHidden(withItem(marks(), i, on))
/** 点名字：不改勾选，定位过去并临时高亮这一件。 */
function focus(i: ViewItem): void {
  map.select('object', i.key)
  const s = i.shape, at = s.type === 'segment' ? { x: (s.c[0] + s.c[2]) / 2, y: (s.c[1] + s.c[3]) / 2 } : s.type === 'rect' ? { x: s.x + s.width / 2, y: s.y + s.height / 2 } : s.type === 'point' ? { x: s.x, y: s.y } : null
  if (at && map.current) nav.pendingFocus = { ...at, scene: map.current._id }
}
const picked = computed(() => (map.selected?.kind === 'object' ? map.selected.id : null))
/** 画布上点到哪一件，左栏展开它那一类并滚到那一行。 */
const root = ref<HTMLElement | null>(null)
watch(picked, async (key) => {
  const item = map.sceneObjects.items.find((i) => i.key === key)
  if (!item) return
  open.add(item.category)
  await nextTick()
  root.value?.querySelector('.is-picked')?.scrollIntoView({ block: 'nearest' })
}, { immediate: true })
const toggle = (id: string): void => { if (!open.delete(id)) open.add(id) }
</script>

<template>
  <div v-if="groups.length" ref="root" class="mn-objs" data-testid="map-objs" @keydown.esc="map.clearSelection()">
    <p class="mn-objs__head">场景物件</p>
    <template v-for="g in groups" :key="g.id">
      <p v-if="g.id === 'head'" class="mn-objs__head">头顶</p>
      <div class="mn-objs__row">
        <button class="mn-objs__arrow" type="button" :aria-expanded="open.has(g.id)" :aria-label="`展开${g.label}`" @click="toggle(g.id)"><Icon :name="open.has(g.id) || query.trim() ? 'caret-down' : 'caret-right'" :size="12" /></button>
        <Checkbox :model-value="state(g.all) === 'on'" :indeterminate="state(g.all) === 'mixed'" :label="`${g.label}整类显示`" :data-testid="`map-objs-check-${g.id}`" @update:model-value="setGroup(g, $event)" />
        <button class="mn-objs__name" type="button" @click="toggle(g.id)">{{ g.label }}</button>
        <span class="mn-objs__count">{{ g.all.length }}</span>
      </div>
      <template v-if="open.has(g.id) || query.trim()">
        <div v-for="i in g.rows" :key="i.key" class="mn-objs__row mn-objs__item" :class="{ 'is-picked': picked === i.key }">
          <Checkbox :model-value="i.checked" :label="i.name" :data-testid="`map-objs-item-${i.key}`" @update:model-value="setOne(i, $event)" />
          <button class="mn-objs__name" type="button" @click="focus(i)">{{ i.name }}<span v-if="i.off" class="mn-objs__note">关着</span><span v-if="i.secret" class="mn-objs__note">秘密</span></button>
        </div>
      </template>
    </template>
  </div>
</template>
