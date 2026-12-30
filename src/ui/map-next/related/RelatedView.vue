<script setup lang="ts">
// 【关联】整块（稿 §5.9.6～§5.9.17）：四个小页签、工具行、一棵树、空态、（资料卡）原书里的。七个地方放的是同一块。
//   有哪些、分到哪、怎么排都在 use-links.ts；行怎么画、点、键盘在 kit/tree。这里只画一条里面的字，和点了去哪。
import { computed, inject, onBeforeUnmount, onMounted, nextTick, ref, watch } from 'vue'
import { hitRanges } from '../../../core/map/journal'
import { parseExt } from '../../../core/map/lineage'
import type { LinkItem } from '../../../core/map/links-of'
import { parseKey, refKey, type HolderRef } from '../../../core/map/refs'
import { findPersonToken } from '../../../core/map/token-data'
import PlaceHandle from '../token/PlaceHandle.vue'
import { MAP_PANE, placeSource } from '../token/place-source'
import { armed, startDrag, type PlaceSource } from '../token/placing'
import { useModalStore } from '../../../stores/modal'
import { useMapStore } from '../../../stores/map'
import { useRosterStore } from '../../../stores/roster'
import { useToastStore } from '../../../stores/toast'
import { useUiStore } from '../../../stores/ui'
import Icon from '../../kit/Icon.vue'
import type { MenuItem } from '../../kit/MoreMenu.vue'
import TreeTop from '../../kit/tree/TreeTop.vue'
import TreeView from '../../kit/tree/TreeView.vue'
import { pieces, type TreeApi } from '../../kit/tree/types'
import PersonLine from '../../roster/PersonLine.vue'
import FeatureMark from '../FeatureMark.vue'
import { openNote } from '../notes/open'
import { openLink } from '../notes/open-target'
import { READ_ONLY_TIP } from '../texts'
import { ADD_LABEL, OTHER_ADD, landed, useAddRelated } from './add-related'
import SayEdit from './SayEdit.vue'
import { isNoteLink, relMenu, toOf } from './rel-menu'
import type { RelRow } from './rel-tree'
import RelThumb from './RelThumb.vue'
import { BLOCKS, type BlockId, type Links } from './use-links'
import DataRelations from '../table/DataRelations.vue'

const props = defineProps<{ holder: HolderRef; /** useLinks 给的那一份；页签上的数和 ＋ 也读它。 */ links: Links; title?: string; readonly?: boolean }>()
const map = useMapStore(), roster = useRosterStore(), ui = useUiStore(), modal = useModalStore(), toast = useToastStore()
const l = props.links, { count, counts, block, query, lit, rows, folds, waiting } = l
const writable = computed(() => !props.readonly && !map.readOnly), now = computed(() => BLOCKS.find((b) => b.id === block.value)!), q = computed(() => query.value.trim())
const people = computed(() => new Map(roster.rows.map((r) => [r.id, r])))

// ───── 资料里写明的（表里的关系，不进上面的数字） ─────
const dataTotal = ref(0)
const dataRow = computed(() => (props.holder.kind === 'feature' ? { kind: 'feature' as const, layer: props.holder.layer, feature: props.holder.feature } : null))
watch(() => refKey(props.holder), () => { dataTotal.value = 0 })

// ───── 小页签 ─────
const tabs = ref<HTMLElement | null>(null)
function tabKey(e: KeyboardEvent): void {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
  e.preventDefault(); e.stopPropagation()
  const i = BLOCKS.findIndex((b) => b.id === block.value), to = BLOCKS[(i + (e.key === 'ArrowRight' ? 1 : BLOCKS.length - 1)) % BLOCKS.length]!
  l.go(to.id); void nextTick(() => tabs.value?.querySelector<HTMLElement>(`[data-block="${to.id}"]`)?.focus())
}

