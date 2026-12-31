// 正式共享地图拉起行动入口（P8-7A 第一批）：供人物页、地图页及后续第二批右栏【行动】/快捷格复用。
// 零临时测试按钮：一律走这里打开草稿、进入地图四类挑选、以及带草稿返回向导。
import type { ActionTarget, MapPickMode } from '../../core/action-map/types'
import { useActionMapPickStore } from '../../stores/action-map-pick'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import { useModalStore } from '../../stores/modal'
import { openActionWorkflow } from './entry'

export interface LaunchMapActionParams {
  actorId: string
  itemId: string
  itemType?: string
  itemDisplayName: string
  activityId?: string | null
  initialTargets?: ActionTarget[]
  pickMode?: MapPickMode | null
}

/** 从任意入口（含人物页未打开冷启）拉起指定角色的行动；可选直接进入地图挑选模式。 */
export async function launchMapAction(params: LaunchMapActionParams): Promise<void> {
  const wf = useActionWorkflowStore()
  const pick = useActionMapPickStore()
  await wf.open(params.actorId, params.itemId, params.activityId, params.itemDisplayName, {
    mode: 'openDraft',
    initialTargets: params.initialTargets,
  })
  if (params.pickMode) {
    useModalStore().done()
    pick.start(params.pickMode)
    return
  }
  openActionWorkflow({
    actorId: params.actorId,
    itemId: params.itemId,
    itemType: params.itemType,
    itemDisplayName: params.itemDisplayName,
    activityId: params.activityId,
    mode: 'resume',
  })
}

/** 从向导弹窗临时收起去地图挑选（保留全部草稿与已掷骰点）。 */
export function enterActionMapPick(mode: MapPickMode): void {
  const modal = useModalStore()
  const pick = useActionMapPickStore()
  modal.done()
  pick.start(mode)
}

/** 从地图挑选回到行动向导（mode='resume'，绝不重置草稿与已掷骰点）。 */
export function resumeActionWorkflow(): void {
  const wf = useActionWorkflowStore()
  const v = wf.prep
  if (!v) return
  openActionWorkflow({
    actorId: wf.casterId,
    itemId: wf.itemId,
    itemType: v.itemType,
    itemDisplayName: v.itemName,
    activityId: wf.recipe?.activityId,
    mode: 'resume',
  })
}
