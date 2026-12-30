// 放笔记（稿 §5.5.2）：从一个东西上挑几篇放过来；从一篇笔记出发，挑它要放到哪几处；图钉换一篇。挑完一次写进去、一步撤销。
import { useMapStore } from '../../../stores/map'
import { markRaw, shallowRef } from 'vue'
import { parseKey, readHolder, refKey, spotOf, type HolderRef, type TargetRef } from '../../../core/map/refs'
import type { Unit } from '../../../core/map/note-rows'
import { askOne, type Picked, type PickJob } from '../../../stores/pick'
import type { MenuItem } from '../../kit/MoreMenu.vue'
import { openPick, pickActors } from '../../kit/open-pick'
import { resolveNoteHolder } from '../../../core/map/token-data'
import { noteSubjects } from '../../../core/notes/subject-registry'
import { ensureBuiltInSubjects } from '../../notes/register-subjects'
import { pickOnMap } from '../map-pick'
import { isBook } from '../related/rel-library'
import { useNoteOps } from './note-ops'
import PickNotesPage from './PickNotesPage.vue'
import type { useNotesUi } from './use-notes'

type Ui = ReturnType<typeof useNotesUi>
/** 去笔记那棵树里挑；heads = 右边每个标题前面也能勾（正文里引用时）。 */
export const pickNotes = (job: PickJob, heads = false): void => openPick(job, '笔记', markRaw(PickNotesPage), { width: 920, height: 680 }, { heads })
/** 动态读取实体登记表的「放到…」菜单项（不再写死列表）。 */
export function putMenu(): MenuItem[] {
  ensureBuiltInSubjects()
  return noteSubjects.putMenu()
}
/** 刚放上去的：放在谁身上、哪几篇。【笔记】看到是自己的就亮一下，用完清掉。 */
export const landedNotes = shallowRef<{ holder: string; notes: string[] } | null>(null)

const unitsOf = (l: readonly Picked[]): Unit[] => l.flatMap((p) => (p.to.kind === 'note' ? [{ note: p.to.note, page: p.to.page }] : []))
/** 导入来的图钉（不是用户自己插的那种）。 */
export const imported = (to: { scene: string; id: string }): boolean => ['source', 'scene'].includes(useMapStore().sceneObject({ scene: to.scene, collection: 'notes', id: to.id }).write.to) && useMapStore().thingState({ scene: to.scene, field: 'notes', id: to.id }).state === 'ok'
/** 笔记为什么不能放到它上面；null = 能放。 */
export function noPlace(to: TargetRef, many: (pin: { scene: string; id: string }) => boolean = () => false): string | null {
  if (to.kind === 'ext') return '不在这个战役里'
  if (to.kind === 'scene' && spotOf(to)) return '放到这张地图上'
  // 用户自己放的图钉只插一篇；导入来的图钉和别的东西一样能挂好几篇
  if (to.kind === 'embedded' && to.field === 'notes' && !many(to)) return '图钉只放一篇，点旁边的空白处另放一个'
  return to.kind === 'entry' && (spotOf(to) || isBook(to.prop)) ? '笔记放不到书上' : null
}

/** 同上，问的是挑东西时的钥匙；空白处（新图钉）能放。 */
export function noPut(key: string, many?: Parameters<typeof noPlace>[1]): string | null { const i = parseKey(key); return !i || i.kind === 'note' || i.kind === 'page' ? null : noPlace(i, many) }

export function usePutNotes(ui: Ui) {
  const map = ui.map, ops = useNoteOps(ui)
  const gone = (h: HolderRef, name: string): string | null => (h.kind !== 'entry' && ui.view(h).state === 'gone' ? `「${name}」已经不在了` : null)
  const alive = (k: string): boolean => { const i = parseKey(k); return i?.kind !== 'note' || map.visibleById.has(i.note) }
  function land(h: HolderRef, notes: string[]): void { setTimeout(() => { landedNotes.value = { holder: refKey(resolveNoteHolder(map.wholeMap, h)), notes } }, 80) } // 等挑的那一页关好

  /** 【笔记】的 ＋ → 放已有的…：挑几篇放到这个东西上。 */
  function onto(h: HolderRef, title: string): void {
    const name = title || ui.view(h).name || '这里'
    const on = (k: string): boolean => { const i = parseKey(k); return i?.kind === 'note' && map.heldRowsOf(h).some((r) => r.note === i.note && (r.page === null || r.page === (i.page ?? null))) }
    pickNotes({
      who: { holder: h, name }, title: `放一篇到「${name}」`, done: '放到这里', many: true, state: (k) => (on(k) ? 'here' : null), lost: () => gone(h, name), has: alive,
      finish: async (l) => { const units = unitsOf(l); await ops.ready(h); ops.undoToast(units.length > 1 ? `已放上 ${units.length} 篇笔记` : `已放到「${name}」`, map.carryNotes(units, h)); land(h, units.map((u) => u.note)) },
      fresh: async (n) => { await ops.ready(h); const mark = map.markNotes(), id = await map.createNote({ name: n, holder: h }); ops.undoToast(`已新建《${n}》，放到「${name}」`, mark()); land(h, [id]) },
    })
  }
  /** 放到 ▸、“出现在”旁边的 ＋：给这一篇挑几处。地图上点空白处，就在那里放一个图钉。 */
  function to(u: Unit, name: string, where: string): void {
    const held = (t: TargetRef): boolean => { const h = readHolder(t); return !!h && map.heldRowsOf(h).some((r) => r.note === u.note && (r.page === null || r.page === u.page)) }
    const job: PickJob = {
      mode: 'put',
      title: `把《${name}》放到…`, done: '放上去', doneText: (n) => (n ? `放到这 ${n} 处` : '放上去'), many: true, spots: true,
      state: (k) => { const no = noPut(k, imported); if (no) return { no }; const i = parseKey(k); return i && i.kind !== 'note' && i.kind !== 'page' && held(i) ? 'here' : null },
      lost: () => (map.visibleById.has(u.note) ? null : `《${name}》已经不在了`),
      finish: async (l) => {
        const holders = l.flatMap((p) => { const h = p.to.kind === 'note' || p.to.kind === 'spot' ? null : readHolder(p.to); return h ? [h] : [] }), spots = l.flatMap((p) => (p.to.kind === 'spot' ? [p.to] : []))
        await ops.ready(...holders)
        ops.undoToast(l.length > 1 ? `已放到 ${l.length} 处` : `已放到「${l[0]!.name}」`, await map.putNote(u, { holders, spots }))
      },
    }
    if (where === 'put:map') pickOnMap(job); else if (where === 'put:person') pickActors(job)
  }
  /** 图钉的 换成别的笔记…：只挑一篇，图钉还在原来的地方。 */
  async function pin(scene: string, id: string): Promise<void> {
    const now = (): { note: string | null; page: string | null } | undefined => map.pinsOf(scene).find((p) => p.id === id)
    const got = await askOne((j) => pickNotes(j), { title: '把图钉换成…', done: '换成它', lost: () => (now() ? null : '这个图钉已经不在了'), has: alive,
      state: (k) => { const i = parseKey(k), p = now(); return i?.kind === 'note' && p?.note === i.note && p.page === (i.page ?? null) ? 'here' : null } })
    if (got?.to.kind !== 'note') return
    try { ops.undoToast(`图钉换成了《${got.name}》`, await map.repointPin(scene, id, { note: got.to.note, page: got.to.page })) } catch (e) { ops.fail('没能换', e) }
  }
  return { onto, to, pin }
}
