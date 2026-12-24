<script setup lang="ts">
// 看不到地图顶栏的地方，限知时多这一行（稿 §5.2）：只要限知就出现，不管这里有没有秘密，所以看不出有没有。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
const map = useMapStore(), on = computed(() => map.local?.sight === 'limited')
</script>

<template>
  <div v-if="on" class="sr" data-testid="sight-row"><span>限知中</span><button type="button" class="ob-link" @click="map.setSight('full')">切到全知</button></div>
</template>
