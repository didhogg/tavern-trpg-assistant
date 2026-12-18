<script setup lang="ts">
// 「合并到其他楼层作为版本」确认小弹窗（设计 D08-V「合并」；设计稿没画选层之后的确认步骤，沿用「改上级」同一种小弹窗）：
//   说清楚会发生什么：被合并楼层的底图成为目标楼层的版本，它名下的东西改挂目标楼层并与目标共用，被合并楼层从列表里消失；一步撤销。
//   两边都有自己的数据（墙、灯、手画…）时多写一句「合并后叠在一起、不去重」。取消 / ✕ / Esc = 0 写入。
import { computed, ref } from 'vue'
import { levelsOf } from '../../core/map/data'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ scene: string; from: string; into: string }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const sc = computed(() => map.scenes.find((s) => s._id === props.scene) ?? null)
const nameOf = (id: string): string => (sc.value ? levelsOf(sc.value).find((l) => l._id === id)?.name ?? '' : '')
const why = computed(() => map.mergeFloorBlocker(props.scene, props.from, props.into))
const impact = computed(() => (why.value ? { fromOwn: 0, intoOwn: 0 } : map.mergeFloorImpact(props.scene, props.from, props.into)))
const busy = ref(false)
const failure = ref('')
const canGo = computed(() => !busy.value && !map.readOnly && !why.value)
async function go(): Promise<void> {
  if (!canGo.value) return
  busy.value = true; failure.value = ''
  try {
    const r = await map.mergeFloorAsVersion(props.scene, props.from, props.into)
    for (const w of r.warnings) toast.info(w)
    modal.close(true)
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="map-merge-version" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="map-merge-failure"><Icon name="warning" :size="14" />没有合并成功：{{ failure }}</p>
    <p v-if="why" class="trpg-field__err mn-form__fail" data-testid="map-merge-blocked"><Icon name="warning" :size="14" />{{ why }}</p>
    <p class="mn-form__lead">把「{{ nameOf(from) }}」合并到「{{ nameOf(into) }}」，作为它的一个版本</p>
    <ul class="mn-merge__list">
      <li>「{{ nameOf(from) }}」的底图和玩家版会成为「{{ nameOf(into) }}」的版本，可以在画布右下的版本胶囊里切换。</li>
      <li>它名下的地点、手画、墙灯、位置、来源数据改挂到「{{ nameOf(into) }}」，从此各版本共用。</li>
      <li>「{{ nameOf(from) }}」这一层会从地图里消失；合并后几秒内可以撤销，一步回到合并前。</li>
      <li v-if="impact.fromOwn > 0 && impact.intoOwn > 0" class="mn-merge__warn" data-testid="map-merge-both">两层各有自己的数据（{{ nameOf(from) }} {{ impact.fromOwn }} 项、{{ nameOf(into) }} {{ impact.intoOwn }} 项），合并后叠在一起，不会自动去重。</li>
    </ul>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="map-merge-cancel" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canGo" data-testid="map-merge-go">合并为版本</button>
    </div>
  </form>
</template>
