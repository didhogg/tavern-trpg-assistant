<script setup lang="ts">
// 最大生命的「组成」（官方生命配置窗的取数，后端整理成 sheet.breakdown.hp，frame/hp-breakdown.ts）。
// 照引擎真正的算法摆：每个职业「记了生命的那几级」的合计（体质调整值已逐级加在这些级上），加每级加值 × 等级、全局加值；各行加起来就是最大生命。
// 有几级没记生命时引擎按 0 算，这里写明「只记了 a / b 级」；玩家角色设了「覆盖上限」时引擎直接用它，其余都不参与，也写明。
// 数字和名字都是后端交回的，这里只摆出来，不算。改到最大生命的效果（手动加的、专长给的）在下面的「调整值」里，不在这里重复。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import type { ShownHitPointBreakdown } from '../../rules/kernel/person-views'
import { signed } from './view'

const person = usePersonStore()
const b = computed(() => (person.sheet?.breakdown?.hp ?? null) as ShownHitPointBreakdown | null)
const has = (v: string): boolean => !!v.trim()
</script>

<template>
  <section v-if="b && (b.classes.length || has(b.bonuses.level) || has(b.bonuses.overall) || b.overridden !== null || (b.isNPC && b.base !== null))" class="pf-card" data-testid="pf-hp-parts">
    <h4>组成<small>官方算出来的，改下面的调整值和高级里的底值就会变</small></h4>
    <div v-if="b.overridden !== null" class="pf-entry pf-entry--plain" data-warn data-testid="pf-hp-override"><span>覆盖上限<small>已设置：引擎直接用它，下面的职业、体质、加值都不参与</small></span><b>{{ b.overridden }}</b></div>
    <div v-if="b.isNPC && b.base !== null" class="pf-entry pf-entry--plain"><span>基础值</span><b>{{ b.base }}</b></div>
    <div v-for="c in b.classes" :key="c.id" class="pf-entry pf-entry--plain" :data-warn="c.recorded < c.levels || undefined" :data-ignored="b.overridden !== null || undefined" data-testid="pf-hp-class">
      <span>{{ c.name }}
        <small>已记生命 {{ c.recorded }} / {{ c.levels }} 级<template v-if="c.recorded < c.levels">，没记的按 0 算</template><template v-if="b.mod && c.recorded">；含体质调整 {{ signed(b.mod) }} × {{ c.recorded }} 级</template></small>
      </span>
      <b>{{ signed(c.adjusted) }}</b>
    </div>
    <div v-if="has(b.bonuses.level)" class="pf-entry pf-entry--plain"><span>每级加值 × {{ b.levels }} 级</span><b>{{ b.bonuses.level }} × {{ b.levels }}</b></div>
    <div v-if="has(b.bonuses.overall)" class="pf-entry pf-entry--plain"><span>全局加值</span><b>{{ b.bonuses.overall }}</b></div>
  </section>
</template>
