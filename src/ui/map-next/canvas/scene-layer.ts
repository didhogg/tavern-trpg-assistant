// 场景里的对象（规划 §4.9）：官方图块（位置、大小、旋转、透明度照作者原值）和笔记图钉。墙、门、灯的画法归 R3。
//   图块贴图读不到 = 原位置画低对比虚线框；秘密的，全知画成半透明 + 虚线外框，限知完全不画。
import { tileOnLevel, type SceneTile } from '../../../core/map/scene-frame'
import { tileFade, under, type Fade, type Walker } from '../../../core/map/roof-fade'
import { piecesUnder } from '../../../core/map/roof-pieces'
import { maskOf, roofOf } from './roof-mask'
import { isVideoSrc, type TileGeom } from '../../../core/map/tile-edit'
import type { Pt } from '../../../core/map/grid'
import { iconSvg } from '../../kit/icon-svg'
import { domLayer, draggable, pinned, Z, type Stage } from './stage'

type Over = Partial<TileGeom> & { alpha?: number }
export interface SceneTilesLayer {
  /** 读不到的贴图地址（去重）和受影响的图块个数。 */
  missing(): { srcs: string[]; tiles: number }
  select(id: string | null): void
  /** 图块和贴图没变，只是位置、大小、旋转、透明度、叠放变了：就地更新（视频不从头播）。 */
  update(tiles: readonly SceneTile[]): void
  /** 谁站在屋顶底下：该淡的淡掉（6C-2 §8）。 */
  under(walkers: readonly Walker[]): void
  /** 拖动中的预览；null = 回到真实值。不写入。 */
  preview(id: string, over: Over | null): void
  destroy(): void
}

/** 普通图块在光下面，头顶的在光上面：两层合成一个用。 */
export function stackedTiles(stage: Stage, tiles: ReadonlyArray<SceneTile & { head?: true }>, o: { level: string; limited: boolean; resolve: (src: string) => Promise<string | null> }): SceneTilesLayer {
  const parts = [false, true].flatMap((head) => { const mine = tiles.filter((t) => !!t.head === head); return mine.length ? [{ head, layer: sceneTilesLayer(stage, mine, { ...o, z: head ? Z.head : Z.tiles }) }] : [] })
  return {
    missing: () => { const all = parts.map((p) => p.layer.missing()); return { srcs: [...new Set(all.flatMap((m) => m.srcs))], tiles: all.reduce((n, m) => n + m.tiles, 0) } },
    select: (id) => { for (const p of parts) p.layer.select(id) },
    under: (walkers) => { for (const p of parts) if (p.head) p.layer.under(walkers) },
    update: (next: ReadonlyArray<SceneTile & { head?: true }>) => { for (const p of parts) p.layer.update(next.filter((t) => !!t.head === p.head)) },
    preview: (id, over) => { for (const p of parts) p.layer.preview(id, over) },
    destroy: () => { for (const p of parts) p.layer.destroy() },
  }
}

