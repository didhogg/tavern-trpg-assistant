// 换成别的文件：你的修改怎么接过去（P8-4 4B，设计 B1-4，驾驶员 12-19 批；执行规划 §2 第 2 项）。纯函数，不碰存档、不读文件。
//   一份数据文件换成另一份时，你对原对象做的修改（改名、改位置、笔记、删除…）是记在「来源 + 子层 + 作者编号」上的（sources/records.ts edits）。
//   对号只认能证明是同一个东西的：子层一样、作者编号一样、尺寸（图片 / 栅格的宽高，矢量的外框）一样。不按顺序、标题、重复区块号配对。
//   分三组：
//     自动接上      编号和尺寸都一致：修改、笔记、链接照旧
//     需要你选      旧对象在新文件里找不到同编号的（或尺寸对不上）：逐项选「接到哪个新对象」，默认「先不接，保留原样」
//     新文件里没有   新文件里连可以接的对象都没有：默认保留（标记「新文件里没有」），也可以选「去掉」
//   每一项都有安全的默认，没有「未决定」。
import { parseEditKey, DELETED, editKey, putSources, readSources, useKeyOf, type Doc, type SourceDoc } from './sources/records'
import { dropUse } from './file-ops'
import { layerPrefix, rewrite } from './level-move'
import type { SourceUse } from './sources/types'

/** 新文件里一个子层的事实（调用方读新文件的目录和对象得到）。 */
export interface NewItem {
  key: string
  kind: string
  /** 尺寸签名：栅格 = 宽×高；矢量 = 外框（取整后的四个数）；读不出 = null（读不出就证明不了一致，不自动接）。 */
  size: string | null
  /** 新文件这个子层里的对象（只列编号和名字，不带内容）。 */
  objects: Array<{ id: string; name: string }>
}
/** 旧文件一个子层的事实。 */
export interface OldItem { key: string; kind: string; size: string | null }

/** 一个有修改的旧对象。 */
export interface OldEdit {
  /** editKey(子层, 编号)。 */
  key: string
  item: string
  id: string
  /** 给用户看的名字（修改后的名字 > 原名字 > 编号）。 */
  name: string
  /** 带了几条笔记。 */
  notes: number
  /** 这条修改里有什么：改名 / 改位置 / 笔记 / 删除。 */
  what: string[]
  deleted: boolean
}

export interface ChooseItem extends OldEdit {
  /** 候选：新文件同一子层里还没被自动接走的对象；同编号的排在最前。 */
  candidates: Array<{ id: string; name: string }>
}
export interface ReplacePlan {
  auto: OldEdit[]
  choose: ChooseItem[]
  missing: OldEdit[]
  /** 新旧尺寸对不上的子层（给黄色提醒用）。 */
  resized: Array<{ item: string; from: string | null; to: string | null }>
}

/** 一项的处理：to = 接到新文件的哪个对象；keep = 先不接，保留原样；drop = 去掉这条修改。 */
export type Decision = { to: { item: string; id: string } } | 'keep' | 'drop'
export type Decisions = Record<string, Decision>

const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

/** 一条修改的人话说明（给确认窗里写「改过名、有 1 条笔记」）。 */
function describe(key: string, edit: Doc, names: Readonly<Record<string, string>>): OldEdit | null {
  const at = parseEditKey(key)
  if (!at) return null
  const props = isObject(edit.properties) ? edit.properties : {}
  const note = props.note
  const notes = Array.isArray(note) ? note.length : typeof note === 'string' && note ? 1 : 0
  const what: string[] = []
  if (edit[DELETED]) what.push('删除了')
  if (edit.geometry) what.push('改过位置')
  const keys = Object.keys(props).filter((k) => k !== 'note' && !k.startsWith('-='))
  if (keys.some((k) => /^(name|label|title)$/i.test(k))) what.push('改过名')
  if (keys.some((k) => !/^(name|label|title)$/i.test(k))) what.push('改过属性')
  if (notes) what.push(`有 ${notes} 条笔记`)
  return { key, item: at.item, id: at.id, name: names[key] ?? (typeof props.name === 'string' && props.name ? props.name : at.id), notes, what, deleted: !!edit[DELETED] }
}

/**
 * 对号：旧文件的修改 → 三组。
 * names = 旧对象的显示名（key = editKey；读不到的用修改里的名字或编号）。
 */
export function planReplace(old: { edits: Record<string, Doc> | undefined; items: readonly OldItem[]; names?: Readonly<Record<string, string>> }, neu: readonly NewItem[]): ReplacePlan {
  const names = old.names ?? {}
  const oldItem = new Map(old.items.map((i) => [i.key, i]))
  const newItem = new Map(neu.map((i) => [i.key, i]))
  const plan: ReplacePlan = { auto: [], choose: [], missing: [], resized: [] }
  for (const o of old.items) {
    const n = newItem.get(o.key)
    if (n && o.size !== n.size) plan.resized.push({ item: o.key, from: o.size, to: n.size })
  }
  const edits = Object.entries(old.edits ?? {}).map(([k, e]) => describe(k, e, names)).filter((x): x is OldEdit => !!x)
  const taken = new Set<string>()
  // 先走自动接上：同子层、同类型、同编号、尺寸都读得出且一致
  const rest: OldEdit[] = []
  for (const e of edits) {
    const o = oldItem.get(e.item), n = newItem.get(e.item)
    const same = !!o && !!n && o.kind === n.kind && o.size !== null && o.size === n.size && n.objects.some((x) => x.id === e.id)
    if (same) { plan.auto.push(e); taken.add(`${e.item}\n${e.id}`) } else rest.push(e)
  }
  for (const e of rest) {
    const n = newItem.get(e.item)
    const pool = (n?.objects ?? []).filter((x) => !taken.has(`${e.item}\n${x.id}`))
    if (!pool.length) { plan.missing.push(e); continue }
    plan.choose.push({ ...e, candidates: [...pool.filter((x) => x.id === e.id), ...pool.filter((x) => x.id !== e.id)] })
  }
  return plan
}

