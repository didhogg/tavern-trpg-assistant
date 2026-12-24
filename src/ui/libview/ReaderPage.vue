<script setup lang="ts">
import ErrorBanner from './ErrorBanner.vue'
import { computed, nextTick, onMounted, ref, shallowRef } from 'vue'
import { getSource } from '../../library/sources'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useReaderPositionStore } from '../../stores/reader-position'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import { useToastStore } from '../../stores/toast'
import { corpusExportTarget } from './corpus-export'
import { useLibraryExport } from './export-menu'
import EntryBody from './EntryBody.vue'
import ReinstallBlock from './ReinstallBlock.vue'
import ReaderMaps from './ReaderMaps.vue'
import { ownerByCorpus, ownerFromOpenPack } from './reinstall'
import { findPart, headingKey, headingText, readerChapters, type ReaderHeading } from '../../library/reader-content'
import type { ReaderPart, ReaderTarget } from './open'
import AiEye from '../ai/AiEye.vue'
import AiReaderLayer from '../ai/AiReaderLayer.vue'
import { useAiStore } from '../../stores/ai'
import { bookNodeId, readerBlockIds, type ReaderBlockIds } from '../../ai/books'

/** 书 / 冒险阅读器（U9h）：弹窗里的一页。章节目录宽屏在左侧、窄屏是点【目录】展开的列表；正文用和条目同一套渲染器。冒险没下载时先下载。 */
const props = defineProps<ReaderTarget & { readerKey?: string }>()
const app = useAppStore()
const modal = useModalStore()
const readerPos = useReaderPositionStore()

type State = { kind: 'loading' } | { kind: 'ok'; chapters: ReturnType<typeof readerChapters> } | { kind: 'missing'; message: string | null } | { kind: 'error'; message: string }
type GoOptions = { closeToc?: boolean; scrollTop?: number; headingIndex?: number | null; smooth?: boolean }
const state = shallowRef<State>({ kind: 'loading' })
const cur = ref(0)
const tocOpen = ref(false)
/** 目录里展开了小节的那一章（null = 全收起）。再点同一章收起，正文不动（驾驶员 2026-11-12）。 */
const expanded = ref<number | null>(0)
const body = ref<HTMLElement | null>(null)
const selected = ref<ReaderPart | null>(null)
const currentHeading = ref<number | null>(null)
const unavailable = ref('')
const codeSet = computed(() => getSource(props.set).codeSet)

/** 窄屏目录是单独一页：点章节后回正文；宽屏目录留在左边。 */
const narrow = (): boolean => window.matchMedia('(max-width: 480px)').matches

async function load(): Promise<void> {
  state.value = { kind: 'loading' }
  try {
    const library = app.svc().backend.library
    // 规则速查等文档（documents）与书同一个阅读页：章节 → 小节
    let data: unknown[] | undefined
    let meta: { name?: string; contents?: Parameters<typeof readerChapters>[1] } | undefined
    if (props.prop === 'document') data = (await library.documents.get(getSource(props.set), props.id)).data
    else {
      const corpus = await library.service.corpus(props.set, props.prop, props.id) as Record<string, { data?: unknown[]; name?: string; contents?: Parameters<typeof readerChapters>[1] } | undefined>
      data = corpus[`${props.prop}Data`]?.data
      meta = corpus[props.prop]
    }
    if (!Array.isArray(data)) { state.value = { kind: 'error', message: '这本书没有正文' }; return }
    if (meta?.name && props.readerKey) modal.setTitle(props.readerKey, meta.name)
    state.value = { kind: 'ok', chapters: readerChapters(data, meta?.contents) }
    // 只有换语言 / 带章节链接时由 part 指定位置；普通重新打开仍从第一章开始（不把上次阅读位置当成本次入口）。
    const hit = props.part?.id ? findPart(state.value.chapters, props.part.id) : null
    const start = hit ? { chapter: hit.chapter, section: null, headingIndex: hit.heading } as ReaderPart : props.part?.chapter != null ? props.part : undefined
    tocOpen.value = start?.tocOpen ?? false
    await go(start?.chapter ?? 0, start?.section ?? null, start?.ixNamedSection ?? null, { scrollTop: start?.scrollTop, headingIndex: start?.headingIndex, closeToc: false })
    if (props.part?.id && !hit) unavailable.value = '这本书里找不到那一节了。'
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    // 读不出正文：能找到它属于书架上的哪本书 / 冒险 / 包，就给【下载 / 重新下载】（P5-5 §11.2），不显示错误 + 重试
    if (owner.value) { console.warn('[trpg-assistant] 读不出正文，给重新下载', message); state.value = { kind: 'missing', message } }
    else { console.error('[trpg-assistant] 读取书失败', e); state.value = { kind: 'error', message } }
  }
}
onMounted(() => void load())

