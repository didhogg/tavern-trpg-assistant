// 会动的棋子（动图、视频）：画布只画得出第一帧，所以在棋子位置上另盖一个元素来播（P8-6A）。
// 只播、不接事件；换图、棋子没了就拆掉释放。播不了 = 拆掉，露出画布上的静止画面。
import { onTop, turning } from '../token/labels'
import { coverRect } from '../../../core/map/token-look'
import { bareRect } from '../../../core/map/token-view'
import type { ViewItem } from '../../../core/map/scene-view'
import { pinned, type Stage } from './stage'

const VIDEO = /\.(webm|mp4|m4v|ogv|mov)(\?|#|$)|^data:video\//i
const MOVING = /\.gif(\?|#|$)|^data:image\/gif/i
export const animated = (src: string): boolean => VIDEO.test(src) || MOVING.test(src)
export const isVideo = (src: string): boolean => VIDEO.test(src)

interface Held { el: HTMLDivElement; media: HTMLImageElement | HTMLVideoElement; src: string; at: ReturnType<typeof pinned>; item: ViewItem; dead: boolean }

export function tokenMedia(stage: Stage, resolve: (src: string) => Promise<string | null>, changed: () => void): { sync(items: readonly ViewItem[]): void; /** 这张图播不了。 */ failed(src: string): boolean; place(): void; destroy(): void } {
  const broken = new Set<string>()
  const held = new Map<string, Held>()
  let items: readonly ViewItem[] = []
  const drop = (key: string): void => {
    const h = held.get(key)
    if (!h) return
    if (h.media instanceof HTMLVideoElement) h.media.pause()
    h.media.removeAttribute('src')
    h.at.remove(); held.delete(key)
  }
  function make(i: ViewItem, src: string): Held {
    const el = document.createElement('div'), media = document.createElement(VIDEO.test(src) ? 'video' : 'img')
    el.className = 'mn-tokmedia'; el.dataset.testid = 'map-token-media'; el.append(media)
    if (media instanceof HTMLVideoElement) { media.muted = true; media.loop = true; media.autoplay = true; media.playsInline = true }
    else { media.alt = ''; media.draggable = false }
    const h: Held = { el, media, src, item: i, dead: false, at: pinned(stage, el, { x: 0, y: 0 }, [0, 0]) }
    ;(el.parentElement ?? el).style.pointerEvents = 'none'
    const give = (): void => { h.dead = true; el.hidden = true; broken.add(src); changed() }
    media.addEventListener('error', give)
    media.addEventListener(media instanceof HTMLVideoElement ? 'loadedmetadata' : 'load', () => place())
    void resolve(src).then((url) => {
      if (held.get(i.key) !== h) return
      if (!url) { give(); return }
      media.src = url
      if (media instanceof HTMLVideoElement) void media.play().catch(give)
    }).catch(give)
    return h
  }
  function place(): void {
    const k = 2 ** stage.zoom()
    for (const h of held.values()) {
      const i = h.item
      if (i.shape.type !== 'rect') continue
      const { x, y, width, height } = i.shape, rotation = turning.value?.key === i.key ? turning.value.rotation : i.shape.rotation, square = i.face?.shape === 'square', framed = !!i.face && i.face.shape !== 'none'
      const side = Math.min(width, height), w = (framed ? side : width) * k, hh = (framed ? side : height) * k
      h.at.move({ x: x + (width - (framed ? side : width)) / 2, y: y + (height - (framed ? side : height)) / 2 })
      h.el.style.width = `${w}px`; h.el.style.height = `${hh}px`
      h.el.style.borderRadius = framed && !square ? '50%' : '0'
      h.el.style.overflow = framed || i.face?.view ? 'hidden' : ''
      h.el.style.border = framed && i.face!.ring ? `${Math.max(1.5, (w / 2) * 0.12)}px solid ${i.face!.ring}` : '0'
      h.el.style.transform = `rotate(${rotation}deg)`
      ;(h.el.parentElement ?? h.el).style.zIndex = String(onTop.value.indexOf(i.key) + 1)
      h.el.style.opacity = String((i.secret ? 0.55 : 1) * (i.alpha ?? 1))
      const natural = h.media instanceof HTMLVideoElement ? [h.media.videoWidth, h.media.videoHeight] : [h.media.naturalWidth, h.media.naturalHeight]
      if (framed && natural[0] && natural[1]) {
        const inner = w - 2 * parseFloat(h.el.style.border || '0'), at = coverRect(natural[0], natural[1], inner, inner, i.face!.view)
        Object.assign(h.media.style, { position: 'absolute', left: `${inner / 2 + at.x}px`, top: `${inner / 2 + at.y}px`, width: `${at.width}px`, height: `${at.height}px`, maxWidth: 'none', objectFit: 'fill' })
      } else if (!framed && i.face?.view && natural[0] && natural[1]) {
        const fit = Math.min(w / natural[0], hh / natural[1]), at = bareRect(natural[0] * fit, natural[1] * fit, w, hh, i.face.view)
        Object.assign(h.media.style, { position: 'absolute', left: `${w / 2 + at.x}px`, top: `${hh / 2 + at.y}px`, width: `${at.width}px`, height: `${at.height}px`, maxWidth: 'none', objectFit: 'fill' })
      } else Object.assign(h.media.style, { position: '', left: '', top: '', width: '', height: '', objectFit: framed ? 'cover' : 'contain' })
      h.media.style.transform = `scale(${i.art?.scaleX ?? 1}, ${i.art?.scaleY ?? 1})`
    }
  }
  const off = stage.onMove(place)
  return {
    sync(next) {
      items = next
      const want = new Map(items.filter((i) => i.category === 'token' && i.shape.type === 'rect' && i.art && animated(i.art.src)).map((i) => [i.key, i]))
      for (const [key, h] of held) if (want.get(key)?.art?.src !== h.src) drop(key)
      for (const [key, i] of want) {
        const h = held.get(key)
        if (h) h.item = i
        else held.set(key, make(i, i.art!.src))
      }
      place()
    },
    failed: (src) => broken.has(src),
    place,
    destroy() { off?.(); for (const key of [...held.keys()]) drop(key) },
  }
}
