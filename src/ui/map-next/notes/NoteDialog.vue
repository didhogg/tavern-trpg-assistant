<script setup lang="ts">
// 笔记弹窗（P8-5E，设计 E03）：阅读态默认，[编辑] / [完成] 切换，打字自动保存；左边是页目录（窄屏收成下拉），右边正文；最后一项是这篇笔记自己的「相关」。
//   限知下：整页内容和原文一模一样（没有被过滤掉任何东西）的页照常可改；有被去掉的部分的页只读（不拿过滤后的内容覆盖原文）；整篇删除、完整导出请切到全知。只读窗口 / 只读存档不能改。
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import DOMPurify from 'dompurify'
import { markRaw } from 'vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../../kit/MoreMenu.vue'
import SelectField from '../../kit/SelectField.vue'
import { askConfirm } from '../../kit/confirm'
import { downloadBytes } from '../../download'
import { useAppStore } from '../../../stores/app'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { NOTE_TEMPLATES } from '../../../core/map/note-templates'
import { noteKey } from '../../../core/map/note-index'
import { relatedOf, groupRelated, REL_REASON_LABEL } from '../../../core/map/note-related'
import { parseKey, refKey } from '../../../core/map/refs'
import { parseTarget } from '../../../core/map/note-tags'
import { splitInline } from '../../../library/inline-text'
import NoteEditor from './NoteEditor.vue'
import { askNote, noteKeyOf, noteLeave, openNote } from './open'
import { useNotesUi } from './use-notes'
import type { SuggestItem } from './note-extensions'

const props = defineProps<{ note: string; page?: string; edit?: boolean }>()
const ui = useNotesUi()
const { map } = ui
const toast = useToastStore()
const modal = useModalStore()

