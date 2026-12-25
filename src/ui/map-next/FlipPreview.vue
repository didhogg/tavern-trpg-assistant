<script setup lang="ts">
// 导入预览里的「上下翻过来」（稿 §10.1）：文件没写哪边朝上。底图上叠着点位，选"就这样"或"上下翻过来"，图当场跟着变。
import { computed, onMounted, ref, watch } from 'vue'
import type { Flip } from '../../core/map/content/plan-flip'
import { useImageSrc } from '../kit/use-image'

const props = defineProps<{ flip: Flip; name: string; /** 这张图的底图；没有 = 只画点。 */ picture: string; points: () => Promise<Array<[number, number]>>; readOnly?: boolean }>()
const emit = defineEmits<{ set: [on: boolean] }>()
const url = useImageSrc(() => props.picture)
const spots = ref<Array<[number, number]>>([])
async function load(): Promise<void> { try { spots.value = await props.points() } catch (e) { console.warn('[trpg-assistant] 缩略图的点位读不出来', e) } }
onMounted(() => void load())
watch(() => props.flip.source, () => void load())
const radius = computed(() => Math.max(props.flip.frame.width, props.flip.frame.height) / 130)
const at = (y: number): number => (props.flip.flipped ? props.flip.frame.height - y : y)
</script>

<template>
  <div class="mn-flip" data-testid="import-flip">
    <p v-if="flip.why" class="mn-prev__lead" data-testid="import-flip-why">「{{ name }}」{{ flip.why }}</p>
    <template v-else>
      <p class="mn-prev__lead">「{{ name }}」没写哪边朝上，看看点位对不对得上底图：</p>
      <svg class="mn-flip__map" :viewBox="`0 0 ${flip.frame.width} ${flip.frame.height}`" preserveAspectRatio="none" :style="{ aspectRatio: `${flip.frame.width} / ${flip.frame.height}` }" role="img" :aria-label="flip.flipped ? '上下翻过来以后的点位' : '照原样的点位'" data-testid="import-flip-map">
        <image v-if="url" :href="url" x="0" y="0" :width="flip.frame.width" :height="flip.frame.height" preserveAspectRatio="none" />
        <circle v-for="(p, i) in spots" :key="i" class="mn-flip__spot" :cx="p[0]" :cy="at(p[1])" :r="radius" />
      </svg>
      <div class="mn-prev__choice" role="radiogroup" aria-label="哪边朝上">
        <label class="mn-prev__radio"><input type="radio" :name="`flip-${flip.source}`" :checked="!flip.flipped" :disabled="readOnly" data-testid="import-flip-keep" @change="emit('set', false)" />就这样</label>
        <label class="mn-prev__radio"><input type="radio" :name="`flip-${flip.source}`" :checked="flip.flipped" :disabled="readOnly" data-testid="import-flip-on" @change="emit('set', true)" />上下翻过来</label>
      </div>
    </template>
  </div>
</template>
