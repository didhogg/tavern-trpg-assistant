<script setup lang="ts">
// 左栏【笔记】（稿 §5.3）：地图、人物、物品、资料上的笔记自动排好，加上「我的文件夹」，一棵树。行在 core/map/note-rows.ts 算，画和点在 kit/tree/TreeView.vue，这里只接数据和动作。
import { computed, nextTick, ref, watch } from 'vue'
import { chainTo, flatRows, folds, noteModel, type NoteTreeRow } from '../../../core/map/note-rows'
import { unitKey } from '../../../core/map/note-places'
import { parseKey } from '../../../core/map/refs'
import { useCampaignStore } from '../../../stores/campaign'
import { useToastStore } from '../../../stores/toast'
import { downloadBytes } from '../../download'
import Icon from '../../kit/Icon.vue'
import type { MenuItem } from '../../kit/MoreMenu.vue'
import TreeTop from '../../kit/tree/TreeTop.vue'
import TreeView from '../../kit/tree/TreeView.vue'
import type { TreeApi, TreeRow } from '../../kit/tree/types'
import FeatureMark from '../FeatureMark.vue'
import { useMapNav } from '../nav'
import { SEALED } from '../texts'
import { openDraft, openNote, opened } from './open'
import { openTarget } from './open-target'
import { deleteNoteAsk } from './places-of'
import { fold, foldBase, firstMap, order, resetFor, selected } from './tree-state'
import { useNotePlaces } from './use-places'

type Row = NoteTreeRow & TreeRow
const emit = defineEmits<{ picked: [] }>()
const { ui, map, books, groups, placed, byScene } = useNotePlaces()
const campaign = useCampaignStore(), toast = useToastStore(), nav = useMapNav(), query = ref(''), tree = ref<TreeApi | null>(null)
const fail = (what: string, e: unknown): void => { toast.push('error', `${what}：${e instanceof Error ? e.message : String(e)}`, { ms: 8000 }) }

// ───── 有哪些行 ─────
resetFor(campaign.owner?.ownerKey ?? '')
firstMap.value ??= map.current?._id ?? null
const model = computed(() => noteModel({ groups: groups.value, notes: map.visibleNotes, folders: map.noteFolders, books: books.value, placed: placed.value, order: order.value, limited: !ui.full.value }))
/** 第一次打开就展开着的：我的文件夹，和当前这张地图一路下来（到它里面的区域、地点）。 */
const firstOpen = computed(() => {
  const out = new Set(['g:maps', 'g:mine']), hit = firstMap.value ? chainTo(model.value.roots, (n) => n.kind === 'scene' && n.at === JSON.stringify(['scene', firstMap.value])) : null
  if (hit) { for (const n of [...hit.above, hit.node]) out.add(n.key); const inside = (n: typeof hit.node): void => n.kids.forEach((k) => { if (k.kind === 'area' || k.kind === 'spot') { out.add(k.key); inside(k) } }); inside(hit.node) }
  return out
})
const searching = computed(() => !!query.value.trim()), found = ref(new Map<string, boolean>())
watch(query, () => { found.value = new Map() })
const isOpen = (n: { key: string }): boolean => (searching.value ? found.value.get(n.key) ?? true : fold.value.get(n.key) ?? (foldBase.value === 'first' ? firstOpen.value.has(n.key) : foldBase.value === 'all'))
const rows = computed((): Row[] => flatRows(model.value.roots, { open: isOpen, query: query.value, selected: selected.value, unit: opened.value, notes: map.visibleById })
  .map((r) => ({ ...r, ...(renames(r) ? { rename: true } : {}), menu: () => menuOf(r) })))
