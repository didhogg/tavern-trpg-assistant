<script setup lang="ts">
// 素材浏览外壳（管理页和选择器共用，设计 §R3 / §R15）：左栏（上段固定视图 + 下段分类树）+ 右栏结果区。
//   宽屏左栏默认 260、可拖 180–340（记在本机）；窄屏（<720）左栏收成滑出抽屉，结果区顶部一条「路径 · 共 N 张 ▾」打开它，
//   抽屉里点名字 = 选中并自动收起、结果区滚动位置保留；点箭头只展开 / 收起不关抽屉。
import { onBeforeUnmount, ref } from 'vue'
import type { CatalogItem, CatalogNode } from '../../../core/assets/catalog'
import Icon from '../../kit/Icon.vue'
import type { MenuItem } from '../../kit/MoreMenu.vue'
import BrowseResults from './BrowseResults.vue'
import BrowseTree from './BrowseTree.vue'
import type { Browse } from './use-browse'
import type { Zone } from '../../kit/tree/types'

defineProps<{
  b: Browse
  manage?: boolean
  multi?: boolean
  readOnly?: boolean
  campaign?: boolean
  own?: boolean
  pickedKey?: string | null
  missing?: ReadonlySet<string>
  sourceOf: (it: CatalogItem) => string
  menuOf?: (it: CatalogItem) => MenuItem[]
  nodeMenuOf?: (n: CatalogNode) => MenuItem[]
  headMenu?: MenuItem[]
}>()
const emit = defineEmits<{
  open: [it: CatalogItem]; use: [it: CatalogItem]; menu: [key: string, it: CatalogItem]; nodeMenu: [key: string, n: CatalogNode]; headMenu: [key: string]
  add: []; renameCategory: [n: CatalogNode, name: string]; createCategory: [under: string, name: string]; dropCategory: [src: string, target: string, zone: Zone]; dropCards: [keys: string[], target: string]
}>()
const RAIL_KEY = 'trpg.assetbrowse.railw'
const readW = (): number => { try { const n = Number(localStorage.getItem(RAIL_KEY)); return n >= 180 && n <= 340 ? n : 260 } catch { return 260 } }
const railW = ref(readW())
const drawer = ref(false), rail = ref<InstanceType<typeof BrowseTree> | null>(null)
const grab = (e: PointerEvent, keys: string[], name: string, box: DOMRect): void => rail.value?.grab(e, { key: 'cards', name, icon: 'image', data: { cards: keys }, ...(keys.length > 1 ? { more: keys.length } : {}) }, box)
defineExpose({ reveal: (id: string): void => rail.value?.reveal(id) })
let dragging: { x: number; w: number } | null = null
function down(e: PointerEvent): void { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); dragging = { x: e.clientX, w: railW.value } }
function move(e: PointerEvent): void { if (dragging) railW.value = Math.min(340, Math.max(180, dragging.w + e.clientX - dragging.x)) }
function up(): void { if (dragging) { dragging = null; try { localStorage.setItem(RAIL_KEY, String(railW.value)) } catch { /* 存不了本机偏好就算了 */ } } }
function key(e: KeyboardEvent): void { if (e.key === 'ArrowLeft') railW.value = Math.max(180, railW.value - 12); else if (e.key === 'ArrowRight') railW.value = Math.min(340, railW.value + 12) }
onBeforeUnmount(up)
</script>

<template>
  <div class="as-browser" :class="{ 'is-drawer-open': drawer }" :style="{ '--as-rail-w': `${railW}px` }" data-testid="asset-browser">
    <div class="as-browser__rail" :class="{ 'is-open': drawer }">
      <button class="as-browser__close trpg-icon-btn" type="button" aria-label="收起分类" @click="drawer = false"><Icon name="x" :size="16" /></button>
      <BrowseTree
ref="rail" :b="b" :manage="manage" :campaign="campaign" :own="own" :read-only="readOnly" :menu-of="nodeMenuOf" :head-menu="headMenu"
        @rename="(n: CatalogNode, name: string) => emit('renameCategory', n, name)" @create="(u: string, name: string) => emit('createCategory', u, name)" @menu="(k: string, n: CatalogNode) => emit('nodeMenu', k, n)" @head-menu="(k: string) => emit('headMenu', k)"
        @drop-category="(s: string, t: string, z: Zone) => emit('dropCategory', s, t, z)" @drop-cards="(k: string[], t: string) => emit('dropCards', k, t)" @picked="drawer = false" />
    </div>
    <div v-if="drawer" class="as-browser__scrim" aria-hidden="true" @click="drawer = false" />
    <div class="as-browser__grip" role="separator" aria-orientation="vertical" aria-label="拖动调整左栏宽度" tabindex="0" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @keydown="key" />
    <BrowseResults
:b="b" :manage="manage" :multi="multi" :read-only="readOnly" :picked-key="pickedKey"   :menu-of="menuOf" :was-drag="() => rail?.wasDrag() ?? false" :missing="missing" :source-of="sourceOf"
      @open="(it: CatalogItem) => emit('open', it)" @use="(it: CatalogItem) => emit('use', it)" @menu="(k: string, it: CatalogItem) => emit('menu', k, it)" @open-rail="drawer = true" @grab="grab" @add="emit('add')">
      <template #tools><slot name="tools" /></template>
      <template #multibar><slot name="multibar" /></template>
    </BrowseResults>
  </div>
</template>
