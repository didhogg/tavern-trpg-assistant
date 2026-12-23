<script setup lang="ts">
// 笔记弹窗（P8-5E，设计 E03）：阅读态默认，[编辑] / [完成] 切换，打字自动保存；左边是页目录（窄屏收成下拉），右边正文；最后一项是这篇笔记自己的「相关」。
//   限知下：整页内容和原文一模一样（没有被过滤掉任何东西）的页照常可改；有被去掉的部分的页只读（不拿过滤后的内容覆盖原文）；整篇删除、完整导出请切到全知。只读窗口 / 只读存档不能改。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import DOMPurify from 'dompurify'
import { markRaw } from 'vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import SelectField from '../../kit/SelectField.vue'
import { askConfirm } from '../../kit/confirm'
import { downloadBytes } from '../../download'
import { useAppStore } from '../../../stores/app'
import { useCampaignStore } from '../../../stores/campaign'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { NOTE_TEMPLATES } from '../../../core/map/note-templates'
import { noteKey } from '../../../core/map/note-index'
import { relatedOfNote, groupRelated, REL_REASON_LABEL } from '../../../core/map/note-related'
import { parseKey, refKey, type HolderRef } from '../../../core/map/refs'
import type { Note } from '../../../core/map/journal'
import NoteEditor from './NoteEditor.vue'
import { askLink, askNote, noteKeyOf, noteLeave, openAttachTo, openNote } from './open'
import { needleOf, openTarget } from './open-target'
import { pageOrderIn } from '../../../core/map/note-order'
import { askText, askWebLink, fileOf, pickAsset, srcOf } from './asset-pick'
import { linkTag } from '../../../core/map/note-tags'
import { useNotesUi } from './use-notes'
import { usePillClick } from './pill-click'
import { infoOfPill, pillIcon } from './open-target'
import { pillLabel, type PillState } from './note-extensions'
import type { SuggestItem } from './note-extensions'

const props = defineProps<{ openId?: string; page?: string; edit?: boolean; /** 新建笔记的草稿：第一次真写了才建笔记（并挂上）；什么都没写就关 = 不保存。 */ draftInit?: { holder?: HolderRef; folder?: string | null; name: string; entries?: unknown[] }; draftKey?: string; /** 打开后滚到这一段药丸。 */ focus?: string }>()
const ui = useNotesUi()
const { map } = ui
const toast = useToastStore()
const modal = useModalStore()

// ───── 草稿：弹窗直接是编辑态，标题默认 = 对象名；什么都没写（正文空、标题没改）就关 = 不保存、不挂接，不留空笔记 ─────
const DRAFT = '\ndraft'
const noteId = ref(props.openId ?? '')
const draftOn = ref(!!props.draftInit && !props.openId)
const draftName = ref(props.draftInit?.name?.trim() || '新笔记')
const draftEntries = ref<unknown[]>(props.draftInit?.entries ?? [''])
let createdScope = ''
/** 草稿建成笔记后，编辑器保持同一个实例（光标不丢），直到换页才换。 */
const pinKey = ref<string | null>(draftOn.value ? 'draft' : null)
const pseudo = computed<Note>(() => ({ id: '', name: draftName.value, folder: null, sort: 0, tags: [], pinned: false, secret: false, group: null, source: '', origin: null, filed: false, images: [], links: [], text: '', pages: [{ id: 'draft', name: draftName.value, type: 'text', entries: draftEntries.value, html: null, src: null, exact: true, secret: false, readable: true }] }))
const textOf = (v: unknown): string => (typeof v === 'string' ? v : Array.isArray(v) ? v.map(textOf).join('') : v && typeof v === 'object' ? Object.values(v as object).map(textOf).join('') : '')
async function commitDraft(entries: unknown[]): Promise<void> {
  draftEntries.value = entries
  if (!draftOn.value) return
  if (!textOf(entries).trim() && draftName.value === (props.draftInit?.name?.trim() || '新笔记')) return // 什么都没写：不保存
  try {
    const id = await map.createNote({ name: draftName.value, folder: props.draftInit?.folder ?? null, entries, ...(props.draftInit?.holder ? { holder: props.draftInit.holder } : {}) })
    const first = map.visibleById.get(id)?.pages[0]?.id ?? ''
    noteId.value = id; draftOn.value = false; pageId.value = first; createdScope = `${id}\n${first}`
    status.value = 'saved'; failure.value = ''; failed = null
  } catch (e) { status.value = 'failed'; failure.value = e instanceof Error ? e.message : String(e); failed = { note: '', page: 'draft', entries } }
}
/** 现在视角看得到的这一篇（限知下受限的篇整篇不出现 = 当作不存在）。 */
const note = computed(() => (draftOn.value ? pseudo.value : map.visibleById.get(noteId.value) ?? null))
const pageId = ref<string>(draftOn.value ? 'draft' : props.page ?? '')
const REL = '__related__'
const pages = computed(() => note.value?.pages ?? [])
/** 打开时指定的那一页（还没真的到过）：它不在了就说清楚，不默认跳第一页、不扩大成整篇。 */
const wanted = ref<string>(draftOn.value ? '' : props.page ?? '')
const pageMissing = computed(() => !!wanted.value && wanted.value !== REL && !!note.value && !pages.value.some((p) => p.id === wanted.value))
/** 这一页在完整文档里还在，只是当前视角看不到：统一说「当前无法打开」，不透露标题或原因。 */
const pageHidden = computed(() => {
  if (!pageMissing.value) return false
  const j = (Array.isArray(map.rawJournal) ? map.rawJournal : []).find((x) => (x as { _id?: string })._id === noteId.value) as { pages?: Array<{ _id?: string }> } | undefined
  return !!j?.pages?.some((p) => p._id === wanted.value)
})
const current = computed(() => (pageId.value === REL || pageMissing.value ? null : pages.value.find((p) => p.id === pageId.value) ?? pages.value[0] ?? null))
watch(note, (n) => { if (n && !pageMissing.value && pageId.value !== REL && !pages.value.some((p) => p.id === pageId.value)) pageId.value = pages.value[0]?.id ?? '' }, { immediate: true })
function seeWhole(): void { wanted.value = ''; pageId.value = pages.value[0]?.id ?? '' }

