// 画图撤销 / 重做（P8 UNIT 4，驾驶员 12-13 第 3 条）：搬 tavern-map 区块编辑器 regionDraft.past / future 的做法，
//   每一步 = 一件东西（一条要素 / 一道墙 / 一个模板 / 一个图块）改之前、改之后的原样；也可以是「一组」（拖动一次、批量一次、跨图复制一次 = 一步；
//   「分离独立落点 + 这次修改」也是一组）。最多 10 步（队伍标记和棋子的动作也在里面）。
//   只在本机内存里（不进存档）；退出画图、切层、同战役切图都保留（5D 裁决）。真正写回由 stores/map.ts 按 target 换回原样。
const MAX_STEPS = 10
import { rewrite } from './level-move'

export type DrawTarget =
  /** 手动迷雾的一笔（6C-3 §5）：before / after 里是同一份差量 { diff }。 */
  | { type: 'explored'; scene: string; level: string }
  /** 这张图的 [迷雾] 开关和探索距离：before / after = { fog, reach }（没有 = 用默认）。 */
  | { type: 'fog'; scene: string }
  /** index = 手画的点删掉前排第几（撤销放回原位，不改叠放次序）。 */
  | { type: 'feature'; layer: string; id: string; index?: number }
  | { type: 'wall' | 'template' | 'pin' | 'drawing' | 'token' | 'light'; scene: string; id: string }
  /** 棋子绑人物时，笔记挂接和关联跟着换了持有者：before = after = { patch }（token-data.ts LinkPatch），撤销反着换。 */
  | { type: 'token-links' }
  /** 队伍标记和编组：before / after = { patch }（party-effective.ts PartyPatch）。 */
  | { type: 'party' }
  /** 场景图块（scene.tiles）；index = 删除前在集合里的位置（撤销删除放回原位，不改遮挡关系）。 */
  | { type: 'tile'; scene: string; id: string; index?: number }
  /** 一个来源的一处落点被分离成独立副本：pairs = 图层编号前缀 旧 → 新（地图块里写着旧编号的地方一起换）；before / after.sources = 涉及的来源记录原样。 */
  | { type: 'split'; pairs: Array<[string, string]> }
  /** 一组：parts 按先后顺序是这一步里的各件事（撤销倒着换回、重做顺着换上）。 */
  | { type: 'group' }
  /** 应用网格校准：before / after = 网格那几项（grid.ts gridState），挪过的官方对象由它推回。 */
  | { type: 'grid'; scene: string }
  /** 昼夜、全局照明、环境光颜色：before / after = 那一层的 scene-environment.ts EnvState。 */
  | { type: 'environment'; scene: string; level: string | null; /** 暗度记在哪个版本上（null = 整张图）。 */ version: string | null }
  /** 楼层高度：before / after = floor-height.ts FloorHeight。 */
  | { type: 'floor'; scene: string; level: string }
  /** 同时显示下层底图：before / after = { below: string[] }。 */
  | { type: 'level-below'; scene: string; level: string }
  /** 整层（复制到别的地图时为此新建的图层）：before = null（原来没有这层）/ after = 整层原样；撤销 = 把这层连同里面的东西去掉。 */
  | { type: 'layer-doc'; id: string }
  /** 图层的图标规则（分类图标 / 默认图标，5A B3）：before / after = { style } 整份图层样式；撤销换回改前的。 */
  | { type: 'layer-style'; layer: string }
  /** 要素键换了（换图层 / 编号撞了重新分配）：pairs = 旧键 → 新键；存档里写着旧键的关联、笔记提及、队伍位置跟着换，撤销换回来（before / after 不用）。 */
  | { type: 'rekey'; pairs: Array<[string, string]> }
  /** 关联、笔记跟着这一步变的：复制多出来的行 = { relLinks }；删了东西断开的 = { cut }（cut.ts 的 CutPatch，两头是同一份）。撤销只还动过的那几处。 */
  | { type: 'rels' }
  /** 用户指定的「这一列指向哪张表」：before / after = { to }（null = 没指定）。 */
  | { type: 'table-ref'; source: string; item: string; col: string }
  /** 用户指定的「用这一列当名字」：before / after = { name }（null = 没指定过）。 */
  | { type: 'table-name'; source: string; item: string }
  /** 图层设置里的名称列 / 分类列 / 图标列（设计 §4A.6：和地图 ↶↷ 同一份历史）；keys = 这一步动过的那几项，撤销只换回这几项。 */
  | { type: 'layer-fields'; layer: string; keys: string[] }
