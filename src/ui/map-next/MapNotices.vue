<script setup lang="ts">
// 顶左轻条（设计 D07 / D28，a5fe6510 M1-2）：在工具丸正下方 6px，非阻断。只放真能做的按钮，后续阶段的按钮不画。
//   仅数据画布：只有文字；解析缓存缺失：[重新读取数据]（真可用，由用户主动点，绝不自动重建）；坐标未对齐：只有文字。
import { computed } from 'vue'
import { baseOf } from '../../core/map/base'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { useMapTools } from './tools'
import { openAddMap } from './add-map'
import { openAlign } from './open-b2'
import { askConfirm } from '../kit/confirm'
import { useToastStore } from '../../stores/toast'
import { useRebuild } from './rebuild'
import { openSettings } from './open-settings'
import { useMapSightStore } from '../../stores/map-sight'
import { useMapTokensStore } from '../../stores/map-tokens'
import { armed } from './token/placing'

const map = useMapStore()
const tools = useMapTools()
const rb = useRebuild()
const hasVector = computed(() => { const i = map.featureItems; return i.regions.length + i.streets.length + i.markers.length > 0 })
/** 真的没有任何底图才叫「仅数据画布」：图片底图、层上挂的瓦片 / 视频 / 地理栅格底图（basesOn）、场景自带的图块都算有底图。 */
const dataOnly = computed(() => !!map.level && !!map.current && hasVector.value && baseOf(map.level).kind !== 'image' && !map.basesOn(map.current._id, map.level._id).length && !map.sceneTiles.length)
const dataCount = computed(() => map.sceneLayers.length)
/** 工具轻提示（D03-M3 第 1 条）：画线 / 面落笔中的操作提示；窄画布上 T1 的读数与 [去校准] 移到这里。 */
const strokeHint = computed(() => (tools.strokeN > 0 ? `已点 ${tools.strokeN} 处 · 双击/Enter 完成 · Backspace/Ctrl+Z 撤上一点` : ''))
const measureHint = computed(() => (tools.active === 'measure' && tools.env.canvasW < 460 && tools.mText ? `总长 ${tools.mText}${tools.snapAvail ? '' : '（比例未校准）'}` : ''))
/** 文件名里认出的网格规格（T4 未校准图的一键套用）：「24×16（约 140 px/格）」/「140 ppi（约 140 px/格）」。 */
const fnText = computed(() => {
  const g = tools.filenameGrid
  if (!g) return ''
  const n = (v: number): string => (Number.isInteger(v) ? String(v) : v.toFixed(1))
  return `${g.via === 'ppi' ? `${Math.round(g.size)} ppi` : `${n(g.cols)}×${n(g.rows)}`}（约 ${Math.round(g.size)} px/格）`
})
/** 六边形校准时的「自动对齐」提示条；切到方格时换回上面那条「文件名标注」，两条不同时出现。 */
const autoTip = computed(() => {
  const g = tools.grid
  if (tools.active !== 'grid' || !g.isHex) return null
  const phase = g.auto
  if (phase === 'idle' && g.tipClosed) return null
  const text = { idle: '可以自动找图上印的格线', running: '正在找格线…', found: '已经贴上格线。放大看看远处，对就应用', switched: `图上是${g.kind === 'rows' ? '尖朝上' : '平朝上'}的，已经换过来`, notfound: '没认出格线。拖 ⊕ 来对', unreadable: '这张底图读不了画面，自动找不了。拖 ⊕ 来对' }[phase]
  return { phase, text }
})
/** 这一层画不出来的数据和各自的原因（和地图树 [!] 同一份判断，drawState）：不再一句「对不上」概括所有原因。 */
const bad = computed(() => (map.current && map.level ? map.mismatchLevels.get(map.current._id)?.get(map.level._id) ?? [] : []))
const reasons = computed(() => [...new Set(bad.value.map((b) => b.reason))])
const mismatchText = computed(() => `${bad.value.length} 份数据暂未显示：${reasons.value[0] ?? ''}${reasons.value.length > 1 ? `（另有 ${reasons.value.length - 1} 种原因，见地图树的 [!]）` : ''}`)
/** 只有原因确实是「缺位置、手工能解决」才给对齐入口。 */
const canAlign = computed(() => reasons.value.some((r) => /手动对齐/.test(r)))
const misaligned = computed(() => !!map.current && !!map.level && (map.mismatchLevels.get(map.current._id)?.get(map.level._id)?.length ?? 0) > 0)

