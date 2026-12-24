<script setup lang="ts">
// 地点卡片（P8-5E 设计 E04.3、稿 §5.9.16）：点正文里的地点、点【关联】里地图上的东西看到的小页——名字、在哪、它自己的笔记和关联；[在地图上看] 关闭弹窗跳过去，提示条给「回到…」。
import { computed } from 'vue'
import { refKey, type HolderRef } from '../../../core/map/refs'
import { useMapStore } from '../../../stores/map'
import ObjectNotesTabs from './ObjectNotesTabs.vue'
import { goToObject, goToPlace, type From } from './open-target'
import { useNotesUi } from './use-notes'

const props = defineProps<{ place: Extract<HolderRef, { kind: 'scene' | 'feature' | 'embedded' }> & { /** 指着哪一层楼。 */ level?: string }; from?: From }>()
const map = useMapStore(), ui = useNotesUi()
const sceneName = (id: string): string => map.scenes.find((s) => s._id === id)?.name ?? ''
const holder = computed<HolderRef>(() => { const { level: _level, ...h } = props.place as { level?: string }; return h as HolderRef })
const info = computed(() => {
  const h = props.place, v = ui.viewKey(refKey(holder.value))
  if (!v || v.state === 'gone') return null
  if (h.kind === 'scene') { const lv = (map.scenes.find((s) => s._id === h.scene) as { levels?: Array<{ _id: string; name: string }> } | undefined)?.levels?.find((l) => l._id === h.level); return { name: v.name, path: lv ? `地图 › ${lv.name}` : '地图' } }
  if (h.kind === 'embedded') return { name: v.name, path: sceneName(h.scene) }
  const hit = map.featureAnywhere(`${h.layer}/${h.feature}`)
  return hit ? { name: v.name, path: `${sceneName(hit.layer.scene)} › ${hit.layer.name}` } : null
})
function go(): void { const h = props.place; if (h.kind === 'embedded') goToObject(h, props.from); else if (h.kind === 'scene') goToPlace(`scene:${h.scene}`, props.from, h.level); else goToPlace(`${h.layer}/${h.feature}`, props.from) }
</script>

<template>
  <div class="nt-sum" data-testid="place-summary">
    <p v-if="!info" class="nt-dlg__muted" data-testid="place-summary-gone">这个地方已经找不到了（可能那张地图没打开，或它被删了）。</p>
    <template v-else>
      <strong data-testid="place-summary-name">{{ info.name }}</strong>
      <p class="nt-dlg__muted" data-testid="place-summary-path">{{ info.path }}</p>
      <button class="trpg-btn" type="button" data-testid="place-summary-go" @click="go">{{ place.kind === 'scene' ? '打开这张地图' : '在地图上看' }} ▸</button>
      <ObjectNotesTabs :holder="holder" :title="info.name" />
    </template>
  </div>
</template>
