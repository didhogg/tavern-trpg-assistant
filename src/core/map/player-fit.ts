// 玩家版底图摆在主图的哪里：照原件里作者写的平移、缩放（player * scale + offset = 主图像素；autoScale 且没写缩放 = 拉到主图大小）。
//   不存进战役：画的时候从随图存下的作者地图数据现读。
type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/** 画法：[a, 0, 0, d, e, f]，把玩家版图片的像素换到场景坐标。 */
export type PlayerFit = [number, number, number, number, number, number]

const fileOf = (path: string): string => { try { return decodeURIComponent(path) } catch { return path } }

/** data = 作者地图数据；src = 玩家版图片地址；natural = 图片实际大小。没写明（或对不上）= null，照旧铺满。 */
export function playerFitOf(data: unknown, src: string, natural: { w: number; h: number }, sceneWidth: number): PlayerFit | null {
  const images: Row[] = []
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x); return }
    if (!object(v)) return
    if (v.type === 'image' || typeof v.imageType === 'string') images.push(v)
    for (const x of Object.values(v)) walk(x)
  }
  walk(data)
  const said = fileOf(src)
  const mine = images.find((i) => i.imageType === 'mapPlayer' && object(i.href) && typeof i.href.path === 'string' && said.endsWith(i.href.path))
  const link = mine && object(mine.mapParent) ? mine.mapParent : null
  if (!link) return null
  const parent = images.find((i) => i.id === link.id && i.imageType !== 'mapPlayer')
  const width = num(parent?.width) ?? null, height = num(parent?.height)
  if (!width || !sceneWidth || !natural.w || !natural.h) return null
  const k = sceneWidth / width
  const sx = num(link.scaleX) ?? (link.autoScale ? width / natural.w : 1), sy = num(link.scaleY) ?? (link.autoScale && height ? height / natural.h : 1)
  return [sx * k, 0, 0, sy * k, (num(link.offsetX) ?? 0) * k, (num(link.offsetY) ?? 0) * k]
}
