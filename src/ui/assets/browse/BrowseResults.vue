<script setup lang="ts">
// 素材结果区 A17（设计 §R7，管理页和选择器共用）：面包屑 + 共 N 张 + 搜索 / 来源 / 格式 / 排序 / 视图 + 网格或列表 + 滚到底自动续读。
//   内容多靠滚动：离底部一屏自动读下一批，末尾转圈；读失败在末尾原位重试，已显示的不消失；严禁「显示更多」按钮。
import { computed, ref, watch } from 'vue'
import type { CatalogItem } from '../../../core/assets/catalog'
import { useDef, type UseDef } from '../../../core/assets/registry/uses'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import Segmented from '../../kit/Segmented.vue'
import AssetRow from '../AssetRow.vue'
import AssetTile from '../AssetTile.vue'
import { useAutoMore } from './use-auto-more'
import type { Browse } from './use-browse'

const props = defineProps<{
  b: Browse
  /** 管理页：可多选、可拖、卡片有 [⋯]。 */
  manage?: boolean
  readOnly?: boolean
  /** 选择器里的「选几张存起来」多选模式：能勾选，但不能拖动整理。 */
  multi?: boolean
  /** 选择器：当前选中的一格。 */
  pickedKey?: string | null
  menuOf?: (it: CatalogItem) => MenuItem[]
  /** 刚才那一下是拖：松手后跟着来的点击不算。 */
  wasDrag?: () => boolean
  /** 本机找不到文件的卡（灰显）。 */
  missing?: ReadonlySet<string>
  sourceOf: (it: CatalogItem) => string
}>()
const emit = defineEmits<{ open: [it: CatalogItem]; use: [it: CatalogItem]; menu: [key: string, it: CatalogItem]; openRail: []; add: []; /** 抓着一张（或勾着的几张）要拖。 */ grab: [e: PointerEvent, keys: string[], name: string, box: DOMRect] }>()
const b = props.b
const scroller = ref<HTMLElement | null>(null)
const sentinel = ref<HTMLElement | null>(null)

/** 一格画什么形状：具体用途页签 = 那个用途；全部页签看这张卡的第一个用途；没有 = 原比例。 */
const FALLBACK = useDef('illustration')!
function useOfItem(it: CatalogItem): UseDef {
  const tab = b.tab.value
  if (tab !== 'all') return useDef(tab) ?? FALLBACK
  return useDef(it.card?.uses[0]?.use ?? '') ?? FALLBACK
}
const compact = computed(() => b.tab.value === 'icon')
const tintOf = (it: CatalogItem): boolean => !!it.svg
const toggle = (it: CatalogItem): void => { if (b.checked.has(it.key)) b.checked.delete(it.key); else b.checked.add(it.key) }
let lastKey: string | null = null
function onSelect(it: CatalogItem, ev?: MouseEvent): void {
  if (props.wasDrag?.()) return
  if (props.manage || props.multi) {
    if (ev?.shiftKey && lastKey) {
      const keys = b.items.value.map((i) => i.key); const a = keys.indexOf(lastKey); const c = keys.indexOf(it.key)
      if (a >= 0 && c >= 0) { for (const k of keys.slice(Math.min(a, c), Math.max(a, c) + 1)) b.checked.add(k); return }
    }
    if (ev?.ctrlKey || ev?.metaKey) { toggle(it); lastKey = it.key; return }
    if (b.checked.size) { toggle(it); lastKey = it.key; return }
  }
  emit('open', it)
}
function onToggle(it: CatalogItem): void { toggle(it); lastKey = it.key }
/** 整张卡片都能抓；勾、菜单按钮除外。抓的是勾着的其中一张 = 一起拖。 */
function grab(e: PointerEvent): void {
  const t = e.target as HTMLElement, el = t.closest<HTMLElement>('[data-key]'), it = el ? b.items.value.find((i) => i.key === el.dataset.key) : undefined
  if (!props.manage || props.readOnly || !el || !it || t.closest('label, input, .trpg-more, [aria-haspopup]')) return
  emit('grab', e, b.checked.has(it.key) ? [...b.checked] : [it.key], it.name, el.getBoundingClientRect())
}

// ── 滚到底自动续读（use-auto-more.ts）
useAutoMore(scroller, sentinel, () => !b.done.value && !b.loading.value && !b.loadingMore.value && !b.error.value, () => void b.more(), [() => b.items.value.length, () => b.loadingMore.value, () => b.loading.value])
watch(() => b.sel.value, () => { if (scroller.value) scroller.value.scrollTop = 0 })

const sortOptions = [{ key: 'added', label: '最近加的' }, { key: 'used', label: '最近用过' }, { key: 'name', label: '名称' }]
const sortMenu = computed<MenuItem[]>(() => sortOptions.map((o) => ({ ...o, label: `${b.sort.value === o.key ? '✓ ' : ''}${o.label}` })))
const hasBuiltin = computed(() => b.items.value.some((i) => i.badge === 'builtin') || b.source.value !== 'all')
const mixed = computed(() => b.tab.value === 'icon' || b.tab.value === 'all')
const empty = computed(() => !b.loading.value && !b.items.value.length)
const emptyText = computed(() => {
  if (b.error.value) return ''
  if (b.q.value.trim()) return '没有找到'
  if (b.note.value) return b.note.value
  const v = b.sel.value
  if (v.kind === 'view') return ({ all: b.tab.value === 'all' ? '还没有素材。可以从电脑选，也可以从资料库导入' : `还没有${b.useLabel.value}。可以从电脑选，也可以从资料库导入`, recent: '最近 30 天没有用过素材', campaign: '这个战役还没有用到素材', own: '这张图没有自带图标', unreachable: '没有读不到的在线素材' })[v.view]
  return '这里还没有素材'
})
const countText = computed(() => (b.loading.value || b.total.value === null ? '' : `共 ${b.total.value} 张`))
const crumbText = computed(() => b.crumbs.value.map((c) => c.label).join(' › '))
</script>

