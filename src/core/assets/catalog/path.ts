// 节点编号 ↔ 路径（types.ts 顶部有写法）。分类编号里没有 / ，所以用 / 分段安全。
export interface NodePath {
  use?: string
  unset?: boolean
  none?: boolean
  category?: string
  prop?: string
  /** 资料库的书：数据源编号 + 来源编号。 */
  book?: { set: string; source: string }
}

export function parseNode(id: string | null | undefined): NodePath {
  const out: NodePath = {}
  if (!id) return out
  for (const seg of id.split('/')) {
    if (seg === 'unset') out.unset = true
    else if (seg === 'none') out.none = true
    else if (seg.startsWith('u:')) out.use = seg.slice(2)
    else if (seg.startsWith('c:')) out.category = seg.slice(2)
    else if (seg.startsWith('p:')) out.prop = seg.slice(2)
    else if (seg.startsWith('b:')) { const [set, ...rest] = seg.slice(2).split('|'); out.book = { set: set ?? '', source: rest.join('|') } }
  }
  return out
}

export const nodeId = {
  use: (use: string): string => `u:${use}`,
  unset: 'unset',
  none: (use: string): string => `u:${use}/none`,
  category: (use: string, cat: string): string => `u:${use}/c:${cat}`,
  /** 资料库：条目类别 / 书（没有用途层）。 */
  prop: (prop: string): string => `p:${prop}`,
  book: (prop: string, set: string, source: string): string => `p:${prop}/b:${set}|${source}`,
}

/** 上一级的编号；根 = null。 */
export function parentOf(id: string): string | null {
  const i = id.lastIndexOf('/')
  return i < 0 ? null : id.slice(0, i)
}
