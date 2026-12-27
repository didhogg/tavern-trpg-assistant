// 本身是 JSON 的格式（P8-F）：UVTT、GeoJSON、FVTT 场景、TopoJSON、CityJSON、3D Tiles 瓦片集。读法就是 JSON 本身，按各自规范分项。
import { attachRecords } from './records'
import { putObjects, textOf, type Body, type Builder, type BuildCtx } from '../build-core'
import { readCityJson, readFiveToolsMaps, readFvtt, readFvttPack, readGeoJson, readTileset, readTopoJson, readUvttJson, tilesetUris, type JsonRead } from '../readers/json'

export async function write(ctx: BuildCtx, key: string, read: JsonRead): Promise<Body> {
  for (const [item, objs] of read.objects) await putObjects(ctx, key, item, objs)
  return { items: read.items, problems: read.problems, root: read.root }
}
const json = async (ctx: BuildCtx, path: string): Promise<Record<string, unknown>> => JSON.parse(await textOf(ctx, path)) as Record<string, unknown>

export const buildUvtt: Builder = async (ctx, key, src) => write(ctx, key, readUvttJson(await textOf(ctx, src.entry)))
export const buildGeoJson: Builder = async (ctx, key, src) => { const r = readGeoJson(await json(ctx, src.entry)); await attachRecords(ctx, src, r); return write(ctx, key, r) }
export const buildFiveToolsMaps: Builder = async (ctx, key, src) => write(ctx, key, readFiveToolsMaps(await json(ctx, src.entry)))
export const buildFvtt: Builder = async (ctx, key, src) => write(ctx, key, readFvtt(await json(ctx, src.entry)))
export const buildFvttPack: Builder = async (ctx, key, src) => write(ctx, key, readFvttPack(await json(ctx, src.entry)))
export const buildTopoJson: Builder = async (ctx, key, src) => write(ctx, key, readTopoJson(await json(ctx, src.entry)))
export const buildCityJson: Builder = async (ctx, key, src) => write(ctx, key, readCityJson(await json(ctx, src.entry)))
export const buildTileset: Builder = async (ctx, key, src) => {
  const raw = await json(ctx, src.entry)
  const r = readTileset(raw)
  const base = src.entry.split('/').slice(0, -1)
  const missing = tilesetUris(raw).filter((u) => !/^[a-z]+:/i.test(u) && !ctx.files.some((f) => f.path === [...base, u].join('/')))
  if (missing.length) r.problems.push(`瓦片集引用的内容文件缺 ${missing.length} 个：${missing.slice(0, 5).join('、')}`)
  return write(ctx, key, r)
}
