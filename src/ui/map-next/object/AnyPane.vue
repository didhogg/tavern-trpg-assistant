<script setup lang="ts">
// 选中的是哪一种，就拿哪一份说明；画的都是 ObjectPane。以后墙、灯、声源能点中了，也是多一份说明。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import TokenPane from '../token/TokenPane.vue'
import ObjectPane from './ObjectPane.vue'
import { useFeatureModel } from './feature'
import { useSceneModel } from './scene'
import { usePinModel } from './pin'
import { useSvgModel } from './svg'
import { useTileModel } from './tile'

const props = defineProps<{ kind: 'feature' | 'tile' | 'pin' | 'svg' | 'object'; id: string; pin?: string }>()
const map = useMapStore()
/** 棋子有自己的面板。 */
const token = props.kind === 'object' && props.id.startsWith('tokens:') ? props.id.slice(7) : null
const base = token ? computed(() => null) : { feature: useFeatureModel, tile: useTileModel, pin: usePinModel, svg: useSvgModel, object: useSceneModel }[props.kind](props.id)
/** 导入的场景图钉：说明照原来那一份，加上它指着的笔记，名字和画布上悬停的是同一个。 */
const model = computed(() => {
  const m = base.value, s = map.current
  if (!m || !s || !props.pin) return m
  const to = map.pinnedBy(s._id, props.pin), name = map.sceneObjects.items.find((i) => i.key === `notes:${props.pin}`)?.name
  return to ? { ...m, pin: { scene: s._id, id: props.pin, ...to }, name: name ?? m.name } : m
})
</script>

<template>
  <TokenPane v-if="token && map.current" :key="token" :scene="map.current._id" :id="token" />
  <ObjectPane v-else-if="model" :model="model" />
</template>
