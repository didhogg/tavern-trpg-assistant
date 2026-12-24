// 引用的三种样子：名字、卡片、整张（稿 §5.4.8，开发指令 §1.1、§1.2）。资料条目用作者的 statblock（卡片 = 作者的 collapsed），别的用 trpgCard。这里只有数据，不画。
type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export type CardLook = 'card' | 'full'
export const lookOfCard = (d: Row): CardLook => (d.type === 'statblock' ? (d.collapsed ? 'card' : 'full') : d.view === 'full' ? 'full' : 'card')
export function withLook(d: Row, look: CardLook): Row {
  if (d.type !== 'statblock') return { ...d, view: look }
  const { collapsed: _c, ...rest } = d
  return look === 'card' ? { ...rest, collapsed: true } : rest
}
/** 条目里的一格：几种写法用 | 隔开，取第一个有值的；路径里的数字是第几个。 */
export function fieldOf(item: unknown, path: string): string {
  for (const p of path.split('|')) {
    const v = p.split('.').reduce<unknown>((o, k) => (Array.isArray(o) ? o[Number(k)] : object(o) ? o[k] : undefined), item)
    if (typeof v === 'number' || (typeof v === 'string' && v)) return String(v)
  }
  return ''
}
export const cardRows = (item: unknown, fields: readonly { label: string; field: string }[] | undefined): Array<{ label: string; value: string }> =>
  (fields ?? []).map((f) => ({ label: f.label, value: fieldOf(item, f.field) })).filter((r) => r.value)
/** 地图上的东西：作者写在它身上的参数（本插件自己用的几格不算）。 */
export const paramRows = (props: unknown): Array<{ label: string; value: string }> =>
  object(props) ? Object.entries(props).filter(([k, v]) => !/^(_|trpg|name$|note$|icon$|style$)/i.test(k) && (typeof v === 'number' || (typeof v === 'string' && v.trim() && v.length <= 200))).map(([label, v]) => ({ label, value: String(v) })) : []
