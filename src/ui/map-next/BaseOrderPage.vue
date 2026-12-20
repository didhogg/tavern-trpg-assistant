<script setup lang="ts">
// 「重叠时谁在上」小窗（设计 §4.3，导入预览与地图设置共用）：几份底图合成一张时，排在上面的先显示；放大缩小时按各自的缩放级切换。
//   拖 ⋮⋮ 或点 [↑][↓] 都行（不拖也能做）；第一行 [↑]、最后一行 [↓] 灰禁。窄屏只用 [↑][↓]。
//   [完成] 把顺序交给调用方（预览里只改这次计划；地图设置里即生效 + 6 秒可撤销，由调用方做）；[取消] 不改。
import { computed, ref } from 'vue'
import { overlapLine, overlapSpans, zText } from '../../core/map/tile-order'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'

export interface OrderItem { source: string; name: string; sub: string; /** 这一份的真实缩放级范围（瓦片头 / 服务描述里的）；视频、地理栅格没有 = 不画缩放条。 */ range?: { min: number; max: number } }
const props = defineProps<{ items: OrderItem[]; onDone: (order: string[]) => void | Promise<void> }>()
const modal = useModalStore()
const rows = ref<OrderItem[]>([...props.items])
const busy = ref(false)
const failure = ref('')
const drag = ref<number | null>(null)

function move(i: number, d: -1 | 1): void {
  const j = i + d
  if (j < 0 || j >= rows.value.length) return
  const next = [...rows.value]
  ;[next[i], next[j]] = [next[j]!, next[i]!]
  rows.value = next
}
function drop(to: number): void {
  const from = drag.value
  drag.value = null
  if (from === null || from === to) return
  const next = [...rows.value]
  const [x] = next.splice(from, 1)
  next.splice(to, 0, x!)
  rows.value = next
}
// 缩放条（设计 §4.6.2）：每份一条按实际级别范围画；重叠区写一句「zA–zB 重叠：显示『上面那份』」；没有范围的份不画条
const ranged = computed(() => rows.value.flatMap((r) => (r.range ? [{ name: r.name, min: r.range.min, max: r.range.max }] : [])))
const axis = computed(() => (ranged.value.length ? { lo: Math.min(...ranged.value.map((r) => r.min)), hi: Math.max(...ranged.value.map((r) => r.max)) } : null))
const barStyle = (r: OrderItem): Record<string, string> | undefined => { const a = axis.value; if (!a || !r.range) return undefined; const n = a.hi - a.lo + 1; return { left: `${((r.range.min - a.lo) / n) * 100}%`, width: `${((r.range.max - r.range.min + 1) / n) * 100}%` } }
const overlaps = computed(() => overlapSpans(ranged.value).map(overlapLine))
const changed = (): boolean => rows.value.some((r, i) => r.source !== props.items[i]!.source)
async function done(): Promise<void> {
  if (busy.value) return
  if (!changed()) { modal.done(); return }
  busy.value = true; failure.value = ''
  try { await props.onDone(rows.value.map((r) => r.source)); modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <div class="mn-form mn-order" data-testid="base-order">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="base-order-failure"><Icon name="warning" :size="14" />没有排成功：{{ failure }}</p>
    <p class="mn-order__lead">排在上面的先显示；放大缩小时按各自的缩放级切换。</p>
    <ol class="mn-order__list">
      <li v-for="(r, i) in rows" :key="r.source" class="mn-order__row" :data-testid="`base-order-row`" draggable="true" @dragstart="drag = i" @dragover.prevent @drop.prevent="drop(i)">
        <span class="mn-order__grip" aria-hidden="true"><Icon name="dots-six-vertical" :size="16" /></span>
        <b class="mn-order__n">{{ i + 1 }}</b>
        <span class="mn-order__name" :title="r.name">{{ r.name }}</span>
        <small class="mn-order__sub">{{ r.sub }}</small>
        <span v-if="axis && r.range" class="mn-order__track" :title="zText(r.range.min, r.range.max)" data-testid="base-order-bar"><i class="mn-order__bar" :style="barStyle(r)" /></span>
        <span class="mn-order__btns">
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="i === 0" :aria-label="`${r.name} 往上`" data-testid="base-order-up" @click="move(i, -1)"><Icon name="caret-up" :size="14" /></button>
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="i === rows.length - 1" :aria-label="`${r.name} 往下`" data-testid="base-order-down" @click="move(i, 1)"><Icon name="caret-down" :size="14" /></button>
        </span>
      </li>
    </ol>
    <div v-if="axis" class="mn-order__scale" data-testid="base-order-scale"><span>{{ `z${axis.lo}` }}</span><span>{{ `z${axis.hi}` }}</span></div>
    <p v-for="o in overlaps" :key="o" class="mn-order__overlap" data-testid="base-order-overlap">{{ o }}</p>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="base-order-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-autofocus data-testid="base-order-done" @click="done">完成</button>
    </div>
  </div>
</template>