<template>
  <div class="as-res" data-testid="asset-results">
    <div class="as-res__head">
      <button class="as-res__rail trpg-btn trpg-btn--small" type="button" data-testid="asset-rail-open" :aria-label="`${crumbText}，打开分类`" @click="emit('openRail')"><Icon name="list" :size="15" /><span class="as-res__railtxt">{{ crumbText }}</span><Icon name="caret-down" :size="12" /></button>
      <nav class="as-res__crumb" aria-label="当前位置" data-testid="asset-crumb">
        <template v-for="(c, i) in b.crumbs.value" :key="i"><span v-if="i" aria-hidden="true"> › </span><button v-if="i < b.crumbs.value.length - 1" class="mn-link" type="button" @click="b.selectSel(c.sel)">{{ c.label }}</button><b v-else>{{ c.label }}</b></template>
      </nav>
      <small class="as-res__count" data-testid="asset-count" role="status">{{ countText }}</small>
    </div>
    <div class="as-res__tools">
      <label class="as-res__search"><Icon name="magnifying-glass" :size="14" /><input v-model="b.q.value" type="search" placeholder="搜索这一层及以下的素材…" aria-label="搜索素材" data-testid="asset-search"><button v-if="b.q.value" class="trpg-icon-btn" type="button" aria-label="清除搜索" @click="b.q.value = ''"><Icon name="x" :size="12" /></button></label>
      <Segmented v-if="mixed && hasBuiltin" v-model="b.source.value" label="来源" :options="[{ value: 'all', label: '全部' }, { value: 'mine', label: '我加的' }, { value: 'builtin', label: '内置' }]" data-testid="asset-source" />
      <MoreMenu label="排序" :items="sortMenu" :text="`排序：${sortOptions.find((o) => o.key === b.sort.value)?.label}`" testid="asset-sort" @select="(k: string) => (b.sort.value = k as 'added' | 'used' | 'name')" />
      <Segmented v-model="b.viewMode.value" label="显示方式" :options="[{ value: 'grid', label: '网格' }, { value: 'list', label: '列表' }]" data-testid="asset-viewmode" />
      <slot name="tools" />
    </div>
    <div ref="scroller" class="as-res__scroll" @pointerdown="grab" @dragstart.prevent data-testid="asset-scroll">
      <ul v-if="b.viewMode.value === 'list' && b.items.value.length" class="as-res__list" data-testid="asset-list">
        <li class="as-row as-row--head" aria-hidden="true"><span class="as-row__btn as-row__btn--head"><span /><span>名字</span><span>位置</span><span>格式</span><span>来源</span><span>大小</span><span>加入时间</span></span></li>
        <AssetRow v-for="it in b.items.value" :key="it.key" :item="it" :source="sourceOf(it)" :missing="!!it.card && missing?.has(it.card.id)" :checked="b.checked.has(it.key)" :selected="pickedKey === it.key" :selectable="manage || multi" :tint="tintOf(it)" @open="(ev?: MouseEvent) => onSelect(it, ev)" @toggle="onToggle(it)">
          <template #menu><MoreMenu v-if="menuOf" :label="it.name" :items="menuOf(it)" testid="asset-tile-menu" @select="(k: string) => emit('menu', k, it)" /></template>
        </AssetRow>
      </ul>
      <div v-else-if="b.items.value.length" class="as-res__grid" :class="{ 'is-compact': compact }" data-testid="asset-grid">
        <AssetTile
v-for="it in b.items.value" :key="it.key" :tile="it" :use="useOfItem(it)" :selected="pickedKey === it.key" :tint="tintOf(it)" :selectable="manage || multi" :checked="b.checked.has(it.key)"
          @select="(ev?: MouseEvent) => onSelect(it, ev)" @use="emit('use', it)" @toggle="onToggle(it)">
          <template #menu><MoreMenu v-if="menuOf" :label="it.name" :items="menuOf(it)" testid="asset-tile-menu" @select="(k: string) => emit('menu', k, it)" /></template>
        </AssetTile>
      </div>
      <div v-if="b.loading.value && !b.items.value.length" class="as-res__state" role="status" data-testid="asset-loading"><Icon name="circle-notch" :size="18" class="as-spin" />读取中…</div>
      <div v-else-if="empty && !b.error.value" class="as-res__state" data-testid="asset-empty">
        <p>{{ emptyText }}</p>
        <button v-if="b.q.value.trim()" class="trpg-btn trpg-btn--small" type="button" @click="b.q.value = ''">清除搜索</button>
        <button v-else-if="manage && b.sel.value.kind !== 'view' || manage && b.sel.value.kind === 'view' && b.sel.value.view === 'all'" class="trpg-btn trpg-btn--small" type="button" :disabled="readOnly" @click="emit('add')">＋ 添加</button>
      </div>
      <div v-if="b.error.value" class="as-res__state as-res__state--err" role="alert" data-testid="asset-error"><p>{{ b.items.value.length ? '这一批没读出来' : '没读出来' }}：{{ b.error.value }}</p><button class="trpg-btn trpg-btn--small" type="button" data-testid="asset-retry" @click="b.items.value.length ? b.more() : b.reload()">重试</button></div>
      <div ref="sentinel" class="as-res__tail" aria-hidden="true"><Icon v-if="b.loadingMore.value" name="circle-notch" :size="16" class="as-spin" /></div>
      <p v-if="b.done.value && b.items.value.length && !b.error.value" class="as-res__end" data-testid="asset-end">已经全部列出</p>
    </div>
    <slot name="multibar" />
  </div>
</template>
