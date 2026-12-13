<script setup lang="ts">
// FVTT 日志页的 HTML 正文（7b ⑩）：交结算小窗——先官方 cleanHTML 清掉脚本，再官方 enrichHTML 认 @UUID / [[/r]] 等（stores/map.ts enrichNoteHtml）。
//   出来之前先显示纯文字，结算小窗出错也退回纯文字（不吞错：控制台留原文）。
import { ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'

const props = defineProps<{ html: string }>()
const map = useMapStore()
const out = ref<string | null>(null)
const plain = (h: string) => h.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
let seq = 0
watch(() => props.html, async (h) => {
  const mine = ++seq
  out.value = null
  try { const r = await map.enrichNoteHtml(h); if (mine === seq) out.value = r } catch (e) { console.error('[trpg-assistant] FVTT 日志正文显示失败', e) }
}, { immediate: true })
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- 已交官方 cleanHTML 清过（结算小窗 mapEnrich） -->
  <div v-if="out !== null" class="map-note-html" data-testid="note-fvtt-html" v-html="out" />
  <p v-else class="map-note-item__html">{{ plain(html) }}</p>
</template>
