<script setup lang="ts">
// D08 页签②「文件与数据」（2A）：和左栏树同一份目录（stores/map-sources 的 catalog）：整图共用 + 各层级，层级下是底图和数据文件。
//   [按地图层级 | 按数据类别]；[＋ 添加文件…] 进添加工作台并预填本图（有定位层则预填那一层）；[下载原始文件.zip]。
//   行 ⋯ 只开真能做的：下载原件、重新读取（缓存缺失时由用户点，绝不自动重建）。高级整理（替换、拆合、对齐、查看表格）归 P8-4，现在不画。
import { computed, markRaw, nextTick, onMounted, ref } from 'vue'
import type { CatalogAttention, CatalogEntry, MapCatalog } from '../../core/map/content/catalog'
import { READERS } from '../../core/map/sources/registry'
import { useModalStore } from '../../stores/modal'
import BaseOrderPage from './BaseOrderPage.vue'
import PackExtrasPage from './PackExtrasPage.vue'
import WikiBasePage from './WikiBasePage.vue'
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
const modal = useModalStore()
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
// ───────── 同一层几份底图 = 底图组合（设计 §4.4）：有重叠顺序的几份瓦片 / 视频底图收成一组；单独一份照普通行 ─────────
const isTileBase = (e: CatalogEntry): boolean => e.role === 'base' && !!READERS.find((r) => r.id === e.format)?.baseAs
const comboOf = (entries: CatalogEntry[]): CatalogEntry[] => { const c = entries.filter((e) => isTileBase(e) && typeof e.baseOrder === 'number'); return c.length >= 2 ? [...c].sort((a, b) => a.baseOrder! - b.baseOrder!) : [] }
const restOf = (entries: CatalogEntry[]): CatalogEntry[] => { const c = new Set(comboOf(entries).map((e) => e.key)); return entries.filter((e) => !c.has(e.key)) }
const zoomRange = (es: CatalogEntry[]): string => { const t = es.flatMap((e) => (e.tile ? [e.tile] : [])); return t.length ? `z${Math.min(...t.map((x) => x.min))}–${Math.max(...t.map((x) => x.max))}` : '' }
const tileText = (e: CatalogEntry): string => (e.tile ? `${e.tile.min === e.tile.max ? `z${e.tile.min}` : `z${e.tile.min}–${e.tile.max}`} · ${e.tile.format}` : '')

