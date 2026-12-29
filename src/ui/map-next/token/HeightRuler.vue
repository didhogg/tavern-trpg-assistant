<script setup lang="ts">
// 高度尺（P8-6B 指令 §3.1②）：以现在的高度为中心上下各六格；拖圆点、点刻度、滚轮、直接填数都行。
// 同层别的棋子只列画布上看得见的那些（和画布同一份名单，限知下秘密的一枚都不露）。
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { levelsOf } from '../../../core/map/data'
import { groundOf, readHeight } from '../../../core/map/elevation'
import { useMapStore } from '../../../stores/map'
import { useMapMovementStore } from '../../../stores/map-movement'
import { useMapTokensStore } from '../../../stores/map-tokens'

const props = defineProps<{ ids: string[] }>()
const map = useMapStore(), movement = useMapMovementStore(), tokens = useMapTokensStore()

const tokenOf = (id: string) => (map.current ? tokens.spot(map.current._id, id)?.token ?? null : null)
const first = computed(() => (props.ids[0] ? tokenOf(props.ids[0]) : null))
const above = computed(() => (first.value ? movement.aboveOf(first.value) : 0))
const locked = computed(() => map.readOnly || props.ids.every((id) => tokenOf(id)?.locked === true))
const step = computed(() => movement.heightStep)
const unit = computed(() => (!map.gridOn || map.gridOn.units === 'ft' ? '尺' : map.gridOn.units))

const H = 240
const half = computed(() => step.value * 6)
/** 尺子中心：拖的过程中不跳，松手后重新居中。 */
const centre = ref(above.value)
const preview = ref<number | null>(null)
watch(above, (v) => { if (preview.value === null) centre.value = v })
const value = computed(() => preview.value ?? above.value)
const yOf = (v: number): number => Math.max(0, Math.min(H, (centre.value + half.value - v) / (half.value * 2) * H))
const ticks = computed(() => {
  const s = step.value, from = Math.ceil((centre.value - half.value) / s), to = Math.floor((centre.value + half.value) / s)
  return Array.from({ length: to - from + 1 }, (_, i) => (to - i) * s)
})
const others = computed(() => map.sceneObjects.paint.filter((i) => i.collection === 'tokens' && !props.ids.includes(i.id)).flatMap((i) => {
  const t = tokenOf(i.id), v = t ? movement.aboveOf(t) : 0
  return v ? [{ name: i.name || tokens.nameOf(t!), v }] : []
}))
/** 同一高度的写在一行；超出范围的从最近的往外排，不叠在一起。 */
const rows = computed(() => {
  const at = new Map<number, string[]>()
  for (const o of others.value) at.set(o.v, [...(at.get(o.v) ?? []), o.name])
  const top = centre.value + half.value, low = centre.value - half.value
  const list = [...at].map(([v, names]) => ({ v, text: names.join('、'), out: v > top ? '↑' : v < low ? '↓' : '' }))
  const far = (mark: string) => list.filter((x) => x.out === mark).sort((a, b) => Math.abs(a.v - centre.value) - Math.abs(b.v - centre.value))
  const up = far('↑'), down = far('↓')
  return list.map((x) => ({ ...x, y: x.out === '↑' ? -22 * up.indexOf(x) - 12 : x.out === '↓' ? H + 22 * down.indexOf(x) + 14 : yOf(x.v) }))
})
const room = computed(() => ({ marginTop: `${8 + 22 * rows.value.filter((x) => x.out === '↑').length}px`, marginBottom: `${8 + 22 * rows.value.filter((x) => x.out === '↓').length}px` }))
/** 升到了上一层地面的高度：提示一下，不自动换层。 */
const upstairs = computed(() => {
  const scene = map.current, t = first.value
  if (!scene || !t) return null
  const mine = typeof t.level === 'string' ? t.level : map.level?._id, ground = groundOf(scene, mine), at = ground + above.value
  const next = levelsOf(scene).map((l) => ({ id: l._id, name: l.name, ground: groundOf(scene, l._id) })).filter((l) => l.id !== mine && l.ground > ground && at >= l.ground).sort((a, b) => b.ground - a.ground)[0]
  return next ?? null
})

