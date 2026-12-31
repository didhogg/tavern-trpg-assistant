// 正式共享地图拉起行动入口（P8-7A 第一批）：供人物页、地图页及后续第二批右栏【行动】/快捷格复用。
// 复用 modal.shelve() / unshelve() + ui.go('map')（与 map-pick.ts 同源），零临时测试按钮。
import type { ActionTarget, MapPickMode } from '../../core/action-map/types'
import { useActionMapPickStore } from '../../stores/action-map-pick'
import { useActionWorkflowStore } from '../../stores/action-workflow'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { useUiStore } from '../../stores/ui'
import { useMapNav } from '../map-next/nav'
import { openActionWorkflow } from './entry'

let savedNav: ReturnType<ReturnType<typeof useMapNav>['mark']> = null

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

/** 从向导弹窗暂存收起并切到地图页挑选（保留原页面、窗口实例、已选配置与已掷骰点）。 */
export function enterActionMapPick(mode: MapPickMode): boolean {
  const map = useMapStore()
  if (!map.current) {
    useToastStore().info('当前没有打开地图，可在行动向导里直接选择人物或手填目标')
    return false
  }
  const modal = useModalStore()
  const ui = useUiStore()
  const nav = useMapNav()
  const pick = useActionMapPickStore()
  savedNav = nav.mark()
  if (modal.isOpen) {
    modal.shelve()
    ui.go('map')
    if (ui.page !== 'map') {
      modal.unshelve(false)
      savedNav = null
      return false
    }
  } else {
    ui.go('map')
  }
  if (!pick.start(mode)) {
    if (modal.layers.length >= 2) modal.unshelve(false)
    savedNav = null
    return false
  }
  return true
}

/** 从地图挑选回到行动向导（优先恢复 shelve 的原弹窗实例，绝不重置草稿与已掷骰点）。 */
export function resumeActionWorkflow(): void {
  const modal = useModalStore()
  const ui = useUiStore()
  const nav = useMapNav()
  const home = ui.page === 'map'
  if (savedNav && home) nav.backTo(savedNav)
  savedNav = null
  if (modal.layers.length >= 2) {
    modal.unshelve(home)
    return
  }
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

/** 纯传送在地图浮条直确认成功后，清理已暂存的向导弹窗。 */
export function discardShelvedActionModal(): void {
  const modal = useModalStore()
  savedNav = null
  if (modal.layers.length >= 2) {
    modal.unshelve(false)
    modal.done()
  }
}
