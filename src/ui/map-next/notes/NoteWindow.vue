<script setup lang="ts">
// 笔记窗口（稿 §5.4）：标题、[查看] [编辑]、出现在、文件夹、工具条、正文。自己写的和导入的日志都是它。
//   查看和编辑是同一个正文组件，切换时看着的那一行停在原来的高度；停手 2 秒、切换、关窗自动存；没存上才问。
import { fullImageSrc, noteImageSrc } from './image-src'
import { useLibViewStore } from '../../../stores/libview'
import { unitKey } from '../../../core/map/note-places'
import { findKey } from './find'
import { placesOf, type Place } from './places-of'
import { useNoteOps } from './note-ops'
import { PUT, usePutNotes } from './pick-notes'
import { showBook } from './tree-state'
import SightRow from '../object/SightRow.vue'
import { noteModel } from '../../../core/map/note-rows'
import { places as movePlaces } from '../../../core/map/note-moves'
import { askMoveTo } from '../../kit/tree/ask'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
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
import { refKey, type HolderRef } from '../../../core/map/refs'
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
import { goPlace, infoOfPill } from './open-target'
import { putBlock } from './commands'
import { usePills } from './use-pills'
import type { PillHit } from './views'

export interface Draft { holder?: HolderRef; /** 写在地图的这个位置：第一次写下去时一起放图钉。 */ pin?: PinAt; folder?: string | null; /** 写成这一篇的下级。 */ under?: string; /** 从 ＋ 建在最外层的。 */ top?: boolean; /** 写进一本好几页的日志里。 */ book?: string; name?: string; entries?: unknown[] }
const props = defineProps<{ winKey: string; /** 哪一篇；新写的不给。 */ openId?: string; /** 停在哪一页。 */ openPage?: string; edit?: boolean; /** 停在正文的哪一处；编辑时光标落在那里。 */ at?: number; /** 打开后停在写着这个去处的那一处。 */ focus?: string; /** 打开后停在写着这几个字的第一处，标出来。 */ find?: string; /** 从哪个东西上打开的（只改这一处）。 */ holder?: HolderRef; draft?: Draft }>()
const app = useAppStore(), campaign = useCampaignStore(), modal = useModalStore(), toast = useToastStore(), shell = useUiStore()
const phone = computed(() => shell.layout === 'narrow')
/** 键盘盖住窗口下边多高：正文让出这一截，工具条就贴在键盘上面。 */
const covered = ref(0)
function fitKeyboard(): void { const v = window.visualViewport, box = root.value?.getBoundingClientRect(); covered.value = v && box && phone.value ? Math.max(0, Math.round(box.bottom - v.offsetTop - v.height)) : 0 }
onMounted(() => { window.visualViewport?.addEventListener('resize', fitKeyboard); window.visualViewport?.addEventListener('scroll', fitKeyboard); fitKeyboard() })
onBeforeUnmount(() => { window.visualViewport?.removeEventListener('resize', fitKeyboard); window.visualViewport?.removeEventListener('scroll', fitKeyboard) })
const say = (what: string, e: unknown): void => { toast.push('error', `${what}：${e instanceof Error ? e.message : String(e)}`) }

