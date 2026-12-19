<script setup lang="ts">
// D08 页签②「文件与数据」（2A）：和左栏树同一份目录（stores/map-sources 的 catalog）：整图共用 + 各层级，层级下是底图和数据文件。
//   [按地图层级 | 按数据类别]；[＋ 添加文件…] 进添加工作台并预填本图（有定位层则预填那一层）；[下载原始文件.zip]。
//   行 ⋯ 只开真能做的：下载原件、重新读取（缓存缺失时由用户点，绝不自动重建）。高级整理（替换、拆合、对齐、查看表格）归 P8-4，现在不画。
import { computed, nextTick, onMounted, ref } from 'vue'
import type { CatalogEntry, MapCatalog } from '../../core/map/content/catalog'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import { downloadBytes } from '../download'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import { levelsOf } from '../../core/map/data'
import type { Place, RowKind } from '../../core/map/file-ops'
import { openAddMap } from './add-map'
import { openAlign, openDataTable, openRasterRead } from './open-b2'
import { openBasePreview } from './open-preview'
import { openDeleteFile, openPlace, openRemoveFile, openReplace } from './open-files'
import { countText, formatName, roleName, stateText } from './entry-text'

/** shelfVersion 给了 = 地图库里这一版的只读文件树（M2：内容类只看，没有添加 / 下载 / 重新读取）。 */
const props = defineProps<{ scene: string; focusLevel: string | null; shelfVersion?: string }>()
const map = useMapStore()
const toast = useToastStore()
const cat = computed<MapCatalog | null>(() => (props.shelfVersion ? map.versionContent(props.shelfVersion) : map.mapContent(props.scene)))
const by = ref<'level' | 'kind'>('level')
const failure = ref('')
const busy = ref(false)
const ro = computed(() => map.readOnly || !!props.shelfVersion)
const said = (e: unknown): string => (e instanceof Error ? e.message : String(e))
const count = countText
const groups = computed(() => {
  const c = cat.value
  if (!c) return []
  if (by.value === 'level') return c.groups.filter((g) => g.entries.length).map((g) => ({ id: g.level ?? '__shared__', name: g.level === null ? '整图共用' : g.name, level: g.level, entries: g.entries }))
  const all = c.groups.flatMap((g) => g.entries)
  return (['base', 'player', 'data'] as const).map((r) => ({ id: r, name: r === 'base' ? '底图' : r === 'player' ? '玩家版' : '数据', level: null as string | null, entries: all.filter((e) => e.role === r) })).filter((g) => g.entries.length)
})
const total = computed(() => groups.value.reduce((s, g) => s + g.entries.length, 0))
const open = ref<Record<string, boolean>>({})
const isOpen = (id: string): boolean => open.value[id] ?? true
const sourceIds = computed(() => [...new Set((cat.value?.groups.flatMap((g) => g.entries) ?? []).flatMap((e) => (e.source ? [e.source.id] : [])))])
/** 这一行文件放在哪（整图共用 = 没有层；按数据类别看时从目录里反查它在哪一层）。 */
const levelOfEntry = computed(() => { const m = new Map<string, string | null>(); for (const g of cat.value?.groups ?? []) for (const e of g.entries) m.set(e.key, g.level); return m })
const atOf = (e: CatalogEntry): Place => ({ scene: props.scene, level: levelOfEntry.value.get(e.key) ?? null })
const kindOf = (e: CatalogEntry): RowKind => (e.role === 'player' ? 'player' : map.fileRowKind(e.key, atOf(e)))
const alignLevel = (e: CatalogEntry): string | null => atOf(e).level ?? props.focusLevel ?? levelsOf(map.scenes.find((s) => s._id === props.scene) ?? ({} as never))[0]?._id ?? null
const layersOf = (e: CatalogEntry): Array<{ id: string; name: string }> => e.parts.flatMap((p) => (p.layer ? [{ id: p.layer, name: p.name }] : []))
const LAYER_WHY = '这一层是在本图上画的（或旧版导入的），只能在这张图里换楼层'
function entryMenu(e: CatalogEntry): MenuItem[] {
  const kind = kindOf(e)
  const layers = layersOf(e)
  const items: MenuItem[] = []
  const off = ro.value ? '只读模式下不能这样做' : undefined
  if (e.ops.includes('rebuild')) items.push({ key: `rebuild@@${e.key}`, label: '重新读取', icon: 'arrow-clockwise', disabled: ro.value, reason: off })
  // 查看
  if (kind === 'data') {
    if (e.ops.includes('table') && layers.length === 1) items.push({ key: `table@@${e.key}@@${layers[0]!.id}`, label: '查看数据表…', icon: 'table' })
    else if (e.ops.includes('table') && layers.length > 1) items.push({ key: `table@@${e.key}`, label: '查看数据表', icon: 'table', children: layers.map((l) => ({ key: `table@@${e.key}@@${l.id}`, label: l.name })) })
    if (e.ops.includes('raster') && e.source) items.push({ key: `raster@@${e.key}`, label: '读取数值…', icon: 'crosshair' })
    if (layers.length && e.source) items.push({ key: `align@@${e.key}`, label: '对齐位置…', icon: 'ruler', disabled: ro.value, reason: off })
  } else items.push({ key: `preview@@${e.key}`, label: '预览', icon: 'eye' })
  // 整理
  const sepNeeded = items.length > 0
  const isLayer = e.key.startsWith('layer:')
  if (kind === 'data' || kind === 'base') {
    items.push({ key: `move@@${e.key}`, label: '移到其他位置…', icon: 'arrows-left-right', disabled: ro.value, reason: off, sep: sepNeeded })
    items.push({ key: `also@@${e.key}`, label: '同时放到其他位置…', icon: 'copy', disabled: ro.value || isLayer, reason: ro.value ? off : isLayer ? LAYER_WHY : undefined })
  }
  items.push({ key: `replace@@${e.key}`, label: '换成别的文件…', icon: 'swap', disabled: ro.value || isLayer, reason: ro.value ? off : isLayer ? LAYER_WHY : undefined, sep: kind === 'player' || kind === 'version' ? sepNeeded : false })
  // 导出
  items.push({ key: `download@@${e.key}`, label: '下载原始文件', icon: 'download-simple', disabled: !e.ops.includes('download'), reason: e.ops.includes('download') ? undefined : '这份文件没有保存原始文件（可能是在线链接）', sep: true })
  // 删除 / 只从这一层移除（同一份数据还放在别处才有后者）
  const shared = e.source ? map.fileFacts(e.key).everywhere.length > 0 : false
  if (shared) items.push({ key: `remove@@${e.key}`, label: atOf(e).level ? '只从这一层移除…' : '只从这张图移除…', disabled: ro.value, reason: off, sep: true })
  items.push({ key: `delete@@${e.key}`, label: '删除…', danger: true, disabled: ro.value, reason: off, sep: !shared })
  return items
}
const entryOf = (key: string): CatalogEntry | undefined => cat.value?.groups.flatMap((g) => g.entries).find((e) => e.key === key)
async function run(fn: () => Promise<void>): Promise<void> {
  if (busy.value) return
  busy.value = true; failure.value = ''
  try { await fn() } catch (e) { failure.value = said(e) } finally { busy.value = false }
}
const picker = ref<HTMLInputElement | null>(null)
let replaceFor: CatalogEntry | null = null
function onPicked(ev: Event): void {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  const e = replaceFor
  replaceFor = null
  if (!file || !e) return
  void run(async () => {
    const draft = await map.prepareReplace(e.key, atOf(e), file, e.name)
    openReplace(draft, map.fileFacts(e.key).others.length, map.placeText(atOf(e)))
  })
}
function onMenu(key: string): void {
  const [op, ek, layerId] = key.split('@@')
  const e = entryOf(ek ?? '')
  if (!e) return
  const at = atOf(e)
  const kind = kindOf(e)
  if (op === 'download') void run(async () => { downloadBytes(await map.exportEntryOriginals([{ name: e.name, source: e.source ? { id: e.source.id } : null, ...(e.refs ? { refs: e.refs } : {}) }]), `${e.name.replace(/\.[^.]+$/, '') || '原始文件'}.zip`) })
  else if (op === 'rebuild' && e.source) void run(async () => { await map.rebuildSource(e.source!.id); toast.push('success', '已重新读取') })
  else if (op === 'table' && layerId) openDataTable(layerId, layersOf(e).find((l) => l.id === layerId)?.name ?? e.name, e.state === 'needs-build', e.source?.id ?? null)
  else if (op === 'raster' && e.source) openRasterRead(e.source.id, e.name, e.state === 'needs-build')
  else if (op === 'align') { const lv = alignLevel(e); if (lv) openAlign(props.scene, lv, layersOf(e)[0]?.id, e.name) }
  else if (op === 'preview') openBasePreview(props.scene, false, at.level)
  else if (op === 'move' || op === 'also') {
    const mode = op === 'move' ? 'move' as const : 'also' as const
    openPlace({ fileName: e.name, kind: kind === 'data' ? 'data' : 'image', live: { mode, key: e.key, at }, onPick: async (c) => { await map.putFileTo(e.key, at, { scene: 'id' in c.map ? c.map.id : '', level: c.level && 'id' in c.level ? c.level.id : null, as: c.as }, mode, e.name) } })
  }
  else if (op === 'replace') { replaceFor = e; picker.value?.click() }
  else if (op === 'remove') openRemoveFile({ entryKey: e.key, name: e.name, at })
  else if (op === 'delete') openDeleteFile({ entryKey: e.key, name: e.name, role: kind, at, count: e.parts.reduce((s, p) => s + (p.count ?? 0), 0) || null })
}
const downloadAll = (): void => { void run(async () => { downloadBytes(await map.exportEntryOriginals((cat.value?.groups.flatMap((g) => g.entries) ?? []).map((e) => ({ name: e.name, source: e.source ? { id: e.source.id } : null, ...(e.refs ? { refs: e.refs } : {}) }))), `${map.scenes.find((s) => s._id === props.scene)?.name ?? '地图'}-原始文件.zip`) }) }
const addFiles = (): void => openAddMap({ scene: props.scene, level: props.focusLevel })
onMounted(() => { void nextTick(() => document.querySelector(`[data-group-level="${props.focusLevel}"]`)?.scrollIntoView({ block: 'nearest' })) })
</script>

