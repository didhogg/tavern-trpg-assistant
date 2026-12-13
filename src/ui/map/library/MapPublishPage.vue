<script setup lang="ts">
// 发布为新版本（设计稿 §8.1.2）：可选填一句版本备注；发布后旧版原样留着，已引用旧版的战役和存档不受影响。
import { ref } from 'vue'

const props = defineProps<{ name: string; next: number; changes: number; fresh: boolean; onAnswer: (note: string | null) => void }>()
const note = ref('')
</script>

<template>
  <div class="trpg-confirm" data-testid="map-publish-page">
    <p class="trpg-confirm__message">
      <template v-if="props.fresh">把「{{ props.name }}」发布成地图库里的第一个版本 v1。以后战役从库里加入它时用的就是这一版。</template>
      <template v-else>把「{{ props.name }}」草稿里的 {{ props.changes }} 项改动发布成 v{{ props.next }}。旧版本原样留着，已经在用旧版的战役和存档一点不变。</template>
    </p>
    <label class="map-form__row">
      <span class="map-form__label">版本备注（可不填）</span>
      <input v-model="note" class="map-input" type="text" maxlength="80" placeholder="例：补全码头区商铺" data-testid="map-publish-note" data-autofocus="">
    </label>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" @click="props.onAnswer(null)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-testid="map-publish-confirm" @click="props.onAnswer(note.trim())">发布为 v{{ props.next }}</button>
    </div>
  </div>
</template>