const editing = ref(!!props.edit)
/** 能不能写（改名、加页、挂接、标秘密…）：只有只读存档 / 只读窗口不行；限知照常（改的都是看得见的部分）。 */
const canWrite = computed(() => !map.readOnly)
const whyNot = computed(() => (map.readOnly ? '只读，不能改' : ''))
/** 这一页的正文能不能改：全知，或限知但这一页读到的和原文一模一样（没有被过滤掉任何东西，不会拿残缺内容覆盖原文）。 */
const canBody = computed(() => canWrite.value && (ui.full.value || !!current.value?.exact))
const whyBody = computed(() => (map.readOnly ? '只读，不能改' : !canBody.value ? '这一页里有限知看不到的内容，现在改会弄坏原文；请切到全知（Alt+V）后再改' : ''))
/** 整篇删除、完整导出：限知看到的是过滤后的，统一请切到全知。 */
const canDestroy = computed(() => canWrite.value && ui.full.value)
const editable = computed(() => editing.value && canBody.value && (!!current.value?.entries || !!current.value?.html))
const editor = ref<InstanceType<typeof NoteEditor> | null>(null)
const status = ref<'saved' | 'busy' | 'failed'>('saved')
/** 写进内存不算存上：还没写进磁盘就不写「已保存」（稿 §9.2 第 37 条）。 */
const campaign = useCampaignStore()
const saveText = computed(() => (status.value === 'failed' ? '没保存上' : campaign.diskState === 'failed' ? '没存进磁盘' : status.value === 'busy' || campaign.diskState === 'pending' ? '保存中…' : '已保存'))
const failure = ref('')
/** 没保存上的那一次输入：连同它是给哪一篇哪一页的一起留着，重试只写回它自己的那一页，不跟着界面现在停在哪一页走。 */
let failed: { note: string; page: string; entries: unknown[]; html?: string } | null = null
const editorGen = ref(0)

/** scope = 编辑器打开时记下的「笔记\n页」；不用写入那一刻界面停在哪一页。 */
function save(entries: unknown[], scope: string): void {
  if (scope === DRAFT) { if (draftOn.value) { void commitDraft(entries); return } scope = createdScope } // 草稿建成笔记后，同一个编辑器的写入按建成的那一页走
  const at = scope.indexOf('\n')
  const noteId = scope.slice(0, at), pid = scope.slice(at + 1)
  if (!noteId || !pid) return
  try { map.setNotePage(noteId, pid, entries); status.value = 'saved'; failure.value = ''; failed = null }
  catch (e) { status.value = 'failed'; failure.value = e instanceof Error ? e.message : String(e); failed = { note: noteId, page: pid, entries } }
}
/** 导入页（HTML 正文）的保存：同一套失败处理，重试写回它自己的那一页。 */
function saveHtml(html: string, scope: string): void {
  const at = scope.indexOf('\n')
  const noteId = scope.slice(0, at), pid = scope.slice(at + 1)
  if (!noteId || !pid) return
  try { map.setNotePageHtml(noteId, pid, html); status.value = 'saved'; failure.value = ''; failed = null }
  catch (e) { status.value = 'failed'; failure.value = e instanceof Error ? e.message : String(e); failed = { note: noteId, page: pid, entries: [], html } }
}
function retry(): void { if (!failed) return; if (failed.page === 'draft') { void commitDraft(failed.entries); return }; if (failed.html !== undefined) saveHtml(failed.html, `${failed.note}\n${failed.page}`); else save(failed.entries, `${failed.note}\n${failed.page}`) }
/** 放弃这次没保存上的修改：编辑框回到存档里现在的内容。 */
function discard(): void { if (draftOn.value) { failed = null; status.value = 'saved'; failure.value = ''; modal.close(true); return } failed = null; status.value = 'saved'; failure.value = ''; editorGen.value++ }
/** 切页、关闭、搬页前：把还没写的最后一次输入提交。 */
function flush(): void { editor.value?.flush() }
/** 提交最后一次输入；还有没保存上的修改 = 不放行（切页、跳转、关闭都先处理）。 */
function settle(): boolean {
  flush()
  if (status.value !== 'failed') return true
  toast.push('error', '这一页还没保存上：请先点「重试」，或「放弃本次修改」', { ms: 4000 })
  return false
}
function toggleEdit(): void { if (settle()) editing.value = !editing.value }
async function goPage(id: string): Promise<void> { if (!settle()) return; wanted.value = ''; pinKey.value = null; pageId.value = id; await nextTick() }
const root = ref<HTMLElement | null>(null)
/** 「去原文」：滚到正文里写着这个目标的药丸并闪一下。 */
function scrollToFocus(need: string | undefined = props.focus): void {
  if (!need || !root.value) return
  const el = [...root.value.querySelectorAll<HTMLElement>('.nt-pill[data-raw]')].find((x) => (x.dataset.raw ?? '').includes(need))
  if (!el) return
  el.scrollIntoView({ block: 'center', behavior: 'smooth' })
  el.classList.add('is-flash')
  setTimeout(() => el.classList.remove('is-flash'), 1800)
}
onMounted(() => { void nextTick(() => setTimeout(() => scrollToFocus(), 120)) })
/** 虚拟「相关」页里的「去原文」：翻到那一页并滚到那个药丸。 */
async function goSource(target: string, page: string): Promise<void> {
  if (!(await settle())) return
  wanted.value = ''; pinKey.value = null; pageId.value = page
  const v = ui.viewKey(target)
  await nextTick()
  setTimeout(() => scrollToFocus(v ? needleOf(v.info) : ''), 150)
}
const leaveKey = props.draftKey ?? noteKeyOf({ note: props.openId ?? '', ...(props.page ? { page: props.page } : {}) })
noteLeave.set(leaveKey, () => settle())
onBeforeUnmount(() => { if (noteLeave.get(leaveKey)) noteLeave.delete(leaveKey) })

