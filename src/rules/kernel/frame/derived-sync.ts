// 命令收尾：让「官方只在某些更新时才判断一次」的状态跟上最后的数。
// 浴血：dnd5e 只在生命值更新时判断要不要加或去掉（onUpdateHP → updateBloodied）。换职业 / 重选第 1 级 / 降级的中间状态里生命值比例暂时 ≤ 50%（例：新旧职业并存，上限 16、当前 8），
// 官方就加上了浴血；最后最大生命回落、生命值回到满，最大生命是派生值，不触发生命值更新，没人再去判断，浴血就留了下来。
// 这里在每条命令算完后，对本次动过的人物按官方同一条规则只做「去掉」那一半：浴血还在、但生命值比例已经高于阈值（或满）→ 调官方的 updateBloodied（它此时就是删掉）。
// 不替人加浴血、不碰手动开关的浴血（生命值确实很低时它不动）。
/* eslint-disable @typescript-eslint/no-explicit-any -- Foundry / dnd5e 文档对象没有类型声明。 */
import type { Change } from './commands'

const g = globalThis as any

/** 这批变更动过哪些人物（人物本身的更新、人物名下物品 / 效果的增删改）。 */
function touchedActors(changes: Change[]): string[] {
  const ids = new Set<string>()
  for (const c of changes) {
    const parent = c.parentUuid ? /^Actor\.([^.]+)/.exec(c.parentUuid)?.[1] : undefined
    if (parent) ids.add(parent)
    else if (c.type === 'Actor' && c.action !== 'delete' && typeof c.data?._id === 'string') ids.add(c.data._id)
  }
  return [...ids]
}

export async function syncBloodied(changes: Change[]): Promise<void> {
  const id = g.dnd5e?.documents?.ActiveEffect5e?.ID?.BLOODIED
  if (!id) return
  for (const actorId of touchedActors(changes)) {
    const actor = g.game.actors.get(actorId)
    const hp = actor?.system?.attributes?.hp
    if (!actor?.updateBloodied || !hp?.effectiveMax || !actor.effects.get(id)) continue
    if (hp.pct === 100 || hp.pct > hp.bloodied) await actor.updateBloodied()
  }
}
