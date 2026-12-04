<script setup lang="ts">
// 属性抽屉页右上角的撤销 / 重做。撤销走存档的一步；重做是本次会话内把刚撤销的动作再写一次。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'

const person = usePersonStore()
const ro = computed(() => person.readOnly)
</script>

<template>
  <span class="attr-history" data-testid="attribute-history">
    <button class="trpg-icon-btn" type="button" aria-label="撤销" title="撤销" :disabled="ro" data-testid="attribute-undo" @click="person.undo()"><Icon name="arrow-counter-clockwise" :size="16" /></button>
    <button class="trpg-icon-btn" type="button" aria-label="重做" title="重做" :disabled="ro || !person.canRedo" data-testid="attribute-redo" @click="person.redo()"><Icon name="arrow-clockwise" :size="16" /></button>
  </span>
</template>
