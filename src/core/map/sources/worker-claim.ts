// 认领（P8-F，后台线程）：一组原件 → 来源记录。按登记表顺序，每个读取器按格式自己的标志认它的入口文件：
//   工程 / 自带结构的（QGIS、UVTT、FVTT、各 JSON 规范的 type / asset 字段、二进制文件头）先认；剩下的逐个交 GDAL 试打开，
//   GDAL 认得就由 GDAL 报它用到了哪些文件（GDALGetFileList），那些文件归它当依赖。谁都不认得的照样保存，列出来。
//   工程引用到的文件既当工程的依赖，也各自单独成一条来源（v2 §7）。
import type { TrpgDatabase } from '../../db'
import { sniffImageMime } from '../../files/images'
import { fvttBackgrounds, fvttKindOf, isGeoJson, isUvttName, refFileName, tilesetUris } from './readers/json'
import { planLayer, projectText, readProject } from './readers/qgis'
import { closeDataset, fileList, openDataset, startGdal, type Gdal } from './readers/gdal'
import type { OriginalFile, SourceRecord } from './types'
import { loadFile, type OriginalBytes } from './worker-files'
import { unzipSync } from 'fflate'
import { kmzMain } from './builders/kml'

const newId = (): string => crypto.randomUUID()
const source = (reader: string, entry: string, deps: string[] = []): SourceRecord => ({ id: newId(), reader, entry, deps, open: {}, uses: [], view: {} })

export interface ClaimResult { sources: SourceRecord[]; unread: string[]; problems: string[] }

const dirOf = (p: string): string => p.split('/').slice(0, -1).join('/')
const join = (dir: string, rel: string): string => [...(dir ? dir.split('/') : []), ...rel.split('/')].reduce<string[]>((a, x) => (x === '..' ? a.slice(0, -1) : x === '.' || x === '' ? a : [...a, x]), []).join('/')
/** 同一目录、同一文件名主干（第一个点之前）的文件：给 GDAL 当候选旁件，实际用了哪些由 GDAL 自己报。 */
const stemOf = (p: string): string => `${dirOf(p)}/${(p.split('/').pop() ?? '').split('.')[0]}`
const head = (b: Uint8Array, n: number): string => String.fromCharCode(...b.slice(0, n))

/** 二进制文件头 → 读取器（各格式规范自己定义的标志）。 */
function byMagic(b: Uint8Array): string | null {
  if (head(b, 4) === 'glTF') return 'gltf'
  if (head(b, 7) === 'PMTiles') return 'pmtiles'
  if (b[0] === 0x66 && b[1] === 0x67 && b[2] === 0x62) return 'flatgeobuf'
  if (head(b, 4) === '%PDF') return 'pdf'
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return 'video'
  if (head(b.slice(4), 4) === 'ftyp') return 'video'
  if (sniffImageMime(b)) return 'image'
  if (head(b, 4) === 'ply\n' || head(b, 5) === 'ply\r\n') return 'mesh'
  return null
}

