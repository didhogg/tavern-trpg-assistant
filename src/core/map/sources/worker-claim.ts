// 认领（P8-F，后台线程；P8-1 架构 §3 第 3 条）：一组原件 → 来源记录。按登记表（registry.ts READERS）的顺序，每个读取器用它登记的条件认入口文件，
//   这里不另写格式名单：认出后按 builders/index.ts 里同名实现找它写明引用的依赖；登记成交 GDAL 的（gdal: 'sidecars' / 'open'）由 GDAL 自己判断、
//   GDAL 报它用到了哪些文件（GDALGetFileList），那些文件归它当依赖。谁都不认得的照样保存，列出来。
//   工程引用到的文件既当工程的依赖，也各自单独成一条来源（v2 §7）。
import type { TrpgDatabase } from '../../db'
import { closeDataset, driverOf, fileList, openDataset, startGdal, type Gdal } from './readers/gdal'
import { READERS, type Probe, type ReaderSpec } from './registry'
import { READER_IMPLS, type DepsCtx } from './builders'
import type { OriginalFile, SourceRecord } from './types'
import { loadFile, type OriginalBytes } from './worker-files'
import { unzipSync } from 'fflate'
import { isGeoJson, isSqlite } from './formats'
import { sqliteTables } from './mbtiles-read'
import { tileGroups } from './readers/tile-dir'

const newId = (): string => crypto.randomUUID()
/** 这几种读取器后来读得更全：新导入的按新读法，以前导入的照旧（读法参数算进缓存键，旧缓存不作废）。 */
const OPEN: Record<string, Record<string, unknown>> = { records: { tables: true }, fandom: { pages: true } }
const source = (reader: string, entry: string, deps: string[] = []): SourceRecord => ({ id: newId(), reader, entry, deps, open: { ...OPEN[reader] }, uses: [], view: {} })

/**
 * wanted：入口按自己格式写明引用、但这批里没有的相对路径（入口路径 → 它要的路径）。同一个依赖查找换成「什么都算有」再问一遍得来，
 *   不另写格式名单；在线文件据此按相对地址去取依赖（P8-2 第二步）。绝对路径、别的网站不在里面（查找本身就排除了）。
 */
export interface ClaimResult { sources: SourceRecord[]; unread: string[]; problems: string[]; wanted?: Record<string, string[]> }

const dirOf = (p: string): string => p.split('/').slice(0, -1).join('/')
/** 同一目录、同一文件名主干（第一个点之前）的文件：给 GDAL 当候选旁件，实际用了哪些由 GDAL 自己报。 */
const stemOf = (p: string): string => `${dirOf(p)}/${(p.split('/').pop() ?? '').split('.')[0]}`

