/* eslint-disable @typescript-eslint/no-explicit-any -- 官方人物和职业文档没有类型声明。 */

export interface HitDieResult {
  denomination: string
  constitution: number
  total: number
  before: { hp: number; remaining: number; max: number }
  after: { hp: number; remaining: number; max: number }
}

/** 生命骰按职业条目定位；回血（含体质、效果与上限）仍由官方 rollHitDie 结算。 */
export async function spendHitDie(actor: any, itemId: string | null): Promise<HitDieResult> {
  const { hd, hp } = actor.system.attributes
  const npc = actor.system.isNPC === true
  const item = npc || !itemId ? null : hd?.classes?.find((cls: any) => cls.id === itemId)
  const pool = npc && itemId === null ? hd : item?.system.hd
  if (!pool || pool.value < 1) throw new Error('这行没有可用的生命骰')
  if (hp.value >= hp.effectiveMax) throw new Error('生命已满')
  const denomination = npc ? `d${pool.denomination}` : pool.denomination
  const constitution = actor.system.abilities.con.mod
  const before = { hp: hp.value, remaining: pool.value, max: pool.max }
  const spent = pool.spent + 1
  // 官方只认骰型，同型时会用第一个职业。对玩家角色关闭它的扣骰，在同一条命令里扣选中的条目。
  const rolls = await actor.rollHitDie({ denomination, modifyHitDice: npc }, { configure: false }, { create: false })
  if (!rolls?.length) throw new Error('生命骰未掷出')
  if (item) await item.update({ 'system.hd.spent': spent })
  const updated = item?.system.hd ?? actor.system.attributes.hd
  if (updated.spent !== spent) throw new Error('未能扣除这颗生命骰')
  return {
    denomination, constitution, total: rolls.reduce((total: number, roll: any) => total + roll.total, 0), before,
    after: { hp: actor.system.attributes.hp.value, remaining: updated.value, max: updated.max },
  }
}
