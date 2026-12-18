<script setup lang="ts">
// 库地图条目详情页（设计 D16-C，2B-02）：弹窗里前进一页，外观与法术 / 怪物详情同一套。
//   主图 / 玩家版切换、原图预览（已缓存秒显，未缓存点 [加载原图预览] 才取；阅读器「看原图与详情」进来时自动取）、所属章节、使用状态（写明查询范围）、编号区块。
//   数据整理在 library/map-view.ts；读目录 / 状态走 map store 的库接口。这里只排版和跳转。
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import Icon from '../kit/Icon.vue'
import { rowsOfCorpus, stateText, type MapRow } from '../../library/map-view'
import type { LibraryMap } from '../../library/maps'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useUiStore } from '../../stores/ui'
import { useAppStore } from '../../stores/app'
import { openReader, type MapDetailTarget } from './open'

const props = defineProps<MapDetailTarget>()
const map = useMapStore()
const modal = useModalStore()
const ui = useUiStore()
const app = useAppStore()

const loading = ref(true)
const problem = ref<{ state: Parameters<typeof stateText>[0]; message: string } | null>(null)
const row = shallowRef<MapRow | null>(null)
const corpusName = ref(props.pack?.name ?? props.corpus)
const uses = ref<Array<{ where: 'campaign' | 'library-draft' | 'shelf'; scene?: string; name?: string }>>([])
const cached = ref(false)
const areas = ref<Record<string, { chapter: number; name: string | null }>>({})
const which = ref<'main' | 'player'>('main')

const shown = computed<LibraryMap | null>(() => (which.value === 'player' ? row.value?.players[0] ?? row.value?.map ?? null : row.value?.map ?? null))
const gridText = computed(() => {
  const g = shown.value?.grid as { type?: string; size?: number } | null
  if (!g || typeof g.size !== 'number') return null
  const kind = g.type === 'square' ? '方格' : String(g.type ?? '').startsWith('hex') ? '六角格' : '网格'
  return `${kind} ${g.size}`
})
const sizeText = computed(() => (shown.value?.width && shown.value.height ? `${shown.value.width}×${shown.value.height}` : null))
const regionList = computed(() => (shown.value?.regions ?? []).map((r, i) => ({ area: r.area, label: `${i + 1}. ${areas.value[r.area]?.name ?? r.name ?? r.area}` })))
const usedHere = computed(() => uses.value.filter((u) => u.where === 'campaign'))

async function load(): Promise<void> {
  loading.value = true
  problem.value = null
  try {
    const dir = await map.libraryCorpusMaps(props.set, props.prop, props.corpus)
    if (dir.state !== 'ok' && dir.state !== 'no-maps') { problem.value = { state: dir.state, message: dir.message }; return }
    if (dir.state === 'ok') corpusName.value = dir.head.name
    row.value = rowsOfCorpus(dir).find((r) => r.map.ref.map === props.map) ?? null
    if (!row.value) { problem.value = { state: 'failed', message: '这一版资料里没有这张图' }; return }
    const st = await map.libraryMapStatus(row.value.map.ref)
    uses.value = st.uses as typeof uses.value
    cached.value = st.imageCached
    const ids = row.value.map.regions.map((r) => r.area)
    if (ids.length) { const found = await map.libraryAreas(props.set, props.prop, props.corpus, ids); if (found.state === 'ok') areas.value = found.found }
    if (cached.value || props.from === 'reader') void loadImage()
  } catch (e) {
    console.error('[trpg-assistant] 读取库地图详情失败', e)
    problem.value = { state: 'failed', message: e instanceof Error ? e.message : String(e) }
  } finally { loading.value = false }
}

// ── 原图预览：已缓存直接取（离线也行），未缓存要点按钮才联网取
const img = ref<{ state: 'idle' | 'loading' | 'ready' | 'failed'; url?: string; error?: string }>({ state: 'idle' })
let objectUrl: string | null = null
async function loadImage(): Promise<void> {
  const m = shown.value
  if (!m) return
  img.value = { state: 'loading' }
  try {
    const got = await map.libraryMapImage(m, { offline: cached.value && !navigator.onLine })
    if (got.state === 'missing') { img.value = { state: 'failed', error: got.reasons.join('；') || '网络已断开或地址暂不可访问' }; return }
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    objectUrl = URL.createObjectURL(got.blob)
    img.value = { state: 'ready', url: objectUrl }
    cached.value = true
  } catch (e) { img.value = { state: 'failed', error: e instanceof Error ? e.message : String(e) } }
}
function pickWhich(next: 'main' | 'player'): void { if (which.value === next) return; which.value = next; img.value = { state: 'idle' }; void (async () => { const m = shown.value; if (m && m.urls[0] && await app.svc().mapContent?.linkedCached(m.urls[0])) void loadImage() })() }
onBeforeUnmount(() => { if (objectUrl) URL.revokeObjectURL(objectUrl) })
onMounted(() => void load())
// 从上面的页（导入工作台、阅读器）回到这一页时，重新看一眼使用状态：刚导入的图要立刻显示「已用」
const myDepth = modal.depth
watch(() => modal.depth, async (d, was) => {
  if (d !== myDepth || was <= d || !row.value) return
  try { const st = await map.libraryMapStatus(row.value.map.ref); uses.value = st.uses as typeof uses.value; cached.value = st.imageCached } catch (e) { console.error('[trpg-assistant] 刷新地图使用状态失败', e) }
})

