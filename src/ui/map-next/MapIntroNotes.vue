<script setup lang="ts">
// 地图右栏空选态直出本地图全局笔记 / 本层笔记（§4.3）：队伍卡与附近区之间；笔记和关联均空时平时隐藏（0px），拖拽笔记期间显示虚线投放框。
//   全知桌面：多层图且本层有笔记 → 优先展开本层第 1 篇、全局折成 1 行；否则展开全局第 1 篇；第 2 篇起折叠。
//   限知：全部默认折叠。手机底部面板（sheet === true）：全部默认折叠，点标题弹窗阅读，点箭头才原地展开。
//   展开态限高 220px + 底边渐隐 + [展开全文] / [弹窗阅读 ↗]；保留 MAP_PANE 上下文供正文 @ 药丸拖上图，且挂载 data-notes-drop 支持左拖右挂。
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { foldKey, paneNotes, type NoteFolds, type PaneNote } from '../../core/map/note-pane'
import { refKey, type HolderRef } from '../../core/map/refs'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import HeldEnd from './object/HeldEnd.vue'
import HeldPane from './object/HeldPane.vue'
import TabRow from './object/TabRow.vue'
import { useHeld, type HeldPage } from './object/use-held'
import NoteRead from './notes/NoteRead.vue'
import { useNoteOps } from './notes/note-ops'
import { openNote } from './notes/open'
import { draggingNote } from './notes/tree-state'
import { useNotesUi } from './notes/use-notes'
import { MAP_PANE, placeSource, refOfPill } from './token/place-source'
import { startDrag, type PlaceSource } from './token/placing'

const props = defineProps<{ sheet?: boolean }>()
const ui = useNotesUi(), map = useMapStore(), ops = useNoteOps(ui)
const pane = inject(MAP_PANE, null)
const limited = computed(() => map.local?.sight === 'limited')

const scene = computed(() => map.current)
const isMulti = computed(() => map.levels.length >= 2 && !!map.level)
const sceneHolder = computed(() => (scene.value ? { kind: 'scene' as const, scene: scene.value._id } : null))
const levelHolder = computed(() => (scene.value && isMulti.value ? { kind: 'embedded' as const, scene: scene.value._id, field: 'levels', id: map.level!._id } : null))

const sceneNotes = computed(() => (sceneHolder.value ? paneNotes(map.heldRowsOf(sceneHolder.value), map.noteById, map.visibleById).filter((n) => !n.gone) : []))
const levelNotes = computed(() => (levelHolder.value ? paneNotes(map.heldRowsOf(levelHolder.value), map.noteById, map.visibleById).filter((n) => !n.gone) : []))
// 添加目标始终为整图。本层说明只参与显示与计数。
const held = useHeld(() => ({ kind: 'scene', scene: scene.value?._id ?? '' }), () => scene.value?.name || '本图')
const noteCount = computed(() => sceneNotes.value.length + levelNotes.value.length)
const linkCount = held.links.count
const tabs = computed(() => [
  { id: 'notes' as const, label: '笔记', count: noteCount.value },
  { id: 'related' as const, label: '关联', count: linkCount.value },
])
const tab = ref<HeldPage>('notes')
const expanded = ref(false)

// 记在本机（沿用 trpg:np-open），按 scene / level 分键独立记忆
const readFolds = (): NoteFolds => { try { return JSON.parse(localStorage.getItem('trpg:np-open') ?? 'null') as NoteFolds ?? {} } catch { return {} } }
const saveFolds = (v: NoteFolds): void => { try { localStorage.setItem('trpg:np-open', JSON.stringify(v)) } catch { /* 忽略 */ } }
const folds = ref<NoteFolds>(readFolds())
const expandedFull = ref<ReadonlySet<string>>(new Set())

const sceneKey = (n: PaneNote): string => `${props.sheet ? 'sheet:' : ''}intro:${scene.value?._id ?? ''}:scene:${n.key}`
const levelKey = (n: PaneNote): string => `${props.sheet ? 'sheet:' : ''}intro:${scene.value?._id ?? ''}:lv:${map.level?._id ?? ''}:${n.key}`

const isOpen = (k: string, defaultOpen: boolean): boolean => folds.value[foldKey(limited.value, k)] ?? defaultOpen
function flip(k: string, defaultOpen: boolean): void {
  const next = !isOpen(k, defaultOpen)
  folds.value = { ...readFolds(), [foldKey(limited.value, k)]: next }
  saveFolds(folds.value)
}

