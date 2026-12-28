// 人物、物品删掉以后，地图里和它们的关联断开（P8-rendering 支线 2，驾驶员 2026-12-25 定）；删除被撤销，原样接回去。
//   人物在回收站里不算删，这里不碰。只在真的删成功以后才断：前后两份人物数据比过，确实没了的才算，不靠按钮叫什么。
//   接回去靠本机记着的那一份（和人物页的撤销一样，刷新就没了）；存档不多一格。
import { defineStore } from 'pinia'
import { computed, watch } from 'vue'
import { useCampaignStore } from './campaign'
import { cutDead, deadBetween, swapCut, type CutPatch } from '../core/map/cut'
import { copyActorNotes, dropActorNotes, readNoteLinks, readRelLinks } from '../core/map/note-links'
import type { TargetRef } from '../core/map/refs'

type Row = Record<string, unknown>
interface Actor { id: string; doc?: { items?: Array<{ _id?: unknown }> }; state?: { itemRemoved?: string[] } }
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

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
  // 又回来了（撤销删除）：断开的那几处接回去，后断的先接
  watch(() => campaign.workspace?.data.kernel, () => {
    for (let i = done.length - 1; i >= 0; i--) {
      const x = done[i]!, now = actors()
      if (x.at !== where.value || campaign.readOnly || !x.refs.every((r) => has(now, r))) continue
      done.splice(i, 1)
      campaign.updateData((d) => ({ ...d, map: swapCut(mapNow(), x.patch, 'before') }))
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
  return { before, carry }
})