const allOpen = computed(() => folds(model.value.roots).every(isOpen))
function setOpen(key: string, on: boolean): void { const m = new Map(searching.value ? found.value : fold.value).set(key, on); if (searching.value) found.value = m; else fold.value = m }
function toggleAll(): void {
  const on = !allOpen.value
  if (searching.value) { found.value = new Map(folds(model.value.roots).map((n) => [n.key, on])); return }
  // 收起时，选中那一行的各级上级留着
  const keep = on ? null : chainTo(model.value.roots, (n) => n.key === selected.value)
  foldBase.value = on ? 'all' : 'none'; fold.value = new Map((keep?.above ?? []).map((n) => [n.key, true]))
}
const keep = { save: () => ({ top: tree.value?.scroll.get() ?? 0 }), back: (v: unknown) => void nextTick(() => tree.value?.scroll.set((v as { top: number }).top)) } // 没搜到时树不在，等它回来再滚

// ───── 区域：展开哪张图算哪张；搜索时把有笔记的几张都算完 ─────
const wanted = computed(() => {
  const scenes = searching.value ? [...byScene.value.keys()] : rows.value.flatMap((r) => (r.kind === 'scene' && r.open ? [String((parseKey(r.node.at!) as { scene: string }).scene)] : []))
  return scenes.flatMap((s) => { const keys = byScene.value.get(s); return keys ? [{ s, keys, regions: map.regionsOn(s) }] : [] })
})

// ───── 点名字 ─────
function open(r: Row): void {
  selected.value = r.key
  if (r.node.unit) { openNote({ note: r.node.unit.note, ...(r.node.unit.page ? { page: r.node.unit.page } : {}), ...(r.line ? { find: query.value.trim() } : {}) }); return }
  const at = r.node.at ? parseKey(r.node.at) : null
  try {
    if (r.kind === 'scene' && at?.kind === 'scene') { if (nav.go({ scene: at.scene }, 'tree')) emit('picked') }
    else if ((r.kind === 'area' || r.kind === 'spot') && at?.kind === 'feature') { map.goToFeature(`${at.layer}/${at.feature}`); emit('picked') }
    else if (at && (r.kind === 'spot' || r.kind === 'person' || r.kind === 'item' || r.kind === 'entry')) { openTarget(at, undefined, r.name); if (r.kind === 'spot') emit('picked') }
    else setOpen(r.key, !isOpen(r))
  } catch (e) { fail('没能打开', e) }
}
const place = (r: NoteTreeRow): string | null => { const i = r.node.at ? parseKey(r.node.at) : null; return i?.kind === 'feature' ? `${i.layer}/${i.feature}` : null }

