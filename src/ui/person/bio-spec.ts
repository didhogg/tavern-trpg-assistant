// 背景页的条目登记（驾驶员 12-08：整页改成一张声明表）。
// 官方传记特征（阵营 · 性别 · 年龄 · 身高 · 体重 · 眼睛 · 皮肤 · 头发 · 信仰）全是文字字段（dnd5e StringField，Tidy5e 也是纯文字框）；
// 这里只登记「哪几项不是普通文字」，其余一律普通文字——加新类型 = 在 FIELD_RULES 加一行，不再给每项写专用代码。
// 单位名来自官方登记（glossary.tables.weightUnits / movementUnits），不手写名单；写进人物的仍是一段文字（如 70 千克）。
import type { PersonSheet } from '../../stores/person'

export type FieldKind = 'text' | 'measure' | 'faith' | 'align'
export interface FieldRule { kind: FieldKind; /** measure：单位取官方登记表的哪一张。 */ units?: string }
export const FIELD_RULES: Record<string, FieldRule> = {
  'system.details.height': { kind: 'measure', units: 'movementUnits' },
  'system.details.weight': { kind: 'measure', units: 'weightUnits' },
  'system.details.faith': { kind: 'faith' },
  'system.details.alignment': { kind: 'align' },
}
export const ruleOf = (path: string): FieldRule => FIELD_RULES[path] ?? { kind: 'text' }

export interface UnitChoice { value: string; label: string }
export const unitChoices = (table: Record<string, unknown> | undefined): UnitChoice[] => Object.entries(table ?? {}).map(([value, label]) => ({ value, label: String(label) }))

/** 「70 千克」→ { num: '70', unit: 'kg' }；空 → 空；读不懂（5'10"、约七十）→ null，界面改用文字框原样保留。单位认官方名字或官方代号（kg / 千克）。 */
export function parseMeasure(text: string, units: UnitChoice[]): { num: string; unit: string } | null {
  const raw = text.trim()
  if (!raw) return { num: '', unit: '' }
  const m = /^(\d+(?:[.,]\d+)?)\s*(.*)$/u.exec(raw)
  if (!m) return null
  const rest = m[2].trim().toLowerCase()
  if (!rest) return { num: m[1], unit: '' }
  const hit = units.find((u) => u.label.toLowerCase() === rest || u.value.toLowerCase() === rest)
  return hit ? { num: m[1], unit: hit.value } : null
}
/** 数字 + 单位写成一段文字（只拼字，不换算）。 */
export function formatMeasure(num: string, unit: string, units: UnitChoice[]): string {
  const n = num.trim()
  if (!n) return ''
  const label = units.find((u) => u.value === unit)?.label
  return label ? `${n} ${label}` : n
}

/** 玩家自己加的条目：官方人物没有这些字段，存在人物自己的记录里（和总等级、分组名单同一个地方：flags.tavern-trpg）。 */
export const BIO_EXTRA_PATH = 'flags.tavern-trpg.bioExtra'
export interface BioExtra { id: string; title: string; text: string }
export function bioExtras(s: PersonSheet): BioExtra[] {
  const raw = s.flags?.['tavern-trpg']?.bioExtra
  if (!Array.isArray(raw)) return []
  return raw.flatMap((e: unknown) => {
    const x = e as Partial<BioExtra> | null
    return x && typeof x.id === 'string' && typeof x.title === 'string' ? [{ id: x.id, title: x.title, text: String(x.text ?? '') }] : []
  })
}
export const newExtraId = (): string => `e${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** 传记是官方的 HTML 字段：只有段落和换行 = 普通文字，编辑框直接写文字；带标题 / 列表 / 加粗 / 链接 = 有格式，编辑框里给原始格式代码，免得保存时压扁。 */
export const isPlainHtml = (html: string): boolean => !/<(?!\/?(?:p|br)\b)[a-z]/i.test(html) && !/&(?!nbsp;|lt;|gt;|amp;)\w+;/.test(html)
export const htmlToText = (html: string): string => html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim()
export const textToHtml = (text: string): string => text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')}</p>`).join('')
