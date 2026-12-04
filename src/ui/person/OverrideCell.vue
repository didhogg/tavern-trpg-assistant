<script setup lang="ts">
// 整体面板里手动覆盖的原地输入：回车 / 失焦写入，清空回车清除；和单项弹窗共用同一条 manual override 效果。
import { computed, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import type { ShownAttributePanel } from '../../rules/kernel/person-views'

type Row = ShownAttributePanel['abilities'][number]
const props = defineProps<{ row: Row }>()
const person = usePersonStore()
const busy = ref(false)
const override = computed(() => props.row.columns.override[0])
const draft = ref('')
watch(override, (v) => { draft.value = v?.value ?? '' }, { immediate: true })

function reset(): void { draft.value = override.value?.value ?? '' }
async function commit(): Promise<void> {
  if (busy.value) return
  const raw = String(draft.value ?? '').trim()
  const old = override.value
  if (!raw) {
    if (!old?.effectId) return
    busy.value = true
    try { if (await person.edit(`清除${props.row.label}覆盖`, [{ kind: 'effectDelete', effectId: old.effectId }])) await person.loadAttributePanel() } finally { busy.value = false }
    return
  }
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 0) { reset(); return }
  if (old?.value === String(n)) return
  busy.value = true
  try {
    const edits = [
      ...(old?.effectId ? [{ kind: 'effectDelete' as const, effectId: old.effectId }] : []),
      { kind: 'effectCreate' as const, data: { name: '手动覆盖', system: { changes: [{ key: `system.abilities.${props.row.key}.value`, type: 'override', value: n, priority: 300 }] }, flags: { 'tavern-trpg': { manual: true } } } },
    ]
    if (await person.edit(`${props.row.label}覆盖为 ${n}`, edits)) await person.loadAttributePanel()
  } finally { busy.value = false }
}
</script>

<template>
  <input v-model="draft" class="trpg-input al-override" :class="{ 'al-override--off': override?.takenDown }" type="number" min="0" step="1" placeholder="—" :disabled="person.readOnly || busy" :aria-label="`${row.label}手动覆盖`" :data-testid="`override-${row.key}`" title="回车设置；清空回车清除" @keydown.enter.prevent="commit" @keydown.esc="reset" @blur="commit">
</template>
