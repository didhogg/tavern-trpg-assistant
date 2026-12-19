// 动图的首帧（A04：小卡上只显示首帧，悬停 / 键盘聚焦时才播；系统「减少动态效果」时一直是首帧，点 ▶ 才播）。
import { ref, type Ref } from 'vue'

export const reducedMotion = (): boolean => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

const cache = new Map<string, Promise<string | null>>()
/** 画首帧成静态图地址；取不到（跨站不让画 / 读不到）= null，调用方就照常显示原图。 */
export function stillOf(url: string): Promise<string | null> {
  let hit = cache.get(url)
  if (!hit) {
    hit = new Promise<string | null>((resolve) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        try {
          const c = document.createElement('canvas')
          c.width = img.naturalWidth || 1; c.height = img.naturalHeight || 1
          c.getContext('2d')!.drawImage(img, 0, 0)
          c.toBlob((b) => resolve(b ? URL.createObjectURL(b) : null), 'image/png')
        } catch { resolve(null) }
      }
      img.onerror = () => resolve(null)
      img.src = url
    })
    cache.set(url, hit)
  }
  return hit
}

/** 全插件同时只播一个音频 / 视频：新的开始播，别的暂停。 */
let current: HTMLMediaElement | null = null
export function playOnly(el: HTMLMediaElement): void {
  if (current && current !== el) current.pause()
  current = el
}
export const stillRef = (): Ref<string | null> => ref<string | null>(null)
