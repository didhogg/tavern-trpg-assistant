<script setup lang="ts">
// 套用资料前问一次（P8-6B「第 1 批再加做」第 5 条）：已经填过生命值的，用哪一份。关掉 = 没套用。
defineProps<{ message: string; onAnswer: (value: 'mine' | 'entry') => void }>()
</script>

<template>
  <div class="trpg-confirm" data-testid="apply-choice">
    <p class="trpg-confirm__message">{{ message }}</p>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" data-testid="apply-mine" @click="onAnswer('mine')">用我填的</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-autofocus data-testid="apply-entry" @click="onAnswer('entry')">用资料的</button>
    </div>
  </div>
</template>