const preferLevel = computed(() => isMulti.value && levelNotes.value.length > 0)
const sceneDefault = (i: number): boolean => !props.sheet && !limited.value && !preferLevel.value && i === 0
const levelDefault = (i: number): boolean => !props.sheet && !limited.value && preferLevel.value && i === 0

const sceneOpen = (n: PaneNote, i: number): boolean => isOpen(sceneKey(n), sceneDefault(i))
const levelOpen = (n: PaneNote, i: number): boolean => isOpen(levelKey(n), levelDefault(i))
const toggleFull = (k: string): void => { const s = new Set(expandedFull.value); if (!s.delete(k)) s.add(k); expandedFull.value = s }
const popRead = (n: PaneNote): void => openNote({ note: n.unit.note, ...(n.unit.page ? { page: n.unit.page } : {}) })

// 检测哪些展开的内联正文超过了 220px（只在真超长时显示底边渐隐与 [展开全文]）
const bodyEls = new Map<string, HTMLElement>()
const overflows = ref<ReadonlySet<string>>(new Set())
const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => measureOverflow()) : null
const setBodyEl = (k: string) => (el: unknown): void => {
  const prev = bodyEls.get(k)
  if (prev && prev !== el) ro?.unobserve(prev)
  if (el instanceof HTMLElement) {
    bodyEls.set(k, el)
    ro?.observe(el)
  } else {
    bodyEls.delete(k)
  }
}
function measureOverflow(): void {
  const over = new Set<string>()
  for (const [k, el] of bodyEls) if (el.scrollHeight > 224) over.add(k)
  overflows.value = over
}
watch([sceneNotes, levelNotes, folds, () => map.level?._id], () => void nextTick(measureOverflow), { flush: 'post' })
onBeforeUnmount(() => ro?.disconnect())

// 正文 @ 药丸拖上图（6A §5.9 零回退）
function markDraggable(el: HTMLElement): void { el.title = '按住拖到地图上'; el.style.cursor = 'grab' }
function pillSource(e: Event): { el: HTMLElement; source: PlaceSource } | null {
  const el = pane ? (e.target as HTMLElement).closest<HTMLElement>('.nw-pill[data-raw]') : null
  const source = el ? placeSource(refOfPill(el.dataset.raw ?? '', () => { const got = placeSource(refOfPill(el.dataset.raw ?? ''), { keep: true }); if (got) markDraggable(el) }), { keep: true }) : null
  return el && source ? { el, source } : null
}
function pillDown(e: PointerEvent): void { const got = pillSource(e); if (got) startDrag(e, got.source, () => {}) }
function pillOver(e: PointerEvent): void { const got = pillSource(e); if (got) markDraggable(got.el) }

const sections = computed(() => {
  const out: Array<{ id: 'scene' | 'level'; label: string; icon: string; dropKey: string; notes: Array<{ note: PaneNote; k: string; open: boolean; def: boolean; holder: HolderRef; holderName: string }> }> = []
  if (sceneNotes.value.length && scene.value) {
    out.push({
      id: 'scene',
      label: `本地图全局笔记 · ${scene.value.name || '当前地图'}`,
      icon: 'push-pin',
      dropKey: refKey(sceneHolder.value!),
      notes: sceneNotes.value.map((n, i) => ({ note: n, k: sceneKey(n), open: sceneOpen(n, i), def: sceneDefault(i), holder: sceneHolder.value!, holderName: scene.value!.name || '当前地图' })),
    })
  }
  if (isMulti.value && levelNotes.value.length && scene.value && map.level) {
    out.push({
      id: 'level',
      label: `本层笔记 · ${map.level.name || '本层'}`,
      icon: 'stack',
      dropKey: refKey(levelHolder.value!),
      notes: levelNotes.value.map((n, i) => ({ note: n, k: levelKey(n), open: levelOpen(n, i), def: levelDefault(i), holder: levelHolder.value!, holderName: `${scene.value!.name || '当前地图'} · ${map.level!.name || '本层'}` })),
    })
  }
  return out
})

const showEmptyDrop = computed(() => !noteCount.value && !linkCount.value && draggingNote.value && !!sceneHolder.value && !map.readOnly)
const sceneDropKey = computed(() => (sceneHolder.value ? refKey(sceneHolder.value) : undefined))