// 关闭弹窗前也要提交最后一次输入（组件卸载时编辑器会 flush；失败时留住草稿提示）
const app = useAppStore()
const resolveImage = async (src: string): Promise<string | null> => (/^https?:|^data:image\//.test(src) ? src : src.startsWith('trpg-asset/') ? app.svc().assets.url(src).catch(() => null) : null)
const entriesOfPage = computed(() => (current.value?.entries ?? ['']) as unknown[])
const html = computed(() => (current.value?.html ? DOMPurify.sanitize(current.value.html, { FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'], FORBID_ATTR: ['onerror', 'onload', 'onclick'] }) : ''))
const imgSrc = computed(() => current.value?.src ?? null)

// ───── 链接：点药丸跳转（所有链接同一种药丸，见 pill-click.ts） ─────
const clickPill = usePillClick(() => (note.value ? { note: note.value.id, ...(current.value && pageId.value !== REL ? { page: current.value.id } : {}), name: note.value.name } : undefined))
/** 药丸现在的样子：目标改名跟着显示新名；目标没了 / 看不到 / 资料没装变灰（点开有说明，× 照样能删）。函数随目标现状换，编辑器据此重画。 */
const pillState = computed(() => {
  void ui.env.value
  return (raw: string): PillState => {
    const icon = pillIcon(raw)
    const info = infoOfPill(raw)
    if (!info) return { icon }
    const v = ui.view(info)
    if ((info.kind === 'note' || info.kind === 'page') && !v.name) return { icon, gone: true, label: pillLabel(raw), note: '（找不到了）' }
    if (v.state === 'gone') return { icon, gone: true, label: pillLabel(raw), note: '（找不到了）' }
    if (v.state === 'uninstalled') return { icon, gone: true, label: pillLabel(raw), note: '（资料未安装）' }
    if (v.state === 'pending' || v.state === 'unknown') return { icon }
    return { icon, label: v.name }
  }
})
function onPill(raw: string): void { if (!settle()) return; void clickPill(raw) }

// ───── 插入菜单 / 斜杠菜单里的额外项：图片、附件（素材库选择器）、网页链接、链接到…、骰式、检定说明、随机表、示例起稿 ─────
const safeText = (t: string): string => t.replace(/\|/g, '｜').replace(/[{}]/g, '')
function insertAsset(use: 'reference' | 'attachment'): void {
  pickAsset(use, (p) => {
    if (use === 'reference') { editor.value?.insertImage(srcOf(p), p.name); return }
    const f = fileOf(p)
    if (f) editor.value?.insertPill(linkTag(p.name, { kind: 'file', file: f }))
    else if (/^https?:\/\//i.test(p.src)) editor.value?.insertPill(`{@link ${safeText(p.name)}|${p.src}}`)
    else toast.push('error', '这个附件没有本机文件，插不进去', { ms: 3500 })
  })
}
const extra = computed<Array<SuggestItem & { html?: boolean }>>(() => [
  { key: 'img', label: '图片…', hint: '从素材库选', html: true, run: () => insertAsset('reference') },
  { key: 'file', label: '附件…', hint: '从素材库选', run: () => insertAsset('attachment') },
  { key: 'web', label: '网页链接…', run: () => void askWebLink().then((v) => { if (v) editor.value?.insertPill(`{@link ${safeText(v.title)}|${v.url}}`) }) },
  { key: 'link', label: '链接到…', hint: '人物、物品、地点、笔记、资料', html: true, run: () => void askLink().then((raw) => { if (raw) editor.value?.insertPill(raw) }) },
  { key: 'dice', label: '骰式…', hint: '例如 1d4+2', run: () => void askText('骰式', '例如 1d4+2；点开交给骰盘').then((f) => { if (f && /^[0-9dDkKlLhH+\-*/() .%]+$/.test(f)) editor.value?.insertPill(`{@dice ${f}}`); else if (f) toast.push('error', '这不像一个骰式', { ms: 3000 }) }) },
  { key: 'check', label: '检定说明…', hint: '只显示文字，例如 感知 DC 13', run: () => void askText('检定说明', '只显示文字，不执行；例如 感知 DC 13').then((t) => { if (t) editor.value?.insertText(t) }) },
  { key: 'table-roll', label: '随机表…', hint: '只列资料里的随机表', run: () => void askLink({ kinds: ['entry'], libProp: 'table' }).then((raw) => { if (raw) editor.value?.insertPill(raw) }) },
  ...NOTE_TEMPLATES.map((t) => ({ key: `t:${t.id}`, label: `示例：${t.label}`, hint: t.hint, run: () => insertTemplate(t.id) })),
])
function insertTemplate(id: string): void {
  const t = NOTE_TEMPLATES.find((x) => x.id === id)
  const p = current.value
  if (!t || !p || !note.value) return
  flush()
  const next = [...entriesOfPage.value.filter((e) => !(e === '')), ...t.entries()]
  save(next, `${note.value.id}\n${p.id}`)
}

// ───── 页：加、改名、删 ─────
const renaming = ref<string | null>(null)
const draft = ref('')
function startRename(id: string, name: string): void { renaming.value = id; draft.value = name }
function commitRename(): void {
  const id = renaming.value
  renaming.value = null
  if (!id || !note.value) return
  const name = draft.value.trim()
  if (!name) return
  try { map.renameNotePage(note.value.id, id, name) } catch (e) { toast.push('error', `没能改名：${e instanceof Error ? e.message : String(e)}`) }
}
async function addPage(): Promise<void> {
  if (!note.value || !canWrite.value || !settle()) return
  try { const id = map.addNotePage(note.value.id); wanted.value = ''; pageId.value = id; editing.value = true } catch (e) { toast.push('error', `没能加页：${e instanceof Error ? e.message : String(e)}`) }
}
async function movePageTo(id: string): Promise<void> {
  if (!note.value || !canWrite.value || !settle()) return
  const to = await askNote(note.value.id)
  if (!to) return
  const imp = map.pageMoveImpact(note.value.id, id, to)
  const ok = await askConfirm({ title: '把这一页搬到另一篇', message: `指向这一页的东西会一起改到新位置：指定页挂接 ${imp.links} 处，地图主笔记 / 图钉 ${imp.scenes} 处，别的笔记里的链接 ${imp.text} 处。整篇挂接留在原来这一篇；目标那一篇上的整篇挂接（${imp.intoWhole} 处）从此会包含这一页。`, confirmLabel: '搬过去' })
  if (!ok) return
  try { const np = map.movePage(note.value.id, id, to); openNote({ note: to, page: np }) } catch (e) { toast.push('error', `没能搬页：${e instanceof Error ? e.message : String(e)}`) }
}
async function removePage(id: string): Promise<void> {
  if (!note.value || !canWrite.value || draftOn.value) return
  const nid = note.value.id
  const imp = map.noteDeleteImpact(nid, id)
  if (imp.attaches || imp.pins || imp.links) {
    const parts = [imp.attaches ? `摘掉 ${imp.attaches} 处指定页挂接` : '', imp.pins ? `移除 ${imp.pins} 个笔记图钉` : ''].filter(Boolean).join('、')
    if (!(await askConfirm({ title: '删除这一页', message: `${parts ? `会${parts}（不会变成整篇）；` : ''}${imp.links ? `${imp.links} 处链接会显示为找不到了。` : ''}`, confirmLabel: '删除这一页', danger: true }))) return
  }
  try {
    const undo = map.deletePageUndoable(nid, id)
    pageId.value = pages.value[0]?.id ?? ''
    toast.push('undo', '已删除这一页', { undo: () => { try { undo() } catch (e) { toast.push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`) } } })
  } catch (e) { toast.push('error', `没能删：${e instanceof Error ? e.message : String(e)}`) }
}
// ───── 页的菜单（和左栏页行同一套）与拖动调序 ─────
function pageMenu(id: string): MenuItem[] {
  const w = canWrite.value ? {} : { disabled: true as const, reason: whyNot.value }
  const secret = !!(note.value?.pages.find((p) => p.id === id)?.secret)
  return [
    { key: 'open', label: '打开这一页' },
    { key: 'arrange', label: '整理位置', ...w, children: [{ key: 'm:up', label: '上移' }, { key: 'm:down', label: '下移' }, { key: 'm:first', label: '移到最前' }, { key: 'm:last', label: '移到最后' }] },
    { key: 'rename', label: '改名…', ...w }, { key: 'secret', label: secret ? '取消秘密页' : '设为秘密页', ...w }, { key: 'attach', label: '挂这一页到…', ...w },
    { key: 'pin', label: '在地图上为这一页放图钉…', ...(map.current ? w : { disabled: true as const, reason: '先打开一张地图' }) }, { key: 'dup', label: '复制这一页', ...w },
    { key: 'move', label: '搬到其他笔记…', ...w }, { key: 'split', label: '拆成独立笔记…', ...(pages.value.length > 1 ? w : { disabled: true as const, reason: '只有一页，不用拆' }) },
    { key: 'delete', label: '删除这一页…', danger: true, sep: true, ...(pages.value.length > 1 ? w : { disabled: true as const, reason: '最后一页不能删，要删就删整篇' }) },
  ]
}
async function onPageMenu(id: string, key: string): Promise<void> {
  const n = note.value
  if (!n || draftOn.value) return
  try {
    if (key === 'open') await goPage(id)
    else if (key.startsWith('m:')) {
      const order = pageOrderIn(((Array.isArray(map.rawJournal) ? map.rawJournal : []).find((j) => (j as { _id?: string })._id === n.id) ?? {}) as never)
      const me = order.indexOf(id)
      const at = key === 'm:up' ? me - 1 : key === 'm:down' ? me + 1 : key === 'm:first' ? 0 : order.length - 1
      if (at < 0 || at >= order.length || at === me) { toast.push('info', '已经在这个位置了', { ms: 2000 }); return }
      const rest = order.filter((x) => x !== id)
      const undo = map.placePageAt(n.id, id, rest[at] ?? null)
      toast.push('undo', '已调整页的顺序', { undo: () => { try { undo() } catch (e) { toast.push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`) } } })
    }
    else if (key === 'rename') startRename(id, n.pages.find((p) => p.id === id)?.name ?? '')
    else if (key === 'secret') map.setPageSecret(n.id, id, !n.pages.find((p) => p.id === id)?.secret)
    else if (key === 'attach') openAttachTo(n.id, id)
    else if (key === 'pin') placePin(id)
    else if (key === 'dup') { const r = map.duplicatePage(n.id, id); pageId.value = r.page; toast.push('undo', '已复制这一页', { undo: () => { try { r.undo() } catch (e) { toast.push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`) } } }) }
    else if (key === 'move') await movePageTo(id)
    else if (key === 'split') {
      if (!(await askConfirm({ title: '拆成独立笔记', message: '这一页会变成一篇新笔记，指向这一页的挂接、图钉和正文链接跟着它走。', confirmLabel: '拆出来' }))) return
      if (!settle()) return
      const r = map.splitPage(n.id, id)
      toast.push('undo', '已拆成独立笔记', { undo: () => { try { r.undo() } catch (e) { toast.push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`) } }, actions: [{ label: '打开新笔记', run: () => openNote({ note: r.note }) }] })
      pageId.value = pages.value.find((p) => p.id !== id)?.id ?? ''
    } else if (key === 'delete') await removePage(id)
  } catch (e) { toast.push('error', `没能完成：${e instanceof Error ? e.message : String(e)}`) }
}
const dragPage = ref<string | null>(null)
function onPageDrop(target: string, e: DragEvent): void {
  const src = dragPage.value
  dragPage.value = null
  if (!src || src === target || !note.value) return
  const li = e.currentTarget as HTMLElement
  const after = e.clientY > li.getBoundingClientRect().top + li.getBoundingClientRect().height / 2
  const order = pageOrderIn(((Array.isArray(map.rawJournal) ? map.rawJournal : []).find((j) => (j as { _id?: string })._id === note.value!.id) ?? {}) as never)
  const rest = order.filter((x) => x !== src)
  const at = rest.indexOf(target) + (after ? 1 : 0)
  try { const undo = map.placePageAt(note.value.id, src, rest[at] ?? null); toast.push('undo', '已调整页的顺序', { undo: () => { try { undo() } catch (err) { toast.push('error', `没能撤销：${err instanceof Error ? err.message : String(err)}`) } } }) } catch (err) { toast.push('error', `没能调整：${err instanceof Error ? err.message : String(err)}`) }
}
const nameDraft = ref('')
watch(() => (draftOn.value ? '' : note.value?.name), (n) => { if (!draftOn.value) nameDraft.value = n ?? '' })
nameDraft.value = draftOn.value ? draftName.value : note.value?.name ?? ''
function commitName(): void { if (draftOn.value) { const n = nameDraft.value.trim(); if (n) draftName.value = n; else nameDraft.value = draftName.value; if (draftName.value !== (props.draftInit?.name?.trim() || '新笔记')) void commitDraft(draftEntries.value); return } if (!note.value || !canWrite.value) return; const n = nameDraft.value.trim(); if (!n) { nameDraft.value = note.value.name; return } if (n !== note.value.name) map.renameNoteAt(note.value.id, n) }

// ───── 挂在哪里（全部持有者：按视角过滤后的）与删除 ─────
const holders = computed(() => {
  const n = note.value
  if (!n || draftOn.value) return []
  const keys = [...ui.map.noteIndex.incoming(noteKey(n.id)), ...n.pages.flatMap((p) => ui.map.noteIndex.incoming(noteKey(n.id, p.id)))].filter((c) => c.reason === 'attach').map((c) => c.source).filter((x, i, a) => a.indexOf(x) === i)
  return keys.flatMap((k) => {
    const v = ui.viewKey(k)
    if (!v || (v.state === 'gone' && v.info.kind !== 'ext')) return []
    const info = v.info
    const scope = 'kind' in info && info.kind !== 'note' && info.kind !== 'page' && info.kind !== 'ext' ? map.heldOf(info).find((h) => h.note === n.id)?.scope : undefined
    const scopeText = !scope ? '' : scope === 'whole' ? '整篇' : scope.map((id) => `第 ${Math.max(1, n.pages.findIndex((p) => p.id === id) + 1)} 页`).join('、')
    return [{ key: k, name: v.name, label: v.label, icon: v.icon, info, scopeText }]
  })
})
const holdersOpen = ref(false)
/** 被标成秘密的页的序号（全知才显示）。 */
const secretPages = computed(() => (note.value && !draftOn.value ? note.value.pages.flatMap((p, i) => (p.secret ? [i + 1] : [])) : []))
function detachFrom(key: string): void {
  const info = parseKey(key)
  if (!info || !note.value || !('kind' in info) || info.kind === 'page' || info.kind === 'note' || info.kind === 'ext') return
  const id = note.value.id
  try { const undo = map.detachUndoable(info, id); if (undo) toast.push('undo', '已解除挂接', { undo: () => { try { undo() } catch (e) { toast.push('error', `没能恢复：${e instanceof Error ? e.message : String(e)}`) } } }) } catch (e) { toast.push('error', `没能解除：${e instanceof Error ? e.message : String(e)}`) }
}
async function removeNote(): Promise<void> {
  const n = note.value
  if (!n || !canDestroy.value) return
  const rows = ui.map.noteIndex.incoming(noteKey(n.id)).length + n.pages.reduce((s, p) => s + ui.map.noteIndex.incoming(noteKey(n.id, p.id)).length, 0)
  const ok = await askConfirm({ title: `删除「${n.name}」`, message: `会同时摘掉所有挂接（${rows} 处）。正文里别处写着的链接保留成失效引用。删除后可以在提示条上撤销。`, confirmLabel: '删除', danger: true })
  if (!ok) return
  try { if (!settle()) return; const undo = map.deleteNoteUndoable(n.id); modal.done(); toast.push('undo', `已删除「${n.name}」`, { undo: () => { try { undo() } catch (e) { toast.push('error', `没能恢复：${e instanceof Error ? e.message : String(e)}`) } } }) } catch (e) { toast.push('error', `没能删：${e instanceof Error ? e.message : String(e)}`) }
}
const menu = computed<MenuItem[]>(() => [
  { key: 'tpl', label: '从示例加页', ...(canWrite.value ? {} : { disabled: true, reason: whyNot.value }), children: NOTE_TEMPLATES.map((t) => ({ key: `tpl:${t.id}`, label: `${t.label}（${t.hint}）` })) },
  { key: 'dup', label: '复制成独立一份…', ...(canWrite.value ? {} : { disabled: true, reason: whyNot.value }) },
  { key: 'attach-to', label: '挂到…', ...(canWrite.value ? {} : { disabled: true, reason: whyNot.value }) },
  { key: 'tags', label: '标签…', ...(canWrite.value ? {} : { disabled: true, reason: whyNot.value }) },
  { key: 'to-folder', label: '移到…', ...(canWrite.value ? {} : { disabled: true, reason: whyNot.value }), children: [{ key: 'to:', label: '最外层' }, ...map.noteFolders.map((f) => ({ key: `to:${f.id}`, label: f.name || '未命名文件夹' }))] },
  { key: 'add-page', label: '加一页', disabled: !canWrite.value, ...(canWrite.value ? {} : { reason: whyNot.value }) },
  { key: 'secret-note', label: note.value?.secret ? '取消秘密笔记' : '设为秘密笔记（限知看不到）', disabled: !canWrite.value, ...(canWrite.value ? {} : { reason: whyNot.value }) },
  { key: 'secret-page', label: current.value && pageSecret.value ? '取消这一页的秘密' : '把这一页设为秘密（限知看不到）', disabled: !canWrite.value || !current.value || pageId.value === REL, ...(canWrite.value ? {} : { reason: whyNot.value }) },
  { key: 'pin', label: '在地图上放图钉…', disabled: !canWrite.value || !map.current, ...(!map.current ? { reason: '先打开一张地图' } : canWrite.value ? {} : { reason: whyNot.value }) },
  { key: 'export', label: '导出这篇笔记（.json）', disabled: !ui.full.value, ...(ui.full.value ? {} : { reason: '请切到全知后操作' }) },
  { key: 'import', label: '导入笔记文件…', ...(canWrite.value ? {} : { disabled: true, reason: whyNot.value }) },
  { key: 'delete', label: '删除这篇笔记', danger: true, sep: true, disabled: !canDestroy.value, ...(canDestroy.value ? {} : { reason: map.readOnly ? whyNot.value : '请切到全知后操作' }) },
])
const pageSecret = computed(() => !!rawPageFlag('secret'))
function rawPageFlag(flag: string): unknown {
  const j = (Array.isArray(map.rawJournal) ? map.rawJournal : []).find((x) => (x as { _id?: string })._id === note.value?.id) as { pages?: Array<{ _id?: string; flags?: Record<string, Record<string, unknown>> }> } | undefined
  return j?.pages?.find((p) => p._id === current.value?.id)?.flags?.['trpg-assistant']?.[flag]
}
function toggleSecret(which: 'note' | 'page'): void {
  const n = note.value
  if (!n || !canWrite.value) return
  try { if (which === 'note') map.setNoteSecret(n.id, !n.secret); else if (current.value) map.setPageSecret(n.id, current.value.id, !pageSecret.value) } catch (e) { toast.push('error', `没能改：${e instanceof Error ? e.message : String(e)}`) }
}
function placePin(pageOverride?: string): void {
  const n = note.value, sc = map.current
  if (!n || !sc || !canWrite.value) return
  if (map.placeBlocker) { toast.push('info', map.placeBlocker, { ms: 4000 }); return } // 放不了（还没有底图等）：说明原因，弹窗留着
  if (!settle()) return
  const page = pageOverride ?? (current.value && pageId.value !== REL ? current.value.id : null)
  modal.close()
  map.startPicking({ hint: `点地图放「${n.name}」的图钉`, accept: (pt) => {
    void map.addNotePin(sc._id, n.id, page, pt).then((id) => {
      map.select('pin', id) // 落下后自动选中，右栏出图钉详情
      toast.push('undo', '已放图钉', { undo: () => { void map.deletePin(sc._id, id).catch((e: unknown) => toast.push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`)) }, actions: [{ label: '回到笔记', run: () => openNote({ note: n.id, ...(page ? { page } : {}) }) }], ms: 8000 })
    }).catch((e: unknown) => toast.push('error', `没能放图钉：${e instanceof Error ? e.message : String(e)}`))
    return true
  } })
}
function exportNote(): void {
  if (!note.value) return
  try { downloadBytes(new TextEncoder().encode(map.exportNoteText(note.value.id)), `${note.value.name || '笔记'}.json`) } catch (e) { toast.push('error', `没能导出：${e instanceof Error ? e.message : String(e)}`) }
}
const importEl = ref<HTMLInputElement | null>(null)
async function onImportFile(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  ;(e.target as HTMLInputElement).value = ''
  if (!f) return
  try { const n = await map.importFvttJournal(await f.text()); toast.push('success', `导入了 ${n} 篇笔记（在左栏「笔记」里）`, { ms: 3500 }) } catch (err) { toast.push('error', `没能导入：${err instanceof Error ? err.message : String(err)}`) }
}
async function onMenu2(key: string): Promise<void> {
  const n = note.value
  if (!n || draftOn.value) return
  try {
    if (key.startsWith('tpl:')) { const t = NOTE_TEMPLATES.find((x) => x.id === key.slice(4)); if (!t || !settle()) return; const pid = map.addNotePage(n.id, t.label); map.setNotePage(n.id, pid, t.entries()); wanted.value = ''; pinKey.value = null; pageId.value = pid; editing.value = true }
    else if (key === 'dup') {
      if (!settle()) return
      if (!(await askConfirm({ title: '复制成独立一份', message: `会复制出《${n.name}（副本）》，原文和它的挂接都不动。`, confirmLabel: '复制' }))) return
      const r = map.duplicateNote(n.id)
      toast.push('undo', '已复制', { undo: () => { try { r.undo() } catch (e) { toast.push('error', `没能撤销：${e instanceof Error ? e.message : String(e)}`) } }, actions: [{ label: '打开副本', run: () => openNote({ note: r.note }) }] })
    }
    else if (key === 'attach-to') openAttachTo(n.id)
    else if (key === 'tags') { const v = await askText('标签', '用逗号分隔，例如 据点, 深水城', n.tags.join(', ')); if (v !== null) map.setNoteTags(n.id, v.split(/[,，]/).map((x) => x.trim()).filter(Boolean)) }
    else if (key.startsWith('to:')) map.moveNoteTo(n.id, key.slice(3) || null)
    else if (key === 'import') importEl.value?.click()
  } catch (e) { toast.push('error', `没能完成：${e instanceof Error ? e.message : String(e)}`) }
}
function onMenu(key: string): void { if (key === 'add-page') void addPage(); else if (key === 'delete') void removeNote(); else if (key === 'pin') placePin(); else if (key === 'secret-note') toggleSecret('note'); else if (key === 'secret-page') toggleSecret('page'); else if (key === 'export') exportNote(); else void onMenu2(key) }

// ───── 笔记自己的「相关」页 ─────
const rel = computed(() => (note.value && !draftOn.value ? groupRelated(relatedOfNote(note.value.id, note.value.pages.map((p) => p.id), ui.relCtx.value)) : []))
function goRel(target: string, at?: { note: string; page: string }): void { const v = ui.viewKey(target); if (v) openTarget(v.info, note.value ? { note: note.value.id, ...(current.value ? { page: current.value.id } : {}), name: note.value.name } : undefined, v.name); void at }
const mentioned = computed(() => (note.value ? ui.map.noteIndex.backlinksOf(noteKey(note.value.id), (c) => (c.reason === 'mention' ? ui.relCtx.value.pageVisible(c.at?.note ?? '', c.at?.page ?? '') : true)) : []))
const reasonText = (sources: ReadonlyArray<{ reason: keyof typeof REL_REASON_LABEL }>): string => [...new Set(sources.map((s) => REL_REASON_LABEL[s.reason]))].join('、')
void refKey; void markRaw; void shallowRef
</script>

<template>
  <div ref="root" class="nt-dlg" data-testid="note-dialog">
    <p v-if="!note" class="nt-dlg__gone" data-testid="note-gone">这篇笔记已经不在了，或者当前视角看不到。</p>
    <template v-else>
      <div class="nt-dlg__bar">
        <input v-if="editing && canWrite" v-model="nameDraft" class="nt-dlg__name" maxlength="80" aria-label="笔记名" data-testid="note-name-input" @blur="commitName" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" />
        <strong v-else class="nt-dlg__title" :title="note.name" data-testid="note-title">{{ note.name }}</strong>
        <span class="nt-dlg__save" :data-state="campaign.diskState === 'failed' ? 'failed' : status" role="status" data-testid="note-save-state">{{ saveText }}</span>
        <button class="trpg-btn trpg-btn--small" :class="editing ? 'trpg-btn--primary' : ''" type="button" :disabled="!canWrite" :title="canWrite ? '' : whyNot" data-testid="note-edit-toggle" @click="toggleEdit">{{ editing ? '完成' : '编辑' }}</button>
        <MoreMenu v-if="!draftOn" label="更多" :items="menu" testid="note-more" @select="onMenu" />
        <input ref="importEl" type="file" accept=".json,application/json" hidden data-testid="note-import-file" @change="onImportFile" />
      </div>
      <p v-if="!canWrite" class="nt-dlg__hint" data-testid="note-readonly-hint">{{ whyNot }}</p>
      <p v-else-if="editing && !canBody && current && !pageMissing" class="nt-dlg__hint" data-testid="note-body-hint">{{ whyBody }}</p>
      <p v-if="status === 'failed'" class="nt-dlg__fail" role="alert" data-testid="note-save-failed">没保存上：{{ failure }}。内容还在编辑框里，<button class="mn-link" type="button" data-testid="note-save-retry" @click="retry">重试</button> · <button class="mn-link" type="button" data-testid="note-save-discard" @click="discard">放弃本次修改</button></p>
      <div v-if="!draftOn" class="nt-dlg__meta">
        <button v-if="holders.length" class="mn-link" type="button" :aria-expanded="holdersOpen" data-testid="note-holders-toggle" @click="holdersOpen = !holdersOpen">挂在 {{ holders.length }} 处 <Icon name="caret-down" :size="11" /></button>
        <span v-for="t in note?.tags ?? []" :key="t" class="nt-dlg__tag" data-testid="note-tag">{{ t }}</span>
        <span v-if="secretPages.length && ui.full.value" class="nt-dlg__secretnote" data-testid="note-secret-pages"><Icon name="lock" :size="12" /> 第 {{ secretPages.join('、') }} 页仅全知</span>
        <span v-if="!ui.full.value" class="nt-dlg__muted" data-testid="note-limited-tag">（限知）</span>
      </div>
      <p v-if="editing && holders.length >= 2 && !draftOn" class="nt-dlg__hint" data-testid="note-shared-hint"><Icon name="info" :size="13" /> 这篇挂在 {{ holders.length }} 处，改动会同步到挂了本页的地方</p>
      <ul v-if="holdersOpen && !draftOn" class="nt-dlg__holders" data-testid="note-holders">
        <li v-for="h in holders" :key="h.key" data-testid="note-holder"><Icon :name="h.icon" :size="13" /><span class="nt-dlg__hname">{{ h.name }}</span><em class="nt-dlg__muted">{{ h.label }}<template v-if="h.scopeText"> · {{ h.scopeText }}</template></em><button class="mn-link" type="button" data-testid="note-holder-go" @click="openTarget(h.info, note ? { note: note.id, name: note.name } : undefined, h.name)">{{ h.info.kind === 'actor' || h.info.kind === 'item' || h.info.kind === 'entry' ? '打开' : '定位' }}</button><button v-if="canWrite" class="mn-link" type="button" data-testid="note-holder-detach" @click="detachFrom(h.key)">解除</button></li>
        <li v-if="!holders.length" class="nt-dlg__muted">还没有挂在任何地方</li>
        <li v-if="canWrite && note"><button class="mn-link" type="button" data-testid="note-holder-add" @click="openAttachTo(note.id)"><Icon name="plus" :size="12" /> 挂到…</button></li>
      </ul>
      <div class="nt-dlg__main">
        <nav class="nt-dlg__pages" aria-label="页目录" data-testid="note-pages">
          <SelectField class="nt-dlg__pagesel" :model-value="pageId || (pages[0]?.id ?? '')" label="页" :options="[...pages.map((p) => ({ value: p.id, label: p.name || '未命名页' })), { value: REL, label: '相关' }]" @update:model-value="goPage($event ?? '')" />
          <ul class="nt-dlg__pagelist">
            <li v-for="p in pages" :key="p.id" :class="{ 'is-on': current?.id === p.id && pageId !== REL }" :draggable="editing && canWrite && !draftOn && !renaming" :data-testid="`note-pageli-${p.id}`" @dragstart="dragPage = p.id" @dragover.prevent @drop.prevent="onPageDrop(p.id, $event)" @dragend="dragPage = null">
              <Icon v-if="editing && canWrite && !draftOn" name="dots-six-vertical" :size="12" class="nt-dlg__grip" aria-hidden="true" />
              <input v-if="renaming === p.id" v-model="draft" class="nt-dlg__pagename" maxlength="80" aria-label="页名" data-testid="note-page-rename" @blur="commitRename" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" @keydown.esc.prevent="renaming = null" />
              <button v-else type="button" class="nt-dlg__page" :data-testid="`note-page-${p.id}`" @click="goPage(p.id)" @dblclick="canWrite && editing && startRename(p.id, p.name)">{{ p.name || '未命名页' }}<Icon v-if="p.secret" name="lock" :size="11" aria-label="秘密页" /></button>
              <MoreMenu v-if="editing && canWrite && !draftOn" :label="`${p.name || '页'} 的更多操作`" :items="pageMenu(p.id)" :testid="`note-page-menu-${p.id}`" @select="onPageMenu(p.id, $event)" />
            </li>
            <li v-if="!draftOn" :class="{ 'is-on': pageId === REL }"><button type="button" class="nt-dlg__page" data-testid="note-page-related" @click="goPage(REL)">相关</button></li>
            <li v-if="editing && canWrite && !draftOn"><button type="button" class="mn-link" data-testid="note-page-add" @click="addPage"><Icon name="plus" :size="12" /> 加一页</button></li>
          </ul>
        </nav>
        <section class="nt-dlg__body" data-testid="note-body">
          <template v-if="pageId === REL">
            <h4>相关 · {{ note?.name }}</h4>
            <div data-testid="note-mentioned-group"><h5>提到这篇的笔记 {{ mentioned.length }}</h5>
              <ul data-testid="note-mentioned"><li v-for="m in mentioned" :key="m.source" class="nt-dlg__relrow"><button class="mn-link" type="button" @click="(() => { const s = parseKey(m.source); if (s?.kind === 'page') openNote({ note: s.note, page: s.page, focus: needleOf({ kind: 'note', note: note!.id }) }) })()">{{ ui.describeKey(m.source)?.name ?? m.source }}</button><button class="mn-link" type="button" data-testid="note-mentioned-source" @click="(() => { const s = parseKey(m.source); if (s?.kind === 'page') openNote({ note: s.note, page: s.page, focus: needleOf({ kind: 'note', note: note!.id }) }) })()">去原文</button></li><li v-if="!mentioned.length" class="nt-dlg__muted">还没有别的笔记提到它</li></ul></div>
            <div v-for="g in rel" :key="g.group.id" :data-testid="`note-rel-${g.group.id}`"><h5>{{ g.group.label }} {{ g.items.length }}</h5><ul><li v-for="i in g.items" :key="i.target" class="nt-dlg__relrow"><button class="mn-link" type="button" data-testid="note-rel-open" @click="goRel(i.target)">{{ ui.viewKey(i.target)?.name || '未知' }}<em v-if="ui.viewKey(i.target)?.state === 'gone'" class="nt-dlg__muted">（找不到了）</em></button><span class="nt-dlg__muted">{{ reasonText(i.sources) }}</span><button v-if="i.sources[0]?.at" class="mn-link" type="button" data-testid="note-rel-source" @click="goSource(i.target, i.sources[0]!.at!.page)">去原文</button></li></ul></div>
            <p v-if="!rel.length" class="nt-dlg__muted">这篇正文里还没有链接别的东西</p>
          </template>
          <p v-else-if="pageMissing" class="nt-dlg__muted" role="status" data-testid="note-page-missing">{{ pageHidden ? '当前无法打开。' : '挂的那一页已经不在了。' }}<button v-if="!pageHidden" class="mn-link" type="button" data-testid="note-see-whole" @click="seeWhole">看整篇</button></p>
          <template v-else-if="current">
            <NoteEditor v-if="current.entries" ref="editor" :key="pinKey ?? `${note.id}:${current.id}:${editorGen}`" :scope="draftOn || pinKey ? DRAFT : `${note.id}\n${current.id}`" :pill-state="pillState" :model-value="entriesOfPage" :editable="editable" :can-check="canBody" :candidates="ui.candidates" :extra="extra" :resolve-image="resolveImage" @update:model-value="save" @pill="onPill" @busy="status = $event ? 'busy' : status" />
            <NoteEditor v-else-if="current.html && editing" ref="editor" :key="`${note.id}:${current.id}:${editorGen}:html`" format="html" :html="current.html" :scope="`${note.id}\n${current.id}`" :model-value="[]" :editable="editable" :can-check="false" :resolve-image="resolveImage" @update:html="saveHtml" @busy="status = $event ? 'busy' : status" />
            <div v-else-if="current.html" class="nt-dlg__html" data-testid="note-html" v-html="html" />
            <p v-else-if="(current.type === 'pdf' || current.type === 'video') && imgSrc" class="nt-dlg__muted" data-testid="note-file-page"><Icon name="file" :size="14" /> {{ current.name || '文件' }} <a class="mn-link" :href="imgSrc" target="_blank" rel="noopener" data-testid="note-file-open">打开</a></p>
            <img v-else-if="imgSrc" class="nt-dlg__img" :src="imgSrc" alt="" data-testid="note-image" />
            <p v-else class="nt-dlg__muted" data-testid="note-page-unknown">这一页是「{{ current.type }}」类型，暂时不能在这里显示；内容原样保留，没有改动。</p>
            <p v-if="editing && canBody && !current.entries && !current.html" class="nt-dlg__muted">这一页是导入的原样内容，不能在这里直接改；需要的话可以<button class="mn-link" type="button" data-testid="note-add-page-hint" @click="addPage">另加一页可写的</button>。</p>
          </template>
        </section>
      </div>
    </template>
  </div>
</template>