// 这本书属于书架上的哪一行（官方按书号；自制按包里带的正文；都没有时看栈底打开的包）
const owner = computed(() => ownerByCorpus(props.set, props.prop, props.id) ?? ownerFromOpenPack(props.readerKey))
// 页头 ⋯ → 导出这本书（P7-7 ⑥，和别的条目详情的「导出这个条目」同一个出口；规则速查文档没有导出）
const toast = useToastStore()
const { menu: exportItem, run: exportJson } = useLibraryExport('导出这本书')
const menuItems = computed(() => (props.prop === 'document' ? [] : [exportItem.value]))
async function onMenu(key: string): Promise<void> {
  if (key !== 'export') return
  const target = await corpusExportTarget(app.svc(), { set: props.set, prop: props.prop, id: props.id, ...(owner.value?.pack?.docIdLocal ? { docIdLocal: owner.value.pack.docIdLocal } : {}) })
  if (!target) { toast.error('找不到这本书的编号，请从书架重新打开'); return }
  await exportJson(target, props.name)
}
const chapters = computed(() => (state.value.kind === 'ok' ? state.value.chapters : []))

function remember(): void {
  const pane = body.value
  if (!pane || !props.readerKey || state.value.kind !== 'ok') return
  readerPos.save(props.readerKey, {
    chapter: cur.value,
    section: selected.value?.section ?? null,
    ixNamedSection: selected.value?.ixNamedSection ?? null,
    headingIndex: currentHeading.value,
    tocOpen: tocOpen.value,
    scrollTop: pane.scrollTop,
  })
}

async function go(i: number, section?: string | null, index?: number | null, opts: GoOptions = {}): Promise<void> {
  if (!chapters.value.length) return
  const validChapter = Number.isInteger(i) && i >= 0 && i < chapters.value.length
  cur.value = validChapter ? i : 0
  selected.value = { chapter: cur.value, section: section ?? null, ixNamedSection: index ?? 0 }
  unavailable.value = validChapter ? '' : '这本资料里找不到链接指向的章节。'
  if (opts.closeToc) tocOpen.value = false
  expanded.value = cur.value
  await nextTick()
  const pane = body.value
  if (!pane) return
  pane.querySelector('[data-reader-current]')?.removeAttribute('data-reader-current')
  // 同一章里点小节：正文从当前位置平滑滑过去；换章：从章首开始
  const smooth = !!opts.smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!smooth) pane.scrollTop = 0
  const headings = [...pane.querySelectorAll<HTMLElement>('[data-reader-heading]')]
  // 点击小节用名字 + 同名序号；换语言时用标题顺序，避免「装备」找不到「Equipment」。
  const target = section
    ? headings.filter((el) => headingKey(el.dataset.readerHeading ?? '') === headingKey(section))[index ?? 0]
    : opts.headingIndex != null ? headings[opts.headingIndex] : undefined
  if (!validChapter || (!section && opts.headingIndex == null)) {
    currentHeading.value = null
    selected.value = { chapter: cur.value, section: null, ixNamedSection: null }
    if (opts.scrollTop != null) pane.scrollTop = opts.scrollTop
    remember()
    return
  }
  if (!target) {
    currentHeading.value = null
    if (section) unavailable.value = `这一章里找不到「${section}」。`
    remember()
    return
  }
  currentHeading.value = headings.indexOf(target)
  const targetName = target.dataset.readerHeading ?? null
  selected.value = { chapter: cur.value, section: targetName, ixNamedSection: section ? index ?? 0 : null }
  target.setAttribute('data-reader-current', '')
  const top = target.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop
  if (smooth) pane.scrollTo({ top, behavior: 'smooth' })
  else pane.scrollTop = top
  if (opts.scrollTop != null) pane.scrollTop = opts.scrollTop
  target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
  remember()
}

