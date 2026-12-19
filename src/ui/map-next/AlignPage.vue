<script setup lang="ts">
// 对齐位置页（设计 P8-4 B2-1，补 P8-3 D19-B）：数据坐标对不上底图时，手动指定它们怎么对上。
//   三种方式：直接按底图位置（只改选中的这一份）/ 按范围对齐 / 对点校准（至少 3 组、不共线）。后两种改的是整层的对齐，这一层按地图坐标摆放的数据都跟着动。
//   打开时按现有对齐预填；应用 = 替换现有的（按原始坐标重算，不在原来的基础上再缩放）；预览不写存档；清除对齐用双键确认。
//   在图上点选、预览都用画布顶部的引导条（窗口先收起，回来已填内容都在）。成功提示条带 [撤销]，[!] 自动消失。
import { computed, ref } from 'vue'
import { geoToPx } from '../../core/map/georef'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import { dropForm, formOf, type AlignForm, type AlignMethod } from './align-form'
import { openAlign, openConfirm } from './open-b2'

const props = defineProps<{ scene: string; level: string; layer?: string }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const info = computed(() => map.alignInfo(props.scene, props.level))
const dataLayers = computed(() => info.value.layers.filter((l) => l.coords === 'data'))

// ───────── 填的内容（回来还在） ─────────
const str = (n: number): string => String(Math.round(n * 1e6) / 1e6)
function initial(): AlignForm {
  const g = info.value.georef, size = info.value.size
  const w = size?.width ?? 0, h = size?.height ?? 0
  const form: AlignForm = { method: 'range', pixelLayer: props.layer ?? info.value.layers[0]?.id ?? '', range: { dx0: '', dy0: '', dx1: '', dy1: '', px: '0', py: '0', pw: w ? str(w) : '', ph: h ? str(h) : '', yDown: false }, points: [] }
  if (g && w && h) { // 按现有对齐预填（它在整张图上的数据范围）
    const x0 = g.c, x1 = g.a * w + g.b * h + g.c, y0 = g.f, y1 = g.d * w + g.e * h + g.f
    form.range = { ...form.range, dx0: str(Math.min(x0, x1)), dx1: str(Math.max(x0, x1)), dy0: str(Math.min(y0, y1)), dy1: str(Math.max(y0, y1)), yDown: g.e > 0 }
    if (g.source === 'user-points') form.method = 'points'
  }
  return form
}
const form = formOf(props.scene, props.level, initial)
const method = computed<AlignMethod>({ get: () => form.method, set: (v) => { form.method = v } })
const METHODS: Array<{ id: AlignMethod; label: string }> = [{ id: 'pixel', label: '直接按底图位置' }, { id: 'range', label: '按范围对齐' }, { id: 'points', label: '对点校准' }]

const nowText = computed(() => {
  const g = info.value.georef
  if (!g) return '还没有对齐'
  return g.source === 'user-range' ? '按范围对齐' : g.source === 'user-points' ? '对点校准' : g.source === 'world-file' ? '用文件自带的位置' : '已有对齐'
})
const scope = computed(() => {
  const n = dataLayers.value.length
  const names = dataLayers.value.map((l) => l.name).join('、')
  return { range: `「按范围」「对点」改的是整个「${info.value.levelName}」的对齐，这一层按地图坐标摆放的 ${n} 份数据都会跟着动${n ? `：${names}` : ''}`, pixel: `（选「直接按底图位置」时改写：只改「${info.value.layers.find((l) => l.id === form.pixelLayer)?.name ?? '选中的这一份'}」，其他数据不动）` }
})
const layerOptions = computed(() => info.value.layers.map((l) => ({ value: l.id, label: l.name })))

