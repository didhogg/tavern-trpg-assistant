<script setup lang="ts">
// 顶栏搜索（P8-F3 前端②，设计 P07）：要素按名字搜 searchFeatures（隐藏的层、还没读出的层也搜得到；可选只搜本图或全部地图），
//   点结果 = goToFeature（还没读出的先按编号取出来、别的图先打开）→ 右栏详情。分类、笔记等其他来源照搜索登记表一起列。
//   打字时旧请求的结果作废（只显示最后一次的）；真出错写在 [!] 小窗里，不静默。
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import IssuePopover from '../kit/IssuePopover.vue'
import MoreMenu from '../kit/MoreMenu.vue'

/** closable：窄屏浮出来的搜索框，右侧带 [×]（P8-3 A1）。picked：点了一条结果；close：点了 [×]（都让浮层收起）。 */
const props = defineProps<{ closable?: boolean }>()
const emit = defineEmits<{ picked: []; close: [] }>()
const map = useMapStore()
const text = ref('')
// 范围（P8-3 A1，驾驶员 12-16）：平时只露一个 ▾，点了才在下面列出本图 / 当前地图集 / 全部地图
type Scope = 'scene' | 'atlas' | 'all'
const scope = ref<Scope>('scene')
const SCOPES: Array<{ key: Scope; label: string; hint: string }> = [
  { key: 'scene', label: '本图', hint: '搜地点、区域或编号…' },
  { key: 'atlas', label: '当前地图集', hint: '在当前地图集里搜…' },
  { key: 'all', label: '全部地图', hint: '在全部地图里搜…' },
]
const scopeNow = computed(() => SCOPES.find((x) => x.key === scope.value) ?? SCOPES[0]!)
const scopeItems = computed(() => SCOPES.map((x) => ({ key: x.key, label: x.label, icon: x.key === scope.value ? 'check' : 'blank' }))) // 'blank' 不在图标表里 = 同尺寸空位，三项文字对齐
// 菜单收起时会把焦点还给 ▾（时间由菜单动画决定）：选了范围后，▾ 一拿到焦点就转给输入框，接着打字
let refocus = false
function pickScope(k: string): void {
  if (SCOPES.some((x) => x.key === k)) scope.value = k as Scope
  refocus = true
  setTimeout(() => { if (refocus) { refocus = false; input.value?.focus() } }, 400)
}
function onFocusIn(e: FocusEvent): void {
  if (!refocus || e.target === input.value) return
  refocus = false
  input.value?.focus()
}
const input = ref<HTMLInputElement | null>(null)
/** [×]：有字先清空，没字就关掉浮层。 */
function clear(): void { if (text.value) { text.value = ''; input.value?.focus() } else emit('close') }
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
    const got = await map.searchFeatures(t, { scene: scope.value === 'scene' ? map.current?._id ?? null : null, atlas: scope.value === 'atlas' ? map.atlasId : null, limit: LIMIT })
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
  <div class="map-search" data-testid="map-search" :data-scope="scope" @focusin="onFocusIn">
    <Icon name="magnifying-glass" :size="14" class="map-search__icon" />
    <MoreMenu icon="caret-down" :label="`搜索范围：${scopeNow.label}`" :items="scopeItems" testid="map-search-scope" @select="pickScope" />
    <input ref="input" v-model="text" class="map-search__input" type="search" :placeholder="scopeNow.hint" :aria-label="`搜地点、区域或编号（范围：${scopeNow.label}）`" data-testid="map-search-input" @focus="open = true" @blur="close" @keydown.esc="open = false">
    <IssuePopover v-if="error" title="搜索出了问题" :issues="[{ text: error }]" test-id="map-search-bad" />
    <button v-if="props.closable" class="map-search__close" type="button" :aria-label="text ? '清空' : '收起搜索'" data-testid="map-search-close" @click="clear"><Icon name="x" :size="14" /></button>
    <div v-if="open && text.trim()" class="map-search__list" role="listbox" data-testid="map-search-list" @mousedown.prevent>
      <div v-if="busy" class="map-pos__hint"><Icon name="circle-notch" :size="12" /> 正在搜…</div>
      <button v-for="h in hits" :key="h.key" class="map-line" type="button" role="option" data-testid="map-search-hit" @click="pick(h.key)">
        {{ h.label }}<span class="map-line__sub">{{ h.layerName }}<template v-if="scope !== 'scene'"> · {{ sceneName(h.scene) }}</template></span>
      </button>
      <button v-for="o in others" :key="o.id" class="map-line" type="button" role="option" @click="pickOther(o.id)">{{ o.label }}<span class="map-line__sub">{{ o.badge }}</span></button>
      <div v-if="!busy && !hits.length && !others.length" class="map-empty-note">没有搜到「{{ text.trim() }}」<template v-if="scope !== 'all'"> · <button class="map-link" type="button" @click="scope = 'all'">在全部地图里搜</button></template></div>
      <div v-if="hits.length >= LIMIT" class="map-pos__hint">最多显示 {{ LIMIT }} 条，请输入更精确的关键字</div>
    </div>
  </div>
</template>
