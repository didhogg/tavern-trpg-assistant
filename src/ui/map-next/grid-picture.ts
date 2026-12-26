// 自动对齐要看的画面：在页面里把底图缩到最长边 2048、转成灰度（后台线程里不指望能画图，WebKit 不保险），再交后台线程。
import { grayFromCanvasSource } from '../../core/map/grid-detect/grayImage'
import type { GridPicture } from '../../core/map/grid-detect/client'

export const DETECT_SIDE = 2048

/** 读不了画面（打不开、网站不许读像素、图太小）= null。 */
export async function readGridPicture(url: string): Promise<GridPicture | null> {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = url
  try {
    await img.decode()
    const width = img.naturalWidth, height = img.naturalHeight
    if (width < 64 || height < 64) return null
    const image = grayFromCanvasSource(img, width, height, DETECT_SIDE)
    return image ? { image, size: { width, height } } : null
  } catch (e) {
    console.warn('[trpg-assistant] 这张底图读不了画面，不能自动找格线', e)
    return null
  }
}
