import type { CheckRequest, CheckRollResult } from '../rules/kernel/checks'
import { executed } from '../rules/kernel/host'
import type { KernelPeople } from '../rules/kernel/people'
import type { DiceRollResult } from '../library/runtime/dice'

type AttemptResult = Awaited<ReturnType<KernelPeople['attempt']>>

let testPoints: number[] | null = null

export function setCheckTestPoints(pts: number[] | null): void {
  testPoints = pts ? [...pts] : null
}

export function consumeCheckTestPoint(faces: number): number | null {
  if (testPoints === null) return null
  if (!testPoints.length) throw new Error(`测试骰点不够，还要一颗 d${faces}`)
  const pt = testPoints.shift()!
  if (!Number.isInteger(pt) || pt < 1 || pt > faces) throw new Error(`测试骰点 ${pt} 超出 d${faces} 范围`)
  return pt
}

export async function runActorCheck(params: {
  backend: Pick<KernelPeople, 'attempt' | 'cancel' | 'rev'>
  rollFormula: (formula: string) => Promise<DiceRollResult>
  owner: string
  actorId: string
  request: CheckRequest
  fixed?: number[]
}): Promise<{ tried: AttemptResult; result: CheckRollResult; points: number[]; revision: number }> {
  const { backend, rollFormula, owner, actorId, request, fixed } = params
  const consumed: number[] = fixed ? [...fixed] : []
  const takeDie = async (faces: number): Promise<number> => {
    const preset = consumeCheckTestPoint(faces)
    if (preset !== null) return preset
    const r = await rollFormula(`1d${faces}`)
    if (r.status !== 'complete' || !r.used?.length) throw new Error('骰子程序未能掷出所需骰点')
    return r.used[0].value
  }

  for (let step = 0; step < 16; step++) {
    const tried = await backend.attempt(owner, actorId, 'checkRoll', actorId, request, consumed)
    const status = tried.outcome.status
    if (status === 'missing' && tried.outcome.missing?.dice) {
      if (tried.changes.length) await backend.cancel(owner, [actorId])
      if (fixed) throw new Error(`已记录的骰点不够，还要一颗 d${tried.outcome.missing.dice.faces}`)
      consumed.push(await takeDie(Number(tried.outcome.missing.dice.faces) || 20))
      continue
    }
    const res = tried.outcome.result as CheckRollResult | undefined
    if (!executed(status) || !res) {
      if (tried.changes.length) await backend.cancel(owner, [actorId])
      throw new Error(tried.outcome.error ?? `检定未能完成（${status}）`)
    }
    const diceUsed = Number(tried.outcome.diceUsed ?? consumed.length)
    return {
      tried,
      result: res,
      points: consumed.slice(0, diceUsed),
      revision: tried.preview?.revision ?? await backend.rev(owner),
    }
  }
  throw new Error('掷骰步骤过多，已中止')
}
