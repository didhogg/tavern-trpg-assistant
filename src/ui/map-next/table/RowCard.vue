<script setup lang="ts">
// 表里一行的卡片（稿 §10.4）：和别的东西一样三个页签。对得上地图上一个东西的那一行，打开的就是那个东西，笔记和关联不分家。
import { onMounted, ref, shallowRef, watch } from 'vue'
import type { RowInfo } from '../../../core/map/content/table-query'
import { useMapStore } from '../../../stores/map'
import RowCardBody from './RowCardBody.vue'
import { openTableAt } from './open-row'
import type { RowRef } from './model'

const props = defineProps<{ row: RowRef }>()
const map = useMapStore()
const info = shallowRef<RowInfo | null>(null), target = ref<RowRef | null>(null), state = ref<'wait' | 'ok' | 'gone' | 'failed'>('wait'), why = ref('')
async function read(): Promise<void> {
  try {
    const got = await map.rowInfo(props.row)
    if (!got) { state.value = 'gone'; return }
    const at = !got.drawn && got.places.length ? got.places[0]! : props.row
    await map.ensureFeature(`${at.layer}/${at.feature}`)
    info.value = got; target.value = at; state.value = 'ok'
  } catch (e) { why.value = e instanceof Error ? e.message : String(e); state.value = 'failed' }
}
onMounted(() => void read())
watch(() => map.mapSources, () => void read())
</script>

<template>
  <div class="cp" data-testid="row-card">
    <p v-if="state === 'wait'" class="np-soft rl-wait" data-testid="card-wait">正在读…</p>
    <p v-else-if="state === 'failed'" data-testid="card-failed">没读出来：{{ why }} <button class="ob-link" type="button" @click="state = 'wait'; read()">再试</button></p>
    <p v-else-if="state === 'gone'" class="np-soft" data-testid="card-gone">已经不在了。</p>
    <template v-else>
      <!-- 标题就是这一行的名字；打开的是图上那个东西、名字又不一样时，下面再写一遍它的名字 -->
      <h3 v-if="(map.featureLabel(`${target!.layer}/${target!.feature}`) ?? info!.name) !== info!.name && !(target!.layer === row.layer && target!.feature === row.feature)" class="trt-row__name">{{ map.featureLabel(`${target!.layer}/${target!.feature}`) }}</h3>
      <button class="ob-link trt-row__from" type="button" data-testid="row-from" @click="openTableAt(row, info!.table.name)">来自 {{ info!.table.name }} ›</button>
      <RowCardBody :key="`${target!.layer}/${target!.feature}`" :target="target!" :info="info!" :own="target!.layer === row.layer && target!.feature === row.feature" />
    </template>
  </div>
</template>
