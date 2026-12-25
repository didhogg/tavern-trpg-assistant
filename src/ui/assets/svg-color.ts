// 一张图按给的颜色该画哪个地址：只有没写颜色的 SVG 换成上好色的一份，别的原样。画布和界面里的小图同一份。
import { paintSvg } from '../../core/map/svg-paint'
import { svgUrl } from './tiles'

const done = new Map<string, Promise<string>>()
export const maybeSvg = (url: string, src = url): boolean => /^data:image\/svg|\.svg(?:$|[?#])/i.test(src) || /^data:image\/svg/i.test(url)

export function svgColored(url: string, color: string): Promise<string> {
  const key = `${color}\n${url}`
  let hit = done.get(key)
  if (!hit) {
    hit = (async () => {
      try {
        const text = paintSvg(await (await fetch(url)).text(), color)
        return text === null ? url : svgUrl(text)
      } catch (error) { console.warn('[trpg-assistant] 读不到这张图的内容，照原样画', error); done.delete(key); return url }
    })()
    done.set(key, hit)
  }
  return hit
}
