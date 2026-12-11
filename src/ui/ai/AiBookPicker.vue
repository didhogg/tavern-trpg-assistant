<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import type { BookChoice } from '../../ai/books'
import { useAiStore } from '../../stores/ai'
import Icon from '../kit/Icon.vue'
import { openBookManager } from './center'

/**
 * 「+ 选择书籍…」（T7，驾驶员 12-11 选的做法）：AI 中心里推进来的一页，列本战役开着的书与冒险（后端 ai.books），带搜索；
 * 点一本就进它的「书籍与章节管理」（替换这一页，返回直接回 AI 中心）。已有 AI 设置的书写「已开 N 节」。
 */
const ai = useAiStore()
const list = shallowRef<BookChoice[] | null>(null)
const error = ref<string | null>(null)
const query = ref('')
async function load(): Promise<void> {
  error.value = null
  try { list.value = await ai.books() } catch (e) {
    console.warn('[trpg-assistant] 选择书籍：读不出书单', e)
    error.value = e instanceof Error ? e.message : String(e)
  }
}
onMounted(() => void load())
const rows = computed(() => {
  const q = query.value.trim().toLowerCase()
  return (list.value ?? []).filter((b) => !q || b.name.toLowerCase().includes(q))
})
/** 已开几节（后端按送法计数）。 */
function onCount(nodeId: string): number {
  const n = ai.view.nodes.find((x) => x.id === nodeId)?.byMode
  return n ? n.constant.n + n.mention.n + n.names.n : 0
}
</script>

<template>
  <div class="ai-panel" data-testid="ai-book-picker">
    <p class="ai-sub">本战役开着的书与冒险。点一本，按章 / 小节决定给 AI 看哪些。</p>
    <label class="ai-search">
      <Icon name="magnifying-glass" :size="16" />
      <input v-model="query" class="trpg-input" type="search" placeholder="搜书名…" aria-label="搜书名" data-testid="ai-book-picker-search" />
    </label>
    <p v-if="error" class="trpg-empty">书单读不出来：{{ error }}<button class="trpg-btn trpg-btn--small" type="button" @click="load">重试</button></p>
    <div v-else-if="!list" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /></div>
    <p v-else-if="!rows.length" class="trpg-empty">{{ query ? '没有符合的书' : '本战役还没有开着的书或冒险（在资料库书架上打开）' }}</p>
    <ul v-else class="ai-book-pick">
      <li v-for="b in rows" :key="b.nodeId">
        <button class="ai-book-pick__row" type="button" :data-testid="`ai-book-pick-${b.nodeId}`" @click="openBookManager(b, b.name, true)">
          <span class="ai-book-pick__name">{{ b.name }}</span>
          <span class="trpg-badge">{{ b.prop === 'adventure' ? '冒险' : '书' }}</span>
          <span v-if="onCount(b.nodeId)" class="ai-sub">已开 {{ onCount(b.nodeId) }} 节</span>
          <Icon name="caret-right" :size="14" />
        </button>
      </li>
    </ul>
  </div>
</template>
