<script setup lang="ts">
// 页头「特征」框：14 类统一行（只画有值的；体型 / 类型 / 阵营 / 速度 / 感官 / 语言等都在这里，填了才显示）。
// 队伍放在等级卡下面，NPC / 敌人放在折叠的「职业与出身」下面，是同一块，只是摆的位置不同（见 PersonHeader）。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import type { SheetTraits } from '../../rules/kernel/frame/sheet-traits'
import type { Displayed } from '../../rules/kernel/shown'
import Icon from '../kit/Icon.vue'
import TraitRows from './TraitRows.vue'
import { openTraits } from './unit-open'
import { useTraitOptions } from './trait-options'

const person = usePersonStore()
const ro = computed(() => person.readOnly)
const traits = computed(() => person.sheet?.traits as Displayed<SheetTraits> | undefined)
const { options: topts } = useTraitOptions()
/** 感官的名字在库里是条目：给这几行配上可点开的资料编号；其余行没有就不配。 */
const senseRefs = computed<Record<string, unknown>>(() => Object.fromEntries((topts.value?.senses ?? []).map((sense) => [`senses:${sense.english.toLowerCase()}`, sense.ref])))
</script>

<template>
  <div class="ps-card ps-unit ps-traits-card" data-testid="ps-unit-traits" @click="!ro && openTraits()">
    <button class="ps-pen" type="button" aria-label="改特征" :disabled="ro" data-testid="ps-traits-edit" @click.stop="openTraits()"><Icon name="pencil-simple" :size="14" /></button>
    <small class="ps-card-label">特征</small>
    <TraitRows v-if="traits" :rows="traits.rows" variant="head" :refs="senseRefs" />
  </div>
</template>
