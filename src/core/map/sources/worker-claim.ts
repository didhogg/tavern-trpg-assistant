// 认领（P8-F F1，后台线程）：一组原件 → 来源记录。按登记表顺序，每个读取器认它的入口文件；工程引用到的文件既当工程的依赖，
//   也各自单独成一条来源（v2 §7）。剩下的文件逐个交给 GDAL 试打开，GDAL 认得就是 GDAL 来源；谁都不认得的照样保存，列出来。
import type { TrpgDatabase } from '../../db'
import { sniffImageMime } from '../../files/images'
import { isGeoJson, isUvttName } from './readers/json'
import { planLayer, projectText, readProject } from './readers/qgis'
import { closeDataset, openDataset, startGdal, type Gdal } from './readers/gdal'
import type { OriginalFile, SourceRecord } from './types'
import { loadFile } from './worker-files'

const newId = (): string => crypto.randomUUID()
const source = (reader: string, entry: string, deps: string[] = []): SourceRecord => ({ id: newId(), reader, entry, deps, open: {}, uses: [], view: {} })

export interface ClaimResult { sources: SourceRecord[]; unread: string[]; problems: string[] }

export async function claim(db: TrpgDatabase, files: OriginalFile[], gdalDir: URL): Promise<ClaimResult> {
  const sources: SourceRecord[] = []
  const problems: string[] = []
  const taken = new Set<string>()
  const has = (p: string): boolean => files.some((f) => f.path === p)
  const loaded = new Map<string, File>()
  const fileOf = async (f: OriginalFile): Promise<File> => { if (!loaded.has(f.path)) loaded.set(f.path, await loadFile(db, f)); return loaded.get(f.path)! }
  const bytesOf = async (f: OriginalFile): Promise<Uint8Array> => new Uint8Array(await (await fileOf(f)).arrayBuffer())

  for (const f of files.filter((x) => /\.(qgs|qgz)$/i.test(x.name))) {
    try {
      const p = readProject(projectText(f.name, await bytesOf(f)).text)
      const deps = [...new Set(p.layers.map((l) => planLayer(f.path, l, has).file).filter((x): x is string => !!x))]
      sources.push(source('qgis', f.path, deps))
      taken.add(f.path)
    } catch (error) { problems.push(`「${f.path}」当 QGIS 工程读不出：${error instanceof Error ? error.message : String(error)}`) }
  }
  for (const f of files.filter((x) => !taken.has(x.path) && isUvttName(x.name))) { sources.push(source('uvtt', f.path)); taken.add(f.path) }
  for (const f of files.filter((x) => !taken.has(x.path) && /\.(geo)?json$/i.test(x.name))) {
    try { if (isGeoJson(JSON.parse(new TextDecoder().decode(await bytesOf(f))))) { sources.push(source('geojson', f.path)); taken.add(f.path) } } catch { /* 不是 JSON，留给 GDAL 试 */ }
  }
  for (const f of files.filter((x) => !taken.has(x.path))) {
    const head = new Uint8Array(await (await fileOf(f)).slice(0, 16).arrayBuffer())
    if (sniffImageMime(head)) { sources.push(source('image', f.path)); taken.add(f.path) }
  }
  const rest = files.filter((x) => !taken.has(x.path))
  if (rest.length) {
    const g: Gdal = await startGdal(gdalDir)
    for (const f of rest) {
      const ds = await openDataset(g, await fileOf(f))
      if (ds) { sources.push(source('gdal', f.path)); taken.add(f.path); await closeDataset(g, ds) }
    }
  }
  // 工程的依赖没被别的读取器认走时，也各自成 GDAL 来源（同一文件多种用途）
  for (const s of sources.filter((x) => x.reader === 'qgis')) for (const d of s.deps) if (!sources.some((x) => x.entry === d)) problems.push(`工程依赖「${d}」GDAL 也认不得`)
  const unread = files.filter((x) => !taken.has(x.path) && !sources.some((s) => s.deps.includes(x.path))).map((x) => x.path)
  return { sources, unread, problems }
}
