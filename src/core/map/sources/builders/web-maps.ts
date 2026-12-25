// 一个文件一张地图的两种公开格式（P8-rendering 单元 1）：读法在 readers/，这里只取原件、写缓存。
import { textOf, type Builder } from '../build-core'
import { readFandom } from '../readers/fandom'
import { readUmap } from '../readers/umap'
import { write } from './json'

/** CSS 颜色写法（颜色名、rgb()…）→ #rrggbb：交给浏览器自己认；认不得 = null。 */
const colors = new Map<string, string | null>()
export function cssHex(css: string): string | null {
  const v = css.trim().toLowerCase()
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(v)) return v
  if (colors.has(v)) return colors.get(v)!
  let out: string | null = null
  if (typeof OffscreenCanvas !== 'undefined') {
    const g = new OffscreenCanvas(1, 1).getContext('2d')
    if (g) { const tries = ['#000001', '#000002'].map((seed) => { g.fillStyle = seed; g.fillStyle = v; return String(g.fillStyle) }); if (tries[0] === tries[1] && /^#[0-9a-f]{6}$/i.test(tries[0]!)) out = tries[0]! }
  }
  colors.set(v, out)
  return out
}
export const buildUmap: Builder = async (ctx, key, src) => write(ctx, key, readUmap(JSON.parse(await textOf(ctx, src.entry)) as Record<string, unknown>, cssHex))
export const buildFandom: Builder = async (ctx, key, src) => write(ctx, key, readFandom(JSON.parse(await textOf(ctx, src.entry)) as Record<string, unknown>, src.open.pages === true))
