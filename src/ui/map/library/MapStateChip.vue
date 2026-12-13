<script setup lang="ts">
// 详情标题下的状态胶囊（设计稿 §8.1.4）：底本 v1 原样 / 本分支已改 [还原单项] / 本分支新建；地图库空间写「草稿」。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { reportError } from '../actions'

const props = defineProps<{ kind: 'feature' | 'note' | 'scene'; id: string; scene?: string }>()
const map = useMapStore()
const st = computed(() => map.entryState(props.kind, props.id, props.scene))
const lib = computed(() => map.space === 'library')
const text = computed(() => {
  const s = st.value
  if (s.state === 'new') return lib.value ? '草稿新加（未发布）' : '本分支新建'
  if (s.state === 'changed') return lib.value ? `基于 v${s.seq ?? '?'} · 草稿已改` : '本分支已改'
  return `底本 v${s.seq ?? '?'} 原样`
})
function restore(): void {
  const s = st.value
  if (s.map && s.key) try { map.restoreBase(s.map, s.key) } catch (e) { reportError(e, '还原没成功') }
}
</script>

<template>
  <div class="map-state" data-testid="map-state" :data-state="st.state">
    <span class="trpg-badge">{{ text }}</span>
    <button v-if="st.state === 'changed'" class="map-link" type="button" :disabled="map.readOnly" data-testid="map-state-restore" @click="restore">{{ lib ? '还原这一项' : '还原单项' }}</button>
  </div>
</template>
