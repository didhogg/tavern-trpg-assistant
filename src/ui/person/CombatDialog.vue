<script setup lang="ts">
// 战斗格右上小铅笔：护甲等级 · 先攻 · 专注三项放在同一个窗口里改，点「保存」一次写进人物（一条撤销）。
// 每一项就是它单开时的那个调整值窗口（FieldEditor 内嵌模式），保存时各自交出改动，合在一起交给 person.edit 一次写。
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import FieldEditor from './FieldEditor.vue'
import { combatParts } from './combat-parts'

const person = usePersonStore()
const modal = useModalStore()
const parts = computed(() => combatParts(person.sheet?.system ?? {}))
const editors = ref<Array<InstanceType<typeof FieldEditor> | null>>([])
const busy = ref(false)
const pending = computed(() => editors.value.reduce((n, e) => n + Number(e?.pending ?? 0), 0))
async function save(): Promise<void> {
  if (busy.value) return
  const edits = editors.value.flatMap((e) => e?.buildEdits() ?? [])
  if (!edits.length) { modal.done(); return }
  busy.value = true
  try { if (await person.edit('改了护甲等级、先攻、专注', edits)) modal.done() } finally { busy.value = false }
}
</script>

<template>
  <form class="pf" data-testid="combat-dialog" @submit.prevent="save">
    <div class="pf-body">
      <section v-for="(p, i) in parts" :key="p.key" class="cd-part" :data-part="p.key">
        <h3 class="cd-title">{{ p.title }}</h3>
        <FieldEditor :ref="(el) => { editors[i] = el as InstanceType<typeof FieldEditor> | null }" embedded :target="p.target" :title="p.title" v-bind="p.opts" />
      </section>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <small v-if="pending" class="pf-count">改了 {{ pending }} 处</small>
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="person.readOnly || busy || !pending" data-testid="combat-save">{{ busy ? '正在保存…' : '保存' }}</button>
    </div>
  </form>
</template>
