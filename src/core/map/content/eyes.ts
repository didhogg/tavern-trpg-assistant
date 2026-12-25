// 放散件时「看内容」的几双眼睛（P8-5-R R1 第 2 步）：线稿、图片小图在界面线程画（只有这里有图片元素），配对和瓦片核对交后台线程。
import type { ImportAnalysis, ImportInput } from './import'
import { alignLines, placeLines, svgBlob, svgLines, type Matcher } from './align'
import { tileFactOf } from './facts'
import { sourceCan } from './home'
import { tileUrl } from './tiles'
import { plainImage } from '../plain-image'
import type { Eyes } from './locate'
import type { ReaderClient } from '../sources/client'
import type { SourceDoc } from '../sources/records'
import type { CatalogItem } from '../sources/types'
import type { TileService } from '../sources/builders/tiles'
import { baseItemOf } from './bases'
import { alike, THUMB } from '../sources/tiles-same'
import type { TileRefSet } from '../sources/worker'
import type { Lines } from '../sources/align-match'

/** 一张瓦片底图 → 后台线程比内容要的说法；不是瓦片 = null。 */
export function tileRefOf(d: SourceDoc, it: CatalogItem | undefined): TileRefSet | null {
  const f = it ? tileFactOf([it]) : undefined, service = it?.detail.service as TileService | undefined
  if (!it || !f || (!d.files.length && !service)) return null
  const dir = it.detail.directory as { root: string; scheme: string } | undefined
  const { id, reader, entry, deps, open } = d
  return { source: { id, reader, entry, deps: [...deps], open: { ...open }, uses: [], view: {} }, min: f.min, max: service ? service.maxzoom : f.max, bounds: f.bounds ?? [-180, -85.0511287798066, 180, 85.0511287798066], ...(dir ? { dir: { root: dir.root, scheme: dir.scheme } } : {}), ...(service ? { service: { ...service } } : {}) }
}
export function browserEyes(a: ImportAnalysis, inputs: readonly ImportInput[], reader: ReaderClient, signal?: AbortSignal): Omit<Eyes, 'shapes'> {
  const doc = (id: string) => a.docs.find((d) => d.id === id)!
  const blob = (id: string): Blob | null => { const f = inputs.find((x) => x.path === doc(id).entry)?.file; return f ? (f instanceof Blob ? f : new Blob([f])) : null }
  const isSvg = (id: string): boolean => !!a.loaded[id]?.items.some((i) => i.kind === 'image/svg+xml')
  const drawn = new Map<string, Promise<Lines>>()
  const small = new Map<string, Promise<Uint8ClampedArray | null>>()
  const thumb = async (id: string): Promise<Uint8ClampedArray | null> => {
    const b = blob(id), size = sourceCan(a, doc(id)).image
    if (!b || !size) return null
    let pic: CanvasImageSource & { close?: () => void }
    if (isSvg(id)) {
      const url = URL.createObjectURL(svgBlob(await b.text(), size, 1024))
      try { const img = new Image(); await new Promise<void>((ok, no) => { img.onload = () => ok(); img.onerror = () => no(new Error('画不了')); img.src = url }); pic = img } finally { URL.revokeObjectURL(url) }
    } else pic = await createImageBitmap(b)
    // 一半一半地缩：一步缩到底会漏掉大半像素，两张一样的图也比不像
    let from: CanvasImageSource = pic
    for (let n = THUMB * 16; n >= THUMB; n /= 2) {
      const c = document.createElement('canvas'); c.width = c.height = n
      const g = c.getContext('2d', { willReadFrequently: n === THUMB })!
      g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, n, n)
      from = c
      if (n === THUMB) { pic.close?.(); return g.getImageData(0, 0, n, n).data }
    }
    return null
  }
  const once = <T>(m: Map<string, Promise<T>>, id: string, run: () => Promise<T>): Promise<T> => { if (!m.has(id)) m.set(id, run()); return m.get(id)! }
  return {
    /** 取本地那份最细的再细一级、这批地点正中间的那一块试一试（深处坏了也看得出来）。 */
    async loads(online, local, at) {
      signal?.throwIfAborted()
      const set = (id: string): TileRefSet | null => tileRefOf(doc(id), baseItemOf(id, a.loaded[id]?.items))
      const net = set(online), near = set(local), s = net?.service
      if (!net || !near || !s) return false
      const z = Math.max(net.min, Math.min(near.max + 1, net.max)), n = 2 ** z, [w, b, e, t] = near.bounds, [lng, lat] = at ?? [(w + e) / 2, (b + t) / 2], rad = (lat * Math.PI) / 180
      const clamp = (v: number): number => Math.min(n - 1, Math.max(0, Math.floor(v * n)))
      const url = tileUrl(s, { z, x: clamp((lng + 180) / 360), y: clamp((1 - Math.asinh(Math.tan(rad)) / Math.PI) / 2) })
      try { await plainImage(url, AbortSignal.timeout(8000)) } catch { return false }
      // 字节读得到 = 网站没拦，只是没东西可比
      try { await fetch(url.replace(/^http:/i, location.protocol === 'https:' ? 'https:' : 'http:'), { mode: 'cors', credentials: 'omit' }); return 'open' } catch { return 'blocked' }
    },
    async lines(picture, geometries, frame) {
      signal?.throwIfAborted()
      const b = blob(picture), size = sourceCan(a, doc(picture)).image
      if (!b || !size || !isSvg(picture)) return null
      const svg = await once(drawn, picture, async () => svgLines(await b.text(), size)), match: Matcher = (x, y, n, direct) => reader.align(x, y, n, direct)
      return frame ? placeLines(match, svg, size, geometries, frame) : alignLines(match, svg, size, geometries)
    },
    async alike(x, y) {
      signal?.throwIfAborted()
      // 一张解不开的图不拖累整批：当作没法比
      const [p, q] = await Promise.all([x, y].map((id) => once(small, id, () => thumb(id).catch(() => null))))
      return p && q ? alike(p, q) : null
    },
    async sameTiles(x, y) {
      signal?.throwIfAborted()
      const set = (id: string): TileRefSet | null => {
        const d = doc(id)
        return tileRefOf(d, baseItemOf(id, a.loaded[id]?.items))
      }
      const p = set(x), q = set(y)
      return p && q ? reader.sameTiles(a.files, [p, q]) : null
    },
  }
}
