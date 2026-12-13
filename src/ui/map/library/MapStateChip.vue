<script setup lang="ts">
// 详情标题下的一行紧凑状态条（设计稿 §8.1.1 右栏）：只在这一项相对书架有修改时出现「本战役已改 [还原此项]」；原样或仅本战役时不显示，不占高度。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { reportError } from '../actions'

const props = defineProps<{ kind: 'feature' | 'note' | 'scene'; id: string; scene?: string }>()
const map = useMapStore()
const st = computed(() => map.entryState(props.kind, props.id, props.scene))
function restore(): void {
  const s = st.value
  if (s.map && s.key) try { map.restoreBase(s.map, s.key) } catch (e) { reportError(e, '还原没成功') }
}
</script>

<template>
  <div v-if="st.state === 'changed'" class="map-state" data-testid="map-state" data-state="changed">
    <span>本战役已改</span>
    <button class="map-link" type="button" :disabled="map.readOnly" data-testid="map-state-restore" @click="restore">还原此项</button>
  </div>
</template>
