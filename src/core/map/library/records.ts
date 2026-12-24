// 地图库的数据库记录（P8-L0 §1、§5）。
import Dexie from 'dexie'
import { isObject } from '../../saves/state'
import { refsOf, type Doc } from '../overlay'
import type { VersionLayer } from './layering'

/** 一个条目（场景 / 图层头 / 要素 / 笔记 / 笔记文件夹 / 来源记录 / 关联和挂接），按内容摘要存一份，各版本共用（补充第 4 条）。 */
export interface MapObjectRecord { hash: string; data: Doc }
/** 一个版本。第一个版本 = 原始版本：一张「由哪些条目组成」的完整清单；后面的版本只存覆盖层 layer（清单字段留空），读时盖到原始版本上（驾驶员 12-14）。
 *  id 建的时候定下来就不再变（原始版本 = 清单内容摘要；覆盖层版本 = 覆盖层内容摘要），之后被「覆盖」改写内容也不换 id，存档里的引用一直有效。seq 只是本机显示的「v 几」。 */
export interface MapVersionRecord {
  id: string
  map: string
  seq: number
  createdAt: number
  note: string
  /** 从哪个版本改来的（发布 / 存回）；第一版没有。 */
  parent?: string
  scene: string
  layers: { head: string; features: string[] }[]
  notes: string[]
  nfolders: string[]
  /** 来源记录（F3，第 14 版起；以前存的版本没有 = 空）。原件字节在资产库，记录里的 asset 地址让导出带上它们。 */
  sources?: string[]
  /** 这张图随身带的关联和笔记挂接（驾驶员 2026-12-25 加）：一个条目的内容摘要，有才写；以前存的版本没有这一格。覆盖层版本记在 layer 里，键 links。 */
  links?: string
  /** 覆盖层（不是原始版本时才有）。 */
  layer?: VersionLayer
  /** 最近一次被「覆盖」改写的时间（没改写过 = 没有）。 */
  editedAt?: number
}
/** 一个版本用到的全部条目（清理、打包、找回都从这里数，少数一样就会丢一样）。 */
export const hashesOf = (v: MapVersionRecord): string[] => [...(v.layer ? [] : [v.scene]), ...v.layers.flatMap((l) => [l.head, ...l.features]), ...v.notes, ...v.nfolders, ...(v.sources ?? []), ...(v.links ? [v.links] : []), ...(v.layer?.set.map(([, h]) => h) ?? [])]
/** 一张底本图。 */
export interface MapBaseRecord {
  map: string
  name: string
  /** 版本身份，从旧到新。 */
  versions: string[]
  /** 从列表隐藏（还有存档在用，不能真删）。 */
  hidden?: boolean
  /** 这张图带了哪些体系的内容（flags 里的体系编号，例 dnd5e）。 */
  systems?: string[]
  createdAt: number
  updatedAt: number
}
/** 地图库空间的草稿：形状和战役 map 段一样（refs 指向各底本最新版 + 修正 + 新建 + 库地图集文件夹）。 */
export interface MapWorkRecord { key: string; map: Doc; rev: number; updatedAt: number }

/** 写入钩子用：这次写入之后，这一行用了哪些版本（没动到地图引用 = undefined，不改索引）。 */
export function refsChange(mods: Record<string, unknown>, old: Record<string, unknown>, field: string): string[] | undefined {
  const versions = (map: unknown) => [...new Set(refsOf(map).map((r) => r.version))]
  if (field in mods) return versions(isObject(mods[field]) ? (mods[field] as Doc).map : undefined)
  const mapPath = `${field}.map`
  if (mapPath in mods) return versions(mods[mapPath])
  const prefix = `${mapPath}.refs`
  const keys = Object.keys(mods).filter((k) => k === prefix || k.startsWith(`${prefix}.`))
  if (!keys.length) return undefined
  // 只改了 refs 里的某几项（Dexie 按键路径给的改动）：只复制旧 refs 这一小段再套上改动
  const box: Record<string, unknown> = { refs: structuredClone(Dexie.getByKeyPath(old, prefix) ?? []) }
  for (const k of keys) Dexie.setByKeyPath(box, k.slice(mapPath.length + 1), mods[k])
  return versions(box)
}
