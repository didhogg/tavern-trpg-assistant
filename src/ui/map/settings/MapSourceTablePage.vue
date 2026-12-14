<script setup lang="ts">
// 数据表翻页（设计 P05-B）：一层导入数据的原对象，叠上本战役的修改（sourcePage）。每页 50 条；列 = 这一页出现过的属性名（原样，不猜）。
//   空字符串、没有这个属性（—）、否、0 分开写。
import { computed, onMounted, ref, shallowRef } from 'vue'
import { useMapStore } from '../../../stores/map'
import { reportError } from '../actions'

const props = defineProps<{ layerId: string; total: number | null }>()
const map = useMapStore()
const PAGE = 50
const offset = ref(0)
const rows = shallowRef<Array<{ id: string; properties: Record<string, unknown> }>>([])
const loading = ref(false)
async function load(at: number): Promise<void> {
  loading.value = true
  try { rows.value = (await map.sourcePage(props.layerId, at, PAGE)) as typeof rows.value; offset.value = at } catch (e) { reportError(e, '读表格没成功') } finally { loading.value = false }
}
onMounted(() => { void load(0) })
const cols = computed(() => [...new Set(rows.value.flatMap((r) => Object.keys(r.properties ?? {})))])
const cell = (v: unknown): string => (v === undefined ? '—' : v === null ? '（空）' : v === '' ? '（空字符串）' : v === true ? '是' : v === false ? '否' : typeof v === 'object' ? `含 ${Array.isArray(v) ? v.length : Object.keys(v as object).length} 项` : String(v))
const page = computed(() => Math.floor(offset.value / PAGE) + 1)
</script>

<template>
  <div class="map-form" data-testid="map-table">
    <p class="map-pos__hint">共 {{ total ?? '未知' }} 条 · 已含本战役的修改</p>
    <div class="map-table-wrap">
      <table class="map-table">
        <thead><tr><th>编号</th><th v-for="c in cols" :key="c">{{ c }}</th></tr></thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" data-testid="map-table-row"><td>{{ r.id }}</td><td v-for="c in cols" :key="c">{{ cell(r.properties?.[c]) }}</td></tr>
        </tbody>
      </table>
      <div v-if="!rows.length && !loading" class="map-empty-note">这一页没有数据</div>
    </div>
    <div class="map-actions">
      <span class="map-row__meta">第 {{ page }} 页（每页 {{ PAGE }} 条）</span>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="loading || offset === 0" @click="load(Math.max(0, offset - PAGE))">上一页</button>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="loading || rows.length < PAGE" data-testid="map-table-next" @click="load(offset + PAGE)">下一页</button>
    </div>
  </div>
</template>
