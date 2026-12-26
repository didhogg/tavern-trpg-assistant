<script setup lang="ts">
// 选中的是哪一种，就拿哪一份说明；画的都是 ObjectPane。以后墙、灯、声源能点中了，也是多一份说明。
import ObjectPane from './ObjectPane.vue'
import { useFeatureModel } from './feature'
import { useSceneModel } from './scene'
import { usePinModel } from './pin'
import { useSvgModel } from './svg'
import { useTileModel } from './tile'

const props = defineProps<{ kind: 'feature' | 'tile' | 'pin' | 'svg' | 'object'; id: string }>()
const model = { feature: useFeatureModel, tile: useTileModel, pin: usePinModel, svg: useSvgModel, object: useSceneModel }[props.kind](props.id)
</script>

<template><ObjectPane v-if="model" :model="model" /></template>
