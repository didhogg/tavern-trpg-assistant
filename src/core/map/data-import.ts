// 数据导入：认文件 → 交给现成读取器（P8 UNIT 3，执行文档 §3）。不存任何东西，只读出预览。
//   tavern-map 包 / Fandom / MapGenie（文件夹、zip、json）→ tavern-map/layer-source analyzeBundle（原样）
//   GIS 文件（GeoJSON / TopoJSON / KML / KMZ / GPX / Shapefile zip / FlatGeobuf / CSV）→ tavern-map/overlay-read readOverlayParts（原样）
// 一个 .json 既可能是 Fandom / MapGenie 数据，也可能是 GeoJSON：按内容认（tavern-map detectPackageJsonKind）。
import { analyzeBundle, filesToBundle, zipToBundle, type LayerImportPreview, type LayerProgressReporter } from './tavern-map/layer-source'
import { detectPackageJsonKind } from './tavern-map/layer-import'
import { OVERLAY_FORMATS, TABLE_FORMATS, zippedFormat } from './tavern-map/overlay-formats'
import { readOverlayParts, type ParsedTable } from './tavern-map/overlay-read'
import { unzipSync } from 'fflate'
import { isImageFile } from './image-read'

export type DataAnalysis =
  | { kind: 'package'; preview: LayerImportPreview }
  | { kind: 'gis'; tables: Array<{ table: ParsedTable; name: string }> }

const ext = (name: string): string => name.split('.').pop()?.toLowerCase() ?? ''
const base = (name: string): string => name.replace(/\.[^.]+$/, '') || name
const GIS_EXT = new Set([...OVERLAY_FORMATS.flatMap((f) => f.extensions), ...TABLE_FORMATS.flatMap((f) => f.extensions)])
/** 选文件框收哪些（图片 + 包 + GIS）。 */
export const DATA_ACCEPT = [...new Set(['zip', 'json', ...GIS_EXT])].map((e) => `.${e}`).join(',')

async function isPackageJson(file: File): Promise<boolean> {
  try { return detectPackageJsonKind(JSON.parse(await file.text())) !== 'unknown' } catch (e) { void e; return false }
}
/** zip 里是不是一份打包的 GIS 文件（例：Shapefile 四件套、KMZ）：只看文件名单，不解压内容。 */
async function isGisZip(file: File): Promise<boolean> {
  const names: string[] = []
  unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: (f) => { names.push(f.name); return false } })
  return !!zippedFormat(names)
}

/** 这些文件是不是「只有一张图片」（交给原来的图片导入）。 */
export const isSingleImage = (files: readonly File[]): boolean => files.length === 1 && isImageFile(files[0]!.name, files[0]!.type)

/** 认文件：GIS 文件逐个读成表；其余当地图包交给 tavern-map。认不出 = 抛错（界面显示原因）。 */
export async function analyzeFiles(files: File[], onProgress?: LayerProgressReporter): Promise<DataAnalysis> {
  if (!files.length) throw new Error('没有选文件')
  const gis: File[] = []
  let packageLike = files.length > 1 && files.some((f) => (f as File & { webkitRelativePath?: string }).webkitRelativePath)
  if (!packageLike) {
    for (const f of files) {
      const e = ext(f.name)
      if (e === 'json' ? !(await isPackageJson(f)) : e === 'zip' ? await isGisZip(f) : GIS_EXT.has(e)) gis.push(f)
      else { packageLike = true; break }
    }
  }
  if (!packageLike && gis.length) {
    const tables: Array<{ table: ParsedTable; name: string }> = []
    for (const f of gis) {
      onProgress?.({ step: '读取文件', detail: f.name })
      for (const table of await readOverlayParts(f, f.name)) tables.push({ table, name: table.part ? `${base(f.name)} · ${table.part}` : base(f.name) })
    }
    if (!tables.some((t) => t.table.rows.length)) throw new Error('文件里没有数据')
    return { kind: 'gis', tables }
  }
  const zip = files.length === 1 && ext(files[0]!.name) === 'zip' ? files[0]! : null
  const bundle = zip ? await zipToBundle(zip, { onProgress }) : filesToBundle(files)
  return { kind: 'package', preview: await analyzeBundle(bundle, { onProgress }) }
}
