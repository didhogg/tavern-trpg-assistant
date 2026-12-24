<script setup lang="ts">
// 删一组有东西的（稿 §5.8.8）：里面的留着挪走，还是一起删。默认停在「留着」，光标在 [取消] 上。
import { ref } from 'vue'

const props = defineProps<{ lead: string; keep: string; /** 不能留着的原因（删的就是默认集）。 */ keepOff?: string; all: string; notes?: string[]; go: string; onAnswer: (v: 'keep' | 'all' | null) => void }>()
const how = ref<'keep' | 'all'>(props.keepOff ? 'all' : 'keep')
</script>

<template>
  <div class="trpg-confirm" data-testid="delete-group">
    <p class="trpg-confirm__message">{{ lead }}</p>
    <div class="tv-how" role="radiogroup" :aria-label="lead">
      <label :class="{ 'is-off': !!keepOff }"><input v-model="how" type="radio" name="tv-how" value="keep" :disabled="!!keepOff" data-testid="delete-group-keep"><span>{{ keep }}<small v-if="keepOff">{{ keepOff }}</small></span></label>
      <label><input v-model="how" type="radio" name="tv-how" value="all" data-testid="delete-group-all"><span>{{ all }}</span></label>
    </div>
    <p v-for="n in notes ?? []" :key="n" class="tv-how__note">{{ n }}</p>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" data-autofocus data-testid="delete-group-cancel" @click="onAnswer(null)">取消</button>
      <button class="trpg-btn trpg-btn--danger" type="button" data-testid="delete-group-go" @click="onAnswer(how)">{{ go }}</button>
    </div>
  </div>
</template>
