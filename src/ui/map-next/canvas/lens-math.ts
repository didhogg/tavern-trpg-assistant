// 放大镜的两笔算术：里面那张图怎么摆、整个放大镜搁在哪。
import type { Pt } from '../../../core/map/grid'

/** 底图不是铺满摆的（玩家版自带平移缩放）：size = 图片实际大小，m = 图片像素 → 场景坐标。和 picture-layer.ts 同一套。 */
export interface Placed { size: { w: number; h: number }; m: readonly [number, number, number, number, number, number] }

/**
 * 放大镜里的图：让场景里的 at 正好落在圆心 (mid, mid)。放大到现在的 3 倍；原图更细就看到原图一个像素对屏幕一个像素为止。
 * 交回图片元素的宽高和 CSS matrix。
 */
export function lensPicture(at: Pt, placed: Placed | null, scene: { w: number; h: number }, natural: number, k: number, mid: number): { width: number; height: number; matrix: [number, number, number, number, number, number] } {
  const size = placed?.size ?? scene, m = placed?.m ?? [1, 0, 0, 1, 0, 0]
  const sx = Math.hypot(m[0], m[1]) || 1, sy = Math.hypot(m[2], m[3]) || 1
  const zoom = Math.max(k * 3, natural && size.w ? natural / (size.w * sx) : 0)
  return { width: size.w * sx * zoom, height: size.h * sy * zoom, matrix: [m[0] / sx, m[1] / sx, m[2] / sy, m[3] / sy, mid + zoom * (m[4] - at.x), mid + zoom * (m[5] - at.y)] }
}

const GAP = 28
/** top = 画布上边被顶栏和提示条占掉的高度。手指：浮在手指上方，上面放不下翻到下面，再放不下放旁边。鼠标：光标右下，贴边翻过去。 */
export function lensPlace(pointer: Pt, touch: boolean, canvas: { w: number; h: number }, lens: { w: number; h: number }, top: number): Pt {
  const minY = Math.max(4, top + 4), maxX = Math.max(4, canvas.w - lens.w - 4)
  let x = touch ? pointer.x - lens.w / 2 : pointer.x + GAP, y = touch ? pointer.y - lens.h - GAP * 2 : pointer.y + GAP
  if (touch && y < minY) {
    y = pointer.y + GAP * 2
    if (y + lens.h > canvas.h - 4) { y = pointer.y - lens.h / 2; x = pointer.x > canvas.w / 2 ? pointer.x - lens.w - GAP * 2 : pointer.x + GAP * 2 }
  }
  if (!touch && x + lens.w > canvas.w - 4) x = pointer.x - lens.w - GAP
  if (!touch && y + lens.h > canvas.h - 4) y = pointer.y - lens.h - GAP
  return { x: Math.min(Math.max(4, x), maxX), y: Math.max(minY, y) }
}
