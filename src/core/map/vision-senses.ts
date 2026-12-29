// 一枚棋子有哪些感官（6C-2 §4）。纯函数。先后：用户在棋子上改过的 → 人物卡 / 怪物资料的结构化数值 → 普通视觉。
import type { SenseDefinition, TokenSense } from './vendor/atlas-lighting/app/types/senseTypes'

/** 一份感官结论。sightFt = 普通视觉看多远（尺）：不写 = 不限，0 = 没有（此范围外目盲）。 */
export interface Senses { senses: TokenSense[]; sightFt?: number; from: 'user' | 'sheet' | 'entry' | 'none' }

/** 资料库的怪物感官是一行行中文字（"黑暗视觉 60 尺"、"盲视30尺（此范围外视为目盲）"），没有结构化字段：照作者 Atlas parseSenses 的办法认名字和尺数。 */
export function parseSenseLines(lines: unknown, definitions: readonly SenseDefinition[]): { senses: TokenSense[]; sightFt?: number } {
  const senses: TokenSense[] = []
  let blind = false
  for (const line of Array.isArray(lines) ? lines : []) {
    if (typeof line !== 'string') continue
    for (const part of line.split(/[,，;；]/)) {
      const d = definitions.find((x) => part.includes(x.name))
      if (!d || senses.some((s) => s.id === d.id)) continue
      const n = /(\d+)\s*尺/.exec(part)
      senses.push({ id: d.id, ...(n ? { range: Number(n[1]) } : {}) })
      if (part.includes('目盲')) blind = true
    }
  }
  return { senses, ...(blind ? { sightFt: 0 } : {}) }
}

/** 人物卡引擎算好的 attributes.senses.ranges（尺）：键和体系感官编号的后半段一致。 */
export function sheetSenses(ranges: Readonly<Record<string, unknown>> | null | undefined, definitions: readonly SenseDefinition[]): TokenSense[] {
  return Object.entries(ranges ?? {}).flatMap(([key, v]) => {
    const d = definitions.find((x) => x.id === key || x.id.endsWith(`-${key}`))
    return d && typeof v === 'number' && v > 0 ? [{ id: d.id, range: v }] : []
  })
}

export function sensesFor(from: { user?: readonly TokenSense[] | undefined; sheet?: readonly TokenSense[] | undefined; entry?: { senses: TokenSense[]; sightFt?: number } | undefined }): Senses {
  if (from.user) return { senses: [...from.user], from: 'user' }
  if (from.sheet?.length) return { senses: [...from.sheet], from: 'sheet' }
  if (from.entry?.senses.length) return { senses: [...from.entry.senses], ...(from.entry.sightFt !== undefined ? { sightFt: from.entry.sightFt } : {}), from: 'entry' }
  return { senses: [], from: 'none' }
}
