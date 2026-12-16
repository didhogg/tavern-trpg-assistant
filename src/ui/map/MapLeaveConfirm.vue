<script setup lang="ts">
// 半成品离开确认（设计 v5 D03-0，严格两键）：左边「放弃…并离开」，右边「继续…●」是主按钮、默认焦点；
// Esc / × / ‹ 都等于「继续」（askChoice 的取消值）。上方复选框「不再提醒」（驾驶员 12-16）。
import { ref } from 'vue'
import Icon from '../kit/Icon.vue'
import Checkbox from '../kit/Checkbox.vue'

const props = defineProps<{ message: string; leave: string; stay: string; onAnswer: (v: { leave: boolean; mute: boolean }) => void }>()
const mute = ref(false)
</script>

<template>
  <div class="trpg-confirm map-leave" data-testid="map-leave-confirm">
    <p class="trpg-confirm__message"><Icon name="warning" :size="16" class="map-leave__icon" /> {{ props.message }}</p>
    <Checkbox v-model="mute" label="以后不再提醒，直接放弃" data-testid="map-leave-mute">以后不再提醒，直接放弃</Checkbox>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn trpg-btn--danger" type="button" data-testid="map-leave-go" @click="props.onAnswer({ leave: true, mute })">{{ props.leave }}</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-autofocus data-testid="map-leave-stay" @click="props.onAnswer({ leave: false, mute: false })">{{ props.stay }}</button>
    </div>
  </div>
</template>
