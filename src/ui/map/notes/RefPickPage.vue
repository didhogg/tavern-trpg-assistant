<script setup lang="ts">
// [@引用] 分类抽屉（骨架 §7.8.4-1，ModalHost 栈内页）：顶部分类页签（全部 + 登记的来源：人物 / 地图 / 地点要素 / 笔记 / 库资料；体系没装的类不出现），
//   「地点要素」带范围 [当前地图 | 全部地图]（默认当前地图）；库资料按结果里出现的类别再分小类；
//   插入方式：行内药丸，或嵌入数值摘要块（库怪物 / 法术 / 物品等才有）。键盘 ↑↓ 选、回车插入。
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import { refSources, type RefAnswer, type RefItem } from './registry'

const props = defineProps<{ only?: string | string[]; mode?: 'inline' | 'block'; onAnswer: (v: RefAnswer | null) => void }>()
const map = useMapStore()
// only：一类 = 不出分类页签；几类（7b 绑定库内容 = 人物 + 库资料）= 只出这几类的页签
const only = computed(() => (props.only === undefined ? null : ([] as string[]).concat(props.only)))
const sources = computed(() => refSources.value.filter((s) => !only.value || only.value.includes(s.id)))
const tab = ref(typeof props.only === 'string' ? props.only : 'all')
const scope = ref<'scene' | 'all'>('scene')
const mode = ref<'inline' | 'block'>(props.mode ?? 'inline')
const sub = ref('')
const q = ref('')
const rows = shallowRef<(RefItem & { source: string })[]>([])
const errors = shallowRef<string[]>([])
const busy = ref(false)
const active = ref(0)
const current = computed(() => sources.value.find((s) => s.id === tab.value) ?? null)
let seq = 0
let timer: ReturnType<typeof setTimeout> | undefined
async function run(): Promise<void> {
  const mine = ++seq
  busy.value = true
  const query = q.value.trim()
  const list = tab.value === 'all' ? sources.value : sources.value.filter((s) => s.id === tab.value)
  const out = await Promise.all(list.filter((s) => query || !s.needsQuery).map(async (s) => {
    try { return { items: (await s.search(query, s.scoped ? scope.value : 'all')).slice(0, tab.value === 'all' ? 30 : 120).map((it) => ({ ...it, source: s.id })), error: null } }
    catch (e) { console.error('[trpg-assistant] 引用搜索失败', s.id, e); return { items: [], error: `${s.label}：${e instanceof Error ? e.message : String(e)}` } }
  }))
  if (mine !== seq) return
  rows.value = out.flatMap((o) => o.items)
  errors.value = out.map((o) => o.error).filter((x): x is string => !!x)
  active.value = 0
  busy.value = false
}
watch([q, tab, scope], () => { clearTimeout(timer); sub.value = ''; timer = setTimeout(() => void run(), 150) }, { immediate: true })
onBeforeUnmount(() => clearTimeout(timer))
/** 库资料的小类（只列结果里有的）。 */
const kinds = computed(() => (current.value?.id === 'library' ? [...new Set(rows.value.map((r) => r.kind).filter((k): k is string => !!k))] : []))
const shown = computed(() => (sub.value ? rows.value.filter((r) => r.kind === sub.value) : rows.value))
const canBlock = computed(() => shown.value.some((r) => r.block))
const sceneName = computed(() => map.current?.name ?? '当前地图')
const hint = computed(() => (busy.value ? '搜索中…' : q.value.trim() ? '没有找到' : current.value?.needsQuery ? '输入名字开始搜' : '这一类还没有东西'))
function choose(it: RefItem): void { props.onAnswer(mode.value === 'block' && it.block ? { kind: 'block', block: it.block } : { kind: 'inline', tag: it.tag }) }
function onKey(e: KeyboardEvent): void {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = shown.value.length; if (n) active.value = (active.value + (e.key === 'ArrowDown' ? 1 : -1) + n) % n }
  else if (e.key === 'Enter') { e.preventDefault(); const it = shown.value[active.value]; if (it) choose(it) }
}
</script>

<template>
  <div class="trpg-confirm map-ref-pick" data-testid="note-ref-page">
    <input v-model="q" class="map-input" type="search" placeholder="输入名字搜索…" aria-label="搜要引用的东西" data-autofocus data-testid="note-ref-search" @keydown="onKey">
    <div v-if="!only || only.length > 1" class="map-ref-pick__tabs" role="tablist" aria-label="分类">
      <button class="map-chip" type="button" role="tab" :aria-selected="tab === 'all'" data-testid="note-ref-tab-all" @click="tab = 'all'">全部</button>
      <button v-for="s in sources" :key="s.id" class="map-chip" type="button" role="tab" :aria-selected="tab === s.id" :data-testid="`note-ref-tab-${s.id}`" @click="tab = s.id"><Icon :name="s.icon" :size="12" />{{ s.label }}</button>
    </div>
    <div v-if="current?.scoped" class="map-ref-pick__sub" role="radiogroup" aria-label="范围">
      范围
      <button class="map-chip" type="button" role="radio" :aria-checked="scope === 'scene'" data-testid="note-ref-scope-scene" @click="scope = 'scene'">当前地图（{{ sceneName }}）</button>
      <button class="map-chip" type="button" role="radio" :aria-checked="scope === 'all'" data-testid="note-ref-scope-all" @click="scope = 'all'">全部地图</button>
    </div>
    <div v-if="kinds.length > 1" class="map-ref-pick__sub" role="radiogroup" aria-label="库资料小类">
      <button class="map-chip" type="button" role="radio" :aria-checked="!sub" @click="sub = ''">全部</button>
      <button v-for="k in kinds" :key="k" class="map-chip" type="button" role="radio" :aria-checked="sub === k" @click="sub = k">{{ k }}</button>
    </div>
    <div class="trpg-confirm__scroll map-note-pick" role="listbox" aria-label="搜索结果">
      <p v-for="er in errors" :key="er" class="trpg-field__err">{{ er }}</p>
      <button v-for="(it, i) in shown" :key="`${it.source}:${it.key}`" class="map-note-pick__row" :class="{ 'is-active': i === active }" type="button" role="option" :aria-selected="i === active" data-testid="note-ref-row" @click="choose(it)" @mouseenter="active = i">
        <span><Icon :name="it.icon" :size="14" />{{ it.label }}</span><small v-if="it.badge">{{ it.badge }}</small>
      </button>
      <p v-if="!shown.length" class="map-empty">{{ hint }}</p>
    </div>
    <div v-if="canBlock" class="map-ref-pick__mode" role="radiogroup" aria-label="插入方式">
      插入方式
      <label><input v-model="mode" type="radio" value="inline" data-testid="note-ref-mode-inline">行内药丸（点开查看）</label>
      <label><input v-model="mode" type="radio" value="block" data-testid="note-ref-mode-block">嵌入数值摘要块</label>
    </div>
    <div class="trpg-confirm__actions"><button class="trpg-btn" type="button" @click="onAnswer(null)">取消</button></div>
  </div>
</template>
