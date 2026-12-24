<script setup lang="ts">
// 挑书里的一章、一节（稿 §5.5.4）：右边是这本书的目录，每一章、每一节前面能勾；点名字看那一段正文，‹ 回目录。
import { computed, ref, shallowRef, watch } from 'vue'
import { QUICKREF, headingBlock, headingText, readerChapters } from '../../library/reader-content'
import { getSource } from '../../library/sources'
import { useAppStore } from '../../stores/app'
import { usePickStore, type Picked } from '../../stores/pick'
import Icon from '../kit/Icon.vue'
import PickBox from '../kit/PickBox.vue'
import EntryBody from './EntryBody.vue'
import ErrorBanner from './ErrorBanner.vue'
import { picked, quickPick, rowKeys } from './pick-library'

const props = defineProps<{ set: string; prop: string; id: string; name: string }>()
const emit = defineEmits<{ finish: [] }>()
const NO_ID = '这一节没有编号'
/** 写进正文时，规则速查照作者的写法认（标题、第几章、同名第几个），不用编号。 */
const quick = computed(() => props.prop === 'document' && props.id === QUICKREF && !!pick.job?.quick)
const app = useAppStore(), pick = usePickStore(), codeSet = computed(() => getSource(props.set).codeSet)
const chapters = shallowRef<ReturnType<typeof readerChapters> | null>(null), failed = ref(''), open = ref(new Set<number>()), reading = shallowRef<{ title: string; block: unknown } | null>(null)
async function load(): Promise<void> {
  chapters.value = null; failed.value = ''; reading.value = null; open.value = new Set()
  const at = props.id
  try {
    const library = app.svc().backend.library
    let data: unknown[] | undefined, contents: Parameters<typeof readerChapters>[1]
    if (props.prop === 'document') data = (await library.documents.get(getSource(props.set), props.id)).data
    else { const got = await library.service.corpus(props.set, props.prop, props.id) as Record<string, { data?: unknown[]; contents?: Parameters<typeof readerChapters>[1] } | undefined>; data = got[`${props.prop}Data`]?.data; contents = got[props.prop]?.contents }
    if (!Array.isArray(data)) throw new Error('这本书没有正文')
    if (at === props.id) chapters.value = readerChapters(data, contents)
  } catch (e) { console.error('[trpg-assistant] 读取书的目录失败', e); if (at === props.id) failed.value = e instanceof Error ? e.message : String(e) }
}
watch(() => [props.set, props.prop, props.id], load, { immediate: true })
const flip = (i: number): void => { const s = new Set(open.value); if (!s.delete(i)) s.add(i); open.value = s }
const pickOf = (r: Row): Picked | null => (quick.value ? (r.nth === undefined ? null : quickPick(r.chapter, r.name, r.nth)) : r.id ? picked({ kind: 'entry', set: props.set, prop: props.prop, hash: props.id, part: `sec:${r.id}` }, r.name) : null)
const noOf = (r: Row): string => (pickOf(r) ? '' : quick.value ? '勾里面的一节' : NO_ID)
interface Row { key: string; /** 这一章里同名的第几个；整章没有。 */ nth?: number; chapter: number; name: string; depth: number; id?: string; block: () => unknown; kids: boolean }
const rows = computed<Row[]>(() => (chapters.value ?? []).flatMap((c, i) => [
  { key: `${i}`, chapter: i, name: headingText(c.name), depth: 0, ...(c.id ? { id: c.id } : {}), block: () => c.entry, kids: c.headings.length > 0 },
  ...(open.value.has(i) ? c.headings.map((h, j): Row => ({ key: `${i}:${j}`, chapter: i, name: headingText(h.name), nth: h.index, depth: h.depth + 1, ...(h.id ? { id: h.id } : {}), block: () => headingBlock(c.entry, j) ?? c.entry, kids: false })) : []),
]))
const read = (r: Row): void => { reading.value = { title: r.name, block: r.block() } }
const act = (r: Row): Parameters<typeof rowKeys>[1] => ({ toggle: () => { const p = pickOf(r); if (p) pick.toggle(p) }, look: () => read(r), finish: () => emit('finish') })
</script>

<template>
  <div class="pk-book" data-testid="pick-book">
    <ErrorBanner v-if="failed" :text="`这本书没读出来：${failed}`" what="读取这本书" :actions="[{ label: '重试', run: load }]" />
    <div v-else-if="!chapters" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /></div>
    <template v-else-if="reading">
      <button type="button" class="trpg-btn trpg-btn--small trpg-btn--quiet pk-back" data-testid="pick-book-back" @click="reading = null"><Icon name="caret-left" :size="14" />目录</button>
      <div class="lib-dbody"><EntryBody :key="reading.title" :block="reading.block" :code-set="codeSet" /></div>
    </template>
    <template v-else>
      <p class="pk-booktitle">{{ name }} · 目录</p>
      <p v-if="!rows.length" class="lib-muted pk-hint">这本书没有分章节，勾左边那一行就是整本。</p>
      <div data-pick-rows>
        <div v-for="r in rows" :key="r.key" class="pk-toc" :style="{ paddingLeft: `${8 + r.depth * 16}px` }" data-testid="pick-toc-row">
          <PickBox :pick="pickOf(r)" :no="noOf(r) || undefined" />
          <button v-if="r.kids" type="button" class="pk-caret" :aria-expanded="open.has(r.chapter)" :aria-label="open.has(r.chapter) ? '收起' : '展开'" @click="flip(r.chapter)"><Icon :name="open.has(r.chapter) ? 'caret-down' : 'caret-right'" :size="12" /></button><span v-else class="pk-caret" />
          <button type="button" class="pk-name" data-pick-row @click="read(r)" @keydown="rowKeys($event, act(r))">{{ r.name }}</button>
          <small v-if="noOf(r) || pick.why(pickOf(r)!.key)" class="pk-why">{{ noOf(r) || pick.why(pickOf(r)!.key) }}</small>
        </div>
      </div>
    </template>
  </div>
</template>
