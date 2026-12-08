/* eslint-disable @typescript-eslint/no-explicit-any -- 官方骰子接口没有类型声明。 */
import type { RestRandom, RestRolls } from '../rest'

/** 仍用官方随机源。按用途锁定骰点，改一项时其他充能公式不会错拿骰点。 */
export function restRandom(previous: RestRolls, fresh: boolean, replay: (random: RestRandom) => Promise<unknown>) {
  const { CONFIG, foundry } = globalThis as any
  const dice = CONFIG.Dice
  const proto = foundry.dice.terms.Die.prototype
  const own = Object.hasOwn(proto, 'roll')
  const roll = proto.roll
  const uniform = dice.randomUniform
  const points: RestRolls = Object.create(null)
  let active = 'recovery:other'
  let faces = 0
  let failure: Error | null = null
  proto.roll = function(this: any, ...args: any[]) {
    faces = this.faces
    return roll.apply(this, args)
  }
  dice.randomUniform = () => {
    const lane = points[active] ??= []
    const saved = previous[active]?.[lane.length]
    if (saved?.faces === faces) {
      lane.push(saved)
      return 1 - (saved.value - 0.5) / faces
    }
    if (!fresh || faces < 1 || lane.length >= 1000) {
      failure = new Error('休息预览的骰点已变化，请重新计算')
      throw failure
    }
    const u = uniform()
    lane.push({ faces, value: Math.ceil((1 - u) * faces) })
    return u
  }
  const random: RestRandom = {
    points, fresh,
    async group(key, run) {
      const old = active
      active = key
      try { return await run() } finally { active = old }
    },
  }
  return replay(random).then(result => {
    // 官方物品恢复会捕获公式抛出的异常，不能把丢掉的骰子当成已完成。
    if (failure) throw failure
    return result
  }).finally(() => {
    dice.randomUniform = uniform
    if (own) proto.roll = roll
    else delete proto.roll
  })
}
