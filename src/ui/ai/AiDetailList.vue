<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { AiViewBlock, AiViewNode } from '../../ai/view'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import { useCategoryNames } from '../libview/useCategoryNames'
import AiEye from './AiEye.vue'
import { modKey, touchFirst } from './eye-panel'
import { useAiPrefs } from './prefs'
import { bookOf, isBookId } from '../../ai/books'
import { openBookManager, openBookPicker } from './center'

/**
 * 面板 1 · 第 3 段：具体条目明细（执行文档 §6.5）。
 *   一组 = 树上直接管着具体东西的分组（队伍、NPC、敌人、存档池的某个作者类别、某本书……），组头一颗眼睛管整组；
 *   组里每个人 / 每本书的章 = 一行（眼睛、token、有手改时 ↺），这个人的各块 = 行下一排小眼睛；直接挂在组下的块（资料、名单）= 一行。
 * 搜索与筛选只决定显示哪些行，不改任何设置。开着的库可能上千条：每组先显示 100 行，可再加。
 */
const props = defineProps<{ filter: string }>()
const emit = defineEmits<{ 'update:filter': [v: string] }>()
const ai = useAiStore()
const toast = useToastStore()
const prefs = useAiPrefs()
const catName = useCategoryNames()
const view = computed(() => ai.view)
const PAGE = 100

const FILTERS: Array<{ id: string; label: string; test: (b: AiViewBlock) => boolean }> = [
  { id: 'all', label: '全部', test: () => true },
  { id: 'constant', label: '常驻', test: (b) => b.mode === 'constant' },
  { id: 'mention', label: '提到才送', test: (b) => b.mode === 'mention' },
  { id: 'names', label: '只给名字', test: (b) => b.mode === 'names' },
  { id: 'overridden', label: '手改', test: (b) => b.overridden },
  { id: 'off', label: '不送', test: (b) => b.mode === 'off' },
]
const filterModel = computed({ get: () => props.filter, set: (v: string) => emit('update:filter', v) })
const counts = computed(() => Object.fromEntries(FILTERS.map((f) => [f.id, view.value.blocks.filter(f.test).length])))
const query = ref('')

const byId = computed(() => new Map(view.value.nodes.map((n) => [n.id, n])))
const blockById = computed(() => new Map(view.value.blocks.map((b) => [b.id, b])))
const kidsOf = computed(() => {
  const out = new Map<string, AiViewNode[]>()
  for (const n of view.value.nodes) {
    if (!n.parent) continue
    const list = out.get(n.parent)
    if (list) list.push(n)
    else out.set(n.parent, [n])
  }
  return out
})
const kids = (id: string): AiViewNode[] => kidsOf.value.get(id) ?? []
const isRule = (n: AiViewNode): boolean => n.kind === 'group' || n.kind === 'zone'
/** 名字：资料的作者类别节点存的是类别编号，经作者中文类名出口换成中文。 */
const nameOf = (n: AiViewNode): string => (n.parent === 'entry/save' || n.parent === 'entry/library' ? catName(n.label) : n.label)
const pathOf = (n: AiViewNode): string => {
  const parts: string[] = []
  for (let cur: AiViewNode | undefined = n; cur; cur = cur.parent ? byId.value.get(cur.parent) : undefined) parts.unshift(nameOf(cur))
  return parts.join(' · ')
}

/** 当前搜索 + 筛选下要显示的节点（命中的块 + 它们的上级）；null = 不筛，全显示。 */
const shown = computed<Set<string> | null>(() => {
  const f = FILTERS.find((x) => x.id === props.filter) ?? FILTERS[0]
  const q = query.value.trim().toLowerCase()
  if (f.id === 'all' && !q) return null
  const out = new Set<string>()
  for (const b of view.value.blocks) {
    if (!f.test(b)) continue
    const chain: string[] = []
    let hit = !q
    for (let cur: AiViewNode | undefined = byId.value.get(b.id); cur; cur = cur.parent ? byId.value.get(cur.parent) : undefined) {
      chain.push(cur.id)
      if (q && nameOf(cur).toLowerCase().includes(q)) hit = true
    }
    if (hit) chain.forEach((id) => out.add(id))
  }
  return out
})
const visible = (n: AiViewNode): boolean => !shown.value || shown.value.has(n.id)