/** 位置修复（执行规划 §2.3 C）：这一层的位置是以前按数据范围推出来的，底图自己有准确的位置。只在能证明时出现；先看前后差别，确认才写，6 秒内可撤销。 */
const toast = useToastStore()
const repair = computed(() => (map.current && map.level ? map.repairPlan(map.current._id, map.level._id) : null))
async function runRepair(): Promise<void> {
  const p = repair.value
  if (!p) return
  const sz = (s: { width: number; height: number } | null): string => (s ? `${s.width} × ${s.height} 像素` : '没有记录')
  const crs = (c: string | undefined): string => c ?? '没写'
  const ok = await askConfirm({
    title: '按底图重新定位',
    message: p.blocker ?? `「${p.levelName || p.sceneName}」的位置是导入时按数据分布范围推出来的，底图（瓦片 / 栅格）自己带着准确的位置。按底图重新定位后，${p.dataLayers} 份数据会按各自的坐标落到底图上的正确位置，数据原件不改。`,
    sections: [
      { title: '现在', items: [`场景大小 ${sz(p.before.size)}`, `位置依据：数据范围（坐标系 ${crs(p.before.georef?.crs)}）`], tone: 'info' },
      { title: '修复后', items: [`场景大小 ${sz(p.after.size)}`, `位置依据：底图（坐标系 ${crs(p.after.georef.crs)}）`], tone: 'info' },
      ...(p.blocker ? [{ title: '为什么这次不能自动修', items: [p.blocker], tone: 'must' as const }] : [{ title: '保留不动', items: ['数据的原始坐标和原件', '你对数据做过的修改（用各自的坐标保存，会跟着落到新位置）'], tone: 'keep' as const }]),
    ],
    confirmLabel: p.blocker ? '知道了' : '按底图重新定位',
    ...(p.blocker ? { cancelLabel: '关闭' } : {}),
  })
  if (!ok || p.blocker) return
  try { await map.applyRepair(p.scene, p.level) } catch (e) { toast.error(`没能重新定位：${e instanceof Error ? e.message : String(e)}`) }
}

/** 限知、迷雾开着、没有人在看（6C-3 §7）：说清楚为什么黑，和别的提示同一条；不盖在地图中间。 */
const sight = useMapSightStore(), tokens = useMapTokensStore()
const nobody = computed(() => sight.on && !sight.anyone && !armed.value)
/** 走现成的“点一下图放下”。 */
function placeTeam(): void {
  const team = tokens.teams.find((t) => t.who === map.focused.who) ?? tokens.teams[0]
  if (team) armed.value = { label: team.name, size: 1, run: (at) => tokens.placeTeamAt(team.who, at) }
}

const rebuild = (): void => { void rb.go(rb.pending.value.map((e) => e.id)) }
const retry = (): void => { void rb.go([...rb.errored.value, ...rb.pending.value].map((e) => e.id)) }
const reading = computed(() => `正在读取（${Math.min(rb.run.done + 1, rb.run.total)} / ${rb.run.total}）…`)
const failText = computed(() => { const n = rb.errored.value.length || 1; return `有 ${n} 份没读出来：${rb.run.failed || rb.errored.value[0]?.message || ''}` })
const showFail = computed(() => !rb.run.busy && (!!rb.run.failed || rb.errored.value.length > 0))
const showPending = computed(() => !rb.run.busy && !showFail.value && rb.pending.value.length > 0)
const toFiles = (): void => { if (map.current && map.level) openSettings({ scene: map.current._id, level: map.level._id, tab: 'files' }) }
/** 整张图既没有底图、数据又全部待读取：画布中央给一个说明框，不显示成「空白图」（设计 §13B.1）。 */
const emptyBox = computed(() => (rb.pending.value.length > 0 || rb.run.busy) && !hasVector.value && !!map.level && baseOf(map.level).kind !== 'image' && !map.basesOn(map.current?._id ?? '', map.level?._id ?? '').length && !map.sceneTiles.length)
</script>

