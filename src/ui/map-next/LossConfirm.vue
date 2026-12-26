<script setup lang="ts">
// 删之前的确认窗（稿 §6 J）：删表、删带笔记的地点 / 图钉 / 图块 / 物品用。删完一步撤销全回来。
import { ref } from 'vue'
import type { DeletionTarget } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import LossList from './LossList.vue'

const props = defineProps<{ what: DeletionTarget; yes: string; run: (withNotes: boolean) => Promise<unknown> | unknown; /** 连带删掉的东西，先写清。 */ also?: string }>()
const modal = useModalStore()
const failure = ref(''), busy = ref(false), ready = ref(false), withNotes = ref(false)
async function go(): Promise<void> {
  if (busy.value || !ready.value) return
  busy.value = true; failure.value = ''
  try { await props.run(withNotes.value); modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="loss-confirm" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="confirm-failure"><Icon name="warning" :size="14" />没有成功：{{ failure }}</p>
    <p v-if="also" data-testid="loss-also">{{ also }}</p>
    <LossList v-model="withNotes" :what="what" @ready="(ok) => (ready = ok)" />
    <p class="trpg-field__hint">删完可以撤销。</p>
    <div class="mn-form__actions">
      <button class="trpg-btn trpg-btn--danger" type="submit" :disabled="busy || !ready" data-testid="confirm-yes">{{ yes }}</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-autofocus data-testid="confirm-no" @click="modal.done()">取消</button>
    </div>
  </form>
</template>
