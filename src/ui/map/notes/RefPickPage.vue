<script setup lang="ts">
// [🔗@引用]（骨架 §7.8.1：统一搜索 库内容 / 人物 / 地图与实体 / 其他笔记）：来源按登记表（registry.ts），体系没装的来源不出现。
// 按来源分组列结果；点一条 = 交回作者写法的标签，编辑器插进光标处。
import { onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { refSources, type RefItem } from './registry'

const props = defineProps<{ onAnswer: (v: string | null) => void }>()
const q = ref('')
const groups = shallowRef<{ id: string; label: string; items: RefItem[]; error?: string }[]>([])
const busy = ref(false)
let seq = 0
let timer: ReturnType<typeof setTimeout> | undefined
async function run(): Promise<void> {
  const mine = ++seq
  busy.value = true
  const out = await Promise.all(refSources.value.map(async (s) => {
    try { return { id: s.id, label: s.label, items: (await s.search(q.value.trim())).slice(0, 60) } }
    catch (e) { console.error('[trpg-assistant] 引用搜索失败', s.id, e); return { id: s.id, label: s.label, items: [], error: e instanceof Error ? e.message : String(e) } }
  }))
  if (mine !== seq) return
  groups.value = out.filter((g) => g.items.length || g.error)
  busy.value = false
}
watch(q, () => { clearTimeout(timer); timer = setTimeout(() => void run(), 150) }, { immediate: true })
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="trpg-confirm" data-testid="note-ref-page">
    <input v-model="q" class="map-input" type="search" placeholder="搜地图、地图上的东西、笔记、人物、库内容…" aria-label="搜要引用的东西" data-autofocus data-testid="note-ref-search">
    <div class="trpg-confirm__scroll map-note-pick">
      <section v-for="g in groups" :key="g.id" class="map-note-pick__group">
        <h4>{{ g.label }}</h4>
        <p v-if="g.error" class="trpg-field__err">{{ g.error }}</p>
        <button v-for="it in g.items" :key="it.key" class="map-note-pick__row" type="button" data-testid="note-ref-row" @click="props.onAnswer(it.tag)">
          <span>{{ it.label }}</span><small v-if="it.badge">{{ it.badge }}</small>
        </button>
      </section>
      <p v-if="!busy && !groups.length" class="map-empty">{{ q.trim() ? '没有找到' : '输入名字开始搜' }}</p>
    </div>
    <div class="trpg-confirm__actions"><button class="trpg-btn" type="button" @click="onAnswer(null)">取消</button></div>
  </div>
</template>
