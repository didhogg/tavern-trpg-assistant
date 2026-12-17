<script setup lang="ts">
// T2 底栏的「吸附：[吸附网格 | 自由]」互斥两选一（四态共用）；没校准网格时 [吸附网格] 灰禁并附 [去校准]。
import { useMapTools } from './tools'
const tools = useMapTools()
</script>

<template>
  <span class="mn-snapgrp" data-testid="map-bench-snaprow">
    <b>吸附</b>
    <span class="mn-seg" role="group" aria-label="吸附" data-testid="map-bench-snap"><button class="mn-seg__b" :class="{ 'is-on': tools.snapOn }" type="button" :disabled="!tools.snapAvail" :aria-pressed="tools.snapOn" data-testid="map-bench-snap-grid" @click="tools.setSnap(true)">吸附网格</button><button class="mn-seg__b" :class="{ 'is-on': !tools.snapOn }" type="button" :aria-pressed="!tools.snapOn" data-testid="map-bench-snap-free" @click="tools.setSnap(false)">自由</button></span>
    <button v-if="!tools.snapAvail" class="mn-link" type="button" data-testid="map-bench-snap-calibrate" @click="tools.select('grid')">去校准</button>
  </span>
</template>
