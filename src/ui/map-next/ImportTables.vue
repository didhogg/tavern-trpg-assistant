<script setup lang="ts">
// 导入预览里的资料表（稿 §10.1、§10.9）：勾着的在【笔记】里各放一篇；下面是认不准指着哪张表的几列，勾上才连。
import { computed, reactive } from 'vue'
import type { PlanTable } from '../../core/map/content/plan-tables'
import { linkKey, targetKey, type ColumnLink, type LinkTarget } from '../../core/map/content/table-links'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ tables: readonly PlanTable[]; links?: readonly ColumnLink[]; picked?: Record<string, string>; /** 放进已有的图。 */ into?: boolean; readOnly?: boolean }>()
const emit = defineEmits<{ toggle: [table: PlanTable, on: boolean]; link: [key: string, to: string] }>()
const num = (n: number): string => n.toLocaleString('en-US')
/** 一行里能指好几张表的：还没勾时先在这里记着挑的是哪张。 */
const choice = reactive<Record<string, string>>({})
const rows = computed(() => (props.links ?? []).map((l) => {
  const key = linkKey(l), on = !!props.picked?.[key], want = props.picked?.[key] || choice[key]
  const to: LinkTarget = l.to.find((t) => targetKey(t) === want) ?? l.to[0]!
  return { key, l, on, to }
}))
/** 一张表的笔记和另一张表同名时分不清是哪张表的列：好几张表都有要问的列就写上表名。 */
const severalTables = computed(() => new Set((props.links ?? []).map((l) => `${l.source}\n${l.item}`)).size > 1)
const partly = (t: LinkTarget): string => `${num(t.total)} 行里对上 ${num(t.hits)} 行`
const enough = (t: LinkTarget): boolean => t.hits * 10 >= t.total * 9
function pick(key: string, to: string, on: boolean): void {
  choice[key] = to
  if (on) emit('link', key, to)
}
</script>

<template>
  <section v-if="tables.length" class="mn-prev__tables" data-testid="import-tables">
    <p class="mn-prev__lead"><Icon name="table" :size="14" />{{ into ? '补到现有地图：' : '' }}资料表（勾着的会在【笔记】里各放一篇）</p>
    <ul class="mn-prev__tlist">
      <li v-for="t in tables" :key="t.key" class="mn-prev__trow" :data-testid="`import-table-${t.name}`">
        <Checkbox :model-value="t.on" :disabled="readOnly" :label="t.bring ? `再导一份 ${t.name}` : `在笔记里放一篇 ${t.name}`" data-testid="import-table-check" @update:model-value="emit('toggle', t, $event)"><span class="mn-prev__name" :title="t.name">{{ t.name }}</span></Checkbox>
        <span class="mn-prev__meta">{{ num(t.count) }} 行</span>
        <span class="mn-prev__note">{{ t.note }}</span>
      </li>
    </ul>
    <template v-if="rows.length">
      <p class="mn-prev__lead mn-prev__ask"><Icon name="info" :size="14" />这几列分不清是不是指着别的表，勾上才连：</p>
      <ul class="mn-prev__tlist" data-testid="import-links">
        <li v-for="r in rows" :key="r.key" class="mn-prev__link" :data-testid="`import-link-${r.l.colName}`">
          <Checkbox :model-value="r.on" :disabled="readOnly" :label="`把 ${r.l.table} 的 ${r.l.colName} 连到 ${r.to.name}`" data-testid="import-link-check" @update:model-value="emit('link', r.key, $event ? targetKey(r.to) : '')">
            <span class="mn-prev__name" :title="severalTables ? `${r.l.table} 的 ${r.l.colName}` : r.l.colName">{{ r.l.colName }}<small v-if="severalTables">（{{ r.l.table }}）</small></span>
          </Checkbox>
          <select v-if="r.l.to.length > 1" class="trpg-input mn-prev__target" :value="targetKey(r.to)" :disabled="readOnly" :aria-label="`${r.l.colName} 指着哪张表`" data-testid="import-link-target" @change="pick(r.key, ($event.target as HTMLSelectElement).value, r.on)">
            <option v-for="t in r.l.to" :key="targetKey(t)" :value="targetKey(t)">{{ t.name }}</option>
          </select>
          <span v-else class="mn-prev__target" :title="r.to.name">{{ r.to.name }}</span>
          <span class="mn-prev__example" :title="enough(r.to) ? `${r.to.example.value} → ${r.to.example.name}` : partly(r.to)">{{ enough(r.to) ? `${r.to.example.value} → ${r.to.example.name}` : partly(r.to) }}</span>
        </li>
      </ul>
    </template>
  </section>
</template>