// ───────── AI 可见性（P11-1 T7，执行文档 §6.7 入口 A）：书 / 章 / 小节的眼睛与编号都来自后端 ai/books.ts ─────────
const ai = useAiStore()
const aiBook = computed(() => ({ set: props.set, prop: props.prop, id: props.id }))
const aiBookId = computed(() => bookNodeId(aiBook.value))
const dbody = ref<HTMLElement | null>(null)
/** 每章的块编号留着（正文重读 / 换语言时跟着清空）。 */
const blockIdCache = computed(() => { void chapters.value; return new Map<number, ReaderBlockIds>() })
/** 第 i 章的块编号（和送达同一套拆法）。 */
function aiIds(i: number): ReaderBlockIds {
  let hit = blockIdCache.value.get(i)
  if (!hit) { hit = readerBlockIds(aiBook.value, i, chapters.value[i]?.entry); blockIdCache.value.set(i, hit) }
  return hit
}
/** 目录里一个小节对应的块编号（标题文字 + 第几个同名）；对不上 = null（不显示眼睛）。 */
const aiSectionId = (i: number, h: ReaderHeading): string | null => aiIds(i).sections.find((s) => s.key === headingKey(h.name) && s.index === h.index)?.id ?? null
/** 眼睛亮着（有送）：目录里没开的平时不显示眼睛，悬停才出现；「只看 AI 已开」按它筛。 */
const aiOn = (id: string | null): boolean => !!id && ai.view.enabled && ai.shownOf(id)
const aiOnly = ref(false)
const tocChapters = computed(() => chapters.value.map((c, i) => ({ c, i })).filter(({ i }) => !aiOnly.value || aiOn(aiIds(i).chapter)))
const tocHeadings = (i: number) => chapters.value[i].headings.map((h, j) => ({ h, j, id: aiSectionId(i, h) })).filter((x) => !aiOnly.value || aiOn(x.id))
/** 页头「AI 3 节」：这本书现在送出去的块数（后端按送法计数）。 */
const aiCount = computed(() => {
  const n = ai.view.enabled ? ai.view.nodes.find((x) => x.id === aiBookId.value) : undefined
  return n ? n.byMode.constant.n + n.byMode.mention.n + n.byMode.names.n : 0
})
const aiShown = computed(() => ai.view.at !== null)

function toggleToc(): void { tocOpen.value = !tocOpen.value; remember() }
/** 点章节名：第一次 = 跳到章首并展开小节；再点同一章 = 收起，正文停在原处。 */
function openChapter(i: number): void {
  if (i === cur.value && expanded.value === i && !narrow()) { expanded.value = null; return }
  void go(i, null, null, { closeToc: narrow() })
}
function openSection(i: number, j: number, h: ReaderHeading): void { void go(i, h.name, h.index, { headingIndex: j, closeToc: narrow(), smooth: i === cur.value }) }
</script>

