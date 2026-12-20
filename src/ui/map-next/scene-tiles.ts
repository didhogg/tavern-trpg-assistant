// 画布上的场景图块（P8-5B1 §8B）：官方场景里每个图块一张图，按各自的位置、大小、旋转、透明度画；贴图读不到 = 原位置画一个低对比虚线框（大小、旋转照原值）。
//   图块是可独立选取的场景物件（身份、锚点、尺寸、旋转都保留，B2 接点选）；这里只负责画。作者设为隐藏的：全知画成 50% 透明 + 虚线外框，限知完全不画。
//   Leaflet 的 imageOverlay 不会旋转，所以每个图块用一个绝对定位的 div（CSS 旋转），随缩放 / 平移重新摆。
import L from 'leaflet'
import { tileOnLevel, type SceneTile } from '../../core/map/scene-frame'
import { isVideoSrc, type TileGeom } from '../../core/map/tile-edit'

export interface SceneTilesOpts { level: string; limited: boolean; pane: string; resolve: (src: string) => Promise<string | null> }
export interface SceneTilesLayer {
  missing: string[]; /** 贴图读不到的图块个数（missing 是不同的贴图地址）。 */ missingTiles: number; count: number
  /** 选中的图块画细外框（随旋转）和四角小点；null = 不选。 */
  select(id: string | null): void
  /** 图块的事实变了（移动、缩放、旋转、透明度、叠放）但图块和贴图没变：就地更新，不重建图片（视频不会从头播）。 */
  update(tiles: readonly SceneTile[]): void
  /** 拖动中的预览外框 / 透明度；null = 回到真实值。不写入。 */
  preview(id: string, over: (Partial<TileGeom> & { alpha?: number }) | null): void
  destroy(): void
}

export function attachSceneTiles(lf: L.Map, tiles: readonly SceneTile[], o: SceneTilesOpts): SceneTilesLayer {
  const shown = tiles.filter((t) => tileOnLevel(t, o.level) && !(o.limited && t.hidden))
  const root = lf.getPane(o.pane)!.appendChild(L.DomUtil.create('div', 'mn-scenetiles'))
  const missing: string[] = []
  let missingTiles = 0
  const rows = shown.map((t, i) => {
    const el = L.DomUtil.create('div', 'mn-scenetile', root)
    el.style.zIndex = String(i)
    el.dataset.tile = t.id
    if (t.hidden) el.classList.add('is-hidden')
    el.style.opacity = String(t.hidden ? t.alpha * 0.5 : t.alpha)
    const video = isVideoSrc(t.src)
    // 视频图块：静音循环自动播放（官方 video.loop / autoplay / volume 都按作者写的，没写按静音循环）；切图 / 销毁时放掉，读不到 = 虚线框 + 说明
    const img = (video ? L.DomUtil.create('video', 'mn-scenetile__img mn-scenetile__video', el) : L.DomUtil.create('img', 'mn-scenetile__img', el)) as HTMLImageElement & HTMLVideoElement
    if (video) { img.muted = true; img.loop = true; img.autoplay = true; img.playsInline = true; img.controls = false; img.preload = 'auto' }
    else img.alt = ''
    img.style.objectFit = t.fit === 'fill' ? 'fill' : t.fit === 'cover' ? 'cover' : 'contain'
    if (t.mirrorX || t.mirrorY) img.style.transform = `scale(${t.mirrorX ? -1 : 1}, ${t.mirrorY ? -1 : 1})`
    img.draggable = false
    const miss = (): void => { if (!el.classList.contains('is-missing')) missingTiles++; if (!missing.includes(t.src)) missing.push(t.src); el.classList.add('is-missing'); img.removeAttribute('src'); img.title = t.src || '没有贴图' }
    if (!t.src) miss()
    else void o.resolve(t.src).then((u) => { if (!u) miss(); else { img.onerror = miss; img.src = u; if (video) void img.play().catch(() => { /* 自动播放被浏览器拦下不算读不到；静音视频一般能播，真不能播就停在第一帧 */ }) } }).catch(miss)
    return { t, el, img, video, over: null as (Partial<TileGeom> & { alpha?: number }) | null }
  })
  const place = (): void => {
    const k = 2 ** lf.getZoom()
    for (const row of rows) {
      const { el } = row
      const t = row.over ? { ...row.t, ...row.over } : row.t
      const p = lf.latLngToLayerPoint([-t.y, t.x]) // 左上角
      el.style.width = `${t.width * k}px`
      el.style.height = `${t.height * k}px`
      el.style.transformOrigin = `${(t.px - t.x) * k}px ${(t.py - t.y) * k}px`
      el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${t.rotation}deg)`
    }
  }
  lf.on('zoom viewreset move zoomend moveend resize', place)
  place()
  const select = (id: string | null): void => { for (const { t, el } of rows) el.classList.toggle('is-selected', t.id === id) }
  const style = (row: (typeof rows)[number]): void => {
    const t = row.over ? { ...row.t, ...row.over } : row.t
    row.el.style.opacity = String(t.hidden ? t.alpha * 0.5 : t.alpha)
  }
  const update = (next: readonly SceneTile[]): void => {
    const byId = new Map(next.map((t, i) => [t.id, { t, i }]))
    for (const row of rows) { const n = byId.get(row.t.id); if (!n) continue; row.t = n.t; row.el.style.zIndex = String(n.i); style(row) }
    place()
  }
  const preview = (id: string, over: (Partial<TileGeom> & { alpha?: number }) | null): void => {
    const row = rows.find((r) => r.t.id === id)
    if (!row) return
    row.over = over; style(row); place()
  }
  const destroy = (): void => {
    lf.off('zoom viewreset move zoomend moveend resize', place)
    for (const r of rows) if (r.video) { const v = r.img as unknown as HTMLVideoElement; v.pause(); v.removeAttribute('src'); v.load() } // 视频要放掉，不然切图后后台还在解码
    root.remove()
  }
  return { missing, get missingTiles() { return missingTiles }, count: rows.length, select, update, preview, destroy }
}
