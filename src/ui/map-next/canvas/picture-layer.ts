// 单张图片、SVG、视频（规划 §4.9）：网页元素 + CSS 变换矩阵，支持平移、旋转、缩放、镜像。
//   缩放时改的是元素自己的宽高：SVG 才会按新尺寸重新画清楚。连续缩放的途中先拉伸上一次的大小，停手再改宽高，不在每一帧里重画整张 SVG。
import type Layer from 'ol/layer/Layer.js'
import { domLayer } from './stage'

/** 图片像素 → 场景像素：x' = a·x + c·y + e，y' = b·x + d·y + f。 */
export type Affine = readonly [a: number, b: number, c: number, d: number, e: number, f: number]
const SETTLE_MS = 120

export function pictureLayer(el: HTMLImageElement | HTMLVideoElement, size: { w: number; h: number }, zIndex: number, m: Affine = [1, 0, 0, 1, 0, 0]): Layer {
  const box = document.createElement('div')
  box.style.cssText = 'inset:0;overflow:hidden;pointer-events:none'
  el.style.cssText += ';position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;max-height:none'
  box.append(el)
  const lx = Math.hypot(m[0], m[1]) || 1, ly = Math.hypot(m[2], m[3]) || 1
  let sized = 0, timer: ReturnType<typeof setTimeout> | undefined
  const layer = domLayer(box, zIndex, ({ k, ox, oy }) => {
    if (sized !== k) {
      clearTimeout(timer)
      if (!sized) { sized = k; el.style.width = `${size.w * lx * k}px`; el.style.height = `${size.h * ly * k}px` } else timer = setTimeout(() => { sized = 0; layer.changed() }, SETTLE_MS)
    }
    const r = k / sized
    el.style.transform = `matrix(${(m[0] / lx) * r}, ${(m[1] / lx) * r}, ${(m[2] / ly) * r}, ${(m[3] / ly) * r}, ${ox + m[4] * k}, ${oy + m[5] * k})`
  })
  return layer
}
