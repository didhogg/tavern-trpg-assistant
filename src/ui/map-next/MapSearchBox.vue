<script setup lang="ts">
// 顶栏搜地点 / 要素（设计 D06 / a5fe6510 M2-1、M2-2）：范围 ▾ = 本图（默认）/ 本集 / 全战役，直接对应 searchFeatures；
// 180ms 防抖 + 递增序号丢弃晚到结果；结果行 36px（触屏 44px），一次读 100 条、滚到底接着读（不截断）；↑/↓/Enter/Esc；点结果跨图记历史 → 选中并居中。
// 左栏的搜图框只搜地图集与地图名，两个框互不相干。
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { atlasOfScene } from '../../core/map/atlas'
import { featureHolder } from '../../core/map/note-places'
import { SCENE_NEARBY } from '../../core/map/scene-view'
import { useMapStore } from '../../stores/map'
import type { FeatureHit } from '../../stores/map-sources'
import { usePickStore } from '../../stores/pick'
import Icon from '../kit/Icon.vue'
import FeatureMark from './FeatureMark.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import type { Tier } from './layout'
import { usePickOnMap } from './map-pick'
import { useMapNav } from './nav'

const props = defineProps<{ tier: Tier; expanded?: boolean }>()
const emit = defineEmits<{ done: []; close: [] }>()
const map = useMapStore()
const nav = useMapNav()
const pick = usePickStore()
const picks = usePickOnMap()
/** 一次读多少条；滚到底还有就接着读（不截断、不要求改关键词，设计 §12）。 */
const BATCH = 100
const want = ref(BATCH)
const more = ref(false)
type Scope = 'scene' | 'atlas' | 'all'
const query = ref('')
const picked = ref<Scope>('scene')
const hits = ref<FeatureHit[]>([])
const busy = ref(false)
const slow = ref(false)
const failure = ref('')
const focused = ref(false)
const active = ref(-1)
const input = ref<HTMLInputElement | null>(null)
let seq = 0
let timer: ReturnType<typeof setTimeout> | undefined
let slowTimer: ReturnType<typeof setTimeout> | undefined

const hasScene = computed(() => !!map.current)
const inLoose = computed(() => (map.current ? atlasOfScene(map.mapView, map.current) === null : true))
/** 实际生效的范围：当前图 / 当前集不可用时回退到更大的一档。 */
const scope = computed<Scope>(() => (picked.value === 'scene' && !hasScene.value ? 'all' : picked.value === 'atlas' && inLoose.value ? 'all' : picked.value))
const SCOPE_LABEL: Record<Scope, string> = { scene: '本图', atlas: '本集', all: '全战役' }
const scopeItems = computed<MenuItem[]>(() => [
  { key: 'scene', label: '本图', disabled: !hasScene.value, reason: !hasScene.value ? '先打开一张地图' : undefined },
  { key: 'atlas', label: '本集', disabled: inLoose.value, reason: inLoose.value ? '当前图没有地图集' : undefined },
  { key: 'all', label: '全战役' },
])
const placeholder = computed(() => (props.expanded ? '搜地点、区域或要素…' : '搜地点或要素…'))
const visible = computed(() => focused.value && query.value.trim() !== '')
const sceneName = (id: string): string => map.scenes.find((s) => s._id === id)?.name ?? ''
const rightText = (h: FeatureHit): string => (scope.value === 'scene' ? h.layerName : `${sceneName(h.scene)} · ${h.layerName}`)
const shown = computed(() => hits.value)

async function run(): Promise<void> {
  const text = query.value.trim()
  const mine = ++seq
  clearTimeout(slowTimer); slow.value = false; failure.value = ''
  if (!text) { hits.value = []; busy.value = false; return }
  busy.value = true
  slowTimer = setTimeout(() => { if (mine === seq) slow.value = true }, 150)
  try {
    const r = await map.searchFeatures(text, { scene: scope.value === 'scene' ? map.current?._id ?? null : null, atlas: scope.value === 'atlas' ? map.atlasId : null, limit: want.value })
    if (mine !== seq) return
    const keep = active.value
    hits.value = r; active.value = want.value > BATCH && keep >= 0 ? keep : r.length ? 0 : -1
    more.value = r.length >= want.value
  } catch (e) { if (mine === seq) { hits.value = []; failure.value = e instanceof Error ? e.message : String(e) } }
  finally { if (mine === seq) { busy.value = false; slow.value = false; clearTimeout(slowTimer) } }
}
watch([query, scope], () => { want.value = BATCH; more.value = false; clearTimeout(timer); if (!query.value.trim()) { seq++; hits.value = []; busy.value = false; slow.value = false; return } busy.value = true; timer = setTimeout(() => { void run() }, 180) })
onBeforeUnmount(() => { clearTimeout(timer); clearTimeout(slowTimer); seq++ })