// ───── 菜单（右键和 ⋯ 同一份） ─────
const RO = '这个窗口只能查看，不能修改', FULL = '限知下看不全，先切到全知'
const off = (full = false): Partial<MenuItem> => (map.readOnly ? { disabled: true, reason: RO } : full && !ui.full.value ? { disabled: true, reason: FULL } : {})
const renames = (r: NoteTreeRow): boolean => !map.readOnly && (!!r.node.unit || r.kind === 'folder' || r.kind === 'book')
function menuOf(r: NoteTreeRow): MenuItem[] {
  const u = r.node.unit, out: MenuItem[] = []
  if (u) {
    out.push({ key: 'rename', label: '改名', keys: 'F2', ...off() })
    if (u.page === null) out.push({ key: 'copy', label: '复制一份', sep: true, ...off() })
    out.push({ key: 'secret', label: r.node.secret ? '取消秘密' : '设为秘密', ...(u.page === null ? {} : { sep: true }), ...(r.node.sealed ? { disabled: true, reason: SEALED } : off()) })
    if (u.page === null) out.push({ key: 'export', label: '导出…', ...(ui.full.value ? {} : { disabled: true, reason: FULL }) }, { key: 'delete', label: '删除笔记', keys: 'Delete', danger: true, sep: true, ...off(true) })
  } else if (r.kind === 'folder' || r.kind === 'book') {
    if (r.kind === 'folder') out.push({ key: 'write', label: '在这里写一篇', ...off() })
    out.push({ key: 'rename', label: '改名', keys: 'F2', ...off() }, { key: 'export', label: '导出…', sep: true, ...(ui.full.value ? {} : { disabled: true, reason: FULL }) })
  } else if (r.key === 'g:mine') out.push({ key: 'write', label: '在这里写一篇', ...off() })
  else if (r.node.at && r.kind !== 'atlas' && r.kind !== 'chapter') out.push({ key: 'write', label: '在这里写一篇', ...off() })
  return out
}
function act(key: string, r: Row | null): void {
  if (!r) { page(key); return }
  const u = r.node.unit, undo = (m: string, f: () => void): void => { toast.push('undo', m, { undo: () => { try { f() } catch (e) { fail('没能撤销', e) } } }) }
  try {
    if (key === 'write') { const at = r.node.at ? parseKey(r.node.at) : null; openDraft(r.kind === 'folder' ? { folder: r.node.at! } : at && at.kind !== 'note' && at.kind !== 'page' && at.kind !== 'ext' ? { holder: at } : { folder: null, top: true }) }
    else if (key === 'copy' && u) { const x = map.duplicateNote(u.note); undo('已复制一份', x.undo); tree.value?.reveal(`n:${unitKey({ note: x.note, page: null })}@${r.node.key.slice(r.node.key.indexOf('@') + 1)}`) }
    else if (key === 'secret' && u) { if (u.page === null) map.setNoteSecret(u.note, !r.node.secret); else map.setPageSecret(u.note, u.page, !r.node.secret) }
    else if (key === 'export') save(r)
    else if (key === 'delete' && u) void deleteNoteAsk(ui, u.note).catch((e: unknown) => fail('没能删除', e))
  } catch (e) { fail('没能完成', e) }
}
function save(r: Row): void {
  if (r.kind === 'folder') { const x = map.exportFolderText(r.node.at!); downloadBytes(new TextEncoder().encode(x.text), `${r.name}.json`) }
  else downloadBytes(new TextEncoder().encode(map.exportNoteText(r.node.unit?.note ?? r.node.at!)), `${r.name}.json`)
}
function rename(r: Row, name: string): void {
  void (async () => {
    try {
      const u = r.node.unit
      if (u) { if (u.page === null) map.renameNoteAt(u.note, name); else map.renameNotePage(u.note, u.page, name) }
      else if (r.kind === 'book') map.renameNoteAt(r.node.at!, name); else await map.editNoteFolder(r.node.at!, { name })
      tree.value?.reveal(r.key)
    } catch (e) { fail('没能改名', e) }
  })()
}
/** 同一层的文件夹不能重名（好几页的日志在这里也是文件夹）；笔记可以。 */
function named(r: Row | null, name: string): string | null {
  if (r?.node.unit) return null
  const above = r ? chainTo(model.value.roots, (n) => n.key === r.key)?.above.at(-1) : undefined, sibs = (above?.kids ?? []).filter((k) => !k.unit && k.key !== r?.key)
  return sibs.some((k) => k.name.trim().toLowerCase() === name.toLowerCase()) ? `这一层已经有「${name}」了` : null
}

