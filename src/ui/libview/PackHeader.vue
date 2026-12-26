<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useLibViewStore } from '../../stores/libview'
import { useToastStore } from '../../stores/toast'
import MoreMenu from '../kit/MoreMenu.vue'
import { saveToMine } from './actions'
import { openMineById } from './mine-actions'
import { openManage } from './open'
import { importBlocker } from './map-actions'
import { booksOfRow, openBookImport } from './map-import-entry'
import { useLibMapsStore } from '../../stores/libmaps'
import Switch from '../kit/Switch.vue'
import { useLibraryExport } from './export-menu'

/** 包弹窗标题栏右侧：本战役开关 + ⋯。开关与书架同一状态；无战役时不可用（R60）。 */
const props = defineProps<{ set: string; source: string; name: string; docIdLocal?: string }>()
const app = useAppStore()
const lib = useLibViewStore()
const campaign = useCampaignStore()
const toast = useToastStore()
const libMaps = useLibMapsStore()
const mapListing = computed(() => libMaps.packs[libMaps.packKey(props.set, props.source, props.docIdLocal)])
const books = computed(() => (row.value ? booksOfRow(row.value).filter((b) => b.prop === 'adventure' || !!mapListing.value?.rows.some((r) => r.map.ref.prop === b.prop && r.map.ref.corpus === b.corpus)) : []))
const mapItem = computed(() => (books.value.length ? [{ key: 'import-maps', label: '导入到地图', ...(importBlocker() ? { disabled: true, reason: importBlocker()! } : {}) }] : []))
const { menu: exportItem, run: exportJson } = useLibraryExport('导出这个数据包')
const row = computed(() => lib.shelf?.groups.flatMap((g) => [...g.books, ...g.adventures]).find((r) => r.set === props.set && (props.docIdLocal ? r.pack?.docIdLocal === props.docIdLocal : r.source === props.source)))
const on = computed(() => row.value?.view.visible ?? false)

async function onMenu(key: string): Promise<void> {
  if (key === 'export') await exportJson({ kind: 'pack', set: props.set, source: props.source, docIdLocal: props.docIdLocal }, props.name)
  else if (key === 'import-maps') openBookImport(books.value)
  else if (key === 'manage') openManage({ set: props.set, source: props.source, name: props.name, ...(props.docIdLocal ? { docIdLocal: props.docIdLocal } : {}) })
  else if (key === 'save' && row.value) await saveToMine(app.svc(), row.value, toast, (id) => void openMineById(app.svc(), id, lib.campaignLib?.codeSet ?? 'cn'))
}

async function toggle(next: boolean): Promise<void> {
  const owner = campaign.owner?.ownerKey
  if (!owner || !lib.bound) return
  try { await lib.toggleSource(app.svc(), owner, props.source, next) } catch (e) { console.error('[trpg-assistant] 开关失败', e); toast.error('没有保存成功') }
}
</script>

<template>
  <span class="lib-headsw">
    <Switch :model-value="on" :label="`在本战役里使用《${name}》`" :disabled="!lib.bound" @update:model-value="toggle" />
    <MoreMenu :label="name" testid="pack-more" :items="[...mapItem, { key: 'manage', label: '管理' }, { key: 'save', label: '复制成我的' }, exportItem]" @select="onMenu" />
  </span>
</template>