/** 现在视角看得到的这一篇（限知下受限的篇整篇不出现 = 当作不存在）。 */
const note = computed(() => map.visibleById.get(props.note) ?? null)
const pageId = ref<string>(props.page ?? '')
const REL = '__related__'
const pages = computed(() => note.value?.pages ?? [])
/** 打开时指定的那一页（还没真的到过）：它不在了就说清楚，不默认跳第一页、不扩大成整篇。 */
const wanted = ref<string>(props.page ?? '')
const pageMissing = computed(() => !!wanted.value && wanted.value !== REL && !!note.value && !pages.value.some((p) => p.id === wanted.value))
/** 这一页在完整文档里还在，只是当前视角看不到：统一说「当前无法打开」，不透露标题或原因。 */
const pageHidden = computed(() => {
  if (!pageMissing.value) return false
  const j = (Array.isArray(map.rawJournal) ? map.rawJournal : []).find((x) => (x as { _id?: string })._id === props.note) as { pages?: Array<{ _id?: string }> } | undefined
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
const failure = ref('')
/** 没保存上的那一次输入：连同它是给哪一篇哪一页的一起留着，重试只写回它自己的那一页，不跟着界面现在停在哪一页走。 */
let failed: { note: string; page: string; entries: unknown[]; html?: string } | null = null
const editorGen = ref(0)

/** scope = 编辑器打开时记下的「笔记\n页」；不用写入那一刻界面停在哪一页。 */
function save(entries: unknown[], scope: string): void {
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
function retry(): void { if (!failed) return; if (failed.html !== undefined) saveHtml(failed.html, `${failed.note}\n${failed.page}`); else save(failed.entries, `${failed.note}\n${failed.page}`) }
/** 放弃这次没保存上的修改：编辑框回到存档里现在的内容。 */
function discard(): void { failed = null; status.value = 'saved'; failure.value = ''; editorGen.value++ }
/** 切页、关闭、搬页前：把还没写的最后一次输入提交。 */
function flush(): void { editor.value?.flush() }
/** 提交最后一次输入；还有没保存上的修改 = 不放行（切页、跳转、关闭都先处理）。 */
function settle(): boolean {
  flush()
  if (status.value !== 'failed') return true
  toast.push('error', '这一页还没保存上：请先点「重试」，或「放弃本次修改」', { ms: 4000 })
  return false
}
async function goPage(id: string): Promise<void> { if (!settle()) return; wanted.value = ''; pageId.value = id; await nextTick() }
const leaveKey = noteKeyOf(props)
noteLeave.set(leaveKey, () => settle())
onBeforeUnmount(() => { if (noteLeave.get(leaveKey)) noteLeave.delete(leaveKey) })

// 关闭弹窗前也要提交最后一次输入（组件卸载时编辑器会 flush；失败时留住草稿提示）
const app = useAppStore()
const resolveImage = async (src: string): Promise<string | null> => (/^https?:|^data:image\//.test(src) ? src : src.startsWith('trpg-asset/') ? app.svc().assets.url(src).catch(() => null) : null)
const entriesOfPage = computed(() => (current.value?.entries ?? ['']) as unknown[])
const html = computed(() => (current.value?.html ? DOMPurify.sanitize(current.value.html, { FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'], FORBID_ATTR: ['onerror', 'onload', 'onclick'] }) : ''))
const imgSrc = computed(() => current.value?.src ?? null)

// ───── 链接：点药丸跳转 ─────
function onPill(raw: string): void {
  const seg = splitInline(raw)[0]
  if (!seg || seg.kind !== 'tag') return
  const target = seg.tag === 'link' ? parseTarget(seg.content.split('|')[1] ?? '') : null
  if (!settle()) return
  if (target?.kind === 'note') { if (map.visibleById.get(target.note)) openNote({ note: target.note, ...(target.page ? { page: target.page } : {}) }); else toast.push('info', '这篇笔记已经不在了，或者当前视角看不到', { ms: 3000 }); return }
  if (seg.tag === 'area') { const key = seg.content.split('|')[1] ?? ''; if (key) { modal.close(); map.goToFeature(key) } return }
  toast.push('info', '这个链接暂时只能显示，不能在这里打开', { ms: 3000 })
}

// ───── 斜杠菜单里的额外项：用示例起稿 ─────
const extra = computed<SuggestItem[]>(() => NOTE_TEMPLATES.map((t) => ({ key: `t:${t.id}`, label: `示例：${t.label}`, hint: t.hint, run: () => insertTemplate(t.id) })))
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
  if (!note.value || !canWrite.value) return
  const held = ui.map.noteIndex.incoming(noteKey(note.value.id, id)).length
  const ok = await askConfirm({ title: '删除这一页', message: `删除这一页后，指向它的挂接会一起摘掉（${held} 处），不会变成整篇。正文里别处的链接保留成失效引用。`, confirmLabel: '删除这一页', danger: true })
  if (!ok) return
  try { map.deleteNotePage(note.value.id, id); pageId.value = pages.value[0]?.id ?? '' } catch (e) { toast.push('error', `没能删：${e instanceof Error ? e.message : String(e)}`) }
}
const nameDraft = ref('')
watch(() => note.value?.name, (n) => { nameDraft.value = n ?? '' }, { immediate: true })
function commitName(): void { if (!note.value || !canWrite.value) return; const n = nameDraft.value.trim(); if (!n) { nameDraft.value = note.value.name; return } if (n !== note.value.name) map.renameNoteAt(note.value.id, n) }

// ───── 挂在哪里（全部持有者：按视角过滤后的）与删除 ─────
const holders = computed(() => ui.map.noteIndex.incoming(noteKey(note.value?.id ?? '')).concat(ui.map.noteIndex.incoming(noteKey(note.value?.id ?? '', current.value?.id)))
  .filter((c) => c.reason === 'attach').map((c) => c.source).filter((s, i, a) => a.indexOf(s) === i).map((k) => ({ key: k, d: ui.describeKey(k) })).filter((h) => h.d))
const holdersOpen = ref(false)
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
  { key: 'add-page', label: '加一页', disabled: !canWrite.value, ...(canWrite.value ? {} : { reason: whyNot.value }) },
  { key: 'secret-note', label: note.value?.secret ? '取消秘密笔记' : '设为秘密笔记（限知看不到）', disabled: !canWrite.value, ...(canWrite.value ? {} : { reason: whyNot.value }) },
  { key: 'secret-page', label: current.value && pageSecret.value ? '取消这一页的秘密' : '把这一页设为秘密（限知看不到）', disabled: !canWrite.value || !current.value || pageId.value === REL, ...(canWrite.value ? {} : { reason: whyNot.value }) },
  { key: 'pin', label: '在地图上放图钉…', disabled: !canWrite.value || !map.current, ...(!map.current ? { reason: '先打开一张地图' } : canWrite.value ? {} : { reason: whyNot.value }) },
  { key: 'export', label: '导出这篇笔记（.json）', disabled: !ui.full.value, ...(ui.full.value ? {} : { reason: '请切到全知后操作' }) },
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
function placePin(): void {
  const n = note.value, sc = map.current
  if (!n || !sc || !canWrite.value) return
  if (map.placeBlocker) { toast.push('info', map.placeBlocker, { ms: 4000 }); return } // 放不了（还没有底图等）：说明原因，弹窗留着
  if (!settle()) return
  const page = current.value && pageId.value !== REL ? current.value.id : null
  modal.close()
  map.startPicking({ hint: `点地图放「${n.name}」的图钉`, accept: (pt) => { void map.addNotePin(sc._id, n.id, page, pt).then(() => toast.push('success', '图钉放好了', { ms: 3000 })).catch((e: unknown) => toast.push('error', `没能放图钉：${e instanceof Error ? e.message : String(e)}`)); return true } })
}
function exportNote(): void {
  if (!note.value) return
  try { downloadBytes(new TextEncoder().encode(map.exportNoteText(note.value.id)), `${note.value.name || '笔记'}.json`) } catch (e) { toast.push('error', `没能导出：${e instanceof Error ? e.message : String(e)}`) }
}
function onMenu(key: string): void { if (key === 'add-page') void addPage(); else if (key === 'delete') void removeNote(); else if (key === 'pin') placePin(); else if (key === 'secret-note') toggleSecret('note'); else if (key === 'secret-page') toggleSecret('page'); else if (key === 'export') exportNote() }

// ───── 笔记自己的「相关」页 ─────
const rel = computed(() => (note.value ? groupRelated(relatedOf(noteKey(note.value.id), ui.relCtx.value)) : []))
const mentioned = computed(() => (note.value ? ui.map.noteIndex.backlinksOf(noteKey(note.value.id), (c) => (c.reason === 'mention' ? ui.relCtx.value.pageVisible(c.at?.note ?? '', c.at?.page ?? '') : true)) : []))
const reasonText = (sources: ReadonlyArray<{ reason: keyof typeof REL_REASON_LABEL }>): string => [...new Set(sources.map((s) => REL_REASON_LABEL[s.reason]))].join('、')
void refKey; void markRaw; void shallowRef
</script>

<template>
  <div class="nt-dlg" data-testid="note-dialog">
    <p v-if="!note" class="nt-dlg__gone" data-testid="note-gone">这篇笔记已经不在了，或者当前视角看不到。</p>
    <template v-else>
      <div class="nt-dlg__bar">
        <input v-if="editing && canWrite" v-model="nameDraft" class="nt-dlg__name" maxlength="80" aria-label="笔记名" data-testid="note-name-input" @blur="commitName" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" />
        <strong v-else class="nt-dlg__title" :title="note.name" data-testid="note-title">{{ note.name }}</strong>
        <span class="nt-dlg__save" :data-state="status" role="status" data-testid="note-save-state">{{ status === 'failed' ? '没保存上' : status === 'busy' ? '保存中…' : '已保存' }}</span>
        <button class="trpg-btn trpg-btn--small" :class="editing ? 'trpg-btn--primary' : ''" type="button" :disabled="!canWrite" :title="canWrite ? '' : whyNot" data-testid="note-edit-toggle" @click="if (settle()) editing = !editing">{{ editing ? '完成' : '编辑' }}</button>
        <MoreMenu label="更多" :items="menu" testid="note-more" @select="onMenu" />
      </div>
      <p v-if="!canWrite" class="nt-dlg__hint" data-testid="note-readonly-hint">{{ whyNot }}</p>
      <p v-else-if="editing && !canBody && current && !pageMissing" class="nt-dlg__hint" data-testid="note-body-hint">{{ whyBody }}</p>
      <p v-if="status === 'failed'" class="nt-dlg__fail" role="alert" data-testid="note-save-failed">没保存上：{{ failure }}。内容还在编辑框里，<button class="mn-link" type="button" data-testid="note-save-retry" @click="retry">重试</button> · <button class="mn-link" type="button" data-testid="note-save-discard" @click="discard">放弃本次修改</button></p>
      <div class="nt-dlg__meta">
        <button class="mn-link" type="button" :aria-expanded="holdersOpen" data-testid="note-holders-toggle" @click="holdersOpen = !holdersOpen">挂在 {{ holders.length }} 处 ▾</button>
      </div>
      <ul v-if="holdersOpen" class="nt-dlg__holders" data-testid="note-holders">
        <li v-for="h in holders" :key="h.key"><span>{{ h.d!.name }}</span><button v-if="canWrite" class="mn-link" type="button" data-testid="note-holder-detach" @click="detachFrom(h.key)">解除</button></li>
        <li v-if="!holders.length" class="nt-dlg__muted">还没有挂在任何地方</li>
      </ul>
      <div class="nt-dlg__main">
        <nav class="nt-dlg__pages" aria-label="页目录" data-testid="note-pages">
          <SelectField class="nt-dlg__pagesel" :model-value="pageId || (pages[0]?.id ?? '')" label="页" :options="[...pages.map((p) => ({ value: p.id, label: p.name || '未命名页' })), { value: REL, label: '相关' }]" @update:model-value="goPage($event ?? '')" />
          <ul class="nt-dlg__pagelist">
            <li v-for="p in pages" :key="p.id" :class="{ 'is-on': current?.id === p.id && pageId !== REL }">
              <input v-if="renaming === p.id" v-model="draft" class="nt-dlg__pagename" maxlength="80" aria-label="页名" data-testid="note-page-rename" @blur="commitRename" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" @keydown.esc.prevent="renaming = null" />
              <button v-else type="button" class="nt-dlg__page" :data-testid="`note-page-${p.id}`" @click="goPage(p.id)" @dblclick="canWrite && editing && startRename(p.id, p.name)">{{ p.name || '未命名页' }}</button>
              <button v-if="editing && canWrite" class="nt-dlg__x" type="button" aria-label="搬到另一篇" title="搬到另一篇笔记" data-testid="note-page-move" @click="movePageTo(p.id)"><Icon name="arrow-right" :size="12" /></button>
              <button v-if="editing && canWrite && pages.length > 1" class="nt-dlg__x" type="button" aria-label="删除这一页" data-testid="note-page-delete" @click="removePage(p.id)"><Icon name="x" :size="12" /></button>
            </li>
            <li :class="{ 'is-on': pageId === REL }"><button type="button" class="nt-dlg__page" data-testid="note-page-related" @click="goPage(REL)">相关</button></li>
            <li v-if="editing && canWrite"><button type="button" class="mn-link" data-testid="note-page-add" @click="addPage"><Icon name="plus" :size="12" /> 加一页</button></li>
          </ul>
        </nav>
        <section class="nt-dlg__body" data-testid="note-body">
          <template v-if="pageId === REL">
            <h4>这篇笔记自己的相关</h4>
            <div v-for="g in rel" :key="g.group.id"><h5>{{ g.group.label }}</h5><ul><li v-for="i in g.items" :key="i.target">{{ ui.describeKey(i.target)?.name ?? '（失联）' }} <em class="nt-dlg__muted">{{ reasonText(i.sources) }}</em></li></ul></div>
            <h5>提到这篇的笔记</h5>
            <ul data-testid="note-mentioned"><li v-for="m in mentioned" :key="m.source"><button class="mn-link" type="button" @click="(() => { const s = parseKey(m.source); if (s?.kind === 'page') openNote({ note: s.note, page: s.page }) })()">{{ ui.describeKey(m.source)?.name ?? m.source }}</button></li><li v-if="!mentioned.length" class="nt-dlg__muted">还没有别的笔记提到它</li></ul>
          </template>
          <p v-else-if="pageMissing" class="nt-dlg__muted" role="status" data-testid="note-page-missing">{{ pageHidden ? '当前无法打开。' : '挂的那一页已经不在了。' }}<button v-if="!pageHidden" class="mn-link" type="button" data-testid="note-see-whole" @click="seeWhole">看整篇</button></p>
          <template v-else-if="current">
            <NoteEditor v-if="current.entries" ref="editor" :key="`${note.id}:${current.id}:${editorGen}`" :scope="`${note.id}\n${current.id}`" :model-value="entriesOfPage" :editable="editable" :can-check="canBody" :candidates="ui.candidates" :extra="extra" :store-image="map.storeImage" :resolve-image="resolveImage" @update:model-value="save" @pill="onPill" @busy="status = $event ? 'busy' : status" />
            <NoteEditor v-else-if="current.html && editing" ref="editor" :key="`${note.id}:${current.id}:${editorGen}:html`" format="html" :html="current.html" :scope="`${note.id}\n${current.id}`" :model-value="[]" :editable="editable" :can-check="false" :resolve-image="resolveImage" @update:html="saveHtml" @busy="status = $event ? 'busy' : status" />
            <div v-else-if="current.html" class="nt-dlg__html" data-testid="note-html" v-html="html" />
            <p v-else-if="(current.type === 'pdf' || current.type === 'video') && imgSrc" class="nt-dlg__muted" data-testid="note-file-page">📎 {{ current.name || '文件' }} <a class="mn-link" :href="imgSrc" target="_blank" rel="noopener" data-testid="note-file-open">打开</a></p>
            <img v-else-if="imgSrc" class="nt-dlg__img" :src="imgSrc" alt="" data-testid="note-image" />
            <p v-else class="nt-dlg__muted" data-testid="note-page-unknown">这一页是「{{ current.type }}」类型，暂时不能在这里显示；内容原样保留，没有改动。</p>
            <p v-if="editing && canBody && !current.entries && !current.html" class="nt-dlg__muted">这一页是导入的原样内容，不能在这里直接改；需要的话可以<button class="mn-link" type="button" data-testid="note-add-page-hint" @click="addPage">另加一页可写的</button>。</p>
          </template>
        </section>
      </div>
    </template>
  </div>
</template>