// ───────── 需要处理（设计 §5）：只列能确定属于这张图的旧异常，处理完一行少一行 ─────────
const attention = computed<CatalogAttention[]>(() => (props.shelfVersion ? [] : cat.value?.attention ?? []))
/** 异常行指着的那一处用途（来源 + 它挂的层级；层级可能已经不在）：目录键 source:来源:as:图:层级。 */
function attentionAt(e: CatalogEntry): Place { const k = e.key.split(':'); return { scene: props.scene, level: k[4] ? k[4] : null } }
function fixAttention(a: CatalogAttention, op: 'place' | 'delete' | 'rebuild'): void {
  const e = entryOf(a.entry)
  if (!e) return
  const at = attentionAt(e)
  if (op === 'rebuild' && e.source) void run(async () => { await map.rebuildSource(e.source!.id); toast.push('success', '已重新读取') })
  else if (op === 'place') openPlace({ fileName: e.name, kind: 'data', live: { mode: 'move', key: e.key, at }, onPick: async (c) => { await map.putFileTo(e.key, at, { scene: 'id' in c.map ? c.map.id : '', level: c.level && 'id' in c.level ? c.level.id : null, as: c.as }, 'move', e.name) } })
  else if (op === 'delete') openDeleteFile({ entryKey: e.key, name: e.name, role: 'data', at, count: e.parts.reduce((s, p) => s + (p.count ?? 0), 0) || null })
}
// ───────── 底图组合的整理 ─────────
/** 这一行底图在这一层里的短写（base-combo.ts BasePart.key）：一份文件好几张底图的带子层。 */
const partKey = (e: CatalogEntry): string => { const i = e.key.indexOf('#'); return i < 0 ? e.source?.id ?? '' : `${e.source!.id}#${e.key.slice(i + 1)}` }
function openOrder(level: string, members: CatalogEntry[]): void {
  const parts = map.basePartsOn(props.scene, level).filter((p) => !p.backupOf)
  const items = parts.map((s) => { const e = members.find((m) => partKey(m) === s.key); return { source: s.key, name: e?.name ?? s.source.name, sub: tileText(e ?? ({} as CatalogEntry)), ...(e?.tile ? { range: { min: e.tile.min, max: e.tile.max } } : {}) } })
  modal.open({ key: 'set-base-order', title: '重叠时谁在上', component: markRaw(BaseOrderPage), props: { items, onDone: (order: string[]) => map.reorderBases(props.scene, level, order) }, variant: 'dialog', width: 460, height: 420 })
}
/** 同一张图里别的层上有瓦片 / 视频底图的：可以并进来（设计 §4.4「和「X」组合成一张底图…」）。 */
function otherBaseLevels(e: CatalogEntry): Array<{ level: string; name: string }> {
  const here = levelOfEntry.value.get(e.key)
  return (cat.value?.groups ?? []).filter((g) => g.level && g.level !== here && g.entries.some(isTileBase)).map((g) => ({ level: g.level!, name: g.name }))
}
const READ_AS_BASE = (e: CatalogEntry): boolean => e.role === 'data' && !!e.pictures && e.state !== 'no-reader' && !!READERS.find((r) => r.id === e.format)?.baseAs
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
/** 一个文件里的栅格表（目录里每张栅格一项：键 = `来源编号/目录项键`；一张也算，好几张时菜单才分开）。 */
const rasterTables = (e: CatalogEntry): Array<{ item: string; name: string }> => (e.source ? e.parts.filter((p) => p.kind === 'raster').map((p) => ({ item: p.key.slice(e.source!.id.length + 1), name: p.name })) : [])
function pushRaster(items: MenuItem[], e: CatalogEntry): void {
  if (!e.ops.includes('raster') || !e.source) return
  const tables = rasterTables(e)
  if (tables.length > 1) items.push({ key: `raster@@${e.key}`, label: '读取数值', icon: 'crosshair', children: tables.map((t) => ({ key: `raster@@${e.key}@@${t.item}`, label: t.name })) })
  else items.push({ key: `raster@@${e.key}@@${tables[0]?.item ?? 'raster'}`, label: '读取数值…', icon: 'crosshair' })
}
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
    pushRaster(items, e)
    if (layers.length && e.source) items.push({ key: `align@@${e.key}`, label: '对齐位置…', icon: 'ruler', disabled: ro.value, reason: off })
    const wiki = e.source ? map.wikiSources.get(e.source.id) : undefined
    if (e.source && (wiki?.hasRelative || wiki?.saved || wiki?.detected)) {
      items.push({ key: `wikibase@@${e.key}`, label: '词条来源网址…', icon: 'link', disabled: ro.value, reason: off })
    }
  } else {
    items.push({ key: `preview@@${e.key}`, label: '预览', icon: 'eye' })
    // 地理栅格当底图时同样能读原值（设计 §8A.2）
    pushRaster(items, e)
    // 一个文件里好几张栅格表：这一层画哪一张（选中的记在这一层的底图用途上，位置跟着换）
    const tables = rasterTables(e)
    if (kind === 'base' && e.source && tables.length > 1 && atOf(e).level) {
      const cur = map.basesOn(props.scene, atOf(e).level!).find((s) => s.id === e.source!.id)?.uses.find((u) => u.as === 'base' && u.level === atOf(e).level)?.part ?? 'raster'
      items.push({ key: `pick@@${e.key}`, label: '这一层画哪一张表', icon: 'image', disabled: ro.value, reason: ro.value ? off : undefined, children: tables.map((t) => ({ key: `pick@@${e.key}@@${t.item}`, label: `${t.item === cur ? '✓ ' : ''}${t.name}` })) })
    }
  }
  const picks = kind === 'base' && e.source && atOf(e).level ? map.basePicks(props.scene, atOf(e).level!, e.source.id) : []
  if (picks.length > 1) items.push({ key: `pickbase@@${e.key}`, label: '这一层画哪一张底图', icon: 'image', disabled: ro.value, reason: off, children: picks.map((t) => ({ key: `pickbase@@${e.key}@@${t.item}`, label: `${t.on ? '✓ ' : ''}${t.name}` })) })
  // 底图组合（同一层几份瓦片 / 视频底图）：改顺序、拆开成新的一层、和别的层的底图组合；旧数据里误挂成数据的瓦片：改当这一层的底图
  const here = atOf(e).level
  if (here && isTileBase(e) && !ro.value) {
    const members = comboOf((cat.value?.groups.find((g) => g.level === here)?.entries) ?? [])
    if (members.some((m) => m.key === e.key)) {
      items.push({ key: `order@@${e.key}`, label: '重叠时谁在上…', icon: 'arrows-down-up' })
      items.push({ key: `split@@${e.key}`, label: '拆开（放成这张图的新一层）' })
    }
    for (const o of otherBaseLevels(e)) {
      items.push({ key: `join@@${e.key}@@${o.level}`, label: `和「${o.name}」的底图组合成一张…` })
    }
  }
  if (READ_AS_BASE(e) && atOf(e).level && !ro.value) {
    items.push({ key: `adopt@@${e.key}`, label: '当这一层的底图用…', icon: 'image' })
  }
  // 整理
  const sepNeeded = items.length > 0
  const isLayer = e.key.startsWith('layer:')
  if (kind === 'data' || kind === 'base') {
    items.push({ key: `move@@${e.key}`, label: '移到其他位置…', icon: 'arrows-left-right', disabled: ro.value, reason: off, sep: sepNeeded })
    items.push({ key: `also@@${e.key}`, label: '同时放到其他位置…', icon: 'copy', disabled: ro.value || isLayer, reason: ro.value ? off : isLayer ? LAYER_WHY : undefined })
  }
  items.push({ key: `replace@@${e.key}`, label: '换成别的文件…', icon: 'swap', disabled: ro.value || isLayer, reason: ro.value ? off : isLayer ? LAYER_WHY : undefined, sep: kind === 'player' || kind === 'version' ? sepNeeded : false })
  if (kind === 'base' && atOf(e).level) items.push({ key: `relink@@${e.key}`, label: '换成在线地址…', icon: 'swap', disabled: ro.value, reason: off })
  // 导出
  items.push({ key: `download@@${e.key}`, label: '下载原始文件', icon: 'download-simple', disabled: !e.ops.includes('download'), reason: e.ops.includes('download') ? undefined : '这份文件没有保存原始文件（可能是在线链接）', sep: true })
  // 删除 / 只从这一层移除（同一份数据还放在别处才有后者）
  const shared = e.source ? map.fileFacts(e.key).everywhere.length > 0 : false
  if (shared) items.push({ key: `remove@@${e.key}`, label: atOf(e).level ? '只从这一层移除…' : '只从这张图移除…', disabled: ro.value, reason: off, sep: true })
  items.push({ key: `delete@@${e.key}`, label: '删除…', danger: true, disabled: ro.value, reason: off, sep: !shared })
  return items
}
/** 同一份文件里作者写好上下次序的几张底图（uMap 的叠加层）：不是按缩放换着看。 */
const stackedByAuthor = (list: CatalogEntry[]): boolean => new Set(comboOf(list).map((e) => e.source?.id)).size < comboOf(list).length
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
  else if (op === 'raster' && e.source) { const t = rasterTables(e).find((x) => x.item === layerId); openRasterRead(map.rasterRefOf(e.source.id, layerId), t && rasterTables(e).length > 1 ? `${e.name} · ${t.name}` : e.name, e.state === 'needs-build') }
  else if (op === 'pick' && e.source && at.level && layerId) { const t = rasterTables(e).find((x) => x.item === layerId); void run(async () => { await map.setBaseItem(props.scene, at.level!, e.source!.id, layerId, t?.name ?? layerId) }) }
  else if (op === 'pickbase' && e.source && at.level && layerId) void run(async () => { await map.pickBase(props.scene, at.level!, e.source!.id, layerId) })
  else if (op === 'align') { const lv = alignLevel(e); if (lv) openAlign(props.scene, lv, layersOf(e)[0]?.id, e.name) }
  else if (op === 'wikibase' && e.source) {
    const srcId = e.source.id, info = map.wikiSources.get(srcId)
    modal.push({
      key: `wikibase:${srcId}`, title: '词条来源网址', component: markRaw(WikiBasePage), variant: 'dialog', width: 460, height: 260,
      props: {
        name: e.name, saved: info?.saved ?? null, detected: info?.detected ?? null,
        onAnswer: (val: string | null) => {
          modal.pop()
          if (val === null) return
          try { map.setSourceWikiBase(srcId, val); toast.push('success', val ? '词条来源网址已更新，整张图百科链接已生效' : '已清除词条来源网址') }
          catch (err) { failure.value = said(err) }
        },
      },
    })
  }
  else if (op === 'preview') openBasePreview(props.scene, false, at.level)
  else if (op === 'move' || op === 'also') {
    const mode = op === 'move' ? 'move' as const : 'also' as const
    openPlace({ fileName: e.name, kind: kind === 'data' ? 'data' : 'image', live: { mode, key: e.key, at }, onPick: async (c) => { await map.putFileTo(e.key, at, { scene: 'id' in c.map ? c.map.id : '', level: c.level && 'id' in c.level ? c.level.id : null, as: c.as }, mode, e.name) } })
  }
  else if (op === 'order' && at.level) openOrder(at.level, comboOf(cat.value?.groups.find((g) => g.level === at.level)?.entries ?? []))
  else if (op === 'split' && at.level && e.source) void run(async () => { await map.splitBase(props.scene, at.level!, partKey(e), e.name) })
  else if (op === 'join' && at.level && e.source && layerId) void run(async () => { await map.joinBase(props.scene, at.level!, layerId, partKey(e), e.name) })
  else if (op === 'adopt' && at.level && e.source) void run(async () => { await map.adoptAsBase(e.source!.id, { scene: props.scene, level: at.level! }, e.name) })
  else if (op === 'replace') { replaceFor = e; picker.value?.click() }
  else if (op === 'relink') openAddMap({ scene: props.scene, level: at.level, replace: { key: e.key, at, name: e.name } })
  else if (op === 'remove') openRemoveFile({ entryKey: e.key, name: e.name, at })
  else if (op === 'delete') openDeleteFile({ entryKey: e.key, name: e.name, role: kind, at, count: e.parts.reduce((s, p) => s + (p.count ?? 0), 0) || null })
}
/** 同一个模组包里没变成地图和笔记的资料（只读）。限知下没有这一段。 */
const extras = computed(() => (props.shelfVersion ? [] : map.packExtrasOf(props.scene)))
const openExtras = (x: { id: string; title: string; version: string; name: string }): void => { modal.push({ key: `pack-extras:${x.id}`, title: `${x.title} ${x.version}`.trim(), component: markRaw(PackExtrasPage), variant: 'dialog', width: 560, height: 640, props: { source: x.id } }) }
const downloadAll = (): void => { void run(async () => { downloadBytes(await map.exportEntryOriginals((cat.value?.groups.flatMap((g) => g.entries) ?? []).map((e) => ({ name: e.name, source: e.source ? { id: e.source.id } : null, ...(e.refs ? { refs: e.refs } : {}) }))), `${map.scenes.find((s) => s._id === props.scene)?.name ?? '地图'}-原始文件.zip`) }) }
const addFiles = (): void => openAddMap({ scene: props.scene, level: props.focusLevel })
onMounted(() => { void nextTick(() => document.querySelector(`[data-group-level="${props.focusLevel}"]`)?.scrollIntoView({ block: 'nearest' })) })
</script>

