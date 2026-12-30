<script setup lang="ts">
// 共用笔记正文读写组件（§3.3）：顶级【笔记】页右栏（mode="page"）与轻浮窗（mode="window"）共用同一套阅读/编辑核心。
// 查看和编辑是同一个 NoteBody，切换时视觉行锚点不动；停手 2 秒、切换、挑点、离开先 settle；保活隐藏时不抢快捷键、不拿旧稿盖新文。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { fullImageSrc, noteImageSrc } from './image-src'
import { useLibViewStore } from '../../../stores/libview'
import { unitKey } from '../../../core/map/note-places'
import { findKey } from './find'
import { placesOf, type Place } from './places-of'
import { useNoteOps } from './note-ops'
import { putMenu, usePutNotes } from './pick-notes'
import { showBook } from './tree-state'
import SightRow from '../object/SightRow.vue'
import { noteModel } from '../../../core/map/note-rows'
import { places as movePlaces } from '../../../core/map/note-moves'
import { askMoveTo } from '../../kit/tree/ask'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import { askConfirm } from '../../kit/confirm'
import { downloadBytes } from '../../download'
import { useAppStore } from '../../../stores/app'
import { useCampaignStore } from '../../../stores/campaign'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { useUiStore } from '../../../stores/ui'
import { entriesText } from '../../../core/map/journal'
import { visibleEntries } from '../../../core/map/note-visibility'
import { bodyEnvOf, htmlToEntries } from '../../../core/map/note-body'
import { openRow } from '../table/open-row'
import { imageEntry } from '../../../core/map/ref-images'
import { docId } from '../../../core/map/ids'
import { linkTag } from '../../../core/map/note-tags'
import { noteKey } from '../../../core/map/note-index'
import { refKey, type HolderRef, type KeyInfo } from '../../../core/map/refs'
import NoteBody from './NoteBody.vue'
import NotePic from './NotePic.vue'
import NoteToc from './NoteToc.vue'
import { useToc } from './use-toc'
import PhoneBar from './PhoneBar.vue'
import EditTools from './EditTools.vue'
import MarkBar from './MarkBar.vue'
import FindBar from './FindBar.vue'
import { type InsertHooks } from './insert-items'
import { closeTop, isMac, keyText } from './layers'
import { fileOf, pickAsset, saveToMine, srcOf } from './asset-pick'
import { born as bornNote, noteLeave, openNote, opened, viewImage, type PinAt } from './open'
import { goPlace, infoOfPill, openTarget } from './open-target'
import { putBlock } from './commands'
import { usePills } from './use-pills'
import type { PillHit } from './views'

export interface Draft { holder?: HolderRef; /** 写在地图的这个位置：第一次写下去时一起放图钉。 */ pin?: PinAt; folder?: string | null; /** 写成这一篇的下级。 */ under?: string; /** 从 ＋ 建在最外层的。 */ top?: boolean; /** 写进一本好几页的日志里。 */ book?: string; name?: string; entries?: unknown[] }
const props = withDefaults(defineProps<{
  mode?: 'window' | 'page'
  winKey?: string
  /** page 模式下是否当前可见/活跃；保活隐藏时为 false，不抢快捷键。 */
  active?: boolean
  openId?: string
  openPage?: string
  edit?: boolean
  at?: number
  focus?: string
  find?: string
  holder?: HolderRef
  draft?: Draft
  backLabel?: string
}>(), { mode: 'window', active: true, winKey: undefined, openId: undefined, openPage: undefined, at: undefined, focus: undefined, find: undefined, holder: undefined, draft: undefined, backLabel: undefined })

const emit = defineEmits<{
  back: []
  openInPage: [target: { note: string; page?: string; edit: boolean }]
  openedNote: [id: string]
  deleted: []
}>()

const app = useAppStore(), campaign = useCampaignStore(), modal = useModalStore(), toast = useToastStore(), shell = useUiStore()
const isPage = computed(() => props.mode === 'page')
const phone = computed(() => shell.layout === 'narrow')
const root = ref<HTMLElement | null>(null)
const paneW = ref(800)
let paneObs: ResizeObserver | undefined

/** 键盘盖住窗口下边多高：正文让出这一截，工具条就贴在键盘上面；窄屏页态同步收起主底栏。 */
const covered = ref(0)
function fitKeyboard(): void {
  const v = window.visualViewport, box = root.value?.getBoundingClientRect()
  covered.value = v && box && phone.value ? Math.max(0, Math.round(box.bottom - v.offsetTop - v.height)) : 0
  if (isPage.value) shell.keyboardOpen = props.active && phone.value && editing.value && covered.value > 80
}
onMounted(() => {
  window.visualViewport?.addEventListener('resize', fitKeyboard)
  window.visualViewport?.addEventListener('scroll', fitKeyboard)
  if (root.value) {
    paneW.value = root.value.clientWidth || 800
    paneObs = new ResizeObserver((es) => { const w = es[0]?.contentRect.width; if (w) paneW.value = w })
    paneObs.observe(root.value)
  }
  fitKeyboard()
})
onBeforeUnmount(() => {
  window.visualViewport?.removeEventListener('resize', fitKeyboard)
  window.visualViewport?.removeEventListener('scroll', fitKeyboard)
  paneObs?.disconnect()
  if (isPage.value) shell.keyboardOpen = false
})
const say = (what: string, e: unknown): void => { toast.push('error', `${what}：${e instanceof Error ? e.message : String(e)}`) }

