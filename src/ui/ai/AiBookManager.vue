<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { bookNodeId, type BookId, type BookOutline } from '../../ai/books'
import type { AiSendMode } from '../../ai/settings'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import Segmented from '../kit/Segmented.vue'
import AiBlockKeys from './AiBlockKeys.vue'
import AiEye from './AiEye.vue'
import { setGuarded } from './book-confirm'
import { SEND_MODE } from './labels'
import { useAiPrefs } from './prefs'

/**
 * 书籍与章节管理（执行文档 §6.7 入口 B，T7）：AI 中心里推进来的一页（‹ 返回 AI 中心）。
 *   左栏 = 章 / 小节目录（勾选框 + 眼睛 + 每章「批▾」）；右栏 = 选中的那一章 / 一节：送法、约多少 token、触发词、送出去的纯文字。
 *   窄（管理器宽 ≤480）= 分步：先目录，点一节后右栏滑进来，顶部「‹ 目录」回去。
 * 章节、编号、原文、token 全部来自后端（ai.outline / ai.peek / ai.view）；和阅读器读写同一份开关。
 */
const props = defineProps<{ book: BookId; name: string }>()
const ai = useAiStore()
const toast = useToastStore()
const prefs = useAiPrefs()
const bookId = computed(() => bookNodeId(props.book))

const outline = shallowRef<BookOutline | null>(null)
const error = ref<string | null>(null)
async function load(): Promise<void> {
  error.value = null
  try { outline.value = await ai.outline(props.book) } catch (e) {
    console.warn('[trpg-assistant] 书籍管理：读不出章节', e)
    error.value = e instanceof Error ? e.message : String(e)
  }
}
onMounted(() => void load())

const shown = (id: string): boolean => ai.shownOf(id)
const query = ref('')
const onlyOn = ref(false)
const open = ref(new Set<number>([0]))
function flipOpen(i: number): void {
  const next = new Set(open.value)
  if (next.has(i)) next.delete(i)
  else next.add(i)
  open.value = next
}
const sectionName = (b: { nodeId: string; name: string }): string => (b.nodeId.endsWith('/_intro') ? '章首' : b.name)
const rows = computed(() => {
  const q = query.value.trim().toLowerCase()
  return (outline.value?.chapters ?? []).map((c, i) => {
    const chapterHit = !q || c.name.toLowerCase().includes(q)
    const blocks = c.blocks.filter((b) => (chapterHit || sectionName(b).toLowerCase().includes(q)) && (!onlyOn.value || shown(b.nodeId)))
    return { c, i, blocks, show: (chapterHit || blocks.length > 0) && (!onlyOn.value || blocks.length > 0) }
  }).filter((r) => r.show)
})
const onCount = computed(() => (outline.value?.chapters ?? []).reduce((n, c) => n + c.blocks.filter((b) => shown(b.nodeId)).length, 0))

/** 页头：这本书已选的（后端按送法计数）。 */
const summary = computed(() => ai.view.nodes.find((n) => n.id === bookId.value)?.byMode ?? null)
const tok = (n: number): string => (n ? ` ~${n.toLocaleString()}` : '')
/** 「常驻 1 节 ~420 · 提到才送 4 节 ~1,180 · 只给标题 1 节」，没有的那项不写。 */
const summaryParts = computed(() => {
  const s = summary.value
  if (!s) return []
  return [
    s.constant.n ? `常驻 ${s.constant.n} 节${tok(s.constant.tokens)}` : '',
    s.mention.n ? `提到才送 ${s.mention.n} 节${tok(s.mention.tokens)}` : '',
    s.names.n ? `只给标题 ${s.names.n} 节` : '',
  ].filter(Boolean)
})

const selected = ref<{ id: string; name: string; chapter: boolean } | null>(null)
const step = ref<'list' | 'detail'>('list')
function pick(id: string, name: string, chapter: boolean): void {
  selected.value = { id, name, chapter }
  step.value = 'detail'
}
watch(outline, (o) => {
  if (!o) return
  // 一进来先展开已经有给 AI 的那几章（一章都没有 = 展开第一章）
  const lit = o.chapters.flatMap((c, i) => (c.blocks.some((b) => shown(b.nodeId)) ? [i] : []))
  open.value = new Set(lit.length ? lit : [0])
  if (selected.value) return
  const first = o.chapters[0]?.blocks[0]
  if (first) selected.value = { id: first.nodeId, name: `${o.chapters[0].name} › ${sectionName(first)}`, chapter: false }
})