// ───────── 算出来的结果（预览和应用是同一次计算） ─────────
const num = (v: string): number | null => { const n = Number(v); return v.trim() !== '' && Number.isFinite(n) ? n : null }
const rangeInput = computed(() => {
  const r = form.range
  const v = [r.dx0, r.dy0, r.dx1, r.dy1, r.px, r.py, r.pw, r.ph].map(num)
  if (v.some((x) => x === null)) return null
  const [dx0, dy0, dx1, dy1, px, py, pw, ph] = v as number[]
  return { method: 'range' as const, data: { minX: dx0!, minY: dy0!, maxX: dx1!, maxY: dy1! }, px: { x: px!, y: py!, width: pw!, height: ph! }, yDown: r.yDown }
})
const validRows = computed(() => form.points.map((p, i) => ({ i, px: num(p.px), py: num(p.py), dx: num(p.dx), dy: num(p.dy) })).filter((r) => r.px !== null && r.py !== null && r.dx !== null && r.dy !== null))
const solved = computed<{ ok: true; georef: ReturnType<typeof map.alignResult>['georef']; errors: Array<number | null>; mean: number } | { ok: false; why: string }>(() => {
  try {
    if (form.method === 'range') {
      const i = rangeInput.value
      if (!i) return { ok: false, why: '范围的八个数都要填，而且要是数字' }
      return { ok: true, georef: map.alignResult(i).georef, errors: [], mean: 0 }
    }
    const rows = validRows.value
    if (rows.length < 3) return { ok: false, why: `至少要 3 组对应点（现在 ${rows.length} 组）` }
    const r = map.alignResult({ method: 'points', pairs: rows.map((x) => ({ px: { x: x.px!, y: x.py! }, data: { x: x.dx!, y: x.dy! } })) })
    const to = geoToPx(r.georef)
    const errors: Array<number | null> = form.points.map(() => null)
    for (const x of rows) { const [qx, qy] = to(x.dx!, x.dy!); errors[x.i] = Math.hypot(qx - x.px!, qy - x.py!) }
    const used = rows.map((x) => errors[x.i]!)
    return { ok: true, georef: r.georef, errors, mean: used.reduce((s, v) => s + v, 0) / used.length }
  } catch (e) { return { ok: false, why: /共线/.test(e instanceof Error ? e.message : '') ? '这几个点几乎在一条直线上，算不出位置，请换一个离得远的点' : e instanceof Error ? e.message : String(e) } }
})
const worst = computed(() => { const e = form.method === 'points' && solved.value.ok ? solved.value.errors : []; const m = Math.max(...e.filter((x): x is number => x !== null), -1); return e.findIndex((x) => x === m) })
const fix = (n: number | null): string => (n === null ? '' : `${(Math.round(n * 10) / 10).toFixed(1)} 像素`)
const problem = computed(() => (form.method === 'pixel' ? (form.pixelLayer ? '' : '没有可以改的数据') : solved.value.ok ? '' : solved.value.why))
const previewOff = computed(() => form.method === 'pixel' ? '这种方式没有预览，应用后可撤销' : problem.value)

// ───────── 填数 ─────────
async function autoFill(): Promise<void> {
  const e = await map.alignDataExtent(dataLayers.value.map((l) => l.id))
  if (!e) { failure.value = '读不出这些数据的范围'; return }
  form.range = { ...form.range, dx0: str(e.minX), dy0: str(e.minY), dx1: str(e.maxX), dy1: str(e.maxY) }
}
function fillWhole(): void { const s = info.value.size; if (s) form.range = { ...form.range, px: '0', py: '0', pw: str(s.width), ph: str(s.height) } }
const addRow = (): void => { form.points = [...form.points, { px: '', py: '', dx: '', dy: '' }] }
const dropRow = (i: number): void => { form.points = form.points.filter((_, k) => k !== i) }

// ───────── 在图上点选（引导条） ─────────
function pickOnMap(): void {
  const added: Array<{ px: string; py: string; dx: string; dy: string }> = []
  const undone: typeof added = []
  const before = form.points.length
  const bar = (): void => {
    map.guide = {
      kind: 'pick', text: `对点校准 · 第 ${before + added.length + 1} 组：点底图上的位置（数据位置回窗口里填）`,
      pick: (p) => { const row = { px: str(p.x), py: str(p.y), dx: '', dy: '' }; added.push(row); undone.length = 0; form.points = [...form.points, row]; bar() },
      undo: { can: () => added.length > 0, run: () => { const r = added.pop(); if (r) { undone.push(r); form.points = form.points.slice(0, -1) } bar() } },
      redo: { can: () => undone.length > 0, run: () => { const r = undone.pop(); if (r) { added.push(r); form.points = [...form.points, { ...r }] } bar() } },
      done: { label: '完成', run: () => { map.guide = null; openAlign(props.scene, props.level, props.layer) } },
      cancel: { label: '取消', run: () => { form.points = form.points.slice(0, before); map.guide = null; openAlign(props.scene, props.level, props.layer) } },
    }
  }
  modal.close(true)
  bar()
}

