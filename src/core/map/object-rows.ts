// 【详情】里一行一行的参数（稿 §5.1.7）：写在这个东西上的全部列出来，一项里还有一组的摊开成几行；附属资料里说同一个东西的，一份一组。只算，不写。
import { cellEdit, cellLocked, cellStart, isPlainCell, isStructureKey, type CellEdit } from './cell-edit'
import type { MapFeature, MapLayer } from './layers'
import { flattenFields } from './sources/readers/name-column'

export interface AttrRow {
  /** 显示的名字，嵌套的用下划线连（openingTimes_openHour），照原件一字不改。 */
  key: string
  /** 从外到里在哪一格；改、回到原来都按最外面那一格。 */
  path: string[]
  value: unknown; text: string
  blank: boolean; edited: boolean
  /** 不能在这里改的原因。 */
  locked?: string
}
export interface ExtraGroup { /** 是挂着的第几份资料。 */ at: number; /** 那张表的名字；重了的带上文件名。 */ label: string; file: string; rows: Array<{ key: string; text: string; /** 图形自己也有这一项，但值不一样。 */ differs: boolean }> }
/** 插件自己记的（显示名、属于哪几个图形、外观的档位）：不是写在它身上的参数。 */
const INNER = /^_(label|parts|path|drawnName|iconUrl|style|text)$/
const at = (v: unknown, path: readonly string[]): unknown => path.reduce<unknown>((x, k) => (x && typeof x === 'object' ? (x as Record<string, unknown>)[k] : undefined), v)
const isBlank = (v: unknown): boolean => v === null || v === undefined || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Object.keys(v as object).length)
export const attrText = (v: unknown): string => (isBlank(v) ? '' : Array.isArray(v) && v.every(isPlainCell) ? v.map(String).join('、') : typeof v === 'object' ? JSON.stringify(v) : typeof v === 'boolean' ? (v ? '是' : '否') : String(v))

/** 格子里开始的字。真假写“是 / 否”，和显示的一样。 */
export const attrStart = (v: unknown): string => (typeof v === 'boolean' ? (v ? '是' : '否') : cellStart(v))
/** 填的字 → 不用写、写这个值、填得不对。规则和数据表同一份，多认“是 / 否”。 */
export function attrEdit(old: unknown, text: string): CellEdit {
  if (typeof old !== 'boolean') return cellEdit(old, text)
  const t = { 是: 'true', 否: 'false' }[text.trim()] ?? text.trim()
  return t === String(old) ? { kind: 'same' } : t === 'true' || t === 'false' ? { kind: 'set', value: t === 'true' } : { kind: 'bad', why: '这一项只能填 是 或 否' }
}

/** 值一样不一样：对象不管先后，数组管。 */
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false
  const x = a as Record<string, unknown>, y = b as Record<string, unknown>, k = Object.keys(x)
  return k.length === Object.keys(y).length && k.every((n) => Object.hasOwn(y, n) && same(x[n], y[n]))
}
/** 名字、类型在上面改，这里不再列。改没改过，一处一处和原件比：同一项里改了一处，别的几行不算。 */
export function attrRows(layer: Pick<MapLayer, 'fields'>, f: Pick<MapFeature, 'properties' | 'authorNote' | 'was'>): AttrRow[] {
  const own = Object.fromEntries(Object.entries(f.properties).filter(([k]) => k !== layer.fields.name && k !== layer.fields.category && !k.startsWith('-=') && !INNER.test(k) && !isStructureKey(k)))
  const { fields, nested } = flattenFields([own])
  const rows = fields.map((key): AttrRow => {
    const path = nested.get(key) ?? [key], value = at(own, path), top = path[0]!, locked = cellLocked(top) ?? (isPlainCell(value) || value === undefined ? null : '这一项里是一组内容，不能在这里改')
    return { key, path, value, text: attrText(value), blank: isBlank(value), edited: !!f.was && !same(at(f.was, path), value), ...(locked ? { locked } : {}) }
  })
  if (f.authorNote !== undefined) rows.push({ key: 'note', path: ['note'], value: f.authorNote, text: attrText(f.authorNote), blank: isBlank(f.authorNote), edited: false, locked: '这一格和笔记用的是同一格，不能在这里改' })
  return rows
}
/**
 * 一处写成 value（undefined = 去掉这一处）以后，最外面那一格该怎么存：嵌套的整格写回去，只有这一处不同。
 * 写完和原件里那一格一模一样 = null，把这一格的改动整个去掉，存档里不留空壳。
 */
export function attrPatch(f: Pick<MapFeature, 'properties' | 'was'>, path: readonly string[], value: unknown): { prop: string; value: unknown } | null {
  const top = path[0]!, was = f.was ?? f.properties
  let next = value
  if (path.length > 1) {
    next = JSON.parse(JSON.stringify(f.properties[top] ?? {})) as Record<string, unknown>
    const box = path.slice(1, -1).reduce<Record<string, unknown>>((x, k) => x[k] as Record<string, unknown>, next as Record<string, unknown>)
    if (value === undefined) delete box[path.at(-1)!]; else box[path.at(-1)!] = value
  }
  return same(next, was[top]) ? null : { prop: top, value: next }
}
/** 一处回到原件里的值；同一项里改过的别处不动。 */
export const attrBack = (f: Pick<MapFeature, 'properties' | 'was'>, path: readonly string[]): { prop: string; value: unknown } | null => attrPatch(f, path, at(f.was, path))
/** 附属资料：一份一组，空着的不列。 */
export function extraGroups(f: Pick<MapFeature, 'extra' | 'properties'>): ExtraGroup[] {
  const l = (f.extra ?? []).map((x, at0) => {
    const { fields, nested } = flattenFields([x.value])
    return { at: at0, name: x.list || x.file, file: x.file, rows: fields.flatMap((key) => {
      const v = at(x.value, nested.get(key) ?? [key]), own = f.properties[key]
      return isBlank(v) ? [] : [{ key, text: attrText(v), differs: own !== undefined && !isBlank(own) && attrText(own) !== attrText(v) }]
    }) }
  }).filter((g) => g.rows.length)
  return l.map(({ name, ...g }) => ({ ...g, label: l.filter((x) => x.name === name).length > 1 && g.file !== name ? `${name} · ${g.file}` : name }))
}
/** 位置那一格填的字 → 两个数；逗号、顿号、空格都行。填不出 = null。 */
export function readXY(s: string): [number, number] | null {
  const l = s.trim().split(/[\s,，、]+/).filter(Boolean).map(Number)
  return l.length === 2 && l.every(Number.isFinite) ? [l[0]!, l[1]!] : null
}
