<script setup lang="ts">
// 指着别人的格子换一个（稿 §10.2）：单子里是对方那张表的行，能搜能滚。原来写着好几个的（邻国这类）能勾好几个。
import { computed, onMounted, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import Pop from '../notes/Pop.vue'
import type { TableKey } from './model'
import { useWindow } from './use-window'

const props = defineProps<{ at: () => DOMRect | null; to: TableKey; label: string; current: readonly string[]; many: boolean }>()
const emit = defineEmits<{ pick: [ids: string[]]; close: [] }>()
const map = useMapStore(), toast = useToastStore()
const PAGE = 200
const ready = ref(false), q = ref(''), total = ref(0), pages = ref(new Map<number, Array<{ id: string; name: string }>>()), picked = ref([...props.current])
let gen = 0
async function fetch(n: number, mine = gen): Promise<void> {
  if (pages.value.has(n)) return
  pages.value.set(n, [])
  try {
    const got = await map.tableRows(props.to, { text: q.value.trim(), offset: n * PAGE, limit: PAGE })
    if (mine !== gen) return
    total.value = got.total; ready.value = true
    pages.value.set(n, got.rows.map((r) => ({ id: r.ref.feature, name: r.name })))
    pages.value = new Map(pages.value)
  } catch (e) { if (mine === gen) toast.error(`读不出对方那张表：${e instanceof Error ? e.message : String(e)}`) }
}
const H = ref(30), win = useWindow(total, H)
const rowAt = (i: number): { id: string; name: string } | null => pages.value.get(Math.floor(i / PAGE))?.[i % PAGE] ?? null
watch(() => win.indexes.value, (list) => { for (const i of list) void fetch(Math.floor(i / PAGE)) })
watch(q, () => { gen++; pages.value = new Map(); void fetch(0) })
onMounted(() => void fetch(0))
const on = computed(() => new Set(picked.value))
function choose(id: string): void {
  if (!props.many) { emit('pick', [id]); return }
  picked.value = on.value.has(id) ? picked.value.filter((x) => x !== id) : [...picked.value, id]
}
</script>

<template>
  <Pop v-if="ready" :label="`换一个${label}`" :at="at" role="dialog" @close="emit('close')">
    <div class="trt-filter" data-testid="table-ref-pick">
      <input v-model="q" class="nw-field" type="search" autocomplete="off" data-autofocus placeholder="搜名字" aria-label="搜名字" data-testid="table-ref-q" />
      <p v-if="!total" class="trt-filter__none">没有这样的行</p>
      <div v-else class="trt-filter__list" @scroll="win.onScroll">
        <div :style="{ height: `${total * H}px`, position: 'relative' }">
          <template v-for="i in win.indexes.value" :key="i">
            <button v-if="rowAt(i)" type="button" class="trt-pick__row" :class="{ 'is-on': on.has(rowAt(i)!.id) }" :style="{ top: `${i * H}px` }" :data-testid="`table-ref-row-${rowAt(i)!.id}`" @click="choose(rowAt(i)!.id)">{{ rowAt(i)!.name }}</button>
          </template>
        </div>
      </div>
      <button v-if="many" class="nw-btn" type="button" data-testid="table-ref-ok" @click="emit('pick', picked)">确定</button>
      <button v-if="current.length" class="nw-btn nw-btn--quiet" type="button" data-testid="table-ref-none" @click="emit('pick', [])">不填</button>
    </div>
  </Pop>
</template>
