<script setup lang="ts">
// 读取数值小窗（设计 P8-4 B2-3，补 P8-3 D20-C 第 2 条）：输入 X / Y（和数值层）直接读文件里这一个位置的原值，不经过显示用的 8 位图。
//   从左上角 0 开始，X 往右、Y 往下，单位是像素。五种结果各有自己的话：有值有单位 / 有值没写单位（不编造米数）/ 零 / 无数据 / 越界；
//   读取数据缺失或读取失败走 .lib-state（缺失时给 [重新读取数据]）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { bandResultText, bandsLine, rasterPixelAt } from '../../core/map/raster-read'
import { openRasterRead } from './open-b2'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'

const props = defineProps<{ /** 栅格引用：来源编号，好几张栅格表的文件再加 `@@目录项键`（见 map.rasterRefOf）。 */ sourceId: string; name: string; needsBuild?: boolean }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const info = computed(() => map.rasterInfo(props.sourceId))
const x = ref('0')
const y = ref('0')
const band = ref('1')
const bandOptions = computed(() => (info.value?.bands ?? []).map((_, i) => ({ value: String(i + 1), label: `第 ${i + 1} 层` })))
type Out = { kind: 'value'; text: string; note: string } | { kind: 'zero'; text: string; note: string } | { kind: 'nodata'; note: string } | { kind: 'range'; note: string } | { kind: 'fail'; note: string } | { kind: 'build' } | null
const out = ref<Out>(props.needsBuild ? { kind: 'build' } : null)
const busy = ref(false)
const bad = computed(() => {
  const i = info.value
  if (!i) return ''
  const nx = Number(x.value), ny = Number(y.value)
  if (!Number.isInteger(nx) || !Number.isInteger(ny) || x.value.trim() === '' || y.value.trim() === '') return '请填整数'
  return nx < 0 || nx >= i.width || ny < 0 || ny >= i.height ? `超出文件范围：X 要在 0–${i.width - 1}，Y 要在 0–${i.height - 1}` : ''
})
async function read(): Promise<void> {
  const i = info.value
  if (busy.value || !i) return
  if (bad.value) { out.value = { kind: 'range', note: bad.value }; return }
  busy.value = true
  try {
    const b = Number(band.value)
    const rows = await map.rasterWindow(props.sourceId, Number(x.value), Number(y.value), 1, 1, b)
    const v = rows[0]?.[0]
    const meta = i.bands[b - 1]
    if (v === undefined || Number.isNaN(v)) out.value = { kind: 'fail', note: '读不出这个位置的数值' }
    else if (meta?.noData !== null && meta?.noData !== undefined && v === meta.noData) out.value = { kind: 'nodata', note: `这个位置在文件里标记为无数据（无数据值 = ${meta.noData}）` }
    else if (v === 0) out.value = { kind: 'zero', text: '0', note: '文件里就是 0，不是无数据' }
    else out.value = meta?.unit ? { kind: 'value', text: `${v} ${meta.unit}`, note: '' } : { kind: 'value', text: String(v), note: '文件没有写单位，显示的是文件里的原值' }
  } catch (e) {
    const m = e instanceof Error ? e.message : String(e)
    out.value = /重新读取|缓存/.test(m) ? { kind: 'build' } : { kind: 'fail', note: m }
  } finally { busy.value = false }
}
// 在图上点选（设计 §8A.2，引导条规则 10 同款，只有 [完成]）：窗口收起，画布顶部出一条，点哪读哪；每次点击读出全部波段的原值
function pickOnMap(): void {
  const i = info.value, sc = map.current
  if (!i || !sc) return
  const bar = (text: string): void => {
    map.guide = {
      kind: 'read', text,
      pick: (p) => { void readAt(p) },
      done: { label: '完成', run: () => { map.guide = null; openRasterRead(props.sourceId, props.name, props.needsBuild) } },
    }
  }
  const readAt = async (p: { x: number; y: number }): Promise<void> => {
    const px = rasterPixelAt(p, { width: sc.width ?? 0, height: sc.height ?? 0 }, i)
    if (!px) { bar(`点地图读数值 · ${props.name} · 这里不在这张影像的范围内`); return }
    try {
      const results: string[] = []
      for (let b = 1; b <= Math.max(1, i.bands.length); b++) {
        const rows = await map.rasterWindow(props.sourceId, px.x, px.y, 1, 1, b)
        results.push(bandResultText(rows[0]?.[0], i.bands[b - 1]))
      }
      bar(bandsLine(props.name, results))
    } catch (e) { bar(`点地图读数值 · ${props.name} · 没读出来：${e instanceof Error ? e.message : String(e)}（再点一次重试）`) }
  }
  modal.close(true)
  bar(`点地图读数值 · ${props.name} · 点影像上的位置`)
}
async function rebuild(): Promise<void> {
  try { await map.rebuildSource(props.sourceId.split('@@')[0]!); toast.push('success', '已重新读取'); out.value = null } catch (e) { out.value = { kind: 'fail', note: e instanceof Error ? e.message : String(e) } }
}
</script>

<template>
  <form class="mn-form mn-raster" data-testid="raster-read" novalidate @submit.prevent="read">
    <p class="mn-form__lead">{{ name }}{{ info ? `（${info.width} × ${info.height}）` : '' }}</p>
    <div v-if="out?.kind === 'build'" class="lib-state" data-testid="raster-build"><h3>这份数据需要重新读取后才能查看</h3><button class="trpg-btn trpg-btn--primary" type="button" :disabled="map.readOnly" data-testid="raster-rebuild" @click="rebuild">重新读取数据</button></div>
    <template v-else>
      <div class="mn-raster__in">
        <label>X <input v-model="x" class="trpg-input" inputmode="numeric" :aria-invalid="bad ? 'true' : undefined" aria-label="X" data-autofocus data-testid="raster-x" /></label>
        <label>Y <input v-model="y" class="trpg-input" inputmode="numeric" :aria-invalid="bad ? 'true' : undefined" aria-label="Y" data-testid="raster-y" /></label>
        <label v-if="bandOptions.length > 1" class="mn-raster__band">数值层 <SelectField :model-value="band" label="数值层" :options="bandOptions" :selected-label="`第 ${band} 层`" data-testid="raster-band" @update:model-value="(v: string | undefined) => { band = v ?? '1' }" /></label>
      </div>
      <p class="trpg-field__hint">从左上角 0 开始，X 往右、Y 往下，单位是像素。</p>
      <p v-if="bad && out?.kind === 'range'" class="trpg-field__err" role="alert" data-testid="raster-range"><Icon name="warning" :size="14" />{{ bad }}</p>
      <section v-if="out && out.kind !== 'range'" class="mn-impact mn-raster__out" data-testid="raster-result" :data-kind="out.kind">
        <p class="mn-impact__head">结果</p>
        <p v-if="out.kind === 'value' || out.kind === 'zero'" class="mn-raster__val" data-testid="raster-value">{{ out.text }}</p>
        <p v-if="'note' in out && out.note" class="mn-impact__line" :class="{ 'is-err': out.kind === 'fail' }" data-testid="raster-note">{{ out.note }}</p>
      </section>
    </template>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" :disabled="!info || out?.kind === 'build'" data-testid="raster-pick" @click="pickOnMap">在图上点选</button>
      <button class="trpg-btn" type="button" data-testid="raster-close" @click="modal.done()">关闭</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="busy || out?.kind === 'build' || !info" data-testid="raster-go">读取</button>
    </div>
  </form>
</template>