<template>
  <div class="mn-form mn-setf" data-testid="set-files">
    <input ref="picker" class="mn-setf__picker" type="file" tabindex="-1" aria-hidden="true" data-testid="set-replace-input" @change="onPicked" />
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="set-files-failure"><Icon name="warning" :size="14" />{{ failure }}</p>
    <div class="mn-setf__bar">
      <div class="trpg-seg" role="group" aria-label="分组方式">
        <button type="button" :aria-pressed="by === 'level'" data-testid="set-by-level" @click="by = 'level'">按地图层级</button>
        <button type="button" :aria-pressed="by === 'kind'" data-testid="set-by-kind" @click="by = 'kind'">按数据类别</button>
      </div>
      <span class="mn-setf__sp" />
      <button v-if="!shelfVersion" class="trpg-btn trpg-btn--small" type="button" :disabled="ro" :title="ro ? '只读模式下不能添加' : undefined" data-testid="set-add-files" @click="addFiles"><Icon name="plus" :size="14" />添加文件…</button>
      <button v-if="!shelfVersion" class="trpg-btn trpg-btn--small" type="button" :disabled="busy || !sourceIds.length && !total" data-testid="set-download-all" @click="downloadAll"><Icon name="download-simple" :size="14" />下载原始文件.zip</button>
    </div>
    <div v-if="!total" class="mn-setf__empty" data-testid="set-files-empty"><Icon name="file" :size="20" /><p>还没有文件</p><p class="trpg-field__hint">这张地图还没有底图或数据。</p></div>
    <ul v-else class="mn-setf__list">
      <li v-for="g in groups" :key="g.id" class="mn-setf__group" :class="{ 'is-focus': g.level && g.level === focusLevel }" :data-group-level="g.level ?? undefined" :data-testid="`set-group-${g.id}`">
        <button class="mn-setf__gh" type="button" :aria-expanded="isOpen(g.id)" @click="open[g.id] = !isOpen(g.id)">
          <Icon :name="isOpen(g.id) ? 'caret-down' : 'caret-right'" :size="12" /><Icon :name="g.level ? 'stack' : 'file'" :size="14" /><strong>{{ g.name }}</strong><em>{{ g.entries.length }} 份</em>
        </button>
        <ul v-if="isOpen(g.id)" class="mn-setf__rows">
          <li v-for="e in g.entries" :key="e.key" class="mn-setf__row" :data-testid="`set-file-${e.key}`">
            <Icon :name="e.role === 'data' ? 'table' : 'image'" :size="14" />
            <span class="mn-setf__name" :title="e.name">{{ e.name }}</span>
            <span class="mn-setf__kind">{{ roleName(e) }} · {{ formatName(e) }}{{ count(e) ? ` · ${count(e)}` : '' }}</span>
            <span v-if="stateText(e)" class="mn-setf__state" :class="{ 'is-bad': e.state === 'error' || e.original === 'none' }" data-testid="set-file-state">{{ stateText(e) }}</span>
             <Icon v-if="e.state === 'needs-build'" name="warning" :size="14" class="mn-setf__bang" data-testid="set-file-bang" /><MoreMenu v-if="!shelfVersion && entryMenu(e).length" :label="`${e.name} 的更多操作`" :items="entryMenu(e)" :testid="`set-file-menu-${e.key}`" @select="onMenu" />
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>
