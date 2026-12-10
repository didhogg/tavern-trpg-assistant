// P7-9 ①（驾驶员 12-10「就这么做」）：存完自制只重解析受影响的类。
// 依赖不手写：每类解析 / 算离线缓存时，小窗把作者实际经取数工具读过哪些类记下来（trace-commands.ts）。
// 下次解析时，某类「自己的原文 + 它读过的那些类的原文 + 官方资料版本 + 作者程序版本」都没变，就沿用上一版的结果。
// 记录放在现有派生表一行（brewdeps:<自制源>），不另造格式。
import { hashValue } from '../core/hash'
import type { LibraryView } from './revision'
import { commitOf, officialSourceOf, type SourceEntry } from './sources'

/** 解析方式本身改了（插件这边的解析命令改动会让结果不同）就加一，旧记录全部作废。 */
export const BREW_REUSE_FORMAT = 1

export const brewDepsKey = (sourceId: string): string => `brewdeps:${sourceId}`

export interface BrewPropRecord {
  /** 解析这类 + 算它的离线缓存时，作者读过的类别（含自己）。 */
  reads: string[]
  /** 上面这些原文 + 环境合起来的指纹；空字符串 = 不沿用（上次没算完整）。 */
  print: string
  count: number
  noHash: number
}
export interface BrewDeps { world: string; props: Record<string, BrewPropRecord> }

/** 官方资料版本 + 作者程序版本 + 记录格式：任一变了，全部重解析。 */
export async function brewWorld(source: SourceEntry, view: LibraryView): Promise<string> {
  const official = officialSourceOf(source.codeSet)
  return hashValue({ format: BREW_REUSE_FORMAT, author: commitOf(source), official: await view.officialState(official.id) })
}

/** 这一类此刻的指纹：自己的原文、读过的每一类的原文（类别 → 作者合并后原文的 sha256）。 */
export function propPrint(world: string, prop: string, reads: string[], prints: Record<string, string>): string {
  return hashValue({ world, own: prints[prop] ?? null, reads: [...new Set(reads)].sort().map((r) => [r, prints[r] ?? null]) })
}

export async function loadBrewDeps(view: LibraryView, sourceId: string): Promise<BrewDeps | null> {
  const v = (await view.derivedGet(brewDepsKey(sourceId)))?.value as BrewDeps | undefined
  return v && typeof v.world === 'string' && v.props && typeof v.props === 'object' ? v : null
}

/** 可以沿用的类：上次记过、指纹没变、上一版里确实有解析结果。 */
export function reusableProps(prev: BrewDeps | null, world: string, prints: Record<string, string>, stored: Set<string>): Set<string> {
  const out = new Set<string>()
  if (!prev || prev.world !== world) return out
  for (const [prop, rec] of Object.entries(prev.props)) {
    if (rec.print && stored.has(prop) && propPrint(world, prop, rec.reads, prints) === rec.print) out.add(prop)
  }
  return out
}