/** 一步：before = 改前原样（null = 原来没有），after = 改后原样（null = 删掉了）。 */
export interface DrawStep {
  target: DrawTarget; before: Record<string, unknown> | null; after: Record<string, unknown> | null
  /** 记录该步骤发生时间（毫秒），供 Ctrl+Z 与联合行动撤销按时间排序。 */
  at?: number
  /** 这一步同时改了图层的名称字段（改名时导入层原来没有名称字段，M4 B1）：撤销 / 重做把它一起换回，仍是 1 步。 */
  layerName?: { layer: string; before: string | undefined; after: string | undefined }
  /** type = group 时：这一步里的各件事。 */
  parts?: DrawStep[]
}
export interface DrawHistory { past: DrawStep[]; future: DrawStep[] }

export const emptyHistory = (): DrawHistory => ({ past: [], future: [] })
/** 记一步（新的一步清掉重做）。 */
export function pushStep(h: DrawHistory, step: DrawStep, max = MAX_STEPS): DrawHistory {
  const stamped = step.at === undefined ? { ...step, at: Date.now() } : step
  const past = [...h.past, stamped]
  while (past.length > max) past.shift()
  return { past, future: [] }
}
/** 连着按同一类键要并成一步：停了这么久就另算。 */
export const MERGE_MS = 1000
export interface MergeMark { key: string; at: number }
const sameTarget = (a: DrawStep, b: DrawStep): boolean => JSON.stringify(a.target) === JSON.stringify(b.target)
/**
 * 把刚记下的那一步并进前一步（指令 §3.1⑥：连着按 E / Q、点 ±、滚轮）。
 * 只有前后两步改的是同一批东西、同一个 key、间隔不到 MERGE_MS，且中间没记过别的步才并；并出来的 before 取前一步的。
 */
export function mergeLast(h: DrawHistory, prev: { step: DrawStep; mark: MergeMark } | null, mark: MergeMark): DrawHistory {
  const last = h.past.at(-1), before = h.past.at(-2)
  if (!prev || !last || before !== prev.step || prev.mark.key !== mark.key || mark.at - prev.mark.at >= MERGE_MS) return h
  const flat = (s: DrawStep): DrawStep[] => (s.target.type === 'group' ? s.parts ?? [] : [s])
  const a = flat(before), b = flat(last)
  if (a.length !== b.length || !a.every((x) => b.some((y) => sameTarget(x, y)))) return h
  const parts = a.map((x) => ({ ...b.find((y) => sameTarget(x, y))!, before: x.before }))
  const step: DrawStep = parts.length === 1 ? parts[0]! : { ...last, parts }
  return { past: [...h.past.slice(0, -2), step], future: h.future }
}
/** 最后两步合成一步（开门接着走过去）：first 必须就是倒数第二步，不是就不动。 */
export function joinLast(h: DrawHistory, first: DrawStep | null): DrawHistory {
  const last = h.past.at(-1), before = h.past.at(-2)
  if (!last || !before || before !== first) return h
  const flat = (s: DrawStep): DrawStep[] => (s.target.type === 'group' ? s.parts ?? [] : [s])
  return { past: [...h.past.slice(0, -2), { target: { type: 'group' }, before: null, after: null, parts: [...flat(before), ...flat(last)] }], future: h.future }
}
/** 撤销：交回要换回的原样（target + before）和新历史。 */
export function undoStep(h: DrawHistory, max = MAX_STEPS): { step: DrawStep; history: DrawHistory } | null {
  const step = h.past[h.past.length - 1]
  if (!step) return null
  const future = [...h.future, step]
  while (future.length > max) future.shift()
  return { step, history: { past: h.past.slice(0, -1), future } }
}
/** 重做：交回要再放上去的原样（target + after）。 */
export function redoStep(h: DrawHistory, max = MAX_STEPS): { step: DrawStep; history: DrawHistory } | null {
  const step = h.future[h.future.length - 1]
  if (!step) return null
  const past = [...h.past, step]
  while (past.length > max) past.shift()
  return { step, history: { past, future: h.future.slice(0, -1) } }
}

/** 一步（含组里的各件）里所有的「分离落点」：撤销 / 重做时历史里写着旧 / 新图层编号的地方要跟着换。 */
export function splitsOf(step: DrawStep): Array<[string, string]> {
  if (step.target.type === 'split') return step.target.pairs
  return (step.parts ?? []).flatMap(splitsOf)
}
/** 把整段历史里的图层编号前缀换掉（分离后旧步骤指向新编号；撤销分离时换回去）。pairs = [旧前缀, 新前缀]。 */
export function rewriteHistory(h: DrawHistory, pairs: ReadonlyArray<[string, string]>): DrawHistory {
  if (!pairs.length) return h
  return { past: rewrite(h.past, pairs) as DrawStep[], future: rewrite(h.future, pairs) as DrawStep[] }
}
/** 一组步骤合成一步（单件就原样交回；空 = null）。 */
export function groupOf(parts: readonly DrawStep[]): DrawStep | null {
  if (!parts.length) return null
  if (parts.length === 1) return parts[0]!
  return { target: { type: 'group' }, before: null, after: null, parts: [...parts] }
}