// ───── 哪一篇、哪一页 ─────
const noteId = ref(props.openId ?? ''), pageId = ref(props.openPage ?? '')
const { ui, look, act, spec } = usePills(() => (note.value ? { note: note.value.id, ...(page.value ? { page: page.value.id } : {}), name: title.value } : undefined), () => note.value?.id)
const map = ui.map
/** 这个视角看得到的这一篇；看不到、已经删了 = null。 */
const note = computed(() => (noteId.value ? map.visibleById.get(noteId.value) ?? null : null))
const pages = computed(() => note.value?.pages ?? [])
const page = computed(() => (pageId.value ? pages.value.find((p) => p.id === pageId.value) : pages.value[0]) ?? null)
const lost = computed(() => !!noteId.value && (!note.value || !page.value))
/** 一本好几页的：标题是这一页的名字。 */
const many = computed(() => pages.value.length > 1)
const savedTitle = computed(() => (!noteId.value ? '' : many.value ? page.value?.name ?? '' : note.value?.name ?? ''))
const EMPTY: unknown[] = ['']
/** 正文给完整的，限知下由正文组件盖着（没露出来的字不进页面）。 */
const whole = computed(() => (page.value ? map.noteById.get(noteId.value)?.pages.find((p) => p.id === page.value!.id)?.entries ?? null : null))
const entries = computed<unknown[]>(() => (noteId.value ? whole.value ?? EMPTY : props.draft?.entries ?? EMPTY))
const blankPage = computed(() => !entriesText(entries.value).trim() && entries.value.every((e) => e === ''))

// ───── 标题 ─────
/** 没写标题：拿正文开头几个看得见的字当名字，写着写着跟着变，直到自己起了名。 */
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
/** 这个窗口里真的改过：没改过不显示「保存中」。 */
const touched = ref(false)
function onState(s: 'saved' | 'busy' | 'failed', reason: string): void { state.value = s; why.value = reason; touched.value = true }
let creating: Promise<void> | null = null, made = false
/** 编号先定好：页面要关时当场建的，和还在路上的那次是同一篇，不会建出两篇。 */
const bornId = docId()
const pin = props.draft?.pin ? { ...props.draft.pin, id: docId() } : null
/** 写在地点上、地图上的：关窗以后给一步撤销，回到还没写的时候。 */
let undoBorn: (() => () => void) | null = null
const markBorn = (): void => { if (props.draft?.holder || pin) undoBorn ??= map.markNotes() }
function wrote(id: string): void { made = true; noteId.value = id; bornNote.value = id; if (pin && map.current?._id === pin.scene) map.select('pin', pin.id) }
/** 还没写出来的这一篇要放进哪个文件夹；顶上「文件夹 ▾」能先改。 */
const putIn = ref<{ folder: string | null; top: boolean; book: string | null; under?: string }>({ folder: props.draft?.folder ?? null, top: !!props.draft?.top, book: props.draft?.book ?? null, ...(props.draft?.under ? { under: props.draft.under } : {}) })
const born = (l: unknown[]): Parameters<typeof map.createNote>[0] => ({ id: bornId, name: typed.value.trim() || autoName(l) || '没有名字的笔记', folder: putIn.value.folder, ...(putIn.value.under ? { under: putIn.value.under } : {}), ...(putIn.value.top ? { top: true } : {}), entries: l, ...(props.draft?.holder ? { holder: props.draft.holder } : {}), ...(pin ? { pin } : {}) })
function createNow(l: unknown[]): undefined { markBorn(); wrote(map.createNoteNow(born(l)!)); pageId.value = ''; return undefined }
/** 第一次真写了才有这一篇（并放到打开它的那个东西上）。 */
async function create(l: unknown[]): Promise<void> {
  if (creating) { await creating; if (noteId.value && l !== entries.value) map.setNotePage(noteId.value, page.value!.id, l, true); return }
  creating = (async () => { if (putIn.value.book) putIn.value = { folder: await ops.folderOf({ kind: 'book', id: putIn.value.book }), top: false, book: null }; markBorn(); wrote(await map.createNote(born(l))); pageId.value = '' })()
  try { await creating } finally { creating = null }
}
/** 写到哪一篇哪一页，在交给正文的那一刻就定死：换了页，旧正文最后那一下也只写回它自己那一页。 */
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
/** 关窗、换页前：还有没存上的字才问一句。 */
function leave(again: () => void): boolean {
  if (skip) return true
  if (noteId.value && (body.value?.flushNow() ?? true)) { void titleDone(); tidy(); return true }
  if (!noteId.value && !body.value?.isDirty() && (!titleOn.value || !typed.value.trim())) return true
  void settle().then(async (ok) => {
    if (!ok && !(await askConfirm({ title: '还有没存上的字', message: `${why.value || '没能写进存档'}。关掉的话，这些字就没了。`, confirmLabel: '不要了，关掉', cancelLabel: '回去', danger: true }))) return
    skip = true; tidy(); again(); skip = false
  })
  return false
}
let skip = false
/** 新写的这一篇，标题和正文最后都空着：不留下空笔记。 */
function tidy(): void { if (!made || named.value || !noteId.value || !body.value?.blank) return; const id = noteId.value; made = false; noteId.value = ''; undoBorn = null; try { map.dropBorn(id, pin ?? undefined) } catch (e) { say('空笔记没能收掉', e) } }
onBeforeUnmount(() => { if (!made || !noteId.value || !undoBorn) return; const undo = undoBorn(); toast.push('undo', pin ? '已写在地图上' : `已写在「${ui.view(props.draft!.holder!).name || '这里'}」上`, { undo: () => { try { undo() } catch (e) { say('没能撤销', e) } } }) })
noteLeave.set(props.winKey, leave)
onBeforeUnmount(() => noteLeave.delete(props.winKey))

