// 准备法术数（法术页「准备」悬浮窗的设置页）：两个只读命令，只算不存。
//   evalFormula：通用——一个公式在人物（或某件物品）上算出几。用官方 simplifyBonus（官方算 preparation.max 也是它），预览改了以后的数用。
//   prepareInfo：这个职业 / 子职业「每天最多能准备几个」的现状 + 能选的计算方式（登记表 PREPARE_MODES，公式由这个职业自己的数据拼：施法属性、标识、成长表）。
/* eslint-disable @typescript-eslint/no-explicit-any -- dnd5e 文档没有类型声明。 */
import type { ActorGetter, Operate } from './commands-items'

const g = globalThis as any

export interface PrepareMode { key: string; label: string; formula: string }
interface ClassFacts { ability: string; id: string; scale: boolean }

/**
 * 计算方式登记表：名字 + 写进去的公式怎么拼（拼不出 = 这个职业用不了这种，不出现）+ 同一种算法的其他写法（现用公式是这些写法也算选中这一种）。
 * 写进去的是「至少 1 个、向下取整」的写法（作者职业导入存的就是这种：`max(1, floor(...))`，规则里「至少准备 1 个」）；
 * 官方职业数据里常见的 `施法属性调整值 + 职业等级` 是别名。加一种 = 加一行，不写职业名。
 */
const PREPARE_MODES: Array<{ key: string; label: string; formula: (c: ClassFacts) => string | null; aliases?: (c: ClassFacts) => string[] }> = [
  { key: 'ability-level', label: '施法属性调整值 + 职业等级（至少 1 个）', formula: (c) => (c.ability && c.id ? `max(1, floor(@classes.${c.id}.levels + @abilities.${c.ability}.mod))` : null),
    aliases: (c) => [`@abilities.${c.ability}.mod + @classes.${c.id}.levels`, `@classes.${c.id}.levels + @abilities.${c.ability}.mod`] },
  { key: 'ability-half', label: '施法属性调整值 + 职业等级的一半（向下取整，至少 1 个）', formula: (c) => (c.ability && c.id ? `max(1, floor(@classes.${c.id}.levels / 2 + @abilities.${c.ability}.mod))` : null),
    aliases: (c) => [`@abilities.${c.ability}.mod + floor(@classes.${c.id}.levels / 2)`] },
  { key: 'scale', label: '职业成长表里的「最多准备数」', formula: (c) => (c.scale && c.id ? `@scale.${c.id}.max-prepared` : null) },
]
/** 公式比对时不计空格（人物现有的公式和登记表拼出来的写法差几个空格也算同一种）。 */
const squash = (f: unknown): string => String(f ?? '').replace(/\s+/g, '')

export function createPrepareCommands(operate: Operate, actor: ActorGetter) {
  return {
    /** 一个公式算出几（只算不存）。target.itemId 给了就用这件物品的取值数据（@classes.xxx.levels 之类），不给用人物的。 */
    evalFormula: (actorId: string, target: { itemId?: string }, formula: string) => operate([], async () => {
      const a = actor(actorId)
      const doc = target.itemId ? a.items.get(target.itemId, { strict: true }) : a
      const value = g.dnd5e.utils.simplifyBonus(String(formula ?? ''), doc.getRollData({ deterministic: true }))
      return { value: Number.isFinite(value) ? value : 0 }
    }),
    /** 某个职业 / 子职业的准备法术数现状与计算方式：formula 现在存的公式；max / value 官方算好的上限与已准备数；modes 能选的方式；current 现在这条公式是其中哪种（对不上 = null，界面落在「自定义」）。 */
    prepareInfo: (actorId: string, itemId: string) => operate([], async () => {
      const item = actor(actorId).items.get(itemId, { strict: true })
      const sc = item.system.spellcasting ?? {}
      const facts: ClassFacts = {
        ability: String(sc.ability ?? ''),
        id: String(item.type === 'subclass' ? item.system.classIdentifier ?? '' : item.system.identifier ?? ''),
        scale: [...(item.advancement?.byType?.ScaleValue ?? [])].some((s: any) => s.identifier === 'max-prepared'),
      }
      const usable = PREPARE_MODES.flatMap((m) => { const formula = m.formula(facts); return formula ? [{ ...m, written: formula }] : [] })
      const modes: PrepareMode[] = usable.map((m) => ({ key: m.key, label: m.label, formula: m.written }))
      const formula = String(sc.preparation?.formula ?? '')
      const current = usable.find((m) => [m.written, ...(m.aliases?.(facts) ?? [])].some((f) => squash(f) === squash(formula)))?.key ?? null
      return { itemId, formula, max: Number(sc.preparation?.max ?? 0), value: Number(sc.preparation?.value ?? 0), modes, current }
    }),
  }
}
