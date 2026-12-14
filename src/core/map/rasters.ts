// 栅格层（P8-F，执行文档 §3）：存档 map.layers[] 里 kind = 'raster' 的那几条——高度图（DEM / 灰度高度图）、影像。
//   原文件不改，只进资产库；这里记「它在哪、盖住场景哪块、像素值怎么换成高度」：
//   { id, scene, level?, name, kind:'raster', role:'height'|'image', src, bounds:{x,y,w,h}（场景像素）, crs?,
//     encoding:{ bits, nodata?, scale, offset }（高度 = 像素值 × scale + offset）, units, source? }
// 读：坏的不进视图、列进 problems，原样留着；写：只改按编号找到的那条（同 layers.ts 的规矩）。
import { z } from 'zod'
import { RASTER_KIND } from './layers'

export const rasterSchema = z.looseObject({
  id: z.string().min(1),
  scene: z.string().min(1),
  level: z.string().optional(),
  name: z.string(),
  kind: z.literal(RASTER_KIND),
  role: z.enum(['height', 'image']),
  src: z.string().min(1),
  bounds: z.object({ x: z.number(), y: z.number(), w: z.number().positive(), h: z.number().positive() }),
  crs: z.string().optional(),
  encoding: z.looseObject({ bits: z.number().int().positive().optional(), nodata: z.number().nullable().optional(), scale: z.number(), offset: z.number() }).optional(),
  units: z.string().optional(),
  source: z.looseObject({ kind: z.string(), key: z.string(), label: z.string().optional() }).optional(),
})
export type MapRaster = z.infer<typeof rasterSchema>

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** 存档 map.layers → 栅格层视图（坏的列进 problems）。 */
export function readRasters(raw: unknown): { rasters: MapRaster[]; problems: string[] } {
  const list = isObject(raw) && Array.isArray(raw.layers) ? raw.layers : []
  const rasters: MapRaster[] = [], problems: string[] = []
  list.forEach((item, i) => {
    if (!isObject(item) || item.kind !== RASTER_KIND) return
    const p = rasterSchema.safeParse(item)
    if (p.success) rasters.push(p.data)
    else problems.push(`map.layers.${i}`)
  })
  return { rasters, problems }
}

/** 加 / 换一条栅格层（编号相同 = 整条换掉；别的层原样）。 */
export function putRaster(raw: unknown, r: MapRaster): Record<string, unknown> {
  const base = isObject(raw) ? raw : {}
  const list = Array.isArray(base.layers) ? base.layers : []
  const i = list.findIndex((x) => isObject(x) && x.id === r.id)
  const next = [...list]
  if (i >= 0) next[i] = structuredClone(r); else next.push(structuredClone(r))
  return { ...base, layers: next }
}

/** 这张图这一层楼上的栅格层（level 没填 = 每层都有）。 */
export const rastersOn = (rasters: readonly MapRaster[], scene: string, level: string | null): MapRaster[] =>
  rasters.filter((r) => r.scene === scene && (!r.level || r.level === level))
