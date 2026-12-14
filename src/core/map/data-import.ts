// 一次导入的一组文件 → 拼成一张图要的东西（P8-F，执行文档 §4 A2 / A3）。不存任何东西，只读出预览。
//   每个文件先过导入登记表（import-registry.ts：loaders.gl 挑读取项）；
//   有互动地图包（tavern-map 包 / 备份、Fandom、MapGenie）→ 整组交 tavern-map/layer-source analyzeBundle（原样，同 UNIT 3）；
//   其余：图片 = 底图候选（同名 world file / .aux.xml 配上地理配准；SVG 自带的经纬范围也算），GIS = 数据表，.prj = 坐标系原文，
//   认不出的列进「跳过」（不报错，界面写明）。
//   F-B：多张图片（含 PDF 每页）= 一张图多层楼（atlas 认楼层名，日 / 夜同高）；瓦片包（MBTiles / PMTiles）= 网墨卡托瓦片底图；QGIS 工程按工程拼。
import { analyzeBundle, filesToBundle, zipToBundle, type LayerImportPreview, type LayerProgressReporter } from './tavern-map/layer-source'
import type { ParsedTable } from './tavern-map/overlay-read'
import { OVERLAY_FORMATS, TABLE_FORMATS } from './tavern-map/overlay-formats'
import { isImageFile } from './image-read'
import { isPackageMarker, loaderFor, MAP_FILE_LOADERS, stemOf, type FileRead, type ImportPreview } from './import-registry'
import type { Georef } from './georef'
import { imageFloorsScene, uvttScene, type SceneDraft } from './uvtt-scene'
import type { TileArchive } from './tile-archives'
import { toLngLat } from './crs'
import { qgisFilesOf, qgisTables, type TableHint } from './qgis-import'
import type { QgisExclusive } from './qgis'

export type DataAnalysis =
  | { kind: 'package'; preview: LayerImportPreview }
  /** VTT 场景（UVTT 一组 = 一张图多层楼；FVTT 场景 JSON 一个一张）：建成官方场景。 */
  | { kind: 'scene'; scenes: SceneDraft[]; recognized: string[]; skipped: Array<{ name: string; reason: string }> }
  | {
    kind: 'gis'
    tables: Array<{ table: ParsedTable; name: string; crs?: string; hint?: TableHint }>
    /** 一起选进来的底图（georef = 配准，没有 = 普通图片）。 */
    base: { file: File; preview: ImportPreview } | null
    /** 认出了什么（给导入页「认出：…」一行）。 */
    recognized: string[]
    /** 没用上的文件和原因。 */
    skipped: Array<{ name: string; reason: string }>
    /** 数据表用的坐标系原文（.prj，按文件名配对；F-B 换算）。 */
    crs: Record<string, string>
    /** 一起选进来的 QGIS 工程（原文件存进资产库；互斥组 → 镜片）。 */
    qgis?: { file: File; exclusive: QgisExclusive[] }
    /** 几张图片 = 几层楼：整张图照这份草稿建（数据再放上去）。 */
    floors?: SceneDraft
    /** 瓦片包当底图（网墨卡托）。 */
    tiles?: TileArchive
  }

