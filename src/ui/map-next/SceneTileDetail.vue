<script setup lang="ts">
// 右栏「场景图块」详情（P8-5B2，设计 §9.6）：只读。贴图、大小、旋转、叠放、透明度、状态、所在。
//   图块的放置 / 移动 / 缩放 / 旋转归 5D：这里不放 [编辑]，也不放假按钮；[居中] 是现在真能做的。
import { computed, ref, watch } from 'vue'
import { levelsOf } from '../../core/map/data'
import { tileCorners } from '../../core/map/scene-frame'
import { useAppStore } from '../../stores/app'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import { isOriginalPath } from '../../core/map/tile-usage'
import { SECRET_TEXT } from '../../core/map/content/doc-geometry'
import { changedTileParts, restorePatch } from '../../core/map/tile-origin'
import { RO_EDIT } from './texts'
import { useToastStore } from '../../stores/toast'
import { useTileAssets } from './tile-assets'
import TilePositionPage from './TilePositionPage.vue'
import { useTileTools } from './tile-tools'
import ObjectNotesTabs from './notes/ObjectNotesTabs.vue'

const props = defineProps<{ tileId: string }>()
const map = useMapStore()
const app = useAppStore()
const tt = useTileTools()
const ta = useTileAssets()
const toast = useToastStore()
// 编辑态（画图 · 选择里选中了这件、窗口可写）：大小 / 旋转可改，多出复制 / 再用这张贴图；平时只看
const editing = computed(() => tt.adjusting)
const page = ref<'main' | 'pos'>('main')
const k = computed(() => cell.value || 1)
const unit = computed(() => (cell.value ? '格' : '像素'))
const fmt = (v: number): string => String(Math.round((v / k.value) * 100) / 100)
const w = ref(''), h = ref(''), rot = ref(''), err = ref('')
const resetFields = (): void => { const t = tile.value; if (!t) return; w.value = fmt(t.width); h.value = fmt(t.height); rot.value = String(t.rotation); err.value = '' }
/** 大小：锁定比例时改一边另一边跟着（和拖手柄同一个开关）。 */
async function commitSize(which: 'w' | 'h'): Promise<void> {
  const t = tile.value
  if (!t) return
  const n = Number(which === 'w' ? w.value : h.value)
  if (!Number.isFinite(n) || n <= 0) { err.value = '大小要填大于 0 的数'; return }
  err.value = ''
  const nw = which === 'w' ? n * k.value : tt.pen.lock ? (n * k.value * t.width) / t.height : t.width
  const nh = which === 'h' ? n * k.value : tt.pen.lock ? (n * k.value * t.height) / t.width : t.height
  if (Math.abs(nw - t.width) > 1e-6 || Math.abs(nh - t.height) > 1e-6) await tt.setSizeOf(nw, nh)
  resetFields()
}
async function commitRot(): Promise<void> {
  const t = tile.value
  const n = Number(rot.value)
  if (!t) return
  if (rot.value.trim() === '' || !Number.isFinite(n)) { err.value = '旋转请填数字'; return }
  err.value = ''
  if (Math.abs(n - t.rotation) > 1e-6) await tt.setRot(n)
  resetFields()
}
function onKey(e: KeyboardEvent, f: () => Promise<void>): void {
  if (e.key === 'Enter') { e.preventDefault(); void f(); (e.target as HTMLElement).blur() }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); resetFields(); (e.target as HTMLElement).blur() }
}
const tile = computed(() => map.sceneTiles.find((t) => t.id === props.tileId) ?? null)
const order = computed(() => { const i = map.sceneTiles.findIndex((t) => t.id === props.tileId); return i < 0 ? 0 : i + 1 })
const levelName = computed(() => levelsOf(map.current!).find((l) => l._id === map.level?._id)?.name ?? '')
const fileName = computed(() => (tile.value ? tt.labelOf(tile.value) : '没有贴图'))
/** 一格多少像素（场景自带网格时写「几 × 几 格」；没有就只写像素，不猜）。 */
const cell = computed(() => { const g = (map.current as unknown as { grid?: { size?: unknown } } | null)?.grid; return typeof g?.size === 'number' && g.size > 0 ? g.size : 0 })
const sizeText = computed(() => { const t = tile.value; if (!t) return ''; const c = cell.value; return c ? `${+(t.width / c).toFixed(2)} × ${+(t.height / c).toFixed(2)} 格（${t.width} × ${t.height} 像素）` : `${t.width} × ${t.height} 像素` })
/** 换贴图菜单：只换这一件 / 换掉这张图的全部 N 件 /（贴图读不到、且还留着官方原路径时）找回原贴图。 */
const sameCount = computed(() => (tile.value ? ta.sameOnes(tile.value.src).length : 0))
const canRecover = computed(() => !!tile.value && !readable.value && isOriginalPath(tile.value.src))
const swapMenu = computed<MenuItem[]>(() => [
  { key: 'one', label: '只换这一件…' },
  { key: 'all', label: `换掉这张图的全部 ${sameCount.value} 件…`, ...(sameCount.value < 2 ? { disabled: true, reason: '这张地图里只有这一件用它' } : {}) },
  ...(canRecover.value ? [{ key: 'recover', label: '找回原贴图…', sep: true }] : []),
])
const swap = (k: string): void => { if (k === 'one') ta.replaceOne(); else if (k === 'all') ta.replaceAll(); else if (k === 'recover') ta.recover() }
/** 导入图块的「恢复原样」：作者原来的这一件（来源原件里的 Scene），对得上才有；对不上（手放的、旧档没依据）就没有这一行，不猜。 */
const original = ref<Record<string, unknown> | null>(null)
watch([() => props.tileId, () => map.current?._id], async ([id, scene]) => {
  original.value = null
  if (!id || !scene) return
  try { const o = await map.originalTileOf(scene, id); if (props.tileId === id) original.value = o } catch { original.value = null }
}, { immediate: true })
const changed = computed(() => { const raw = map.tileOf(props.tileId); return original.value && raw ? changedTileParts(original.value, raw) : [] })
async function restore(): Promise<void> {
  const raw = map.tileOf(props.tileId), o = original.value
  if (!raw || !o) return
  try {
    const mark = map.undoMark()
    await map.editTiles([{ id: props.tileId, patch: restorePatch(o, raw) }])
    map.undoToast('已恢复原样', mark)
  } catch (e) { err.value = `没恢复成：${e instanceof Error ? e.message : String(e)}`; toast.error(err.value) }
}
const menu = computed<MenuItem[]>(() => [{ key: 'secret', label: tile.value?.hidden ? '取消秘密' : '设为秘密', ...(map.readOnly ? { disabled: true, reason: RO_EDIT } : {}) }])
async function toggleSecret(): Promise<void> {
  const t = tile.value
  if (!t) return
  try {
    const mark = map.undoMark(), on = !t.hidden
    await map.editTiles([{ id: t.id, patch: { hidden: on } }])
    map.undoToast(on ? '已设为秘密' : '已取消秘密', mark)
  } catch (e) { toast.error(`没改成：${e instanceof Error ? e.message : String(e)}`) }
}
const thumb = ref<string | null>(null)
const readable = ref(true)
watch(tile, async (t) => {
  thumb.value = null; readable.value = true
  if (!t?.src) { readable.value = false; return }
  const u = /^(trpg-asset\/|https?:|data:|blob:)/.test(t.src) ? await app.svc().assets.url(t.src).catch(() => null) : null
  if (!u) readable.value = false; else thumb.value = u
}, { immediate: true })
function center(): void { const t = tile.value; if (!t) return; const c = tileCorners(t); map.focusOn({ x: (c[0]![0] + c[2]![0]) / 2, y: (c[0]![1] + c[2]![1]) / 2 }) }
watch([tile, cell], resetFields, { immediate: true })
</script>