// ───── 查看、编辑 ─────
const whyNot = computed(() => (map.readOnly ? '这个窗口只能看' : ''))
const editing = ref(!whyNot.value && (props.edit || !props.openId || blankPage.value))
const scroll = ref<HTMLElement | null>(null)
/** 切过去、切回来，看着的那一行停在原来的高度。 */
async function setMode(on: boolean, at?: { x: number; y: number }): Promise<void> {
  if (on === editing.value || (on && whyNot.value)) return
  const b = body.value, box = scroll.value?.getBoundingClientRect(), keep = b && box ? b.anchor(box) : null, top = !scroll.value?.scrollTop
  if (!on) await settle()
  editing.value = on
  if (on && props.find && !finding.value) mark('')
  await nextTick()
  // WebKit 拿焦点时会自己滚一下，所以拿完焦点、画完一帧各再对一次
  //   本来就在最顶上：留在最顶上，正文整个让出工具条，第一行不被盖住
  const hold = (): void => { if (!scroll.value) return; if (top) { scroll.value.scrollTop = 0; return } if (!keep || !b) return; const now = b.topOf(keep.pos); if (now !== null && Math.abs(now - keep.top) > 0.5) scroll.value.scrollTop += now - keep.top }
  hold()
  if (on && b) { if (at) b.focusAt(at.x, at.y); else b.focusStart(keep?.pos ?? 0) } else root.value?.focus({ preventScroll: true })
  hold(); requestAnimationFrame(hold)
}
/** 双击正文里任何一个字就进编辑，光标落在那里；手机上只认按钮。 */
let touch = false
function pressed(e: PointerEvent): void {
  touch = e.pointerType === 'touch'
  // 查看时点正文：编辑器会把别处的焦点拿掉又不接着，焦点先收到窗口上，Ctrl+F、Esc 才管用
  if (!editing.value && (e.target as HTMLElement).closest('.nw-pm')) root.value?.focus({ preventScroll: true })
}
/** 目录（稿 §5.4.16）。 */
const toc = useToc({ body, scroll, phone, full: computed(() => ui.full.value), editing })
function dbl(e: MouseEvent): void { if (!editing.value && !touch && !(e.target as HTMLElement).closest('.nw-pill, input, button, [data-hidden]')) void setMode(true, { x: e.clientX, y: e.clientY }) }
const root = ref<HTMLElement | null>(null)
function key(e: KeyboardEvent): void {
  if (e.isComposing || e.keyCode === 229) { e.stopPropagation(); return }
  if (e.defaultPrevented) return
  const mod = isMac ? e.metaKey : e.ctrlKey, k = e.key.toLowerCase()
  if (mod && !e.shiftKey && !e.altKey && k === 'e') { e.preventDefault(); void setMode(!editing.value) }
  else if (mod && !e.shiftKey && !e.altKey && k === 's') { e.preventDefault(); void settle() }
  else if (mod && !e.shiftKey && !e.altKey && k === 'f') { e.preventDefault(); finding.value = true }
}
/** Esc 一层一层退：小窗、单子 → 选中 → 回到查看 → 这个窗口。编辑器底子会把 Esc 一律当成自己收了，所以在进门时就判断，不等它冒上来。 */
function escape(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || e.isComposing || e.keyCode === 229 || tools.value?.asking()) return // 打 / 出来的单子由它自己收，打的字留着
  if ((e.target as HTMLElement).closest?.('.trt input')) return // 资料表里正在打字：Esc 只收那一格
  e.preventDefault(); e.stopPropagation()
  const b = body.value
  if (closeTop()) return
  if (phone.value && toc.open.value) { toc.close(); return }
  if (editing.value && b?.snap.picked) { b.editor.commands.setTextSelection(b.editor.state.selection.to); return }
  if (editing.value && !(b?.blank && !typed.value.trim() && !noteId.value)) { void setMode(false); return }
  modal.escape()
}
// 左栏里正打开的那一篇是选中的样子
watch([noteId, () => page.value?.id, many], () => { opened.value = noteId.value ? unitKey({ note: noteId.value, page: many.value ? page.value?.id ?? null : null }) : null }, { immediate: true })
onBeforeUnmount(() => { opened.value = null })
onMounted(async () => {
  await nextTick()
  if (props.focus) setTimeout(() => body.value?.reveal(props.focus!), 80)
  if (props.find) setTimeout(() => mark(props.find!), 80)
  if (!editing.value) { root.value?.focus({ preventScroll: true }); if (props.at !== undefined) setTimeout(() => (body.value?.editor.view.nodeDOM(props.at!) as HTMLElement | null)?.scrollIntoView?.({ block: 'start' }), 80); return }
  if (!props.openId || blankPage.value) titleEl.value?.focus(); else { body.value?.focusStart(props.at === undefined ? 0 : props.at - 1); if (props.at) body.value?.editor.commands.scrollIntoView() }
})