export async function claim(db: TrpgDatabase, files: OriginalFile[], gdalDir: URL): Promise<ClaimResult> {
  const sources: SourceRecord[] = []
  const problems: string[] = []
  const taken = new Set<string>()
  const has = (p: string): boolean => files.some((f) => f.path === p)
  const loaded = new Map<string, OriginalBytes>()
  const fileOf = async (f: OriginalFile): Promise<OriginalBytes> => { if (!loaded.has(f.path)) loaded.set(f.path, await loadFile(db, f)); return loaded.get(f.path)! }
  const bytesOf = async (f: OriginalFile): Promise<Uint8Array> => new Uint8Array(await (await fileOf(f)).arrayBuffer())
  const add = (reader: string, f: OriginalFile, deps: string[] = []): void => { sources.push(source(reader, f.path, deps)); taken.add(f.path) }
  const free = (): OriginalFile[] => files.filter((x) => !taken.has(x.path))
  /** 解析过的 JSON（同一份只解析一次）。 */
  const json = new Map<string, unknown>()

  for (const f of files.filter((x) => /\.(qgs|qgz)$/i.test(x.name))) {
    try {
      const p = readProject(projectText(f.name, await bytesOf(f)).text)
      add('qgis', f, [...new Set(p.layers.map((l) => planLayer(f.path, l, has).file).filter((x): x is string => !!x))])
    } catch (error) { problems.push(`「${f.path}」当 QGIS 工程读不出：${error instanceof Error ? error.message : String(error)}`) }
  }
  // FVTT 场景 / 冒险：场景自己写明的底图图片归它当依赖（原件跟着它走，不再各自成一条图片来源）
  for (const f of free().filter((x) => !isUvttName(x.name))) {
    if (taken.has(f.path)) continue
    const lead = new Uint8Array(await (await fileOf(f)).slice(0, 16).arrayBuffer())
    const c = String.fromCharCode(...lead.filter((x) => x > 32).slice(0, 1))
    if (c !== '{' && c !== '[') continue
    let raw: unknown
    try { raw = JSON.parse(new TextDecoder().decode(await bytesOf(f))) } catch { continue }
    json.set(f.path, raw)
    if (!fvttKindOf(raw)) continue
    const want = new Set(fvttBackgrounds(raw).map((b) => refFileName(b.src)))
    add('fvtt', f, files.filter((x) => x.path !== f.path && want.has(refFileName(x.path))).map((x) => x.path)) // 几份场景引用同一张图 = 各自都依赖它
    for (const d of sources[sources.length - 1]!.deps) taken.add(d)
  }
  for (const f of free().filter((x) => isUvttName(x.name))) add('uvtt', f)
  // KML / KMZ：同一个读取核心（KMZ 是 zip，按 KMZ 规范找主文档）
  for (const f of free().filter((x) => /\.km[lz]$/i.test(x.name))) {
    try {
      const b = await bytesOf(f)
      const text = /\.kmz$/i.test(f.name) ? (() => { const z = unzipSync(b); const m = kmzMain(z); return m ? new TextDecoder().decode(z[m]!.slice(0, 2048)) : '' })() : new TextDecoder().decode(b.slice(0, 2048))
      if (/<kml[\s>]/.test(text)) add('kml', f)
    } catch { /* 不是 KML / KMZ，留给后面的读取器 */ }
  }
  for (const f of free()) {
    const b = new Uint8Array(await (await fileOf(f)).slice(0, 16).arrayBuffer())
    const first = String.fromCharCode(...b.filter((c) => c > 32).slice(0, 1))
    if (first === '{' || first === '[') {
      let raw: Record<string, unknown>
      try { raw = (json.has(f.path) ? json.get(f.path) : JSON.parse(new TextDecoder().decode(await bytesOf(f)))) as Record<string, unknown> } catch { continue }
      const asset = raw && typeof raw === 'object' ? raw.asset as { version?: unknown } | undefined : undefined
      if (isGeoJson(raw)) add('geojson', f)
      else if (raw.type === 'Topology') add('topojson', f)
      else if (raw.type === 'CityJSON') add('cityjson', f)
      else if (asset?.version && raw.root) add('tileset3d', f, tilesetUris(raw).filter((u) => !/^[a-z]+:/i.test(u)).map((u) => join(dirOf(f.path), u)).filter(has))
      else if (asset?.version && /\.gltf$/i.test(f.name)) {
        const uris = [...((raw.buffers as Array<{ uri?: string }>) ?? []), ...((raw.images as Array<{ uri?: string }>) ?? [])].map((x) => x.uri).filter((u): u is string => !!u && !u.startsWith('data:'))
        add('gltf', f, uris.map((u) => join(dirOf(f.path), decodeURIComponent(u))).filter(has))
      }
      continue
    }
    const magic = byMagic(b)
    if (magic) { add(magic, f); continue }
    const text = new TextDecoder().decode(new Uint8Array(await (await fileOf(f)).slice(0, 2048).arrayBuffer()))
    if (/^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*|<!DOCTYPE[^>]*>\s*)*<svg[\s>]/i.test(text)) add('svg', f)
    else if (/\.(stl|obj)$/i.test(f.name)) add('mesh', f) // STL 二进制、OBJ 没有文件头标志，三维软件都按扩展名认
  }

  const g: Gdal | null = free().length || sources.some((s) => s.reader === 'image') ? await startGdal(gdalDir) : null
  // 图片的配准旁件：图片连同同名主干的文件交 GDAL，GDAL 说用了哪些就是哪些
  if (g) for (const s of sources.filter((x) => x.reader === 'image')) {
    const cand = free().filter((x) => stemOf(x.path) === stemOf(s.entry))
    if (!cand.length) continue
    const f = files.find((x) => x.path === s.entry)!
    const ds = await openDataset(g, { path: s.entry, file: await fileOf(f) }, await Promise.all(cand.map(async (c) => ({ path: c.path, file: await fileOf(c) }))))
    if (!ds) continue
    s.deps = fileList(g, ds).filter((p) => p !== s.entry && has(p))
    for (const d of s.deps) taken.add(d)
    await closeDataset(g, ds)
  }
  // 剩下的交 GDAL：每个都试，用到文件多的先认（例如 .shp 连 .dbf / .prj 一起认走，不让 .dbf 单独成表）
  if (g) {
    const tries: Array<{ f: OriginalFile; used: string[] }> = []
    for (const f of free()) {
      const cand = free().filter((x) => x.path !== f.path && stemOf(x.path) === stemOf(f.path))
      const ds = await openDataset(g, { path: f.path, file: await fileOf(f) }, await Promise.all(cand.map(async (c) => ({ path: c.path, file: await fileOf(c) }))))
      if (!ds) continue
      tries.push({ f, used: fileList(g, ds).filter(has) })
      await closeDataset(g, ds)
    }
    for (const t of tries.sort((a, b) => b.used.length - a.used.length)) {
      if (taken.has(t.f.path)) continue
      add('gdal', t.f, t.used.filter((p) => p !== t.f.path && !taken.has(p)))
      for (const d of t.used) taken.add(d)
    }
  }
  for (const s of sources.filter((x) => x.reader === 'qgis')) for (const d of s.deps) if (!sources.some((x) => x.entry === d || x.deps.includes(d))) problems.push(`工程依赖「${d}」没有读取器认得`)
  const unread = files.filter((x) => !taken.has(x.path) && !sources.some((s) => s.deps.includes(x.path))).map((x) => x.path)
  return { sources, unread, problems }
}