<template>
  <TilePositionPage v-if="tile && editing && page === 'pos'" :tile-id="tile.id" @back="page = 'main'" />
  <section v-else-if="tile" class="mn-detail" data-testid="map-tile-detail">
    <div class="mn-detail__bar">
      <span class="mn-detail__gap" />
      <MoreMenu label="图块菜单" :items="menu" testid="map-tile-menu" @select="toggleSecret" />
      <button class="mn-iconbtn" type="button" aria-label="关闭详情" data-testid="map-detail-close" @click="map.clearSelection()"><Icon name="x" :size="16" /></button>
    </div>
    <div class="mn-detail__head">
      <img v-if="thumb" class="mn-detail__icon mn-tiledetail__thumb" :src="thumb" alt="" />
      <Icon v-else name="image" :size="16" class="mn-detail__icon" />
      <strong class="mn-detail__name" :title="tile.src" data-testid="map-tile-name">{{ fileName }}</strong>
    </div>
    <dl class="mn-detail__rows">
      <div class="mn-detail__row"><dt>类型</dt><dd>场景图块</dd></div>
      <div class="mn-detail__row"><dt>贴图</dt><dd data-testid="map-tile-src"><span v-if="readable">{{ fileName }}</span><span v-else class="mn-detail__muted">贴图读不到<br>{{ tile.src || '（图块没写贴图）' }}<template v-if="!canRecover && tile.src"><br>这件图块的原贴图来源记录不全，只能换成别的图</template></span>
        <MoreMenu v-if="editing" label="换贴图" text="换贴图" :items="swapMenu" testid="map-tile-swap" @select="swap" /></dd></div>
      <div v-if="editing" class="mn-detail__row"><dt>大小</dt><dd class="mn-pos__xy" data-testid="map-tile-size">
        <label>宽 <input v-model="w" class="trpg-input mn-pos__in mn-pos__in--sm" inputmode="decimal" aria-label="宽" data-testid="map-tile-w" @keydown="onKey($event, () => commitSize('w'))" @blur="commitSize('w')"></label>
        <label>高 <input v-model="h" class="trpg-input mn-pos__in mn-pos__in--sm" inputmode="decimal" aria-label="高" data-testid="map-tile-h" @keydown="onKey($event, () => commitSize('h'))" @blur="commitSize('h')"></label>
        <small class="mn-detail__muted">{{ unit }}</small>
      </dd></div>
      <div v-else class="mn-detail__row"><dt>大小</dt><dd data-testid="map-tile-size">{{ sizeText }}</dd></div>
      <div v-if="editing" class="mn-detail__row"><dt>旋转</dt><dd class="mn-pos__xy" data-testid="map-tile-rot"><label><input v-model="rot" class="trpg-input mn-pos__in" inputmode="decimal" aria-label="旋转角度" data-testid="map-tile-rot-in" @keydown="onKey($event, commitRot)" @blur="commitRot()"></label> °</dd></div>
      <div v-else class="mn-detail__row"><dt>旋转</dt><dd data-testid="map-tile-rot">{{ tile.rotation }}°</dd></div>
      <div v-if="editing" class="mn-detail__row"><dt>位置</dt><dd><button class="trpg-btn mn-small" type="button" data-testid="map-tile-pos-open" @click="page = 'pos'">位置与尺寸…</button></dd></div>
      <div class="mn-detail__row"><dt>叠放</dt><dd data-testid="map-tile-order">第 {{ order }} 个</dd></div>
      <div class="mn-detail__row"><dt>透明度</dt><dd data-testid="map-tile-alpha">{{ Math.round(tile.alpha * 100) }}%</dd></div>
      <div v-if="tile.hidden && map.local?.sight !== 'limited'" class="mn-detail__row"><dt>状态</dt><dd data-testid="map-tile-hidden">{{ SECRET_TEXT }}</dd></div>
      <div class="mn-detail__row"><dt>所在</dt><dd>{{ map.current?.name }}{{ levelName ? ` · ${levelName}` : '' }}</dd></div>
      <div class="mn-detail__row"><dt>来源</dt><dd>场景「{{ map.current?.name }}」· 图块</dd></div>
      <div v-if="editing && changed.length" class="mn-detail__row" data-testid="map-tile-changed"><dt>本战役改过</dt><dd>{{ changed.join('、') }}<button class="trpg-btn mn-small" type="button" data-testid="map-tile-restore" @click="restore">恢复原样</button></dd></div>
    </dl>
    <p v-if="err" class="trpg-field__err" role="alert" data-testid="map-tile-err">{{ err }}</p>
    <div class="mn-detail__acts">
      <template v-if="editing">
        <button class="trpg-btn mn-small" type="button" :disabled="!tile.src" data-testid="map-tile-reuse" title="切到准备放置，贴图用这张（不带这一件的尺寸和旋转）" @click="tt.reuse()">再用这张贴图</button>
        <button class="trpg-btn mn-small" type="button" data-testid="map-tile-copy" @click="tt.copy()">复制</button>
        <button class="trpg-btn mn-small" type="button" :disabled="!readable" data-testid="map-tile-save" title="把这张贴图存进我的素材（可记住当前大小）；不影响地图" @click="ta.saveToMine()">存到我的素材…</button>
      </template>
      <button class="trpg-btn mn-small" type="button" :disabled="!tile.src" data-testid="map-tile-usage" @click="ta.whereUsed(tile.src)">用在哪…</button>
      <button class="trpg-btn mn-small" type="button" data-testid="map-tile-center" @click="center">居中</button>
    </div>
    <template v-if="map.current">
      <ObjectNotesTabs :holder="{ kind: 'embedded', scene: map.current._id, field: 'tiles', id: tileId }" title="图块" />
    </template>
  </section>
</template>
