// P6-R 作者「导入到人物」整路（空白卡建人、加职业 / 升级、加条目）：作者问到的题经问答桥（author-ask.ts）一题一题交主线。
// （作者完整建卡器和它的草稿人 draftStart / draftLoad 驾驶员 2026-11-27 定删掉：不用建卡器。）
/* eslint-disable @typescript-eslint/no-explicit-any -- dnd5e 文档没有类型声明。 */
import type { ActorGetter, Operate } from './commands-items'
import { startAuthorRun, type AskAnswer, type AuthorEvent, type AuthorRun } from './author-ask'
import { removeWithSubclass } from './commands-add'
import { assertOriginKept, originSnapshot, type OriginSnapshot } from './origin-guard'
import { keyText } from './system-text'
import { itemText } from './sheet-texts'
import { classImportRun, classPlan, type ClassHow } from './class-import'
import { multiclassGates } from './multiclass-gate'
import { plutoniumBuild } from './plutonium-build'
import { classKey, recordGrants, revokeGrants } from './import-grants'
import { changesSince, snapshot } from './import-summary'
import { spellManualUpdates, spellSourceItemUpdates } from '../spell-source'

const g = globalThis as any

/** 进行中的一次作者导入（一个结算小窗同时只有一次：问答在一个弹窗里一题一题来）。 */
let live: { run: AuthorRun<any>; actorId: string; /** 导入开始前人物的原始职业（主职）编号。 */ original: string; /** 导入前的种族 / 背景（职业导入跑完不许丢）。 */ origin: OriginSnapshot; entry: any; before: Set<string>; snap: ReturnType<typeof snapshot>; grant?: { cls: string; levels: number[]; subclass?: boolean }; prop: string; spellSourceItem?: string } | null = null

