// 棋子长什么样，只听这一个函数（P8-6A 返工 §5.3）：地图、右栏、队伍栏、左栏小头像、换皮窗口的预览都读它。纯函数。
//   本插件放的棋子一律带 appearance（没改过 = 空对象）；导入原件没有这一格 = 照原图，不加框不裁。
import { MAP_FLAG } from './data'
import type { TokenAppearance } from './token-data'

import { clampTokenView, type TokenView } from './token-view'
export type { TokenView }
export interface TokenLook {
  /** 要画的图；空 = 画首字。 */
  src: string
  shape: 'round' | 'square' | 'none'
  ring: string | null
  back: string | null
  view?: TokenView
  /** 图自己的缩放和镜像（官方 texture.scaleX / Y）；都是 1 时不给。 */
  scale?: [number, number]
  letter: string
  framed: boolean
}

/** 阵营框色（官方 TOKEN_DISPOSITIONS：1 友善、0 中立、-1 敌对、-2 秘密）。只在这里算。 */
const RING: Record<string, string> = { '1': '#4f9d5d', '0': '#c9a13b', '-1': '#c9574b', '-2': '#7a5aa8' }
export const ringOf = (disposition: unknown): string => RING[String(Number(disposition ?? 0))] ?? RING['0']!
export const BARE_BACK = '#3f3a36'

const SHOWABLE = /^(https?:|data:(image|video)\/|blob:|trpg-asset\/)/i
/** 能当图用的地址：官方内部默认图（人影、角色剪影）算没有。和人物头像 shownAvatar 同一个认法。 */
export const usableImage = (src: unknown): string => (typeof src === 'string' && SHOWABLE.test(src) && !src.endsWith('mystery-man.svg') ? src : '')

interface Looked { name?: unknown; disposition?: unknown; texture?: unknown; flags?: unknown }
/** person = 这个人现在的头像（没有人物卡的不给）。 */
export function tokenLook(token: Looked, person?: string | null): TokenLook {
  const flags = (token.flags as Record<string, { appearance?: TokenAppearance; personId?: string } | undefined> | undefined)?.[MAP_FLAG]
  const appearance = flags?.appearance
  const texture = (token.texture as { src?: unknown } | undefined)?.src
  // 导入原件的图可能是包里的相对路径：照原样画，只把认得出的默认人影当没有
  const own = !appearance && typeof texture === 'string' && !texture.endsWith('mystery-man.svg') && !texture.startsWith('systems/') ? texture : usableImage(texture)
  const src = own || usableImage(person)
  const fit = (own ? token.texture : {}) as { scaleX?: unknown; scaleY?: unknown }, scale: [number, number] = [Number(fit.scaleX ?? 1) || 1, Number(fit.scaleY ?? 1) || 1]
  const shape = appearance?.shape ?? (appearance || !src ? 'round' : 'none')
  const framed = shape !== 'none'
  return {
    src, shape, framed,
    ring: framed ? appearance?.ring ?? ringOf(token.disposition) : null,
    back: appearance?.back ?? (framed && !src ? BARE_BACK : null),
    ...(appearance?.view ? { view: appearance.view } : {}),
    ...(scale[0] !== 1 || scale[1] !== 1 ? { scale } : {}),
    letter: [...String(token.name ?? '')][0] ?? '',
  }
}

/** 这枚棋子自己有没有图、是哪张（官方默认人影不算）。判断「有没有图」只用这一个。 */
export const ownImage = (token: object): string => tokenLook(token as Looked).src

/**
 * 有框的图怎么摆：铺满框；竖图顶边对齐、横图居中；位移和缩放从这个默认位置算起。
 * 坐标以框中心为原点，框宽高 w × h。地图画布、盖上去的动图、头像小圆、换皮窗口同一个算式。
 */
export function coverRect(imageWidth: number, imageHeight: number, w: number, h: number, view?: TokenView): { x: number; y: number; width: number; height: number } {
  const fit = Math.max(w / imageWidth, h / imageHeight), dw = imageWidth * fit, dh = imageHeight * fit
  // 读到旧的越界值也不露空（token-view.ts）
  const v = view ? clampTokenView(view, { w: imageWidth, h: imageHeight }, true) : undefined
  const top = imageHeight > imageWidth ? -h / 2 : -dh / 2, zoom = v?.scale ?? 1
  return { x: (-dw / 2) * zoom + (v?.x ?? 0) * w, y: top * zoom + (v?.y ?? 0) * h, width: dw * zoom, height: dh * zoom }
}
