<script setup lang="ts">
// 楼层条（设计 D01 / D28，a5fe6510 M1-3）：仅当前图有 ≥2 层才渲染；画布右下 [◎] 上方；竖排圆角胶囊，当前层主色浅底 + 粗字；
// 超过 5 层内部滚动、切层自动滚到可见；切层不重建画布（由画布宿主保持中心与缩放）。
// 低于当前层的楼层行右侧直接带 [👁]：1 键把该层底图垫在当前层下面（level.visibility.levels，仅透出底图画面）。
import { computed, nextTick, ref, watch } from 'vue'
import Icon from '../kit/Icon.vue'

const props = defineProps<{
  levels: ReadonlyArray<{ _id: string; name: string }>
  current: string
  lower?: ReadonlyArray<string>
  below?: ReadonlyArray<string>
  readonly?: boolean
}>()
defineEmits<{ pick: [id: string]; toggleBelow: [id: string] }>()
const box = ref<HTMLElement | null>(null)
const lowerSet = computed(() => new Set(props.lower ?? []))
const belowSet = computed(() => new Set(props.below ?? []))
const hasEye = computed(() => props.levels.some((l) => lowerSet.value.has(l._id)))
const eyeTitle = (l: { _id: string; name: string }): string => {
  const name = l.name || '（未命名层）'
  return belowSet.value.has(l._id)
    ? `取消垫在下面的「${name}」底图`
    : `把「${name}」底图垫在当前层下面（仅透出底图画面，不含棋子与灯光）`
}
watch(() => props.current, async () => { await nextTick(); box.value?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' }) }, { immediate: true, flush: 'post' })
</script>

<template>
  <div ref="box" class="mn-floors" :class="{ 'has-eye': hasEye }" role="group" aria-label="楼层" data-testid="map-floors">
    <div v-for="l in levels" :key="l._id" class="mn-floors__row">
      <button class="mn-floors__item" type="button" :title="l.name" :aria-current="l._id === current ? 'true' : undefined" :data-testid="`map-floor-${l._id}`" @click="$emit('pick', l._id)">{{ l.name }}</button>
      <button
        v-if="lowerSet.has(l._id)"
        class="mn-floors__eye"
        :class="{ 'is-on': belowSet.has(l._id) }"
        type="button"
        :disabled="readonly"
        :aria-pressed="belowSet.has(l._id)"
        :aria-label="eyeTitle(l)"
        :title="eyeTitle(l)"
        :data-testid="`map-floor-below-${l._id}`"
        @click.stop="$emit('toggleBelow', l._id)"
      >
        <Icon name="eye" :size="14" />
      </button>
    </div>
  </div>
</template>
