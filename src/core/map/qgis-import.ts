// QGIS 工程 + 它引用的数据文件 → 导入用的数据表（P8-F B4）：每层 = 工程里那一层（名字、分组、勾选、配色照工程），
//   数据按工程的数据源取：GeoPackage 表 + subset 条件交 SQLite 原样执行（QGIS 自己就是这样取的）；别的文件（GeoJSON / shapefile 等）整份取，有 subset 的写明没套用。
import type { ParsedTable } from './tavern-map/overlay-read'
import type { LayerFields, LayerKind, LayerSource, LayerStyle } from './layers'
import type { QgisExclusive, QgisProject } from './qgis'

/** 工程给导入预览的默认值（用户在预览里还能改种类 / 名字列 / 分类列）。 */
export interface TableHint { kind?: LayerKind; fields?: LayerFields; style?: LayerStyle; source?: LayerSource; visible?: boolean }
export interface QgisTables {
  tables: Array<{ table: ParsedTable; name: string; crs?: string; hint: TableHint }>
  exclusive: QgisExclusive[]
  skipped: Array<{ name: string; reason: string }>
}

const baseOf = (p: string): string => (p.split(/[\\/]/).pop() ?? p).toLowerCase()
/** 工程引用的文件名（小写，不带路径）：一起选进来的同名文件就交给工程读，不再单独读一遍。 */
export const qgisFilesOf = (p: QgisProject): Set<string> => new Set(p.layers.map((l) => baseOf(l.path)))

/** 工程每层 → 数据表。files = 一起选进来、被工程引用的文件（按文件名）；other = 已经由登记表读好的别的数据表（按文件名）。 */
export async function qgisTables(p: QgisProject, files: Map<string, File>, other: Map<string, Array<{ table: ParsedTable; crs?: string }>>): Promise<QgisTables> {
  const skipped = [...p.skipped]
  const out: QgisTables['tables'] = []
  const { featuresTable } = await import('./tavern-map/overlay-read')
  const { readGeoPackageLayers } = await import('./vendor/loaders-geopackage/parse-geopackage')
  // GeoPackage：同一个文件的各层一次打开读完
  const byFile = new Map<string, typeof p.layers>()
  for (const l of p.layers) { const k = baseOf(l.path); byFile.set(k, [...(byFile.get(k) ?? []), l]) }
  const read = new Map<string, { table: ParsedTable; crs?: string } | null>()
  for (const [k, ls] of byFile) {
    const f = files.get(k)
    if (!f || !/\.gpkg$/i.test(k)) continue
    const got = await readGeoPackageLayers(await f.arrayBuffer(), ls.map((l) => ({ table: l.table ?? '', ...(l.subset ? { where: l.subset } : {}) })))
    ls.forEach((l, i) => {
      const t = got[i]
      read.set(l.id, t ? { table: featuresTable(t.features as never, { format: 'geopackage', part: l.table }), ...(t.schema?.metadata?.crs ? { crs: t.schema.metadata.crs } : {}) } : null)
    })
  }
  for (const l of p.layers) {
    const k = baseOf(l.path)
    let got = read.get(l.id)
    if (got === undefined) {
      const tables = other.get(k)
      if (!tables) { skipped.push({ name: l.name, reason: `工程引用的 ${l.path} 没一起选进来` }); continue }
      const t = l.table ? tables.find((x) => x.table.part === l.table) ?? tables[0] : tables[0]
      got = t ?? null
      if (got && l.subset) skipped.push({ name: l.name, reason: `筛选条件（${l.subset}）只对 GeoPackage 执行，这层整份导入` })
    }
    if (!got) { skipped.push({ name: l.name, reason: `${l.path} 里没有表 ${l.table ?? ''}` }); continue }
    out.push({
      table: got.table, name: l.name, ...(got.crs ? { crs: got.crs } : {}),
      hint: { ...(l.kind ? { kind: l.kind } : {}), fields: l.fields, style: l.style, source: { kind: 'qgis', key: l.id, label: [...l.group, l.name].join(' / ') }, visible: l.checked },
    })
  }
  return { tables: out, exclusive: p.exclusive, skipped }
}

/**
 * 导入后按工程设好的显示：工程里没勾的层先藏起来；每个互斥组的每个选项 = 一个镜片（开局显示上，开这个选项、藏同组别的选项）。
 * drafts / layerIds 同序（store.addLayers 交回的编号）；镜片名「组名：选项名」。
 */
export function qgisView(drafts: ReadonlyArray<{ source?: LayerSource }>, layerIds: readonly string[], visible: ReadonlyMap<string, boolean>, exclusive: readonly QgisExclusive[]): { hidden: string[]; lenses: Array<{ name: string; hidden: string[] }> } {
  const ours = new Map<string, string>()
  drafts.forEach((d, i) => { if (d.source?.kind === 'qgis' && layerIds[i]) ours.set(d.source.key, layerIds[i]!) })
  const hidden = [...ours].filter(([q]) => visible.get(q) === false).map(([, id]) => id)
  // 镜片 = 工程开局的显示，再按这个选项换：同组别的选项藏起来，这个选项的层都打开
  const idsOf = (qs: readonly string[]) => qs.flatMap((q) => (ours.has(q) ? [ours.get(q)!] : []))
  const lenses = exclusive.flatMap((g) => g.options.map((o) => {
    const mine = new Set(idsOf(o.layers))
    const others = idsOf(g.options.filter((x) => x !== o).flatMap((x) => x.layers))
    return { name: `${g.name}：${o.name}`, hidden: [...new Set([...hidden, ...others])].filter((id) => !mine.has(id)) }
  }))
  return { hidden, lenses }
}
