// 来源归属（单元 3A §5.7）：这张图是由哪份来源整张建的、某一层某个对象算谁的、覆盖会换掉什么。只在这里回答。纯函数。
//   uses[].origin：root = 整张建出来的（只有它能被覆盖）；fragment = 拆出、搬出的部分；attachment = 额外挂上来的，不认领场景对象；
//   没写 = 早先的存档，身份未知：看、改照常，不给覆盖。
import { MAP_FLAG } from '../data'
import { useKeyOf, type SourceDoc } from '../sources/records'
import type { SourceUse } from '../sources/types'
import { parseSourceLayerId } from './views'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])

export const isVttReader = (reader: unknown): boolean => reader === 'fvtt' || reader === 'uvtt'

/** 这次要导入的是哪份原件：场景文件认场景编号（加包编号），UVTT 认原件哈希。 */
export type Origin = { kind: 'fvtt'; scene: string; pack?: string } | { kind: 'uvtt'; hashes: ReadonlySet<string> }

export const packOf = (d: SourceDoc): string | undefined => {
  const p = (d as { package?: { id?: unknown } }).package
  return typeof p?.id === 'string' && p.id ? p.id : undefined
}
export const entryHash = (d: SourceDoc): string | undefined => d.files.find((f) => f.path === d.entry)?.hash

/** 这条来源的这处用途，用的是不是同一份原件。 */
export function sameFile(o: Origin, d: SourceDoc, u: SourceUse): boolean {
  if (d.location?.kind === 'library' || d.reader !== o.kind) return false
  if (o.kind === 'uvtt') return o.hashes.has(entryHash(d) ?? '')
  return u.part === o.scene && !(o.pack && packOf(d) && packOf(d) !== o.pack)
}

/** 战役里用过这份原件的图，最近导入的在前。root = 整张建出来的；unknown = 早先存档、分不清。拆出来的和挂上来的都不算。 */
export function originScenes(o: Origin, sources: readonly SourceDoc[], scenes: ReadonlySet<string>): { root: string[]; unknown: string[] } {
  const root = new Set<string>(), unknown = new Set<string>()
  for (const d of [...sources].reverse()) for (const u of d.uses) {
    if (!u.scene || !scenes.has(u.scene) || !sameFile(o, d, u)) continue
    if (u.origin === 'root') root.add(u.scene)
    else if (!u.origin) unknown.add(u.scene)
  }
  return { root: [...root], unknown: [...unknown].filter((s) => !root.has(s)) }
}

/** 这张图上「整张建它」的那几条记录和用途。 */
export function rootUses(sources: readonly SourceDoc[], scene: string, o: Origin): Array<{ doc: SourceDoc; use: SourceUse }> {
  return sources.flatMap((doc) => doc.uses.flatMap((use) => (use.scene === scene && use.origin === 'root' && sameFile(o, doc, use) ? [{ doc, use }] : [])))
}

/** 原件里有什么。ids = null：原件物件没有编号（UVTT），按对象上记的原件位置认；levels = null：按这一层的底图是不是来自这份来源认。 */
export interface Original { ids: ReadonlySet<string> | null; levels: ReadonlySet<string> | null }

/**
 * 原件自己的楼层：先看有没有别的记录（拆出来的、别份整图的）挂在这一层，有就归那条记录；
 * 没有，再看层编号在不在原件里（UVTT：这一层的底图是不是来自这份来源）。都不是 = 用户自己的。
 */
export function ownLevels(map: Row, sources: readonly SourceDoc[], target: string, o: Origin, original: Original): Set<string> {
  const scene = rows(map.scenes).find((s) => s._id === target)
  const mine = rootUses(sources, target, o)
  const theirs = new Set(sources.filter((d) => isVttReader(d.reader)).flatMap((d) => d.uses.flatMap((u) => (u.scene === target && u.level && u.origin === 'fragment' ? [u.level] : []))))
  const based = new Set(mine.flatMap(({ use }) => (use.as === 'base' && use.level ? [use.level] : [])))
  return new Set(rows(scene?.levels).map((l) => String(l._id)).filter((id) => !theirs.has(id) && (original.levels ? original.levels.has(id) : based.has(id))))
}

const flagged = (x: Row): boolean => { const f = isRow(x.flags) ? x.flags[MAP_FLAG] : undefined; return isRow(f) && !!f.kept }
export const levelsOfObject = (x: Row): string[] => (Array.isArray(x.levels) ? x.levels.filter((l): l is string => typeof l === 'string') : typeof x.level === 'string' ? [x.level] : [])

/** 这一件是不是这份原件的：原件里有它，而且它在原件自己的楼层上（每层都有也算）。 */
export function fromOriginal(x: Row, original: Original, own: ReadonlySet<string>): boolean {
  if (!(original.ids ? original.ids.has(String(x._id)) : flagged(x))) return false
  const at = levelsOfObject(x)
  return !at.length || at.some((l) => own.has(l))
}

/**
 * 几条来源记录都记着场景里的同一件时，改动归谁：先按它所在的层；每层都有或跨层的归整图那条。
 * 还是分不清（早先的存档）就原样交回几条，调用处只读。
 */
export function ownerKeys(sources: unknown, keys: readonly string[], levels: readonly string[]): string[] {
  if (keys.length < 2 || !Array.isArray(sources)) return [...keys]
  // 同一条记录的几处用途：改的是同一份，任取一处
  if (new Set(keys.map((k) => parseSourceLayerId(k.slice(0, k.lastIndexOf('/')))?.source)).size === 1) return [keys[0]!]
  const useOfKey = (key: string): SourceUse | undefined => {
    const layer = key.slice(0, key.lastIndexOf('/')), p = parseSourceLayerId(layer)
    const doc = p ? (sources as SourceDoc[]).find((d) => d.id === p.source) : undefined
    return doc?.uses.find((u) => u.as === 'data' && useKeyOf(u) === p!.use)
  }
  const at = levels.length === 1 ? keys.filter((k) => useOfKey(k)?.level === levels[0]) : []
  if (at.length === 1) return at
  const root = keys.filter((k) => useOfKey(k)?.origin === 'root')
  return root.length === 1 ? root : [...keys]
}
