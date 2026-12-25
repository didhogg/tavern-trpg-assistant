<script setup lang="ts">
// 挑书里的一章、一节（稿 §5.5.4）：右边是这本书的目录，每一章、每一节前面能勾；点名字看那一段正文，‹ 回目录。
import { computed, ref, shallowRef, watch } from 'vue'
import { QUICKREF, readerToc, type TocNode } from '../../library/reader-content'
import TreeView from '../kit/tree/TreeView.vue'
import { freshFolds, useFolds } from '../kit/tree/folds'
import { flatToc, opensByItself, tocKey, tocRows, type TocRow } from './toc-rows'
import { getSource } from '../../library/sources'
import { useAppStore } from '../../stores/app'
import { usePickStore, type Picked } from '../../stores/pick'
import Icon from '../kit/Icon.vue'
import PickBox from '../kit/PickBox.vue'
import EntryBody from './EntryBody.vue'
import ErrorBanner from './ErrorBanner.vue'
import { picked, quickPick } from './pick-library'

const props = defineProps<{ set: string; prop: string; id: string; name: string }>()
const emit = defineEmits<{ finish: [] }>()
const NO_ID = '这一节没有编号'
/** 写进正文时，规则速查照作者的写法认（标题、第几章、同名第几个），不用编号。 */
const quick = computed(() => props.prop === 'document' && props.id === QUICKREF && !!pick.job?.quick)
const app = useAppStore(), pick = usePickStore(), codeSet = computed(() => getSource(props.set).codeSet)
const chapters = shallowRef<TocNode[] | null>(null), failed = ref(''), folded = ref(freshFolds()), reading = shallowRef<{ title: string; block: unknown } | null>(null)
async function load(): Promise<void> {
  chapters.value = null; failed.value = ''; reading.value = null; folded.value = freshFolds()
  const at = props.id
  try {
    const library = app.svc().backend.library
    let data: unknown[] | undefined, contents: Parameters<typeof readerToc>[1]
    if (props.prop === 'document') data = (await library.documents.get(getSource(props.set), props.id)).data
    else { const got = await library.service.corpus(props.set, props.prop, props.id) as Record<string, { data?: unknown[]; contents?: Parameters<typeof readerToc>[1] } | undefined>; data = got[`${props.prop}Data`]?.data; contents = got[props.prop]?.contents }
    if (!Array.isArray(data)) throw new Error('这本书没有正文')
    if (at === props.id) chapters.value = readerToc(data, contents).chapters
  } catch (e) { console.error('[trpg-assistant] 读取书的目录失败', e); if (at === props.id) failed.value = e instanceof Error ? e.message : String(e) }
}
watch(() => [props.set, props.prop, props.id], load, { immediate: true })
const nodes = computed(() => new Map((chapters.value ?? []).flatMap((c, i) => flatToc(c).map((n) => [tocKey(i, n), n] as const))))
const folds = useFolds(folded, { query: ref(''), first: (key) => { const n = nodes.value.get(key); return !!n && opensByItself(n) }, all: () => [], stay: () => [] })
/** 行尾写为什么勾不了（没有编号、已经在这里……）。 */
const rows = computed(() => tocRows((chapters.value ?? []).map((node, chapter) => ({ node, chapter })), { isOpen: (key) => folds.isOpen(key) }).map((r) => { const p = pickOf(r), why = noOf(r) || pick.why(p!.key); return why ? { ...r, state: why } : r }))
/** 能指到的只有章和旧小节（findPart 按编号找得着的）。 */
const idOf = (n: TocNode): string | undefined => (n.nth < 0 || n.at !== null ? n.id : undefined)
const pickOf = ({ node: n, chapter, name }: TocRow): Picked | null => {
  if (quick.value) return n.at === null ? null : quickPick(chapter, name, n.index)
  const id = idOf(n)
  return id ? picked({ kind: 'entry', set: props.set, prop: props.prop, hash: props.id, part: `sec:${id}` }, name) : null
}
const noOf = (r: TocRow): string => (pickOf(r) ? '' : quick.value ? '勾里面的一节' : NO_ID)
const read = (r: TocRow): void => { reading.value = { title: r.name, block: r.node.block } }
/** 空格勾、回车完成；其余归树。 */
function keys(e: KeyboardEvent, r: TocRow): boolean {
  if (e.key === ' ') { const p = pickOf(r); if (p) pick.toggle(p); return true }
  if (e.key === 'Enter') { emit('finish'); return true }
  return false
}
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
      <TreeView :rows="rows" label="这本书的目录" testid="pick-toc-tree" :keys="keys" @open="read" @toggle="(r) => folds.setOpen(r.key, !r.open)">
        <template #before="{ row }"><PickBox :pick="pickOf(row)" :no="noOf(row) || undefined" data-tv-own /></template>
      </TreeView>
    </template>
  </div>
</template>