export function sceneTilesLayer(stage: Stage, tiles: readonly SceneTile[], o: { level: string; limited: boolean; resolve: (src: string) => Promise<string | null>; z?: number }): SceneTilesLayer {
  const root = document.createElement('div')
  root.className = 'mn-scenetiles'
  root.style.isolation = 'isolate' // 图块自带的叠放序号只在这一层里排，不然会盖到墙门、网格上面
  const srcs = new Set<string>()
  let lost = 0
  const rows = tiles.filter((t) => tileOnLevel(t, o.level) && !(o.limited && t.hidden)).map((t, i) => {
    const el = document.createElement('div'), video = isVideoSrc(t.src), img = document.createElement(video ? 'video' : 'img')
    el.className = `mn-scenetile${t.hidden ? ' is-hidden' : ''}`
    el.dataset.tile = t.id; el.style.zIndex = String(i)
    img.className = `mn-scenetile__img${video ? ' mn-scenetile__video' : ''}`
    if (img instanceof HTMLVideoElement) Object.assign(img, { muted: true, loop: true, autoplay: true, playsInline: true, preload: 'auto' }); else { img.alt = ''; img.draggable = false }
    img.style.objectFit = t.fit === 'fill' || t.fit === 'cover' ? t.fit : 'contain'
    if (t.mirrorX || t.mirrorY) img.style.transform = `scale(${t.mirrorX ? -1 : 1}, ${t.mirrorY ? -1 : 1})`
    el.append(img); root.append(el)
    // 染色：同一张图当蒙版铺一层颜色做正片叠底，透明边照样透明
    let tint: HTMLElement | null = null
    if (t.tint && !video) {
      el.style.isolation = 'isolate'
      tint = document.createElement('div')
      Object.assign(tint.style, { position: 'absolute', inset: '0', background: t.tint, mixBlendMode: 'multiply', pointerEvents: 'none', transform: img.style.transform })
      el.append(tint)
    }
    const miss = (): void => { if (el.classList.contains('is-missing')) return; lost++; srcs.add(t.src); el.classList.add('is-missing'); img.removeAttribute('src'); img.title = t.src || '没有贴图' }
    if (!t.src) miss()
    else void o.resolve(t.src).then((u) => { if (!u) { miss(); return } img.onerror = miss; img.src = u; if (tint) { const size = t.fit === 'fill' ? '100% 100%' : t.fit === 'cover' ? 'cover' : 'contain'; for (const [k, v] of [['mask-image', `url("${u}")`], ['mask-size', size], ['mask-position', 'center'], ['mask-repeat', 'no-repeat']]) { tint.style.setProperty(k!, v!); tint.style.setProperty(`-webkit-${k}`, v!) } } if (img instanceof HTMLVideoElement) void img.play().catch(() => undefined) /* 系统不许自动播放：停在第一帧 */ }).catch(miss)
    return { t, el, img, over: null as Over | null, fade: null as Fade | null, roof: '' }
  })
  const layer = domLayer(root, o.z ?? Z.tiles, ({ k, ox, oy }) => {
    for (const r of rows) {
      const t = { ...r.t, ...r.over }, s = r.el.style
      s.width = `${t.width * k}px`; s.height = `${t.height * k}px`
      s.transformOrigin = `${(t.px - t.x) * k}px ${(t.py - t.y) * k}px`
      s.transform = `translate(${ox + t.x * k}px, ${oy + t.y * k}px) rotate(${t.rotation}deg)`
      const f = r.fade, holes = f?.holes
      s.opacity = String((t.hidden ? t.alpha * 0.5 : t.alpha) * (f && !holes ? f.alpha : 1))
      const mask = holes?.map((h) => `radial-gradient(circle ${h.r * k}px at ${h.x * k}px ${h.y * k}px, rgba(0,0,0,${f!.alpha}) 70%, #000 100%)`).join(',') ?? ''
      if (!r.roof) { s.maskImage = mask; s.maskComposite = 'intersect'; s.setProperty('-webkit-mask-composite', 'source-in') }
    }
  })
  stage.map.addLayer(layer)
  let walkers: readonly Walker[] = []
  /** 整张前景：只淡头上那片（分不出片就整张）。 */
  async function fadeRoof(r: (typeof rows)[number], here: Walker[]): Promise<void> {
    const url = await o.resolve(r.t.src), pieces = url ? await roofOf(url) : null
    const faded = pieces ? piecesUnder(pieces, here.map((w) => ({ u: (w.x - r.t.x) / r.t.width, v: (w.y - r.t.y) / r.t.height }))) : null
    const sig = !here.length ? '' : faded ? [...faded].sort((a, b) => a - b).join() || '' : 'all'
    if (sig === r.roof) return
    r.roof = sig
    r.fade = sig === 'all' ? { alpha: r.t.occlusion!.alpha } : null
    const mask = sig && sig !== 'all' ? `url(${maskOf(pieces!, faded!, r.t.occlusion!.alpha)})` : ''
    r.el.style.maskImage = mask; r.el.style.maskSize = '100% 100%'
    r.el.classList.toggle('is-roof-open', !!sig)
    layer.changed()
  }
  function fade(): void {
    for (const r of rows) {
      if (r.t.kind === 'foreground') { if (r.t.id.startsWith('foreground:')) void fadeRoof(r, under(r.t, walkers)); continue }
      r.fade = tileFade(r.t, walkers)
      r.el.classList.toggle('is-roof-open', !!r.fade)
    }
    layer.changed()
  }
  return {
    under(next) { walkers = next; fade() },
    missing: () => ({ srcs: [...srcs], tiles: lost }),
    select(id) { for (const { t, el } of rows) el.classList.toggle('is-selected', t.id === id) },
    update(next) { next.forEach((t, i) => { const r = rows.find((x) => x.t.id === t.id); if (r) { r.t = t; r.el.style.zIndex = String(i) } }); fade() },
    preview(id, over) { const r = rows.find((x) => x.t.id === id); if (r) { r.over = over; layer.changed() } },
    destroy() { stage.map.removeLayer(layer); for (const { img } of rows) if (img instanceof HTMLVideoElement) { img.pause(); img.removeAttribute('src'); img.load() } }, // 视频要放掉，不然切图后还在后台解码
  }
}