function fail(error: unknown): void {
  console.warn('[trpg-assistant] 书籍管理：没改成', error)
  toast.error(`没改成：${error instanceof Error ? error.message : String(error)}`)
}
/** 勾选框：勾上 = 点亮（上次的送法，没有就用本机偏好「点亮默认送法」；整章常驻超阈值先确认）；勾掉 = 不送。 */
const root = ref<HTMLElement | null>(null)
function tick(id: string, on: boolean, name: string): void {
  const anchor = root.value?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id)}"] .trpg-check`) ?? null
  const run = async (): Promise<void> => { await setGuarded(id, on ? ai.lightMode(id, prefs.defaultLit) : 'off', name, anchor) }
  run().catch(fail)
}
const mixed = (id: string): boolean => ai.look(id) !== null && (ai.look(id) as { check?: string }).check === 'mixed'

const BATCH = [
  { key: 'mention', label: '本章各小节都设为提到才送' },
  { key: 'names', label: '整章只给目录' },
  { key: 'off', label: '取消本章全部', danger: true },
]
function batchSet(chapterId: string, key: string): void {
  try { ai.set(chapterId, { mode: key as AiSendMode }) } catch (e) { fail(e) }
}

// 右栏
const modeOptions = (['constant', 'mention', 'names', 'off'] as const).map((m) => ({ value: m, label: m === 'names' ? '只给标题' : SEND_MODE[m].label }))
const selNode = computed(() => (selected.value ? ai.look(selected.value.id) : null))
const selMode = computed(() => (selNode.value?.mode && selNode.value.mode !== 'mixed' ? selNode.value.mode : selNode.value ? '' : 'off'))
const detailBox = ref<HTMLElement | null>(null)
function setMode(v: string | undefined): void {
  const s = selected.value
  if (!v || !s) return
  setGuarded(s.id, v as AiSendMode, s.name, detailBox.value?.querySelector<HTMLElement>('[role=radiogroup]') ?? null).catch(fail)
}
const peekState = shallowRef<{ id: string; title?: string; text?: string; tokens?: number | null; error?: string } | null>(null)
watch(selected, async (s) => {
  if (!s) { peekState.value = null; return }
  peekState.value = { id: s.id }
  try {
    const got = s.chapter ? { tokens: await ai.measure(s.id) } : await ai.peek(s.id)
    if (selected.value?.id === s.id) peekState.value = { id: s.id, ...got }
  } catch (e) {
    if (selected.value?.id === s.id) peekState.value = { id: s.id, error: e instanceof Error ? e.message : String(e) }
  }
}, { immediate: true })
/** token：一节 = 送达时数过的（有就用）或现估；一章 = 整章现估（不管各节送不送）。 */
const selTokens = computed(() => {
  const n = selNode.value
  const fromView = !selected.value?.chapter && n && 'tokens' in n ? n.tokens : undefined
  return fromView || (peekState.value?.tokens ?? null)
})

function clearBook(): void {
  try { ai.clearBook(bookId.value) } catch (e) { fail(e) }
}
</script>

