// 关系清单（P8-5-R R1，规划 §4.2）：读取器只交事实（谁是谁的底图、数据、楼层…），建树（build-tree.ts）不认任何格式。
//   只在内存里，建完树就丢，不进存档。
import type { Georef } from '../georef'
import type { LibraryMapId } from './import'
import type { PlanLevel, PlanMap } from './plan'

/** 指向一份来源，或来源里的一项。source 为空 = 这批来源之外的东西（书里的章节、批外的目标）。 */
export interface RelEnd { source: string; item?: string }
export type RelKind =
  | 'base'     // from 是 to 这张图的底图
  | 'data'     // from 是 to 这张图的数据
  | 'folder'   // from 放在 to 这个文件夹里
  | 'child'    // from 是 to 的下级地图
  | 'floor'    // from 是 to 的一个楼层
  | 'version'  // from 是 to 的另一版底图
  | 'player'   // from 是 to 的玩家版
  | 'link'     // from 有通道去 to
  | 'depends'  // from 是 to 要用的图标、贴图、样式
  | 'note'     // from 这张表写成笔记，挂到 to（对象或整张图）
  | 'shared'   // from 在 to 的每个楼层都显示
export interface Relation {
  kind: RelKind; from: RelEnd; to: RelEnd
  /** stated 工程写明 / computed 算出来且核对过 / hint 只是像 */
  sure: 'stated' | 'computed' | 'hint'
  /** 给用户看的一句依据。 */
  why: string
  /** computed 的位置。 */
  place?: Georef
}
/** 读取器给、建树原样抄进计划的那一小块（建树不看里面是哪种）。 */
export interface Seed {
  map?: Partial<PlanMap>
  level?: Partial<PlanLevel>
  /** 一份来源按部分分楼层时，这一层出哪一部分（uses[].part）。 */
  part?: string
  /** 进笔记库。 */
  notes?: true
  /** 这是一张图的玩家版（值 = 来源里的场景编号）。 */
  player?: string
}
export interface RelNode {
  end: RelEnd
  role: 'map' | 'folder' | 'layer'
  name: string
  order?: number
  seed?: Seed
  /** 这份写明的坐标系（同一个值 = 能放在同一张图上）。没写 = 不知道。 */
  frame?: string
  /** 没有任何关系认领时：own 自己成图；follow 整批只出一张图就跟着进；extra 有写明的地图时不进（可选）；不写 = 不自动进。 */
  alone?: 'own' | 'follow' | 'extra'
  /** 这张图在资料库里的身份。 */
  library?: LibraryMapId
  /** 玩家版的主图不在这批里时，主图的身份（到已有战役里找）。 */
  mainOf?: LibraryMapId
}
export interface MapRelations { nodes: RelNode[]; relations: Relation[] }

export const endKey = (e: RelEnd): string => (e.item === undefined ? e.source : `${e.source}#${e.item}`)

/** 只能有一个去处的关系（文件夹、上级、玩家版）：几条写法互相矛盾或绕成圈 = 全部降成「只是像」，不擅自选。 */
export function settle(r: MapRelations): MapRelations {
  const bad = new Map<Relation, string>()
  for (const kind of ['folder', 'child', 'player'] as const) {
    const mine = r.relations.filter((x) => x.kind === kind && x.sure !== 'hint')
    const from = new Map<string, Relation[]>()
    for (const x of mine) from.set(endKey(x.from), [...(from.get(endKey(x.from)) ?? []), x])
    for (const list of from.values()) if (new Set(list.map((x) => endKey(x.to))).size > 1) for (const x of list) bad.set(x, '几处写法互相矛盾')
    for (const [start, list] of from) {
      const path: Relation[] = []
      const seen = new Set<string>()
      for (let cur: Relation | undefined = list[0]; cur && !bad.has(cur) && !seen.has(endKey(cur.from)); cur = from.get(endKey(cur.to))?.[0]) {
        seen.add(endKey(cur.from)); path.push(cur)
        if (endKey(cur.to) === start) { for (const x of path) bad.set(x, '上下级绕成了一个圈'); break }
      }
    }
  }
  return bad.size ? { nodes: r.nodes, relations: r.relations.map((x) => (bad.has(x) ? { ...x, sure: 'hint' as const, why: `${x.why}（${bad.get(x)}）` } : x)) } : r
}

/** 写明了同一套坐标系的几份放在同一张图上。 */
export function linkFrames(nodes: readonly RelNode[]): Relation[] {
  const first = new Map<string, RelNode>()
  const out: Relation[] = []
  for (const n of nodes) {
    if (n.role !== 'layer' || !n.frame) continue
    const head = first.get(n.frame)
    if (!head) first.set(n.frame, n)
    else out.push({ kind: n.seed?.level ? 'base' : 'data', from: n.end, to: head.end, sure: 'stated', why: '两份都写明了同一套坐标系' })
  }
  return out
}
