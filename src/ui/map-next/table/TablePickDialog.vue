<script setup lang="ts">
// ＋插入 → 表格 → 资料表…（稿 §10.5）：所有的表都列出来，写它跟着哪张图；⋯ 里能导出、能彻底删，没有笔记放着的表在这里也删得掉。
import { onMounted, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import { exportTable } from './export'
import { sourceModel, type TableKey } from './model'
import { openTableDelete, tableOnly } from './open-delete'

const props = defineProps<{ pick: (t: TableKey) => void; importFile?: () => void }>()
const map = useMapStore(), modal = useModalStore(), toast = useToastStore()
type Row = Awaited<ReturnType<typeof map.tables>>[number]
const list = ref<Row[] | null>(null)
async function load(): Promise<void> { try { list.value = await map.tables() } catch (e) { toast.push('error', `读不出有哪些表：${e instanceof Error ? e.message : String(e)}`); list.value = [] } }
onMounted(() => void load())
watch(() => map.mapSources, () => void load())
const where = (t: Row): string => {
  const scene = t.scene ? map.scenes.find((s) => s._id === t.scene)?.name : null
  return scene ? `跟着 ${scene}` : map.tableNotes(t.source).length ? '单独的表' : '单独的表，没有笔记放着它'
}
const menu = (t: Row): MenuItem[] => [
  { key: 'export', label: '导出成 CSV…' },
  ...(map.readOnly ? [] : [{ key: 'delete', label: '彻底删除这张表…', danger: true, sep: true, disabled: !tableOnly(t), reason: tableOnly(t) ? undefined : '它和地图是同一份文件，要删去地图设置' }]),
]
function onMenu(key: string, t: Row): void {
  if (key === 'export') void exportTable(sourceModel(t)).catch((e: unknown) => toast.push('error', `导不出来：${e instanceof Error ? e.message : String(e)}`))
  else openTableDelete(t, t.name)
}
function choose(t: Row): void { modal.done(); props.pick({ source: t.source, item: t.item }) }
</script>

<template>
  <div class="mn-form" data-testid="table-pick">
    <p v-if="list === null" class="trpg-field__hint" role="status">正在找表…</p>
    <p v-else-if="!list.length" class="trpg-field__hint">还没有资料表。导入地图时带着表，或从文件导入一份 CSV。</p>
    <ul v-else class="trt-picklist">
      <li v-for="t in list" :key="`${t.source}/${t.item}`" class="trt-picklist__row">
        <button type="button" class="trt-picklist__main" :data-testid="`table-pick-${t.name}`" @click="choose(t)"><span>{{ t.name }}</span><small>{{ t.count === null ? '' : `${t.count.toLocaleString('en-US')} 行` }}</small><small>{{ where(t) }}</small></button>
        <MoreMenu :label="`${t.name} 的更多操作`" :items="menu(t)" :testid="`table-pick-more-${t.name}`" @select="(k: string) => onMenu(k, t)" />
      </li>
    </ul>
    <div class="mn-form__actions">
      <button v-if="importFile && !map.readOnly" class="trpg-btn" type="button" data-testid="table-pick-import" @click="modal.done(); importFile()">从文件导入…</button>
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
    </div>
  </div>
</template>
