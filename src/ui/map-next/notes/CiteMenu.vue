<script setup lang="ts">
// @ 专门找名字（稿 §5.4.4）：一次搜本战役（人物和他们的物品、地图、地点、图块、图钉、笔记）和资料库；都没有就新建一篇笔记。
//   打 @ 出来的，字接着打在正文里（query 由外面给）；点【@ 引用】出来的，自己带一个搜索框。
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useAppStore } from '../../../stores/app'
import { useLibViewStore } from '../../../stores/libview'
import { linkTag } from '../../../core/map/note-tags'
import { useCategoryNames } from '../../libview/useCategoryNames'
import { hitName, hitSource } from '../../libview/search-data'
import Icon from '../../kit/Icon.vue'
import { moved } from './layers'
import { pillIcon } from './open-target'
import { useNotesUi } from './use-notes'

const props = defineProps<{ /** 正文里 @ 后面打的字；不给 = 自己带搜索框。 */ query?: string }>()
const emit = defineEmits<{ pick: [raw: string, name: string]; create: [name: string] }>()
const { candidates, needLib } = useNotesUi(), app = useAppStore(), lib = useLibViewStore(), catName = useCategoryNames()
const mine = ref(''), input = ref<HTMLInputElement | null>(null)
const q = computed(() => (props.query ?? mine.value).trim())
interface Row { key: string; label: string; hint: string; raw: string }
/** 名字开头就对上的排前面。 */
const local = computed<Row[]>(() => { const s = q.value.toLowerCase(), l = candidates(q.value); return s ? [...l].sort((a, b) => Number(b.label.toLowerCase().startsWith(s)) - Number(a.label.toLowerCase().startsWith(s))) : l })
const found = ref<Row[]>([]), busy = ref(false), bad = ref('')
let timer: ReturnType<typeof setTimeout> | undefined, seq = 0
needLib()
watch([q, () => lib.campaignLib], ([s]) => {
  clearTimeout(timer)
  const me = ++seq, c = lib.campaignLib
  bad.value = ''
  if (!s || !c) { found.value = []; busy.value = !!s && lib.loading; return }
  busy.value = true
  timer = setTimeout(async () => {
    try {
      const hits = await app.svc().backend.library.scoped.search(c, s, { expand: true })
      if (me === seq) found.value = hits.filter((h) => h.target.kind === 'entry').map((h) => ({ key: `e:${h.ref.set}|${h.ref.prop}|${h.ref.hash}`, label: hitName(h), hint: [catName(h.prop), hitSource(h)].filter(Boolean).join(' · '), raw: linkTag(hitName(h), { kind: 'entry', set: h.ref.set, prop: h.ref.prop, hash: h.ref.hash }) }))
    } catch (e) { if (me === seq) { found.value = []; bad.value = `资料库没搜成：${e instanceof Error ? e.message : String(e)}` } } finally { if (me === seq) busy.value = false }
  }, 150)
}, { immediate: true })
onBeforeUnmount(() => { clearTimeout(timer); seq++ })
onMounted(() => { if (props.query === undefined) input.value?.focus({ preventScroll: true }) })

const rows = computed(() => [...local.value, ...found.value])
/** 停在哪一行；最后多一行「新建」。只剩「新建」时不替人停在上面，回车还是换行。 */
const at = ref(0)
watch(q, () => { at.value = 0 })
const last = computed(() => rows.value.length + (q.value ? 1 : 0))
const on = computed(() => (rows.value.length ? at.value : at.value - 1))
const list = ref<HTMLElement | null>(null)
watch(on, () => requestAnimationFrame(() => list.value?.querySelector('.is-on')?.scrollIntoView({ block: 'nearest' })))
function choose(i: number): void { const r = rows.value[i]; if (r) emit('pick', r.raw, r.label); else if (q.value) emit('create', q.value) }
function key(e: KeyboardEvent): boolean {
  const n = rows.value.length ? last.value : last.value + 1
  if (e.key === 'ArrowDown') { at.value = (at.value + 1) % Math.max(1, n); return true }
  if (e.key === 'ArrowUp') { at.value = (at.value - 1 + Math.max(1, n)) % Math.max(1, n); return true }
  if (e.key === 'Enter' || e.key === 'Tab') { if (on.value < 0) return false; choose(on.value); return true }
  return false
}
defineExpose({ key })
/** 只剩「新建」时，它在第 1 行（第 0 行是谁也没停）。 */
function hover(e: MouseEvent, i: number): void { if (moved(e)) at.value = rows.value.length ? i : i + 1 }
function typed(e: KeyboardEvent): void { if (!e.isComposing && e.keyCode !== 229 && key(e)) { e.preventDefault(); e.stopPropagation() } }
</script>

<template>
  <div class="nw-cite nw-one" data-testid="note-cite-menu">
    <input v-if="query === undefined" ref="input" v-model="mine" class="nw-field nw-cite__q" type="text" placeholder="找人物、地点、笔记、资料" aria-label="找名字" autocomplete="off" data-testid="note-cite-q" @keydown="typed">
    <div ref="list" class="nw-cite__list">
      <template v-if="local.length"><h5 class="nw-menu__head">本战役</h5>
        <button v-for="(r, i) in local" :key="r.key" class="nw-menu__item" :class="{ 'is-on': on === i }" type="button" role="menuitem" @mousemove="hover($event, i)" @click="choose(i)"><i class="nw-cite__ic"><Icon :name="pillIcon(r.raw)" :size="14" /></i><span>{{ r.label }}</span><kbd>{{ r.hint }}</kbd></button></template>
      <template v-if="found.length"><h5 class="nw-menu__head" :class="{ 'nw-menu__head--sep': local.length }">资料库</h5>
        <button v-for="(r, i) in found" :key="r.key" class="nw-menu__item" :class="{ 'is-on': on === local.length + i }" type="button" role="menuitem" @mousemove="hover($event, local.length + i)" @click="choose(local.length + i)"><i class="nw-cite__ic"><Icon name="book-open" :size="14" /></i><span>{{ r.label }}</span><kbd>{{ r.hint }}</kbd></button></template>
      <p v-if="busy && !found.length" class="nw-menu__note">在资料库里找…</p>
      <p v-else-if="bad" class="nw-menu__note">{{ bad }}</p>
      <p v-else-if="!rows.length" class="nw-menu__note">{{ q ? '没有叫这个的' : '接着打名字' }}</p>
    </div>
    <button v-if="q" class="nw-menu__item nw-menu__item--sep" :class="{ 'is-on': on === rows.length }" type="button" role="menuitem" data-testid="note-cite-new" @mousemove="hover($event, rows.length)" @click="emit('create', q)"><i class="nw-cite__ic"><Icon name="plus" :size="14" /></i><span>新建笔记《{{ q }}》</span></button>
  </div>
</template>