<template>
  <div class="lib-mbody" data-testid="reader-page">
    <div v-if="state.kind === 'loading'" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div>
    <ReinstallBlock v-else-if="state.kind === 'missing' && owner" :owner="owner" :title="owner.downloaded ? '这本的正文读不出来' : `这个${owner.kind === 'adventure' ? '冒险' : ''}的正文还没下载`" :detail="state.message" @done="load" />
    <template v-else-if="state.kind === 'error'">
      <ErrorBanner :text="`这本书没读出来：${state.message}`" what="读取这本书" :actions="[{ label: '重试', run: load }]" />
      <div class="lib-state"><h3>这本书暂时读不出来</h3><p class="lib-muted">点顶部提示里的【重试】再读一次。</p></div>
    </template>
    <template v-else>
      <div class="lib-rbar">
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="reader-toc" :aria-expanded="tocOpen" @click="toggleToc"><Icon name="list-bullets" :size="14" />目录</button>
        <b class="lib-name">{{ chapters[cur]?.name }}</b>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="cur === 0" @click="go(cur - 1)">上一章</button>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="cur >= chapters.length - 1" @click="go(cur + 1)">下一章</button>
        <ReaderMaps v-if="prop !== 'document'" :id="id" :set="set" :prop="prop" :name="name" :chapter="cur" :narrow="narrow()" @area="(ch: number, section: string | null) => go(ch, section, 0, { smooth: true })" />
        <span v-if="aiShown" class="lib-rbar__ai"><span v-if="aiCount" data-testid="reader-ai-count">AI {{ aiCount }} 节</span><AiEye :target="aiBookId" :name="`《${name}》`" /></span>
        <MoreMenu v-if="menuItems.length" :label="name" :items="menuItems" data-testid="reader-more" @select="onMenu" />
      </div>
      <div class="lib-read" :data-toc="tocOpen">
        <aside v-if="tocOpen" class="lib-toc" data-testid="reader-toc-list">
          <label v-if="aiShown && ai.view.enabled" class="lib-toc__ai-only"><input v-model="aiOnly" type="checkbox" data-testid="reader-ai-only" />只看 AI 已开</label>
          <p v-if="aiOnly && !tocChapters.length" class="lib-muted lib-toc__empty">这本书还没有给 AI 的章节</p>
          <template v-for="{ c, i } in tocChapters" :key="i">
            <div class="lib-toc__row" :data-ai-on="aiOn(aiIds(i).chapter)">
              <button
                type="button" class="lib-toc__chapter"
                :aria-expanded="c.headings.length ? i === expanded || aiOnly : undefined" :aria-current="i === cur && !selected?.section"
                @click="openChapter(i)"
              >
                <Icon v-if="c.headings.length" class="lib-toc__caret" name="caret-right" :size="12" />
                <span>{{ c.name }}</span>
              </button>
              <span class="lib-toc__ai"><AiEye :target="aiIds(i).chapter" :name="c.name" /></span>
            </div>
            <Transition name="lib-toc-drop">
              <div v-if="(i === expanded || aiOnly) && c.headings.length" class="lib-toc__sections">
                <div class="lib-toc__inner">
                  <div v-for="{ h, j, id } in tocHeadings(i)" :key="j" class="lib-toc__row" :data-ai-on="aiOn(id)">
                    <button
                      type="button" class="lib-toc__section" :data-depth="h.depth > 0"
                      :aria-current="!!selected?.section && headingKey(selected.section) === headingKey(h.name) && selected.ixNamedSection === h.index"
                      @click="openSection(i, j, h)"
                    >
                      {{ headingText(h.name) }}
                    </button>
                    <span v-if="id" class="lib-toc__ai"><AiEye :target="id" :name="`${c.name} › ${headingText(h.name)}`" /></span>
                  </div>
                </div>
              </div>
            </Transition>
          </template>
        </aside>
        <main ref="body" class="lib-mscroll" data-testid="reader-body" @scroll="remember">
          <div ref="dbody" class="lib-dbody" :data-ai-eyes="aiShown ? 'true' : undefined">
            <p v-if="unavailable" class="lib-banner lib-banner--warn">{{ unavailable }}</p>
            <EntryBody :key="cur" :block="chapters[cur]?.entry" :code-set="codeSet" />
            <AiReaderLayer v-if="aiShown && chapters[cur]" :book="aiBook" :chapter="cur" :entry="chapters[cur].entry" :chapter-name="chapters[cur].name" :host="dbody" />
          </div>
        </main>
      </div>
    </template>
  </div>
</template>