function hitRef(h: FeatureHit) {
  if (h.layer === SCENE_NEARBY) {
    const i = h.key.indexOf(':')
    return { kind: 'embedded' as const, scene: h.scene, field: h.key.slice(0, i), id: h.key.slice(i + 1) }
  }
  return featureHolder(h.key)
}
const isPicked = (h: FeatureHit): boolean => picks.has(hitRef(h))
const pickWhy = (h: FeatureHit): string => (isPicked(h) ? '' : picks.why(hitRef(h)))
function togglePick(h: FeatureHit): void {
  if (h.layer === SCENE_NEARBY) picks.thing(h.key, h.scene)
  else picks.feature(h.key)
}

async function choose(h: FeatureHit): Promise<void> {
  if (pick.onMap) {
    // 挑点模式下左点定位，不清空下拉以便继续勾选
    await nav.goFeature(h)
    return
  }
  query.value = ''; hits.value = []; focused.value = false
  if (props.tier !== 'wide') emit('done')
  await nav.goFeature(h)
}
function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') { if (visible.value) { e.stopPropagation(); focused.value = false; query.value = '' } else if (props.expanded) emit('close'); return }
  if (!visible.value || !shown.value.length) return
  if (e.key === 'ArrowDown') { e.preventDefault(); active.value = (active.value + 1) % shown.value.length }
  else if (e.key === 'ArrowUp') { e.preventDefault(); active.value = (active.value - 1 + shown.value.length) % shown.value.length }
  else if (e.key === 'Enter') { e.preventDefault(); const h = shown.value[active.value]; if (h) void choose(h) }
}
function focusOut(e: FocusEvent): void { const root = (e.currentTarget as HTMLElement); if (!root.contains(e.relatedTarget as Node | null)) focused.value = false }
function pickScope(k: string): void { picked.value = k as Scope; void nextTick(() => input.value?.focus()) }
/** 结果列表滚到底、上一批读满了 = 接着读下一批。 */
function onResScroll(e: Event): void {
  const el = e.currentTarget as HTMLElement
  if (!more.value || busy.value || el.scrollTop + el.clientHeight < el.scrollHeight - 40) return
  want.value *= 2
  void run()
}
defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <div class="mn-sbox" :class="[`is-${tier}`, { 'is-open': expanded }]" data-testid="map-search" @focusin="focused = true" @focusout="focusOut" @keydown="onKey">
    <div class="mn-search" :class="{ 'is-open': expanded }">
      <Icon name="magnifying-glass" :size="14" /><input ref="input" v-model="query" type="text" :placeholder="placeholder" :aria-label="placeholder.replace('…', '')" role="combobox" :aria-expanded="visible" data-testid="map-search-input" autocomplete="off" /><button v-if="query" class="mn-iconbtn" type="button" aria-label="清除" data-testid="map-search-x" @click="query = ''; input?.focus()"><Icon name="x" :size="14" /></button>
      <MoreMenu :label="`搜索范围：${SCOPE_LABEL[scope]}`" :items="scopeItems" :text="SCOPE_LABEL[scope]" testid="map-search-scope" @select="pickScope" />
    </div>
    <div v-if="visible" class="mn-sres" role="listbox" data-testid="map-search-results" @scroll.passive="onResScroll">
      <p v-if="busy && slow" class="mn-sres__note" data-testid="map-search-busy">正在搜索…</p>
      <p v-else-if="failure" class="mn-sres__note is-bad" data-testid="map-search-failure">搜索没有成功：{{ failure }}</p>
      <template v-else-if="!busy && !hits.length">
        <p class="mn-sres__note" data-testid="map-search-none">没有找到匹配地点或要素</p>
        <button v-if="scope === 'scene'" type="button" class="mn-sres__link" data-testid="map-search-widen" @mousedown.prevent @click="picked = 'all'">在全战役中搜索</button>
      </template>
      <template v-else>
        <div v-for="(h, i) in hits" :key="h.key" class="mn-sres__item" :class="{ 'is-active': i === active, 'is-picked': pick.onMap && isPicked(h) }" @mouseenter="active = i">
          <button type="button" class="mn-sres__row" role="option" :aria-selected="i === active" :title="`${h.label} · ${sceneName(h.scene)} · ${h.layerName}`" :data-testid="`map-search-hit-${i}`" @mousedown.prevent @click="choose(h)">
            <Icon v-if="h.layer === SCENE_NEARBY" name="map-pin" :size="14" /><FeatureMark v-else :feature-key="h.key" :layer-id="h.layer" /><span class="mn-sres__label">{{ h.label }}</span><span class="mn-sres__where">{{ rightText(h) }}</span>
          </button>
          <button
            v-if="pick.onMap"
            type="button"
            class="mn-sres__pick"
            :class="{ 'is-on': isPicked(h) }"
            :aria-pressed="isPicked(h)"
            :disabled="!!pickWhy(h)"
            :title="pickWhy(h) || (isPicked(h) ? '取消选取' : '选取这一项')"
            :data-testid="`map-search-pick-${i}`"
            @mousedown.prevent
            @click.stop="togglePick(h)"
          >{{ isPicked(h) ? '✓ 已选' : '＋ 选' }}</button>
        </div>
        <p v-if="more" class="mn-sres__note" data-testid="map-search-more">正在接着读…</p>
      </template>
    </div>
  </div>
</template>
