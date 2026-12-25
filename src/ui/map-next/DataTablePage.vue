<script setup lang="ts">
// 数据表页（地图管理里「查看数据表…」）：表格本身和笔记里的资料表是同一个组件；这里多行尾 ⋯（详情、在地图上定位、删除这一条）。
//   改格子走和右栏同一组写函数，原始文件不动。只读（只读模式 / 地图库）不出写入入口。
import { computed, onMounted, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import type { MenuItem } from '../kit/MoreMenu.vue'
import FeatureDetail from './object/FeatureDetail.vue'
import DataTable, { type Settings } from './table/DataTable.vue'
import { modelOfLayer, type Row } from './table/model'

const props = defineProps<{ layer: string; name: string; needsBuild?: boolean; sourceId?: string | null; shelf?: boolean; focus?: string }>()
const map = useMapStore(), modal = useModalStore(), toast = useToastStore()
const ro = computed(() => map.readOnly || !!props.shelf)
const why = (e: unknown): string => (e instanceof Error ? e.message : String(e))
const model = modelOfLayer(props.layer)
const state = ref<'ready' | 'build' | 'building' | 'failed'>(props.needsBuild ? 'build' : 'ready'), failure = ref('')
async function rebuild(): Promise<void> {
  if (!props.sourceId) return
  state.value = 'building'
  try { await map.rebuildSource(props.sourceId); toast.push('success', '已重新读取'); state.value = 'ready' } catch (e) { failure.value = why(e); state.value = 'failed' }
}
// 显示哪几列记在这台机器上
const KEY = `trpg-map-table-cols:${props.layer}`
const saved = ref<Settings>({})
onMounted(() => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Settings | null; if (v && typeof v === 'object' && !Array.isArray(v)) saved.value = v } catch { /* 记不住就按全部显示 */ } })
function save(s: Settings): void { saved.value = s; try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) { console.warn('[trpg-assistant] 显示的列这次记不住', e) } }

const detail = ref<Row | null>(null)
const detailKey = computed(() => (detail.value && map.featureAt(`${props.layer}/${detail.value.id}`) ? `${props.layer}/${detail.value.id}` : null))
const hasPlace = (r: Row): boolean => !!map.featureAt(`${props.layer}/${r.id}`)?.feature.geometry
const rowMenu = (r: Row): MenuItem[] => [
  { key: 'detail', label: '详情…', icon: 'info' },
  ...(hasPlace(r) ? [{ key: 'locate', label: '在地图上定位', icon: 'crosshair' }] : []),
  ...(!ro.value ? [{ key: 'delete', label: '删除这一条', danger: true, sep: true, icon: 'trash' }] : []),
]
function showDetail(r: Row): void { void map.ensureFeature(`${props.layer}/${r.id}`).catch((e: unknown) => console.warn('[trpg-assistant] 详情取这一条没成功', e)).finally(() => { detail.value = r }) }
function locate(r: Row): void { try { modal.closeThen(() => map.goToFeature(`${props.layer}/${r.id}`), true) } catch (e) { toast.push('error', why(e)) } }
function onRow(key: string, r: Row): void {
  if (key === 'detail') showDetail(r)
  else if (key === 'locate') locate(r)
  else if (key === 'delete') try { map.deleteCell(props.layer, r.id) } catch (e) { toast.push('error', `没有删除成功：${why(e)}`) }
}
</script>

<template>
  <div class="mn-table" data-testid="data-table-page">
    <template v-if="detail">
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="table-detail-back" @click="detail = null"><Icon name="caret-left" :size="14" />回到表</button>
      <strong>{{ detail.name }}</strong>
      <FeatureDetail v-if="detailKey" :key="detailKey" :feature-key="detailKey" data-testid="table-detail" />
      <p v-else class="trpg-field__hint" data-testid="table-detail-missing">{{ detail.name }}：这一条现在不在画布上，先打开这张地图再看详情。</p>
      <p v-if="hasPlace(detail)" class="mn-table__actions"><button class="trpg-btn trpg-btn--small" type="button" data-testid="table-detail-locate" @click="locate(detail)"><Icon name="crosshair" :size="14" />在地图上定位</button></p>
    </template>
    <div v-else-if="state === 'building'" class="lib-skel" data-testid="table-loading"><i /><i /><i /><i /></div>
    <div v-else-if="state === 'failed'" class="lib-state" data-testid="table-failed"><h3>读不出这份数据</h3><p>{{ failure }}</p><button class="trpg-btn" type="button" data-testid="table-retry" @click="state = 'ready'">重试</button></div>
    <div v-else-if="state === 'build'" class="lib-state" data-testid="table-build"><h3>这份数据需要重新读取后才能查看</h3><button class="trpg-btn trpg-btn--primary" type="button" :disabled="!sourceId || map.readOnly" data-testid="table-rebuild" @click="rebuild">重新读取数据</button></div>
     <DataTable v-else :model="model" :focus="focus" :editing="!ro" :saved="saved" fill :row-menu="rowMenu" @save="save" @open="(r, n) => showDetail({ id: r.feature, ref: r, name: n, values: {}, edited: false })" @row-select="onRow" />
  </div>
</template>
