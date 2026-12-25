<script setup lang="ts">
// 「筛选这一列…」（稿 §10.2）：上面一格"写着…"，下面列出这一列有的全部值和各有几行，勾几个就留几个，能搜能滚。
import { computed, onMounted, ref } from 'vue'
import { useToastStore } from '../../../stores/toast'
import Pop from '../notes/Pop.vue'
import type { ColumnValue } from './model'
import { useWindow } from './use-window'

const props = defineProps<{ at: () => DOMRect | null; col: string; has: string; picked: readonly string[]; load: () => Promise<ColumnValue[]> }>()
const emit = defineEmits<{ has: [text: string]; pick: [values: string[]]; close: [] }>()
const toast = useToastStore()
const values = ref<ColumnValue[] | null>(null), q = ref(''), text = ref(props.has)
onMounted(async () => { try { values.value = await props.load() } catch (e) { toast.error(`读不出这一列的值：${e instanceof Error ? e.message : String(e)}`); values.value = [] } })
const shown = computed(() => { const s = q.value.trim().toLowerCase(), all = values.value ?? []; return s ? all.filter((v) => v.label.toLowerCase().includes(s)) : all })
const H = ref(28), win = useWindow(computed(() => shown.value.length), H)
const on = computed(() => new Set(props.picked))
function toggle(v: string): void { emit('pick', on.value.has(v) ? props.picked.filter((x) => x !== v) : [...props.picked, v]) }
</script>

<template>
  <!-- 数完再弹：小窗按弹出那一刻的高度摆，晚到的单子会被压没 -->
  <Pop v-if="values !== null" :label="`筛选 ${col}`" :at="at" role="dialog" @close="emit('close')">
    <div class="trt-filter" data-testid="table-filter">
      <input v-model="text" class="nw-field" type="text" autocomplete="off" placeholder="写着…" aria-label="写着" data-testid="table-filter-has" @input="emit('has', text.trim())" />
      <input v-model="q" class="nw-field" type="search" autocomplete="off" placeholder="搜值" aria-label="搜值" data-testid="table-filter-q" />
      <p v-if="!shown.length" class="trt-filter__none">没有这样的值</p>
      <div v-else class="trt-filter__list" @scroll="win.onScroll">
        <div :style="{ height: `${shown.length * H}px`, position: 'relative' }">
          <label v-for="i in win.indexes.value" :key="shown[i]!.value" class="trt-filter__row" :style="{ top: `${i * H}px` }" data-testid="table-filter-value">
            <input type="checkbox" :checked="on.has(shown[i]!.value)" @change="toggle(shown[i]!.value)" />
            <span class="trt-filter__v">{{ shown[i]!.label || '（空着）' }}</span>
            <span class="trt-filter__n">{{ shown[i]!.count.toLocaleString('en-US') }}</span>
          </label>
        </div>
      </div>
    </div>
  </Pop>
</template>
