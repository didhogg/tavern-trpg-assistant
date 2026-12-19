// 读取器登记名 → 读法和依赖怎么找（P8-F；P8-1 架构 §3 第 3、9 条）：登记表（registry.ts）里每个有认领条件的读取器在这里有且只有一份实现，
//   单元测试核对两边一一对应。deps = 认出入口以后，按这个格式自己写明的引用找同批里它要用的文件（工程引用、场景底图、3D Tiles / glTF 的 uri）；
//   take = 这些依赖归它（不再各自成一条来源），否则依赖照样各自成一条来源、指回它（QGIS 工程）。
import type { Builder } from '../build-core'
import type { OriginalFile } from '../types'
import { buildGdal } from './gdal'
import { buildKml } from './kml'
import { buildCityJson, buildFiveToolsMaps, buildFvtt, buildGeoJson, buildTileset, buildTopoJson, buildUvtt } from './json'
import { buildImage, buildPdf, buildSvg, buildVideo } from './media'
import { buildFlatgeobuf, buildGltf, buildMesh, buildPmtiles } from './models'
import { buildQgis } from './qgis'
import { buildTiles } from './tiles'
import { fvttFileRefs, geojsonFileRefs, refFileName, tilesetUris } from '../readers/json'
import { planLayer, projectText, readProject } from '../readers/qgis'

/** 找依赖时能用的：同批原件、某个原件的字节 / JSON。 */
export interface DepsCtx { files: OriginalFile[]; has: (path: string) => boolean; bytes: (f: OriginalFile) => Promise<Uint8Array>; json: (f: OriginalFile) => Promise<unknown> }
export interface ReaderImpl { build: Builder; deps?: (c: DepsCtx, f: OriginalFile) => Promise<string[]>; take?: boolean }

const dirOf = (p: string): string => p.split('/').slice(0, -1).join('/')
const join = (dir: string, rel: string): string => [...(dir ? dir.split('/') : []), ...rel.split('/')].reduce<string[]>((a, x) => (x === '..' ? a.slice(0, -1) : x === '.' || x === '' ? a : [...a, x]), []).join('/')

export const READER_IMPLS: Record<string, ReaderImpl> = {
  qgis: { build: buildQgis, deps: async (c, f) => { const p = readProject(projectText(f.name, await c.bytes(f)).text); return [...new Set(p.layers.map((l) => planLayer(f.path, l, c.has).file).filter((x): x is string => !!x))] } },
  // 几份场景引用同一张图 = 各自都依赖它
  fvtt: { build: buildFvtt, take: true, deps: async (c, f) => { const want = new Set(fvttFileRefs(await c.json(f)).map((b) => refFileName(b.src))); return c.files.filter((x) => x.path !== f.path && want.has(refFileName(x.path))).map((x) => x.path) } },
  '5etools-maps': { build: buildFiveToolsMaps },
  uvtt: { build: buildUvtt },
  kml: { build: buildKml },
  // 要素属性里的相对路径正好是同批真实文件（≥2 个要素共用）= 依赖（图标等）；归它所有，不再各自成底图
  geojson: { build: buildGeoJson, take: true, deps: async (c, f) => geojsonFileRefs(await c.json(f), f.path, c.files) },
  topojson: { build: buildTopoJson },
  cityjson: { build: buildCityJson },
  tileset3d: { build: buildTileset, deps: async (c, f) => tilesetUris(await c.json(f) as Record<string, unknown>).filter((u) => !/^[a-z]+:/i.test(u)).map((u) => join(dirOf(f.path), u)).filter(c.has) },
  gltf: { build: buildGltf, deps: async (c, f) => {
    const raw = await c.json(f) as Record<string, unknown> | undefined
    if (!raw || typeof raw !== 'object') return [] // GLB：二进制，资源都在包里
    const uris = [...((raw.buffers as Array<{ uri?: string }>) ?? []), ...((raw.images as Array<{ uri?: string }>) ?? [])].map((x) => x.uri).filter((u): u is string => !!u && !u.startsWith('data:'))
    return uris.map((u) => join(dirOf(f.path), decodeURIComponent(u))).filter(c.has)
  } },
  pmtiles: { build: buildPmtiles },
  flatgeobuf: { build: buildFlatgeobuf },
  pdf: { build: buildPdf },
  video: { build: buildVideo },
  image: { build: buildImage },
  mesh: { build: buildMesh },
  svg: { build: buildSvg },
  tiles: { build: buildTiles },
  gdal: { build: buildGdal },
}

export const BUILDERS: Record<string, Builder> = Object.fromEntries(Object.entries(READER_IMPLS).map(([k, v]) => [k, v.build]))
