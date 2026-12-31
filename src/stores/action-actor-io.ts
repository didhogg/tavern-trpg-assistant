// 显式人物行动读写与冷启动提交口（P8-7A 第一批）：
//   彻底解耦 person.id：人物页未打开（person.id === null）或正打开角色甲而施法者是角色乙时，
//   照常按显式 (ownerKey, contextVersion, actorId) 读行动与原子提交；
//   绝不调用 person.open()，绝不改写 person.id，并带请求序号防止甲乙快速切换串数据。
import { buildActionCatalog, resolveBucketCategory } from '../rules/dnd5e/actions-catalog'
import type { ShownActionItemMeta } from '../rules/kernel/action-meta'
import type { RosterCategory } from '../rules/kernel/people'
import { systemActions } from '../rules/system-modules'
import type { KernelChange } from '../schemas/kernel'
import type { MapCommitInput } from '../core/saves/kernel-roster'
import { useAppStore } from './app'
import { useActionsPrefsStore } from './actions-prefs'
import { useCampaignStore } from './campaign'
import { usePersonStore, type PersonSheet } from './person'
import { useRosterStore } from './roster'
import { docGroups, listControls, withSections, type DocGroup, type DocRow } from '../ui/person/table/rows'

export interface ActorActionContext {
  ownerKey: string
  contextVersion: number
  actorId: string
}

export interface ActorActionsReadResult {
  stale: boolean
  category: RosterCategory | null
  sheet: PersonSheet | null
  groups: DocGroup[]
  items: DocRow[]
  metaMap: Record<string, ShownActionItemMeta | undefined>
  unsupportedReason: string | null
}

let readSeq = 0

/**
 * 读取指定角色的共享行动列表（支持冷读，不打开 PersonPage、不改 person.id）。
 * 若名单未加载完成导致分类不确定，返回 category: null（绝不擅自回退成 'party'）。
 */
export async function readActorActions(ctx: ActorActionContext, opts: { query?: string; sortKey?: string; filterIds?: ReadonlySet<string> | null } = {}): Promise<ActorActionsReadResult> {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const roster = useRosterStore()
  const prefsStore = useActionsPrefsStore()

  const seq = ++readSeq
  const isStale = () => seq !== readSeq || campaign.owner?.ownerKey !== ctx.ownerKey || campaign.contextVersion !== ctx.contextVersion

  const family = campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null
  const cap = systemActions(family)
  if (!cap?.supportsWorkflow) {
    return { stale: false, category: null, sheet: null, groups: [], items: [], metaMap: {}, unsupportedReason: '当前规则体系尚未登记行动能力' }
  }

  const row = roster.rows.find((r) => r.id === ctx.actorId) ?? null
  const category = resolveBucketCategory(row)
  if (!category) {
    return { stale: false, category: null, sheet: null, groups: [], items: [], metaMap: {}, unsupportedReason: null }
  }

  // 只读读取不占 person.serial 写队列，确保甲乙快速切换时乙不会被慢的甲卡住；晚到的甲由 readSeq 丢弃。
  const out = await app.svc().backend.people.sheet(ctx.ownerKey, ctx.actorId, { kind: 'page', parts: ['actions'] })
  if (isStale()) {
    return { stale: true, category, sheet: null, groups: [], items: [], metaMap: {}, unsupportedReason: null }
  }
  if (out.status !== 'complete' || !out.result) {
    throw new Error(out.error ?? '读取角色行动失败')
  }
  const sheet = out.result as unknown as PersonSheet
  const metaMap = (sheet.view?.parts?.actions?.meta ?? {}) as Record<string, ShownActionItemMeta | undefined>
  const rows = docGroups(sheet, 'actions').flatMap((g) => g.rows)
  const prefs = prefsStore.prefsFor(category)
  const controls = listControls(sheet, 'actions')
  const sortKey = opts.sortKey || controls?.sorting[0]?.key || 'm'
  const catalog = buildActionCatalog({
    rows,
    metaMap,
    prefs,
    query: opts.query,
    sortKey,
    filterIds: opts.filterIds,
  })
  return {
    stale: false,
    category,
    sheet,
    groups: withSections(catalog.groups),
    items: catalog.items,
    metaMap,
    unsupportedReason: null,
  }
}

export interface CommitActionRequest {
  ctx: ActorActionContext
  label: string
  run: (ownerKey: string) => Promise<{ changes: KernelChange[]; mapCommit?: MapCommitInput; touchedIds?: string[] }>
}

/**
 * 显式按 (ownerKey, contextVersion, actorId) 提交行动（单事务联合写内核与地图）。
 * 共用 person.serial 与 campaign.backendWrite；绝不调 person.open() 或改写 person.id。
 * 完成后刷新 roster，且仅当 person.id 在受影响人物里时才 reload person。
 */
export async function commitActorAction(req: CommitActionRequest): Promise<{ ok: boolean; touchedIds: string[]; kernelChanged: boolean; mapChanged: boolean }> {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const person = usePersonStore()
  const roster = useRosterStore()

  if (campaign.readOnly) throw new Error('插件在另一个窗口里已打开，这个窗口只能查看')
  if (campaign.owner?.ownerKey !== req.ctx.ownerKey || campaign.contextVersion !== req.ctx.contextVersion) {
    throw new Error('战役或上下文已切换，本次操作已取消')
  }

  let touchedIds: string[] = [req.ctx.actorId]
  let kernelChanged = false
  let mapChanged = false

  await person.serial(() => campaign.backendWrite(async (key) => {
    if (key !== req.ctx.ownerKey || campaign.contextVersion !== req.ctx.contextVersion) {
      throw new Error('战役已切换，本次操作已取消')
    }
    const produced = await req.run(key)
    touchedIds = [...new Set([req.ctx.actorId, ...(produced.touchedIds ?? [])])]
    kernelChanged = produced.changes.length > 0
    mapChanged = !!(produced.mapCommit?.ops.length)
    if (!kernelChanged && !mapChanged) return { outcome: { status: 'complete' } }
    const saved = await app.svc().backend.people.confirmJoint(key, produced.changes, produced.mapCommit, touchedIds)
    return { workspace: saved.workspace, outcome: { status: 'complete' } }
  }))

  if (kernelChanged) await roster.refresh()
  if (kernelChanged && person.id && touchedIds.includes(person.id)) {
    await person.reload()
  }
  return { ok: true, touchedIds, kernelChanged, mapChanged }
}
