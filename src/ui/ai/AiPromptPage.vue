<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'

/**
 * 完整提示词（驾驶员 12-11 加）：AI 中心「上下文内容」推进来的一页，看酒馆把所有提示词拼在一起的样子
 * （角色卡、世界书、聊天记录、本插件送的……按酒馆最终发给 AI 的顺序）。
 * 内容是酒馆最近一次预演或发送时拼好的消息原样（后端 ai.view.prompt）；本页「刷新」= 预演一次，不发送。
 * 含本插件内容的消息标出来，可只看这些。
 */
const ai = useAiStore()
const toast = useToastStore()
const prompt = computed(() => ai.view.prompt)
const onlyOurs = ref(false)
const open = ref(new Set<number>())
const rows = computed(() => (prompt.value?.messages ?? []).map((m, i) => ({ ...m, i })).filter((m) => !onlyOurs.value || m.ours))
const ROLE: Record<string, string> = { system: '系统', user: '用户', assistant: 'AI' }
const roleName = (r: string): string => ROLE[r] ?? (r || '未标角色')
const chars = computed(() => (prompt.value?.messages ?? []).reduce((n, m) => n + m.text.length, 0))
const oursCount = computed(() => (prompt.value?.messages ?? []).filter((m) => m.ours).length)
const time = (at: number): string => new Date(at).toLocaleTimeString('zh-CN', { hour12: false })
function flip(i: number): void {
  const next = new Set(open.value)
  if (next.has(i)) next.delete(i)
  else next.add(i)
  open.value = next
}
const allOpen = computed(() => rows.value.length > 0 && rows.value.every((m) => open.value.has(m.i)))
function flipAll(): void { open.value = allOpen.value ? new Set() : new Set(rows.value.map((m) => m.i)) }

const busy = ref(false)
async function refresh(): Promise<void> {
  busy.value = true
  try { await ai.preview() } catch (error) {
    console.warn('[trpg-assistant] 预演没成功', error)
    toast.error(`没刷新成：${error instanceof Error ? error.message : String(error)}`)
  } finally { busy.value = false }
}
async function copyAll(): Promise<void> {
  const text = (prompt.value?.messages ?? []).map((m) => `【${roleName(m.role)}】\n${m.text}`).join('\n\n')
  try {
    await navigator.clipboard.writeText(text)
    toast.success('已复制完整提示词')
  } catch (error) {
    console.warn('[trpg-assistant] 复制没成功', error)
    toast.error('没复制成：浏览器不让写剪贴板')
  }
}
// 还没有拼过（刚打开酒馆、没发过也没预演过）：进来先预演一次
onMounted(() => { if (!prompt.value) void refresh() })
</script>

<template>
  <div class="ai-panel" data-testid="ai-prompt-page">
    <div class="ai-ctx__head">
      <span class="ai-ctx__sum">酒馆拼好的完整提示词<template v-if="prompt"> · {{ prompt.messages.length }} 段 · {{ chars.toLocaleString() }} 字</template></span>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy" data-testid="ai-prompt-refresh" @click="refresh">
        <Icon :name="busy ? 'circle-notch' : 'arrow-clockwise'" :size="14" />{{ busy ? '预演中…' : '刷新' }}
      </button>
    </div>
    <p class="ai-sub">
      <template v-if="prompt">上次{{ prompt.dryRun ? '预演' : '发送' }}：{{ time(prompt.at) }} · 按酒馆发给 AI 的顺序；预演不发送、不写聊天记录</template>
      <template v-else-if="busy">正在让酒馆拼一次（不发送）…</template>
      <template v-else>还没有拼好的提示词：点「刷新」让酒馆预演一次（不发送）。只支持对话补全接口。</template>
    </p>
    <div v-if="prompt" class="ai-prompt__tools">
      <label class="ai-prompt__only"><input v-model="onlyOurs" type="checkbox" data-testid="ai-prompt-only-ours" />只看含本插件内容的（{{ oursCount }} 段）</label>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="flipAll">{{ allOpen ? '全部收起' : '全部展开' }}</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="copyAll"><Icon name="copy" :size="14" />复制全部</button>
    </div>
    <ol v-if="prompt" class="ai-prompt">
      <li v-for="m in rows" :key="m.i" class="ai-prompt__msg" :data-ours="m.ours ? 'true' : undefined" :data-testid="`ai-prompt-msg-${m.i}`">
        <button class="ai-prompt__head" type="button" :aria-expanded="open.has(m.i)" @click="flip(m.i)">
          <Icon :name="open.has(m.i) ? 'caret-down' : 'caret-right'" :size="14" />
          <span class="ai-prompt__no">#{{ m.i + 1 }}</span>
          <span class="ai-tag">{{ roleName(m.role) }}</span>
          <span v-if="m.ours" class="ai-tag" data-tone="primary">含本插件内容</span>
          <span class="ai-prompt__peek">{{ m.text.slice(0, 80) }}</span>
          <span class="ai-detail__tok">{{ m.text.length.toLocaleString() }} 字</span>
        </button>
        <pre v-if="open.has(m.i)" class="ai-ctx__text ai-prompt__text">{{ m.text }}</pre>
      </li>
    </ol>
  </div>
</template>
