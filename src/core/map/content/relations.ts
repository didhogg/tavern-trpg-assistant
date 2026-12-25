import type { ColumnLink } from './table-links'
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
  | 'depends'  // from 是 to 要用的图标、贴图、样式，或者说同一批东西的附属资料
  | 'backup'   // from 是 to 这张底图的备用（内容比对过是同一张，不叠上去）
  | 'shared'   // from 在 to 的每个楼层都显示
  | 'table'    // from 里的表跟着 to 所在的那张图
export interface Relation {
  /** 备用底图：内容没能核对。 */
  unchecked?: 'open' | 'blocked'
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
  /** 这份数据里不用单独列出来的子层（内容已经挂到同一张图的对象上了）。 */
  hide?: string[]
}
export interface RelNode {
  end: RelEnd
  /** table = 里面的列表当表看，不上画布。 */
  role: 'map' | 'folder' | 'layer' | 'table'
  name: string
  /** 名字是文件里写明的标题（给新地图起名优先用它）。 */
  titled?: true
  order?: number
  seed?: Seed
  /** 坐标系的标记（同一个值 = 能换算到一起）。没有 = 平面坐标或不知道。 */
  frame?: string
  /** 坐标系不是文件写明的，是格式规范的默认。 */
  assumed?: true
  /** 坐标系写法（换算用）。 */
  crs?: string
  /** 底图写明的范围（自己的坐标：左、下、右、上）。 */
  box?: [number, number, number, number]
  /** 图片底图的像素尺寸。 */
  size?: { width: number; height: number }
  /** 矢量图（放大不糊，能画成线稿）。 */
  vector?: true
  /** 按缩放级切成块的底图。 */
  tiled?: true
  /** 内容在网上（链接底图）。 */
  online?: true
  /** 一张普通图片 / 视频：没写位置，也没写属于谁。 */
  loose?: true
  /** 一张没有位置的表。 */
  table?: true
  /** 这张图在资料库里的身份。 */
  library?: LibraryMapId
  /** 玩家版的主图不在这批里时，主图的身份（到已有战役里找）。 */
  mainOf?: LibraryMapId
}
/** left = 没有导入的（不成图、不自动放），和给用户看的原因。 */
export interface MapRelations { nodes: RelNode[]; relations: Relation[]; left?: Array<{ end: RelEnd; why: string; /** 和别的文件说的是同一批东西：不用再问要不要。 */ same?: true; /** 说的是这份文件里的在线底图（文件别的部分照样有去处）。 */ base?: true }>; /** 写明了底图、那张图却不在这批里的地图。 */ missing?: Array<{ end: RelEnd; name: string }>; /** 和某份分隔表是同一批的列表：默认不勾；extra = 它多出来的列。 */ twins?: Array<{ source: string; item: string; file: string; extra: string[] }>; /** 谁连着谁：认准的默认连上，其余让用户勾。 */ links?: ColumnLink[] }

export const endKey = (e: RelEnd): string => (e.item === undefined ? e.source : `${e.source}#${e.item}`)
/** endKey 的反写法：计划里的一张底图 = 哪份文件（的哪个子层）。 */
export const endOf = (key: string): RelEnd => { const i = key.indexOf('#'); return i < 0 ? { source: key } : { source: key.slice(0, i), item: key.slice(i + 1) } }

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
  return bad.size ? { ...r, relations: r.relations.map((x) => (bad.has(x) ? { ...x, sure: 'hint' as const, why: `${x.why}（${bad.get(x)}）` } : x)) } : r
}
