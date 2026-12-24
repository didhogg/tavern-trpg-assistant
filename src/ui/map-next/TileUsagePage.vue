<script setup lang="ts">
// 图块「用在哪」（设计 §10.4 / A07 的地图一级）：这张贴图在本战役各场景里摆了几件，按场景 + 楼层列出，[定位] 打开那张地图、切到楼层、选中第一件。
//   只列当前打开的战役里能查到的摆放；存档里的旧数据、隐藏项由素材页「用在哪」另行说明，这里不替它们下结论。
import { computed } from 'vue'
import { tileCorners } from '../../core/map/scene-frame'
import { tileUsages } from '../../core/map/tile-usage'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useUiStore } from '../../stores/ui'

const props = defineProps<{ src: string; name: string }>()
const map = useMapStore()
const modal = useModalStore()
const ui = useUiStore()
const usage = computed(() => tileUsages(map.scenes as never, { limited: map.local?.sight === 'limited' }).find((u) => u.src === props.src) ?? null)
function locate(p: { scene: string; level: string; firstId: string }): void {
  modal.closeThen(async () => {
    ui.go('map')
    if (map.current?._id !== p.scene) await map.open(p.scene)
    if (p.level) map.openLevel(p.level)
    map.select('tile', p.firstId)
    const t = map.sceneTiles.find((x) => x.id === p.firstId)
    if (t) { const c = tileCorners(t); map.focusOn({ x: (c[0]![0] + c[2]![0]) / 2, y: (c[0]![1] + c[2]![1]) / 2 }) }
  }, true)
}
</script>

<template>
  <div class="as-usage" data-testid="tile-usage">
    <header class="as-usage__head"><strong data-testid="tile-usage-title">「{{ name }}」用在 {{ usage?.count ?? 0 }} 处</strong></header>
    <ul v-if="usage" class="as-usage__list">
      <li v-for="p in usage.places" :key="`${p.scene}:${p.level}`" data-testid="tile-usage-row">
        <span>{{ p.sceneName || '未命名地图' }}{{ p.levelName ? ` · ${p.levelName}` : '' }} · {{ p.count }} 件</span>
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="tile-usage-locate" @click="locate(p)">定位</button>
      </li>
    </ul>
    <p v-else class="as-edit__hint">这张贴图现在没有在任何地图上摆着。</p>
    <p class="as-edit__hint">只列当前战役里能查到的摆放。</p>
  </div>
</template>