// ───── 树 ─────
const tree = ref<TreeApi | null>(null), quotes = ref(new Set<string>())
const flip = (key: string): void => { const s = new Set(quotes.value); if (!s.delete(key)) s.add(key); quotes.value = s }
const notesOf = (r: RelRow): string[] => [...new Set(r.node.item?.mentions.map((m) => m.note) ?? [])]
/** 其他里的笔记：它自己就是那一篇，原话直接写在下面。 */
const isNote = (r: RelRow): boolean => isNoteLink(r.node.item!)
const quotesOf = (r: RelRow, note: string): Array<{ page: string; quote: string }> => r.node.item!.mentions.filter((m) => m.note === note)
function menuOf(r: RelRow): MenuItem[] | null {
  const n = r.node
  if (n.prop) return l.colsOf(n.prop).map((c) => ({ key: `by:${c.key}`, label: c.label, checked: c.on }))
  const m = n.item ? relMenu(n.item, writable.value ? '' : READ_ONLY_TIP, !!sourceOf(r)) : []
  return m.length ? m : null
}
const shown = computed(() => rows.value.map((r) => { const m = menuOf(r); return m ? { ...r, menu: () => m } : r }))
function menu(key: string, r: RelRow | null): void { if (!r) return; if (key === 'place') arm(r); else if (key.startsWith('by:')) l.sortCat(r.node.prop!, key.slice(3)); else if (key === 'quotes') flip(r.key); else if (r.node.item) run(key, r.node.item) }