// ───────── 预览 / 应用 / 清除 ─────────
const failure = ref('')
const busy = ref(false)
function preview(): void {
  const s = solved.value
  if (!s.ok || form.method === 'pixel') return
  map.setAlignPreview({ scene: props.scene, level: props.level, georef: s.georef })
  const err = form.method === 'points' ? ` · 平均误差 ${fix(s.mean)}` : ''
  const leave = (): void => { map.setAlignPreview(null); map.guide = null }
  modal.close(true)
  map.guide = {
    kind: 'preview', text: `正在预览对齐结果，还没保存${err}`,
    cancel: { label: '返回调整', run: () => { leave(); openAlign(props.scene, props.level, props.layer) } },
    done: { label: '应用对齐', run: () => { leave(); void applyNow(true) } },
  }
}
async function applyNow(reopenOnFail = false): Promise<void> {
  if (busy.value || map.readOnly) return
  busy.value = true; failure.value = ''
  try {
    if (form.method === 'pixel') map.applyPixel(props.scene, props.level, form.pixelLayer)
    else { const i = form.method === 'range' ? rangeInput.value : { method: 'points' as const, pairs: validRows.value.map((x) => ({ px: { x: x.px!, y: x.py! }, data: { x: x.dx!, y: x.dy! } })) }; if (!i) throw new Error('范围的八个数都要填'); await map.applyAlign(props.scene, props.level, i) }
    dropForm(props.scene, props.level)
    if (!reopenOnFail) modal.done()
  } catch (e) {
    failure.value = e instanceof Error ? e.message : String(e)
    if (reopenOnFail) { toast.error(`没有对齐成功：${failure.value}`); openAlign(props.scene, props.level, props.layer) }
  } finally { busy.value = false }
}
function clearIt(): void {
  const n = dataLayers.value.length
  openConfirm({ title: '清除对齐', lines: [`「${info.value.levelName}」的 ${n} 份数据会回到对不上的状态，数据本身不删。`], yes: '清除对齐', run: async () => { await map.clearAlign(props.scene, props.level); dropForm(props.scene, props.level) } })
}
</script>

