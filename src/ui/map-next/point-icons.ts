// 画布上的点图标（P8-ASSET-1，设计 §10.10.3 / §10.14 缺口 3）：屏幕边长固定（小 16 / 中 20 / 大 28，不随地图缩放），跟这个点原来的大小档位走；
//   图读不到画回原来的圆点；跟随配色 = 单色 SVG 染成这个点自己的颜色 + 暖白细边；选中时图标不变色，只加外围光晕。
import L from 'leaflet'
import { assetHashOf, parsePackSrc } from '../../core/files/asset-ref'
import type { PointIcon } from '../../core/map/point-icon'
import { POINT_EDGE } from './vector'
import { viewBox } from '../assets/crop'

export interface IconImage { url: string; w: number; h: number }
type Entry = { state: 'pending' } | { state: 'ok'; img: IconImage } | { state: 'fail'; at: number }
const RETRY_MS = 30_000

/** 图标图片的取法：本机文件从图片表取（blob:），网址先用离线副本再试网址；读不到 30 秒后可再试（断网恢复后自动换回图标）。 */
export function createIconImages(resolveUrl: (src: string) => Promise<string | null>, onChange: () => void, now: () => number = Date.now) {
  const cache = new Map<string, Entry>()
  async function load(icon: PointIcon, key: string): Promise<void> {
    const candidates = [icon.copy, icon.src].filter((s): s is string => !!s)
    for (const c of candidates) {
      try {
        const url = assetHashOf(c) || parsePackSrc(c) ? await resolveUrl(c) : c
        if (!url) continue
        const img = await new Promise<IconImage>((resolve, reject) => { const i = new Image(); i.onload = () => resolve({ url, w: i.naturalWidth || 1, h: i.naturalHeight || 1 }); i.onerror = () => reject(new Error('读不到')); i.src = url })
        cache.set(key, { state: 'ok', img }); onChange(); return
      } catch { /* 试下一个 */ }
    }
    cache.set(key, { state: 'fail', at: now() })
  }
  return {
    /** 现在能画的图（读到了）；还在取 / 读不到 = null（调用方画圆点）。第一次问会开始取。 */
    get(icon: PointIcon): IconImage | null {
      const key = `${icon.copy ?? ''}|${icon.src}`
      const e = cache.get(key)
      if (e?.state === 'ok') return e.img
      if (!e || (e.state === 'fail' && now() - e.at > RETRY_MS)) { cache.set(key, { state: 'pending' }); void load(icon, key) }
      return null
    },
  }
}

/** 一个点的图标：Leaflet 的 DOM 标记（屏幕大小固定），不接收鼠标（点选、悬停提示仍走画布上那个透明的点）。 */
export function iconMarker(latlng: L.LatLngExpression, icon: PointIcon, image: IconImage, px: number, color: string, opacity: number): L.Marker {
  const box = document.createElement('span')
  box.className = 'mn-pt-icon'
  box.style.cssText = `display:block;position:relative;width:${px}px;height:${px}px;overflow:hidden;opacity:${Math.max(0.3, opacity)};pointer-events:none`
  const place = icon.view ? viewBox(icon.view, { w: image.w, h: image.h }, 1) : null
  const pos = place ? `position:absolute;width:${place.width}%;height:${place.height}%;left:${place.left}%;top:${place.top}%;` : 'position:absolute;inset:0;width:100%;height:100%;'
  if (icon.tint) {
    const m = document.createElement('span')
    const css = `url("${image.url}")`
    m.style.cssText = `${pos}background:${color};mask:${css} center/${place ? '100% 100%' : 'contain'} no-repeat;-webkit-mask:${css} center/${place ? '100% 100%' : 'contain'} no-repeat;filter:drop-shadow(0 0 1px ${POINT_EDGE}) drop-shadow(0 0 1px ${POINT_EDGE})`
    box.style.overflow = 'visible'
    box.append(m)
  } else {
    const i = document.createElement('img')
    i.src = image.url; i.alt = ''; i.draggable = false
    i.style.cssText = `${pos}object-fit:${place ? 'fill' : 'contain'};`
    box.append(i)
  }
  return L.marker(latlng, { icon: L.divIcon({ html: box, className: 'mn-pt-icon-wrap', iconSize: [px, px], iconAnchor: [px / 2, px / 2] }), interactive: false, keyboard: false, zIndexOffset: 100 })
}
