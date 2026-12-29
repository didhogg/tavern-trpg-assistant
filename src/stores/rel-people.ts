// 人物、物品删掉以后，地图里和它们的关联断开（P8-rendering 支线 2，驾驶员 2026-12-25 定）；删除被撤销，原样接回去。
//   人物在回收站里不算删，这里不碰。只在真的删成功以后才断：前后两份人物数据比过，确实没了的才算，不靠按钮叫什么。
//   接回去靠本机记着的那一份（和人物页的撤销一样，刷新就没了）；存档不多一格。
//   交给别人（第 5 批）：整件交出的物品，挂在上面的笔记和关联两头改挂到新主人那件；只换编号、不动文字，写成了才改，撤销接回去，重做再换。
import { defineStore } from 'pinia'
import { computed, watch } from 'vue'
import { useCampaignStore } from './campaign'
import { cutDead, deadBetween, swapCut, type CutPatch } from '../core/map/cut'
import { copyActorNotes, dropActorNotes, readNoteLinks, readRelLinks } from '../core/map/note-links'
import type { TargetRef } from '../core/map/refs'
import { applyLinkPatch, moveLinks, type LinkPatch } from '../core/map/token-data'
import { retarget } from '../core/map/lineage'

type Row = Record<string, unknown>
interface Actor { id: string; doc?: { items?: Array<{ _id?: unknown }> }; state?: { itemRemoved?: string[] } }
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
type ItemRef = { kind: 'item'; actor: string; item: string }

/** 这几件整件交出时，挂在上面的笔记有几篇、关联有几项（含两头）。 */
export function itemLinkCounts(map: unknown, fromActor: string, itemIds: readonly string[]): { notes: number; links: number } {
  const m = isObject(map) ? map : {}
  const ids = new Set(itemIds)
  const mine = (r: unknown): boolean => isObject(r) && r.kind === 'item' && r.actor === fromActor && ids.has(String(r.item))
  const notes = new Set(readNoteLinks(m.noteLinks).filter((l) => mine(l.holder)).map((l) => l.note))
  const links = readRelLinks(m.relLinks).filter((l) => mine(l.holder) || (l.type === 'entity' && mine(l.to)))
  return { notes: notes.size, links: links.length }
}

/** 笔记正文里指到这些旧物品的链接（{@link …|trpg:item/…}、卡片）换编号；返回新地图；正文没变原样交回。 */
function retargetItemLinks(map: Row, pairs: ReadonlyArray<readonly [ItemRef, ItemRef]>): Row {
  if (!pairs.length) return map
  const table = new Map(pairs.map(([from, to]) => [`${from.actor}/${from.item}`, `${to.actor}/${to.item}`]))
  const next = retarget(map, (kind, key) => (kind === 'item' ? table.get(key) : undefined))
  const before = Array.isArray(map.journal) ? map.journal : [], after = Array.isArray(next.journal) ? next.journal : []
  const changed = after.length !== before.length || after.some((x, i) => x !== before[i])
  return changed ? { ...map, journal: next.journal } : map
}

