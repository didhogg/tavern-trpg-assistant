// 解析完就知道这张在线底图是不是只能在线看（稿 §10.1）：取一块试试，读不到字节、当普通图片打得开 = 只能在线看。
import type { TileService } from '../../core/map/sources/builders/tiles'
import { tileUrl } from '../../core/map/content/tiles'
import { lngLatToMeters, MERC_C } from '../../core/map/tile-frame'
import { plainImage } from '../../core/map/plain-image'

export async function onlineOnly(s: TileService): Promise<boolean> {
  if (!s.tiles.length || (typeof navigator !== 'undefined' && navigator.onLine === false)) return false
  const z = s.minzoom, m = s.matrix?.[z], n = 2 ** z, [w, so, e, no] = s.bounds, [x, y] = lngLatToMeters((w + e) / 2, (so + no) / 2)
  const t = { z, x: m ? 0 : Math.min(n - 1, Math.max(0, Math.floor((x / MERC_C + 0.5) * n))), y: m ? 0 : Math.min(n - 1, Math.max(0, Math.floor((0.5 - y / MERC_C) * n))) }
  const url = tileUrl(s, t)
  try { await fetch(url.replace(/^http:/i, location.protocol === 'https:' ? 'https:' : 'http:'), { mode: 'cors', credentials: 'omit' }); return false } catch {
    try { await plainImage(url, AbortSignal.timeout(8000)); return true } catch { return false }
  }
}
