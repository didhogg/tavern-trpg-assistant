<script setup lang="ts">
// 左栏「地图」搜索框右边的 [⇅]（设计 v6 D05）：全部展开 / 全部收起。树没挂上或没有能展开的 = 灰掉。
import { computed } from 'vue'
import Icon from '../../kit/Icon.vue'
import { leftTreeAll } from './tree-all'

const open = computed(() => leftTreeAll.value?.allOpen() ?? false)
const label = computed(() => (open.value ? '全部收起' : '全部展开'))
</script>

<template>
  <button class="trpg-icon-btn map-filter__aside" type="button" :aria-label="label" :title="label" :disabled="!leftTreeAll?.any()" data-testid="map-tree-all" @click="leftTreeAll?.toggle()">
    <Icon :name="open ? 'arrows-in-line-vertical' : 'arrows-out-line-vertical'" :size="16" />
  </button>
</template>