// ───── 页签那一行的 ＋ 和 ⋯（整页的事） ─────
/** 新的放进哪：选中的文件夹，或选中那一篇所在的文件夹；别的都是最外层。 */
const into = computed((): { id: string | null; name: string } => {
  const hit = selected.value ? chainTo(model.value.roots, (n) => n.key === selected.value) : null, box = hit ? [...hit.above, hit.node].reverse().find((n) => n.kind === 'folder') : null
  return box && hit?.above[0]?.key === 'g:mine' ? { id: box.at!, name: box.name } : { id: null, name: '最外层' }
})
const plus = computed((): MenuItem[] => [{ key: 'new', label: '新笔记', ...off() }, { key: 'where', label: `会放进「${into.value.name}」`, plain: true, sep: true }])
const more = computed((): MenuItem[] => [{ key: 'import', label: '导入笔记…', ...off() }, { key: 'export-all', label: '导出全部笔记…', ...(ui.full.value ? {} : { disabled: true, reason: FULL }) }])
const file = ref<HTMLInputElement | null>(null)
function page(key: string): void {
  if (key === 'new') openDraft(into.value.id ? { folder: into.value.id } : { folder: null, top: true })
  else if (key === 'import') file.value?.click()
  else if (key === 'export-all') try { downloadBytes(new TextEncoder().encode(map.exportAllNotesText()), '全部笔记.json') } catch (e) { fail('没能导出', e) }
}
async function bring(e: Event): Promise<void> {
  const el = e.target as HTMLInputElement, f = el.files?.[0]; el.value = ''
  if (!f) return
  try {
    const to = into.value, r = await map.importJournal(await f.text(), undefined, { at: to.id }), first = Object.values(r.ids)[0]
    if (to.id) setOpen(`f:${to.id}`, true)
    toast.push('success', `导入了 ${r.count} 条，放进「${to.name}」`, { ms: 4000 }); if (first) tree.value?.reveal(books.value.has(first) ? `b:${first}` : `n:${unitKey({ note: first, page: null })}@${to.id ? `f:${to.id}` : 'g:mine'}`)
  } catch (x) { fail('没能导入', x) }
}
watch(wanted, (now, old) => { for (const w of now) if (!old?.some((o) => o.s === w.s && o.keys === w.keys && o.regions === w.regions)) void map.askAreas(w.s, w.keys) }, { immediate: true })
// 「看笔记」：删了地点以后，把留下的那几篇露出来
watch(() => map.spotlight?.n, () => { const id = map.spotlight?.ids[0]; if (!id) return; query.value = ''; const hit = chainTo(model.value.roots, (n) => n.unit?.note === id || n.at === id); if (!hit) return; const m = new Map(fold.value); for (const n of hit.above) m.set(n.key, true); fold.value = m; selected.value = hit.node.key; tree.value?.reveal(hit.node.key) }, { immediate: true })
defineExpose({ plus, more, page })
const markOf = (r: Row): string | null => (r.kind === 'area' || r.kind === 'spot' ? place(r) : null)
</script>

<template>
  <div class="nt-side" data-testid="notes-panel">
    <TreeTop v-model:query="query" placeholder="搜标题和正文…" :sort="order" :all-open="allOpen" testid="notes" :keep="keep" @sort="order = $event" @all="toggleAll" @down="tree?.focus(true)" @enter="rows.find((r) => r.node.unit && !r.dim) && open(rows.find((r) => r.node.unit && !r.dim)!)" />
    <input ref="file" type="file" accept=".json,application/json" hidden data-testid="notes-import-file" @change="bring" />
    <div class="mn-left__scroll">
      <div v-if="!map.visibleNotes.length && !map.noteFolders.length" class="tv-none" data-testid="notes-none">
        <p>还没有笔记。写下这次冒险要用的东西，放到地图、人物、物品上都能看到。</p>
        <p v-if="!map.readOnly" class="nt-side__first"><button class="trpg-btn trpg-btn--small" type="button" data-testid="notes-empty-new" @click="page('new')">写第一篇</button><button class="mn-link" type="button" data-testid="notes-empty-import" @click="page('import')">导入笔记…</button></p>
      </div>
      <div v-else-if="searching && !rows.length" class="tv-none" data-testid="notes-no-hit"><p>没有找到「{{ query.trim() }}」</p><button class="trpg-btn trpg-btn--small" type="button" data-testid="notes-clear" @click="query = ''">清空搜索</button></div>
      <TreeView v-else ref="tree" :rows="rows" label="笔记" testid="notes-tree" :named="named" @open="open" @toggle="(r) => setOpen(r.key, !isOpen(r))" @menu="act" @rename="rename" @blank="(x, y) => tree?.openMenu(x, y, plus)">
        <template #before="{ row }"><Icon v-if="row.node.bad" name="warning" :size="14" class="nt-panel__bad" aria-label="这一篇没读懂，原文没动" /></template>
        <template #icon="{ row }"><FeatureMark v-if="markOf(row)" :feature-key="markOf(row)!" class="tv-icon" /><Icon v-else-if="row.icon" :name="row.icon" :size="16" class="tv-icon" /></template>
      </TreeView>
    </div>
  </div>
</template>
