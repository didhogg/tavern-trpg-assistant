<script setup lang="ts">
// 在地图页上挑的时候，画布顶上那一条（稿 §5.5.6）：给谁、已选几个、[选这张地图]、[取消]、收尾。Esc = 取消。
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { usePickStore } from '../../stores/pick'
import PickBar from '../kit/PickBar.vue'
import { usePickOnMap } from './map-pick'

const map = useMapStore(), pick = usePickStore(), modal = useModalStore(), picks = usePickOnMap()
const here = computed(() => (map.current ? { kind: 'scene' as const, scene: map.current._id } : null)), on = computed(() => !!here.value && picks.has(here.value)), why = computed(() => (here.value ? picks.why(here.value) : ''))
const finish = (): void => { void pick.finish() }
function keys(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.keyCode === 229 || modal.isOpen || map.overlapCard) return
  e.preventDefault(); pick.cancel()
}
onMounted(() => window.addEventListener('keydown', keys))
onBeforeUnmount(() => window.removeEventListener('keydown', keys))
</script>

<template>
  <div class="mn-pickbar" data-testid="map-pickbar">
    <PickBar word="已选" @finish="finish">
      <template #act><button v-if="map.current" type="button" class="trpg-btn" :aria-pressed="on" :disabled="!!why && !on" :title="why || undefined" data-testid="map-pick-scene" @click="picks.scene(map.current._id)">{{ on ? '不选这张地图' : '选这张地图' }}</button></template>
    </PickBar>
  </div>
</template>
