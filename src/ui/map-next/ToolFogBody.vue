<script setup lang="ts">
// [迷雾] 下栏（6C-3 §5）。
import { useFogTool } from './fog-tool'
const fog = useFogTool()
</script>

<template>
  <div class="mn-fog" data-testid="map-fog-body">
    <div class="mn-bench__row">
      <span class="mn-seg" role="group" aria-label="揭开还是遮盖">
        <button class="mn-seg__b" :class="{ 'is-on': fog.mode === 'reveal' }" type="button" :aria-pressed="fog.mode === 'reveal'" data-testid="map-fog-reveal" @click="fog.mode = 'reveal'">揭开</button>
        <button class="mn-seg__b" :class="{ 'is-on': fog.mode === 'forget' }" type="button" :aria-pressed="fog.mode === 'forget'" data-testid="map-fog-forget" @click="fog.mode = 'forget'">遮盖</button>
      </span>
      <span class="mn-seg mn-seg--wrap" role="group" aria-label="形状">
        <button v-for="s in fog.shapes" :key="s.v" class="mn-seg__b" :class="{ 'is-on': fog.shape === s.v }" type="button" :aria-pressed="fog.shape === s.v" :data-testid="`map-fog-${s.v}`" @click="fog.shape = s.v">{{ s.label }}</button>
      </span>
      <label v-if="fog.shape === 'brush'" class="mn-gf">画笔大小<input v-model.number="fog.size" type="range" min="0.5" max="12" step="0.5" data-testid="map-fog-size"><span>{{ fog.size }} 格</span></label>
    </div>
    <div class="mn-bench__row">
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-fog-all-reveal" @click="fog.whole('reveal')">全部揭开</button>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-fog-all-forget" @click="fog.whole('forget')">全部遮住</button>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-fog-reset" @click="fog.whole('reset')">重置探索</button>
    </div>
    <p class="mn-tk-muted">按住 Alt 临时反过来；手动改的和走路探开的是同一份</p>
  </div>
</template>
