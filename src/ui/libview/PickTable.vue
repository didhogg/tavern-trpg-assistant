<script setup lang="ts">
// 挑资料、选了一个类别时的列表（稿 §5.5.3）：作者列表页那几列，点表头排；左边窄，名称停住，其余左右滑。
import { computed, ref, shallowRef, watch } from 'vue'
import type { ScopedSearchHit } from '../../library/scoped-search'
import type { ListCells } from '../../library/runtime/frame/sort-commands'
import { useAppStore } from '../../stores/app'
import { usePickStore } from '../../stores/pick'
import Icon from '../kit/Icon.vue'
import PickBox from '../kit/PickBox.vue'
import { hitLook, hitPick, lookKey, rowKeys, type LookAt } from './pick-library'
import { hitName, hitSource } from './search-data'
import { useVirtual } from './useVirtual'

const props = defineProps<{ hits: ScopedSearchHit[]; cells: ListCells; codeSet: string; prop: string; /** 右边正看着的。 */ at: string }>()
const emit = defineEmits<{ look: [l: LookAt]; finish: [] }>()
const app = useAppStore(), pick = usePickStore(), scrollEl = ref<HTMLElement | null>(null)
const by = ref<string | null>(null), dir = ref<'asc' | 'desc'>('asc'), sorted = shallowRef<ScopedSearchHit[] | null>(null)
const cols = computed(() => props.cells.columns.map((c, i) => ({ ...c, i, text: c.sort === 'concentration' ? c.title ?? c.text : c.text })).filter((c) => c.sort !== 'source'))
const nameCol = computed(() => cols.value.find((c) => c.sort === 'name')?.i ?? 0), rest = computed(() => cols.value.filter((c) => c.i !== nameCol.value)), nameSort = computed(() => cols.value.find((c) => c.i === nameCol.value)?.sort ?? null)
const cell = (h: ScopedSearchHit, c: { i: number; sort: string | null }): string => { const v = props.cells.cells[h.ref.hash]?.[c.i] ?? ''; return c.sort === 'concentration' && v ? '需要' : v }
function sortOn(key: string | null): void { if (!key) return; if (by.value !== key) { by.value = key; dir.value = 'asc' } else if (dir.value === 'asc') dir.value = 'desc'; else by.value = null }
let seq = 0
watch([() => props.hits, by, dir], async () => {
  const mine = ++seq
  if (!by.value) { sorted.value = null; return }
  try { const l = await app.svc().backend.library.sorting.sort(props.codeSet, props.prop, props.hits, (h) => h.ref.hash, by.value, dir.value); if (mine === seq) sorted.value = l } catch (e) { console.error('[trpg-assistant] 排序失败，先按原顺序', e); if (mine === seq) sorted.value = null }
}, { immediate: true })
const list = computed(() => sorted.value ?? props.hits), { range, toTop } = useVirtual(scrollEl, computed(() => list.value.length)), shown = computed(() => list.value.slice(range.value.start, range.value.end))
watch([() => props.prop, by, dir], toTop)
const pickOf = (h: ScopedSearchHit): ReturnType<typeof hitPick> => hitPick(h, !!pick.job?.quick)
const act = (h: ScopedSearchHit): Parameters<typeof rowKeys>[1] => ({ toggle: () => pick.toggle(pickOf(h)), look: () => emit('look', hitLook(h)), finish: () => emit('finish') })
const only = (h: ScopedSearchHit): void => { if (pick.only(pickOf(h))) emit('finish') }
const ariaSort = (k: string | null): 'ascending' | 'descending' | undefined => (k && by.value === k ? (dir.value === 'asc' ? 'ascending' : 'descending') : undefined)
</script>

<template>
  <div ref="scrollEl" class="lib-mscroll" data-pick-rows data-testid="pick-table">
    <table class="lib-table pk-table">
      <thead>
        <tr>
          <th :aria-sort="ariaSort(nameSort)"><button class="lib-th" type="button" @click="sortOn(nameSort)">名称<Icon :name="by === nameSort && dir === 'desc' ? 'sort-descending' : 'sort-ascending'" :size="14" :class="{ 'lib-sortable': by !== nameSort }" /></button></th>
          <th v-for="c in rest" :key="c.i" :aria-sort="ariaSort(c.sort)"><button v-if="c.sort" class="lib-th" type="button" :title="c.title ?? undefined" @click="sortOn(c.sort)">{{ c.text }}<Icon :name="by === c.sort && dir === 'desc' ? 'sort-descending' : 'sort-ascending'" :size="14" :class="{ 'lib-sortable': by !== c.sort }" /></button><template v-else>{{ c.text }}</template></th>
          <th class="lib-src">来源</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="range.padTop" aria-hidden="true" class="lib-spacer" :style="{ height: `${range.padTop}px` }"><td :colspan="rest.length + 2" /></tr>
        <tr v-for="h in shown" :key="lookKey(hitLook(h))" :data-picked="lookKey(hitLook(h)) === at || undefined" @click="emit('look', hitLook(h))" @dblclick="only(h)">
          <td class="lib-name"><span class="pk-cell"><PickBox :pick="pickOf(h)" /><button type="button" class="pk-name" data-pick-row @click.stop="emit('look', hitLook(h))" @keydown="rowKeys($event, act(h))">{{ hitName(h) }}</button><small v-if="pick.why(pickOf(h).key)" class="pk-why">{{ pick.why(pickOf(h).key) }}</small></span></td>
          <td v-for="c in rest" :key="c.i">{{ cell(h, c) }}</td>
          <td class="lib-src">{{ h.variant?.pack ?? hitSource(h) ?? '' }}</td>
        </tr>
        <tr v-if="range.padBottom" aria-hidden="true" class="lib-spacer" :style="{ height: `${range.padBottom}px` }"><td :colspan="rest.length + 2" /></tr>
      </tbody>
    </table>
  </div>
</template>
