// 玩家版底图摆在主图的哪里：照原件里作者写的平移、缩放（player * scale + offset = 主图像素；autoScale 且没写缩放 = 拉到主图大小）。
//   不存进战役：画的时候从随图存下的作者地图数据现读。
type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/** 画法：[a, 0, 0, d, e, f]，把玩家版图片的像素换到场景坐标。 */
export type PlayerFit = [number, number, number, number, number, number]

const fileOf = (path: string): string => { try { return decodeURIComponent(path) } catch { return path } }

export interface PlayerImageTransform { sx: number; sy: number; ox: number; oy: number; /** 作者在 mapParent 里写了平移、缩放或自动缩放中的任一样。 */ said: boolean }
/** 玩家版图片像素 → 主图图片像素（主图 = 玩家版 × s + o），画玩家版底图和换算墙灯共用。写明的缩放各轴优先，缺的那一轴 autoScale 时按两张图的尺寸比。
 *  main 的尺寸不知道时只能按写明的值；尺寸或数值不成立 = null。 */
export function playerImageTransform(link: Row, player: { w: number; h: number }, main: { w: number; h: number | null }): PlayerImageTransform | null {
  if (!(player.w > 0) || !(player.h > 0) || !(main.w > 0)) return null
  const x = num(link.scaleX), y = num(link.scaleY), ox = num(link.offsetX), oy = num(link.offsetY), auto = !!link.autoScale
  const sx = x ?? (auto ? main.w / player.w : 1), sy = y ?? (auto && main.h ? main.h / player.h : 1)
  if (!(sx > 0) || !(sy > 0)) return null
  return { sx, sy, ox: ox ?? 0, oy: oy ?? 0, said: auto || [x, y, ox, oy].some((v) => v !== null) }
}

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
  const t = playerImageTransform(link, natural, { w: width, h: height })
  return t ? [t.sx * k, 0, 0, t.sy * k, t.ox * k, t.oy * k] : null
}
