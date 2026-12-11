import { ROSTER_CATEGORIES, categoryOf } from '../rules/kernel/people-roster'
import type { SystemModuleId, SystemModuleSpec } from '../rules/system-modules'
import { makeTree, type AiNode, type AiTree } from './tree'

/**
 * AI 来源（P11-1 T2，D16）：体系模块登记表里 ai.sources 列了哪些模块，这里就按模块编号找到「怎么把存档变成树节点」。
 * 和 ui/shell/system-panels.ts（模块 → 界面组件）同一个做法：模块 → 树节点。没做的模块（战斗 / 地图 / 人物掷骰）不在这里，
 * 页面做完时在体系登记里打开并在这里加一项。资料条目与书（跟着体系的【库】）在 T2b 加。
 */
export interface AiSourceCtx { data: Record<string, unknown>; spec: SystemModuleSpec }
type SourceBuilder = (ctx: AiSourceCtx) => AiNode[]

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** 人物：people → 分组 → 分区规则 / 人 → 人的分区块。回收站里的人不出现（自动撤回）。 */
function peopleNodes({ data, spec }: AiSourceCtx): AiNode[] {
  const people = spec.people
  if (!people) return []
  const zones = [people.header, ...people.tabs]
  const nodes: AiNode[] = [{ id: 'people', label: '人物', kind: 'group', parent: null }]
  for (const cat of ROSTER_CATEGORIES) {
    const group = `people/${cat}`
    nodes.push({ id: group, label: cat, kind: 'group', parent: 'people' })
    for (const z of zones) nodes.push({ id: `${group}/${z.id}`, label: z.label, kind: 'zone', parent: group })
  }
  const kernel = isObject(data.kernel) ? data.kernel : {}
  const actors = Array.isArray(kernel.actors) ? kernel.actors.filter(isObject) : []
  for (const a of actors) {
    if (typeof a.id !== 'string') continue
    const adjustments = isObject(a.adjustments) ? a.adjustments : {}
    if (adjustments.trashed === true) continue
    const doc = isObject(a.doc) ? a.doc : {}
    const group = `people/${categoryOf(adjustments, typeof doc.type === 'string' ? doc.type : null)}`
    const item = `actor/${a.id}`
    nodes.push({ id: item, label: typeof a.name === 'string' ? a.name : a.id, kind: 'item', parent: group })
    for (const z of zones) {
      nodes.push({
        id: `${item}/${z.id}`, label: z.label, kind: 'block', parent: item,
        overrideChain: [`${item}/${z.id}`, item],
        ruleChain: [`${group}/${z.id}`, group, 'people'],
      })
    }
  }
  return nodes
}

const SOURCES: Partial<Record<SystemModuleId, SourceBuilder>> = {
  people: peopleNodes,
}

/** 当前战役体系的开关树：只含体系登记里交给 AI、且已启用的模块。 */
export function buildTree(data: Record<string, unknown>, spec: SystemModuleSpec | null): AiTree {
  if (!spec?.ai) return makeTree([])
  const nodes = spec.ai.sources
    .filter((m) => spec.modules.includes(m))
    .flatMap((m) => SOURCES[m]?.({ data, spec }) ?? [])
  return makeTree(nodes)
}