// ───── 哪一篇、哪一页 ─────
const noteId = ref(props.openId ?? ''), pageId = ref(props.openPage ?? '')
const { ui, look, act, spec } = usePills(() => (note.value ? { note: note.value.id, ...(page.value ? { page: page.value.id } : {}), name: title.value } : undefined), () => note.value?.id)
const map = ui.map
const note = computed(() => (noteId.value ? map.visibleById.get(noteId.value) ?? null : null))
const pages = computed(() => note.value?.pages ?? [])
const page = computed(() => (pageId.value ? pages.value.find((p) => p.id === pageId.value) : pages.value[0]) ?? null)
const lost = computed(() => !!noteId.value && (!note.value || !page.value))
const many = computed(() => pages.value.length > 1)
const savedTitle = computed(() => (!noteId.value ? '' : many.value ? page.value?.name ?? '' : note.value?.name ?? ''))
const EMPTY: unknown[] = ['']
const whole = computed(() => (page.value ? map.noteById.get(noteId.value)?.pages.find((p) => p.id === page.value!.id)?.entries ?? null : null))
const entries = computed<unknown[]>(() => (noteId.value ? whole.value ?? EMPTY : props.draft?.entries ?? EMPTY))
const blankPage = computed(() => !entriesText(entries.value).trim() && entries.value.every((e) => e === ''))

// ───── 标题 ─────
const typed = ref(props.draft?.name ?? ''), named = ref(!!props.draft?.name || !!props.openId)
const title = computed(() => (noteId.value && named.value && !titleOn.value ? savedTitle.value : typed.value))
const titleOn = ref(false)
const titleEl = ref<HTMLInputElement | null>(null)
const autoName = (l: readonly unknown[]): string => entriesText(visibleEntries(l)).split('\n').map((x) => x.trim()).find(Boolean)?.slice(0, 20) ?? ''
if (props.openId) typed.value = savedTitle.value
function rename(name: string): void {
  if (!noteId.value || !note.value || !name || name === savedTitle.value) return
  if (many.value) { map.renameNotePage(noteId.value, page.value!.id, name); return }
  const same = pages.value[0]?.name === note.value.name
  map.renameNoteAt(noteId.value, name)
  if (same && pages.value[0]) map.renameNotePage(noteId.value, pages.value[0].id, name)
}
function titleInput(e: Event): void { typed.value = (e.target as HTMLInputElement).value; named.value = !!typed.value.trim() }
function titleFocus(): void { typed.value = title.value; titleOn.value = true }
async function titleDone(): Promise<void> {
  if (!titleOn.value) return
  titleOn.value = false
  const name = typed.value.trim()
  try {
    if (!noteId.value) { if (name && !(body.value?.isDirty() && await body.value.flush() && noteId.value)) await create(entries.value); return }
    if (name) rename(name); else if (!many.value) { named.value = false; rename(autoName(entries.value) || '没有名字的笔记') } else typed.value = savedTitle.value
  } catch (e) { say('没能改名', e) }
}
function titleKey(e: KeyboardEvent): void {
  if (e.isComposing) return
  if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); void titleDone(); body.value?.focusStart() }
}

// ───── 存 ─────
const body = ref<InstanceType<typeof NoteBody> | null>(null)
const state = ref<'saved' | 'busy' | 'failed'>('saved'), why = ref('')
const status = computed(() => (state.value === 'failed' ? '没存上' : campaign.diskState === 'failed' ? '没存进磁盘' : state.value === 'busy' || (touched.value && campaign.diskState === 'pending') ? '保存中…' : noteId.value ? '已存' : ''))
const touched = ref(false)
function onState(s: 'saved' | 'busy' | 'failed', reason: string): void { state.value = s; why.value = reason; touched.value = true }
let creating: Promise<void> | null = null, made = false
let bornId = docId()
// 同一份草稿写入、选中和清理都用同一个图钉编号，不能在计算属性重算时重新分配。
const pinId = ref(docId())
const pin = computed(() => (props.draft?.pin ? { ...props.draft.pin, id: pinId.value } : null))
let undoBorn: (() => () => void) | null = null
const markBorn = (): void => { if (props.draft?.holder || pin.value) undoBorn ??= map.markNotes() }
function wrote(id: string): void {
  made = true; noteId.value = id; bornNote.value = id
  if (pin.value && map.current?._id === pin.value.scene) map.select('pin', pin.value.id)
  emit('openedNote', id)
}
const putIn = ref<{ folder: string | null; top: boolean; book: string | null; under?: string }>({ folder: props.draft?.folder ?? null, top: !!props.draft?.top, book: props.draft?.book ?? null, ...(props.draft?.under ? { under: props.draft.under } : {}) })
const born = (l: unknown[]): Parameters<typeof map.createNote>[0] => ({ id: bornId, name: typed.value.trim() || autoName(l) || '没有名字的笔记', folder: putIn.value.folder, ...(putIn.value.under ? { under: putIn.value.under } : {}), ...(putIn.value.top ? { top: true } : {}), entries: l, ...(props.draft?.holder ? { holder: props.draft.holder } : {}), ...(pin.value ? { pin: pin.value } : {}) })
function createNow(l: unknown[]): undefined { markBorn(); wrote(map.createNoteNow(born(l)!)); pageId.value = ''; return undefined }
async function create(l: unknown[]): Promise<void> {
  if (creating) { await creating; if (noteId.value && l !== entries.value) map.setNotePage(noteId.value, page.value!.id, l, true); return }
  creating = (async () => { if (putIn.value.book) putIn.value = { folder: await ops.folderOf({ kind: 'book', id: putIn.value.book }), top: false, book: null }; markBorn(); wrote(await map.createNote(born(l))); pageId.value = '' })()
  try { await creating } finally { creating = null }
}
const write = computed(() => {
  if (whyNot.value) return undefined
  const id = noteId.value, pid = page.value?.id ?? ''
  if (!id) return (l: unknown[], now?: boolean): Promise<void> | undefined => (l.every((x) => x === '') && !typed.value.trim() ? undefined : now ? createNow(l) : create(l))
  return (l: unknown[]): undefined => {
    map.setNotePage(id, pid, l, true)
    if (!named.value && !many.value && !titleOn.value) rename(autoName(l) || '没有名字的笔记')
    return undefined
  }
})
async function settle(): Promise<boolean> { await titleDone(); return (await body.value?.flush()) ?? true }
async function retry(): Promise<void> { if (await settle()) why.value = '' }
async function copyAll(): Promise<void> { try { await navigator.clipboard.writeText(body.value?.editor.getText({ blockSeparator: '\n' }) ?? ''); toast.push('success', '已复制全文') } catch (e) { say('没能复制', e) } }
function leave(again: () => void): boolean {
  if (skip) return true
  if (noteId.value && (body.value?.flushNow() ?? true)) { void titleDone(); tidy(); return true }
  if (!noteId.value && !body.value?.isDirty() && (!titleOn.value || !typed.value.trim())) return true
  if (asking) return false
  asking = true
  void settle().then(async (ok) => {
    try {
      if (!ok && !(await askConfirm({ title: '还有没存上的字', message: `${why.value || '没能写进存档'}。关掉的话，这些字就没了。`, confirmLabel: '不要了，关掉', cancelLabel: '回去', danger: true }))) return
      skip = true; tidy(); again(); skip = false
    } finally {
      asking = false
    }
  })
  return false
}
let skip = false, asking = false
function tidy(): void { if (!made || named.value || !noteId.value || !body.value?.blank) return; const id = noteId.value; made = false; noteId.value = ''; undoBorn = null; try { map.dropBorn(id, pin.value ?? undefined) } catch (e) { say('空笔记没能收掉', e) } }
onBeforeUnmount(() => { if (!made || !noteId.value || !undoBorn) return; const undo = undoBorn(); toast.push('undo', pin.value ? '已写在地图上' : `已写在「${ui.view(props.draft!.holder!).name || '这里'}」上`, { undo: () => { try { undo() } catch (e) { say('没能撤销', e) } } }) })
if (props.mode === 'window' && props.winKey) {
  noteLeave.set(props.winKey, leave)
  onBeforeUnmount(() => noteLeave.delete(props.winKey!))
}