/** gone = 指向的笔记已经删了：灰色，只能看和删。 */
export interface ScenePin { id: string; x: number; y: number; name: string; gone: boolean }
/** 笔记图钉：点一下选中；选中且可写时能拖着搬位置（松手才写；没写成弹回原位）。 */
export function scenePins(stage: Stage, o: { onSelect: (id: string) => void; onMove: (id: string, at: Pt) => Promise<boolean> }): { update(pins: readonly ScenePin[], selected: string | null, movable: boolean, lit?: ReadonlySet<string>): void; destroy(): void } {
  let rows: Array<{ remove(): void }> = [], sig = '', selected: string | null = null, movable = false, els = new Map<string, HTMLElement>()
  const clear = (): void => { for (const r of rows) r.remove(); rows = []; els = new Map() }
  function build(pins: readonly ScenePin[]): void {
    clear()
    for (const p of pins) {
      const el = document.createElement('div')
      el.className = `mn-pin mn-pin--note${p.gone ? ' is-gone' : ''}`
      el.dataset.pin = p.id; el.tabIndex = 0; el.title = p.name
      el.setAttribute('role', 'button'); el.setAttribute('aria-label', `笔记图钉：${p.name}`)
      el.innerHTML = `<span class="mn-pin__dot" aria-hidden="true">${iconSvg('push-pin-fill', 24)}</span>`
      const at = pinned(stage, el, p, [-14, -26])
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter') o.onSelect(p.id) })
      draggable(stage, el, {
        where: () => p, enabled: () => movable && selected === p.id, tap: () => o.onSelect(p.id), move: (q) => at.move(q),
        end: (q, _e, cancelled) => { if (cancelled) at.move(p); else void o.onMove(p.id, { x: Math.round(q.x), y: Math.round(q.y) }).then((ok) => { if (!ok) at.move(p) }) },
      })
      rows.push(at); els.set(p.id, el)
    }
  }
  return {
    update(pins, id, canMove, lit) {
      const next = JSON.stringify(pins)
      if (next !== sig) { sig = next; build(pins) }
      selected = id; movable = canMove
      for (const [k, el] of els) el.classList.toggle('is-selected', k === id || !!lit?.has(k))
    },
    destroy: clear,
  }
}

/** 透下层：点名看得见的下层底图垫在本层底图下面。图片按各层自己的摆法，不接任何指针事件。 */
export function underLayer(stage: Stage, pictures: ReadonlyArray<{ src: string; place: { x: number; y: number; width: number; height: number; px: number; py: number; rotation: number; mirrorX: boolean; mirrorY: boolean } }>, resolve: (src: string) => Promise<string | null>): { destroy(): void } {
  const root = document.createElement('div')
  root.className = 'mn-under'
  root.style.pointerEvents = 'none'
  const rows = pictures.map((p) => {
    const el = document.createElement(isVideoSrc(p.src) ? 'video' : 'img')
    Object.assign(el.style, { position: 'absolute', left: '0', top: '0', maxWidth: 'none' })
    if (el instanceof HTMLVideoElement) Object.assign(el, { muted: true, loop: true, autoplay: true, playsInline: true }); else el.alt = ''
    root.append(el)
    void resolve(p.src).then((u) => { if (u) el.src = u }).catch(() => undefined) // 读不到就不垫，本层照画
    return { el, at: p.place }
  })
  const layer = domLayer(root, Z.base - 2, ({ k, ox, oy }) => {
    for (const { el, at } of rows) {
      const s = el.style
      s.width = `${at.width * k}px`; s.height = `${at.height * k}px`
      s.transformOrigin = `${(at.px - at.x) * k}px ${(at.py - at.y) * k}px`
      s.transform = `translate(${ox + at.x * k}px, ${oy + at.y * k}px) rotate(${at.rotation}deg)${at.mirrorX || at.mirrorY ? ` scale(${at.mirrorX ? -1 : 1}, ${at.mirrorY ? -1 : 1})` : ''}`
    }
  })
  stage.map.addLayer(layer)
  return { destroy: () => { stage.map.removeLayer(layer) } }
}
