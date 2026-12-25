<script setup lang="ts">
// 笔记里编辑器自己没有画法的块（要算出来的豁免值、施法列表、整张内嵌数据……）：交给资料阅读器同一套画法；资料库没装、画不出时把里面的字全写出来。
import { computed, ref, shallowRef, watch } from 'vue'
import type { AuthorMarkup } from '../../../library/runtime/frame/author-markup'
import { useAppStore } from '../../../stores/app'
import { useLibViewStore } from '../../../stores/libview'
import AuthorFragment from '../../libview/author-fragment'
import { useNotesUi } from './use-notes'

const props = defineProps<{ data: Record<string, unknown>; text: string }>()
const app = useAppStore(), lib = useLibViewStore()
useNotesUi().needLib()
const markup = shallowRef<AuthorMarkup | null>(null)
const codeSet = computed(() => lib.campaignLib?.codeSet ?? '')
const failed = ref(false)
let seq = 0
watch(() => [JSON.stringify(props.data), codeSet.value, app.svc().backend.library.service.generation] as const, async ([json, set]) => {
  const mine = ++seq
  if (!set) return
  try {
    const t = await (await app.svc().backend.library.service.frameOf(set)).call('renderContent', JSON.parse(json))
    if (mine !== seq) return
    markup.value = t.html ? t : null; failed.value = !t.html
  } catch (e) { console.warn('[trpg-assistant] 笔记里这一块没能按资料画法显示', e); if (mine === seq) { markup.value = null; failed.value = true } }
}, { immediate: true })
</script>

<template>
  <AuthorFragment v-if="markup" :markup="markup" :code-set="codeSet" data-testid="note-rendered" />
  <span v-else class="nw-raw__text" :data-failed="failed || undefined">{{ text || '（里面没有字）' }}</span>
</template>