// ───── 出现在、文件夹 ─────
const ops = useNoteOps(ui), putting = usePutNotes(ui)
const places = computed<Place[]>(() => (note.value ? placesOf(ui, note.value.id, many.value ? page.value?.id : undefined) : props.draft?.holder ? [{ key: refKey(props.draft.holder), name: ui.view(props.draft.holder).name, info: props.draft.holder, holder: null }] : []))
const folder = computed(() => {
  const list = map.noteFolders, names: string[] = [], under = noteId.value ? undefined : putIn.value.under
  let id = noteId.value ? note.value?.folder ?? null : putIn.value.folder
  if (under) { const n = map.noteById.get(under); names.push(n?.name || '没有名字的笔记'); id = n?.folder ?? null; if (list.find((f) => f.id === id)?.note === under) id = list.find((f) => f.id === id)!.parent }
  for (let i = 0; id && i < 20; i++) {
    const f = list.find((x) => x.id === id)
    if (!f) break
    // 装自己下级的那一层不写；限知下看不见的那一篇，名字不写
    if (f.note !== (noteId.value || '') && !(!full.value && f.note && !map.visibleById.has(f.note) && map.noteById.has(f.note))) names.unshift(f.name || '没有名字的文件夹')
    id = f.parent
  }
  return names.join(' › ')
})
const folderText = computed(() => (many.value ? note.value?.name : putIn.value.book && !noteId.value ? map.noteById.get(putIn.value.book)?.name : folder.value || (outer.value ? '最外层' : '没放')))
const outer = computed(() => (noteId.value ? !!note.value && !note.value.folder && (note.value.top || !places.value.length) : putIn.value.top || !props.draft?.holder))
/** 换文件夹：和左栏「移到…」同一个小窗、同一个动作。还没写出来的先记着放哪。 */
async function pickFolder(): Promise<void> {
  if (!(await settle())) return
  const n = note.value, mine = noteModel({ groups: { maps: [], people: [], items: [], entries: [] }, notes: map.visibleNotes, folders: map.noteFolders, books: new Set(map.visibleNotes.filter((x) => x.pages.length > 1).map((x) => x.id)), placed: new Set(), order: 'manual', limited: !full.value, exists: (id) => map.noteById.has(id) }).roots.at(-1)!
  // 现在在哪：装下级的文件夹认成它那一篇；自己带下级的，算它所在的那一层，自己和下面的不能选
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
async function see(p: Place): Promise<void> { if (await settle()) goPlace(p, note.value ? { note: note.value.id, ...(page.value ? { page: page.value.id } : {}), name: title.value } : undefined) }
/** “出现在”旁边的 ＋：字先存好再去挑，回来还在原来的地方接着写。 */
async function putTo(where: string): Promise<void> { if (await settle() && note.value) putting.to({ note: note.value.id, page: many.value ? page.value!.id : null }, title.value || '这一篇', where) }
async function takeOff(p: Place): Promise<void> { if (note.value) try { await ops.takeOff({ note: note.value.id, page: many.value ? page.value!.id : null }, p) } catch (e) { say('没能拿掉', e) } }
/** 从某个东西打开、这篇又还放在别处：改了都会变，要的话只给这一处单独留一份。 */
const elsewhere = computed(() => (props.holder && note.value ? places.value.filter((p) => p.key !== refKey(props.holder!)).length : 0))
const hereName = computed(() => (props.holder ? ui.view(props.holder).name : ''))
async function onlyHere(): Promise<void> {
  if (!props.holder || !note.value || !(await settle())) return
  try {
    const r = map.duplicateNote(note.value.id, props.holder)
    noteId.value = r.note; pageId.value = ''
    toast.push('undo', `「${hereName.value}」现在有自己的一份了`, { undo: () => { try { r.undo(); noteId.value = props.openId ?? '' } catch (e) { say('没能撤销', e) } } })
  } catch (e) { say('没能单独留一份', e) }
}

// ───── 一本好几页的：选一篇 ─────
/** 换了一页才换一个正文组件；第一次建成笔记、单独留一份都还是原来那个，光标和撤销不断。 */
const gen = ref(0)
/** 「整本 N 篇」：去左栏，展开到这一本。 */
async function toBook(): Promise<void> { const id = noteId.value; if (!(await settle())) return; modal.closeThen(() => showBook(id!), true) }
/** 这一本被拆开、撤销又合回去：页编号不变，跟着正看的那一页走。 */
let last = ''
watch(() => [page.value?.id, map.visibleNotes] as const, ([id]) => {
  if (id && (!last || id === last || pages.value.some((p) => p.id === last))) { last = id; return }
  if (!last || !noteId.value) return
  const l = map.visibleNotes.filter((n) => n.pages.some((p) => p.id === last)); if (l.length === 1) { pageId.value = last; noteId.value = l[0]!.id }
}, { immediate: true })

// ───── 点了什么 ─────
const image = (src: string): Promise<string | null> => noteImageSrc(app, useLibViewStore(), src)
const fullSrc = (src: string): string => fullImageSrc(app, useLibViewStore(), src)
/** 查看时点了就做；编辑时出小窗，按住 Ctrl（苹果电脑 ⌘）点等于查看时点。 */
function onPill(h: PillHit): void { if (editing.value && !h.event.ctrlKey && !h.event.metaKey) tools.value?.openPill(h.pos); else void go(h.raw, h.text, h.event, h.pos) }
async function go(raw: string, text: string | null, e: MouseEvent | KeyboardEvent | undefined, pos: number): Promise<void> { const near = pos ? body.value?.nearOf(pos) : undefined; if (await settle()) void act(raw, text, e, near) }
/** 小窗标题上写的：这个名字指着谁、是什么、出了什么毛病。 */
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
/** 粘进来、拖进来的图：存进存档的图片库，在那个地方放一块。 */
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
/** 去素材库挑完回来：放在离开时光标在的地方。 */
async function put(pos: number, f: (e: InstanceType<typeof NoteBody>['editor']) => void): Promise<void> { await nextTick(); const e = body.value?.editor; if (!e) return; e.view.focus(); e.commands.setTextSelection(Math.min(pos, e.state.doc.content.size)); f(e) }
function step(k: 'undo' | 'redo'): void { const e = body.value!.editor; e.view.focus(); e.commands[k]() }
const tools = ref<InstanceType<typeof EditTools> | null>(null), addBtn = ref<HTMLElement | null>(null)

// ───── ⋯ ─────
const finding = ref(false)
/** 从左栏搜到、点开的：停在那一句，字标着；点进去改或再找别的就去掉。 */
function mark(q: string): void { const v = body.value?.editor.view; if (!v) return; v.dispatch(v.state.tr.setMeta(findKey, { q, at: 0 }).setMeta('addToHistory', false)); void nextTick(() => v.dom.querySelector('.nw-hit.is-now')?.scrollIntoView({ block: 'center' })) }
function stopFind(): void { finding.value = false; if (editing.value) body.value?.editor.view.focus(); else root.value?.focus({ preventScroll: true }) }
/** 以前写好的字一次认完。 */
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
    if (k === 'copy') { await ops.copy(here.value, (id) => openNote({ note: id })) }
    else if (k === 'secret') await ops.setSecret(here.value, !secretNote.value)
    else if (k === 'export') downloadBytes(new TextEncoder().encode(map.exportNoteText(n.id, here.value.page)), `${title.value || '笔记'}.json`)
    else if (k === 'delete') {
      await ops.removeNote({ note: n.id, page: many.value ? page.value!.id : null }, () => { skip = true; modal.pop(); skip = false })
    }
  } catch (e) { say('没做成', e) }
}
</script>

