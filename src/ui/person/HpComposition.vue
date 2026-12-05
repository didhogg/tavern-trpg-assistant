<script setup lang="ts">
// 最大生命的「组成」（官方生命配置窗的取数，后端整理成 sheet.breakdown.hp，frame/hp-breakdown.ts）：
// 每个职业的生命合计、体质调整值、每级加值、全局加值（怪物另有基础值）。数字和名字都是后端交回的，这里只摆出来，不算。
// 改到最大生命的效果（手动加的、专长给的）在下面的「调整值」里，不在这里重复。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import type { ShownHitPointBreakdown } from '../../rules/kernel/person-views'
import { signed } from './view'

const person = usePersonStore()
const b = computed(() => (person.sheet?.breakdown?.hp ?? null) as ShownHitPointBreakdown | null)
const has = (v: string): boolean => !!v.trim()
</script>

<template>
  <section v-if="b && (b.classes.length || b.ability || has(b.bonuses.level) || has(b.bonuses.overall) || (b.isNPC && b.base !== null))" class="pf-card" data-testid="pf-hp-parts">
    <h4>组成<small>官方算出来的，改下面的调整值和高级里的底值就会变</small></h4>
    <div v-if="b.isNPC && b.base !== null" class="pf-entry pf-entry--plain"><span>基础值</span><b>{{ b.base }}</b></div>
    <div v-for="c in b.classes" :key="c.id" class="pf-entry pf-entry--plain"><span>{{ c.name }}</span><b>{{ signed(c.total) }}</b></div>
    <div v-if="b.ability" class="pf-entry pf-entry--plain"><span>{{ b.ability.name }}调整值 × {{ b.levels }} 级</span><b>{{ signed(b.ability.mod) }} × {{ b.levels }}</b></div>
    <div v-if="has(b.bonuses.level)" class="pf-entry pf-entry--plain"><span>每级加值 × {{ b.levels }} 级</span><b>{{ b.bonuses.level }} × {{ b.levels }}</b></div>
    <div v-if="has(b.bonuses.overall)" class="pf-entry pf-entry--plain"><span>全局加值</span><b>{{ b.bonuses.overall }}</b></div>
  </section>
</template>
