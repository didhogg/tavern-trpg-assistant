// 法术来源（第 5 次返修 §2）：表格标签和筛选共用的一份纯函数。
// 顺序：物品附带 → 职业成长（grants 或官方 advancementOrigin / advancementRoot；种族、专长、背景给的写它们的名字，归其他）→ 手动（标记）→ 其他（旧记录 = 没记来源）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 人物物品原样字段 */
export type SpellOriginKind = 'item' | 'class' | 'manual' | 'other'
export interface SpellOriginInfo { kind: SpellOriginKind; label: string }
export interface SpellOriginGrant { cls?: string; sub?: string; levels?: number[]; items?: string[] }
export interface SpellOriginItem {
  id?: unknown; _id?: unknown; name?: unknown; type?: unknown
  system?: Record<string, any>; flags?: Record<string, any>
  advancement?: Record<string, any>
}
export interface SpellOriginContext {
  items: SpellOriginItem[]
  grants?: SpellOriginGrant[]
  /** 显示语言的名字（界面传 shownName；没有就给物品原名）。 */
  nameOf?: (id: string, item?: SpellOriginItem) => string
}
const itemId = (i: SpellOriginItem | null | undefined): string => String(i?.id ?? i?._id ?? '')
const ownName = (ctx: SpellOriginContext, item: SpellOriginItem | null | undefined, id?: string): string => {
  const key = id ?? itemId(item)
  const got = ctx.nameOf && key ? ctx.nameOf(key, item ?? undefined) : ''
  return String(got || item?.name || key || '').trim()
}
const classLevelOf = (item: SpellOriginItem | null | undefined): number | null => {
  const n = Number(item?.system?.levels ?? item?.system?.level ?? 0)
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : null
}
function findOfficialOwner(item: SpellOriginItem, ctx: SpellOriginContext): { owner: SpellOriginItem; advancementId: string; level: number | null } | null {
  const raw = String(item.flags?.dnd5e?.advancementOrigin ?? item.flags?.dnd5e?.advancementRoot ?? '').trim()
  if (!raw) return null
  const dot = raw.indexOf('.')
  const ownerId = dot > 0 ? raw.slice(0, dot) : raw
  const advancementId = dot > 0 ? raw.slice(dot + 1) : ''
  const owner = ctx.items.find((i) => itemId(i) === ownerId)
  if (!owner) return null
  const adv = advancementId ? owner.advancement?.byId?.[advancementId] : null
  const lv = Number(adv?.level ?? owner.system?.levels ?? 0)
  return { owner, advancementId, level: Number.isFinite(lv) && lv > 0 ? Math.trunc(lv) : classLevelOf(owner) }
}

function findGrant(item: SpellOriginItem, ctx: SpellOriginContext): SpellOriginGrant | null {
  const id = itemId(item)
  if (!id) return null
  for (const row of ctx.grants ?? []) if ((row.items ?? []).some((x) => String(x) === id)) return row
  return null
}
function classOwnerItem(grant: SpellOriginGrant, ctx: SpellOriginContext): SpellOriginItem | null {
  const classes = ctx.items.filter((i) => i.type === 'class')
  const byCls = classes.find((i) => String(i.system?.identifier ?? '') === String(grant.cls ?? '')) ?? null
  if (byCls) return byCls
  if (grant.sub) {
    const sub = ctx.items.find((i) => i.type === 'subclass' && String(i.system?.identifier ?? '') === String(grant.sub ?? ''))
    if (sub) return sub
  }
  return null
}

export function spellOriginOf(item: SpellOriginItem, ctx: SpellOriginContext): SpellOriginInfo {
  // 1. 物品附带：写物品名（来源物品在 linkedActivity.item.id）
  const linked = item.system?.linkedActivity
  if (linked) {
    const src = linked.item && typeof linked.item === 'object' ? linked.item as SpellOriginItem : null
    const srcId = String(src?.id ?? src?._id ?? '')
    const label = srcId
      ? (ctx.items.find((i) => itemId(i) === srcId) ? ownName(ctx, ctx.items.find((i) => itemId(i) === srcId), srcId) : ownName(ctx, src, srcId))
      : String(src?.name ?? linked.name ?? '物品')
    return { kind: 'item', label: label || '物品' }
  }
  const grant = findGrant(item, ctx)
  if (grant) {
    const cls = classOwnerItem(grant, ctx)
    if (cls) {
      const name = ownName(ctx, cls)
      const lv = Math.max(1, Math.trunc(Math.max(...(grant.levels ?? [1]).map((n) => Number(n) || 0), 0) || 1))
      return { kind: 'class', label: `职业 · ${name} ${lv}级` }
    }
    return { kind: 'class', label: `职业 · ${String(grant.cls ?? '')} ${Math.max(...(grant.levels ?? [1]).map(Number).filter(Number.isFinite), 1)}级` }
  }
  const official = findOfficialOwner(item, ctx)
  if (official) {
    const owner = official.owner
    if (owner.type === 'class') {
      const name = ownName(ctx, owner)
      const lv = official.level ?? classLevelOf(owner) ?? 1
      return { kind: 'class', label: `职业 · ${name} ${lv}级` }
    }
    if (owner.type === 'subclass') {
      const classId = String(owner.system?.classIdentifier ?? '')
      const cls = ctx.items.find((i) => i.type === 'class' && String(i.system?.identifier ?? '') === classId) ?? null
      const name = cls ? ownName(ctx, cls) : ownName(ctx, owner)
      const lv = official.level ?? classLevelOf(cls) ?? classLevelOf(owner) ?? 1
      return { kind: 'class', label: `职业 · ${name} ${lv}级` }
    }
    return { kind: 'other', label: ownName(ctx, owner) || '其他' }
  }
  if (item.flags?.['tavern-trpg']?.manual === true) return { kind: 'manual', label: '手动' }
  return { kind: 'other', label: '没记来源' }
}

export const SPELL_ORIGIN_FILTERS: ReadonlyArray<{ key: '' | SpellOriginKind; label: string }> = [
  { key: '', label: '全部' }, { key: 'class', label: '职业成长' }, { key: 'manual', label: '手动添加' }, { key: 'item', label: '物品附带' }, { key: 'other', label: '其他' },
]