const ext = (name: string): string => name.split('.').pop()?.toLowerCase() ?? ''
const pathOf = (f: File): string => (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name
const GIS_EXT = new Set([...OVERLAY_FORMATS.flatMap((f) => f.extensions), ...TABLE_FORMATS.flatMap((f) => f.extensions)])
/** 选文件框收哪些（登记表里所有读取项的扩展名）。 */
export const DATA_ACCEPT = [...new Set([...MAP_FILE_LOADERS.flatMap((l) => l.extensions), ...GIS_EXT])].map((e) => `.${e}`).join(',')

/** 导入页「认得：」一行：登记表里每个读取项的名字（GIS 那项换成它认的各格式名），加上 tavern-map 包（按文件夹 / 包标记认，不在登记表里）。 */
export const KNOWN_FORMATS: string = ['tavern-map 包（.zip 或文件夹）', ...MAP_FILE_LOADERS.flatMap((l) => (l.id === 'gis' ? [...OVERLAY_FORMATS, ...TABLE_FORMATS].map((f) => f.name).filter((n) => n !== 'GeoJSON') : [l.label]))].join(' · ')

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
  // QGIS 工程最先读（它引用的数据文件交工程按数据源读），再 JSON / zip（可能是互动地图包）
  const rank = (f: File): number => (['qgs', 'qgz'].includes(ext(f.name)) ? 0 : ['json', 'zip'].includes(ext(f.name)) ? 1 : 2)
  const order = [...files].sort((a, b) => rank(a) - rank(b))
  const byQgis = new Map<string, File>()
  let wanted = new Set<string>()
  const reads: FileRead[] = []
  const skipped: Array<{ name: string; reason: string }> = []
  for (const f of order) {
    if (wanted.has(lower(f.name)) && /\.gpkg$/i.test(f.name)) { byQgis.set(lower(f.name), f); continue }
    const l = await loaderFor(f)
    if (!l) { skipped.push({ name: pathOf(f), reason: '不认识的格式' }); continue }
    onProgress?.({ step: '读取文件', detail: f.name })
    try {
      const r = await l.read(f)
      if (r.kind === 'package') return packagePreview(files, onProgress)
      if (r.kind === 'qgis') wanted = new Set([...wanted, ...qgisFilesOf(r.project)])
      reads.push(r)
    } catch (e) { skipped.push({ name: pathOf(f), reason: e instanceof Error ? e.message : String(e) }) }
  }
  // ③ 有 VTT 场景：整组拼成场景（UVTT 几份 = 几层楼；FVTT 场景的底图按文件名配上一起选进来的图片）
  if (reads.some((r) => r.kind === 'uvtt' || r.kind === 'fvtt-scene')) return sceneAnalysis(reads, skipped)
  // ④ 拼：图片配上同名配准；数据表配上同名 .prj
  const sidecars = new Map<string, Georef>()
  const crs: Record<string, string> = {}
  for (const r of reads) {
    if (r.kind === 'world-file') sidecars.set(r.stem, r.georef)
    if (r.kind === 'prj') crs[r.stem] = r.text
  }
  const archives = reads.filter((r): r is Extract<FileRead, { kind: 'tile-archive' }> => r.kind === 'tile-archive')
  const archive = archives[0] ?? null
  for (const a of archives.slice(1)) skipped.push({ name: pathOf(a.file), reason: '已有一个瓦片包当底图' })
  const pictures: Array<{ file: File; preview: ImportPreview }> = reads.flatMap((r) => (r.kind === 'image' ? [r] : r.kind === 'pages' ? r.pages : []))
  const images = pictures.map((r) => {
    const side = sidecars.get(stemOf(r.file.name))
    return side && !r.preview.georef ? { ...r, preview: { ...r.preview, georef: side } } : r
  })
  // 有瓦片包：瓦片当底图，图片不用；否则有配准的图片优先当底图（对齐用），几张图片 = 几层楼
  if (archive) for (const i of images) skipped.push({ name: pathOf(i.file), reason: '已有瓦片包当底图' })
  const usable = archive ? [] : images
  const chosen = usable.find((i) => i.preview.georef) ?? usable[0] ?? null
  const floors = usable.length > 1
    ? imageFloorsScene(await Promise.all(usable.map(async (i) => ({ fileName: i.file.name, bytes: new Uint8Array(await i.file.arrayBuffer()), type: i.preview.type, width: i.preview.width, height: i.preview.height, ...(i.preview.georef ? { georef: { ...i.preview.georef } } : {}) }))))
    : null
  if (floors) skipped.push(...floors.notes.map((n) => ({ name: floors.name, reason: n })))
  for (const r of reads) if (r.kind === 'world-file' && !images.some((i) => stemOf(i.file.name) === r.stem)) skipped.push({ name: pathOf(r.file), reason: '没有同名的图片' })
  // 坐标系：表自带的（GeoPackage）优先，其次同名 .prj（shapefile zip 里的 .prj 由 shpjs 自己换过，不再换）；统一交 crs.ts 换成经纬度
  const notes: string[] = []
  const tables: Array<{ table: ParsedTable; name: string; crs?: string; hint?: TableHint }> = []
  const raw: Array<{ table: ParsedTable; name: string; crs?: string; hint?: TableHint }> = []
  // QGIS 工程：按工程的图层树出表（别的文件里被工程引用的不再单独成层）
  const project = reads.find((r): r is Extract<FileRead, { kind: 'qgis' }> => r.kind === 'qgis')
  const usedByQgis = new Set<string>()
  if (project) {
    const other = new Map<string, Array<{ table: ParsedTable; crs?: string }>>()
    for (const r of reads) if (r.kind === 'tables' && wanted.has(lower(r.file.name))) { other.set(lower(r.file.name), r.tables); usedByQgis.add(lower(r.file.name)) }
    onProgress?.({ step: '按 QGIS 工程读图层', detail: project.file.name })
    const q = await qgisTables(project.project, byQgis, other)
    raw.push(...q.tables)
    skipped.push(...q.skipped)
    for (const r of reads) if (r.kind === 'qgis' && r !== project) skipped.push({ name: pathOf(r.file), reason: '一次只按一份 QGIS 工程拼' })
  }
  for (const t of raw) {
    const { table, note } = await toLngLat(t.table, t.crs)
    if (note && !notes.includes(note)) notes.push(note)
    tables.push({ ...t, table })
  }
  for (const r of reads) {
    if (r.kind !== 'tables' || usedByQgis.has(lower(r.file.name))) continue
    const side = ['zip', 'shp'].includes(ext(r.file.name)) ? undefined : crs[stemOf(r.file.name)]
    for (const t of r.tables) {
      const def = t.crs ?? side
      const { table, note } = await toLngLat(t.table, def)
      if (note && !notes.includes(note)) notes.push(note)
      tables.push({ ...t, table })
    }
  }
  if (!tables.some((t) => t.table.rows.length) && !chosen && !archive) throw new Error(skipped.length ? `没有能导入的内容：${skipped.map((s) => `${s.name}（${s.reason}）`).join('；')}` : '文件里没有数据')
  const recognized = [
    ...(project ? [`QGIS 工程 ${project.file.name}（${project.project.layers.length} 层、互斥组 ${project.project.exclusive.length}）`] : []),
    ...(archive ? [`瓦片底图 ${archive.file.name}（${Object.keys(archive.archive.files).length} 张，缩放 ${archive.archive.tiles.minZoom}–${archive.archive.tiles.maxZoom}）`] : []),
    ...(floors ? [`${floors.counts.levels} 层楼：${(floors.data.levels as Array<{ name: string }>).map((l) => l.name).join('、')}`] : chosen ? [`底图 ${chosen.file.name}${chosen.preview.georef ? '（带地理配准）' : ''}`] : []),
    ...(tables.length ? [`数据 ${tables.length} 张表`] : []),
    ...(Object.keys(crs).length ? [`坐标系说明 ${Object.keys(crs).length} 份`] : []),
    ...notes,
  ]
  return {
    kind: 'gis', tables, base: chosen ? { file: chosen.file, preview: chosen.preview } : null, recognized, skipped, crs,
    ...(project ? { qgis: { file: project.file, exclusive: project.project.exclusive } } : {}),
    ...(floors ? { floors } : {}), ...(archive ? { tiles: archive.archive } : {}),
  }
}

