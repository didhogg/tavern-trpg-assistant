<script setup lang="ts">
// 地图设置 ·「文件与数据」（P8-F3 前端①，设计 P05）：只看这一张图。按层级（整张图共用的只列一次，每层只列挂在这层的）或按格式类别浏览，
//   和导入工作台右栏同一棵树。子地图只给跳转，不把整棵树的数据混在一起。数据全来自整张图的内容目录（mapContent：底图、存档里的图层、来源记录，同一个入口），这里只排版和接目录给的操作：
//   查看表格（sourcePage）、读取数值（rasterWindow）、下载原始文件（exportEntryOriginals，只含原文件、不含修改）、重新读取（rebuildSource，手动）。
import { computed, markRaw, nextTick, onMounted, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { levelsOf } from '../../../core/map/data'
import type { CatalogEntry } from '../../../core/map/content/catalog'
import { catalogNodes, entryOf } from './catalog-tree'
import Segmented from '../../kit/Segmented.vue'
import Icon from '../../kit/Icon.vue'
import TreeView from '../tree/TreeView.vue'
import type { TreeNode } from '../tree/types'
import { downloadBytes } from '../../download'
import { openImport, openSettings, reportError } from '../actions'
import MapSourceTablePage from './MapSourceTablePage.vue'
import MapRasterValuePage from './MapRasterValuePage.vue'
import { chooseMoveLevel, splitOut } from '../tree/map-moves'

const props = defineProps<{ sceneId: string; focus?: string | null }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const scene = computed(() => map.scenes.find((s) => s._id === props.sceneId) ?? null)
// 整张图的内容目录（数据地基修复：只问这一个入口；打开页面时只读这张图上来源的目录，不读对象）
const catalog = computed(() => map.mapContent(props.sceneId))
watch(() => props.sceneId, (id) => { void map.openMapContent(id) }, { immediate: true })
const view = ref<'level' | 'kind'>('level')
const hasContent = computed(() => !!catalog.value?.groups.some((g) => g.entries.length))
const levelMenu = () => [{ key: 'add', label: '往这一层导入…' }, { key: 'moveLevel', label: '搬到其他地图…', disabled: map.readOnly }, { key: 'split', label: '拆成独立地图…', disabled: map.readOnly || levelsOf(scene.value!).length <= 1 }]
/** 从左栏「2份」/ 整图共用点进来：定位的那一组（'W' 或层级编号）加一个高亮并滚到眼前。 */
const focusId = computed(() => (props.focus ? (props.focus === 'W' ? 'W' : `L|${props.focus}`) : null))
const nodes = computed<TreeNode[]>(() => (catalog.value ? catalogNodes(catalog.value, view.value, { levelMenu, current: map.current?._id === props.sceneId ? map.level?._id ?? null : null }) : []).map((n) => (n.id === focusId.value ? { ...n, attrs: { ...n.attrs, 'data-focus': 'true' } } : n)))
const root = ref<HTMLElement | null>(null)
onMounted(() => { if (focusId.value) void nextTick(() => root.value?.querySelector('[data-focus="true"]')?.scrollIntoView({ block: 'nearest' })) })
const expanded = ref(new Set<string>(['W', ...levelsOf(scene.value ?? { levels: [] } as never).map((l) => `L|${l._id}`)]))
const kids = computed(() => catalog.value?.children ?? [])

async function download(entries: CatalogEntry[], name: string): Promise<void> {
  try { downloadBytes(await map.exportEntryOriginals(entries), `${name}-原始文件.zip`) } catch (e) { reportError(e, '下载原始文件没成功') }
}
const downloadable = computed(() => (catalog.value?.groups ?? []).flatMap((g) => g.entries).filter((e) => e.ops.includes('download')))
function onMenu(n: TreeNode, key: string): void {
  const [k, id] = n.id.split('|')
  if (k === 'L' && key === 'add') { openImport({ into: props.sceneId, level: id, push: true, title: `往「${n.name}」导入` }); return }
  if (k === 'L' && key === 'moveLevel') { void chooseMoveLevel(props.sceneId, id!); return }
  if (k === 'L' && key === 'split') { void splitOut(props.sceneId, id!); return }
  const e = catalog.value ? entryOf(catalog.value, n.id) : null
  if (!e) return
  if (key === 'download') void download([e], e.name)
  else if (key === 'rebuild' && e.source) void map.rebuildSource(e.source.id).then(() => toast.push('success', `已重新读取「${e.name}」`), (err: unknown) => reportError(err, '重新读取没成功'))
  else if (key.startsWith('table:')) {
    const layerId = key.slice('table:'.length)
    const part = e.parts.find((p) => p.layer === layerId)
    modal.push({ key: `map-table:${layerId}`, title: `${part?.name ?? e.name} · 表格`, component: markRaw(MapSourceTablePage), props: { layerId, total: part?.count ?? null } })
  } else if (key === 'raster' && e.source) modal.push({ key: `map-raster:${e.source.id}`, title: `${e.name} · 读取高度 / 数值`, component: markRaw(MapRasterValuePage), props: { sourceId: e.source.id } })
}
</script>

<template>
  <div v-if="scene" ref="root" class="map-form" data-testid="map-files">
    <TreeView v-model:expanded="expanded" :nodes="nodes" label="这张图的文件与数据" toolbar testid="map-files-tree" @menu="onMenu" @activate="(n) => { if (n.children.length) { const s = new Set(expanded); s.has(n.id) ? s.delete(n.id) : s.add(n.id); expanded = s } }">
      <template #bar>
        <Segmented v-model="view" :options="[{ value: 'level', label: '按地图层级' }, { value: 'kind', label: '按数据类别' }]" label="浏览方式" />
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly" data-testid="map-files-add" @click="openImport({ into: sceneId, push: true, title: `给「${scene.name}」导入` })"><Icon name="plus" :size="14" /> 添加数据…</button>
      </template>
      <template #empty><div v-if="!hasContent" class="map-empty-note">这张图还没有导入的文件。</div></template>
    </TreeView>
    <div v-if="kids.length" class="map-form__inline" data-testid="map-files-children">
      <span class="map-form__label">子地图（{{ kids.length }} 张，点开看它自己的文件）</span>
      <button v-for="c in kids" :key="c.id" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="openSettings(c.id, true, 'files')">{{ c.name }} ›</button>
    </div>
    <p class="map-pos__hint">「下载原始文件」只含导入时的原文件，不含你的修改；要带修改，请从地图管理导出地图包。</p>
    <div class="map-actions">
      <button class="trpg-btn" type="button" :disabled="!downloadable.length" data-testid="map-files-download-all" @click="download(downloadable, scene.name)"><Icon name="download-simple" :size="14" /> 下载本图全部原始文件（.zip）</button>
    </div>
  </div>
</template>
