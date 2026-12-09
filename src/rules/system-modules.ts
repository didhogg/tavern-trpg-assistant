/**
 * 规则体系模块登记表（按 rule.family 归组）：
 * 同一 TRPG 规则体系下的人物页、人物掷骰（及后续战斗/活动）成对启用与切换；
 * 自由骰与最近记录始终通用，不隶属任何体系。
 */
export type SystemModuleId = 'people' | 'diceCheck'

export interface SystemModuleSpec {
  family: string
  modules: ReadonlyArray<SystemModuleId>
}

const REGISTRY: Record<string, SystemModuleSpec> = {
  dnd5e: {
    family: 'dnd5e',
    modules: ['people', 'diceCheck'],
  },
}

const EMPTY_MODULES: ReadonlySet<SystemModuleId> = new Set()

export function resolveSystemModules(family: string | null | undefined, kernelReady: boolean): ReadonlySet<SystemModuleId> {
  if (!family || !kernelReady) return EMPTY_MODULES
  const spec = REGISTRY[family]
  return spec ? new Set(spec.modules) : EMPTY_MODULES
}

export function hasSystemModule(family: string | null | undefined, kernelReady: boolean, mod: SystemModuleId): boolean {
  if (!family || !kernelReady) return false
  const spec = REGISTRY[family]
  return !!spec?.modules.includes(mod)
}
