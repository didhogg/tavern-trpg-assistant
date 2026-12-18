<script setup lang="ts">
// 已设玩家底图的那一层 / 那个版本：展开成两行双槽（D08 页签①，12-18 定案）。
//   完整底图：[小缩略] 文件名 [换图]；玩家底图：[小缩略] 文件名 [换图 ▾] [互换 ⇄] [清除]。未设玩家底图的保持单行，不用这个组件。
import { computed } from 'vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import LevelThumb from './LevelThumb.vue'

const props = defineProps<{ scene: string; level: string; version?: string | undefined; baseName: string; playerName: string; disabled: boolean; busy: boolean; swapWhy: string | null; ids: string; baseInputId: string }>()
const emit = defineEmits<{ base: [e: Event]; menu: [key: string]; swap: []; clear: [] }>()
const items = computed<MenuItem[]>(() => [
  { key: 'local', label: '从本地选择图片…', disabled: props.disabled },
  { key: 'other', label: '从本战役其他地图/楼层选取…', disabled: props.disabled },
])
</script>

<template>
  <div class="mn-pair" :data-testid="`set-pair-${ids}`">
    <div class="mn-pair__row">
      <span class="mn-pair__lab">完整底图</span>
      <LevelThumb :scene="scene" :level="level" :version="version" />
      <span class="mn-lv__meta mn-pair__name" :title="baseName">{{ baseName }}</span>
      <label class="trpg-btn trpg-btn--small" :class="{ 'is-disabled': disabled || busy }"><input class="mn-drop__input" type="file" accept="image/*" :disabled="disabled || busy" :data-testid="baseInputId" @change="emit('base', $event)" />换图</label>
    </div>
    <div class="mn-pair__row">
      <span class="mn-pair__lab">玩家底图</span>
      <LevelThumb :scene="scene" :level="level" :version="version" player />
      <span class="mn-lv__meta mn-pair__name" :title="playerName">{{ playerName }}</span>
      <MoreMenu label="换玩家底图" text="换图" :items="items" :testid="`set-player-menu-${ids}`" @select="emit('menu', $event)" />
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="disabled || busy || !!swapWhy" :title="swapWhy ?? '把完整底图和玩家底图对调（可撤销）'" :data-testid="`set-swap-${ids}`" @click="emit('swap')">互换 ⇄</button>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="disabled || busy" :data-testid="`set-player-clear-${ids}`" @click="emit('clear')">清除</button>
    </div>
  </div>
</template>