// ───── 查看、编辑 ─────
const whyNot = computed(() => (map.readOnly ? '这个窗口只能看' : ''))
const editing = ref(!whyNot.value && (props.edit || !props.openId || blankPage.value))
const scroll = ref<HTMLElement | null>(null)
watch([editing, () => props.active], () => fitKeyboard())

async function setMode(on: boolean, at?: { x: number; y: number }): Promise<void> {
  if (on === editing.value || (on && whyNot.value)) return
  const b = body.value, box = scroll.value?.getBoundingClientRect(), keep = b && box ? b.anchor(box) : null, top = !scroll.value?.scrollTop
  if (!on) await settle()
  editing.value = on
  if (on && props.find && !finding.value) mark('')
  await nextTick()
  const hold = (): void => { if (!scroll.value) return; if (top) { scroll.value.scrollTop = 0; return } if (!keep || !b) return; const now = b.topOf(keep.pos); if (now !== null && Math.abs(now - keep.top) > 0.5) scroll.value.scrollTop += now - keep.top }
  hold()
  if (on && b) { if (at) b.focusAt(at.x, at.y); else b.focusStart(keep?.pos ?? 0) } else root.value?.focus({ preventScroll: true })
  hold(); requestAnimationFrame(hold)
}
let touch = false
function pressed(e: PointerEvent): void {
  touch = e.pointerType === 'touch'
  if (!editing.value && (e.target as HTMLElement).closest('.nw-pm')) root.value?.focus({ preventScroll: true })
}
/** 目录（§3.3）：正文区宽 < 620px 或窄屏自动浮层覆盖，防挤压正文。 */
const tocOverlay = computed(() => phone.value || paneW.value < 620)
const toc = useToc({ body, scroll, phone: tocOverlay, full: computed(() => ui.full.value), editing })
function dbl(e: MouseEvent): void { if (!editing.value && !touch && !(e.target as HTMLElement).closest('.nw-pill, input, button, [data-hidden]')) void setMode(true, { x: e.clientX, y: e.clientY }) }

function key(e: KeyboardEvent): void {
  if (!props.active) return
  if (e.isComposing || e.keyCode === 229) { e.stopPropagation(); return }
  if (e.defaultPrevented) return
  const mod = isMac ? e.metaKey : e.ctrlKey, k = e.key.toLowerCase()
  if (mod && !e.shiftKey && !e.altKey && k === 'e') { e.preventDefault(); void setMode(!editing.value) }
  else if (mod && !e.shiftKey && !e.altKey && k === 's') { e.preventDefault(); void settle() }
  else if (mod && !e.shiftKey && !e.altKey && k === 'f') { e.preventDefault(); finding.value = true }
}
/** Esc：page 模式绝不关主窗；window 模式最后一层关浮窗。 */
function escape(e: KeyboardEvent): void {
  if (!props.active) return
  if (e.key !== 'Escape' || e.isComposing || e.keyCode === 229 || tools.value?.asking()) return
  if ((e.target as HTMLElement).closest?.('.trt input')) return
  e.preventDefault(); e.stopPropagation()
  const b = body.value
  if (moreWhere.value) { moreWhere.value = false; return }
  if (closeTop()) return
  if (tocOverlay.value && toc.open.value) { toc.close(); return }
  if (editing.value && b?.snap.picked) { b.editor.commands.setTextSelection(b.editor.state.selection.to); return }
  if (editing.value && !(b?.blank && !typed.value.trim() && !noteId.value)) { void setMode(false); return }
  if (isPage.value) { if (phone.value) emit('back'); return }
  modal.escape()
}

