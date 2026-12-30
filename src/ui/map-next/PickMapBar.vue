<script setup lang="ts">
// 在地图页上挑的时候，画布底部居中 1 行紧凑悬浮条（§3.4 ③）：不遮挡顶栏搜索；整图/本层带名勾选；3 种目的各用直白文案；仅引用模式提供行内链接/信息卡片轻下拉。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import { usePickStore, type PickLook } from '../../stores/pick'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import PickBar from '../kit/PickBar.vue'
import { usePickOnMap } from './map-pick'

const map = useMapStore(), pick = usePickStore(), picks = usePickOnMap()

const sceneRef = computed(() => (map.current ? { kind: 'scene' as const, scene: map.current._id } : null))
const sceneName = computed(() => map.current?.name || '当前地图')
const sceneOn = computed(() => !!sceneRef.value && picks.has(sceneRef.value))
const sceneWhy = computed(() => (sceneRef.value ? picks.why(sceneRef.value) : ''))

const isMulti = computed(() => map.levels.length >= 2 && !!map.current && !!map.level)
const levelRef = computed(() => (isMulti.value ? { kind: 'embedded' as const, scene: map.current!._id, field: 'levels', id: map.level!._id } : null))
const levelName = computed(() => map.level?.name || '本层')
const levelOn = computed(() => !!levelRef.value && picks.has(levelRef.value))
const levelWhy = computed(() => (levelRef.value ? picks.why(levelRef.value) : ''))

const modeHint = computed(() => {
  const m = pick.job?.mode
  if (m === 'ref') return '引用地图 · 点画布或搜地点'
  if (m === 'put') return '放到地图 · 点空白插图钉，点物件挂接'
  if (m === 'relate') return '关联地图 · 点画布或搜地点'
  return pick.job?.title ?? ''
})

// 仅在引用地图进正文模式显示 [以链接插入 ▾]（只提供行内链接 / 信息卡片）
const refLooks = computed(() => {
  if (pick.job?.mode !== 'ref' || !pick.job.looks) return null
  const j = pick.job.looks
  const cardWhy = j.no('card', pick.picked)
  const cur: PickLook = j.at.value === 'card' && !cardWhy ? 'card' : 'name'
  const items: MenuItem[] = [
    { key: 'name', label: '行内链接', checked: cur === 'name' },
    { key: 'card', label: '信息卡片', checked: cur === 'card', ...(cardWhy ? { disabled: true, reason: cardWhy } : {}) },
  ]
  return {
    text: cur === 'card' ? '以卡片插入' : '以链接插入',
    items,
    set: (k: string): void => { j.at.value = k === 'card' ? 'card' : 'name' },
  }
})

const finish = (): void => { void pick.finish() }
</script>

<template>
  <div class="mn-pickbar" data-testid="map-pickbar">
    <PickBar word="已选" :title-text="modeHint" hide-looks compact @finish="finish">
      <template #act>
        <div class="mn-pickbar__targets">
          <button
            v-if="map.current"
            type="button"
            class="trpg-btn trpg-btn--small mn-pickbar__btn"
            :class="{ 'is-on': sceneOn }"
            :aria-pressed="sceneOn"
            :disabled="!!sceneWhy && !sceneOn"
            :title="sceneWhy || `整图：${sceneName}`"
            data-testid="map-pick-scene"
            @click="picks.scene(map.current._id)"
          >{{ sceneOn ? '✓' : '＋' }} 整图：{{ sceneName }}</button>
          <button
            v-if="isMulti"
            type="button"
            class="trpg-btn trpg-btn--small mn-pickbar__btn"
            :class="{ 'is-on': levelOn }"
            :aria-pressed="levelOn"
            :disabled="!!levelWhy && !levelOn"
            :title="levelWhy || `本层：${levelName}`"
            data-testid="map-pick-level"
            @click="picks.level(map.current!._id, map.level!._id, levelName)"
          >{{ levelOn ? '✓' : '＋' }} 本层：{{ levelName }}</button>
        </div>
      </template>
      <template v-if="refLooks" #before-done>
        <MoreMenu class="mn-pickbar__look" :label="refLooks.text" :text="refLooks.text" :items="refLooks.items" testid="map-pick-look" @select="refLooks.set" />
      </template>
    </PickBar>
  </div>
</template>
