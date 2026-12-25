<script setup lang="ts">
// 导入预览里的资料表（稿 §10.1）：「资料表」勾着的会在【笔记】里各放一篇；「没和地图对上的」默认不导入，勾上单独导入。
import { computed } from 'vue'
import type { PlanTable } from '../../core/map/content/plan-tables'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ tables: readonly PlanTable[]; /** 放进已有的图。 */ into?: boolean; readOnly?: boolean }>()
const emit = defineEmits<{ toggle: [table: PlanTable, on: boolean] }>()
const matched = computed(() => props.tables.filter((t) => !t.unmatched))
const loose = computed(() => props.tables.filter((t) => t.unmatched))
/** 一份文件里好几张表时，勾对不上的那一组是整份一起的。 */
const rows = (t: PlanTable): string => `${t.count.toLocaleString('en-US')} 行`
</script>

<template>
  <section v-if="matched.length" class="mn-prev__tables" data-testid="import-tables">
    <p class="mn-prev__lead"><Icon name="table" :size="14" />{{ into ? '补到现有地图：' : '' }}资料表（勾着的会在【笔记】里各放一篇）</p>
    <ul class="mn-prev__tlist">
      <li v-for="t in matched" :key="t.key" class="mn-prev__trow" :data-testid="`import-table-${t.name}`">
        <Checkbox :model-value="t.on" :disabled="readOnly" :label="t.dup && t.alone ? `再导一份 ${t.name}` : `在笔记里放一篇 ${t.name}`" data-testid="import-table-check" @update:model-value="emit('toggle', t, $event)"><span class="mn-prev__name" :title="t.name">{{ t.name }}</span></Checkbox>
        <span class="mn-prev__meta">{{ rows(t) }}</span>
        <span class="mn-prev__note">{{ t.note }}</span>
      </li>
    </ul>
  </section>
  <section v-if="loose.length" class="mn-prev__tables" data-testid="import-tables-loose">
    <p class="mn-prev__lead"><Icon name="info" :size="14" />没和地图对上的</p>
    <ul class="mn-prev__tlist">
      <li v-for="t in loose" :key="t.key" class="mn-prev__trow is-loose" :data-testid="`import-table-${t.name}`">
        <Checkbox :model-value="t.on" :disabled="readOnly" :label="`单独导入 ${t.name}`" data-testid="import-table-check" @update:model-value="emit('toggle', t, $event)"><span class="mn-prev__name" :title="t.name">{{ t.name }}</span></Checkbox>
        <span class="mn-prev__meta">{{ rows(t) }}</span>
        <span class="mn-prev__note">{{ t.on ? '单独导入' : '不导入' }}</span>
        <p v-if="!t.on" class="mn-prev__why">{{ t.dup ? '战役里已经有这张表。勾上就再导一份。' : '里面没有这张图上的地点。勾上就单独导入。' }}</p>
      </li>
    </ul>
  </section>
</template>
