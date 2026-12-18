<script setup lang="ts">
// D09 页签① 的「导入预览」（设计 D09-1）：同一棵树的缩小版，只画这次会碰到的地图集 / 地图 / 层级 / 文件。
//   [改落点▾]：待建图改名、改上级；文件移到别的图 / 单独成图 / 不导入。真正的修改都在 plan-edit.ts（纯函数），这里只发出意图。
//   图片文件名里认出的网格规格只做提示（导入后由画布上的一键套用轻条接手）；不按文件名猜父子结构。
import { computed, ref } from 'vue'
import type { PlanFile, PlanView, Ref } from '../../core/map/content/plan'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import { previewRows, type PreviewRow } from './import-flow'

const props = defineProps<{ view: PlanView; notes: Record<string, string>; /** 读不了的文件（不会导入）：文件名 + 一句人话原因。 */ unreadable?: Array<{ name: string; reason: string }>; /** 待建图 key → 同层几份并成版本后少掉的层数（2V）。 */ merged?: Record<string, number>; readOnly?: boolean }>()
const mergedOf = (r: Extract<PreviewRow, { kind: 'map' }>): number => ('key' in r.ref ? props.merged?.[r.ref.key] ?? 0 : 0)
const emit = defineEmits<{
  rename: [key: string, name: string]
  reparent: [key: string, parent: Ref | null]
  moveFile: [source: string, to: { kind: 'map'; map: Ref } | { kind: 'atlas' }]
  /** 放到…（进「放到哪」选择页）。 */
  place: [source: string]
  drop: [source: string]
}>()

const shape = computed(() => previewRows(props.view))
const rows = computed(() => shape.value.rows)
const unplaced = computed(() => shape.value.unplaced)
const mapRows = computed(() => rows.value.filter((r): r is Extract<PreviewRow, { kind: 'map' }> => r.kind === 'map'))
const editing = ref<string | null>(null)
const draft = ref('')
const refOf = (key: string): Ref => (key.startsWith('key:') ? { key: key.slice(4) } : { id: key.slice(3) })

function startRename(row: Extract<PreviewRow, { kind: 'map' | 'level' }>): void { if ('key' in row.ref) { editing.value = row.ref.key; draft.value = row.name } }
function commitRename(): void {
  const key = editing.value
  editing.value = null
  if (key && draft.value.trim()) emit('rename', key, draft.value.trim())
}

function mapMenu(r: Extract<PreviewRow, { kind: 'map' }>): MenuItem[] {
  if (!r.pending || !('key' in r.ref)) return []
  const self = r.ref.key
  const others = mapRows.value.filter((m) => m.key !== r.key)
  return [
    { key: `rename:${self}`, label: '改名…', icon: 'pencil-simple' },
    { key: `parent:${self}:`, label: '放在集顶层', sep: true },
    ...others.map((m) => ({ key: `parent:${self}:${m.ref && 'key' in m.ref ? `key:${m.ref.key}` : `id:${(m.ref as { id: string }).id}`}`, label: `放到「${m.name}」下面` })),
  ]
}
function fileMenu(r: Extract<PreviewRow, { kind: 'file' }>): MenuItem[] {
  return [
    { key: `place:${r.source}`, label: '放到…', icon: 'arrows-left-right' },
    { key: `alone:${r.source}`, label: '单独成一张新地图', sep: true },
    { key: `drop:${r.source}`, label: '不导入这份', danger: true, sep: true },
  ]
}
function onMenu(key: string): void {
  const [op, a, ...rest] = key.split(':')
  const tail = rest.join(':')
  if (op === 'rename') { const row = rows.value.find((r) => (r.kind === 'map' || r.kind === 'level') && 'key' in r.ref && r.ref.key === a); if (row && (row.kind === 'map' || row.kind === 'level')) startRename(row) }
  else if (op === 'parent') emit('reparent', a!, tail ? refOf(tail) : null)
  else if (op === 'place') emit('place', a!)
  else if (op === 'move') emit('moveFile', a!, { kind: 'map', map: refOf(tail) })
  else if (op === 'alone') emit('moveFile', a!, { kind: 'atlas' })
  else if (op === 'drop') emit('drop', a!)
}
const whereText = (w: Extract<PreviewRow, { kind: 'file' }>['where']): string => (w === 'base' ? '底图' : w === 'scene' ? '场景' : w === 'player' ? '玩家版' : '数据')
const unplacedMenu = (f: PlanFile): MenuItem[] => [
  { key: `place:${f.source}`, label: '放到…', icon: 'arrows-left-right' },
  { key: `alone:${f.source}`, label: '单独成一张新地图', sep: true },
]
</script>

