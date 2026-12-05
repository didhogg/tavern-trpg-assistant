// 职业操作不许悄悄丢掉种族 / 背景（驾驶员 12-05：存档里种族在某次改动里整个没了）。
// 加 / 升 / 更换 / 删除职业前后各看一眼人物身上的种族、背景（物品和 details 里的编号）：
// 原来有、之后没了 = 这次操作取消，交回错误，人物不改。种族 / 背景自己的删除、更换不在这里管。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */
export interface OriginSnapshot { race: number; background: number; raceId: string; backgroundId: string }

export function originSnapshot(a: any): OriginSnapshot {
  const count = (type: string): number => a.items.filter((i: any) => i.type === type).length
  return { race: count('race'), background: count('background'), raceId: String(a.system?.details?.race ?? ''), backgroundId: String(a.system?.details?.background ?? '') }
}

/** 原来有的种族 / 背景现在没了就抛错（调用方交回错误，主线把小窗按存档退回）。 */
export function assertOriginKept(a: any, before: OriginSnapshot, what: string): void {
  const now = originSnapshot(a)
  const lost = (before.race > 0 && now.race === 0) || (before.background > 0 && now.background === 0) || (!!before.raceId && !now.raceId && before.race > 0) || (!!before.backgroundId && !now.backgroundId && before.background > 0)
  if (lost) throw Error(`${what}会让这个人物的种族 / 背景丢失，已取消，人物没有改动`)
}
