<script setup lang="ts">
// 地点摘要（P8-5E 设计 E04.3）：点正文里的地点药丸看到的小页——名字、路径（地图 › 图层）、它的笔记；[在地图上看 ▸] 关闭弹窗跳过去，提示条给「回到…」。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import NotesSection from './NotesSection.vue'
import { goToPlace } from './open-target'
import type { HolderRef } from '../../../core/map/refs'

const props = defineProps<{ /** 地点键：「图层/要素」或「scene:地图编号」。 */ place: string; from?: { note: string; page?: string; name: string } }>()
const map = useMapStore()
const info = computed(() => {
  if (props.place.startsWith('scene:')) { const s = map.scenes.find((x) => x._id === props.place.slice(6)); return s ? { name: s.name, path: '地图', holder: { kind: 'scene', scene: s._id } as HolderRef } : null }
  const i = props.place.indexOf('/')
  const h = map.featureAnywhere(props.place)
  if (!h) return null
  const sc = map.scenes.find((s) => s._id === h.layer.scene)
  return { name: map.featureLabel(props.place) || '未命名', path: `${sc?.name ?? ''} › ${h.layer.name}`, holder: { kind: 'feature', layer: props.place.slice(0, i), feature: props.place.slice(i + 1) } as HolderRef }
})
</script>

<template>
  <div class="nt-sum" data-testid="place-summary">
    <p v-if="!info" class="nt-dlg__muted" data-testid="place-summary-gone">这个地点已经找不到了（可能那张地图没打开，或它被删了）。</p>
    <template v-else>
      <strong data-testid="place-summary-name">{{ info.name }}</strong>
      <p class="nt-dlg__muted" data-testid="place-summary-path">{{ info.path }}</p>
      <NotesSection :holder="info.holder" :title="info.name" readonly />
      <button class="trpg-btn" type="button" data-testid="place-summary-go" @click="goToPlace(place, from)">在地图上看 ▸</button>
    </template>
  </div>
</template>