export function createImportCommands(operate: Operate, actor: ActorGetter) {
  /** 作者跑到哪：停在题上 = pending + 题目；跑完 = 补标记、列出加了什么；出错照常抛。 */
  async function settle(event: AuthorEvent<any>): Promise<any> {
    if ('question' in event) return { kernelStatus: 'pending', pending: { question: event.question }, question: event.question }
    const { actorId, entry, before, grant, snap, original, origin, prop, spellSourceItem } = live!
    live = null
    if ('error' in event) throw event.error
    const a = actor(actorId)
    // 作者的职业导入在「不含第 1 级」时（升级一个已有职业）一律当主职给熟练，并把 details.originalClass 改成正在升级的这个职业（Plutonium
    // _pImportEntryClass_pGetProficiencyImportMode：没有第 1 级就直接 MODE_PRIMARY，外部给的模式只在含第 1 级时才认）。
    // 实测：德鲁伊先加、魔契师兼职后升到 3 级，魔契师就成了主职。导入不该改已有的原始职业：它还在就改回去。
    if (prop === 'class' || prop === 'subclass') assertOriginKept(a, origin, '这次职业导入')
    if (original && a.items.get(original) && String(a.system?.details?.originalClass ?? '') !== original) await a.update({ 'system.details.originalClass': original })
    const summary = event.value
    // 按等级导入职业做完：记下这次加了哪些（降级 / 重选第 1 级时收回作者导入的，import-grants.ts）
    if (grant && typeof summary?.status === 'symbol' && summary.status.description === 'taskExitComplete') {
      const freshItems = a.items.filter((item: any) => !before.has(item.id))
      const sub = grant.subclass ? freshItems.find((item: any) => item.type === 'subclass')?.system?.identifier ?? undefined : undefined
      await recordGrants(a, grant.cls, grant.levels, freshItems.map((item: any) => item.id), sub)
    }
    // 从库里直接加法术：归属写 sourceItem、手动标记写 flags.tavern-trpg.manual，和作者导入同一次写入；
    // 跟着职业 / 种族 / 专长 / 升级导入带进来的法术 prop 不是 spell，不许打手动标记。
    const edits = new Map<string, Record<string, unknown>>()
    for (const u of spellSourceItemUpdates([...a.items] as any[], before, spellSourceItem)) edits.set(u._id, { ...u })
    if (prop === 'spell') for (const u of spellManualUpdates([...a.items] as any[], before)) edits.set(u._id, { ...(edits.get(u._id) ?? { _id: u._id }), ...u })
    if (edits.size) await a.updateEmbeddedDocuments('Item', [...edits.values()])
    // 作者导入时跟着条目来的物品（起始装备等）标记只有 页面 + 来源 + 编号：按作者自己的页面 → 类别登记补上类别（物品页 → item，
    // 和作者单独换算时写的一样），存档里「用了哪些库条目」、取名、删书提示才认得它；不是真页面（raceFeature 等）的不动
    const fresh = () => a.items.filter((item: any) => !before.has(item.id))
    const fill = fresh().flatMap((item: any) => {
      const f = item.flags?.plutonium
      const prop = f && !f.propDroppable && typeof f.page === 'string' && f.page.endsWith('.html') ? g.UrlUtil?.PAGE_TO_PROPS?.[f.page]?.[0] : null
      return prop ? [{ _id: item.id, 'flags.plutonium.propDroppable': prop }] : []
    })
    if (fill.length) await a.updateEmbeddedDocuments('Item', fill)
    // 名字和人物页同一个取名出口（itemText：作者编号 / 在这条条目里的位置）；条目顺序 = 主线 displayFor([这条]) 的顺序；种类名按 dnd5e 自己的种类语言键
    const added = fresh().map((item: any) => ({ _id: item.id, name: item.name, label: itemText(item, [entry]).name, type: item.type, typeLabel: keyText(String(g.CONFIG.Item.typeLabels?.[item.type] ?? '')), flags: { plutonium: item.flags?.plutonium ?? null } }))
    // 作者的结果状态是符号（ConstsTaskRunner.TASK_EXIT_*），交它的描述：taskExitComplete / taskExitCancelled / taskExitCompleteFailed …
    const exit = typeof summary?.status === 'symbol' ? summary.status.description ?? null : null
    // 人物本身变了什么（属性、生命上限、熟练、语言、钱币），和物品一起列给玩家确认
    return { exit, added, facts: await changesSince(snap, a) }
  }

  return {
    /**
     * P6-R 空白卡建人：作者「导入到人物」整路（作者文档：定制玩家角色首选直接导入到人物——职业等级、子职业特性、选项、物品、法术都带上）。
     * 作者问到还没回答的题就停在那里（问答桥 author-ask.ts），这条命令交回 pending + 题目；玩家答了用 importAnswer 接着跑。
     * given = 开头已答的回答（回到前面某题重答：从头快速跑到那一题）。每段命令的写入各自是一段变更计划，主线合起来等玩家确认。
     */
    /** 加 / 升职业、补选子职业之前：作者那边这个职业的门槛和人物现状（只读，主线据此问目标等级 / 子职业）。 */
    importPlan: (actorId: string, row: { prop: string; entry: any }) => operate([], async () => classPlan(actor(actorId), row)),
    /** 兼职候选职业的门槛对照（只读）：每个候选一行，新职业自己和人物已有职业的兼职要求对照人物现在的属性值。 */
    multiclassGate: (actorId: string, rows: Array<{ entry: any }>) => operate([], async () => multiclassGates(actor(actorId), rows)),
    /** 库里物品导入后会是哪一类官方物品（作者自己的 UtilsFoundryItem.getFoundryItemType）：只读，一条一行；算不出的那行是 null。 */
    pickKinds: (rows: Array<{ entry: any }>) => operate([], async () => {
      const kindOf = plutoniumBuild?.UtilsFoundryItem?.getFoundryItemType
      return rows.map(({ entry }) => (typeof kindOf === 'function' && entry && typeof entry === 'object' ? String(kindOf.call(plutoniumBuild!.UtilsFoundryItem, entry) ?? '') || null : null))
    }),
    /** how = 主线定好的等级 / 一起带进的子职业（职业、子职业条目才有，见 class-import.ts）。 */
    importBegin: (actorId: string, row: { prop: string; entry: any }, given: AskAnswer[] = [], replaceItemId?: string, how?: ClassHow) => operate([], async () => {
      if (live) throw Error('上一次导入还没结束')
      const a = actor(actorId)
      const originBefore = originSnapshot(a) // 换职业时旧职业先被拿掉，种族 / 背景要在这之前记下
      // 换种族 / 背景 / 子职业：先官方拿掉旧的（退回它带来的成长），和导入算同一次改动。
      // 子职业还要收回作者导入记录（B4）；不收回的话旧结社的法术 / 特性会留在人物上。
      if (replaceItemId) {
        const old = a.items.get(replaceItemId)
        const oldType = old?.type
        const oldClassIdentifier = String(old?.system?.classIdentifier ?? '')
        const oldSubIdentifier = String(old?.system?.identifier ?? '')
        const oldIdentifier = String(old?.system?.identifier ?? '')
        const left = await removeWithSubclass(a, replaceItemId)
        if (left) return { kernelStatus: 'pending', reason: 'remove-step-not-complete', step: left }
        if (oldType === 'subclass' && oldClassIdentifier) await revokeGrants(a, oldClassIdentifier, 0, false, Infinity, oldSubIdentifier)
        else if (oldType === 'class' && oldIdentifier) await revokeGrants(a, oldIdentifier, 0)
      }
      const api = g.game.modules.get('plutonium')?.api
      const importer = await api?.importer?.pGetImporter({ prop: row.prop })
      if (!importer) throw Error(`作者没有「${row.prop}」的导入器`)
      const before = new Set<string>(a.items.map((item: any) => item.id))
      const snap = snapshot(a)
      const classRun = how && (row.prop === 'class' || row.prop === 'subclass') ? await classImportRun(a, row, how, importer, api.importer.ImportOpts) : null
      // 作者的数据格式允许条目没有正文（brew-schema races.json 只要求 name、source），作者的种族 / 背景导入却直接读 entries.some(…)：
      // 自制的「简易表单」条目没写正文就会崩。没有正文 = 空正文，交给作者前补上空的（不改别的）
      const entry = structuredClone(row.entry)
      if (entry && typeof entry === 'object' && !Array.isArray(entry.entries)) entry.entries = []
      const run = startAuthorRun<any>(given, classRun ?? (() => importer.pImportEntry(entry, new api.importer.ImportOpts({ actor: a }))))
      const levels = how?.levels
      const clsName = row.prop === 'class' ? row.entry?.name : row.prop === 'subclass' ? row.entry?.className : null
      const spellSourceItem = row.prop === 'spell' && how?.spellSourceItem ? how.spellSourceItem : undefined
      live = { run, actorId, prop: row.prop, origin: originBefore, original: String(a.system?.details?.originalClass ?? ''), entry: row.entry, before, snap, ...(levels?.length && clsName ? { grant: { cls: classKey(String(clsName)), levels, subclass: row.prop === 'subclass' } } : {}), ...(spellSourceItem ? { spellSourceItem } : {}) }
      return settle(await run.next())
    }, [actorId]),
    /** 回答作者停着的那题，作者接着跑到下一题或跑完。 */
    importAnswer: (answer: AskAnswer) => operate([], async () => {
      if (!live) throw Error('没有进行中的导入')
      await live.run.answer(answer)
      return settle(await live.run.next())
    }),
    /** 不答了：作者按玩家关掉弹窗取消、正常收尾（人物退回由主线做）。 */
    importAbort: () => operate([], async () => {
      if (!live) return { actorId: null }
      const { run, actorId } = live
      run.abort()
      for (let e = await run.next(); 'question' in e; e = await run.next()) run.abort()
      live = null
      return { actorId }
    }),
  }
}
