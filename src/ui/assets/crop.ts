// 取景（A14）的纯计算：只记「显示哪一块、多大」，不重新生成图片（设计 §10.5）。
//   view = { x, y, scale }：scale 1 = 整张放进方框（不裁切）；scale 越大放得越大；x、y = 方框中心相对图片中心的偏移，
//   单位是「半个图宽 / 半个图高」（-1…1）。头像框竖 3:4，其余方框 1:1。
import { ICON_SCALE, type IconView } from '../../core/map/point-icon'

export const DEFAULT_VIEW: IconView = { x: 0, y: 0, scale: 1 }
export const ASPECT = { portrait: 3 / 4, square: 1, round: 1, original: 1 } as const
export type FrameShape = keyof typeof ASPECT

/** 夹在可用范围内：缩放 1…4；放大后图片不许离开方框（放大倍数越大可挪的范围越大，scale=1 时不能挪）。 */
export function clampView(v: IconView, img: { w: number; h: number }, aspect: number): IconView {
  const scale = Math.min(ICON_SCALE.max, Math.max(ICON_SCALE.min, v.scale))
  const { dw, dh } = fitSize(img, aspect)
  // 图片在方框里的尺寸（方框高 = 1）：整张放进 = fit，再乘 scale
  const iw = dw * scale, ih = dh * scale
  const maxX = Math.max(0, (iw - aspect) / iw), maxY = Math.max(0, (ih - 1) / ih)
  return { x: Math.min(maxX, Math.max(-maxX, v.x)) + 0, y: Math.min(maxY, Math.max(-maxY, v.y)) + 0, scale } // + 0：去掉 -0
}

/** 整张放进方框（方框高 = 1、宽 = aspect）时图片的宽高。 */
export function fitSize(img: { w: number; h: number }, aspect: number): { dw: number; dh: number } {
  const r = img.w / img.h
  return r >= aspect ? { dw: aspect, dh: aspect / r } : { dw: r, dh: 1 }
}

/** 把 view 换成画在方框里的样式（百分比，方框 = 100%）：图片宽高 + 左上角位置。 */
export function viewBox(v: IconView, img: { w: number; h: number }, aspect: number): { width: number; height: number; left: number; top: number } {
  const c = clampView(v, img, aspect)
  const { dw, dh } = fitSize(img, aspect)
  const iw = dw * c.scale, ih = dh * c.scale
  const wPct = (iw / aspect) * 100, hPct = ih * 100
  // 中心偏移 x、y：以图片自身半宽 / 半高为单位
  return { width: wPct, height: hPct, left: 50 - wPct / 2 - c.x * (wPct / 2), top: 50 - hPct / 2 - c.y * (hPct / 2) }
}

/** 拖动：屏幕上拖了多少像素 → 新的 view（拖的方向 = 图片跟着手走）。frame = 方框在屏幕上的像素宽高。 */
export function dragView(start: IconView, dxPx: number, dyPx: number, frame: { w: number; h: number }, img: { w: number; h: number }, aspect: number): IconView {
  const { dw, dh } = fitSize(img, aspect)
  const iw = (dw * start.scale / aspect) * frame.w, ih = dh * start.scale * frame.h
  return clampView({ x: start.x - dxPx / (iw / 2), y: start.y - dyPx / (ih / 2), scale: start.scale }, img, aspect)
}
