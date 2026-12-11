import { ROSTER_CATEGORIES, categoryOf } from '../rules/kernel/people-roster'
import type { SystemModuleId, SystemModuleSpec } from '../rules/system-modules'
import type { AiPool } from './settings'
import type { SavePool } from './pool'
import { bookNodes, type BookOutline } from './books'
import { makeTree, type AiNode, type AiTree } from './tree'

/**
 * AI 来源（P11-1 T2，D16）：体系模块登记表里 ai.sources 列了哪些模块，这里就按模块编号找到「怎么把存档变成树节点」。
 * 和 ui/shell/system-panels.ts（模块 → 界面组件）同一个做法：模块 → 树节点。没做的模块（战斗 / 地图 / 人物掷骰）不在这里，
 * 页面做完时在体系登记里打开并在这里加一项。资料条目与书跟着体系的【库】走，不是体系模块，体系登记了 AI 就一起出现。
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

/** 资料条目要用的现场数据：存档池、当前数据池（手动 = null）、单独设过的节点（手动点亮的资料不论数据池都在）。 */
export interface EntryCtx { pool: SavePool; active: { pool: AiPool; kinds: string[] } | null; overrides: Record<string, unknown> }

const propOfRefNode = (id: string): string | null => (id.startsWith('ref:') ? id.slice(4).split('|')[1] ?? null : null)

/**
 * 资料条目（D5 / D6）：entry → 存档池 entry/save/<作者类别>（有出处的，多人共用一块）+ entry/own（自建与效果）
 *                          + 开着的库 entry/library/<作者类别>（整类候选，块很多，送达时再展开，树上只留类别节点）。
 * 数据池不含存档时存档池不列出；手动模式不扫池，只列手动点亮的。
 */
function entryNodes({ pool, active, overrides }: EntryCtx): AiNode[] {
  const nodes: AiNode[] = [{ id: 'entry', label: '资料条目', kind: 'group', parent: null }]
  const seen = new Set<string>()
  const group = (id: string, label: string, parent: string): void => { if (!seen.has(id)) { seen.add(id); nodes.push({ id, label, kind: 'group', parent }) } }
  const withSave = active?.pool === 'save' || active?.pool === 'save+library'
  const library = active && active.pool !== 'save' ? new Set(active.kinds) : new Set<string>()
  const libChain = (prop: string): string[] => (library.has(prop) ? [`entry/library/${prop}`, 'entry/library'] : [])
  if (library.size) group('entry/library', '开着的库', 'entry')
  for (const prop of library) group(`entry/library/${prop}`, prop, 'entry/library')
  for (const e of pool.entries) {
    if (!withSave && !(e.nodeId in overrides)) continue
    const prop = e.ref.prop
    group('entry/save', '存档池', 'entry')
    group(`entry/save/${prop}`, prop, 'entry/save')
    seen.add(e.nodeId)
    nodes.push({ id: e.nodeId, label: e.ref.label ?? e.ref.hash, kind: 'block', parent: `entry/save/${prop}`, overrideChain: [e.nodeId], ruleChain: [`entry/save/${prop}`, 'entry/save', ...libChain(prop), 'entry'] })
  }
  for (const o of pool.own) {
    if (!withSave && !(o.nodeId in overrides)) continue
    group('entry/own', '存档自建', 'entry')
    seen.add(o.nodeId)
    nodes.push({ id: o.nodeId, label: o.name, kind: 'block', parent: 'entry/own', overrideChain: [o.nodeId], ruleChain: ['entry/own', 'entry'] })
  }
  // 手动点亮的库条目（不在存档池里）：落在它所属类别节点下
  for (const id of Object.keys(overrides)) {
    const prop = propOfRefNode(id)
    if (!prop || seen.has(id)) continue
    group('entry/library', '开着的库', 'entry')
    group(`entry/library/${prop}`, prop, 'entry/library')
    nodes.push({ id, label: id.slice(4).split('|')[2] ?? id, kind: 'block', parent: `entry/library/${prop}`, overrideChain: [id], ruleChain: [`entry/library/${prop}`, 'entry/library', 'entry'] })
  }
  return nodes
}

/**
 * 当前战役体系的开关树：体系登记里交给 AI、且已启用的模块 + 跟着体系【库】的资料条目（给了 entries 才有）
 * + 开关表里提到的书（books：调用方先按 booksInSettings 读好章节）。
 */
export function buildTree(data: Record<string, unknown>, spec: SystemModuleSpec | null, entries?: EntryCtx, books: BookOutline[] = []): AiTree {
  if (!spec?.ai) return makeTree([])
  const nodes = spec.ai.sources
    .filter((m) => spec.modules.includes(m))
    .flatMap((m) => SOURCES[m]?.({ data, spec }) ?? [])
  return makeTree([...nodes, ...(entries ? entryNodes(entries) : []), ...bookNodes(books)])
}
