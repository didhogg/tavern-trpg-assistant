<script setup lang="ts">
// 双键确认小窗（C6）：[确认动作（红）] [取消●]。取消 / × / Esc = 0 写入；失败窗口不关、红字写原因，再点就是重试。
import { ref } from 'vue'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ title: string; lines: string[]; yes: string; run: () => Promise<void> | void }>()
const modal = useModalStore()
const busy = ref(false)
const failure = ref('')
async function go(): Promise<void> {
  if (busy.value) return
  busy.value = true; failure.value = ''
  try { await props.run(); modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="confirm-box" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="confirm-failure"><Icon name="warning" :size="14" />没有成功：{{ failure }}</p>
    <p v-for="l in lines" :key="l" class="mn-remove__keep">{{ l }}</p>
    <div class="mn-form__actions">
      <button class="trpg-btn trpg-btn--danger" type="submit" :disabled="busy" data-testid="confirm-yes">{{ yes }}</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-autofocus data-testid="confirm-no" @click="modal.done()">取消</button>
    </div>
  </form>
</template>