export const useRelPeopleStore = defineStore('rel-people', () => {
  const campaign = useCampaignStore()
  const actors = (): Actor[] => ((campaign.workspace?.data.kernel as { actors?: Actor[] } | undefined)?.actors ?? [])
  const mapNow = (): Row => (isObject(campaign.workspace?.data.map) ? campaign.workspace!.data.map as Row : {})
  const where = computed(() => `${campaign.owner?.ownerKey ?? ''}|${campaign.workspace?.currentSaveId ?? ''}`)
  const has = (list: readonly Actor[], r: TargetRef): boolean => {
    const a = r.kind === 'actor' || r.kind === 'item' ? list.find((x) => x.id === r.actor) : undefined
    if (!a || r.kind !== 'item') return !!a
    return a.doc ? (a.doc.items ?? []).some((i) => i._id === r.item) : !(a.state?.itemRemoved ?? []).includes(r.item)
  }
  /** 地图里提到的、这几个人身上的东西，连人自己。 */
  function mentioned(ids: ReadonlySet<string>): TargetRef[] {
    const map = mapNow(), all: TargetRef[] = [...readNoteLinks(map.noteLinks).map((l) => l.holder), ...readRelLinks(map.relLinks).flatMap((l) => [l.holder, ...(l.type === 'entity' ? [l.to] : [])])]
    return [...new Map(all.filter((r) => (r.kind === 'actor' || r.kind === 'item') && ids.has(r.actor)).map((r) => [JSON.stringify(r), r])).values()]
  }
  const done: Array<{ at: string; refs: TargetRef[]; patch: CutPatch }> = []
  /** 删之前记一下；删完调用交回来的函数，把没了的断开。 */
  function before(ids: readonly string[], opts: { withNotes?: boolean } = {}): () => void {
    const at = where.value, was = actors(), refs = mentioned(new Set(ids)).filter((r) => has(was, r))
    return () => {
      const now = actors(), lost = refs.filter((r) => !has(now, r))
      if (!lost.length || where.value !== at) return
      const map = mapNow(), r = cutDead(map, map, deadBetween(map, map, lost), opts)
      if (!r.patch) return
      campaign.updateData((d) => ({ ...d, map: r.map }))
      done.push({ at, refs: lost, patch: r.patch })
    }
  }
  const movedDone: Array<{ at: string; pairs: Array<[ItemRef, ItemRef]>; patches: LinkPatch[]; linksBefore: { noteLinks: unknown; relLinks: unknown }; linksAfter: string }> = []
  /**
   * 整件交给别人（存档写成之后调）：挂在这些物品上的笔记、关联（两头）改指新主人那件；只换编号不动文字。
   * 撤销让原物品回来时自动换回去；重做时重新写一遍会再按新编号换一次。
   */
  function moved(pairs: ReadonlyArray<readonly [ItemRef, ItemRef]>): void {
    if (campaign.readOnly) return
    const valid = pairs.filter(([from, to]) => from.actor && from.item && to.actor && to.item && !(from.actor === to.actor && from.item === to.item)).map(([a, b]) => [a, b] as [ItemRef, ItemRef])
    if (!valid.length) return
    const at = where.value, original = mapNow()
    let map = original
    const patches: LinkPatch[] = []
    for (const [from, to] of valid) {
      const patch = moveLinks(map, from, to)
      if (patch.noteLinks.remove.length || patch.noteLinks.add.length || patch.relLinks.remove.length || patch.relLinks.add.length) {
        map = applyLinkPatch(map, patch, 'forward')
        patches.push(patch)
      }
    }
    map = retargetItemLinks(map, valid)
    // 现在没有笔记也记一笔：之后加在新主人那件上的，撤销时要跟着回来
    if (patches.length || map !== original) campaign.updateData((d) => ({ ...d, map }))
    movedDone.push({ at, pairs: valid, patches, linksBefore: { noteLinks: original.noteLinks, relLinks: original.relLinks }, linksAfter: JSON.stringify([map.noteLinks, map.relLinks]) })
  }
  // 又回来了（撤销删除 / 撤销交给）：断开的那几处接回去，后断的先接
  watch(() => campaign.workspace?.data.kernel, () => {
    for (let i = done.length - 1; i >= 0; i--) {
      const x = done[i]!, now = actors()
      if (x.at !== where.value || campaign.readOnly || !x.refs.every((r) => has(now, r))) continue
      done.splice(i, 1)
      campaign.updateData((d) => ({ ...d, map: swapCut(mapNow(), x.patch, 'before') }))
    }
    for (let i = movedDone.length - 1; i >= 0; i--) {
      const x = movedDone[i]!, now = actors()
      if (x.at !== where.value || campaign.readOnly || !x.pairs.every(([from]) => has(now, from))) continue
      movedDone.splice(i, 1)
      let map = mapNow()
      const untouched = JSON.stringify([map.noteLinks, map.relLinks]) === x.linksAfter
      if (x.patches.length && untouched) {
        // 交出之后没人动过：整份换回去，连顺序都一样
        const { noteLinks: _n, relLinks: _r, ...rest } = map
        map = { ...rest, ...(x.linksBefore.noteLinks === undefined ? {} : { noteLinks: x.linksBefore.noteLinks }), ...(x.linksBefore.relLinks === undefined ? {} : { relLinks: x.linksBefore.relLinks }) }
      } else if (!untouched) {
        // 之后又加过、删过别的：只反着换当时动过的那几行；后来加在新主人那件上的，那件没了就跟着回来
        for (const patch of [...x.patches].reverse()) map = applyLinkPatch(map, patch, 'back')
        for (const [from, to] of x.pairs) if (!has(now, to)) map = applyLinkPatch(map, moveLinks(map, to, from))
      }
      map = retargetItemLinks(map, x.pairs.map(([a, b]) => [b, a] as [ItemRef, ItemRef]))
      if (map !== mapNow()) campaign.updateData((d) => ({ ...d, map }))
    }
  })
  /** 复制人物之后挂上同一批笔记；交回撤销复制时要一起调的那一步。 */
  function carry(pairs: ReadonlyArray<readonly [string, string]>): () => void {
    const at = where.value, map = mapNow(), next = copyActorNotes(map, pairs)
    if (next === map) return () => {}
    campaign.updateData((d) => ({ ...d, map: next }))
    return () => {
      if (where.value !== at || campaign.readOnly) return
      const now = mapNow(), back = dropActorNotes(now, new Set(pairs.map(([, to]) => to)))
      if (back !== now) campaign.updateData((d) => ({ ...d, map: back }))
    }
  }
  return { before, moved, carry }
})
