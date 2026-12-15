// 整张图内容目录 → 共用树的行（P8-F3 数据地基修复）：地图设置「文件与数据」和书架某一版的「数据」页同一份排法。
//   数据全来自 content/catalog.ts 的目录；这里只排版（按层级 / 按格式类别）和给每行挂目录说能做的操作。
import type { CatalogEntry, MapCatalog } from '../../../core/map/content/catalog'
import type { TreeNode } from '../tree/types'
import { formatOf } from '../import/import-tree'

const ROLE: Record<CatalogEntry['role'], string> = { base: '底图', player: '玩家版', data: '数据' }
/** 格式名：底图用底图登记表的名字；来源用读取器登记的名字；手画；存档里直接存的图层用它存着的种类名。 */
export function formatLabel(e: CatalogEntry): string {
  if (e.base?.label && !e.source) return e.base.label
  if (e.format === 'drawn') return '手画'
  if (!e.source && e.label) return e.label
  return formatOf(e.format, e.source?.entry ?? e.name)
}
function stateText(e: CatalogEntry): { meta: string; warn: string | null } {
  if (e.state === 'no-reader') return { meta: '暂不支持读取', warn: null }
  if (e.state === 'error') return { meta: '打开失败', warn: `文件打开失败：${e.error ?? ''}（原始文件已保留，没改动地图）` }
  if (e.state === 'needs-build') return { meta: '要重新读取', warn: '本机的临时读取数据不在了，点 [⋯] → 重新读取' }
  if (e.state === 'closed') return { meta: '还没读取', warn: null }
  const warn = e.parts.flatMap((p) => p.problems)[0] ?? null
  if (e.role !== 'data') return { meta: e.base && !e.base.active ? '不在显示' : '', warn }
  const counts = e.parts.map((p) => p.count)
  const known = counts.filter((n): n is number => typeof n === 'number')
  const total = known.reduce((a, b) => a + b, 0)
  const n = e.parts.length > 1 ? `${e.parts.length} 层 · ` : ''
  return { meta: `${n}${known.length < counts.length ? (known.length ? `至少 ${total} 项` : '数量未知') : `${total} 项`}`, warn }
}
const OP_LABEL = { table: '查看表格…', raster: '读取高度 / 数值…', download: '下载原始文件（.zip）', rebuild: '重新读取' } as const

/** 一行内容（readOnly：书架版本页只看不动，只留查看）。 */
export function entryNode(e: CatalogEntry, group: string, readOnly = false): TreeNode {
  const st = stateText(e)
  const parts: TreeNode[] = e.parts.length > 1 ? e.parts.map((p) => ({ id: `P|${group}|${e.key}|${p.key}`, kind: 'file' as const, name: p.name, meta: p.count == null ? '数量未知' : `${p.count} 项`, warn: p.problems[0] ?? null, children: [], menu: readOnly || !p.layer ? [] : [{ key: `table:${p.layer}`, label: OP_LABEL.table }] })) : []
  const deps: TreeNode[] = e.source?.deps.length ? [{ id: `D|${group}|${e.key}`, kind: 'group', name: `关联文件 ${e.source.deps.length} 个`, meta: e.source.deps.join('、'), muted: true, children: [] }] : []
  const one = e.parts.length === 1 ? e.parts[0]!.layer : null
  const menu = readOnly ? [] : [
    ...(e.ops.includes('table') && one ? [{ key: `table:${one}`, label: OP_LABEL.table }] : []),
    ...(e.ops.includes('raster') ? [{ key: 'raster', label: OP_LABEL.raster }] : []),
    ...(e.ops.includes('download') ? [{ key: 'download', label: OP_LABEL.download }] : []),
    ...(e.ops.includes('rebuild') ? [{ key: 'rebuild', label: OP_LABEL.rebuild }] : []),
  ]
  return { id: `E|${group}|${e.key}`, kind: 'file', name: e.name, meta: [ROLE[e.role], formatLabel(e), st.meta].filter(Boolean).join(' · '), warn: st.warn, children: [...deps, ...parts], menu, testid: 'map-files-row' }
}

/** 按层级：整张图共用的一组、每层一组（高的在上，目录已排好）；按类别：底图归「底图图片」（设计稿 P05 的分组名），数据按格式名分组。 */
export function catalogNodes(c: MapCatalog, view: 'level' | 'kind', opts: { readOnly?: boolean; levelMenu?: (level: string) => TreeNode['menu']; current?: string | null } = {}): TreeNode[] {
  if (view === 'kind') {
    const by = new Map<string, TreeNode[]>()
    for (const g of c.groups) for (const e of g.entries) { const k = e.role === 'data' ? formatLabel(e) : e.role === 'base' ? '底图图片' : ROLE[e.role]; by.set(k, [...(by.get(k) ?? []), entryNode(e, g.level ?? 'W', opts.readOnly)]) }
    return [...by.entries()].map(([k, kids]) => ({ id: `K|${k}`, kind: 'group' as const, name: k, meta: `${kids.length} 份`, children: kids }))
  }
  return c.groups.map((g): TreeNode => g.level === null
    ? { id: 'W', kind: 'group', name: '整张图共用', meta: `本图所有层级共用 · ${g.entries.length} 份`, children: g.entries.map((e) => entryNode(e, 'W', opts.readOnly)) }
    : { id: `L|${g.level}`, kind: 'level', name: g.name || '（没起名的层）', meta: g.entries.length ? `${g.entries.length} 份` : '这一层没有内容', current: opts.current === g.level, children: g.entries.map((e) => entryNode(e, g.level!, opts.readOnly)), menu: opts.levelMenu?.(g.level) ?? [] })
}

/** 树行编号 → 目录里那一行。 */
export function entryOf(c: MapCatalog, nodeId: string): CatalogEntry | null {
  const [k, group, key] = nodeId.split('|')
  if (k !== 'E' && k !== 'P') return null
  return c.groups.find((g) => (g.level ?? 'W') === group)?.entries.find((e) => e.key === key) ?? null
}
