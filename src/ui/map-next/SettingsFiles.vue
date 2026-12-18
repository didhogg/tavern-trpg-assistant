<script setup lang="ts">
// D08 页签②「文件与数据」（2A）：和左栏树同一份目录（stores/map-sources 的 catalog）：整图共用 + 各层级，层级下是底图和数据文件。
//   [按地图层级 | 按数据类别]；[＋ 添加文件…] 进添加工作台并预填本图（有定位层则预填那一层）；[下载原始文件.zip]。
//   行 ⋯ 只开真能做的：下载原件、重新读取（缓存缺失时由用户点，绝不自动重建）。高级整理（替换、拆合、对齐、查看表格）归 P8-4，现在不画。
import { computed, nextTick, onMounted, ref } from 'vue'
import type { CatalogEntry, MapCatalog } from '../../core/map/content/catalog'
import { READERS } from '../../core/map/sources/registry'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import { downloadBytes } from '../download'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import { openAddMap } from './add-map'

const props = defineProps<{ scene: string; focusLevel: string | null }>()
const map = useMapStore()
const toast = useToastStore()
const cat = computed<MapCatalog | null>(() => map.mapContent(props.scene))
const by = ref<'level' | 'kind'>('level')
const failure = ref('')
const busy = ref(false)
const ro = computed(() => map.readOnly)
const said = (e: unknown): string => (e instanceof Error ? e.message : String(e))
const formatName = (e: CatalogEntry): string => READERS.find((r) => r.id === e.format)?.label ?? ({ image: '图片', video: '视频', tiles: '瓦片', canvas: '空白画布' } as Record<string, string>)[e.format] ?? e.format
const roleName = (e: CatalogEntry): string => `${e.role === 'base' ? '底图' : e.role === 'player' ? '玩家版' : '数据'}${e.version ? ` · ${e.version.name}` : ''}`
const count = (e: CatalogEntry): string => { const n = e.parts.reduce((s, p) => s + (p.count ?? 0), 0); return n > 0 ? `${n} 项` : '' }
const stateText = (e: CatalogEntry): string => (e.state === 'needs-build' ? '需要重新读取' : e.state === 'error' ? `读取失败：${e.error ?? ''}` : e.state === 'no-reader' ? '已保存 · 暂不能在画布显示' : e.original === 'none' ? '原件缺失' : '')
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
function entryMenu(e: CatalogEntry): MenuItem[] {
  return [
    ...(e.ops.includes('download') ? [{ key: `download:${e.key}`, label: '下载原件', icon: 'download-simple' }] : []),
    ...(e.ops.includes('rebuild') ? [{ key: `rebuild:${e.key}`, label: '重新读取', icon: 'arrow-clockwise', disabled: ro.value, reason: ro.value ? '只读模式下不能重新读取' : undefined }] : []),
  ]
}
const entryOf = (key: string): CatalogEntry | undefined => cat.value?.groups.flatMap((g) => g.entries).find((e) => e.key === key)
async function run(fn: () => Promise<void>): Promise<void> {
  if (busy.value) return
  busy.value = true; failure.value = ''
  try { await fn() } catch (e) { failure.value = said(e) } finally { busy.value = false }
}
function onMenu(key: string): void {
  const [op, ...rest] = key.split(':')
  const e = entryOf(rest.join(':'))
  if (!e) return
  if (op === 'download') void run(async () => { downloadBytes(await map.exportEntryOriginals([{ name: e.name, source: e.source ? { id: e.source.id } : null, ...(e.refs ? { refs: e.refs } : {}) }]), `${e.name.replace(/\.[^.]+$/, '') || '原件'}.zip`) })
  else if (op === 'rebuild' && e.source) void run(async () => { await map.rebuildSource(e.source!.id); toast.push('success', '已重新读取') })
}
const downloadAll = (): void => { void run(async () => { downloadBytes(await map.exportEntryOriginals((cat.value?.groups.flatMap((g) => g.entries) ?? []).map((e) => ({ name: e.name, source: e.source ? { id: e.source.id } : null, ...(e.refs ? { refs: e.refs } : {}) }))), `${map.scenes.find((s) => s._id === props.scene)?.name ?? '地图'}-原始文件.zip`) }) }
const addFiles = (): void => openAddMap({ scene: props.scene, level: props.focusLevel })
onMounted(() => { void nextTick(() => document.querySelector(`[data-group-level="${props.focusLevel}"]`)?.scrollIntoView({ block: 'nearest' })) })
</script>

<template>
  <div class="mn-form mn-setf" data-testid="set-files">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="set-files-failure"><Icon name="warning" :size="14" />{{ failure }}</p>
    <div class="mn-setf__bar">
      <div class="trpg-seg" role="group" aria-label="分组方式">
        <button type="button" :aria-pressed="by === 'level'" data-testid="set-by-level" @click="by = 'level'">按地图层级</button>
        <button type="button" :aria-pressed="by === 'kind'" data-testid="set-by-kind" @click="by = 'kind'">按数据类别</button>
      </div>
      <span class="mn-setf__sp" />
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" :title="ro ? '只读模式下不能添加' : undefined" data-testid="set-add-files" @click="addFiles"><Icon name="plus" :size="14" />添加文件…</button>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy || !sourceIds.length && !total" data-testid="set-download-all" @click="downloadAll"><Icon name="download-simple" :size="14" />下载原始文件.zip</button>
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
            <MoreMenu v-if="entryMenu(e).length" :label="`${e.name} 的更多操作`" :items="entryMenu(e)" :testid="`set-file-menu-${e.key}`" @select="onMenu" />
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>