<template>
  <form class="mn-form mn-align" data-testid="align-page" novalidate @submit.prevent="applyNow()">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="align-failure"><Icon name="warning" :size="14" />没有对齐成功：{{ failure }}</p>
    <p class="mn-form__lead" data-testid="align-now">{{ info.sceneName }} · {{ info.levelName }}{{ info.size ? `（${info.size.width}×${info.size.height}）` : '' }} · 现在：{{ nowText }}</p>
    <div class="trpg-field">
      <span class="trpg-field__label">方式</span>
      <div class="trpg-seg" role="group" aria-label="对齐方式">
        <button v-for="m in METHODS" :key="m.id" type="button" :aria-pressed="method === m.id" :data-testid="`align-method-${m.id}`" @click="method = m.id">{{ m.label }}</button>
      </div>
    </div>
    <section class="mn-impact" data-testid="align-scope">
      <p class="mn-impact__head">影响范围</p>
      <p class="mn-impact__line">{{ scope.range }}</p>
      <p class="mn-impact__line">{{ scope.pixel }}</p>
    </section>

    <template v-if="method === 'pixel'">
      <div class="trpg-field">
        <span class="trpg-field__label">改哪一份数据</span>
        <SelectField :model-value="form.pixelLayer" label="改哪一份数据" :options="layerOptions" :selected-label="layerOptions.find((o) => o.value === form.pixelLayer)?.label ?? ''" data-testid="align-pixel-layer" @update:model-value="(v: string | undefined) => { form.pixelLayer = v ?? '' }" />
        <span class="trpg-field__hint">把这份数据的坐标直接当底图上的位置画（左上角为原点）。</span>
      </div>
    </template>

    <template v-else-if="method === 'range'">
      <div class="mn-align__grid" data-testid="align-range">
        <span class="mn-align__lab">数据边界</span>
        <label>左 <input v-model="form.range.dx0" class="trpg-input" inputmode="decimal" aria-label="数据左边" data-testid="align-dx0" /></label>
        <label>下 <input v-model="form.range.dy0" class="trpg-input" inputmode="decimal" aria-label="数据下边" data-testid="align-dy0" /></label>
        <label>右 <input v-model="form.range.dx1" class="trpg-input" inputmode="decimal" aria-label="数据右边" data-testid="align-dx1" /></label>
        <label>上 <input v-model="form.range.dy1" class="trpg-input" inputmode="decimal" aria-label="数据上边" data-testid="align-dy1" /></label>
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="align-auto" @click="autoFill">自动填入</button>
        <span class="mn-align__lab">底图区域</span>
        <label>左 <input v-model="form.range.px" class="trpg-input" inputmode="decimal" aria-label="底图区域左边" data-testid="align-px" /></label>
        <label>上 <input v-model="form.range.py" class="trpg-input" inputmode="decimal" aria-label="底图区域上边" data-testid="align-py" /></label>
        <label>宽 <input v-model="form.range.pw" class="trpg-input" inputmode="decimal" aria-label="底图区域宽" data-testid="align-pw" /></label>
        <label>高 <input v-model="form.range.ph" class="trpg-input" inputmode="decimal" aria-label="底图区域高" data-testid="align-ph" /></label>
        <button type="button" class="trpg-btn trpg-btn--small" data-testid="align-whole" @click="fillWhole">铺满整图</button>
      </div>
      <label class="mn-place__opt"><input v-model="form.range.yDown" type="checkbox" data-testid="align-ydown" />纵向坐标从上往下增加</label>
    </template>

    <template v-else>
      <div class="mn-align__points" data-testid="align-points">
        <div class="mn-align__prow mn-align__phead"><span>#</span><span>底图位置</span><span>数据位置</span><span>误差</span><span /></div>
        <div v-for="(p, i) in form.points" :key="i" class="mn-align__prow" :class="{ 'is-worst': worst === i }" :data-testid="`align-point-${i}`">
          <span>{{ i + 1 }}</span>
          <span class="mn-align__pair"><input v-model="p.px" class="trpg-input" inputmode="decimal" :aria-label="`第 ${i + 1} 组底图 X`" /><input v-model="p.py" class="trpg-input" inputmode="decimal" :aria-label="`第 ${i + 1} 组底图 Y`" /></span>
          <span class="mn-align__pair"><input v-model="p.dx" class="trpg-input" inputmode="decimal" :aria-label="`第 ${i + 1} 组数据 X`" /><input v-model="p.dy" class="trpg-input" inputmode="decimal" :aria-label="`第 ${i + 1} 组数据 Y`" /></span>
          <span class="mn-align__err">{{ solved.ok ? fix(solved.errors[i] ?? null) : '' }}</span>
          <button type="button" class="mn-align__x" :aria-label="`去掉第 ${i + 1} 组`" @click="dropRow(i)"><Icon name="x" :size="12" /></button>
        </div>
        <div class="mn-align__prow-actions">
          <button type="button" class="trpg-btn trpg-btn--small" data-testid="align-add-row" @click="addRow"><Icon name="plus" :size="14" />加一组</button>
          <button type="button" class="trpg-btn trpg-btn--small" data-testid="align-pick" @click="pickOnMap"><Icon name="crosshair" :size="14" />在图上点选一组</button>
          <span v-if="solved.ok" class="mn-align__mean" data-testid="align-mean">平均误差 {{ fix((solved as { mean: number }).mean) }}</span>
        </div>
      </div>
    </template>

    <p v-if="problem" class="trpg-field__err" role="alert" data-testid="align-problem"><Icon name="warning" :size="14" />{{ problem }}</p>
    <p class="mn-form__lead mn-align__note">重新应用会替换现在的对齐，不会在现有基础上再缩放一次。</p>
    <div class="mn-form__actions mn-levelop__actions mn-align__actions">
      <button class="trpg-btn mn-align__clear" type="button" :disabled="!info.georef || map.readOnly" data-testid="align-clear" @click="clearIt">清除对齐…</button>
      <span class="mn-setf__sp" />
      <button class="trpg-btn" type="button" :disabled="!!previewOff" :title="previewOff || undefined" data-testid="align-preview" @click="preview">预览</button>
      <span v-if="method === 'pixel'" class="trpg-field__hint" data-testid="align-nopreview">这种方式没有预览，应用后可撤销</span>
      <button class="trpg-btn" type="button" data-testid="align-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!!problem || busy || map.readOnly" data-testid="align-apply">应用对齐</button>
    </div>
  </form>
</template>
