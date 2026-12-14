<script setup lang="ts">
// 选一个目标（地图 / 地图集）：拖放的免拖等价（触屏、键盘）。列表按地图树缩进；不能选的灰掉并写原因。
defineProps<{ message: string; options: Array<{ value: string; label: string; depth?: number; disabled?: boolean; hint?: string }>; answer: (v: string | null) => void }>()
</script>

<template>
  <div class="map-form" data-testid="map-pick">
    <p class="map-pos__hint">{{ message }}</p>
    <div class="map-pick" role="listbox">
      <button
v-for="o in options" :key="o.value" class="map-line" type="button" role="option" :disabled="o.disabled" :title="o.hint" :style="{ paddingLeft: `${8 + (o.depth ?? 0) * 14}px` }"
        :data-value="o.value" data-testid="map-pick-option" @click="answer(o.value)">
        {{ o.label }}<span v-if="o.disabled && o.hint" class="map-line__sub">{{ o.hint }}</span>
      </button>
      <div v-if="!options.length" class="map-empty-note">没有可选的地图</div>
    </div>
    <div class="map-actions"><button class="trpg-btn" type="button" @click="answer(null)">取消</button></div>
  </div>
</template>
