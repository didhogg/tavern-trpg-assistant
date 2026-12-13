<script setup lang="ts">
// [🎲骰式] 原地两行小气泡（骨架 §7.8.1）：骰式 + 显示字（可空）→ 插 {@dice 骰式|显示字}（作者写法；点了交骰盘是 P7-12 现成的）。
import { ref } from 'vue'
import type { NoteInsertCtx } from './registry'

const props = defineProps<{ ctx: NoteInsertCtx }>()
const emit = defineEmits<{ done: [] }>()
const formula = ref('1d20')
const label = ref('')
const clean = (s: string) => s.replace(/[|{}]/g, '').trim()
function ok(): void {
  const f = clean(formula.value)
  if (!f) return
  const l = clean(label.value)
  props.ctx.insert(`{@dice ${f}${l ? `|${l}` : ''}}`)
  emit('done')
}
</script>

<template>
  <form class="map-note-bubble" data-testid="note-dice-bubble" @submit.prevent="ok">
    <label>骰式<input v-model="formula" class="map-input" data-autofocus aria-label="骰式" placeholder="例：2d6+3" data-testid="note-dice-formula"></label>
    <label>显示字<input v-model="label" class="map-input" aria-label="显示字" placeholder="不填 = 显示骰式"></label>
    <div class="lib-inline"><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="submit" data-testid="note-dice-ok">插入</button><button class="trpg-btn trpg-btn--small" type="button" @click="emit('done')">取消</button></div>
  </form>
</template>
