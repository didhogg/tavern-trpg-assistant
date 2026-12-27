// Foundry 的宏链接（笔记里的「Level 3-G」）：宏不执行。作者的宏按链接文字找同名场景，这里照做，只在这篇笔记自己那个模组包导进来的图里找。
import { MAP_FLAG } from './data'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const packOf = (doc: unknown): string => { const mine = isRow(doc) && isRow(doc.flags) ? doc.flags[MAP_FLAG] : undefined, pack = isRow(mine) ? mine.pack : undefined; return isRow(pack) && typeof pack.id === 'string' ? pack.id : '' }

/** 这段 Foundry 原文指的是不是宏。 */
export const isMacroSource = (source: string): boolean => /\bMacro[.[]/.test(source)

/** 同一个包里、名字整个相等（去头尾空格、不分大小写）的图。笔记没有包标记 = 不找。 */
export function scenesForMacro(map: { journal?: unknown; scenes?: unknown }, note: string, label: string): string[] {
  const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])
  const pack = packOf(rows(map.journal).find((j) => j._id === note)), name = label.trim().toLowerCase()
  return pack && name ? rows(map.scenes).filter((s) => packOf(s) === pack && String(s.name ?? '').trim().toLowerCase() === name).map((s) => String(s._id)) : []
}

/** 没跳成时说的话；只有一张图就不说。 */
export const macroSaid = (label: string, found: number): string => (found > 1 ? `有几张图都叫「${label}」，请在左栏里选` : `这是 Foundry 的宏，这里没有叫「${label}」的图`)