// 切篇时（page 模式外部改 openId/openPage）干净重置
const gen = ref(0)
watch(() => [props.openId, props.openPage, props.draft] as const, ([id, pg, dr]) => {
  if (!isPage.value) return
  // A1：本草稿首次自动保存确认了正式 ID（openId === noteId 且没有新 draft / 换页），只确认身份不重建编辑器、不动焦点与撤销历史。
  if (id && id === noteId.value && !dr && (pg ?? '') === pageId.value) return
  last = ''
  pinId.value = docId()
  noteId.value = id ?? ''
  pageId.value = pg ?? ''
  bornId = docId()
  made = false; undoBorn = null; state.value = 'saved'; why.value = ''; touched.value = false
  moreWhere.value = false; backOpen.value = false; finding.value = false
  putIn.value = { folder: dr?.folder ?? null, top: !!dr?.top, book: dr?.book ?? null, ...(dr?.under ? { under: dr.under } : {}) }
  named.value = !!dr?.name || !!id
  typed.value = id ? savedTitle.value : dr?.name ?? ''
  editing.value = !whyNot.value && (!!props.edit || !id || blankPage.value)
  gen.value++
  void nextTick(() => {
    if (props.find) { finding.value = true; setTimeout(() => mark(props.find!), 80) }
    if (editing.value && (!id || blankPage.value)) titleEl.value?.focus()
  })
})
watch(() => props.find, (q) => {
  if (!isPage.value || !q) return
  finding.value = true
  void nextTick(() => setTimeout(() => mark(q), 80))
})

watch([noteId, () => page.value?.id, many, () => props.active], () => {
  if (!props.active) return
  opened.value = noteId.value ? unitKey({ note: noteId.value, page: many.value ? page.value?.id ?? null : null }) : null
}, { immediate: true })
onBeforeUnmount(() => { if (!isPage.value) opened.value = null })
onMounted(async () => {
  await nextTick()
  if (props.focus) setTimeout(() => body.value?.reveal(props.focus!), 80)
  if (props.find) { finding.value = isPage.value; setTimeout(() => mark(props.find!), 80) }
  if (!editing.value) { if (props.active) root.value?.focus({ preventScroll: true }); if (props.at !== undefined) setTimeout(() => (body.value?.editor.view.nodeDOM(props.at!) as HTMLElement | null)?.scrollIntoView?.({ block: 'start' }), 80); return }
  if (!props.openId || blankPage.value) titleEl.value?.focus(); else { body.value?.focusStart(props.at === undefined ? 0 : props.at - 1); if (props.at) body.value?.editor.commands.scrollIntoView() }
})

// ───── 出现在（前 3 颗直接显示，超过折进浮层）、文件夹、反向提及 ─────
const ops = useNoteOps(ui), putting = usePutNotes(ui)
const places = computed<Place[]>(() => (note.value ? placesOf(ui, note.value.id, many.value ? page.value?.id : undefined) : props.draft?.holder ? [{ key: refKey(props.draft.holder), name: ui.view(props.draft.holder).name, info: props.draft.holder, holder: null }] : []))
const shownPlaces = computed(() => places.value.slice(0, 3))
const extraPlaces = computed(() => places.value.length > 3 ? places.value.slice(3) : [])
const moreWhere = ref(false)
watch(() => places.value.length, (n) => { if (n <= 3) moreWhere.value = false })

const folder = computed(() => {
  const list = map.noteFolders, names: string[] = [], under = noteId.value ? undefined : putIn.value.under
  let id = noteId.value ? note.value?.folder ?? null : putIn.value.folder
  if (under) { const n = map.noteById.get(under); names.push(n?.name || '没有名字的笔记'); id = n?.folder ?? null; if (list.find((f) => f.id === id)?.note === under) id = list.find((f) => f.id === id)!.parent }
  for (let i = 0; id && i < 20; i++) {
    const f = list.find((x) => x.id === id)
    if (!f) break
    if (f.note !== (noteId.value || '') && !(!full.value && f.note && !map.visibleById.has(f.note) && map.noteById.has(f.note))) names.unshift(f.name || '没有名字的文件夹')
    id = f.parent
  }
  return names.join(' › ')
})
const folderText = computed(() => (many.value ? note.value?.name : putIn.value.book && !noteId.value ? map.noteById.get(putIn.value.book)?.name : folder.value || (outer.value ? '最外层' : '没放')))
const outer = computed(() => (noteId.value ? !!note.value && !note.value.folder && (note.value.top || !places.value.length) : putIn.value.top || !props.draft?.holder))