/** 每一项的默认处理：自动接上的不用管；需要你选的 = 先不接、保留原样；新文件里没有的 = 保留。 */
export function defaultDecisions(plan: ReplacePlan): Decisions {
  const out: Decisions = {}
  for (const e of [...plan.choose, ...plan.missing]) out[e.key] = 'keep'
  return out
}

/**
 * 换完之后新来源上的修改：
 *   自动接上 / 保留 = 原样带过去（保留的在新文件里找不到对象，就静静躺着，不显示也不丢）；
 *   接到别的对象 = 换成那个对象的键；去掉 = 不带。
 * 返回新来源的 edits，以及「旧要素键 → 新要素键」的改写对（相关地点、笔记里的链接指着旧键的跟着换）。
 */
export function carryEdits(old: Record<string, Doc> | undefined, plan: ReplacePlan, decisions: Decisions): { edits: Record<string, Doc>; moved: Array<[string, string]> } {
  const edits: Record<string, Doc> = {}
  const moved: Array<[string, string]> = []
  const put = (k: string, e: Doc): void => { edits[k] = { ...e } }
  for (const e of plan.auto) put(e.key, old![e.key]!)
  for (const e of [...plan.choose, ...plan.missing]) {
    const d = decisions[e.key] ?? 'keep'
    if (d === 'drop') continue
    if (d === 'keep') { put(e.key, old![e.key]!); continue }
    const ok = plan.choose.find((x) => x.key === e.key)?.candidates.some((c) => c.id === d.to.id && e.item === d.to.item)
    if (!ok) throw new Error(`「${e.name}」要接到的对象不在新文件里`)
    put(editKey(d.to.item, d.to.id), old![e.key]!)
    moved.push([`${e.item}/${e.id}`, `${d.to.item}/${d.to.id}`])
  }
  return { edits, moved }
}

/** 换文件窗是不是只能写「尺寸提醒」（没有任何修改可对接）。 */
export const hasNothingToCarry = (plan: ReplacePlan): boolean => !plan.auto.length && !plan.choose.length && !plan.missing.length

/** 新来源记录带上换过来的修改。 */
export const withEdits = (s: SourceDoc, edits: Record<string, Doc>): SourceDoc => { const { edits: _e, ...rest } = s; return Object.keys(edits).length ? { ...rest, edits } : rest }

/**
 * 换成别的文件（数据文件，只换这一处）：新文件的来源记录接管这一处用途（这一处的显示设置按子层带过去），你的修改按对号结果带过去，
 * 地图块里指着旧图层 / 旧对象编号的地方（相关地点、笔记里的链接）一起改指新的；旧文件在别处还用着就原样留在别处，是最后一处就整条去掉。
 * newDocs = 新文件分析出来的来源记录（含依赖文件的记录，用途先空着）；newItems = 新文件的子层键（带过去设置用）。
 */
export function replaceData(raw: unknown, ref: { source: string; use: string }, newDocs: readonly SourceDoc[], plan: ReplacePlan, decisions: Decisions, newItems: readonly string[]): Doc {
  const old = readSources(raw).sources.find((s) => s.id === ref.source)
  const here = old?.uses.find((u) => useKeyOf(u) === ref.use)
  if (!old || !here || here.as !== 'data') throw new Error('这份文件在这里已经没有了')
  const top = newDocs.filter((d) => !d.parent)
  if (top.length !== 1) throw new Error('一次只能换成一份文件')
  const keep = new Set(newItems)
  const view = Object.fromEntries(Object.entries(here.view ?? {}).filter(([k]) => keep.has(k)))
  const use: SourceUse = { as: 'data', ...(here.scene ? { scene: here.scene } : {}), ...(here.level ? { level: here.level } : {}), ...(here.part ? { part: here.part } : {}), ...(Object.keys(view).length ? { view } : {}) }
  const carried = carryEdits(old.edits, plan, decisions)
  const placed = newDocs.map((d) => (d.parent ? { ...d, uses: [{ ...use, view: undefined }].map(({ view: _v, ...u }) => u) as SourceUse[] } : withEdits({ ...d, uses: [use] }, carried.edits)))
  const t = top[0]!
  const mine = placed.find((d) => d.id === t.id)!
  const enc = encodeURIComponent
  const oldPrefix = layerPrefix(old.id, here), newPrefix = layerPrefix(t.id, mine.uses[0]!)
  const pairs: Array<[string, string]> = [
    ...carried.moved.map(([a, b]) => [`${oldPrefix}${enc(a.split('/')[0]!)}/${a.split('/').slice(1).join('/')}`, `${newPrefix}${enc(b.split('/')[0]!)}/${b.split('/').slice(1).join('/')}`] as [string, string]),
    ...newItems.map((k) => [`${oldPrefix}${enc(k)}`, `${newPrefix}${enc(k)}`] as [string, string]),
  ]
  const next = putSources(raw, placed)
  return rewrite(dropUse(next, ref), pairs) as Doc
}
