<script setup lang="ts">
// 单个技能的设置窗口（驾驶员 12-06）：顶上「总 = 属性 + 熟练 + 调整值」（后端 breakdown.skills，只摆不算）→
// ① 熟练与属性 ② 调整值 ③ 掷骰范围与优势 ④ 全局调整值（对所有技能生效，官方 rolls.ability）→ 最下面 被动调整值；栏与栏之间一条淡色细线。
// 字段全按官方字段定义（FieldEditor 分栏模式）；两块（这个技能 / 全局）内嵌在同一个窗口里，点「保存」一次写进人物（一条撤销）。
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import type { ShownStatBreakdown } from '../../rules/kernel/person-views'
import FieldEditor from './FieldEditor.vue'
import { signed } from './view'

const props = defineProps<{ skillKey: string; label: string }>()
const person = usePersonStore()
const modal = useModalStore()
const editors = ref<Array<InstanceType<typeof FieldEditor> | null>>([])
const busy = ref(false)
const pending = computed(() => editors.value.reduce((n, e) => n + Number(e?.pending ?? 0), 0))
const b = computed(() => ((person.sheet?.breakdown?.skills ?? {}) as Record<string, ShownStatBreakdown>)[props.skillKey] ?? null)
const sections = [
  { title: '熟练与属性', paths: ['value', 'ability'] },
  { title: '调整值', paths: ['roll.bonus'] },
  { title: '掷骰范围与优势', paths: ['roll.min', 'roll.max', 'roll.mode'] },
  { title: '全局调整值', slot: 'global' },
  { paths: ['bonuses.passive'] },
]
async function save(): Promise<void> {
  if (busy.value) return
  const edits = editors.value.flatMap((e) => e?.buildEdits() ?? [])
  if (!edits.length) { modal.done(); return }
  busy.value = true
  try { if (await person.edit(`改了${props.label}设置`, edits)) modal.done() } finally { busy.value = false }
}
</script>

<template>
  <form class="pf" data-testid="skill-dialog" @submit.prevent="save">
    <div class="pf-body">
      <p v-if="b" class="sk-sum" data-testid="skill-sum">
        <span>总<b>{{ signed(b.total) }}</b></span><span>=</span>
        <template v-for="(r, i) in b.rows" :key="r.id">
          <span v-if="i" class="sk-sum-plus">+</span>
          <span><template v-if="r.of">{{ r.of }}</template>{{ r.label }}<b>{{ signed(r.n) }}</b></span>
        </template>
      </p>
      <FieldEditor :ref="(el) => { editors[0] = el as InstanceType<typeof FieldEditor> | null }" embedded :target="{ path: `system.skills.${skillKey}` }" :title="`${label}设置`" :sections="sections">
        <template #global>
          <FieldEditor :ref="(el) => { editors[1] = el as InstanceType<typeof FieldEditor> | null }" embedded silent :target="{ path: 'system.rolls.ability' }" :title="`${label}全局调整值`" :sections="[{ paths: ['check.bonus', 'skill.bonus'] }]" />
        </template>
      </FieldEditor>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <small v-if="pending" class="pf-count">改了 {{ pending }} 处</small>
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="person.readOnly || busy || !pending" data-testid="skill-save">{{ busy ? '正在保存…' : '保存' }}</button>
    </div>
  </form>
</template>
