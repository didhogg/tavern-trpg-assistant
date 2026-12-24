<script setup lang="ts">
// 挑东西时多出来的那一条（稿 §5.5.1）：给谁、已勾几个、[取消]、收尾按钮。弹窗里在最底下，地图上在画布顶上；more = 正文来的那一行“放成”；act = 地图上的 [选这张地图]。
import { ref, watch } from 'vue'
import { usePickStore } from '../../stores/pick'
import Icon from './Icon.vue'

withDefaults(defineProps<{ /** 弹窗里是勾，地图上是选。 */ word?: string }>(), { word: '已勾' })
const emit = defineEmits<{ finish: [] }>()
const pick = usePickStore(), open = ref(false)
watch(() => pick.picked.length, (n) => { if (!n) open.value = false })
</script>

<template>
  <div v-if="pick.job" class="pk-bar" data-testid="pick-bar">
    <ul v-if="open && pick.picked.length" class="pk-list" data-testid="pick-list">
      <li v-for="p in pick.picked" :key="p.key"><span>{{ p.name }}</span><button type="button" class="trpg-icon-btn" :aria-label="`去掉 ${p.name}`" @click="pick.drop(p.key)"><Icon name="x" :size="12" /></button></li>
    </ul>
    <slot name="more" />
    <p v-if="pick.lost" class="pk-bad" role="alert" data-testid="pick-lost">{{ pick.lost }}</p>
    <p v-else-if="pick.error" class="pk-bad" role="alert" data-testid="pick-error">{{ pick.error }}</p>
    <p v-else-if="pick.note" class="pk-note" role="status">{{ pick.note }}</p>
    <div class="pk-row">
      <span class="pk-title">{{ pick.job.title }}</span>
      <button v-if="pick.picked.length" type="button" class="pk-n" :aria-expanded="open" data-testid="pick-count" @click="open = !open">{{ word }} {{ pick.picked.length }}<Icon :name="open ? 'caret-up' : 'caret-down'" :size="12" /></button>
      <span v-else class="pk-n0">{{ word }} 0</span>
      <slot name="act" />
      <span class="pk-gap" />
      <button type="button" class="trpg-btn" data-testid="pick-cancel" @click="pick.cancel()">取消</button>
      <button type="button" class="trpg-btn trpg-btn--primary" :disabled="!pick.ready" :aria-busy="pick.busy || undefined" data-testid="pick-done" @click="emit('finish')">{{ pick.job.done }}</button>
    </div>
  </div>
</template>