<template>
  <section ref="root" class="nw" tabindex="-1" :data-mode="editing ? 'edit' : 'view'" :data-phone="phone" :style="covered ? { paddingBottom: `${covered}px` } : undefined" data-testid="note-window" @keydown.capture="escape" @keydown="key" @pointerdown="pressed">
    <header class="nw-head">
      <button v-if="modal.depth > 1" class="nw-ic" type="button" aria-label="退回上一页" title="退回上一页" data-testid="note-back" @click="modal.pop()"><Icon name="caret-left" :size="16" /></button>
      <input v-if="editing" ref="titleEl" class="nw-title nw-title--in" :data-autofocus="openId ? undefined : ''" :value="titleOn ? typed : title" placeholder="标题" aria-label="标题" maxlength="200" data-testid="note-title" @focus="titleFocus" @input="titleInput" @blur="titleDone" @keydown="titleKey">
      <h2 v-else class="nw-title" data-testid="note-title">{{ title || '没有名字的笔记' }}</h2>
      <span class="nw-state" :data-state="state === 'failed' || campaign.diskState === 'failed' ? 'failed' : state" role="status" data-testid="note-state">{{ status }}</span>
      <button v-if="!lost && toc.has.value" class="nw-tocbtn" type="button" :aria-pressed="toc.open.value" aria-label="目录" title="目录" data-testid="note-toc-button" @mousedown.prevent @click="toc.toggle()"><Icon name="list" :size="16" /><span v-if="!phone">目录</span></button>
      <div v-if="!lost" class="nw-mode" role="group" aria-label="查看还是编辑">
        <button type="button" :aria-pressed="!editing" :title="keyText('Ctrl+E')" data-testid="note-view" @click="setMode(false)">查看</button>
        <button type="button" :aria-pressed="editing" :disabled="!!whyNot" :title="whyNot || keyText('Ctrl+E')" data-testid="note-edit" @click="setMode(true)">编辑</button>
      </div>
      <MoreMenu v-if="note" label="这篇笔记" :items="menu" testid="note-menu" @select="onMenu" />
      <button class="nw-ic" type="button" aria-label="关闭" data-testid="note-close" @click="modal.requestClose()"><Icon name="x" :size="18" /></button>
    </header>
    <template v-if="!lost">
      <div class="nw-where" data-testid="note-where">
        <span v-if="places.length || (editing && note)" class="nw-where__part"><span class="nw-where__k">出现在</span>
          <span v-for="p in places" :key="p.key" class="nw-where__chip"><button class="nw-name" type="button" @click="see(p)">{{ p.name }}</button><button v-if="editing && p.holder" class="nw-where__x" type="button" :aria-label="`从「${p.name}」拿掉`" :title="`从「${p.name}」拿掉`" @click="takeOff(p)"><Icon name="x" :size="12" /></button></span>
          <MoreMenu v-if="editing && note" class="nw-where__add" label="再放到一处" icon="plus" :items="PUT" testid="note-put" @select="putTo" />
        </span>
        <span class="nw-where__part"><span class="nw-where__k">文件夹</span><button v-if="editing" class="nw-name nw-where__folder" type="button" :disabled="map.readOnly" :title="map.readOnly ? '这个窗口只能看' : '换一个文件夹'" data-testid="note-folder" @click="pickFolder">{{ folderText }} ▾</button><span v-else class="nw-where__folder" data-testid="note-folder-text">{{ folderText }}</span></span>
        <button v-if="many && !props.openPage" class="nw-name nw-where__book" type="button" title="在左栏里展开这一本" data-testid="note-pages" @click="toBook">整本 {{ pages.length }} 篇 ›</button>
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
      <FindBar v-if="finding && body" :editor="body.editor" @close="stopFind" />
      <div class="nw-main">
      <NoteToc v-if="toc.open.value" :items="toc.items.value" :current="toc.current.value" @jump="toc.jump" />
      <div v-show="!(phone && toc.open.value)" ref="scroll" class="nw-scroll" @dragover="(e) => { if (!editing && e.dataTransfer?.types.includes('Files')) e.preventDefault() }" @drop="(e) => { if (!editing && body?.dropAt(e)) e.preventDefault() }">
        <NoteBody v-if="noteId ? whole : true" ref="body" :key="gen" :note="noteId || undefined" :entries="entries" :editable="editing" :covered="!full" :write="write" :ask-key="(e) => tools?.key(e) ?? false" checkable :look="look" :image="image" :spec="spec" :html="fromWeb" @state="onState" @pill="onPill" @form="(p) => tools?.openPill(p)" @fail="(w) => toast.push('error', w)" @card="(raw) => go(raw, null, undefined, 0)" @image="onImage" @files="dropFiles" @row="(r, n) => openRow(r, n)" @dblclick="dbl">
          <EditTools v-if="editing && body?.root" ref="tools" :editor="body.editor" :snap="body.snap" :root="body.root" :ask="body.ask" :hooks="inserts" :touch="phone" :front="modal.top?.key === winKey" :spec="spec" :about="about" :new-note="newNote" @go="go" @card="(raw) => go(raw, null, undefined, 0)" @fail="(w) => toast.push('error', w)" />
        </NoteBody>
        <NotePic v-else-if="page?.src" :src="page.src" :video="page.type === 'video'" />
        <p v-else class="nw-gone">这一篇读不出来，原样留着。</p>
      </div>
      </div>
      <PhoneBar v-if="editing && body && phone" :editor="body.editor" :snap="body.snap" :spec="spec" :pill="tools?.pill ?? null" @insert="(at) => tools?.open(at)" @cite="tools?.openCite()" @step="step" @form="tools?.openForm()" @go="(e) => tools?.goPill(e)" @drop="tools?.drop()" @back="tools?.shut()" />
    </template>
    <p v-else class="nw-gone" data-testid="note-gone">这篇笔记打不开：已经删了，或者现在的视角看不到。</p>
  </section>
</template>
