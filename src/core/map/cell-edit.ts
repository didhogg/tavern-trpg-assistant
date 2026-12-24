// 属性格子的编辑规则（P8-5D 返工 第三批）：右栏「全部属性」和数据表是同一份规则，写入口（stores/map.ts editCell）再把一道关。
//   · 作者编号、插件自己登记的结构字段（关联 / 链接 / 绑定库 / 笔记 / 图片 / 外观 / 原形状）不能当普通文字改；
//   · 没动过 ≠ 清空 ≠ 空值：失焦时文字和开始时一样 = 什么都不写（null 不会变成空字符串）；
//   · 类型不跟着输入走：数字的格子只收数字、真假的格子只收 true / false，填不对就说明白，不悄悄变成文字。
import { FEATURE_FLAG, FEATURE_STYLE_KEY } from './layers'
import { REL_FIELDS } from './relations'

/** 作者编号的常见列名（导入数据自带的身份列；改了会和原文件对不上）。 */
const IDENT = /^(id|_id|fid|ogc_fid|objectid|gid|uuid|key)$/i
/** 插件自己登记在要素上的结构字段：值是一组内容或指向别的东西，不是用户的普通文字。 */
const STRUCTURE = new Set<string>([...Object.values(REL_FIELDS), 'note', 'images', FEATURE_STYLE_KEY, FEATURE_FLAG])

/** 插件自己登记的那几格（关联、笔记、外观…），不是写在这个东西上的参数。 */
export const isStructureKey = (k: string): boolean => STRUCTURE.has(k)
export const isIdentKey = (k: string): boolean => IDENT.test(k)
/** 这个属性能不能当普通文字在格子里改；不能 = 原因（人话）。 */
export function cellLocked(key: string): string | null {
  if (IDENT.test(key)) return '编号不能改'
  if (STRUCTURE.has(key)) return '这是插件登记的关联 / 外观 / 笔记字段，请在对应的详情页里改'
  return null
}
export const isPlainCell = (v: unknown): v is string | number | boolean | null => v === null || ['string', 'number', 'boolean'].includes(typeof v)
/** 格子开始编辑时输入框里的文字。 */
export const cellStart = (v: unknown): string => (v === null || v === undefined ? '' : String(v))

export type CellEdit = { kind: 'same' } | { kind: 'set'; value: string | number | boolean } | { kind: 'bad'; why: string }
/** 失焦 / 回车时：原来的值 old + 输入框里的文字 text → 什么都不写 / 写这个值 / 填得不对。 */
export function cellEdit(old: unknown, text: string): CellEdit {
  if (text === cellStart(old)) return { kind: 'same' }
  if (typeof old === 'number') {
    if (text.trim() === '' || !Number.isFinite(Number(text))) return { kind: 'bad', why: '这一项是数字，请填数字' }
    return { kind: 'set', value: Number(text) }
  }
  if (typeof old === 'boolean') return /^(true|false)$/.test(text) ? { kind: 'set', value: text === 'true' } : { kind: 'bad', why: '这一项只能填 true 或 false' }
  return { kind: 'set', value: text }
}