async function pickFolder(): Promise<void> {
  if (!(await settle())) return
  const n = note.value, mine = noteModel({ groups: { maps: [], people: [] }, notes: map.visibleNotes, folders: map.noteFolders, books: new Set(map.visibleNotes.filter((x) => x.pages.length > 1).map((x) => x.id)), placed: new Set(), order: 'manual', limited: !full.value, exists: (id) => map.noteById.has(id) }).roots.at(-1)!
  const boxOfFolder = (id: string) => map.noteFolders.find((f) => f.id === id && !!f.note && map.noteById.get(f.note)?.folder === f.id)
  const own = n && boxOfFolder(n.folder ?? '')?.note === n.id ? boxOfFolder(n.folder!) : undefined
  const at = own ? own.parent : n ? n.folder : putIn.value.folder, up = at ? boxOfFolder(at) : undefined
  const now = many.value ? { kind: 'book' as const, id: n!.id } : !n && putIn.value.book ? { kind: 'book' as const, id: putIn.value.book } : !n && putIn.value.under ? { kind: 'note' as const, id: putIn.value.under } : up ? { kind: 'note' as const, id: up.note! } : at ? { kind: 'folder' as const, id: at } : outer.value || own ? null : undefined, list = movePlaces(mine, now, own ? { kind: 'note' as const, id: n!.id } : null)
  const got = await askMoveTo({ title: '移到…', lead: `把「${title.value || '这一篇'}」移到`, choices: list.map((p) => ({ ...p, ...(p.key ? { icon: 'folder-simple' } : {}) })) })
  if (!got) return
  const to = list.find((p) => p.key === got.key)!
  if (!n) { putIn.value = { folder: to.box?.kind === 'folder' ? to.box.id : null, top: !to.box, book: to.box?.kind === 'book' ? to.box.id : null, ...(to.box?.kind === 'note' ? { under: to.box.id } : {}) }; return }
  try {
    const d = await ops.move({ do: 'file', unit: { note: n.id, page: many.value ? page.value!.id : null }, into: to.box, before: null })
    ops.undoToast(to.box ? `已放进「${to.label}」` : '已放到最外层', d.undo)
  } catch (e) { say('没能换文件夹', e) }
}
async function see(p: Place): Promise<void> { moreWhere.value = false; if (await settle()) goPlace(p, note.value ? { note: note.value.id, ...(page.value ? { page: page.value.id } : {}), name: title.value } : undefined) }
async function putTo(where: string): Promise<void> { if (await settle() && note.value) putting.to({ note: note.value.id, page: many.value ? page.value!.id : null }, title.value || '这一篇', where) }
async function takeOff(p: Place): Promise<void> { if (note.value) try { await ops.takeOff({ note: note.value.id, page: many.value ? page.value!.id : null }, p) } catch (e) { say('没能拿掉', e) } }
const elsewhere = computed(() => (!isPage.value && props.holder && note.value ? places.value.filter((p) => p.key !== refKey(props.holder!)).length : 0))
const hereName = computed(() => (props.holder ? ui.view(props.holder).name : ''))
async function onlyHere(): Promise<void> {
  if (!props.holder || !note.value || !(await settle())) return
  try {
    const r = map.duplicateNote(note.value.id, props.holder)
    noteId.value = r.note; pageId.value = ''
    toast.push('undo', `「${hereName.value}」现在有自己的一份了`, { undo: () => { try { r.undo(); noteId.value = props.openId ?? '' } catch (e) { say('没能撤销', e) } } })
  } catch (e) { say('没能单独留一份', e) }
}

/** 底部默认折叠的反向提及（严格按当前视角过滤，限知不泄秘密）。 */
const backOpen = ref(false)
interface Backlink { key: string; name: string; label: string; info: KeyInfo }
const backlinks = computed<Backlink[]>(() => {
  const n = note.value
  if (!n) return []
  const selfPrefix = noteKey(n.id), out: Backlink[] = [], seen = new Set<string>()
  const keys = many.value && page.value ? [noteKey(n.id), noteKey(n.id, page.value.id)] : [noteKey(n.id), ...n.pages.map((p) => noteKey(n.id, p.id))]
  for (const k of keys) for (const c of map.noteIndex.incoming(k)) {
    if (c.reason !== 'mention' || seen.has(c.source) || c.source === selfPrefix || c.source.startsWith(`${selfPrefix}/`)) continue
    seen.add(c.source)
    const v = ui.viewKey(c.source)
    if (!v || v.state === 'gone' || !v.name) continue
    if (v.info.kind === 'embedded' && map.thingState(v.info).state !== 'ok') continue
    out.push({ key: c.source, name: v.name, label: v.label, info: v.info })
  }
  return out
})
async function openBack(b: Backlink): Promise<void> {
  if (!(await settle())) return
  openTarget(b.info, note.value ? { note: note.value.id, ...(page.value ? { page: page.value.id } : {}), name: title.value } : undefined, b.name)
}

async function toBook(): Promise<void> {
  const id = noteId.value
  if (!id || !(await settle())) return
  if (isPage.value) { showBook(id); return }
  modal.closeThen(() => showBook(id), true)
}
async function openInPage(): Promise<void> {
  if (!note.value || !(await settle())) return
  emit('openInPage', { note: note.value.id, ...(many.value && page.value ? { page: page.value.id } : {}), edit: editing.value })
}

let last = ''
watch([() => page.value?.id, () => map.visibleNotes], ([id]) => {
  if (id && (!last || id === last || pages.value.some((p) => p.id === last))) { last = id; return }
  if (!last || !noteId.value) return
  const l = map.visibleNotes.filter((n) => n.pages.some((p) => p.id === last)); if (l.length === 1) { pageId.value = last; noteId.value = l[0]!.id }
}, { immediate: true })

