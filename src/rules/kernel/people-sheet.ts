// 读人物页（people.sheet 的实现）：官方数值 + 官方显示数据，过唯一显示出口。
// 显示文字过唯一出口：物品 / 特性 / 效果名换成本战役语言，带作者编号的配上库条目（ref）；怪物动作等由小窗按作者编号在条目里定位。
// 分段计时（写完重读整张人物是每次改动后等得最久的一段）：读存档 / 显示出口 / 小窗读数 / 过显示出口，写 console.debug。
import { stopwatch } from '../../core/stopwatch'
import { refKey, refsOf } from '../../core/saves/split'
import type { KernelRuntime } from './runtime'

import type { ChangedField } from './people'
import type { FieldInfo, SheetRequest, ShownAttributePanel } from './person-views'
import { grantItemOf, type OffRow } from './frame/off'

interface SavedLike { refs?: Array<{ set: string; prop: string; hash: string }>; off?: OffRow[]; base?: Record<string, unknown> }
type Call = (ownerKey: string, fn: string, ...args: unknown[]) => Promise<any> // eslint-disable-line @typescript-eslint/no-explicit-any -- 小窗命令结果原样交回

export async function readSheet(ctx: {
  saved: (ownerKey: string, actorId: string) => Promise<SavedLike | null>
  call: Call
  runtime: KernelRuntime
}, ownerKey: string, actorId: string, request?: SheetRequest, actorReady?: Promise<void>) {
  const w = stopwatch()
  const display = ctx.saved(ownerKey, actorId).then(async savedActor => {
    w.lap('saved')
    const refs = (savedActor?.refs ?? []).map((r) => ({ set: r.set, prop: r.prop, hash: r.hash }))
    const off = savedActor?.off ?? []
    let base = request?.kind === 'levels' && off.length ? savedActor?.base : undefined
    if (request?.kind === 'levels' && off.length && !base) {
      await actorReady
      base = await ctx.runtime.actorBaseline(ownerKey, actorId) ?? undefined
    }
    // 整件授予物品取下后，现行引用已不含它。用基准补齐资料，避免摘要在取下时退回原文。
    if (base && off.some((row) => row.advancement || grantItemOf(row) !== null)) {
      const seen = new Set(refs.map(refKey))
      for (const ref of refsOf(base, await ctx.runtime.mapRef(ownerKey), true)) {
        const key = refKey(ref)
        if (seen.has(key)) continue
        seen.add(key)
        refs.push({ set: ref.set, prop: ref.prop, hash: ref.hash })
      }
    }
    const shownBy = await ctx.runtime.displayFor(ownerKey, refs)
    w.lap('display')
    return { off, base, refs, shownBy }
  })
  const [{ off, base, refs, shownBy }] = await Promise.all([display, actorReady])
  w.lap('ready')
  const grants = off.length ? { off, ...(request?.kind === 'levels' ? { base } : {}) } : undefined
  const out = await ctx.call(ownerKey, 'sheet', actorId, shownBy.entries, request, grants)
  w.lap('frame')
  if (out.status !== 'complete') return out
  if (request && request.kind !== 'page') return { ...out, result: (await shownBy.show(out.result)).value }
  // 物品 / 效果名和官方显示数据（view）一起过唯一显示出口
  const shown = await shownBy.show({ shown: out.result.shown, view: out.result.view, traits: out.result.traits, levels: out.result.levels, origins: out.result.origins, breakdown: out.result.breakdown, shellRows: out.result.shellRows })
  w.lap('show')
  console.debug('[trpg-assistant] 人物读数用时', JSON.stringify(w.done({ refs: refs.length })), '小窗', JSON.stringify(out.result.ms ?? {}))
  // off = 这个人现在取下了哪几项（存档里的安排；特征 / 职业与出身单元按它显示「已取下」、装回 = 去掉那一行）
  const changed: ChangedField[] = [] // P6-R：人物存完整数据，没有「自动基准」可比，金线不再有（留空给旧调用方）
  return { ...out, result: { ...out.result, shown: shown.value.shown, view: shown.value.view, traits: shown.value.traits, levels: shown.value.levels, origins: shown.value.origins, breakdown: shown.value.breakdown, shellRows: shown.value.shellRows, off, changed, changedItems: {} as Record<string, ChangedField[]>, baseKnown: true, autoValues: await ctx.runtime.autoOf(ownerKey, actorId), ...(shown.missed.length ? { untranslated: shown.missed } : {}) } }
}

/** 属性值面板：六属性账本一次读；off 从存档带进小窗，已取下的 advancement 才能显示成可恢复行。 */
export async function readAttributePanel(ctx: { saved: (ownerKey: string, actorId: string) => Promise<SavedLike | null>; call: Call; runtime: KernelRuntime }, ownerKey: string, actorId: string): Promise<{ status: string; result?: ShownAttributePanel } & Record<string, unknown>> {
  const savedActor = await ctx.saved(ownerKey, actorId)
  const refs = (savedActor?.refs ?? []).map((r) => ({ set: r.set, prop: r.prop, hash: r.hash }))
  const shownBy = await ctx.runtime.displayFor(ownerKey, refs)
  const out = await ctx.call(ownerKey, 'attributePanel', actorId, shownBy.entries, savedActor?.off ?? [])
  if (out.status !== 'complete') return out
  return { ...out, result: (await shownBy.show(out.result)).value as ShownAttributePanel }
}

