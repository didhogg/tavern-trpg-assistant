// 行动向导命令：用法选项（「用」之前）、目标快照、P7-11 行动整机（按选择单跑官方流程，骰点按道）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type { ActionRecipe, WorkflowPrepareRequest } from '../workflow-types'
import { actionRun } from './action-engine'
import type { ActorGetter, Operate } from './commands-items'
import { workflowPrepareCommand, workflowTargetsInfoCommand } from './workflow-prepare'

/** 一次整机运行会改到的人：施法者、目标、被附魔物品的主人。 */
export function actionTouched(recipe: ActionRecipe): string[] {
  return [...new Set([recipe.casterId, ...recipe.targets, ...(recipe.enchant ? [recipe.enchant.actorId] : [])])]
}

export function createWorkflowCommands(operate: Operate, actor: ActorGetter, rollSummary: (r: any) => any) {
  return {
    workflowPrepare: (actorId: string, req: WorkflowPrepareRequest) =>
      operate([], async () => workflowPrepareCommand(actor(actorId), req), []),

    workflowTargetsInfo: (actorIds: string[]) =>
      operate([], async () => workflowTargetsInfoCommand(actorIds.map((id) => actor(id))), []),

    /** 预览与确认同一条：调用方预览后撤销（cancel），确认时写入（confirm）。缺骰点时 missing.dice.lane 指出哪一道。 */
    actionRun: (recipe: ActionRecipe) =>
      operate([], async () => null, actionTouched(recipe), { lanes: { points: recipe.lanes, run: (dice) => actionRun(actor, recipe, dice, rollSummary) } }),
  }
}
