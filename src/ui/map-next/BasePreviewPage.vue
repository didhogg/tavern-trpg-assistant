<script setup lang="ts">
import type { BorrowedUrl } from '../../core/files/asset-urls'
// 底图预览页（设计 §5.4 M2；本战役管理、地图库、地图详情 [预览] 共用，栈内入页，返回回到原来那一行）：
//   楼层 ≥2 才有楼层下拉；该层版本 ≥2 才有版本下拉；设了玩家版才有 [完整 | 玩家]。只在进这一页时才取图，列表和树里不预取大图。
//   三种空态：加载（骨架）、读不出（原因 + 重试）、只有数据（无底图，无按钮）。切楼层 / 版本丢弃晚到的图。
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { levelsOf, type SceneData } from '../../core/map/data'
import { currentVersionOf, versionsOf } from '../../core/map/versions'
import { useAppStore } from '../../stores/app'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'

const props = defineProps<{ scene: string; shelf: boolean; level?: string | null }>()
const map = useMapStore()
const app = useAppStore()
const doc = computed<SceneData | null>(() => (props.shelf ? map.shelfView : map.mapView).scenes.find((s) => s._id === props.scene) ?? null)
const levels = computed(() => (doc.value ? levelsOf(doc.value) : []))
const levelId = ref(props.level ?? levels.value[0]?._id ?? '')
const lv = computed(() => levels.value.find((l) => l._id === levelId.value) ?? levels.value[0])
const versions = computed(() => (lv.value ? versionsOf(lv.value) : []))
const versionId = ref('')
const player = ref(false)
const picked = computed(() => versions.value.find((v) => v.id === versionId.value) ?? null)
const hasPlayer = computed(() => !!(picked.value ? picked.value.player : lv.value && versions.value.length === 0 && playerOfLevel()))
function playerOfLevel(): string | null { const p = (lv.value?.flags?.['trpg-assistant'] as { playerImage?: unknown } | undefined)?.playerImage; return typeof p === 'string' && p ? p : null }
watch(lv, (l) => { const v = l ? versionsOf(l) : []; if (!v.some((x) => x.id === versionId.value)) versionId.value = (l ? currentVersionOf(l)?.id : undefined) ?? v[0]?.id ?? ''; if (!hasPlayer.value) player.value = false }, { immediate: true })
watch(hasPlayer, (h) => { if (!h) player.value = false })
const levelOptions = computed(() => levels.value.map((l) => ({ value: l._id, label: l.name })))
const versionOptions = computed(() => versions.value.map((v) => ({ value: v.id, label: v.name })))
const labelOf = (v: string, o: Array<{ value: string; label: string }>): string => o.find((x) => x.value === v)?.label ?? ''

const state = ref<{ kind: 'loading' } | { kind: 'ready'; url: string } | { kind: 'failed'; why: string } | { kind: 'none' }>({ kind: 'loading' })
let seq = 0
let blobUrl: string | null = null
let lent: BorrowedUrl | null = null
const release = (): void => { if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null } lent?.release(); lent = null }
async function load(): Promise<void> {
  const n = ++seq
  const d = doc.value
  if (!d || !lv.value) { state.value = { kind: 'none' }; return }
  state.value = { kind: 'loading' }
  try {
    const r = await map.levelImageOf(d, lv.value._id, { player: player.value && hasPlayer.value, ...(versions.value.length ? { version: versionId.value } : {}) })
    if (n !== seq) return
    release()
    if (r.state === 'none') state.value = { kind: 'none' }
    else if (r.state === 'asset') { lent = app.svc().assets.borrow(r.src); const url = await lent.url; if (n !== seq) return; state.value = url ? { kind: 'ready', url } : { kind: 'failed', why: '本机里找不到这张底图的文件' } }
    else if (r.state === 'cached' || r.state === 'fetched') { blobUrl = URL.createObjectURL(r.blob); state.value = { kind: 'ready', url: blobUrl } }
    else if (r.state === 'missing') state.value = { kind: 'failed', why: r.reasons.join('；') || '网络已断开或地址暂不可访问' }
    else state.value = { kind: 'none' }
  } catch (e) { if (n === seq) state.value = { kind: 'failed', why: e instanceof Error ? e.message : String(e) } }
}
watch([levelId, versionId, player], () => { void load() }, { immediate: true })
onBeforeUnmount(() => { seq++; release() })
// 滚轮 / 双指缩放、拖动平移
const scale = ref(1)
const pan = ref({ x: 0, y: 0 })
let drag: { x: number; y: number; px: number; py: number } | null = null
const reset = (): void => { scale.value = 1; pan.value = { x: 0, y: 0 } }
watch(state, reset)
function onWheel(e: WheelEvent): void { e.preventDefault(); scale.value = Math.min(8, Math.max(0.5, scale.value * (e.deltaY < 0 ? 1.12 : 1 / 1.12))) }
function onDown(e: PointerEvent): void { drag = { x: e.clientX, y: e.clientY, px: pan.value.x, py: pan.value.y }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
function onMove(e: PointerEvent): void { if (drag) pan.value = { x: drag.px + e.clientX - drag.x, y: drag.py + e.clientY - drag.y } }
const onUp = (): void => { drag = null }
</script>

<template>
  <div class="mn-bp" data-testid="base-preview">
    <div class="mn-bp__bar">
      <SelectField v-if="levels.length >= 2" v-model="levelId" label="楼层" :options="levelOptions" :selected-label="labelOf(levelId, levelOptions)" data-testid="preview-level" />
      <SelectField v-if="versions.length >= 2" v-model="versionId" label="版本" :options="versionOptions" :selected-label="labelOf(versionId, versionOptions)" data-testid="preview-version" />
      <div v-if="hasPlayer" class="trpg-seg" role="group" aria-label="完整或玩家"><button type="button" :aria-pressed="!player" data-testid="preview-full" @click="player = false">完整</button><button type="button" :aria-pressed="player" data-testid="preview-player" @click="player = true">玩家</button></div>
    </div>
    <div class="mn-bp__view" :data-state="state.kind" data-testid="preview-view" @wheel="onWheel" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp">
      <img v-if="state.kind === 'ready'" :src="state.url" :alt="doc?.name ?? ''" draggable="false" :style="{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` }" data-testid="preview-img" />
      <div v-else-if="state.kind === 'loading'" class="lib-skel mn-bp__state" data-testid="preview-loading"><span class="trpg-spinner" />正在读取底图…</div>
      <div v-else-if="state.kind === 'failed'" class="lib-state mn-bp__state" data-testid="preview-failed"><Icon name="warning" :size="18" /><strong>底图读不出来</strong><span>{{ state.why }}</span><button class="trpg-btn trpg-btn--small" type="button" data-testid="preview-retry" @click="load">重试</button></div>
      <div v-else class="lib-state mn-bp__state" data-testid="preview-none"><Icon name="table" :size="18" /><strong>这一层只有数据，没有底图</strong></div>
    </div>
  </div>
</template>
