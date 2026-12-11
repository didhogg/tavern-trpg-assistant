import type { Component } from 'vue'
import CheckRoll from '../dice/CheckRoll.vue'
import CheckResult from '../dice/CheckResult.vue'
import ContestCheckResult from '../dice/ContestCheckResult.vue'
import GroupCheckResult from '../dice/GroupCheckResult.vue'
import PeopleView from '../roster/PeopleView.vue'
import type { SystemModuleId } from '../../rules/system-modules'
import { readPersonPage } from '../person/person-ai-text'

/**
 * 规则体系模块 ↔ 界面组件映射表：
 * 新增规则体系时，只需在此表加一项对应 `rule.family` 的面板组件即可，壳层组件无需写死规则。
 */
export interface SystemPanels {
  people?: Component
  diceCheck?: Component
  diceCheckResult?: {
    single: Component
    group: Component
    contest: Component
  }
  /** P11-1 D16：人物给 AI 的文字由体系的人物模块自己出（5e = 看不见处打开人物页读字）。 */
  peopleText?: typeof readPersonPage
}

export const SYSTEM_PANELS: Record<string, SystemPanels> = {
  dnd5e: {
    people: PeopleView,
    diceCheck: CheckRoll,
    diceCheckResult: {
      single: CheckResult,
      group: GroupCheckResult,
      contest: ContestCheckResult,
    },
    peopleText: readPersonPage,
  },
}

export function getSystemPanel<K extends keyof SystemPanels>(
  family: string | null | undefined,
  mod: (SystemModuleId | 'peopleText') & K,
): SystemPanels[K] | undefined {
  if (!family) return undefined
  return SYSTEM_PANELS[family]?.[mod]
}