const baseOfPath = (p: string): string => lower(p.split(/[\\/]/).pop() ?? p)
const lower = (n: string): string => n.toLowerCase()

/** 一组文件里的 VTT 场景 → 场景草稿。UVTT 全部一起 = 一张图；FVTT 场景各自一张，底图路径的文件名和选进来的图片同名就用那张。其余文件列进「跳过」。 */
async function sceneAnalysis(reads: FileRead[], skipped: Array<{ name: string; reason: string }>): Promise<DataAnalysis> {
  const scenes: SceneDraft[] = []
  const uvtts = reads.filter((r): r is Extract<FileRead, { kind: 'uvtt' }> => r.kind === 'uvtt')
  if (uvtts.length) scenes.push(uvttScene(uvtts.map((r) => r.uvtt)))
  const images = new Map(reads.filter((r): r is Extract<FileRead, { kind: 'image' }> => r.kind === 'image').map((r) => [lower(r.file.name), r]))
  const used = new Set<string>()
  for (const r of reads) {
    if (r.kind !== 'fvtt-scene') continue
    for (const raw of r.scenes) {
      const draft: SceneDraft = { name: String(raw.name), data: raw, images: {}, counts: { levels: 0, walls: 0, doors: 0, windows: 0, lights: 0 }, notes: [] }
      const levels = Array.isArray(raw.levels) ? raw.levels as Array<Record<string, unknown>> : []
      draft.counts.levels = levels.length || 1
      const walls = Array.isArray(raw.walls) ? raw.walls as Array<Record<string, unknown>> : []
      draft.counts.doors = walls.filter((w) => Number(w.door) > 0).length
      draft.counts.walls = walls.length - draft.counts.doors
      draft.counts.lights = Array.isArray(raw.lights) ? raw.lights.length : 0
      const srcs: Array<{ key: string; src: string }> = levels.flatMap((l) => {
        const src = (l.background as Record<string, unknown> | undefined)?.src
        return typeof src === 'string' && src && typeof l._id === 'string' ? [{ key: l._id, src }] : []
      })
      const top = (raw.background as Record<string, unknown> | undefined)?.src
      if (!levels.length && typeof top === 'string' && top) srcs.push({ key: '', src: top })
      for (const { key, src } of srcs) {
        if (/^(trpg-asset\/|https?:|data:)/.test(src)) continue
        const img = images.get(baseOfPath(src))
        if (img) { draft.images[key] = { bytes: new Uint8Array(await img.file.arrayBuffer()), type: img.preview.type, name: img.file.name }; used.add(lower(img.file.name)) }
        else draft.notes.push(`底图 ${src} 是 FVTT 世界里的文件，没一起选进来，导入后在楼层上换底图`)
      }
      scenes.push(draft)
    }
  }
  for (const r of reads) {
    if (r.kind === 'uvtt' || r.kind === 'fvtt-scene') continue
    if (r.kind === 'image' && used.has(lower(r.file.name))) continue
    skipped.push({ name: pathOf(r.file), reason: r.kind === 'image' ? 'VTT 场景已自带底图，这张没用上' : '和 VTT 场景一起选的这类文件请单独导入' })
  }
  const recognized = scenes.map((d) => `${d.name}：${d.counts.levels} 层，墙 ${d.counts.walls}、门 ${d.counts.doors}${d.counts.windows ? `、窗 ${d.counts.windows}` : ''}、灯 ${d.counts.lights}`)
  return { kind: 'scene', scenes, recognized, skipped: [...skipped, ...scenes.flatMap((d) => d.notes.map((n) => ({ name: d.name, reason: n })))] }
}
