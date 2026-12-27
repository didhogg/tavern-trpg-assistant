// 本插件的替身（不是 Atlas 原文件）：原版是各套游戏规则的预设，只管"目盲"这类状态怎么影响视野。单元 3 传"全看得见"，不走那条路。
// P8-6 做棋子视野时要把原版接回来。
import type { ConditionDefinition } from '../types/collectionSettingsTypes'

export const BUILT_IN_SYSTEM_PRESETS: ReadonlyArray<{ rules: { conditions: ConditionDefinition[] } }> = []