const rail = ref<HTMLElement | null>(null)
let edge: ReturnType<typeof setInterval> | undefined
const stopEdge = (): void => { clearInterval(edge); edge = undefined }
const at = (e: PointerEvent): number => {
  const r = rail.value!.getBoundingClientRect(), v = centre.value + half.value - (e.clientY - r.top) / r.height * half.value * 2, s = e.shiftKey ? 1 : step.value
  return Math.round(v / s) * s
}
function down(e: PointerEvent): void {
  if (locked.value || e.button > 0) return
  e.preventDefault()
  rail.value!.setPointerCapture?.(e.pointerId)
  preview.value = at(e)
}
function move(e: PointerEvent): void {
  if (preview.value === null) return
  const r = rail.value!.getBoundingClientRect(), past = e.clientY < r.top ? 1 : e.clientY > r.bottom ? -1 : 0
  stopEdge()
  // 拖到边外就慢慢往外延
  if (past) edge = setInterval(() => { centre.value += past * step.value; preview.value = (preview.value ?? 0) + past * step.value }, 220)
  else preview.value = at(e)
}
async function up(): Promise<void> {
  stopEdge()
  const v = preview.value
  if (v === null) return
  await movement.setAbove(props.ids, v)
  preview.value = null
  centre.value = above.value
}
const cancel = (): void => { stopEdge(); preview.value = null }
onBeforeUnmount(stopEdge)
function wheel(e: WheelEvent): void {
  if (locked.value || e.ctrlKey || e.metaKey) return
  e.preventDefault()
  const d = e.deltaY || e.deltaX
  if (d) void movement.rise(props.ids, (d < 0 ? 1 : -1) * (e.shiftKey ? 1 : step.value))
}
function typed(e: Event): void {
  const input = e.target as HTMLInputElement, v = readHeight(input.value, above.value)
  if (v !== null) void movement.setAbove(props.ids, v)
  input.value = String(v ?? above.value)
}
const nudge = (dir: 1 | -1, e: MouseEvent): void => void movement.rise(props.ids, dir * (e.shiftKey ? 1 : step.value))
</script>

<template>
  <div class="mn-altr" data-testid="token-height-ruler">
    <p v-if="locked" class="mn-tk-muted">{{ map.readOnly ? '这个窗口只能查看' : '位置锁着，先解开才能改高度' }}</p>
    <div ref="rail" class="mn-altr__rail" :style="room" data-testid="token-height-rail" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="cancel" @wheel="wheel">
      <div v-for="t in ticks" :key="t" class="mn-altr__tick" :class="{ 'is-ground': t === 0 }" :style="{ top: `${yOf(t)}px` }"><i>{{ t === 0 ? '地面' : t }}</i></div>
      <span class="mn-altr__dot" :style="{ top: `${yOf(value)}px` }" data-testid="token-height-dot"></span>
      <button v-for="o in rows" :key="o.v" type="button" class="mn-altr__other" :style="{ top: `${o.y}px` }" :title="`和${o.text}一样高`" :disabled="locked" data-testid="token-height-other" @pointerdown.stop @click="movement.setAbove(ids, o.v)">{{ o.text }} {{ o.v }}{{ o.out ? ` ${o.out}` : '' }}</button>
    </div>
    <div class="mn-alt">
      <button type="button" class="trpg-btn trpg-btn--small" :disabled="locked" aria-label="降一格" data-testid="token-height-down" @click="nudge(-1, $event)">−</button>
      <input class="trpg-input mn-altr__input" type="text" inputmode="numeric" :value="value" :disabled="locked" aria-label="离地高度" data-testid="token-height-input" @change="typed" @keydown.enter="typed" @wheel="wheel">
      <span>{{ unit }}</span>
      <button type="button" class="trpg-btn trpg-btn--small" :disabled="locked" aria-label="升一格" data-testid="token-height-up" @click="nudge(1, $event)">＋</button>
      <button v-if="above" type="button" class="trpg-btn trpg-btn--small" :disabled="locked" data-testid="token-height-land" @click="movement.setAbove(ids, 0)">落地</button>
    </div>
    <p v-if="upstairs" class="mn-alt" data-testid="token-height-upstairs">已经到「{{ upstairs.name }}」的高度<button type="button" class="trpg-btn trpg-btn--small" :disabled="locked" @click="movement.toLevel(ids, upstairs.id)">移到「{{ upstairs.name }}」</button></p>
  </div>
</template>
