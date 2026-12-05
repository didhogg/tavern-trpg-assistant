<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import LevelParts from './LevelParts.vue'
import SelectField from '../kit/SelectField.vue'
import { classBuilds } from './view-tabs'
import { openLevelChange } from './level-open'

const person = usePersonStore()
const classes = computed(() => person.sheet ? classBuilds(person.sheet) : [])
const selected = ref(classes.value[0]?.id)
const current = computed(() => classes.value.find(c => c.id === selected.value))
watch(() => person.sheet?.levels, rows => { if (rows === undefined) void person.loadLevels() }, { immediate: true })
</script>

<template>
  <section class="ld" data-testid="class-growth">
    <SelectField v-if="classes.length > 1" v-model="selected" label="查看哪个职业的成长"
                 :options="classes.map(c => ({ value: c.id, label: c.name }))" />
    <p v-if="person.levelsError" class="pf-intro" role="alert">
      {{ person.levelsError }} <button class="trpg-btn trpg-btn--small" type="button" @click="person.loadLevels()">重试</button>
    </p>
    <p v-else-if="person.sheet?.levels === undefined" class="pf-intro" role="status">正在读取成长…</p>
    <LevelParts v-else-if="current" :item-ids="current.subclass ? [current.id, current.subclass.id] : [current.id]"
                :class-id="current.ref ? current.id : undefined" :source="current.name"
                @redo="(level) => current && openLevelChange(current, 0, level)" />
  </section>
</template>
