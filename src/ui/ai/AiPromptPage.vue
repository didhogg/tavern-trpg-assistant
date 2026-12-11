<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'

/**
 * 本插件提示词（驾驶员 12-11）：AI 中心「上下文内容」推进来的一页，把本插件这一轮真正送进提示词的文字
 * 按送进去的先后首尾接成一整篇纯文字给人看。只有本插件自己的原文；角色卡、世界书、别的插件一概不显示。
 * 内容和合计都是后端给的（ai.view.sent，token 与上下文面板同一份计数）；本页「刷新」= 预演一次，不发送。
 */
const ai = useAiStore()
const toast = useToastStore()
const sent = computed(() => ai.view.sent)
const time = (at: number): string => new Date(at).toLocaleTimeString('zh-CN', { hour12: false })

const busy = ref(false)
async function refresh(): Promise<void> {
  busy.value = true
  try { await ai.preview() } catch (error) {
    console.warn('[trpg-assistant] 预演没成功', error)
    toast.error(`没刷新成：${error instanceof Error ? error.message : String(error)}`)
  } finally { busy.value = false }
}
async function copyAll(): Promise<void> {
  try {
    await navigator.clipboard.writeText(sent.value?.text ?? '')
    toast.success('已复制本插件提示词')
  } catch (error) {
    console.warn('[trpg-assistant] 复制没成功', error)
    toast.error('没复制成：浏览器不让写剪贴板')
  }
}
// 还没预演 / 发送过：进来先预演一次
onMounted(() => { if (!sent.value) void refresh() })
</script>

<template>
  <div class="ai-panel" data-testid="ai-prompt-page">
    <div class="ai-ctx__head">
      <span class="ai-ctx__sum" data-testid="ai-prompt-sum">本插件提示词<template v-if="sent"> · 合计 ≈ {{ sent.tokens === null ? '数 token 中…' : `${sent.tokens.toLocaleString()} tok` }}</template></span>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy" data-testid="ai-prompt-refresh" @click="refresh">
        <Icon :name="busy ? 'circle-notch' : 'arrow-clockwise'" :size="14" />{{ busy ? '预演中…' : '刷新' }}
      </button>
      <button v-if="sent?.pieces.length" class="trpg-btn trpg-btn--small" type="button" data-testid="ai-prompt-copy" @click="copyAll"><Icon name="copy" :size="14" />复制全部</button>
    </div>
    <p class="ai-sub">
      <template v-if="sent">上次{{ sent.dryRun ? '预演' : '发送' }}：{{ time(sent.at) }} · 只含本插件送进去的文字，按送进去的先后接在一起<template v-if="sent.missing.length">；另有 {{ sent.missing.length }} 段本该送、但没在提示词里找到</template></template>
      <template v-else-if="busy">正在让酒馆预演一次（不发送）…</template>
      <template v-else>还没有记录：点「刷新」让酒馆预演一次（不发送）。只支持对话补全接口。</template>
    </p>
    <pre v-if="sent?.pieces.length" class="ai-ctx__text ai-prompt" data-testid="ai-prompt-text">{{ sent.text }}</pre>
    <p v-else-if="sent" class="ai-sub">这一轮本插件没有送任何文字。</p>
  </div>
</template>
