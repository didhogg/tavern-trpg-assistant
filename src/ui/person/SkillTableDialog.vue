<script setup lang="ts">
// 技能一览表（技能卡右上角铅笔，驾驶员 12-06）：一行一个技能（按列表的顺序），列 = 熟练等级 · 关联属性 · 检定调整值 · 被动调整值，一次保存、一条撤销。
// 字段全按官方字段定义（FieldEditor 一览表模式）；改单个技能的更多设置点技能行上的小齿轮。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import FieldEditor from './FieldEditor.vue'
import { skills } from './view'

const person = usePersonStore()
const names = computed(() => Object.fromEntries((person.sheet ? skills(person.sheet) : []).map((k) => [k.key, k.label])))
</script>

<template>
  <FieldEditor :target="{ path: 'system.skills' }" title="技能一览" :names="names" :table="['value', 'ability', 'roll.bonus', 'bonuses.passive']" hint="一行一个技能，改完点保存。更多设置（掷骰范围、优势、全局调整值）点技能行右边的小齿轮。" />
</template>
