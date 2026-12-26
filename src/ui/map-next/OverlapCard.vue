<script setup lang="ts">
// 叠选卡（设计 §9.5 / D22 第 2 条）：同一位置有 ≥ 2 个点（或 ≥ 2 条线）时，点击处弹的一张小卡，列出全部重叠项。
//   行首 = 这一层的图例（点 / 线的图标 + 层色），名称，所属图层；鼠标移过某行画布上立即高亮它（同左栏悬停的临时聚焦），点击 = 选中并进右栏详情。Esc / 点画布别处 / 选中别的 = 关。
import { computed, onBeforeUnmount, onMounted, watch, ref, nextTick } from 'vue'
import { shownColor } from '../../core/map/layer-draw'
import { featureName, selectKindOf } from '../../core/map/layers'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { GEOM_ICON, geomOfLayer } from './feature-model'
import { usePickOnMap } from './map-pick'
import { hoverRow } from './party-hover'
import { colorMap } from './vector'

const map = useMapStore(), picks = usePickOnMap()
const card = computed(() => map.overlapCard)
const colors = computed(() => colorMap(map.sceneLayers))
const rows = computed(() => (card.value?.keys ?? []).flatMap((key): Array<{ key: string; name: string; layer: string; color: string; geom: ReturnType<typeof geomOfLayer> | undefined }> => {
  const h = map.featureAt(key)
  const o = h ? undefined : thing(key)
  if (o) return [{ key, name: o.name, layer: '场景物件', color: o.color ?? '', geom: undefined }]
  if (!h) return []
  const geom = geomOfLayer({ kind: h.layer.kind, features: [h.feature] })
  return [{ key, name: featureName(h.layer, h.feature) || '未命名', layer: h.layer.name, color: shownColor(h.layer, h.feature, colors.value.get(h.layer.id) ?? ''), geom }]
}))
/** 卡上的键：场景物件是「集合:编号」，图块、图钉只给编号（和它们自己选中时一样）。 */
const thing = (key: string) => map.sceneObjects.items.find((i) => i.key === key || (i.id === key && (i.collection === 'tiles' || !!i.pinned)))
/** 卡让开楼层条和画布右下边（楼层条位置不动）：出来以后量一下，压到了就挪。 */
const box = ref<HTMLElement | null>(null), nudge = ref({ x: 0, y: 0 })
const style = computed(() => (card.value ? { left: `${card.value.at.x + 8 + nudge.value.x}px`, top: `${card.value.at.y + 8 + nudge.value.y}px` } : {}))
watch(card, async () => {
  nudge.value = { x: 0, y: 0 }
  await nextTick()
  const el = box.value, host = el?.offsetParent
  if (!el || !host) return
  const me = el.getBoundingClientRect(), area = host.getBoundingClientRect()
  const floors = (el.getRootNode() as ParentNode).querySelector?.('.mn-floors')?.getBoundingClientRect()
  const under = floors && floors.width && me.right > floors.left && me.left < floors.right && me.bottom > floors.top && me.top < floors.bottom
  const right = Math.min(area.right - 4, under ? floors.left - 6 : Infinity)
  nudge.value = { x: Math.max(area.left + 4 - me.left, Math.min(0, right - me.right)), y: Math.min(0, area.bottom - 4 - me.bottom) }
}, { flush: 'post' })
function choose(key: string): void {
  const h = map.featureAt(key)
  hoverRow.key = null
  map.closeOverlap()
  const o = h ? undefined : thing(key)
  if (picks.on.value) { if (h) picks.feature(key); else if (o?.collection === 'tiles') picks.tile(o.id); else if (o?.pinned) picks.pin(o.id); else if (o) picks.embedded(o.collection, o.id); return } // 正在挑：点了哪个就选哪个
  if (h) map.select(selectKindOf(h.layer), key)
  else if (o?.collection === 'tiles') map.select('tile', o.id)
  else if (o?.pinned) map.select('pin', o.id)
  else map.select('object', key)
}
// 选中了别的 / 换图：卡收掉
watch(() => [map.selected, map.current?._id], () => map.closeOverlap())
const onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape' && card.value) { e.preventDefault(); hoverRow.key = null; map.closeOverlap() } }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); hoverRow.key = null })
</script>

<template>
  <div v-if="card && rows.length" ref="box" class="mn-overlap" :style="style" role="listbox" aria-label="这里重叠的对象" data-testid="map-overlap" @pointerleave="hoverRow.key = null">
    <p class="mn-overlap__head">这里重叠了 {{ rows.length }} 个</p>
    <button v-for="r in rows" :key="r.key" class="mn-overlap__row" type="button" role="option" :data-testid="`map-overlap-row`" :data-key="r.key" @pointerenter="hoverRow.key = r.key" @click="choose(r.key)">
      <Icon v-if="r.geom" :name="GEOM_ICON[r.geom]" :size="14" :style="{ color: r.color }" /><i v-else class="mn-overlap__dot" :style="{ background: r.color }" aria-hidden="true" />
      <span class="mn-overlap__name">{{ r.name }}</span><small class="mn-overlap__layer">{{ r.layer }}</small>
    </button>
  </div>
</template>