<template>
  <div class="mn-prev" data-testid="import-preview">
    <ul class="mn-prev__tree">
      <li v-for="r in rows" :key="r.key" class="mn-prev__row" :class="[`is-${r.kind}`, { 'is-new': 'pending' in r && r.pending }]" :style="{ '--d': r.depth }" :data-testid="`import-row-${r.kind}`">
        <Icon :name="r.kind === 'atlas' ? 'folder' : r.kind === 'map' ? 'map-trifold' : r.kind === 'level' ? 'stack' : r.where === 'base' ? 'image' : r.where === 'scene' ? 'map-trifold' : 'file'" :size="14" />
        <template v-if="editing && r.kind !== 'file' && 'key' in r.ref && r.ref.key === editing">
          <input v-model="draft" class="trpg-input mn-prev__edit" type="text" :maxlength="60" aria-label="新名称" data-testid="import-rename-input" @keydown.enter.prevent="commitRename" @keydown.esc.stop.prevent="editing = null" @blur="commitRename" />
        </template>
        <template v-else>
          <span class="mn-prev__name" :title="r.name">{{ r.name }}</span>
          <span v-if="r.kind === 'file'" class="mn-prev__tag">{{ whereText(r.where) }}</span>
          <span v-else-if="'pending' in r && r.pending" class="mn-prev__tag is-new">新建</span>
          <span v-if="r.kind === 'map'" class="mn-prev__meta">{{ r.levels - mergedOf(r) }} 层{{ mergedOf(r) ? `（另有 ${mergedOf(r)} 份并成版本）` : '' }} · {{ r.files }} 份文件</span>
          <span v-if="r.kind === 'file' && notes[r.source]" class="mn-prev__note" :data-testid="`import-note-${r.source}`"><Icon name="info" :size="12" />{{ notes[r.source] }}</span>
        </template>
        <MoreMenu v-if="r.kind === 'map' && r.pending && !readOnly" :label="`改落点：${r.name}`" :items="mapMenu(r)" text="改落点" :testid="`import-menu-${r.key}`" @select="onMenu" />
        <MoreMenu v-else-if="r.kind === 'file' && !readOnly" :label="`移动：${r.name}`" :items="fileMenu(r)" :testid="`import-menu-${r.key}`" @select="onMenu" />
      </li>
    </ul>
    <div v-if="unreadable?.length" class="mn-prev__unread" role="alert" data-testid="import-unreadable">
      <p class="mn-prev__lead is-warn"><Icon name="warning" :size="14" />这 {{ unreadable.length }} 份文件读不了，不会导入：</p>
      <ul><li v-for="u in unreadable" :key="u.name" class="mn-prev__row is-file" style="--d: 0"><Icon name="file" :size="14" /><span class="mn-prev__name" :title="u.name">{{ u.name }}</span><span class="mn-prev__note">{{ u.reason }}</span></li></ul>
    </div>
    <div v-if="unplaced.length" class="mn-prev__unplaced" data-testid="import-unplaced">
      <p class="mn-prev__lead"><Icon name="info" :size="14" />这些文件还没有安排去处，确认导入时不会写入：</p>
      <ul>
        <li v-for="f in unplaced" :key="f.source" class="mn-prev__row is-file" style="--d: 0">
          <Icon name="file" :size="14" /><span class="mn-prev__name" :title="f.name">{{ f.name }}</span>
          <MoreMenu v-if="!readOnly" :label="`安排：${f.name}`" :items="unplacedMenu(f)" text="安排去处" :testid="`import-place-${f.source}`" @select="onMenu" />
        </li>
      </ul>
    </div>
    <p class="mn-prev__keep" data-testid="import-keep-note"><Icon name="info" :size="12" />取消后不会留下任何地图、楼层或文件。</p>
  </div>
</template>
