<script setup lang="ts">
// “墙高”一行（6C-1 §5）：整层高 / 矮墙 5 尺 / 自定。填的是离本层地面的高度，存的时候由外面换成绝对高度。
import { computed, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { feetIn } from '../../core/map/wall-height'
import { gridOf } from '../../core/map/grid'

/** value：null = 整层高；undefined = 选中的几段不一样。 */
const props = defineProps<{ value: { bottom: number; top: number } | null | undefined; disabled?: boolean }>()
const emit = defineEmits<{ set: [value: { bottom: number; top: number } | null] }>()
const map = useMapStore()
const units = computed(() => (map.current ? gridOf(map.current)?.units ?? '' : ''))
const low = computed(() => feetIn(5, units.value) ?? 5)
const isLow = computed(() => !!props.value && props.value.bottom === 0 && props.value.top === low.value)
const typing = ref(false)
const custom = computed(() => typing.value || (!!props.value && !isLow.value))
const bottom = ref(0), top = ref(0)
watch(() => props.value, (v) => { if (v) { bottom.value = v.bottom; top.value = v.top } else { bottom.value = 0; top.value = low.value * 2; typing.value = false } }, { immediate: true })
const bad = computed(() => !(Number.isFinite(bottom.value) && Number.isFinite(top.value) && top.value > bottom.value))
const pick = (v: { bottom: number; top: number } | null): void => { typing.value = false; emit('set', v) }
const commit = (): void => { if (!bad.value) emit('set', { bottom: bottom.value, top: top.value }) }
</script>

<template>
  <div class="mn-bench__row" data-testid="map-bench-wall-height">
    <b>墙高</b>
    <span class="mn-seg" role="group" aria-label="墙高">
      <button class="mn-seg__b" :class="{ 'is-on': value === null && !typing }" type="button" :disabled="disabled" data-testid="map-wall-height-full" @click="pick(null)">整层高</button>
      <button class="mn-seg__b" :class="{ 'is-on': isLow && !typing }" type="button" :disabled="disabled" data-testid="map-wall-height-low" @click="pick({ bottom: 0, top: low })">矮墙 {{ low }} {{ units === 'm' ? '米' : '尺' }}</button>
      <button class="mn-seg__b" :class="{ 'is-on': custom }" type="button" :disabled="disabled" data-testid="map-wall-height-custom" @click="typing = true">自定</button>
    </span>
    <span v-if="custom" class="mn-gf">
      <span>底</span><input v-model.number="bottom" class="trpg-input mn-bench__num" type="number" :disabled="disabled" aria-label="墙底离地高度" data-testid="map-wall-height-bottom" @change="commit" @keydown.stop @keyup.stop>
      <span>~ 顶</span><input v-model.number="top" class="trpg-input mn-bench__num" type="number" :disabled="disabled" aria-label="墙顶离地高度" data-testid="map-wall-height-top" @change="commit" @keydown.stop @keyup.stop>
    </span>
    <span v-if="custom && bad" class="trpg-field__err" role="alert">顶要比底高</span>
    <span v-else-if="value === undefined" class="mn-bench__hint">多个值</span>
  </div>
</template>
