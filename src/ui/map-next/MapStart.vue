<script setup lang="ts">
// P1 / 未开战役（设计 D04 / D04-B）：
//   P1 未开酒馆聊天：无主壳、全空白底，只留居中同构方框（静默不可点）。
//   未开战役（3A 起 = D04-B 地图库单页）：没有假画布，顶条 [新建战役] [打开存档]，下面就是地图库的同一棵树（地图管理的「地图库书架」），隐藏所有「放入本战役」。
import MapCard from './MapCard.vue'
import MapManagePage from './MapManagePage.vue'

defineProps<{ kind: 'no-chat' | 'no-campaign' }>()
</script>

<template>
  <div class="mn-start" data-testid="map-start" :data-kind="kind">
    <MapCard v-if="kind === 'no-chat'" static icon="globe" title="请先在酒馆中打开一个聊天" sub="打开任意聊天后即可开团用图" testid="map-no-chat" />
    <MapManagePage v-else inline tab="shelf" />
  </div>
</template>
