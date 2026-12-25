<script setup lang="ts">
// 一行卡片下面的三个页签。图上的东西看它自己的详情（挂着的资料在里面）；只在表里的一行，详情就是这一行的各列，点哪格改哪格。
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { cellEdit, cellLocked, cellStart, isPlainCell } from '../../../core/map/cell-edit'
import type { ColumnRef, LinkOut, RowInfo } from '../../../core/map/content/table-query'
import type { HolderRef } from '../../../core/map/refs'
import { plainCell } from '../../../core/map/sources/same-cell'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import CellRow from '../object/CellRow.vue'
import FeatureDetail from '../object/FeatureDetail.vue'
import HeldEnd from '../object/HeldEnd.vue'
import HeldPane from '../object/HeldPane.vue'
import TabRow from '../object/TabRow.vue'
import { useHeld } from '../object/use-held'
import type { DetailRow } from '../object/object-model'
import { idsIn, writeIds, type RowRef } from './model'
import { openRow } from './open-row'
import RefPick from './RefPick.vue'

const props = defineProps<{ target: RowRef; info: RowInfo; own: boolean }>()
const map = useMapStore(), toast = useToastStore()
const holder: HolderRef = { kind: 'feature', layer: props.target.layer, feature: props.target.feature }
const held = useHeld(() => holder, () => map.featureLabel(`${props.target.layer}/${props.target.feature}`) ?? props.info.name)
type Page = 'notes' | 'related' | 'detail'
const page = ref<Page>(held.tabs.value[0]!.count ? 'notes' : 'detail')
const tabs = computed(() => [...held.tabs.value, { id: 'detail' as const, label: '详情', count: 0 }])

// ───── 只在表里的一行：详情 = 各列 ─────
const refs = shallowRef<ColumnRef[]>([]), links = shallowRef<LinkOut[]>([])
async function read(): Promise<void> {
  if (!props.own) return
  try { [refs.value, links.value] = await Promise.all([map.tableRefs(props.info.table), map.linksOut(props.info.ref)]) } catch (e) { console.warn('[trpg-assistant] 这一行指着谁没查成', e) }
}
onMounted(() => void read())
watch(() => props.info, () => void read())
const refCols = computed(() => new Map(refs.value.map((r) => [r.col, r])))
const picking = shallowRef<{ col: string; ref: ColumnRef; current: string[]; many: boolean } | null>(null)
const root = ref<HTMLElement | null>(null)
const fail = (e: unknown): void => { toast.push('error', `没有改成功：${e instanceof Error ? e.message : String(e)}`) }
function write(col: string, value: unknown): void { try { map.editCell(props.info.ref.layer, props.info.ref.feature, { [col]: value }) } catch (e) { fail(e) } }
async function picked(ids: string[]): Promise<void> {
  const p = picking.value
  picking.value = null
  if (!p) return
  // 原来写着、对方没有的那几个单子里勾不到，多选时原样留着
  const lost = p.many && ids.length ? links.value.flatMap((l) => (l.col === p.col && !l.to ? [l.missing!] : [])) : []
  try { write(p.col, writeIds(props.info.values[p.col], [...(await map.refValues(props.info.table, p.col, ids)), ...lost])) } catch (e) { fail(e) }
}
const rows = computed<DetailRow[]>(() => props.info.columns.map((c) => {
  const v = props.info.values[c.key], edited = props.info.edited.includes(c.key), ref = refCols.value.get(c.key)
  const base = { key: c.key, label: c.name, raw: true as const, value: plainCell(v), edited, ...(edited && !map.readOnly ? { reset: () => { try { map.resetCell(props.info.ref.layer, props.info.ref.feature, c.key) } catch (e) { fail(e) } } } : {}) }
  if (ref) {
    const mine = links.value.filter((l) => l.col === c.key)
    return { ...base, parts: mine.map((l) => (l.to ? { text: l.to.name, go: () => openRow(l.to!.ref, l.to!.name) } : { text: `找不到 ${l.missing}` })), ...(map.readOnly ? {} : { act: { label: '换', run: () => { picking.value = { col: c.key, ref, current: mine.flatMap((l) => (l.to ? [l.to.ref.feature] : [])), many: Array.isArray(v) || idsIn(v).length > 1 } } } }) }
  }
  const lock = cellLocked(c.key) ?? (!isPlainCell(v) && v !== undefined ? '这一格里是一组内容，不能在这里改' : '')
  if (lock || map.readOnly) return { ...base, ...(lock ? { locked: lock } : {}) }
  return { ...base, start: cellStart(v), save: (s: string) => { const e = cellEdit(v, s); if (e.kind === 'bad') return e.why; if (e.kind === 'set') write(c.key, e.value); return undefined } }
}))
</script>

<template>
  <div ref="root" class="trt-row__body">
    <TabRow v-model="page" :tabs="tabs" label="笔记、关联、详情">
      <template #end><HeldEnd v-if="page !== 'detail'" :held="held" :page="page" /></template>
    </TabRow>
    <HeldPane v-if="page !== 'detail'" :held="held" :page="page" />
    <div v-else class="trt-row__detail" role="tabpanel">
      <FeatureDetail v-if="!own" :feature-key="`${target.layer}/${target.feature}`" />
      <dl v-else class="dp-rows" data-testid="row-detail"><CellRow v-for="r in rows" :key="r.key" :row="r" /></dl>
    </div>
    <RefPick v-if="picking" :at="() => root?.getBoundingClientRect() ?? null" :to="picking.ref.to" :label="picking.ref.toName" :current="picking.current" :many="picking.many" @pick="picked" @close="picking = null" />
  </div>
</template>
