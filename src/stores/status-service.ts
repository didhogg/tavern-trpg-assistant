// 状态与效果的唯一操作层（P8-6A）：操作目标一律明确给人物编号，不认"现在打开的是谁"。
// 写入仍走人物那一条路（正在看的这个人走人物页的撤销栈，别人直接经存档层写、给撤销）；纯计算在 core/status.ts。
// 以后地图上没转成人物的棋子在这里接第二种目标，不另写一套开关。
import { dismissEdits, entryEdits, levelEdits, statusEdits, type ActiveRow, type LibStatus, type StatusSheet } from '../core/status'
import type { EntryRef } from '../library/scopes'
import { addProps } from '../rules/kernel/card-types'
import type { SheetEdit } from '../rules/kernel/frame/commands-sheet'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { useMapTokensStore } from './map-tokens'
import { usePersonStore } from './person'
import { useRosterStore } from './roster'
import { useToastStore } from './toast'

const message = (e: unknown): string => (e instanceof Error ? e.message : String(e))
/** 库条目原文 → 第一句（来源小窗里那一句说明）。 */
export function brief(entries: unknown): string {
  if (typeof entries === 'string') return entries.replace(/\{@\w+ ([^{}|]*)[^{}]*\}/g, '$1').split('。')[0]!.slice(0, 80)
  if (Array.isArray(entries)) { for (const x of entries) { const t = brief(x); if (t) return t } return '' }
  const o = entries as { entries?: unknown; items?: unknown } | null | undefined
  return o && typeof o === 'object' ? brief(o.entries ?? o.items) : ''
}

/** 没有人物卡的棋子当作状态的操作目标时的写法。 */
export const tokenKey = (scene: string, id: string): string => `token:${scene}:${id}`
export function tokenTarget(target: string): { scene: string; id: string } | null {
  const [kind, scene, id] = target.split(':')
  return kind === 'token' && scene && id ? { scene, id } : null
}

export function useStatusService() {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const person = usePersonStore()
  const roster = useRosterStore()
  const toast = useToastStore()
  const people = () => app.svc().backend.people

  /** 写到指定的人身上；交回写成没有。actorId 也可以是没有人物卡的棋子（`token:场景:棋子`），那样只记在棋子自己身上。 */
  async function apply(actorId: string, label: string, edits: SheetEdit[]): Promise<boolean> {
    if (!edits.length) return false
    const token = tokenTarget(actorId)
    if (token) return useMapTokensStore().applyStatus(token.scene, token.id, label, edits)
    if (person.id === actorId) return person.edit(label, edits)
    if (campaign.readOnly) { toast.error('插件在另一个窗口里已打开，这个窗口只能查看'); return false }
    try {
      const done = await campaign.backendWrite((key) => people().edit(key, actorId, edits)) as { outcome?: { status: string; error?: string } } | undefined
      const status = done?.outcome?.status
      if (status && status !== 'complete' && status !== 'unsupported') throw new Error(done?.outcome?.error ?? status)
    } catch (e) {
      toast.error(`${label}失败：${message(e)}`)
      return false
    }
    await roster.refresh()
    toast.undoable(label, async () => {
      try { await campaign.backendWrite((key) => people().undo(key)); await roster.refresh() } catch (e) { toast.error(`撤销失败：${message(e)}`) }
    })
    return true
  }

  /** 指定人物现在的读数（正在看的直接用页面上那份）。 */
  async function read(actorId: string): Promise<StatusSheet> {
    const token = tokenTarget(actorId)
    if (token) return useMapTokensStore().statusSheet(token.scene, token.id)
    if (person.id === actorId && person.sheet) return person.sheet as StatusSheet
    const key = campaign.owner?.ownerKey
    if (!key) throw new Error('当前没有打开的战役')
    // 下栏和右栏同时要同一个人的：一起等同一次
    const kernel = campaign.workspace?.data.kernel, now = asking
    if (now && now.key === key && now.actorId === actorId && now.kernel === kernel) return now.got
    const mine = { key, actorId, kernel, got: people().sheet(key, actorId, { kind: 'page', parts: ['effects'] }).then((out) => {
      if (out.status !== 'complete') throw new Error(out.error ?? '读取人物失败')
      return out.result as unknown as StatusSheet
    }).finally(() => { if (asking === mine) asking = null }) }
    asking = mine
    return mine.got
  }
  let asking: { key: string; actorId: string; kernel: unknown; got: Promise<StatusSheet> } | null = null

  /** 本战役开着的包里的状况 / 疾病 / 状态条目（类别由规则数据登记）。 */
  async function listCatalog(): Promise<LibStatus[]> {
    const key = campaign.owner?.ownerKey
    if (!key) return []
    const library = await app.svc().backend.kernelSave.libraryOf(key)
    const out: LibStatus[] = []
    for (const prop of addProps(library.rule, 'conditions') ?? []) {
      const byName = new Map<string, LibStatus>()
      for (const row of await app.svc().backend.library.scoped.query(library, prop)) {
        const item = row.item as { name?: unknown; ENG_name?: unknown; source?: unknown; entries?: unknown } | null
        const name = String(item?.name ?? '')
        if (!name) continue
        const had = byName.get(name)
        if (had) had.refs.push(row.ref as EntryRef)
        else byName.set(name, { prop, name, english: String(item?.ENG_name ?? name), source: String(row.source ?? item?.source ?? ''), refs: [row.ref as EntryRef], brief: brief(item?.entries) })
      }
      out.push(...byName.values())
    }
    return out
  }

  return {
    apply, read, listCatalog,
    toggleStatus: (actorId: string, statusId: string, name: string, on: boolean) => apply(actorId, `${on ? '加上' : '去掉'}状态「${name}」`, statusEdits(statusId, on)),
    setLevel: (actorId: string, statusId: string, name: string, level: number) => apply(actorId, `${name}设为 ${level} 级`, levelEdits(statusId, level)),
    toggleEntry: async (actorId: string, entry: LibStatus, on: boolean) => apply(actorId, `${on ? '加上' : '停用'}「${entry.name}」`, entryEdits(await read(actorId), entry, on)),
    /** 点 ×、添加窗口里再点一下、掩护点「无」都走这一个：这几行能关的来源一次全关，一步撤销。 */
    dismiss: (actorId: string, ...rows: ActiveRow[]) => apply(actorId, `去掉「${rows.map((r) => r.name).join('、')}」`, rows.flatMap(dismissEdits)),
  }
}
