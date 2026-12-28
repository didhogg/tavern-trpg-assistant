// 生命的一步加减（P8-6A §8.2）：有人物卡的和独立棋子共用。抗性、专注、濒死不在这里，归战斗阶段。
export interface HpNow { value: number; max: number; temp: number }

/** 伤害先扣临时生命，剩下的扣当前值，最低 0。absorbed = 临时生命挡掉多少。 */
export function takeDamage(hp: HpNow, amount: number): { value: number; temp: number; absorbed: number } {
  const n = Math.max(0, Math.round(amount)), absorbed = Math.min(hp.temp, n)
  return { value: Math.max(0, hp.value - (n - absorbed)), temp: hp.temp - absorbed, absorbed }
}
/** 治疗只加当前值，不超过上限，不动临时生命。 */
export const takeHeal = (hp: HpNow, amount: number): number => Math.max(hp.value, Math.min(hp.max, hp.value + Math.max(0, Math.round(amount))))

/** 血条两段各占多宽（百分数）：临时生命接在当前值后面，两段加起来超过上限时按总和缩。 */
export function hpShares(hp: HpNow): { value: number; temp: number } {
  const span = Math.max(hp.max, hp.value + hp.temp, 1), share = (n: number): number => Math.round((Math.max(0, n) / span) * 1000) / 10
  return { value: share(hp.value), temp: share(hp.temp) }
}
