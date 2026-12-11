// 随机表掷骰结果的文字（资料页结果框、写进酒馆的注释、给 AI 的「本次骰出」共用；P7-12 从 ui/libview/table-roll.ts 挪来，界面和 AI 都用）。
import type { TableRollResult } from './runtime/frame/table-roll-commands'
import { splitInline, tagLabel } from './inline-text'

export const tableName = (table: Record<string, unknown>): string => plainOf(table.caption) || plainOf(table.name)
export const resultTitle = (name: string): string => name ? `【随机表 · ${name}】` : '【随机表】'

/** 作者单元格（字符串 / 嵌套对象 / {type:'cell', entry}）里的纯文字：{@标签} 去成显示文字。 */
export function plainOf(x: unknown): string {
  if (typeof x === 'string') return splitInline(x).map((s) => (s.kind === 'text' ? s.text : s.tag === 'hr' ? '' : tagLabel(s.content))).join('').replace(/\s+/g, ' ').trim()
  if (typeof x === 'number') return String(x)
  if (Array.isArray(x)) return x.map(plainOf).filter(Boolean).join(' · ')
  if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>
    if ('entry' in o) return plainOf(o.entry)
    if ('entries' in o) return plainOf(o.entries)
    if (o.type === 'image') return plainOf(o.title)
    if (o.type === 'gallery') return plainOf(o.images)
    if ('roll' in o) return ''
    return Object.values(o).map(plainOf).filter(Boolean).join(' ')
  }
  return ''
}

/** 一次掷骰的结果文字：「掷出 5：结果文字」；名字生成器表每列一段；行内骰子接在后面。 */
export function resultText(r: Extract<TableRollResult, { status: 'complete' }>, name?: string): string {
  const cols = r.rolls.map((c) => `${c.label ? `${c.label}：` : ''}${c.rowIndex === null ? '（没有对应的行）' : plainOf(c.cells) || '（空）'}`)
  const head = r.rolls.length === 1 ? `掷出 ${r.rolls[0].total}` : '掷出'
  const inline = r.inline.map((i) => `${i.text} = ${i.total}`)
  return `${name === undefined ? '' : resultTitle(name)}${head}：${cols.join('；')}${inline.length ? `（${inline.join('，')}）` : ''}`
}

