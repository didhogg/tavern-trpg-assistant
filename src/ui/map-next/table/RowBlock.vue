<script setup lang="ts">
// 数据行块（稿 §10.9）：表里说这个地点的那一行。说明类的长文字排成正文放最前，其余列名和值照原件，空的不列。
//   内容现取、不抄进正文；改一格就是改表里那一格，整张表和别处跟着变。
import { computed, onMounted, shallowRef, watch } from 'vue'
import { cellEdit, cellLocked, cellStart, isPlainCell } from '../../../core/map/cell-edit'
import type { LinkOut, RowInfo } from '../../../core/map/content/table-query'
import { parseSourceLayerId } from '../../../core/map/content/views'
import { descriptionColumns } from '../../../core/map/origin-notes'
import type { RowBlock } from '../../../core/map/note-table'
import { textToEntries } from '../../../core/map/rich-text'
import { plainCell } from '../../../core/map/sources/same-cell'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { useAppStore } from '../../../stores/app'
import { usePills } from '../notes/use-pills'
import type { PillHit } from '../notes/views'
import NoteBody from '../notes/NoteBody.vue'
import CellRow from '../object/CellRow.vue'
import type { DetailRow } from '../object/object-model'
import { openRow, openTableAt } from './open-row'

const props = defineProps<{ block: RowBlock }>()
const map = useMapStore(), toast = useToastStore(), app = useAppStore()
const { look, act, spec } = usePills(() => undefined), body = shallowRef<InstanceType<typeof NoteBody> | null>(null)
const image = async (src: string): Promise<string | null> => (/^https?:|^data:image\//.test(src) ? src : src.startsWith('trpg-asset/') ? app.svc().assets.url(src).catch(() => null) : null)
function pill(h: PillHit): void { void act(h.raw, h.text, h.event, body.value?.nearOf(h.pos)) }
const links = shallowRef<LinkOut[]>([])
const info = shallowRef<RowInfo | null>(null), state = shallowRef<'wait' | 'ok' | 'gone'>('wait')
async function read(): Promise<void> {
  const layer = [...map.tableLayers, ...map.allLayers].find((l) => { const p = parseSourceLayerId(l.id); return p?.source === props.block.source && p.item === props.block.item })
  try {
    const got = layer ? await map.rowInfo({ kind: 'feature', layer: layer.id, feature: props.block.id }) : null
    links.value = got ? await map.linksOut(got.ref) : []
    info.value = got; state.value = got ? 'ok' : 'gone'
  } catch (e) { console.warn('[trpg-assistant] 读不出这一行', e); info.value = null; state.value = 'gone' }
}
onMounted(() => void read())
watch(() => [map.mapSources, map.tableLayers.length], () => void read())
const filled = computed(() => (info.value ? info.value.columns.filter((c) => { const v = info.value!.values[c.key]; return v !== undefined && v !== null && v !== '' }) : []))
const said = computed(() => new Set(info.value ? descriptionColumns([info.value.values]).map((p) => p[0]!) : []))
const prose = computed(() => filled.value.filter((c) => said.value.has(c.key)).flatMap((c) => textToEntries(plainCell(info.value!.values[c.key]))))
const fail = (e: unknown): void => { toast.push('error', `没有改成功：${e instanceof Error ? e.message : String(e)}`) }
const rows = computed<DetailRow[]>(() => filled.value.filter((c) => !said.value.has(c.key)).map((c) => {
  const v = info.value!.values[c.key], edited = info.value!.edited.includes(c.key), ref = info.value!.ref
  /** 这一格连着别的表：写对方的名字，点了过去（和整张表一样）。 */
  const to = links.value.flatMap((l) => (l.col === c.key && l.to ? [l.to] : [])), go = (x: (typeof to)[number]) => () => openRow(x.ref, x.name)
  const base = { key: c.key, label: c.name || c.key, raw: true as const, value: to.length === 1 ? to[0]!.name : plainCell(v), edited, ...(to.length === 1 ? { go: go(to[0]!) } : {}), ...(edited && !map.readOnly ? { reset: () => { try { map.resetCell(ref.layer, ref.feature, c.key) } catch (e) { fail(e) } } } : {}) }
  if (to.length > 1) return { ...base, parts: to.map((x) => ({ text: x.name, go: go(x) })) }
  const lock = cellLocked(c.key) ?? (!isPlainCell(v) ? '这一格里是一组内容，不能在这里改' : '')
  if (lock || map.readOnly) return { ...base, ...(lock ? { locked: lock } : {}) }
  return { ...base, start: cellStart(v), save: (s: string) => { const e = cellEdit(v, s); if (e.kind === 'bad') return e.why; if (e.kind === 'set') { try { map.editCell(ref.layer, ref.feature, { [c.key]: e.value }) } catch (err) { fail(err) } } return undefined } }
}))
</script>

<template>
  <div class="trt-line" contenteditable="false" data-testid="row-block">
    <p v-if="state === 'wait'" class="np-soft" role="status">正在读…</p>
    <p v-else-if="state === 'gone'" class="trt-fail">这一行已经不在表里了</p>
    <template v-else>
      <NoteBody v-if="prose.length" ref="body" :key="JSON.stringify(prose)" class="trt-line__said" :entries="prose" :look="look" :image="image" :spec="spec" @pill="pill" />
      <dl class="dp-rows"><CellRow v-for="r in rows" :key="r.key" :row="r" /></dl>
      <button class="ob-link trt-line__all" type="button" data-testid="row-block-table" @click="openTableAt(info!.ref, info!.table.name)">看整张表 ›</button>
    </template>
  </div>
</template>