export async function claim(db: TrpgDatabase, files: OriginalFile[], gdalDir: URL, sqlWasm?: URL): Promise<ClaimResult> {
  const sources: SourceRecord[] = []
  const problems: string[] = []
  const taken = new Set<string>()
  const has = (p: string): boolean => files.some((f) => f.path === p)
  const loaded = new Map<string, OriginalBytes>()
  const fileOf = async (f: OriginalFile): Promise<OriginalBytes> => { if (!loaded.has(f.path)) loaded.set(f.path, await loadFile(db, f)); return loaded.get(f.path)! }
  const bytesOf = async (f: OriginalFile): Promise<Uint8Array> => new Uint8Array(await (await fileOf(f)).arrayBuffer())
  const free = (): OriginalFile[] => files.filter((x) => !taken.has(x.path))
  // 同一份只解析一次（JSON、zip）
  const jsons = new Map<string, unknown>()
  const zips = new Map<string, Record<string, Uint8Array> | null>()
  const jsonOf = async (f: OriginalFile): Promise<unknown> => {
    if (jsons.has(f.path)) return jsons.get(f.path)
    const lead = new Uint8Array(await (await fileOf(f)).slice(0, 16).arrayBuffer())
    const c = String.fromCharCode(...lead.filter((x) => x > 32).slice(0, 1))
    let v: unknown
    if (c === '{' || c === '[') { try { v = JSON.parse(new TextDecoder().decode(await bytesOf(f))) } catch { v = undefined } } // 不是合法 JSON：不算 JSON 格式，留给后面的读取器
    jsons.set(f.path, v)
    return v
  }
  const probeOf = async (f: OriginalFile): Promise<Probe> => ({
    name: f.name, path: f.path,
    head: new Uint8Array(await (await fileOf(f)).slice(0, 16).arrayBuffer()),
    text: async () => new TextDecoder().decode(new Uint8Array(await (await fileOf(f)).slice(0, 2048).arrayBuffer())),
    json: () => jsonOf(f),
    zip: async () => {
      if (!zips.has(f.path)) { let z: Record<string, Uint8Array> | null; try { z = unzipSync(await bytesOf(f)) } catch { z = null } zips.set(f.path, z) } // 不是 zip：留给后面的读取器
      return zips.get(f.path)!
    },
    beside: files.filter((x) => x.path !== f.path && stemOf(x.path) === stemOf(f.path)).map((x) => x.name),
    inProject: sources.some((s) => s.reader === 'qgis' && s.deps.includes(f.path)),
    tables: async () => { const b = await bytesOf(f); return isSqlite(b) ? sqliteTables(b, sqlWasm) : new Set() },
  })
  const deps: DepsCtx = { files, has, bytes: bytesOf, json: jsonOf }
  const wish: DepsCtx = { ...deps, has: () => true }
  const wanted: Record<string, string[]> = {}

  // 瓦片目录里的瓦片：先收走，不让它们一块一块被当成图片 / GDAL 栅格各成一张地图；有方向声明的由瓦片目录读取器当依赖认领，没有的下面报原因
  const tileGroupsNow = tileGroups(files.map((f) => f.path))
  for (const g of tileGroupsNow) for (const t of g.tiles) taken.add(t.path)
  // 一、按登记的条件认（登记表顺序 = 认领顺序：先认的把自己的依赖拿走，后面的读取器看不到）
  const probes = new Map<string, Probe>()
  // 一种格式认得但读不成、后面别的格式接走了的：不报错（TileJSON 也像瓦片目录的描述文件）
  const stumbled: Array<{ path: string; why: string }> = []
  for (const spec of READERS.filter((r) => r.detect?.test)) {
    for (const f of free()) {
      const had = probes.get(f.path), p: Probe = had ? { ...had, inProject: had.inProject || sources.some((s) => s.reader === 'qgis' && s.deps.includes(f.path)) } : await probeOf(f)
      probes.set(f.path, p)
      if (!(await spec.detect!.test!(p))) continue
      const impl = READER_IMPLS[spec.id]
      let found: string[]
      try { found = (await impl?.deps?.(deps, f)) ?? [] } catch (error) { stumbled.push({ path: f.path, why: `「${f.path}」当${spec.label}读不出：${error instanceof Error ? error.message : String(error)}` }); continue }
      if (impl?.deps) {
        let want: string[] = []
        try { want = (await impl.deps(wish, f)).filter((p) => !has(p)) } catch (error) { problems.push(`「${f.path}」引用的文件列不出：${error instanceof Error ? error.message : String(error)}`) }
        if (want.length) wanted[f.path] = [...new Set(want)]
      }
      const attached = impl?.attached?.(deps, f) ?? [] // 工程自带的附件（QGIS 样式库等）：随这份来源保管，不当成地图数据各自成源
      sources.push(source(spec.id, f.path, [...found, ...attached.filter((p) => !found.includes(p))]))
      taken.add(f.path)
      for (const d of attached) taken.add(d)
      if (impl?.take) for (const d of found) taken.add(d)
    }
  }

  problems.push(...stumbled.filter((x) => !taken.has(x.path)).map((x) => x.why))

  // 二、交 GDAL 判断的
  const viaGdal = (mode: 'open' | 'sidecars'): ReaderSpec[] => READERS.filter((r) => r.detect?.gdal === mode)
  const sidecarReaders = new Set(viaGdal('sidecars').map((r) => r.id))
  const g: Gdal | null = free().length || sources.some((s) => sidecarReaders.has(s.reader)) ? await startGdal(gdalDir) : null
  if (g) for (const s of sources.filter((x) => sidecarReaders.has(x.reader))) {
    const cand = free().filter((x) => stemOf(x.path) === stemOf(s.entry))
    if (!cand.length) continue
    const f = files.find((x) => x.path === s.entry)!
    const ds = await openDataset(g, { path: s.entry, file: await fileOf(f) }, await Promise.all(cand.map(async (c) => ({ path: c.path, file: await fileOf(c) }))))
    if (!ds) continue
    s.deps = fileList(g, ds).filter((p) => p !== s.entry && has(p))
    for (const d of s.deps) taken.add(d)
    await closeDataset(g, ds)
  }
  // 剩下的逐个试开：用到文件多的先认（例如 .shp 连 .dbf / .prj 一起认走，不让 .dbf 单独成表）
  if (g) for (const spec of viaGdal('open')) {
    const tries: Array<{ f: OriginalFile; used: string[] }> = []
    for (const f of free()) {
      const cand = free().filter((x) => x.path !== f.path && stemOf(x.path) === stemOf(f.path))
      const ds = await openDataset(g, { path: f.path, file: await fileOf(f) }, await Promise.all(cand.map(async (c) => ({ path: c.path, file: await fileOf(c) }))))
      if (!ds) continue
      // GDAL 会把随便一份带坐标的 JSON 当 GeoJSON 打开（只读出一两个点，其余全丢）：我们自己判断过不是 GeoJSON 的，它用 GeoJSON 驱动打开不算数
      if (await jsonOf(f) !== undefined && !isGeoJson(await jsonOf(f)) && await driverOf(g, ds) === 'GeoJSON') { await closeDataset(g, ds); continue }
      tries.push({ f, used: fileList(g, ds).filter(has) })
      await closeDataset(g, ds)
    }
    for (const t of tries.sort((a, b) => b.used.length - a.used.length)) {
      if (taken.has(t.f.path)) continue
      sources.push(source(spec.id, t.f.path, t.used.filter((p) => p !== t.f.path && !taken.has(p))))
      for (const d of t.used) taken.add(d)
    }
  }
  for (const g of tileGroupsNow) if (!sources.some((s) => s.reader === 'tiledir' && s.deps.includes(g.tiles[0]!.path))) problems.push(`「${g.root || '（根目录）'}」里有 ${g.tiles.length} 块 {z}/{x}/{y} 瓦片，但没有写明方向的描述文件（TMS 的 tilemapresource.xml，或带 scheme: "xyz" / "tms" 的 TileJSON 风格 JSON）：方向不能猜（猜错整张图上下颠倒），这个目录没有导入`)
  for (const s of sources.filter((x) => x.reader === 'qgis')) for (const d of s.deps) if (!sources.some((x) => x.entry === d || x.deps.includes(d))) problems.push(`工程依赖「${d}」没有读取器认得`)
  const unread = files.filter((x) => !taken.has(x.path) && !sources.some((s) => s.deps.includes(x.path))).map((x) => x.path)
  return { sources, unread, problems, ...(Object.keys(wanted).length ? { wanted } : {}) }
}
