// P7-11 骰道：行动整机每次从头重放，骰点按用途分道记（attack:0、damage:0、save:<人>…）。
// 仿 rest-rolls.ts：仍走官方随机入口 CONFIG.Dice.randomUniform，只是点数来自骰盘；某道点数不够就报「哪一道、几面骰」。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方骰子对象没有类型声明。 */

export type DiceLanes = Record<string, number[]>
export interface LaneNeed { faces: number; index: number; lane: string }
export interface LaneDice { lane(key: string, run: () => Promise<any>): Promise<any> }

/** 没指定道的掷骰（官方「用」里偶尔有）记在这一道。 */
export const DEFAULT_LANE = 'use'

class LaneShort extends Error {
  constructor(readonly need: LaneNeed) { super('KERNEL_NEEDS_DICE') }
}

export async function laneDice<T>(points: DiceLanes, run: (dice: LaneDice) => Promise<T>): Promise<{ value?: T; used: number; needs?: LaneNeed }> {
  const g = globalThis as any
  const Dice = g.CONFIG.Dice
  const proto = g.foundry.dice.terms.Die.prototype
  const own = Object.hasOwn(proto, 'roll')
  const roll = proto.roll
  const uniform = Dice.randomUniform
  const used: Record<string, number> = Object.create(null)
  let active = DEFAULT_LANE
  let faces = 0
  let total = 0
  // 官方有些地方会吞掉公式里抛出的异常（例如恢复公式），所以缺点记下来，跑完再交回。
  let short: LaneNeed | null = null
  proto.roll = function(this: any, ...args: any[]) { faces = this.faces; return roll.apply(this, args) }
  Dice.randomUniform = () => {
    const lane = points[active] ?? []
    const index = used[active] ?? 0
    if (index >= lane.length) {
      short ??= { faces, index, lane: active }
      throw new LaneShort(short)
    }
    const point = lane[index]!
    if (!Number.isInteger(point) || point < 1 || (faces && point > faces)) throw Error(`骰点 ${point} 不是 d${faces} 的有效结果`)
    used[active] = index + 1
    total++
    return 1 - (point - 0.5) / (faces || 1)
  }
  const dice: LaneDice = {
    async lane(key, inner) {
      const old = active
      active = key
      try { return await inner() } finally { active = old }
    },
  }
  try {
    const value = await run(dice)
    return short ? { used: total, needs: short } : { value, used: total }
  } catch (error) {
    if (error instanceof LaneShort || short) return { used: total, needs: short ?? (error as LaneShort).need }
    throw error
  } finally {
    Dice.randomUniform = uniform
    if (own) proto.roll = roll
    else delete proto.roll
  }
}
