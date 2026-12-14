// 一次导入的一组文件 → 拼成一张图要的东西（P8-F，执行文档 §4 A2 / A3）。不存任何东西，只读出预览。
//   每个文件先过导入登记表（import-registry.ts：loaders.gl 挑读取项）；
//   有互动地图包（tavern-map 包 / 备份、Fandom、MapGenie）→ 整组交 tavern-map/layer-source analyzeBundle（原样，同 UNIT 3）；
//   其余：图片 = 底图候选（同名 world file / .aux.xml 配上地理配准；SVG 自带的经纬范围也算），GIS = 数据表，.prj = 坐标系原文，
//   认不出的列进「跳过」（不报错，界面写明）。多张图片拼多楼层是 F-B 的事，这里只取一张当底图、其余列出来。
import { analyzeBundle, filesToBundle, zipToBundle, type LayerImportPreview, type LayerProgressReporter } from './tavern-map/layer-source'
import type { ParsedTable } from './tavern-map/overlay-read'
import { OVERLAY_FORMATS, TABLE_FORMATS } from './tavern-map/overlay-formats'
import { isImageFile } from './image-read'
import { isPackageMarker, loaderFor, MAP_FILE_LOADERS, stemOf, type FileRead, type ImportPreview } from './import-registry'
import type { Georef } from './georef'

export type DataAnalysis =
  | { kind: 'package'; preview: LayerImportPreview }
  | {
    kind: 'gis'
    tables: Array<{ table: ParsedTable; name: string }>
    /** 一起选进来的底图（georef = 配准，没有 = 普通图片）。 */
    base: { file: File; preview: ImportPreview } | null
    /** 认出了什么（给导入页「认出：…」一行）。 */
    recognized: string[]
    /** 没用上的文件和原因。 */
    skipped: Array<{ name: string; reason: string }>
    /** 数据表用的坐标系原文（.prj，按文件名配对；F-B 换算）。 */
    crs: Record<string, string>
  }

const ext = (name: string): string => name.split('.').pop()?.toLowerCase() ?? ''
const pathOf = (f: File): string => (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name
const GIS_EXT = new Set([...OVERLAY_FORMATS.flatMap((f) => f.extensions), ...TABLE_FORMATS.flatMap((f) => f.extensions)])
/** 选文件框收哪些（登记表里所有读取项的扩展名）。 */
export const DATA_ACCEPT = [...new Set([...MAP_FILE_LOADERS.flatMap((l) => l.extensions), ...GIS_EXT])].map((e) => `.${e}`).join(',')

/** 这些文件是不是「只有一张图片」（交给原来的图片导入）。 */
export const isSingleImage = (files: readonly File[]): boolean => files.length === 1 && isImageFile(files[0]!.name, files[0]!.type)

async function packagePreview(files: File[], onProgress?: LayerProgressReporter): Promise<DataAnalysis> {
  const zip = files.length === 1 && ext(files[0]!.name) === 'zip' ? files[0]! : null
  const bundle = zip ? await zipToBundle(zip, { onProgress }) : filesToBundle(files)
  return { kind: 'package', preview: await analyzeBundle(bundle, { onProgress }) }
}

/** 认一组文件。认不出任何能用的东西 = 抛错（界面显示原因）。 */
export async function analyzeFiles(files: File[], onProgress?: LayerProgressReporter): Promise<DataAnalysis> {
  if (!files.length) throw new Error('没有选文件')
  // ① 文件名就说明是 tavern-map 包（文件夹 / 备份）：整组交原读取器，不一个个读（包里可能有上千张瓦片）
  if (files.some((f) => isPackageMarker(pathOf(f)))) return packagePreview(files, onProgress)
  // ② 每个文件过登记表（JSON / zip 先读，碰到互动地图包就整组交原读取器）
  const order = [...files].sort((a, b) => Number(!['json', 'zip'].includes(ext(a.name))) - Number(!['json', 'zip'].includes(ext(b.name))))
  const reads: FileRead[] = []
  const skipped: Array<{ name: string; reason: string }> = []
  for (const f of order) {
    const l = await loaderFor(f)
    if (!l) { skipped.push({ name: pathOf(f), reason: '不认识的格式' }); continue }
    onProgress?.({ step: '读取文件', detail: f.name })
    try {
      const r = await l.read(f)
      if (r.kind === 'package') return packagePreview(files, onProgress)
      reads.push(r)
    } catch (e) { skipped.push({ name: pathOf(f), reason: e instanceof Error ? e.message : String(e) }) }
  }
  // ③ 拼：图片配上同名配准；数据表配上同名 .prj
  const sidecars = new Map<string, Georef>()
  const crs: Record<string, string> = {}
  for (const r of reads) {
    if (r.kind === 'world-file') sidecars.set(r.stem, r.georef)
    if (r.kind === 'prj') crs[r.stem] = r.text
  }
  const images = reads.filter((r): r is Extract<FileRead, { kind: 'image' }> => r.kind === 'image').map((r) => {
    const side = sidecars.get(stemOf(r.file.name))
    return side && !r.preview.georef ? { ...r, preview: { ...r.preview, georef: side } } : r
  })
  // 有配准的图片优先当底图；都没有 = 第一张
  const chosen = images.find((i) => i.preview.georef) ?? images[0] ?? null
  for (const i of images) if (i !== chosen) skipped.push({ name: pathOf(i.file), reason: '已有一张底图（多张图片拼多楼层在后续版本）' })
  for (const r of reads) if (r.kind === 'world-file' && !images.some((i) => stemOf(i.file.name) === r.stem)) skipped.push({ name: pathOf(r.file), reason: '没有同名的图片' })
  const tables = reads.flatMap((r) => (r.kind === 'tables' ? r.tables : []))
  if (!tables.some((t) => t.table.rows.length) && !chosen) throw new Error(skipped.length ? `没有能导入的内容：${skipped.map((s) => `${s.name}（${s.reason}）`).join('；')}` : '文件里没有数据')
  const recognized = [
    ...(chosen ? [`底图 ${chosen.file.name}${chosen.preview.georef ? '（带地理配准）' : ''}`] : []),
    ...(tables.length ? [`数据 ${tables.length} 张表`] : []),
    ...(Object.keys(crs).length ? [`坐标系说明 ${Object.keys(crs).length} 份`] : []),
  ]
  return { kind: 'gis', tables, base: chosen ? { file: chosen.file, preview: chosen.preview } : null, recognized, skipped, crs }
}