// ───── 点了什么 ─────
const image = (src: string): Promise<string | null> => noteImageSrc(app, useLibViewStore(), src)
const fullSrc = (src: string): string => fullImageSrc(app, useLibViewStore(), src)
function onPill(h: PillHit): void { if (editing.value && !h.event.ctrlKey && !h.event.metaKey) tools.value?.openPill(h.pos); else void go(h.raw, h.text, h.event, h.pos) }
async function go(raw: string, text: string | null, e: MouseEvent | KeyboardEvent | undefined, pos: number): Promise<void> { const near = pos ? body.value?.nearOf(pos) : undefined; if (await settle()) void act(raw, text, e, near) }
function about(raw: string, text: string | null): { name: string; kind: string; icon: string; why?: string } | null {
  const info = infoOfPill(raw), l = look.value(raw, text), why = l.state ? { why: l.title ?? '' } : {}
  if (!info) return /^\{@link /.test(raw) && !/trpg:file/.test(raw) ? null : { name: l.text, kind: /^\{@link /.test(raw) ? '文件' : '资料', icon: l.icon, ...why }
  const v = ui.view(info)
  return { name: v.state === 'ok' ? v.name : l.text, kind: v.label, icon: l.icon, ...why }
}
const fromWeb = (h: string): unknown[] => htmlToEntries(h, bodyEnvOf({ journal: map.rawJournal, scenes: map.scenes }))
async function newNote(name: string): Promise<string> { try { return linkTag(name, { kind: 'note', note: await map.createNote({ name, folder: note.value?.folder ?? putIn.value.folder }) }) } catch (e) { say('没能新建', e); return '' } }
async function onImage(h: { src: string; title: string }): Promise<void> { if (!editing.value && (await settle())) viewImage(fullSrc(h.src), h.title) }
const inserts: InsertHooks = {
  viewImage: (src, title) => viewImage(fullSrc(src), title), keepImage: (src, name) => { void saveToMine({ src: fullSrc(src), name, kind: 'image' }).catch((e: unknown) => say('没能存', e)) },
  pickImage: (swap) => {
    const at = swap ?? body.value!.editor.state.selection.from
    pickAsset('reference', (p) => void put(at, (e) => {
      const data = imageEntry({ src: srcOf(p), ...(p.name ? { title: p.name } : {}) }), old = swap === undefined ? null : e.state.doc.nodeAt(swap)
      if (old?.type.name === 'image') { const { maxWidth, maxWidthUnits } = old.attrs.data as Record<string, unknown>; e.view.dispatch(e.state.tr.setNodeAttribute(swap!, 'data', { ...data, ...(maxWidth ? { maxWidth, maxWidthUnits } : {}) })) }
      else putBlock(e.state, (tr) => e.view.dispatch(tr), e.schema.nodes.image!.create({ data }))
    }))
  },
  pickFile: () => { const at = body.value!.editor.state.selection.from; pickAsset('attachment', (p) => { const f = fileOf(p), raw = f ? linkTag(p.name, { kind: 'file', file: f }) : /^https?:\/\//i.test(p.src) ? `{@link ${p.name.replace(/[|{}]/g, '')}|${p.src}}` : null; if (!raw) { toast.push('error', '这个文件没有存在本机，放不进来'); return } void put(at, (e) => e.commands.insertContent([{ type: 'pill', attrs: { raw } }, { type: 'text', text: ' ' }])) }) },
}
async function dropFiles(files: File[], pos: number): Promise<void> {
  if (!editing.value) await setMode(true)
  for (const f of files) {
    try {
      const src = await app.svc().assets.storeBytes(new Uint8Array(await f.arrayBuffer()), f.type)
      if (!src) throw new Error('这种图片格式放不进来')
      const title = /^image\.\w+$/.test(f.name) ? '' : f.name.replace(/\.\w+$/, '')
      await put(pos, (e) => putBlock(e.state, (tr) => e.view.dispatch(tr), e.schema.nodes.image!.create({ data: imageEntry({ src, ...(title ? { title } : {}) }) })))
    } catch (e) { say('这张图没能存进来', e) }
  }
}
async function put(pos: number, f: (e: InstanceType<typeof NoteBody>['editor']) => void): Promise<void> { await nextTick(); const e = body.value?.editor; if (!e) return; e.view.focus(); e.commands.setTextSelection(Math.min(pos, e.state.doc.content.size)); f(e) }
function step(k: 'undo' | 'redo'): void { const e = body.value!.editor; e.view.focus(); e.commands[k]() }
const tools = ref<InstanceType<typeof EditTools> | null>(null), addBtn = ref<HTMLElement | null>(null)
const toolsFront = computed(() => (isPage.value ? props.active && !modal.visible : modal.top?.key === props.winKey))

// ───── ⋯ ─────
const finding = ref(false), findInitial = ref('')
function mark(q: string): void { findInitial.value = q; const v = body.value?.editor.view; if (!v) return; v.dispatch(v.state.tr.setMeta(findKey, { q, at: 0 }).setMeta('addToHistory', false)); void nextTick(() => v.dom.querySelector('.nw-hit.is-now')?.scrollIntoView({ block: 'center' })) }
function startFind(q?: string): void { findInitial.value = q ?? ''; finding.value = true; if (q !== undefined) void nextTick(() => mark(q)) }
function stopFind(): void { finding.value = false; findInitial.value = ''; if (editing.value) body.value?.editor.view.focus(); else root.value?.focus({ preventScroll: true }) }
async function recognize(): Promise<void> {
  const b = body.value, n = b?.recognize() ?? 0
  if (!b || !n) { toast.push('info', '没有能认出来的骰式和检定', { ms: 2500 }); return }
  await settle()
  toast.push('undo', `认出 ${n} 处`, { undo: () => { b.editor.commands.undo(); void settle() } })
}
const secretNote = computed(() => (many.value ? !!page.value?.secret : !!note.value?.secret)), here = computed(() => ({ note: noteId.value, page: many.value ? page.value?.id ?? null : null }))
const full = computed(() => ui.full.value)
const covers = computed(() => body.value?.covers ?? { all: 0, shown: 0 })
const menu = computed<MenuItem[]>(() => {
  const off = map.readOnly ? { disabled: true, reason: '这个窗口只能看' } : {}, need = full.value ? off : { disabled: true, reason: '先切到全知' }
  return [
    ...(!full.value && covers.value.all ? [{ key: 'cover', label: covers.value.shown < covers.value.all ? '显示这篇的全部秘密' : '全部盖上' }] : []),
    { key: 'find', label: '在这篇里找' }, { key: 'pills', label: '认出正文里的骰式和检定', ...(whyNot.value ? { disabled: true, reason: whyNot.value } : {}) },
    { key: 'copy', label: '复制一份', sep: true, ...off }, { key: 'secret', label: secretNote.value ? '取消秘密' : '设为秘密', ...off },
    { key: 'export', label: '导出…', ...(full.value ? {} : { disabled: true, reason: '先切到全知' }) },
    { key: 'delete', label: '删除笔记', danger: true, sep: true, ...need },
  ]
})
async function onMenu(k: string): Promise<void> {
  const n = note.value
  if (k === 'find') { finding.value = true; return }
  if (k === 'cover') { if (covers.value.shown < covers.value.all) body.value?.showAll(); else body.value?.hideAll(); return }
  if (!n || !(await settle())) return
  if (k === 'pills') { await recognize(); return }
  try {
    if (k === 'copy') { await ops.copy(here.value, (id) => (isPage.value ? emit('openedNote', id) : openNote({ note: id }))) }
    else if (k === 'secret') await ops.setSecret(here.value, !secretNote.value)
    else if (k === 'export') downloadBytes(new TextEncoder().encode(map.exportNoteText(n.id, here.value.page)), `${title.value || '笔记'}.json`)
    else if (k === 'delete') {
      await ops.removeNote({ note: n.id, page: many.value ? page.value!.id : null }, () => { skip = true; if (isPage.value) emit('deleted'); else modal.pop(); skip = false })
    }
  } catch (e) { say('没做成', e) }
}

defineExpose({ settle, leave, setMode, startFind, noteId, editing })
</script>

<template>
  <section ref="root" class="nw" :class="{ 'nw--page': isPage }" tabindex="-1" :data-mode="editing ? 'edit' : 'view'" :data-phone="phone" :style="covered ? { paddingBottom: `${covered}px` } : undefined" :data-testid="isPage ? 'note-editor-pane' : 'note-window'" @keydown.capture="escape" @keydown="key" @pointerdown="pressed">
    <header class="nw-head">
      <button v-if="!isPage && modal.depth > 1" class="nw-ic" type="button" aria-label="退回上一页" title="退回上一页" data-testid="note-back" @click="modal.pop()"><Icon name="caret-left" :size="16" /></button>
      <button v-else-if="isPage && phone" class="nw-backbtn" type="button" data-testid="note-page-back" @click="emit('back')"><Icon name="caret-left" :size="16" /><span>{{ backLabel || '返回' }}</span></button>
      <input v-if="editing" ref="titleEl" class="nw-title nw-title--in" :data-autofocus="openId ? undefined : ''" :value="titleOn ? typed : title" placeholder="标题" aria-label="标题" maxlength="200" data-testid="note-title" @focus="titleFocus" @input="titleInput" @blur="titleDone" @keydown="titleKey">
      <h2 v-else class="nw-title" data-testid="note-title">{{ title || '没有名字的笔记' }}</h2>
      <span class="nw-state" :data-state="state === 'failed' || campaign.diskState === 'failed' ? 'failed' : state" role="status" data-testid="note-state">{{ status }}</span>
      <button v-if="!lost && toc.has.value" class="nw-tocbtn" type="button" :aria-pressed="toc.open.value" aria-label="目录" title="目录" data-testid="note-toc-button" @mousedown.prevent @click="toc.toggle()"><Icon name="list" :size="16" /><span v-if="!phone">目录</span></button>
      <div v-if="!lost" class="nw-mode" role="group" aria-label="查看还是编辑">
        <button type="button" :aria-pressed="!editing" :title="keyText('Ctrl+E')" data-testid="note-view" @click="setMode(false)">查看</button>
        <button type="button" :aria-pressed="editing" :disabled="!!whyNot" :title="whyNot || keyText('Ctrl+E')" data-testid="note-edit" @click="setMode(true)">编辑</button>
      </div>
      <MoreMenu v-if="note" label="这篇笔记" :items="menu" testid="note-menu" @select="onMenu" />
      <button v-if="!isPage && note" class="nw-ic" type="button" aria-label="在笔记页打开" title="在笔记页打开" data-testid="note-open-page" @click="openInPage"><Icon name="corners-out" :size="16" /></button>
      <button v-if="!isPage" class="nw-ic" type="button" aria-label="关闭" data-testid="note-close" @click="modal.requestClose()"><Icon name="x" :size="18" /></button>
    </header>
    <template v-if="!lost">
      <div class="nw-where" data-testid="note-where">
        <span v-if="places.length || (note && !map.readOnly)" class="nw-where__part"><span class="nw-where__k">出现在</span>
          <span v-for="p in shownPlaces" :key="p.key" class="nw-where__chip" :data-testid="`note-where-${p.key}`"><button class="nw-name" type="button" @click="see(p)">{{ p.name }}</button><button v-if="!map.readOnly && (p.holder || p.pins)" class="nw-where__x" type="button" :aria-label="`从「${p.name}」拿掉`" :title="`从「${p.name}」拿掉`" @click="takeOff(p)"><Icon name="x" :size="12" /></button></span>
          <span v-if="extraPlaces.length" class="nw-where__more">
            <button class="nw-name" type="button" :aria-expanded="moreWhere" data-testid="note-where-more" @click="moreWhere = !moreWhere">＋ 另外 {{ extraPlaces.length }} 处 ▾</button>
            <div v-if="moreWhere" class="nw-where__pop" data-testid="note-where-pop">
              <div v-for="p in places" :key="p.key" class="nw-where__poprow">
                <button class="nw-name" type="button" @click="see(p)">{{ p.name }}</button>
                <button v-if="!map.readOnly && (p.holder || p.pins)" class="nw-where__x" type="button" :aria-label="`从「${p.name}」拿掉`" :title="`从「${p.name}」拿掉`" @click="takeOff(p)"><Icon name="x" :size="12" /></button>
              </div>
            </div>
          </span>
          <MoreMenu v-if="note && !map.readOnly" class="nw-where__add" label="放到…" icon="plus" text="放到…" :items="putMenu()" testid="note-put" @select="putTo" />
        </span>
        <span class="nw-where__part"><span class="nw-where__k">文件夹</span><button v-if="editing" class="nw-name nw-where__folder" type="button" :disabled="map.readOnly" :title="map.readOnly ? '这个窗口只能看' : '换一个文件夹'" data-testid="note-folder" @click="pickFolder">{{ folderText }} ▾</button><span v-else class="nw-where__folder" data-testid="note-folder-text">{{ folderText }}</span></span>
        <button v-if="many && !props.openPage" class="nw-name nw-where__book" type="button" title="在笔记页里展开这一本" data-testid="note-pages" @click="toBook">整本 {{ pages.length }} 篇 ›</button>
      </div>
      <SightRow />
      <div v-if="state === 'failed'" class="nw-fail" role="alert" data-testid="note-fail"><span>没存上：{{ why }}。字都还在。</span><button class="nw-name" type="button" @click="retry">再试</button><button class="nw-name" type="button" @click="copyAll">复制全文</button></div>
      <div v-if="editing && body && !phone" class="nw-tools" role="toolbar" aria-label="编辑工具" data-testid="note-tools">
        <button ref="addBtn" class="nw-tb nw-tb--text" type="button" data-pop-owner aria-haspopup="menu" data-testid="note-insert" @mousedown.prevent @click="tools?.open(() => addBtn?.getBoundingClientRect() ?? null)"><Icon name="plus" :size="14" /><span>插入</span><Icon name="caret-down" :size="12" /></button>
        <i class="nw-tools__sep" aria-hidden="true" />
        <MarkBar :editor="body.editor" :snap="body.snap" @cite="tools?.openCite()" />
        <i class="nw-tools__sep" aria-hidden="true" />
        <button class="nw-tb" type="button" :disabled="!body.snap.undo" :title="`撤销  ${keyText('Ctrl+Z')}`" aria-label="撤销" data-testid="note-undo" @mousedown.prevent @click="step('undo')"><Icon name="arrow-u-up-left" :size="16" /></button>
        <button class="nw-tb" type="button" :disabled="!body.snap.redo" :title="`重做  ${keyText('Ctrl+Shift+Z')}`" aria-label="重做" data-testid="note-redo" @mousedown.prevent @click="step('redo')"><Icon name="arrow-u-up-right" :size="16" /></button>
      </div>
      <p v-if="editing && elsewhere" class="nw-also" data-testid="note-also">这篇还出现在另外 {{ elsewhere }} 处，改了都会变。<button class="nw-name" type="button" @click="onlyHere">只改{{ hereName }}这一处</button></p>
      <FindBar v-if="finding && body" :editor="body.editor" :initial="findInitial || props.find" @close="stopFind" />
      <div class="nw-main">
        <NoteToc v-if="toc.open.value" :items="toc.items.value" :current="toc.current.value" @jump="toc.jump" />
        <div v-show="!(tocOverlay && toc.open.value)" ref="scroll" class="nw-scroll" @dragover="(e) => { if (!editing && e.dataTransfer?.types.includes('Files')) e.preventDefault() }" @drop="(e) => { if (!editing && body?.dropAt(e)) e.preventDefault() }">
          <NoteBody v-if="noteId ? whole : true" ref="body" :key="gen" :note="noteId || undefined" :entries="entries" :editable="editing" :covered="!full" :write="write" :ask-key="(e) => tools?.key(e) ?? false" checkable :look="look" :image="image" :spec="spec" :html="fromWeb" @state="onState" @pill="onPill" @form="(p) => tools?.openPill(p)" @fail="(w) => toast.push('error', w)" @card="(raw) => go(raw, null, undefined, 0)" @image="onImage" @files="dropFiles" @row="(r, n) => openRow(r, n)" @dblclick="dbl">
            <EditTools v-if="editing && body?.root" ref="tools" :editor="body.editor" :snap="body.snap" :root="body.root" :ask="body.ask" :hooks="inserts" :touch="phone" :front="toolsFront" :spec="spec" :about="about" :new-note="newNote" @go="go" @card="(raw) => go(raw, null, undefined, 0)" @fail="(w) => toast.push('error', w)" />
          </NoteBody>
          <NotePic v-else-if="page?.src" :src="page.src" :video="page.type === 'video'" />
          <p v-else class="nw-gone">这一篇读不出来，原样留着。</p>
          <section v-if="note && backlinks.length" class="nw-back" data-testid="note-backlinks">
            <button class="nw-back__head" type="button" :aria-expanded="backOpen" data-testid="note-backlinks-toggle" @click="backOpen = !backOpen">
              <Icon :name="backOpen ? 'caret-down' : 'caret-right'" :size="14" />
              <span>相关与反向提及 ({{ backlinks.length }})</span>
            </button>
            <ul v-if="backOpen" class="nw-back__list">
              <li v-for="b in backlinks" :key="b.key">
                <button class="nw-name" type="button" @click="openBack(b)">{{ b.name }}</button>
                <span class="nw-back__kind">{{ b.label }}</span>
              </li>
            </ul>
          </section>
        </div>
      </div>
      <PhoneBar v-if="editing && body && phone" :editor="body.editor" :snap="body.snap" :spec="spec" :pill="tools?.pill ?? null" @insert="(at) => tools?.open(at)" @cite="tools?.openCite()" @step="step" @form="tools?.openForm()" @go="(e) => tools?.goPill(e)" @drop="tools?.drop()" @back="tools?.shut()" />
    </template>
    <p v-else class="nw-gone" data-testid="note-gone">这篇笔记打不开：已经删了，或者现在的视角看不到。</p>
  </section>
</template>