function toChapter(ix: number): void { openReader({ set: props.set, prop: props.prop, id: props.corpus, name: corpusName.value, part: { chapter: ix, section: null } }) }
function toArea(area: string): void { const a = areas.value[area]; if (a) openReader({ set: props.set, prop: props.prop, id: props.corpus, name: corpusName.value, part: { chapter: a.chapter, section: a.name } }) }
function openUsed(scene: string | undefined): void { if (!scene) return; modal.close(true); ui.go('map'); void map.open(scene) }
</script>

<template>
  <div class="lib-mbody" data-testid="map-detail">
    <div v-if="loading" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /></div>
    <template v-else-if="problem">
      <div class="lib-state" data-testid="map-state"><h3>{{ stateText(problem.state, problem.message).title }}</h3><p class="lib-muted">{{ stateText(problem.state, problem.message).body }}</p><button class="trpg-btn" type="button" @click="load"><Icon name="arrow-clockwise" :size="14" />重试</button></div>
    </template>
    <div v-else-if="row && shown" class="lib-mscroll" style="padding: var(--sp-3) var(--sp-4); display: grid; gap: var(--sp-3); align-content: start">
      <div class="lib-pills" role="group" aria-label="主图或玩家版">
        <template v-if="row.players.length">
          <button class="trpg-pill" type="button" :aria-pressed="which === 'main'" @click="pickWhich('main')">主图</button>
          <button class="trpg-pill" type="button" :aria-pressed="which === 'player'" data-testid="map-player-tab" @click="pickWhich('player')">玩家版</button>
        </template>
        <span class="lib-muted" data-testid="map-meta">{{ [sizeText, gridText, row.regions ? `${row.regions} 个编号区块` : null].filter(Boolean).join(' · ') }}</span>
      </div>
      <div class="lib-mapview" data-testid="map-preview" :data-state="img.state">
        <img v-if="img.state === 'ready'" :src="img.url" :alt="name" />
        <template v-else-if="img.state === 'loading'"><span class="trpg-spinner" />正在加载原图…</template>
        <template v-else-if="img.state === 'failed'"><Icon name="warning" :size="18" /><span>原图加载失败（{{ img.error }}）</span><button class="trpg-btn" type="button" data-testid="map-image-retry" @click="loadImage">重试加载</button></template>
        <template v-else><Icon name="image" :size="22" /><span class="lib-muted">{{ sizeText ?? '' }} · 尚未缓存到本机</span><button class="trpg-btn" type="button" data-testid="map-image-load" @click="loadImage">加载原图预览</button></template>
      </div>
      <dl class="lib-mapfacts">
        <dt>所属章节</dt>
        <dd><template v-for="(c, i) in shown.chapters" :key="c.ix"><button class="lib-link" type="button" @click="toChapter(c.ix)">{{ c.name }}</button><span v-if="i < shown.chapters.length - 1">、</span></template></dd>
        <dt>使用状态</dt>
        <dd data-testid="map-uses">
          <span v-if="!usedHere.length">尚未放入当前战役</span>
          <template v-else><span v-for="u in usedHere" :key="u.scene">{{ u.name }} <button class="lib-link" type="button" @click="openUsed(u.scene)">打开地图 ▸</button></span></template>
          <small v-if="cached" class="lib-muted" data-testid="map-cached"> · 已缓存到本机（离线可看）</small>
          <small class="lib-muted">（仅核对当前战役与已读地图库，不扫描其他存档）</small>
        </dd>
        <template v-if="regionList.length">
          <dt>编号区块</dt>
          <dd><template v-for="(r, i) in regionList" :key="r.area"><button class="lib-link" type="button" :disabled="!areas[r.area]" @click="toArea(r.area)">{{ r.label }}</button><span v-if="i < regionList.length - 1"> · </span></template></dd>
        </template>
        <template v-if="shown.credit"><dt>署名</dt><dd>{{ shown.credit }}</dd></template>
      </dl>
    </div>
  </div>
</template>