function noteMenu(secId: 'scene' | 'level', holderName: string): MenuItem[] {
  const off = map.readOnly ? { disabled: true, reason: '这个窗口只能查看，不能修改' } : {}
  return [
    { key: 'edit', label: '编辑', ...off },
    { key: 'read', label: '弹窗阅读' },
    { key: 'off', label: secId === 'level' ? `从本层「${holderName}」拿掉` : `从本地图全局拿掉`, sep: true, ...off },
  ]
}
async function runNoteMenu(k: string, row: { note: PaneNote; holder: HolderRef; holderName: string }): Promise<void> {
  if (k === 'read') popRead(row.note)
  else if (k === 'edit') openNote({ note: row.note.unit.note, ...(row.note.unit.page ? { page: row.note.unit.page } : {}), edit: true, holder: row.holder })
  else if (k === 'off') {
    try { await ops.takeOff(row.note.unit, { name: row.holderName, holder: row.holder }) } catch (err) { ops.fail('没能拿掉', err) }
  }
}
</script>

<template>
  <div v-if="showEmptyDrop" class="min-drop" :data-notes-drop="sceneDropKey" data-testid="map-intro-drop">
    <Icon name="push-pin" :size="14" />
    <span>松手挂到「本地图全局笔记」</span>
  </div>
  <section v-else-if="noteCount || linkCount" class="min-box" :class="{ 'is-drop': draggingNote && !map.readOnly }" :data-notes-drop="sceneDropKey" data-testid="map-intro-notes">
    <button v-if="sheet" type="button" class="min-summary" :aria-expanded="expanded" data-testid="map-intro-toggle" @click="expanded = !expanded">
      <Icon :name="expanded ? 'caret-down' : 'caret-right'" :size="14" />
      本图 · 笔记 {{ noteCount }} · 关联 {{ linkCount }}
    </button>
    <strong v-else class="min-title">{{ held.title.value }}</strong>
    <template v-if="!sheet || expanded">
      <TabRow v-model="tab" :tabs="tabs" label="本图笔记与关联">
        <template #end><HeldEnd :held="held" :page="tab" /></template>
      </TabRow>
      <div v-if="tab === 'related'" class="min-links">
        <HeldPane :held="held" page="related" />
      </div>
      <div v-else role="tabpanel" class="min-notes" @pointerdown="pillDown" @pointerover="pillOver" @dragstart="(e) => { if (pillSource(e)) e.preventDefault() }">
        <span v-if="!noteCount">本图还没有笔记</span>
        <div v-for="sec in sections" :key="sec.id" class="min-sec" :class="{ 'is-drop': draggingNote && !map.readOnly }" :data-notes-drop="sec.dropKey" :data-testid="`map-intro-${sec.id}`">
          <div class="min-sec__label">
            <Icon :name="sec.icon" :size="12" />
            <span class="min-sec__t">{{ sec.label }}</span>
            <span class="min-sec__n">({{ sec.notes.length }})</span>
          </div>
          <article v-for="row in sec.notes" :key="row.k" class="min-card" :class="{ 'is-open': row.open }" :data-testid="`map-intro-note-${row.note.unit.note}`">
            <header class="min-card__h">
              <button class="min-card__tog" type="button" :aria-expanded="row.open" :aria-label="row.open ? `收起「${row.note.name}」` : `展开「${row.note.name}」`" :data-testid="`map-intro-tog-${row.note.unit.note}`" @click="flip(row.k, row.def)">
                <Icon :name="row.open ? 'caret-down' : 'caret-right'" :size="12" />
              </button>
              <Icon :name="row.note.secret ? 'lock' : 'file-text'" :size="14" class="min-card__ic" />
              <button class="min-card__name" type="button" @click="sheet ? popRead(row.note) : flip(row.k, row.def)">{{ row.note.name }}</button>
              <button class="min-card__pop" type="button" title="弹窗阅读" aria-label="弹窗阅读" @click="popRead(row.note)"><Icon name="corners-out" :size="12" /></button>
              <MoreMenu class="min-card__more" :label="row.note.name" :items="noteMenu(sec.id, row.holderName)" :testid="`map-intro-menu-${row.note.unit.note}`" @select="runNoteMenu($event, row)" />
            </header>
            <div v-if="row.open" class="min-card__bodywrap">
              <div :ref="setBodyEl(row.k)" class="min-card__body" :class="{ 'is-clipped': !expandedFull.has(row.k) && overflows.has(row.k), 'is-full': expandedFull.has(row.k) }">
                <NoteRead :note="row.note.unit.note" :page="row.note.page" :on="{ holder: row.holder, name: row.holderName }" />
              </div>
              <div v-if="overflows.has(row.k)" class="min-card__foot">
                <button class="min-card__act" type="button" :data-testid="`map-intro-expand-${row.note.unit.note}`" @click="toggleFull(row.k)">{{ expandedFull.has(row.k) ? '收起长文' : '展开全文' }}</button>
                <button class="min-card__act" type="button" @click="popRead(row.note)">弹窗阅读 ↗</button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </template>
  </section>
</template>