/** 组 = 规则节点里直接管着具体东西（人、条目、书）的那些。 */
const groups = computed(() => view.value.nodes.filter((n) => isRule(n) && kids(n.id).some((k) => !isRule(k)) && visible(n)))
const open = ref(new Set<string>())
const limit = ref(new Map<string, number>())
watch(() => [props.filter, query.value], () => { limit.value = new Map() })
function flipOpen(id: string): void {
  const next = new Set(open.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  open.value = next
}
const isOpen = (id: string): boolean => open.value.has(id) || (!!shown.value && !!query.value.trim())
const rowsOf = (g: AiViewNode): AiViewNode[] => kids(g.id).filter((k) => !isRule(k) && visible(k))
const more = (g: AiViewNode): void => { limit.value = new Map(limit.value).set(g.id, (limit.value.get(g.id) ?? PAGE) + PAGE) }
const cap = (g: AiViewNode): number => limit.value.get(g.id) ?? PAGE
const personMeta = (n: AiViewNode): string => (n.triggered ? ` · 本轮触发 ${n.triggered}` : '')
/** 行名：库条目从资料库直接点亮时树上只有编号，有文字了就用文字的标题。 */
const rowName = (n: AiViewNode): string => {
  const t = n.id.startsWith('ref:') ? blockById.value.get(n.id)?.title?.replace(/^【|】$/g, '') : undefined
  return t || n.label
}
/** 书（书籍与冒险组下的一本）：行尾「按章 ▸」进书籍管理器。 */
const isBookRow = (n: AiViewNode): boolean => n.parent === 'book' && isBookId(n.id)
function manage(n: AiViewNode): void {
  const b = bookOf(n.id)
  if (b) openBookManager(b, n.label)
}
/** 还没有任何书给 AI 时，书籍与冒险组不存在：底下单独一行「+ 选择书籍…」。 */
const hasBookGroup = computed(() => view.value.nodes.some((n) => n.id === 'book'))
const tok = (n?: number): string => (n ? `~${n.toLocaleString()} tok` : '')

function reset(n: AiViewNode): void {
  try { ai.set(n.id, { reset: true }) } catch (error) {
    console.warn('[trpg-assistant] 清除手改没成功', error)
    toast.error(`没清成：${error instanceof Error ? error.message : String(error)}`)
  }
}
</script>

<template>
  <section class="ai-sec" aria-labelledby="ai-sec-detail">
    <h3 id="ai-sec-detail" class="ai-sec__title">具体条目明细</h3>
    <div v-if="!prefs.tipSeen" class="ai-tipbar" data-testid="ai-first-tip">
      <Icon name="lightbulb" :size="16" />
      <span>点眼睛：开 / 不送（再点回来恢复原来的送法）· {{ touchFirst() ? '长按' : `${modKey()}+点击或右键` }}：详细设置（送法、触发词）</span>
      <button class="trpg-icon-btn" type="button" aria-label="知道了，不再提示" @click="prefs.tipSeen = true"><Icon name="x" :size="14" /></button>
    </div>
    <div class="ai-filter">
      <label class="ai-search">
        <Icon name="magnifying-glass" :size="16" />
        <input v-model="query" class="trpg-input" type="search" placeholder="搜名字或条目…" aria-label="搜名字或条目" data-testid="ai-detail-search" />
      </label>
      <div class="ai-pills" role="radiogroup" aria-label="筛选">
        <button
          v-for="f in FILTERS"
          :key="f.id"
          class="trpg-pill ai-pill-filter"
          type="button"
          role="radio"
          :aria-checked="filterModel === f.id"
          :data-testid="`ai-filter-${f.id}`"
          @click="filterModel = f.id"
        >
{{ f.label }}<span class="ai-pill-filter__n">{{ counts[f.id] }}</span>
</button>
      </div>
    </div>
    <p v-if="!groups.length" class="trpg-empty">{{ shown ? '没有符合的条目' : '还没有可以给 AI 的东西' }}<button v-if="shown" class="trpg-btn trpg-btn--small" type="button" @click="query = ''; filterModel = 'all'">清除筛选</button></p>
    <ul class="ai-detail">
      <li v-for="g in groups" :key="g.id" class="ai-detail__group" :data-testid="`ai-group-${g.id}`">
        <div class="ai-detail__head">
          <button class="trpg-icon-btn" type="button" :aria-expanded="isOpen(g.id)" :aria-label="`${isOpen(g.id) ? '收起' : '展开'}${pathOf(g)}`" @click="flipOpen(g.id)">
            <Icon :name="isOpen(g.id) ? 'caret-down' : 'caret-right'" :size="14" />
          </button>
          <span class="ai-detail__name">{{ pathOf(g) }}<span class="ai-detail__count">（{{ rowsOf(g).length }}）</span><span v-if="g.triggered" class="ai-detail__hit"> · 本轮触发 {{ g.triggered }}</span></span>
          <span class="ai-detail__tok">{{ tok(g.tokens) }}</span>
          <button v-if="g.id === 'book'" class="trpg-btn trpg-btn--small" type="button" data-testid="ai-pick-book" @click="openBookPicker"><Icon name="plus" :size="14" />选择书籍…</button>
          <AiEye :target="g.id" :name="pathOf(g)" always />
        </div>
        <ul v-if="isOpen(g.id)" class="ai-detail__rows">
          <li v-for="n in rowsOf(g).slice(0, cap(g))" :key="n.id" class="ai-detail__row" :data-testid="`ai-row-${n.id}`">
            <div class="ai-detail__line">
              <span class="ai-detail__label">{{ rowName(n) }}<span v-if="n.kind === 'item'" class="ai-detail__sub">{{ personMeta(n) }}</span></span>
              <span class="ai-detail__tok">{{ n.kind === 'block' ? tok(blockById.get(n.id)?.tokens) : tok(n.tokens) }}</span>
              <button v-if="n.overridden && view.mode !== 'manual'" class="trpg-icon-btn" type="button" :aria-label="`清除${n.label}的手改`" @click="reset(n)"><Icon name="arrow-counter-clockwise" :size="14" /></button>
              <button v-if="isBookRow(n)" class="trpg-btn trpg-btn--small" type="button" :data-testid="`ai-manage-${n.id}`" @click="manage(n)">按章<Icon name="caret-right" :size="14" /></button>
              <AiEye :target="n.id" :name="rowName(n)" always />
            </div>
            <div v-if="n.kind === 'item'" class="ai-chips ai-chips--eyes">
              <template v-for="k in kids(n.id)" :key="k.id">
                <span v-if="k.kind === 'block' && visible(k)" class="ai-eyechip">
                  <span>{{ k.label }}</span>
                  <AiEye :target="k.id" :name="`${n.label}·${k.label}`" always />
                </span>
                <span v-else-if="k.kind === 'item' && visible(k)" class="ai-eyechip ai-eyechip--item">
                  <span>{{ k.label }}</span><span class="ai-detail__tok">{{ tok(k.tokens) }}</span>
                  <AiEye :target="k.id" :name="`${n.label}·${k.label}`" always />
                </span>
              </template>
            </div>
          </li>
          <li v-if="rowsOf(g).length > cap(g)" class="ai-detail__more">
            <button class="trpg-btn trpg-btn--small" type="button" @click="more(g)">再显示 {{ Math.min(PAGE, rowsOf(g).length - cap(g)) }} 条（共 {{ rowsOf(g).length }}）</button>
          </li>
        </ul>
      </li>
    </ul>
    <div v-if="!hasBookGroup && view.at !== null && !shown" class="ai-detail__head ai-detail__books">
      <span class="ai-detail__name">书籍与冒险<span class="ai-sub">（按章 / 小节给 AI）</span></span>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="ai-pick-book" @click="openBookPicker"><Icon name="plus" :size="14" />选择书籍…</button>
    </div>
  </section>
</template>
