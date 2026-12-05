<script setup lang="ts">
// 战斗卡三项（AC / 先攻 / 专注）的「组成」（后端按官方引擎算法整理成 sheet.breakdown.ac / init / concentration，frame/shell-breakdown.ts）。
// 一行一项，各行相加 = 合计（引擎自己的值）；名字、数都是后端交回的，这里只摆出来，不算。
// 改到这一项的效果（手动加的、装备给的）在下面「调整值」里，不在这里重复；这里的「调整值」行只是它们对合计的贡献。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import type { ShownStatBreakdown } from '../../rules/kernel/person-views'
import { signed } from './view'

const props = defineProps<{ kind: 'ac' | 'init' | 'concentration' }>()
const person = usePersonStore()
const b = computed(() => (person.sheet?.breakdown?.[props.kind] ?? null) as ShownStatBreakdown | null)
const plain = (r: ShownStatBreakdown['rows'][number], i: number): string => (!Number.isFinite(Number(r.value)) ? r.value : props.kind === 'ac' && i === 0 ? String(r.n) : signed(r.n))
</script>

<template>
  <section v-if="b && b.rows.length" class="pf-card" :data-testid="`pf-${kind}-parts`">
    <h4>组成<small v-if="b.formula" data-testid="pf-formula-label">当前公式：{{ b.formula }}</small><small v-else-if="b.override">被覆盖值顶掉：盾牌和其他加值都不计</small><small v-else>官方算出来的，改下面的调整值和底值就会变</small></h4>
    <div v-for="(r, i) in b.rows" :key="r.id" class="pf-entry pf-entry--plain" :data-row="r.id" data-testid="pf-stat-row">
      <span><template v-if="r.of">{{ r.of }} · </template>{{ r.label }}</span>
      <b>{{ plain(r, i) }}</b>
    </div>
    <div class="pf-entry pf-entry--plain pf-total-row" data-testid="pf-stat-total">
      <span>合计<small v-if="kind === 'concentration' && b.limit">同时能专注 {{ b.limit }} 个</small></span>
      <b>{{ kind === 'ac' ? b.total : signed(b.total) }}</b>
    </div>
  </section>
</template>
