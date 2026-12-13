<script setup lang="ts">
// 地图库空间顶栏②右侧的草稿条（设计稿 §8.1.2 + 设计补稿第 6 条）：[↶][↷] 撤销 / 重做草稿 · vN 草稿 · K 项未发布改动 · [放弃草稿] [发布为 vN+1]。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import { discardDraft, publishDraft } from './actions'

const props = defineProps<{ narrow: boolean }>()
const map = useMapStore()
const d = computed(() => map.draft)
const busy = computed(() => map.readOnly || map.editorPending)
const text = computed(() => {
  const x = d.value
  if (!x) return ''
  if (x.mark.kind === 'new') return props.narrow ? '未发布' : '新底本 · 还没发布'
  if (!x.mark.changes) return props.narrow ? `v${x.mark.seq ?? '?'}` : `v${x.mark.seq ?? '?'} · 没有未发布改动`
  return props.narrow ? `v${x.mark.seq ?? '?'}·${x.mark.changes}改` : `v${x.mark.seq ?? '?'} 草稿 · ${x.mark.changes} 项未发布改动`
})
const canPublish = computed(() => !!d.value && (d.value.mark.kind === 'new' || d.value.mark.changes > 0))
</script>

<template>
  <div v-if="d" class="map-draft" data-testid="map-draft">
    <button class="trpg-icon-btn" type="button" title="撤销草稿 (⌘Z)" aria-label="撤销草稿" :disabled="!d.canUndo || busy" data-testid="map-draft-undo" @click="map.undoDraft()"><Icon name="arrow-counter-clockwise" :size="16" /></button>
    <button class="trpg-icon-btn" type="button" title="重做草稿 (⇧⌘Z)" aria-label="重做草稿" :disabled="!d.canRedo || busy" data-testid="map-draft-redo" @click="map.redoDraft()"><Icon name="arrow-clockwise" :size="16" /></button>
    <span class="map-draft__text" data-testid="map-draft-text">{{ text }}</span>
    <button v-if="d.mark.kind !== 'new'" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="!d.mark.changes || busy" data-testid="map-draft-discard" @click="discardDraft()">{{ narrow ? '放弃' : '放弃草稿' }}</button>
    <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="!canPublish || busy" data-testid="map-draft-publish" @click="publishDraft()">{{ narrow ? '发布' : `发布为 v${d.next}` }}</button>
  </div>
</template>