<template>
  <div ref="root" class="ai-book" :data-step="step" data-testid="ai-book-manager">
    <div class="ai-book__bar">
      <span class="ai-book__sum">
        <template v-if="summaryParts.length">已选：{{ summaryParts.join(' · ') }}</template>
        <template v-else>这本书还没有给 AI 的章节</template>
      </span>
      <AiEye :target="bookId" :name="`《${name}》`" always />
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ai-book-clear" :disabled="!summary" @click="clearBook">清空本书</button>
    </div>
    <p v-if="error" class="trpg-empty">这本书的章节读不出来：{{ error }}<button class="trpg-btn trpg-btn--small" type="button" @click="load">重试</button></p>
    <div v-else-if="!outline" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div>
    <div v-else class="ai-book__cols">
      <nav class="ai-book__toc" aria-label="章节">
        <div class="ai-filter">
          <label class="ai-search">
            <Icon name="magnifying-glass" :size="16" />
            <input v-model="query" class="trpg-input" type="search" placeholder="搜章名或小节…" aria-label="搜章名或小节" data-testid="ai-book-search" />
          </label>
          <div class="ai-pills" role="radiogroup" aria-label="筛选">
            <button class="trpg-pill ai-pill-filter" type="button" role="radio" :aria-checked="!onlyOn" @click="onlyOn = false">全部</button>
            <button class="trpg-pill ai-pill-filter" type="button" role="radio" :aria-checked="onlyOn" data-testid="ai-book-only-on" @click="onlyOn = true">已对 AI 可见<span class="ai-pill-filter__n">{{ onCount }}</span></button>
          </div>
        </div>
        <p v-if="!rows.length" class="trpg-empty">{{ onlyOn ? '这本书还没有给 AI 的小节' : '没有符合的章节' }}</p>
        <ul class="ai-book__list">
          <li v-for="r in rows" :key="r.c.nodeId" class="ai-book__chapter" :data-testid="`ai-book-ch-${r.i}`">
            <div class="ai-book__row" :data-row="r.c.nodeId" :aria-current="selected?.id === r.c.nodeId ? 'true' : undefined">
              <button class="trpg-icon-btn" type="button" :aria-expanded="open.has(r.i) || !!query || onlyOn" :aria-label="`${open.has(r.i) ? '收起' : '展开'}${r.c.name}`" @click="flipOpen(r.i)">
                <Icon :name="open.has(r.i) || query || onlyOn ? 'caret-down' : 'caret-right'" :size="14" />
              </button>
              <Checkbox :model-value="shown(r.c.nodeId) && !mixed(r.c.nodeId)" :indeterminate="mixed(r.c.nodeId)" :label="r.c.name" @update:model-value="(v: boolean) => tick(r.c.nodeId, v, r.c.name)" />
              <button class="ai-book__name" type="button" @click="pick(r.c.nodeId, r.c.name, true)">{{ r.c.name }}</button>
              <AiEye :target="r.c.nodeId" :name="r.c.name" always />
              <MoreMenu :label="`${r.c.name} 批量`" :items="BATCH" text="批" :testid="`ai-book-batch-${r.i}`" @select="batchSet(r.c.nodeId, $event)" />
            </div>
            <ul v-if="open.has(r.i) || query || onlyOn" class="ai-book__sections">
              <li v-for="b in r.blocks" :key="b.nodeId" class="ai-book__row" :data-row="b.nodeId" :data-depth="b.depth > 1 ? 'true' : undefined" :aria-current="selected?.id === b.nodeId ? 'true' : undefined">
                <Checkbox :model-value="shown(b.nodeId)" :label="sectionName(b)" @update:model-value="(v: boolean) => tick(b.nodeId, v, `${r.c.name} › ${sectionName(b)}`)" />
                <button class="ai-book__name" type="button" :data-testid="`ai-book-sec-${b.nodeId}`" @click="pick(b.nodeId, `${r.c.name} › ${sectionName(b)}`, false)">{{ sectionName(b) }}</button>
                <AiEye :target="b.nodeId" :name="`${r.c.name} › ${sectionName(b)}`" always />
              </li>
            </ul>
          </li>
        </ul>
      </nav>
      <section ref="detailBox" class="ai-book__detail" aria-label="选中的章节" data-testid="ai-book-detail">
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet ai-book__back" type="button" @click="step = 'list'"><Icon name="caret-left" :size="14" />目录</button>
        <template v-if="selected">
          <h4 class="ai-book__title">{{ selected.name }}</h4>
          <Segmented :model-value="selMode" :options="modeOptions" label="AI 显示模式" @update:model-value="setMode" />
          <p v-if="selNode && selNode.mode === 'mixed'" class="ai-sub">这一章各小节送法不一样；点一个就整章改成它。</p>
          <p class="ai-sub">{{ selTokens ? `${selected.chapter ? '整章' : ''}约 ${selTokens.toLocaleString()} token` : peekState && 'tokens' in peekState && peekState.tokens === null ? '酒馆还没就绪，数不出 token' : '正在估算 token…' }}</p>
          <AiBlockKeys v-if="!selected.chapter" :id="selected.id" />
          <template v-if="!selected.chapter">
            <span class="ai-pop__label">送给 AI 的纯文字</span>
            <p v-if="peekState?.error" class="ai-sub">读不出原文：{{ peekState.error }}</p>
            <pre v-else-if="peekState?.text !== undefined" class="ai-ctx__text" data-testid="ai-book-text">{{ peekState.title }}
{{ peekState.text }}</pre>
            <p v-else class="ai-sub">读取中…</p>
          </template>
        </template>
        <p v-else class="trpg-empty">在左边点一章或一节，看它送给 AI 的样子。</p>
      </section>
    </div>
  </div>
</template>