/** 编辑窗口：一块字段的官方定义（名字 / 种类 / 选项 / 底值）+ 改到它的效果 + 官方明细（P6-R），过唯一出口。 */
export async function readFields(ctx: { call: Call; runtime: KernelRuntime }, ownerKey: string, actorId: string, target: { itemId?: string; path: string }) {
  const out = await ctx.call(ownerKey, 'fieldInfo', actorId, target)
  if (out.status !== 'complete') return out
  const shown = await (await ctx.runtime.displayFor(ownerKey, [])).show(out.result as FieldInfo)
  return { ...out, result: shown.value }
}

/** 只读的小窗取数并过唯一出口（特质选项 traitChoices、特殊特质 specialTraits……）：不写存档；没取成 = null。 */
export async function readShown<T>(ctx: { call: Call; runtime: KernelRuntime }, ownerKey: string, fn: string, ...args: unknown[]): Promise<T | null> {
  const out = await ctx.call(ownerKey, fn, ...args)
  if (out.status !== 'complete') return null
  return (await (await ctx.runtime.displayFor(ownerKey, [])).show(out.result)).value as T
}

/** 降级演练：官方在小窗里真降一次，交回会收回的物品（已过显示出口）、生命上限 / 总等级前后；只算不存，算完 cancel 按存档退回。 */
export async function readLevelPreview(ctx: { saved: (ownerKey: string, actorId: string) => Promise<SavedLike | null>; call: Call; runtime: KernelRuntime; cancel: (ownerKey: string, ids: string[]) => Promise<void> }, ownerKey: string, actorId: string, classId: string, delta: number) {
  const refs = ((await ctx.saved(ownerKey, actorId))?.refs ?? []).map((r) => ({ set: r.set, prop: r.prop, hash: r.hash }))
  const shownBy = await ctx.runtime.displayFor(ownerKey, refs)
  const out = await ctx.call(ownerKey, 'levelPreview', actorId, classId, delta, shownBy.entries)
  await ctx.cancel(ownerKey, [actorId])
  if (out.status !== 'complete') return out
  return { ...out, result: (await shownBy.show(out.result)).value }
}

/** 删除预览：官方真删一次，交回会少掉的物品 / 作者导入记录 / 生命 / 等级 / 子职业，随后按存档退回。 */
export async function readRemovePreview(ctx: { saved: (ownerKey: string, actorId: string) => Promise<SavedLike | null>; call: Call; runtime: KernelRuntime; cancel: (ownerKey: string, ids: string[]) => Promise<void> }, ownerKey: string, actorId: string, itemId: string) {
  const refs = ((await ctx.saved(ownerKey, actorId))?.refs ?? []).map((r) => ({ set: r.set, prop: r.prop, hash: r.hash }))
  const shownBy = await ctx.runtime.displayFor(ownerKey, refs)
  const out = await ctx.call(ownerKey, 'removePreview', actorId, itemId, shownBy.entries)
  await ctx.cancel(ownerKey, [actorId])
  if (out.status !== 'complete') return out
  return { ...out, result: (await shownBy.show(out.result)).value }
}

/** 这个人身上已有的职业 / 子职业在库里的条目引用（升级、重选某一级时，显示出口要拿它们对照中文：子职业名、额外法术的方案名挂在它们上面）。 */
export async function classRefsOf(ctx: { saved: (ownerKey: string, actorId: string) => Promise<SavedLike | null> }, ownerKey: string, actorId: string): Promise<Array<{ set: string; prop: string; hash: string }>> {
  return ((await ctx.saved(ownerKey, actorId))?.refs ?? []).filter((r) => r.prop === 'class' || r.prop === 'subclass').map((r) => ({ set: r.set, prop: r.prop, hash: r.hash }))
}

/** 人物给 AI 的导出要的参数（体系登记 ai.people 算出来，src/ai/people-text.ts aiSheetPlan）：各块的作者小标题键、页头并进哪块（键）、背景并进哪块（键）、当前状况块的编号。 */
export interface AiSheetPlan { keys: string[]; head: string; bio: string; status: string }

/**
 * 人物给 AI 的文字（P11-1 T2c，驾驶员 12-11）：作者整机 GG Sheet Export 导出（frame/commands-ai.ts）。
 * 两步：① 小窗交名字来路 → 过唯一显示出口（和人物页同一套中文名）；② 中文名换到不存的副本上交 gg 导出、按小标题切块。
 */
export async function readAiSheet(ctx: { saved: (ownerKey: string, actorId: string) => Promise<SavedLike | null>; call: Call; runtime: KernelRuntime }, ownerKey: string, actorId: string, plan: AiSheetPlan) {
  const refs = ((await ctx.saved(ownerKey, actorId))?.refs ?? []).map((r) => ({ set: r.set, prop: r.prop, hash: r.hash }))
  const shownBy = await ctx.runtime.displayFor(ownerKey, refs)
  const names = await ctx.call(ownerKey, 'aiNames', actorId, shownBy.entries)
  if (names.status !== 'complete') return names
  const shown = (await shownBy.show(names.result)).value as { items: Array<{ id: string; name: string }>; conditions: string[]; effects: string[] }
  return ctx.call(ownerKey, 'aiSheet', actorId, Object.fromEntries(shown.items.map((i) => [i.id, i.name])), plan, { conditions: shown.conditions, effects: shown.effects })
}
