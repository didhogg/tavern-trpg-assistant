<script setup lang="ts">
import { computed, ref } from 'vue'
import type { AiBlockStatus, AiViewBlock } from '../../ai/view'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import AiEye from './AiEye.vue'
import { BLOCK_STATUS } from './labels'
import { openPromptPage } from './center'

/**
 * AI 中心 · 面板 2「上下文内容」（执行文档 §6.5，D10）：只看本插件送的。
 *   占比条（常驻 / 本轮触发）→ 筛选 → 每块一行：状态标签、名字、token、眼睛；展开看实际送给 AI 的纯文字，可复制、本轮临时跳过。
 *   超预算未送的排最前并带 ⚠。↻ 刷新 = 重算 + 让酒馆预演一次（不发送）。
 * 名字、文字、token、状态全部读 ai.view，界面不转文字、不算 token。
 */
const ai = useAiStore()
const toast = useToastStore()
const view = computed(() => ai.view)
const totals = computed(() => view.value.totals)

/** 面板里列哪些状态（不送 / 空的不列：这里只看「送了什么」）。 */
const LISTED: AiBlockStatus[] = ['squeezed', 'constant', 'triggered', 'names', 'waiting', 'skipped', 'missing']
const filter = ref<'all' | AiBlockStatus>('all')
const query = ref('')
const pills = computed(() => [
  { id: 'all' as const, label: '全部', n: LISTED.reduce((s, k) => s + totals.value.count[k], 0) },
  ...LISTED.filter((k) => totals.value.count[k] > 0).map((k) => ({ id: k, label: BLOCK_STATUS[k].label, n: totals.value.count[k] })),
])
const rows = computed(() => {
  const q = query.value.trim().toLowerCase()
  const order = new Map(LISTED.map((k, i) => [k, i]))
  return view.value.blocks
    .filter((b) => order.has(b.status) && (filter.value === 'all' || b.status === filter.value))
    .filter((b) => !q || b.label.toLowerCase().includes(q) || (b.title ?? '').toLowerCase().includes(q) || (b.text ?? '').toLowerCase().includes(q))
    .sort((a, b) => (order.get(a.status) ?? 0) - (order.get(b.status) ?? 0))
})
const PAGE = 100
const cap = ref(PAGE)
const open = ref(new Set<string>())
function flip(id: string): void {
  const next = new Set(open.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  open.value = next
}
const titleOf = (b: AiViewBlock): string => b.title?.replace(/^【|】$/g, '') || b.label
const share = (n: number): number => (totals.value.sent ? Math.round((n / totals.value.sent) * 100) : 0)
const time = (at: number): string => new Date(at).toLocaleTimeString('zh-CN', { hour12: false })

async function copy(b: AiViewBlock): Promise<void> {
  try {
    await navigator.clipboard.writeText(`${b.title ?? ''}\n${b.text ?? ''}`.trim())
    toast.success('已复制纯文字')
  } catch (error) {
    console.warn('[trpg-assistant] 复制没成功', error)
    toast.error('没复制成：浏览器不让写剪贴板')
  }
}
function skip(b: AiViewBlock): void {
  ai.skipOnce([b.id])
  toast.info(`下一次发送不送「${titleOf(b)}」，发完自动恢复`)
}
const busy = ref(false)
async function refresh(): Promise<void> {
  busy.value = true
  try { await ai.preview() } catch (error) {
    console.warn('[trpg-assistant] 预演没成功', error)
    toast.error(`没刷新成：${error instanceof Error ? error.message : String(error)}`)
  } finally { busy.value = false }
}
</script>

<template>
  <div class="ai-panel" data-testid="ai-panel-context">
    <p v-if="!view.enabled" class="trpg-empty">AI 注入已关闭。打开顶部的总开关后，这里会显示本插件送给 AI 的内容。</p>
    <template v-else>
      <div class="ai-ctx__head">
        <span class="ai-ctx__sum">本插件提供的上下文 · 预计合计 ≈ {{ totals.sent.toLocaleString() }} tok</span>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy" data-testid="ai-refresh" @click="refresh">
          <Icon :name="busy ? 'circle-notch' : 'arrow-clockwise'" :size="14" />{{ busy ? '预演中…' : '刷新' }}
        </button>
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="ai-open-prompt" title="看酒馆把角色卡、世界书、聊天记录和本插件内容拼在一起发给 AI 的样子" @click="openPromptPage">
          <Icon name="list-bullets" :size="14" />完整提示词
        </button>
      </div>
      <div class="ai-share" role="img" :aria-label="`常驻 ${totals.constant} tok，本轮触发 ${totals.triggered} tok`">
        <span v-if="totals.constant" class="ai-share__part" data-tone="primary" :style="{ flexGrow: totals.constant }">常驻 {{ totals.constant }}（{{ share(totals.constant) }}%）</span>
        <span v-if="totals.triggered" class="ai-share__part" data-tone="success" :style="{ flexGrow: totals.triggered }">本轮触发 {{ totals.triggered }}（{{ share(totals.triggered) }}%）</span>
        <span v-if="!totals.sent" class="ai-share__part ai-share__part--empty">这一轮还没有要送的内容</span>
      </div>
      <p class="ai-sub">
        <template v-if="view.run">上次{{ view.run.dryRun ? '预演' : '发送' }}：{{ time(view.run.at) }}</template>
        <template v-else>还没有发送或预演过，状态按当前设置静态计算</template>
        <template v-if="view.calibration"> · 上次实发校准：{{ time(view.calibration.at) }}{{ view.calibration.missing.length ? `（⚠ ${view.calibration.missing.length} 块没在最终消息里找到）` : '' }}</template>
      </p>
      <div class="ai-filter">
        <label class="ai-search">
          <Icon name="magnifying-glass" :size="16" />
          <input v-model="query" class="trpg-input" type="search" placeholder="搜条目名或正文…" aria-label="搜条目名或正文" data-testid="ai-ctx-search" />
        </label>
        <div class="ai-pills" role="radiogroup" aria-label="筛选">
          <button
            v-for="p in pills"
            :key="p.id"
            class="trpg-pill ai-pill-filter"
            type="button"
            role="radio"
            :aria-checked="filter === p.id"
            :data-testid="`ai-ctx-filter-${p.id}`"
            @click="filter = p.id"
          >
{{ p.label }}<span class="ai-pill-filter__n">{{ p.n }}</span>
</button>
        </div>
      </div>
      <p v-if="!rows.length" class="trpg-empty">{{ query || filter !== 'all' ? '没有符合的内容' : '开启 AI 注入并在酒馆发送一条消息后，这里会显示本插件实际送出的内容。' }}</p>
      <ul class="ai-ctx">
        <li v-for="b in rows.slice(0, cap)" :key="b.id" class="ai-ctx__item" :data-status="b.status" :data-testid="`ai-ctx-${b.id}`">
          <div class="ai-ctx__line">
            <button class="trpg-icon-btn" type="button" :aria-expanded="open.has(b.id)" :aria-label="`${open.has(b.id) ? '收起' : '展开'}${titleOf(b)}的原文`" @click="flip(b.id)">
              <Icon :name="open.has(b.id) ? 'caret-down' : 'caret-right'" :size="14" />
            </button>
            <span class="ai-tag" :data-tone="BLOCK_STATUS[b.status].tone"><Icon v-if="b.status === 'squeezed' || b.status === 'missing'" name="warning" :size="12" />{{ BLOCK_STATUS[b.status].label }}</span>
            <span class="ai-ctx__name">{{ titleOf(b) }}</span>
            <span class="ai-detail__tok">{{ b.tokens ? `~${b.tokens.toLocaleString()} tok` : '' }}</span>
            <AiEye :target="b.id" :name="titleOf(b)" always />
          </div>
          <p v-if="b.status === 'squeezed'" class="ai-ctx__why">{{ BLOCK_STATUS.squeezed.hint }}</p>
          <p v-else-if="b.status === 'missing'" class="ai-ctx__why">{{ b.reason }}</p>
          <div v-if="open.has(b.id)" class="ai-ctx__body">
            <pre v-if="b.text" class="ai-ctx__text">{{ b.title }}
{{ b.text }}</pre>
            <p v-else class="ai-sub">没有文字</p>
            <div class="ai-row-actions">
              <button v-if="b.text" class="trpg-btn trpg-btn--small" type="button" @click="copy(b)"><Icon name="copy" :size="14" />复制纯文字</button>
              <button v-if="b.status === 'constant' || b.status === 'triggered'" class="trpg-btn trpg-btn--small" type="button" data-testid="ai-skip" @click="skip(b)">本轮临时跳过</button>
            </div>
          </div>
        </li>
        <li v-if="rows.length > cap" class="ai-detail__more">
          <button class="trpg-btn trpg-btn--small" type="button" @click="cap += PAGE">再显示 {{ Math.min(PAGE, rows.length - cap) }} 条（共 {{ rows.length }}）</button>
        </li>
      </ul>
    </template>
  </div>
</template>
