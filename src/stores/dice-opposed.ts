import {
  applyKeepToFormula,
  evalFreeRoll,
  evaluateOpposed,
  freeOpposedLineText,
  type FreeRollResult,
  type OpposedEvaluation,
} from '../rules/dice'
import type { FreePrefsState } from './dice-prefs'

export interface OpposedRunOut {
  oppName: string
  oppFormula: string
  oppTotal: number
  oppRoll: FreeRollResult | null
  outcome: OpposedEvaluation
  line: string
  details: string[]
}

export function runFreeOpposed(params: {
  selfRes: FreeRollResult
  selfName: string
  formulaText: string
  prefs: FreePrefsState
  evalConfig: ReturnType<typeof import('./dice-prefs').useDicePrefsStore>['evalConfig']
  pointQueue: number[] | null
}): OpposedRunOut {
  const { selfRes, selfName, prefs, pointQueue } = params
  const oppName = prefs.oppNote.trim() || '对方'
  const selfLabel = selfName || '我方'
  let oppRoll: FreeRollResult | null = null
  let oppTotal = Number(prefs.oppFixed) || 0
  let oppFormula = `固定 ${oppTotal}`

  if (prefs.oppKind === 'roll') {
    const oppExpr = prefs.oppKeepMode === 'normal'
      ? prefs.oppFormula
      : applyKeepToFormula(prefs.oppFormula, prefs.oppKeepMode, 1).next
    oppRoll = evalFreeRoll(oppExpr, { explodeCap: prefs.explodeCap, rerollCap: prefs.rerollCap, pointQueue })
    oppTotal = oppRoll.total
    oppFormula = `${oppRoll.expression}=${oppTotal}`
  }

  const oppInput = oppRoll ?? { total: oppTotal, primaryRaw: null, isSuccessPool: false, successCount: 0, failureCount: 0 }
  const outcome = evaluateOpposed(selfRes, oppInput, prefs.oppCompare, prefs.targetValue, prefs.oppTierTarget, params.evalConfig())
  const line = freeOpposedLineText({ selfName: selfLabel, self: selfRes, oppName, oppText: oppFormula, outcome })

  return {
    oppName,
    oppFormula,
    oppTotal,
    oppRoll,
    outcome,
    line,
    details: [`我方 ${selfRes.detail}`, oppRoll ? `对方 ${oppRoll.detail}` : oppFormula, `${outcome.label} · ${outcome.diffText}`],
  }
}