// ───── 放到图上（P8-6A §5.9）：只有地图右栏给 ─────
const pane = inject(MAP_PANE, null)
const refOf = (r: RelRow) => (r.node.item && r.node.state !== 'book' && !r.node.gone && /^[[]/.test(r.node.item.key) ? parseKey(r.node.item.key) : null)
const sourceOf = (r: RelRow): PlaceSource | null => (pane ? placeSource(refOf(r), { keep: true }) : null)
const entryOfRow = (r: RelRow) => { const k = sourceOf(r) ? refOf(r) : null; return k?.kind === 'entry' ? k : null }
/** 点菜单放：进「轻点画布放下」；极窄时先收起下栏。 */
function arm(r: RelRow): void {
  const s = sourceOf(r)
  if (!s) return
  armed.value = s
  if (pane?.sheet && map.local) map.local.sheetState = 'collapsed'
}
/** 按住拖动点、圆棋子或名字 = 拖上图；点一下照旧走树自己的「打开」。 */
function dragOut(e: PointerEvent): void {
  const t = e.target as HTMLElement
  if (!pane || !t.closest('[data-place], .tv-name')) return
  const key = t.closest<HTMLElement>('[data-tv]')?.dataset.tv, row = shown.value.find((x) => x.key === key), s = row ? sourceOf(row) : null
  if (s) startDrag(e, s, () => {})
}
/** 人物在哪儿：放过的才写。 */
function whereOf(r: RelRow): string {
  const id = r.node.actor
  if (!pane || !id) return ''
  const s = findPersonToken(map.wholeMap, id)
  return !s ? '' : s.folded ? '收在队伍里' : s.scene === map.current?._id ? '在本图' : `在「${String(map.scenes.find((x) => x._id === s.scene)?.name ?? '别的图')}」`
}

// ───── 改（两头是同一条，写一次两头都跟着；每一步都能撤销） ─────
/** 正在改哪一条的说明。 */
const editing = ref('')
const errorOf = (e: unknown): string => (e instanceof Error ? e.message : String(e))
function write(done: string, go: () => () => void): boolean {
  try {
    const undo = go()
    toast.push('undo', done, { undo: () => { try { undo() } catch (e) { toast.error(`没能撤销：${errorOf(e)}`) } } })
    return true
  } catch (e) { toast.push('error', `没存上：${errorOf(e)}`, { actions: [{ label: '再试', run: () => { write(done, go) } }] }); return false }
}
function run(key: string, i: LinkItem): void {
  const h = props.holder, to = toOf(i)
  if (!to || !writable.value) return
  if (key === 'say') editing.value = i.key
  else if (key === 'secret') { const on = !i.added?.secret; write(on ? '已设为秘密，限知下两头都看不到' : '已取消秘密', () => map.setRel(h, to, { secret: on })) }
  else if (key === 'delete') write(i.mentions.length ? '已去掉；笔记还提到它，这一行还在' : '已去掉，对方那头也没有了', () => map.dropRel(h, to, i.bound))
  else if (key === 'keep' && write('已留在这里', () => map.addRels(h, [to]))) editing.value = i.key
}
function saved(i: LinkItem, say: string | null, enter: boolean): void {
  if (editing.value === i.key) editing.value = ''
  const to = toOf(i)
  if (say !== null && to && say !== (i.added?.say ?? '')) write(say ? '说明已改，对方那头也是这句' : '说明已去掉', () => map.setRel(props.holder, to, { say }))
  if (enter) void nextTick(() => tree.value?.focus())
}
/** 从哪儿点过去的：离开以后提示条里能回来。 */
const from = computed(() => ({ name: props.title || '刚才那里', holder: props.holder }))
function open(r: RelRow): void { if (r.kind === 'link') openLink(r.node.item!, r.name, from.value); else if (r.open !== undefined) toggle(r) }
const toggle = (r: RelRow): void => folds.setOpen(r.key, !r.open)
const read = (note: string, page: string, quote: string): void => openNote({ note, page, ...(quote ? { find: quote } : {}) })
const hereLine = (r: RelRow): string => (props.holder.kind !== 'scene' ? '' : (r.node.item?.here ?? []).map((id) => (map.scenes.find((s) => s._id === (props.holder as { scene: string }).scene) as { levels?: Array<{ _id: string; name: string }> } | undefined)?.levels?.find((x) => x._id === id)?.name ?? '').filter(Boolean).join('、'))
function goDownload(): void { modal.closeThen(() => { ui.libraryTabRequest = 'download'; ui.go('library') }, false) }

// 点开看完再回来：滚到哪还在哪（开着哪些、停在哪块由 use-links 记着）
const where = (): string => `${refKey(props.holder)}|${block.value}`
onMounted(() => { const y = scrolls.get(where()); if (y) void nextTick(() => tree.value?.scroll.set(y)) })
onBeforeUnmount(() => { const y = tree.value?.scroll.get(); if (y !== undefined) scrolls.set(where(), y) })
const keep = { save: () => tree.value?.scroll.get() ?? 0, back: (v: unknown) => void nextTick(() => tree.value?.scroll.set(v as number)) }
watch(block, () => { quotes.value = new Set() })
watch(l.noRoster, () => l.needPeople(), { immediate: true })

const add = useAddRelated(() => props.holder, () => props.title)
// 刚加上的：换到它在的那一块，露出来亮一下；只加一条的，光标放进说明里
watch(landed, (x) => {
  if (!x || x.holder !== refKey(props.holder)) return
  landed.value = null
  const b = l.blockOf(x.keys[0]!)
  if (!b) return
  query.value = ''; l.go(b); l.unfold(b, x.keys)
  if (x.keys.length === 1 && !x.quiet) editing.value = x.keys[0]!
  void nextTick(() => tree.value?.reveal(x.keys[0]!))
}, { immediate: true })
const hitBlocks = computed(() => BLOCKS.filter((b) => lit.value.has(b.id)))
const EMPTY: Record<BlockId, string> = { entry: '把这里会用到的怪物、物品、法术、表格放在手边，跑到这里点一下就能看。', person: '把会在这里碰到的人放过来。', map: '把从这里能去的地方、用得上的地图放在这。', other: '网址、图片和文件放在这。别的笔记引用这里的，会自动列进来。' }
const EMPTY_RO: Record<BlockId, string> = { entry: '目前没有关联的资料。', person: '目前没有关联的人物。', map: '目前没有关联的地图或地点。', other: '目前没有关联的链接、图片或文件。' }
</script>

<script lang="ts">
const scrolls = new Map<string, number>()
</script>

<template>
  <div class="rl" data-testid="related" @pointerdown="dragOut">
      <div ref="tabs" class="rl-tabs" role="tablist" aria-label="关联的四块" @keydown="tabKey">
        <button v-for="b in BLOCKS" :key="b.id" class="rl-tab" :class="{ 'is-on': block === b.id, 'is-none': !lit.has(b.id) }" type="button" role="tab" :data-block="b.id" :aria-selected="block === b.id" :aria-label="lit.has(b.id) ? b.label : `${b.label}，空的`" :tabindex="block === b.id ? 0 : -1" :data-testid="`rel-tab-${b.id}`" @click="l.go(b.id)">{{ b.label }}</button>
      </div>
    <TreeTop v-if="count + dataTotal >= 2" v-model:query="query" placeholder="搜关联…" :sort="l.sort.value" :sort-names="now.sorts" :all-open="folds.allOpen.value" testid="rel" :keep="keep" @sort="l.setSort" @all="folds.toggleAll" @down="tree?.focus(true)" />
    <div class="rl-body" role="tabpanel" :aria-label="now.label">
      <div v-if="q && !rows.length" class="rl-none" data-testid="rel-no-hit">
        <p>这一块没有「{{ q }}」。<template v-if="hitBlocks.length"><button v-for="b in hitBlocks" :key="b.id" class="rl-to" type="button" @click="l.go(b.id)">【{{ b.label }}】</button>里有。</template></p>
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="rel-clear" @click="query = ''">清空搜索</button>
      </div>
      <div v-else-if="!counts[block]" class="rl-none" data-testid="rel-empty">
        <p>{{ props.readonly ? EMPTY_RO[block] : EMPTY[block] }}</p>
        <template v-if="writable">
          <div v-if="block === 'other'" class="rl-btns"><button v-for="a in OTHER_ADD" :key="a.key" class="trpg-btn trpg-btn--small" type="button" @click="add.other(a.key)">加{{ a.label }}</button></div>
          <button v-else class="trpg-btn trpg-btn--small" type="button" data-testid="rel-empty-add" @click="add.go(block)">{{ ADD_LABEL[block] }}…</button>
        </template>
        <p v-else-if="map.readOnly" class="rl-soft">{{ READ_ONLY_TIP }}</p>
        <p v-if="block === 'person' && writable">还没建的人物，先在【资料】里关联怪物资料也行。</p>
      </div>
      <TreeView v-else :key="block" ref="tree" :rows="shown" :label="`关联的${now.label}`" testid="rel-tree" measure @open="open" @toggle="toggle" @menu="menu">
        <template #before="{ row }"><Icon v-if="row.node.item?.added?.secret" name="lock" :size="12" class="rl-lock" aria-label="秘密" /></template>
        <template #icon="{ row }">
          <PlaceHandle v-if="row.node.actor && people.get(row.node.actor) && sourceOf(row)"><PersonLine part="avatar" :row="people.get(row.node.actor)!" /></PlaceHandle>
          <PersonLine v-else-if="row.node.actor && people.get(row.node.actor)" part="avatar" :row="people.get(row.node.actor)!" />
          <PlaceHandle v-else-if="entryOfRow(row)" :entry="entryOfRow(row)!" :name="row.name" />
          <RelThumb v-else-if="row.node.thumb" :src="row.node.thumb" />
          <span v-else-if="row.node.mark" class="tv-icon rl-mark"><FeatureMark :feature-key="row.node.mark" /></span>
          <Icon v-else-if="row.node.icon" :name="row.node.icon" :size="16" class="tv-icon" />
        </template>
        <template #mark="{ row }"><span v-if="row.node.actor && people.get(row.node.actor)" class="rl-tags"><PersonLine part="tags" :row="people.get(row.node.actor)!" /></span></template>
        <template #body="{ row }">
          <div v-if="row.node.actor && row.node.item && people.get(row.node.actor)" class="rl-hp"><PersonLine part="hp" :row="people.get(row.node.actor)!" /><PersonLine part="ac" :row="people.get(row.node.actor)!" /></div>
          <p v-for="(t, i) in row.node.lines" :key="i" class="rl-line"><template v-for="(p, k) in pieces(t, q ? hitRanges(t, q) : [])" :key="k"><mark v-if="p.hit" class="tv-hit">{{ p.t }}</mark><template v-else>{{ p.t }}</template></template></p>
          <p v-if="whereOf(row)" class="rl-line" data-testid="rel-where">{{ whereOf(row) }}</p>
          <p v-if="hereLine(row)" class="rl-line">指着{{ hereLine(row) }}</p>
          <SayEdit v-if="row.node.item && editing === row.key" :say="row.node.item.added?.say ?? ''" @done="(say, enter) => saved(row.node.item!, say, enter)" />
          <component :is="writable ? 'button' : 'p'" v-else-if="row.node.item?.added?.say" class="rl-say" v-bind="writable ? { type: 'button', title: '改说明' } : {}" data-testid="rel-say" @click.stop="run('say', row.node.item)"><template v-for="(p, k) in pieces(row.node.item.added.say, q ? hitRanges(row.node.item.added.say, q) : [])" :key="k"><mark v-if="p.hit" class="tv-hit">{{ p.t }}</mark><template v-else>{{ p.t }}</template></template></component>
          <p v-if="row.node.state === 'pending'" class="rl-line rl-wait">正在读…</p>
          <p v-else-if="row.node.state === 'failed'" class="rl-line">没读出来 <button class="rl-to" type="button" data-testid="rel-retry" @click.stop="l.retry(row.node.item!.key)">再试</button></p>
          <p v-else-if="row.node.state === 'book'" class="rl-line">没装这本书 <button class="rl-to" type="button" data-testid="rel-download" @click.stop="goDownload">去下载</button></p>
          <p v-if="row.node.gone" class="rl-line">{{ row.node.gone }} <button v-if="row.node.away && row.node.item?.added && writable && parseExt(row.key)?.kind !== 'note'" class="rl-to" type="button" data-testid="rel-swap" @click.stop="add.swap(row.node.item.added.to, parseExt(row.key)?.kind ?? 'feature', row.name)">换成别的…</button> <button v-if="row.node.item?.added && writable" class="rl-to" type="button" data-testid="rel-drop" @click.stop="run('delete', row.node.item)">去掉</button></p>
          <template v-if="row.node.item?.mentions.length">
            <template v-if="isNote(row)"><button v-for="(m, i) in row.node.item.mentions.filter((x) => x.quote)" :key="i" class="rl-quote" type="button" @click.stop="read(m.note, m.page, m.quote)">“{{ m.quote }}”</button></template>
            <template v-else>
              <button class="rl-by" type="button" :aria-expanded="quotes.has(row.key) || !!q" data-testid="rel-by" @click.stop="flip(row.key)">{{ notesOf(row).length === 1 ? `《${l.noteName(notesOf(row)[0]!)}》提到` : `${notesOf(row).length} 篇笔记提到` }}<Icon :name="quotes.has(row.key) ? 'caret-down' : 'caret-right'" :size="12" /></button>
              <div v-for="n in quotes.has(row.key) ? notesOf(row) : []" :key="n" class="rl-from">
                <button class="rl-note" type="button" @click.stop="read(n, quotesOf(row, n)[0]!.page, quotesOf(row, n)[0]!.quote)">{{ l.noteName(n) }}</button>
                <button v-for="(m, i) in quotesOf(row, n).filter((x) => x.quote)" :key="i" class="rl-quote" type="button" @click.stop="read(n, m.page, m.quote)">“{{ m.quote }}”</button>
              </div>
            </template>
          </template>
        </template>
      </TreeView>
      <p v-if="block === 'map' && waiting && !q" class="rl-soft rl-more" data-testid="rel-waiting">还有 {{ waiting }} 张地图没查完</p>
      <DataRelations v-if="dataRow" :key="refKey(holder)" :row="dataRow" :query="query" @total="(n) => (dataTotal = n)" />
      <slot name="book" />
    </div>
  </div>
</template>
