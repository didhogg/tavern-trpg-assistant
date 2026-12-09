// P7-4 第二批：在 KERNEL_COMMANDS 中注册工作流只读与单次多角色提交命令（全部经 operate 统一结果包）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type {
  WorkflowAttackRollRequest, WorkflowCommitRequest, WorkflowConcRollRequest,
  WorkflowDamageRollRequest, WorkflowPrepareRequest, WorkflowSaveRollRequest, WorkflowTargetPreviewInput,
} from '../workflow-types'
import type { ActorGetter, Operate } from './commands-items'
import { workflowCommitCommand } from './workflow-commit'
import { workflowPrepareCommand, workflowTargetsInfoCommand } from './workflow-prepare'
import {
  workflowPreviewTargetsCommand, workflowRollAttackCommand, workflowRollConcentrationCommand,
  workflowRollDamageCommand, workflowRollSavesCommand,
} from './workflow-rolls'

export function createWorkflowCommands(operate: Operate, actor: ActorGetter, rollSummary: (r: any) => any) {
  return {
    workflowPrepare: (actorId: string, req: WorkflowPrepareRequest) =>
      operate([], async () => workflowPrepareCommand(actor(actorId), req), []),

    workflowTargetsInfo: (actorIds: string[]) =>
      operate([], async () => workflowTargetsInfoCommand(actorIds.map((id) => actor(id))), []),

    workflowRollAttack: (actorId: string, req: WorkflowAttackRollRequest, points: number[] = []) =>
      operate(points, () => workflowRollAttackCommand(actor(actorId), req, rollSummary), [actorId]),

    workflowRollSaves: (casterId: string, req: WorkflowSaveRollRequest, points: number[] = []) =>
      operate(points, () => workflowRollSavesCommand(actor(casterId), actor, req, rollSummary), req.targets.map((t) => t.actorId)),

    workflowRollDamage: (actorId: string, req: WorkflowDamageRollRequest, points: number[] = []) =>
      operate(points, () => workflowRollDamageCommand(actor(actorId), req, rollSummary), [actorId]),

    workflowPreviewTargets: (damages: Array<{ value: number; type?: string }>, targets: WorkflowTargetPreviewInput[]) =>
      operate([], async () => workflowPreviewTargetsCommand(actor, damages, targets), []),

    workflowRollConcentration: (req: WorkflowConcRollRequest, points: number[] = []) =>
      operate(points, () => workflowRollConcentrationCommand(actor, req, rollSummary), [req.targetId]),

    workflowCommit: (req: WorkflowCommitRequest, points: number[] = []) => {
      const touched = [...new Set([req.casterId, ...(req.applyToTargets ? req.targets.map((t) => t.actorId) : [])])]
      return operate(points, () => workflowCommitCommand(actor, req), touched)
    },
  }
}
