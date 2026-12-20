<script setup lang="ts">
// 「图标」单页（设计 §7.1，右栏原地换页；取代 5A 的三页签弹窗）：现在显示谁、顺序是怎么来的、这个点自己怎么改、整类怎么改。
//   这里改了只影响这个点；整类用同一个图标走 [改这一类的图标…]（一条规则，不逐点摊写）。取消选择页什么都不变。
import { computed } from 'vue'
import { FEATURE_STYLE_KEY, POINT_SIZES, categoryName, featureCategory, readFeatureStyle } from '../../core/map/layers'
import type { PointIcon } from '../../core/map/point-icon'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import PointIconImg from '../assets/PointIconImg.vue'
import { useIconActions } from './icon-actions'
import { RO_EDIT } from './texts'

const props = defineProps<{ featureKey: string }>()
const emit = defineEmits<{ back: [] }>()
const map = useMapStore()
const toast = useToastStore()
const icons = useIconActions()
const hit = computed(() => map.featureAt(props.featureKey))
const name = computed(() => (hit.value ? String(hit.value.feature.properties[hit.value.layer.fields.name ?? 'name'] ?? '') || '未命名' : ''))
const eff = computed(() => icons.effectiveAt(props.featureKey))
const style = computed(() => readFeatureStyle(hit.value?.feature.properties[FEATURE_STYLE_KEY]) ?? {})
const noIcon = computed(() => !!style.value.noIcon)
const cat = computed(() => { const h = hit.value; const c = h ? featureCategory(h.layer, h.feature) : null; return c ? { id: c, name: h ? categoryName(h.layer, c) ?? c : c } : null })
type Level = 'point' | 'category' | 'origin' | 'layer' | 'dot'
const level = computed<Level>(() => (noIcon.value ? 'dot' : eff.value?.level ?? 'dot'))
const CHAIN: Array<{ id: Level; label: () => string }> = [
  { id: 'point', label: () => '这个点' },
  { id: 'category', label: () => (cat.value ? `「${cat.value.name}」分类` : '分类') },
  { id: 'origin', label: () => '地图自带' },
  { id: 'layer', label: () => '图层默认' },
  { id: 'dot', label: () => '圆点' },
]
const nowText = computed(() => (noIcon.value ? '圆点（这个点明确不用图标）' : eff.value ? `${eff.value.icon.origin?.label || '图标'}（${CHAIN.find((c) => c.id === eff.value!.level)!.label()}）` : '圆点'))
const ro = computed(() => map.readOnly)
const icon = computed<PointIcon | null>(() => eff.value?.icon ?? null)
const size = computed(() => style.value.pointSize ?? 'md')
const SIZE_L: Record<string, string> = { sm: '小', md: '中', lg: '大' }
const color = computed(() => icons.colorAt(props.featureKey))
const doIt = (done: string, fn: () => unknown): void => {
  try { fn(); if (done) toast.undoable(done, () => { void map.undoDraw().catch((e: unknown) => toast.error(`没能撤销：${e instanceof Error ? e.message : String(e)}`)) }) } catch (e) { toast.error(`没改成：${e instanceof Error ? e.message : String(e)}`) }
}
const onSize = (v: string): void => doIt('', () => map.editFeatureProps(props.featureKey, { [FEATURE_STYLE_KEY]: { pointSize: v } }))
const asDot = (): void => doIt('这个点改成只画圆点', () => map.editFeatureProps(props.featureKey, { [FEATURE_STYLE_KEY]: { icon: { none: true } } }))
const follow = (): void => doIt('这个点恢复跟随', () => map.editFeatureProps(props.featureKey, { [FEATURE_STYLE_KEY]: { icon: undefined } }))
const bindCat = (): void => {
  const h = hit.value, c = cat.value
  if (!h || !c) return
  icons.choosePen((ic) => doIt(`「${c.name}」整类已换图标`, () => map.setIconRule(h.layer.id, c.id, ic)))
}
void POINT_SIZES
</script>

<template>
  <section v-if="hit" class="mn-detail mn-iconpg" data-testid="map-icon-page">
    <div class="mn-detail__bar">
      <button class="trpg-btn mn-small" type="button" data-testid="map-icon-back" @click="emit('back')">‹ 详情</button>
      <strong class="mn-detail__name">图标 · {{ name }}</strong>
    </div>
    <div class="mn-iconpg__now" data-testid="map-icon-now"><PointIconImg v-if="icon && !noIcon" :icon="icon" :color="color" :size="28" /><i v-else class="mn-iconpg__dot" aria-hidden="true" /><span>现在显示：{{ nowText }}</span></div>
    <ol class="mn-iconpg__chain" data-testid="map-icon-chain">
      <li v-for="c in CHAIN" :key="c.id" :class="{ 'is-on': level === c.id }" :data-level="c.id" :aria-current="level === c.id ? 'true' : undefined">{{ c.label() }}<b v-if="level === c.id" aria-hidden="true"> ●</b></li>
    </ol>
    <p v-if="level !== 'point'" class="trpg-field__hint" data-testid="map-icon-scope"><i>i</i> 这里改了只影响这个点。</p>
    <p v-if="ro" class="trpg-field__hint" data-testid="map-icon-ro">{{ RO_EDIT }}。这里只能看。</p>
    <template v-else>
      <div class="mn-detail__row"><dt>大小</dt><dd><span class="mn-seg" role="group" aria-label="大小" data-testid="map-icon-size"><button v-for="v in ['sm', 'md', 'lg']" :key="v" class="mn-seg__b" :class="{ 'is-on': size === v }" type="button" :aria-pressed="size === v" :data-testid="`map-icon-size-${v}`" @click="onSize(v)">{{ SIZE_L[v] }}</button></span></dd></div>
      <div class="mn-right__acts mn-iconpg__acts">
        <button class="trpg-btn mn-small" type="button" data-testid="map-icon-change" @click="icons.choose(featureKey)">更换图标…</button>
        <button class="trpg-btn mn-small" type="button" :disabled="level !== 'point'" :title="level === 'point' ? '' : '这个点现在用的不是自己的图标'" data-testid="map-icon-adjust" @click="icons.adjust(featureKey)">调整图标…</button>
      </div>
      <div class="mn-right__acts mn-iconpg__acts">
        <button class="trpg-btn mn-small" type="button" :disabled="level !== 'point'" data-testid="map-icon-clear" @click="icons.clear(featureKey)">清除图标</button>
        <button v-if="noIcon" class="trpg-btn mn-small" type="button" data-testid="map-icon-follow" @click="follow">恢复跟随</button>
        <button v-else class="trpg-btn mn-small" type="button" data-testid="map-icon-dot" @click="asDot">这个点只画圆点</button>
      </div>
      <p v-if="cat" class="mn-batch__use" data-testid="map-icon-cat">要让「{{ cat.name }}」整类都用这个？<button class="trpg-btn mn-small" type="button" data-testid="map-icon-bindcat" @click="bindCat">改这一类的图标…</button></p>
    </template>
  </section>
</template>
