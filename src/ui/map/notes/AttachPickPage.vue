<script setup lang="ts">
// [＋ 挂到其他地点 / 地图]（骨架 §7.8.3 挂接控制台）：两类——地点要素（默认当前地图，可切全部地图）、地图（地图说明 = 官方 Scene.journal，一张图只放一条，换掉时写明）。
//   7b [关联 → 相关地点 ＋] 也用这一页（taken = 已关联的，不能再选；self = 自己）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { featureName } from '../../../core/map/layers'
import Icon from '../../kit/Icon.vue'

const props = defineProps<{ noteId?: string; taken?: string[]; self?: string; onAnswer: (v: string | null) => void }>()
const map = useMapStore()
const kind = ref<'feature' | 'map'>('feature')
const scope = ref<'scene' | 'all'>('scene')
const q = ref('')
const held = computed(() => new Set([...(props.taken ?? (props.noteId ? (map.holders.get(props.noteId) ?? []).map((h) => (h.kind === 'scene' ? `scene:${h.scene}` : h.key)) : [])), ...(props.self ? [props.self] : [])]))
const heldLabel = (k: string) => (k === props.self ? '自己' : props.taken ? '已关联' : '已挂')
const hit = (t: string) => !q.value.trim() || t.toLowerCase().includes(q.value.trim().toLowerCase())
const names = computed(() => new Map(map.scenes.map((s) => [s._id, s.name])))
const rows = computed(() => {
  if (kind.value === 'map') {
    return map.scenes.filter((s) => hit(s.name)).map((s) => {
      const other = props.noteId && typeof (s as { journal?: unknown }).journal === 'string' && (s as { journal?: string }).journal !== props.noteId ? map.noteById.get((s as { journal?: string }).journal!) : null
      return { key: `scene:${s._id}`, icon: 'map-trifold', label: s.name, badge: other ? `会换掉现在的说明「${other.name || '无标题'}」` : map.atlasName(map.atlasOf(s)) }
    })
  }
  const layers = scope.value === 'scene' && map.current ? map.allLayers.filter((l) => l.scene === map.current!._id) : map.allLayers
  return layers.flatMap((l) => l.features.map((f) => ({ key: `${l.id}/${f.id}`, icon: 'map-pin', label: featureName(l, f), badge: `${names.value.get(l.scene) ?? ''} · ${l.name}` }))).filter((r) => hit(r.label)).slice(0, 200)
})
</script>

<template>
  <div class="trpg-confirm map-ref-pick" data-testid="note-attach-page">
    <input v-model="q" class="map-input" type="search" placeholder="输入名字搜索…" aria-label="搜要挂到的地方" data-autofocus data-testid="note-attach-search">
    <div class="map-ref-pick__tabs" role="tablist" aria-label="挂到哪类">
      <button class="map-chip" type="button" role="tab" :aria-selected="kind === 'feature'" @click="kind = 'feature'"><Icon name="map-pin" :size="12" />地点要素</button>
      <button class="map-chip" type="button" role="tab" :aria-selected="kind === 'map'" data-testid="note-attach-tab-map" @click="kind = 'map'"><Icon name="map-trifold" :size="12" />地图</button>
    </div>
    <div v-if="kind === 'feature'" class="map-ref-pick__sub" role="radiogroup" aria-label="范围">
      范围
      <button class="map-chip" type="button" role="radio" :aria-checked="scope === 'scene'" @click="scope = 'scene'">当前地图（{{ map.current?.name ?? '无' }}）</button>
      <button class="map-chip" type="button" role="radio" :aria-checked="scope === 'all'" @click="scope = 'all'">全部地图</button>
    </div>
    <div class="trpg-confirm__scroll map-note-pick">
      <button v-for="r in rows" :key="r.key" class="map-note-pick__row" type="button" :disabled="held.has(r.key)" data-testid="note-attach-row" @click="onAnswer(r.key)">
        <span><Icon :name="r.icon" :size="14" />{{ r.label }}</span><small>{{ held.has(r.key) ? heldLabel(r.key) : r.badge }}</small>
      </button>
      <p v-if="!rows.length" class="map-empty">没有找到</p>
    </div>
    <div class="trpg-confirm__actions"><button class="trpg-btn" type="button" @click="onAnswer(null)">取消</button></div>
  </div>
</template>
