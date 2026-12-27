// 点的自定义图标（P8-ASSET-1，设计 §10.10.3 / §10.14 缺口 3）：屏幕边长固定（小 16 / 中 20 / 大 28，不随地图缩放）；
//   图读不到画回原来的圆点；跟随配色 = 单色图染成这个点自己的颜色 + 暖白细边。
import { assetHashOf, parsePackSrc } from '../../../core/files/asset-ref'
import type { PointIcon } from '../../../core/map/point-icon'
import { viewBox } from '../../assets/crop'
import { foundryIconUrl, isFoundryIcon } from '../../../core/assets/builtin/foundry-icons'
import { maybeSvg, svgColored } from '../../assets/svg-color'
import { POINT_EDGE } from '../vector'

type Entry = { state: 'pending' } | { state: 'ok'; img: HTMLImageElement } | { state: 'fail'; at: number }
const RETRY_MS = 30_000
export type IconImages = ReturnType<typeof createIconImages>

/** 图标图片的取法：本机文件从图片表取，网址先用离线副本再试网址；读不到 30 秒后可再试（断网恢复后自动换回图标）。 */
export function createIconImages(resolveUrl: (src: string) => Promise<string | null>, onChange: () => void, now: () => number = Date.now) {
  const cache = new Map<string, Entry>(), drawn = new Map<string, HTMLCanvasElement>()
  const keyOf = (icon: PointIcon): string => `${icon.copy ?? ''}|${icon.src}`
  async function load(icon: PointIcon, key: string, color: string): Promise<void> {
    // 期间清过（换图、卸载）：回来的结果不要了
    const asked = cache.get(key), dropped = (): boolean => cache.get(key) !== asked
    for (const c of [icon.copy, icon.src].filter((s): s is string => !!s)) {
      try {
        const at = isFoundryIcon(c) ? await foundryIconUrl(c) : assetHashOf(c) || parsePackSrc(c) ? await resolveUrl(c) : c
        if (!at) continue
        // 没写颜色的 SVG 按这个点的颜色画
        const url = color && maybeSvg(at, c) ? await svgColored(at, color) : at
        const img = new Image()
        await new Promise<void>((ok, no) => { img.onload = () => ok(); img.onerror = () => no(new Error('读不到')); img.src = url })
        if (dropped()) return
        cache.set(key, { state: 'ok', img }); onChange(); return
      } catch { /* 试下一个地址；都不行就记成读不到，画圆点 */ }
    }
    if (!dropped()) cache.set(key, { state: 'fail', at: now() })
  }
  /** 现在能画的图；还在取 / 读不到 = null。第一次问会开始取。 */
  function get(icon: PointIcon, color = ''): HTMLImageElement | null {
    const paint = !icon.tint && maybeSvg('', icon.src) ? color : '', key = `${keyOf(icon)}|${paint}`, e = cache.get(key)
    if (e?.state === 'ok') return e.img
    if (!e || (e.state === 'fail' && now() - e.at > RETRY_MS)) { cache.set(key, { state: 'pending' }); void load(icon, key, paint) }
    return null
  }
  /** 画好的一张小图（裁切、染色都做完），边长 px 屏幕像素，四周多留 2 像素给细边；还没读到 = null。 */
  function canvas(icon: PointIcon, px: number, color: string): HTMLCanvasElement | null {
    const img = get(icon, color)
    if (!img) return null
    const key = `${keyOf(icon)}|${px}|${icon.tint || maybeSvg('', icon.src) ? color : ''}|${JSON.stringify(icon.view ?? null)}`
    const had = drawn.get(key)
    if (had) return had
    const s = Math.max(2, window.devicePixelRatio || 1), pad = 2, side = (px + pad * 2) * s
    const make = (): [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = c.height = side; return [c, c.getContext('2d')!] }
    const [cv, ctx] = make(), w = img.naturalWidth || 1, h = img.naturalHeight || 1
    const v = icon.view ? viewBox(icon.view, { w, h }, 1) : null, fit = Math.min(px / w, px / h)
    const box = v ? { x: (v.left / 100) * px, y: (v.top / 100) * px, w: (v.width / 100) * px, h: (v.height / 100) * px } : { x: (px - w * fit) / 2, y: (px - h * fit) / 2, w: w * fit, h: h * fit }
    ctx.save()
    ctx.beginPath(); ctx.rect(pad * s, pad * s, px * s, px * s); ctx.clip()
    ctx.drawImage(img, (pad + box.x) * s, (pad + box.y) * s, box.w * s, box.h * s)
    ctx.restore()
    let out = cv
    if (icon.tint) {
      ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = color; ctx.fillRect(0, 0, side, side)
      const [edged, c2] = make()
      c2.shadowColor = POINT_EDGE; c2.shadowBlur = s
      c2.drawImage(cv, 0, 0); c2.drawImage(cv, 0, 0)
      out = edged
    }
    drawn.set(key, out)
    return out
  }
  /** 换图、卸载时放掉；还要用的下次画时重新取。 */
  const clear = (): void => { cache.clear(); drawn.clear() }
  return { get, canvas, clear }
}
export const ICON_PAD = 2
