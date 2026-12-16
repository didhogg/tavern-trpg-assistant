<script setup lang="ts">
// 顶栏搜索（P8-F3 前端②，设计 P07）：要素按名字搜 searchFeatures（隐藏的层、还没读出的层也搜得到；可选只搜本图或全部地图），
//   点结果 = goToFeature（还没读出的先按编号取出来、别的图先打开）→ 右栏详情。分类、笔记等其他来源照搜索登记表一起列。
//   打字时旧请求的结果作废（只显示最后一次的）；真出错写在 [!] 小窗里，不静默。
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import IssuePopover from '../kit/IssuePopover.vue'

/** picked：点了一条结果（P8-3 A1：顶栏 [搜] 浮层据此收起）。 */
const emit = defineEmits<{ picked: [] }>()
const map = useMapStore()
const text = ref('')
const scope = ref<'scene' | 'all'>('scene')
const open = ref(false)
const busy = ref(false)
const hits = ref<Array<{ key: string; label: string; layerName: string; scene: string }>>([])
const error = ref<string | null>(null)
const LIMIT = 200
let seq = 0
let timer: ReturnType<typeof setTimeout> | undefined
async function run(): Promise<void> {
  const t = text.value.trim(), my = ++seq
  if (!t) { hits.value = []; busy.value = false; return }
  busy.value = true
  try {
    const got = await map.searchFeatures(t, { scene: scope.value === 'scene' ? map.current?._id ?? null : null, limit: LIMIT })
    if (my !== seq) return
    hits.value = got; error.value = null
  } catch (e) { if (my === seq) error.value = e instanceof Error ? e.message : String(e) } finally { if (my === seq) busy.value = false }
}
watch([text, scope], () => { clearTimeout(timer); timer = setTimeout(() => { void run() }, 250) })
onBeforeUnmount(() => clearTimeout(timer))
/** 搜索登记表里的其他来源（分类、笔记…）；要素本身由上面的 searchFeatures 管。 */
const others = computed(() => { const t = text.value.trim().toLowerCase(); return t ? map.searchItems.filter((x) => !x.id.startsWith('f:') && x.label.toLowerCase().includes(t)).slice(0, 30) : [] })
const sceneName = (id: string) => map.scenes.find((s) => s._id === id)?.name ?? ''
function pick(key: string): void { open.value = false; try { map.goToFeature(key); emit('picked') } catch (e) { error.value = e instanceof Error ? e.message : String(e) } }
function pickOther(id: string): void {
  open.value = false
  emit('picked')
  const it = map.searchItems.find((x) => x.id === id)
  if (!it) return
  if (it.run) it.run(); else if (it.select) { if (it.at) map.focusOn(it.at); map.select(it.select.kind, it.select.id) }
}
const close = () => setTimeout(() => { open.value = false }, 150)
</script>

<template>
  <div class="map-search" data-testid="map-search">
    <Icon name="magnifying-glass" :size="14" />
    <input v-model="text" class="map-input" type="search" placeholder="搜地点、区域或编号…" aria-label="搜地点、区域或编号" data-testid="map-search-input" @focus="open = true" @blur="close" @keydown.esc="open = false">
    <select v-model="scope" class="map-search__scope" aria-label="搜索范围" data-testid="map-search-scope"><option value="scene">本图</option><option value="all">全部地图</option></select>
    <IssuePopover v-if="error" title="搜索出了问题" :issues="[{ text: error }]" test-id="map-search-bad" />
    <div v-if="open && text.trim()" class="map-search__list" role="listbox" data-testid="map-search-list" @mousedown.prevent>
      <div v-if="busy" class="map-pos__hint"><Icon name="circle-notch" :size="12" /> 正在搜…</div>
      <button v-for="h in hits" :key="h.key" class="map-line" type="button" role="option" data-testid="map-search-hit" @click="pick(h.key)">
        {{ h.label }}<span class="map-line__sub">{{ h.layerName }}<template v-if="scope === 'all'"> · {{ sceneName(h.scene) }}</template></span>
      </button>
      <button v-for="o in others" :key="o.id" class="map-line" type="button" role="option" @click="pickOther(o.id)">{{ o.label }}<span class="map-line__sub">{{ o.badge }}</span></button>
      <div v-if="!busy && !hits.length && !others.length" class="map-empty-note">没有搜到「{{ text.trim() }}」<template v-if="scope === 'scene'"> · <button class="map-link" type="button" @click="scope = 'all'">在全部地图里搜</button></template></div>
      <div v-if="hits.length >= LIMIT" class="map-pos__hint">最多显示 {{ LIMIT }} 条，请输入更精确的关键字</div>
    </div>
  </div>
</template>
