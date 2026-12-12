import type { Component } from 'vue'
import CheckRoll from '../dice/CheckRoll.vue'
import CheckResult from '../dice/CheckResult.vue'
import ContestCheckResult from '../dice/ContestCheckResult.vue'
import GroupCheckResult from '../dice/GroupCheckResult.vue'
import PeopleView from '../roster/PeopleView.vue'
import MapView from '../map/MapView.vue'
import type { SystemModuleId } from '../../rules/system-modules'

/**
 * 规则体系模块 ↔ 界面组件映射表：
 * 新增规则体系时，只需在此表加一项对应 `rule.family` 的面板组件即可，壳层组件无需写死规则。
 */
export interface SystemPanels {
  people?: Component
  /** 地图页（P8-1）。 */
  map?: Component
  diceCheck?: Component
  diceCheckResult?: {
    single: Component
    group: Component
    contest: Component
  }
}

export const SYSTEM_PANELS: Record<string, SystemPanels> = {
  dnd5e: {
    people: PeopleView,
    map: MapView,
    diceCheck: CheckRoll,
    diceCheckResult: {
      single: CheckResult,
      group: GroupCheckResult,
      contest: ContestCheckResult,
    },
  },
}

export function getSystemPanel<K extends keyof SystemPanels>(
  family: string | null | undefined,
  mod: SystemModuleId & K,
): SystemPanels[K] | undefined {
  if (!family) return undefined
  return SYSTEM_PANELS[family]?.[mod]
}
