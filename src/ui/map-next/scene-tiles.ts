// 画布上的场景图块（P8-5B1 §8B）：官方场景里每个图块一张图，按各自的位置、大小、旋转、透明度画；贴图读不到 = 原位置画一个低对比虚线框（大小、旋转照原值）。
//   图块是可独立选取的场景物件（身份、锚点、尺寸、旋转都保留，B2 接点选）；这里只负责画。作者设为隐藏的：全知画成 50% 透明 + 虚线外框，限知完全不画。
//   Leaflet 的 imageOverlay 不会旋转，所以每个图块用一个绝对定位的 div（CSS 旋转），随缩放 / 平移重新摆。
import L from 'leaflet'
import { tileOnLevel, type SceneTile } from '../../core/map/scene-frame'

export interface SceneTilesOpts { level: string; limited: boolean; pane: string; resolve: (src: string) => Promise<string | null> }
export interface SceneTilesLayer { missing: string[]; /** 贴图读不到的图块个数（missing 是不同的贴图地址）。 */ missingTiles: number; count: number; /** 选中的图块画细外框（随旋转）和四角小点；null = 不选。 */ select(id: string | null): void; destroy(): void }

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
    const img = L.DomUtil.create('img', 'mn-scenetile__img', el)
    img.alt = ''
    img.style.objectFit = t.fit === 'fill' ? 'fill' : t.fit === 'cover' ? 'cover' : 'contain'
    if (t.mirrorX || t.mirrorY) img.style.transform = `scale(${t.mirrorX ? -1 : 1}, ${t.mirrorY ? -1 : 1})`
    img.draggable = false
    const miss = (): void => { if (!el.classList.contains('is-missing')) missingTiles++; if (!missing.includes(t.src)) missing.push(t.src); el.classList.add('is-missing'); img.removeAttribute('src'); img.title = t.src || '没有贴图' }
    if (!t.src) miss()
    else void o.resolve(t.src).then((u) => { if (!u) miss(); else { img.onerror = miss; img.src = u } }).catch(miss)
    return { t, el }
  })
  const place = (): void => {
    const k = 2 ** lf.getZoom()
    for (const { t, el } of rows) {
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
  return { missing, get missingTiles() { return missingTiles }, count: rows.length, select, destroy: () => { lf.off('zoom viewreset move zoomend moveend resize', place); root.remove() } }
}
