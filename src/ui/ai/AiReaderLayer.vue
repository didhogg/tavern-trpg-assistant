<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { readerBlockIds, type BookId } from '../../ai/books'
import { headingKey } from '../../library/reader-content'
import { useAiStore } from '../../stores/ai'
import AiEye from './AiEye.vue'

/**
 * 阅读器正文上的 AI 层（执行文档 §6.7 入口 A，T7）：叠在正文上，不改正文渲染。
 *   章标题右边 = 整章的眼睛；每个小节标题右边 = 这一节的眼睛；
 *   已开的小节左边一条 2px 色条（红棕 常驻 / 森绿 提到才送 / 琥珀 只给标题 / 没有 = 不送），从这一节标题画到下一节标题。
 * 小节编号由后端 readerBlockIds 给（和送达同一套拆法）；正文里的标题按「标题文字 + 第几个同名」对上，界面不拼编号。
 */
const props = defineProps<{ book: BookId; chapter: number; entry: unknown; chapterName: string; host: HTMLElement | null }>()
const ai = useAiStore()

const ids = computed(() => readerBlockIds(props.book, props.chapter, props.entry))
interface Mark { id: string; name: string; top: number; height: number; eyeTop: number }
const marks = shallowRef<Mark[]>([])
const chapterTop = ref<number | null>(null)
const introBar = shallowRef<{ top: number; height: number } | null>(null)

/** 量一次正文里各标题的位置（正文换章、窗口变宽窄、图片加载后都会重量）。 */
function measure(): void {
  const host = props.host
  if (!host) { marks.value = []; chapterTop.value = null; introBar.value = null; return }
  const base = host.getBoundingClientRect().top
  const heads = [...host.querySelectorAll<HTMLElement>('[data-reader-heading]')]
  const name = (props.entry as { name?: unknown } | null)?.name
  // 第一个标题是章本身（整章外壳带名字时）
  const root = heads.length && typeof name === 'string' && headingKey(heads[0].dataset.readerHeading ?? '') === headingKey(name) ? heads.shift()! : null
  const topOf = (el: HTMLElement): number => el.getBoundingClientRect().top - base
  chapterTop.value = root ? topOf(root) : null
  const seen = new Map<string, number>()
  const found: Array<{ id: string; name: string; el: HTMLElement }> = []
  for (const el of heads) {
    const key = headingKey(el.dataset.readerHeading ?? '')
    const index = seen.get(key) ?? 0
    seen.set(key, index + 1)
    const s = ids.value.sections.find((x) => x.key === key && x.index === index)
    if (s) found.push({ id: s.id, name: s.name, el })
  }
  const end = host.scrollHeight
  marks.value = found.map((f, i) => {
    const top = topOf(f.el)
    const next = i + 1 < found.length ? topOf(found[i + 1].el) : end
    return { id: f.id, name: f.name, top, height: Math.max(0, next - top), eyeTop: top + Math.max(0, (f.el.offsetHeight - 28) / 2) }
  })
  const introStart = root ? topOf(root) + root.offsetHeight : 0
  const introEnd = found.length ? topOf(found[0].el) : end
  introBar.value = ids.value.intro && introEnd > introStart ? { top: introStart, height: introEnd - introStart } : null
}

let ro: ResizeObserver | null = null
async function remeasure(): Promise<void> { await nextTick(); measure() }
onMounted(() => {
  void remeasure()
  ro = new ResizeObserver(() => measure())
  watch(() => props.host, (h, old) => { if (old) ro?.unobserve(old); if (h) ro?.observe(h); void remeasure() }, { immediate: true })
})
watch(() => [props.chapter, props.entry], () => void remeasure())
onBeforeUnmount(() => ro?.disconnect())

/** 色条只在总开关开着时画；颜色看这一块现在的送法（还没进树的书按开关表里的手改）。 */
const tone = (id: string): string | null => {
  if (!ai.view.enabled) return null
  const n = ai.look(id)
  const m = n && 'mode' in n ? n.mode : null
  return m === 'constant' || m === 'mention' || m === 'names' ? m : null
}
</script>

<template>
  <div class="ai-rlayer" aria-hidden="false">
    <template v-for="m in marks" :key="m.id">
      <span v-if="tone(m.id)" class="ai-rbar" :data-mode="tone(m.id)" :style="{ top: `${m.top}px`, height: `${m.height}px` }" />
      <span class="ai-rlayer__eye" :style="{ top: `${m.eyeTop}px` }" :data-testid="`ai-reader-eye-${m.id}`"><AiEye :target="m.id" :name="`${chapterName} › ${m.name}`" /></span>
    </template>
    <span v-if="introBar && ids.intro && tone(ids.intro)" class="ai-rbar" :data-mode="tone(ids.intro)" :style="{ top: `${introBar.top}px`, height: `${introBar.height}px` }" />
    <span class="ai-rlayer__eye" :style="{ top: `${chapterTop ?? 0}px` }" data-testid="ai-reader-chapter-eye"><AiEye :target="ids.chapter" :name="chapterName" /></span>
  </div>
</template>
