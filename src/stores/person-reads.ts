// 人物读数里只读、走 backend().shown 的几个小取数（从 person.ts 挪出来：它要守 400 行上限）。
// 都不写存档；读不出 = null。serial = 人物 store 的串行队列（和别的读写排队，不抢小窗）。
import type { KernelPeople, SpecialTraits, TraitChoices } from '../rules/kernel/people'
import type { ChallengePreview } from '../rules/kernel/person-views'
import type { OffRow } from '../rules/kernel/frame/off'
import type { Displayed } from '../rules/kernel/shown'
import type { PrepareMode, SpellOptions, SpellSetup } from '../rules/kernel/frame/commands-prepare'
export type { SpellOptions, SpellOptionsClass, SpellSetup, SpellSetupClass, SpellSetupSlot } from '../rules/kernel/frame/commands-prepare'

/** 某个职业 / 子职业的准备法术数现状（后端 prepareInfo）：current = 现用公式对上了哪一种计算方式，null = 自定义。 */
export interface PrepareInfo { itemId: string; formula: string; max: number; value: number; modes: PrepareMode[]; current: string | null }

export interface ReadsCtx {
  ownerKey: () => string | null
  id: () => string | null
  serial: <T>(task: () => Promise<T>) => Promise<T>
  backend: () => Pick<KernelPeople, 'shown'>
  off: () => OffRow[]
}

export function personReads(c: ReadsCtx) {
  const run = async <T>(fn: string, ...args: unknown[]): Promise<T | null> => {
    const key = c.ownerKey(); const who = c.id()
    return key && who ? c.serial(() => c.backend().shown<T>(key, fn, who, ...args)) : null
  }
  return {
    /** 特殊特质页的官方各项与现值（只读）。 */
    specialTraits: () => run<SpecialTraits>('specialTraits'),
    /** 特质勾选页的官方选项与当前值（只读；off = 人物现在的取下安排，用来显示已取下的自动项）。 */
    traitChoices: (trait: string) => run<TraitChoices>('traitChoices', trait, c.off()) as Promise<Displayed<TraitChoices> | null>,
    previewChallenge: (cr: number | null) => run<ChallengePreview>('previewChallenge', cr),
    /** 一个公式算出几（只算不存；itemId 给了用那件物品的取值数据）：预览改了以后的数用。 */
    evalFormula: async (formula: string, itemId?: string): Promise<number | null> => (await run<{ value: number }>('evalFormula', itemId ? { itemId } : {}, formula))?.value ?? null,
    /** 某个职业 / 子职业的准备法术数现状与能选的计算方式（只读）。 */
    prepareInfo: (itemId: string) => run<PrepareInfo>('prepareInfo', itemId),
    /** 法术位与戏法 / 已会上限的默认值和现值（只读）；交回空 = 没读成。 */
    spellSetup: () => run<SpellSetup>('spellSetup') as Promise<Displayed<SpellSetup> | null>,
    /** 每个施法职业按作者清单能学哪些法术（只读）；交回空 = 没读成。 */
    spellOptions: () => run<SpellOptions>('spellOptions') as Promise<Displayed<SpellOptions> | null>,
  }
}