<template>
  <div class="mn-form mn-setf" data-testid="set-files">
    <input ref="picker" class="mn-setf__picker" type="file" tabindex="-1" aria-hidden="true" data-testid="set-replace-input" @change="onPicked" />
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="set-files-failure"><Icon name="warning" :size="14" />{{ failure }}</p>
    <div v-if="attention.length" class="mn-setf__attn" role="region" aria-label="需要处理" data-testid="set-attention">
      <p class="mn-setf__attn-head"><Icon name="warning" :size="14" />需要处理（{{ attention.length }}）</p>
      <ul class="mn-setf__attn-list">
        <li v-for="a in attention" :key="a.entry" class="mn-setf__attn-row" :data-testid="`set-attention-row`" :data-kind="a.kind">
          <span class="mn-setf__attn-name" :title="a.name">{{ a.name }}</span>
          <span class="mn-setf__attn-why">{{ a.reason }}</span>
          <span class="mn-setf__attn-btns">
            <button v-if="a.kind === 'needs-build' || a.kind === 'error'" class="trpg-btn trpg-btn--small" type="button" :disabled="busy || ro" :title="ro ? '只读窗口不能读取数据，请在主窗口操作' : ''" data-testid="set-attention-rebuild" @click="fixAttention(a, 'rebuild')">重新读取数据</button>
            <template v-else-if="!ro">
              <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy" data-testid="set-attention-place" @click="fixAttention(a, 'place')">放到…</button>
              <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy" data-testid="set-attention-delete" @click="fixAttention(a, 'delete')">删除…</button>
            </template>
          </span>
        </li>
      </ul>
    </div>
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
          <li v-if="comboOf(g.entries).length" class="mn-setf__combo" data-testid="set-combo">
            <p class="mn-setf__combo-head"><Icon name="stack" :size="14" /><strong>{{ stackedByAuthor(g.entries) ? '几张底图上下叠着' : `底图组合 · 按缩放切换 ${zoomRange(comboOf(g.entries))}` }}</strong></p>
            <ul class="mn-setf__rows">
              <li v-for="e in comboOf(g.entries)" :key="e.key" class="mn-setf__row" :data-testid="`set-file-${e.key}`">
                <b class="mn-setf__n">{{ e.baseOrder! + 1 }}</b><span class="mn-setf__name" :title="e.name">{{ e.name }}</span>
                <span class="mn-setf__kind">{{ tileText(e) }}{{ count(e) ? ` · ${count(e)}` : '' }}</span>
                <span v-if="stateText(e)" class="mn-setf__state" :class="{ 'is-bad': e.state === 'error' || e.original === 'none' }" data-testid="set-file-state">{{ stateText(e) }}</span>
                <MoreMenu v-if="!shelfVersion && entryMenu(e).length" :label="`${e.name} 的更多操作`" :items="entryMenu(e)" :testid="`set-file-menu-${e.key}`" @select="onMenu" />
              </li>
            </ul>
          </li>
          <li v-for="e in restOf(g.entries)" :key="e.key" class="mn-setf__row" :data-testid="`set-file-${e.key}`">
            <Icon :name="e.role === 'data' ? 'table' : 'image'" :size="14" />
            <span class="mn-setf__name" :title="e.name">{{ e.name }}</span>
            <span class="mn-setf__kind">{{ roleName(e) }} · {{ formatName(e) }}{{ tileText(e) ? ` · ${tileText(e)}` : '' }}{{ count(e) ? ` · ${count(e)}` : '' }}</span>
            <span v-if="stateText(e)" class="mn-setf__state" :class="{ 'is-bad': e.state === 'error' || e.original === 'none' }" data-testid="set-file-state">{{ stateText(e) }}</span>
             <Icon v-if="e.state === 'needs-build'" name="warning" :size="14" class="mn-setf__bang" data-testid="set-file-bang" /><MoreMenu v-if="!shelfVersion && entryMenu(e).length" :label="`${e.name} 的更多操作`" :items="entryMenu(e)" :testid="`set-file-menu-${e.key}`" @select="onMenu" />
          </li>
        </ul>
      </li>
    </ul>
    <div v-if="extras.length" class="mn-setf__extras" data-testid="set-pack-extras">
      <p class="mn-setf__attn-head"><Icon name="package" :size="14" />包内其余资料</p>
      <ul class="mn-setf__rows">
        <li v-for="x in extras" :key="x.id" class="mn-setf__row">
          <Icon name="package" :size="14" /><span class="mn-setf__name" :title="x.name">{{ x.title }}</span>
          <span class="mn-setf__kind">{{ x.version ? `版本 ${x.version}` : '' }}{{ extras.length > 1 ? ` · ${x.name}` : '' }}</span>
          <button class="trpg-btn trpg-btn--small" type="button" data-testid="set-pack-extras-open" @click="openExtras(x)">查看</button>
        </li>
      </ul>
    </div>
  </div>
</template>
