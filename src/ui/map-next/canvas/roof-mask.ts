// 整张前景的遮罩：读一次像素分片（6C-2 §8）。读不到、只有一片、超过 64 片 = null，整张一起淡。
import { MAX_PIECES, roofPieces, type RoofPieces } from '../../../core/map/roof-pieces'

const cache = new Map<string, Promise<RoofPieces | null>>()
export function roofOf(url: string): Promise<RoofPieces | null> {
  let hit = cache.get(url)
  if (!hit) cache.set(url, hit = read(url))
  return hit
}
async function read(url: string): Promise<RoofPieces | null> {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = url
  try {
    await img.decode()
    const k = Math.min(1, 2048 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k))
    const canvas = document.createElement('canvas')
    canvas.width = w; canvas.height = h
    const g = canvas.getContext('2d', { willReadFrequently: true })!
    g.drawImage(img, 0, 0, w, h)
    const data = g.getImageData(0, 0, w, h).data, alpha = new Uint8Array(w * h)
    for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3]!
    const pieces = roofPieces(alpha, w, h)
    return pieces.count > 1 && pieces.count <= MAX_PIECES ? pieces : null
  } catch (e) { console.warn('[trpg] 前景图读不到像素，整张一起淡', e); return null }
}
/** 一张遮罩图：淡掉的片是 alpha，别的照常。 */
export function maskOf(p: RoofPieces, faded: ReadonlySet<number>, alpha: number): string {
  const canvas = document.createElement('canvas')
  canvas.width = p.width; canvas.height = p.height
  const g = canvas.getContext('2d')!, out = g.createImageData(p.width, p.height), low = Math.round(alpha * 255)
  for (let i = 0; i < p.ids.length; i++) out.data[i * 4 + 3] = !p.ids[i] ? 0 : faded.has(p.ids[i]!) ? low : 255 // 不属于任何片的不画（照 Atlas）
  g.putImageData(out, 0, 0)
  return canvas.toDataURL('image/png')
}
