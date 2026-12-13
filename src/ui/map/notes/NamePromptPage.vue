<script setup lang="ts">
// 问一个名字（UNIT 7：新建文件夹、改名、小分组）：一个输入框 + 现成名字（点了直接用）+ [取消][确定]。
import { ref } from 'vue'

const props = defineProps<{ label: string; value?: string; suggest?: string[]; allowEmpty?: boolean; confirm?: string; onAnswer: (v: string | null) => void }>()
const text = ref(props.value ?? '')
const ok = () => { const v = text.value.trim(); if (v || props.allowEmpty) props.onAnswer(v) }
</script>

<template>
  <form class="trpg-confirm map-note-prompt" data-testid="note-name-page" @submit.prevent="ok">
    <label class="map-note-prompt__field">{{ label }}<input v-model="text" class="map-input" data-autofocus data-testid="note-name-input" :aria-label="label"></label>
    <div v-if="suggest?.length" class="map-entity-tags">
      <button v-for="s in suggest" :key="s" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="onAnswer(s)">{{ s }}</button>
    </div>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" @click="onAnswer(null)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!allowEmpty && !text.trim()" data-testid="note-name-ok">{{ confirm ?? '确定' }}</button>
    </div>
  </form>
</template>