<template>
  <div v-if="nobody || dataOnly || repair || rb.pending.value.length || rb.errored.value.length || rb.missing.value.length || rb.run.busy || misaligned || strokeHint || measureHint || fnText || autoTip" class="mn-notices" data-testid="map-notices">
    <p v-if="nobody" class="mn-notice" data-testid="map-nobody"><Icon name="info" :size="14" /><span>现在是迷雾模式，没探过的地方是黑的。队伍不在这张图上</span><button v-if="!map.readOnly" class="mn-notice__btn" type="button" data-testid="map-nobody-place" @click="placeTeam">放置</button></p>
    <p v-if="autoTip" class="mn-notice" :data-phase="autoTip.phase" data-testid="map-grid-auto"><Icon name="info" :size="14" /><span>{{ autoTip.text }}</span>
      <button v-if="autoTip.phase === 'idle'" class="mn-notice__btn" type="button" data-testid="map-grid-auto-go" @click="tools.grid.startAuto()">自动对齐</button>
      <button v-else-if="autoTip.phase === 'running'" class="mn-notice__btn" type="button" data-testid="map-grid-auto-stop" @click="tools.grid.stopAuto()">停止</button>
      <button v-else-if="autoTip.phase === 'found' || autoTip.phase === 'switched'" class="mn-notice__btn" type="button" data-testid="map-grid-auto-revert" @click="tools.grid.revertAuto()">撤回</button>
      <button v-else-if="autoTip.phase === 'notfound'" class="mn-notice__btn" type="button" data-testid="map-grid-auto-retry" @click="tools.grid.startAuto()">重试</button>
      <button v-if="autoTip.phase === 'idle' || autoTip.phase === 'notfound' || autoTip.phase === 'unreadable'" class="mn-notice__btn" type="button" aria-label="关掉提示" data-testid="map-grid-auto-close" @click="tools.grid.closeTip()"><Icon name="x" :size="12" /></button>
    </p>
    <p v-if="fnText" class="mn-notice" data-testid="map-notice-filename"><Icon name="info" :size="14" />检测到文件名标注 {{ fnText }}<button class="mn-notice__btn" type="button" data-testid="map-notice-filename-apply" @click="tools.applyFilenameGrid()">一键套用</button></p>
    <p v-if="strokeHint" class="mn-notice" data-testid="map-notice-stroke"><Icon name="info" :size="14" />{{ strokeHint }}</p>
    <p v-if="measureHint" class="mn-notice" data-testid="map-notice-measure"><Icon name="ruler" :size="14" />{{ measureHint }}<button v-if="!tools.snapAvail" class="mn-notice__btn" type="button" data-testid="map-notice-calibrate" @click="tools.select('grid')">去校准</button></p>
    <p v-if="dataOnly" class="mn-notice" data-testid="map-notice-data"><Icon name="info" :size="14" />仅数据画布（共 {{ dataCount }} 份数据）<button v-if="!map.readOnly && map.current && map.level" class="mn-notice__btn" type="button" data-testid="map-notice-add-base" @click="openAddMap({ scene: map.current._id, level: map.level._id })">添加底图…</button></p>
    <p v-if="repair" class="mn-notice is-warn" data-testid="map-notice-repair"><Icon name="warning" :size="14" />这张图的位置是按数据范围推出来的，底图自己有准确的位置<button v-if="!map.readOnly" class="mn-notice__btn" type="button" data-testid="map-notice-repair-go" @click="runRepair">查看并修复</button></p>
    <p v-if="rb.run.busy" class="mn-notice" data-testid="map-notice-cache"><Icon name="info" :size="14" /><span data-testid="map-notice-reading">{{ reading }}</span><button class="mn-notice__btn" type="button" disabled data-testid="map-notice-rebuild">重新读取数据</button></p>
    <p v-else-if="showFail" class="mn-notice is-warn" data-testid="map-notice-cache"><Icon name="warning" :size="14" /><span class="trpg-field__err" data-testid="map-notice-failed">{{ failText }}</span><button class="mn-notice__btn" type="button" :disabled="map.readOnly" :title="map.readOnly ? rb.readOnlyWhy : ''" data-testid="map-notice-retry" @click="retry">重试</button></p>
    <p v-else-if="showPending" class="mn-notice is-warn" data-testid="map-notice-cache"><Icon name="warning" :size="14" /><span data-testid="map-notice-pending">这张图有 {{ rb.pending.value.length }} 份数据还没读取，读取后会在画布显示。内容都在，不用重新导入。</span><button class="mn-notice__btn" type="button" :disabled="map.readOnly" :title="map.readOnly ? rb.readOnlyWhy : ''" data-testid="map-notice-rebuild" @click="rebuild">重新读取数据</button></p>
    <p v-if="rb.missing.value.length" class="mn-notice is-warn" data-testid="map-notice-missing"><Icon name="warning" :size="14" /><span>有 {{ rb.missing.value.length }} 份数据的原件不在这个存档里，读不出来。</span><button class="mn-notice__btn" type="button" data-testid="map-notice-missing-go" @click="toFiles">去文件与数据</button></p>
    <p v-if="misaligned" class="mn-notice is-warn" data-testid="map-notice-mismatch"><Icon name="warning" :size="14" />{{ mismatchText }}<button v-if="canAlign && !map.readOnly && map.current && map.level" class="mn-notice__btn" type="button" data-testid="map-notice-align" @click="openAlign(map.current._id, map.level._id)">手动对齐位置…</button></p>
  </div>
  <div v-if="emptyBox" class="mn-emptybox" data-testid="map-empty-pending"><div class="mn-emptybox__card"><Icon name="info" :size="16" /><b>这张图的内容还没读取 · 原件都在</b><button class="trpg-btn mn-small" type="button" :disabled="map.readOnly || rb.run.busy" :title="map.readOnly ? rb.readOnlyWhy : ''" data-testid="map-empty-rebuild" @click="rebuild">重新读取数据</button></div></div>
</template>
