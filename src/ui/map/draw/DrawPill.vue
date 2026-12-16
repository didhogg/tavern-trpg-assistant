<script setup lang="ts">
// 画图工具的药丸控制条（设计 v5 D03 · T2）：空闲 = 「种类 · 画法 │ [↶][↷] │ [详情 ⌄]」；落笔后多出 [取消本笔] [完成本笔●]。
// [↶][↷] 从工作台标题栏搬来（地图库空间撤销统一在顶栏草稿条，这里不放）。compact（窄画布）= 次要按钮收进 [⋯]。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import { reportError } from '../actions'
import { useMapShell } from '../shell'
import { draw, drawControls, drawKind, modeOf } from './state'

const props = defineProps<{ compact?: boolean }>()
const map = useMapStore()
const shell = useMapShell()
const kind = computed(() => drawKind(draw.kind))
const label = computed(() => { const m = modeOf(kind.value); const ml = kind.value.modes.find((x) => x.id === m)?.label; return ml ? `${kind.value.label}·${ml}` : kind.value.label })
/** 能「完成本笔」的画法：打点的线 / 面（矩形、圆、模板、单段墙点够了自己收）。 */
const finishable = computed(() => { const m = modeOf(kind.value); return m === 'polygon' || m === 'line' || m === 'chain' })
const history = computed(() => map.space !== 'library')
const canUndo = computed(() => !!map.drawHistory.past.length && !map.readOnly)
const canRedo = computed(() => !!map.drawHistory.future.length && !map.readOnly)
const folded = computed(() => !!map.ui?.folded)
const run = (f: () => Promise<void>, what: string) => { f().catch((e: unknown) => reportError(e, what)) }
const undo = () => run(map.undoDraw, '撤销没成功')
const redo = () => run(map.redoDraw, '重做没成功')
const more = computed(() => [
  ...(history.value ? [{ key: 'undo', label: '撤销', icon: 'arrow-counter-clockwise', disabled: !canUndo.value }, { key: 'redo', label: '重做', icon: 'arrow-clockwise', disabled: !canRedo.value }] : []),
  { key: 'fold', label: folded.value ? '展开详情' : '收起详情', icon: folded.value ? 'caret-up' : 'caret-down', sep: history.value },
])
function pick(k: string): void { if (k === 'undo') undo(); else if (k === 'redo') redo(); else shell.setFolded(!folded.value) }
</script>

<template>
  <!-- 窄到要收起时，落笔后连名字也先藏（下面提示行仍写「已点 N 处」），把位置让给 [取消本笔] [完成本笔] -->
  <span v-if="!(props.compact && draw.busy)" class="map-pill__label" data-testid="map-pill-label">{{ label }}</span>
  <template v-if="draw.busy">
    <span class="map-pill__sep" aria-hidden="true" />
    <button class="map-tool" type="button" data-testid="map-draw-cancel" @click="drawControls.cancel()">取消本笔</button>
    <button v-if="finishable" class="map-tool map-tool--primary" type="button" :disabled="!draw.canFinish" :title="draw.canFinish ? '完成这一笔并保存' : '点数还不够'" data-testid="map-draw-finish" @click="drawControls.finish()">完成本笔</button>
  </template>
  <template v-if="!props.compact">
    <template v-if="history">
      <span class="map-pill__sep" aria-hidden="true" />
      <button class="map-tool map-tool--icon" type="button" aria-label="撤销" title="撤销" :disabled="!canUndo" data-testid="map-draw-undo" @click="undo"><Icon name="arrow-counter-clockwise" :size="16" /></button>
      <button class="map-tool map-tool--icon" type="button" aria-label="重做" title="重做" :disabled="!canRedo" data-testid="map-draw-redo" @click="redo"><Icon name="arrow-clockwise" :size="16" /></button>
    </template>
    <span class="map-pill__sep" aria-hidden="true" />
    <button class="map-tool" type="button" :aria-expanded="!folded" data-testid="map-pill-fold" @click="shell.setFolded(!folded)">详情 <Icon :name="folded ? 'caret-up' : 'caret-down'" :size="12" /></button>
  </template>
  <MoreMenu v-else label="更多" icon="dots-three" :items="more" testid="map-pill-more" @select="pick" />
</template>
