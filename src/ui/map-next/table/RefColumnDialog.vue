<script setup lang="ts">
// 「这一列指着谁…」（稿 §10.3）：候选是资料表和地图上的图层，写对得上几行、给一行真实的例子；默认不指着谁，数字碰巧对得上不替人选。
//   登记过的格式已经连好了，这里写着连到谁，也能改、能改回。
import { computed, onMounted, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { tableRefsOf } from '../../../core/map/sources/records'
import type { RefCandidate, TableKey } from './model'

const props = defineProps<{ table: TableKey; col: string }>()
const map = useMapStore(), modal = useModalStore(), toast = useToastStore()
const list = ref<RefCandidate[] | null>(null)
/** 登记过的连到谁（没有用户指定时的样子）。 */
const registered = ref<{ to: TableKey; name: string } | null>(null)
const keyOf = (t: TableKey): string => `${t.source}\n${t.item}`
const mine = computed(() => { const s = map.mapSources.find((x) => x.id === props.table.source); return s ? tableRefsOf(s, props.table.item).find((r) => r.col === props.col)?.to ?? null : null })
const choice = ref('')
onMounted(async () => {
  try {
    const [candidates, refs] = await Promise.all([map.refCandidates(props.table, props.col), map.tableRefs(props.table)])
    list.value = candidates
    const own = refs.find((r) => r.col === props.col && r.registered)
    if (own) registered.value = { to: own.to, name: own.toName }
    choice.value = mine.value ? keyOf(mine.value) : ''
  } catch (e) { toast.error(`读不出候选：${e instanceof Error ? e.message : String(e)}`); list.value = [] }
})
const say = (c: RefCandidate): string => (c.hits === c.total ? `${c.total.toLocaleString('en-US')} 行都对得上` : `${c.hits.toLocaleString('en-US')} 行对得上`)
function ok(): void {
  const picked = list.value?.find((c) => keyOf(c.to) === choice.value)
  try { map.setTableRef(props.table, props.col, picked ? picked.to : null); modal.done() } catch (e) { toast.error(e instanceof Error ? e.message : String(e)) }
}
</script>

<template>
  <form class="mn-form" data-testid="table-ref-dialog" novalidate @submit.prevent="ok">
    <p v-if="list === null" class="trpg-field__hint" role="status">正在对编号…</p>
    <template v-else>
      <label class="trt-cand"><input v-model="choice" type="radio" name="trt-cand" value="" data-testid="table-ref-nothing" /><span>{{ registered ? `${registered.name}（原来就连着）` : '不指着谁' }}</span></label>
      <p v-if="!list.length" class="trpg-field__hint">没有哪张表、哪层地点对得上这一列的值。</p>
      <label v-for="c in list" :key="keyOf(c.to)" class="trt-cand" :data-testid="`table-ref-cand-${c.name}`">
        <input v-model="choice" type="radio" name="trt-cand" :value="keyOf(c.to)" />
        <span><b>{{ c.name }}</b>（{{ c.layer ? '地图图层' : '资料表' }}） {{ say(c) }}{{ c.by ? `，按 ${c.by} 对` : '' }}<br /><small>例：{{ c.example.value }} → {{ c.example.name }}</small></span>
      </label>
      <p class="trpg-field__hint">所有用到这张表的地方都跟着变。改了能撤销。</p>
    </template>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="table-ref-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="list === null" data-testid="table-ref-confirm">确定</button>
    </div>
  </form>
</template>
