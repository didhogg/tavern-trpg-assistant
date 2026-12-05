<script setup lang="ts">
// 弹窗右上角的撤销 / 重做（驾驶员 2026-12-05 定：职业与出身 / 等级与经验 / 特征三个弹窗）。
// 只管「这次进入弹窗之后」做的操作，最多 10 步（每次进入弹窗重新记）；只撤销 / 重做弹窗里的操作，不碰进来之前的改动。
// 弹窗关掉后这些改动照旧留在栈里：页头的 ↺ ↪ 接着撤销 / 重做，改动记录里是最终留下来的步（撤销掉的不留）。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'

defineOptions({ inheritAttrs: false })
const person = usePersonStore()
const ro = computed(() => person.readOnly)
</script>

<template>
  <span class="attr-history" data-testid="modal-history">
    <button class="trpg-icon-btn" type="button" aria-label="撤销" :title="person.sessionUndoCount ? `撤销（这次进入后还能撤 ${person.sessionUndoCount} 步）` : '撤销：这次进入后还没有可撤的操作'" :disabled="ro || !person.sessionUndoCount" data-testid="modal-undo" @click="person.undo()"><Icon name="arrow-counter-clockwise" :size="16" /></button>
    <button class="trpg-icon-btn" type="button" aria-label="重做" :title="person.sessionRedoCount ? `重做（还能重做 ${person.sessionRedoCount} 步）` : '重做：没有可重做的操作'" :disabled="ro || !person.sessionRedoCount" data-testid="modal-redo" @click="person.redo()"><Icon name="arrow-clockwise" :size="16" /></button>
  </span>
</template>
