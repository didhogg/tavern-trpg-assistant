// 棋子取景（P8-6A §8.7）。纯函数；坐标以框中心为原点，框的边长算 1。
//   有框：图铺满框（竖图顶边对齐、横图居中），view 从这个默认位置起算；无框：图整张放进格子，view 从正中起算。
export interface TokenView { x: number; y: number; scale: number }
export interface Size { w: number; h: number }

export const VIEW_MIN = 0.5, VIEW_MAX = 4
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v)) + 0

/** 默认位置下图有多大（框 = 1×1）和它的上边。 */
function framedBase(img: Size): { dw: number; dh: number; top: number } {
  const fit = Math.max(1 / img.w, 1 / img.h), dw = img.w * fit, dh = img.h * fit
  return { dw, dh, top: img.h > img.w ? -0.5 : -dh / 2 }
}
/** 无框：dw dh = 缩放 1 时图占格子的几分之几。两个方向各留住 0.707，叠起来面积至少一半在格子里（放大后图比格子大时按格子算）。 */
function clampBare(view: TokenView, dw: number, dh: number): TokenView {
  const scale = clamp(view.scale, VIEW_MIN, VIEW_MAX)
  const reach = (size: number): number => Math.max(0, (1 + size) / 2 - Math.SQRT1_2 * Math.min(size, 1))
  return { x: clamp(view.x, -reach(dw * scale), reach(dw * scale)), y: clamp(view.y, -reach(dh * scale), reach(dh * scale)), scale }
}
/**
 * 拖不出框：有框时图始终盖满框（缩到盖不满的那个方向居中、允许留边）；无框时至少留一半在格子里。
 * 拖动、滚轮、滑杆、换框形、换图、读到旧的越界值都过它。
 */
export function clampTokenView(view: TokenView, img: Size, framed: boolean): TokenView {
  const scale = clamp(view.scale, VIEW_MIN, VIEW_MAX)
  if (!framed) { const fit = 1 / Math.max(img.w, img.h); return clampBare(view, img.w * fit, img.h * fit) }
  const { dw, dh, top } = framedBase(img), iw = dw * scale, ih = dh * scale
  const x = iw < 1 ? 0 : clamp(view.x, 0.5 - iw / 2, iw / 2 - 0.5)
  const y = ih < 1 ? -ih / 2 - top * scale + 0 : clamp(view.y, 0.5 - top * scale - ih, -0.5 - top * scale)
  return { x, y, scale }
}

/** 一张已经按「适应方式」算好大小的图（无框）再缩放平移；w h = 格子。 */
export function bareRect(dw: number, dh: number, w: number, h: number, view?: TokenView): { x: number; y: number; width: number; height: number } {
  const v = view ? clampBare(view, dw / w, dh / h) : { x: 0, y: 0, scale: 1 }
  return { x: (-dw * v.scale) / 2 + v.x * w, y: (-dh * v.scale) / 2 + v.y * h, width: dw * v.scale, height: dh * v.scale }
}

/**
 * 素材卡的取景（整张放进方框、再放大；x y 是图中心偏移，单位半个图宽 / 高）换成棋子的取景：
 * 素材预览里看到的那一块 = 图上看到的那一块。
 */
export function viewFromAsset(view: TokenView, img: Size, framed: boolean): TokenView {
  const fit = Math.min(1 / img.w, 1 / img.h), iw = img.w * fit * view.scale, ih = img.h * fit * view.scale
  const cx = (-view.x * iw) / 2 + 0, cy = (-view.y * ih) / 2 + 0
  if (!framed) return { x: cx, y: cy, scale: view.scale }
  const { dw, dh, top } = framedBase(img), scale = iw / dw
  return { x: cx, y: cy - top * scale - (dh * scale) / 2 + 0, scale }
}

/** 素材卡上给棋子设过的样子（形状、框色、底色、取景、占格）换成棋子的字段；没设过的项不写 = 用默认。img = 图的原始大小（换算取景要用）。 */
export function lookFromAsset(settings: Record<string, unknown>, img: Size | null): { shape?: 'square' | 'none'; ring?: string; back?: string; view?: TokenView; width?: number; height?: number } {
  const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : d)
  const shape = settings.shape === 'square' || settings.shape === 'none' ? settings.shape : undefined
  const view = settings.view as TokenView | undefined, moved = !!view && (view.x !== 0 || view.y !== 0 || view.scale !== 1)
  const width = num(settings.width, 1), height = num(settings.height, 1)
  return {
    ...(shape ? { shape } : {}),
    ...(typeof settings.ring === 'string' && settings.ring ? { ring: settings.ring } : {}),
    ...(typeof settings.back === 'string' && settings.back ? { back: settings.back } : {}),
    ...(moved && img ? { view: viewFromAsset(view!, img, shape !== 'none') } : {}),
    ...(width !== 1 || height !== 1 ? { width, height } : {}),
  }
}
