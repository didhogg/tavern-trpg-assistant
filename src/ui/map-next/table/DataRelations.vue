<script setup lang="ts">
// 【关联】最下面的「资料里写明的」（稿 §10.4）：表里写明住在这、在这工作的。每种关系先收成一行，点开才取、全部列出；
//   上面的搜索也搜它，搜到就展开那一组。没有 ⋯，要改去表里改。不进页签上的数字。
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import type { LinkEnd } from '../../../core/map/content/table-query'
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import type { RowRef } from './model'
import { openRow } from './open-row'

const props = defineProps<{ row: RowRef; query: string }>()
const emit = defineEmits<{ total: [n: number] }>()
const map = useMapStore()
const groups = shallowRef<Array<{ role: string; total: number }>>([]), full = shallowRef(new Map<string, LinkEnd[]>()), open = ref(new Set<string>())
let gen = 0
async function read(): Promise<void> {
  const mine = ++gen
  try {
    const got = await map.linksBack(props.row, { limit: 0 })
    if (mine !== gen) return
    groups.value = got.map((g) => ({ role: g.role, total: g.total })); full.value = new Map()
    emit('total', got.reduce((n, g) => n + g.total, 0))
    for (const r of open.value) void fill(r)
    if (props.query.trim()) void fillAll()
  } catch (e) { console.warn('[trpg-assistant] 资料里写明的没查成', e) }
}
async function fill(role: string): Promise<void> {
  if (full.value.has(role)) return
  const mine = gen
  try {
    const got = await map.linksBack(props.row, { role, limit: Number.MAX_SAFE_INTEGER })
    if (mine !== gen) return
    full.value.set(role, got[0]?.rows ?? []); full.value = new Map(full.value)
  } catch (e) { console.warn('[trpg-assistant] 这一组没列出来', e) }
}
const fillAll = (): Promise<unknown> => Promise.all(groups.value.map((g) => fill(g.role)))
onMounted(() => void read())
watch([() => props.row.layer, () => props.row.feature, () => map.mapSources, () => map.local?.sight], () => void read())
watch(() => props.query.trim(), (q) => { if (q) void fillAll() })
function flip(role: string): void {
  const next = new Set(open.value)
  if (!next.delete(role)) { next.add(role); void fill(role) }
  open.value = next
}
const q = computed(() => props.query.trim().toLowerCase())
const shown = computed(() => groups.value.flatMap((g) => {
  const rows = full.value.get(g.role) ?? []
  if (!q.value) return [{ ...g, on: open.value.has(g.role), rows: open.value.has(g.role) ? rows : [] }]
  const hit = rows.filter((r) => r.name.toLowerCase().includes(q.value))
  return hit.length ? [{ ...g, on: true, rows: hit }] : []
}))
</script>

<template>
  <section v-if="shown.length" class="trt-rels" data-testid="data-relations">
    <h5 class="trt-rels__head">资料里写明的</h5>
    <div v-for="g in shown" :key="g.role">
      <button class="trt-rels__group" type="button" :aria-expanded="g.on" :data-testid="`data-rel-${g.role}`" @click="flip(g.role)"><Icon :name="g.on ? 'caret-down' : 'caret-right'" :size="12" /><span>{{ g.role }}</span><em>{{ g.total.toLocaleString('en-US') }}</em></button>
      <ul v-if="g.on" class="trt-rels__list">
        <li v-for="r in g.rows" :key="`${r.ref.layer}/${r.ref.feature}`"><button type="button" class="trt-rels__row" @click="openRow(r.ref, r.name)">{{ r.name }}</button></li>
      </ul>
    </div>
  </section>
</template>
