// 画布上的瓦片底图（P8-5B1，执行规划 §4.2）：一层上的几份本地栅格瓦片（PMTiles）按「真实缩放级优先、重叠按用户顺序、缺块下层补位」叠着画。
//   复用：pmtiles 官方库的 leafletRasterLayer（Leaflet GridLayer：取块、取消、释放 blob 地址、缺块不画，BSD-3）和 PMTiles 类（只读头、目录和用到的那几块，不整份解析）。
//   自写的只有两件事（官方库没有）：① 场景坐标 → 真实瓦片 z/x/y 的换算（core/map/tile-frame.ts 的框架，Leaflet CRS.Simple + 自己加上 zRef（GridLayer 没有 zoomOffset））；② 几份叠放（layerStatesAt）。
//   场景像素 1 个 = 最细一级瓦片的 1 个像素，所以 Leaflet 的瓦片级别 = 真实级别 − zRef（≤ 0）。
import L from 'leaflet'
import { PMTiles, leafletRasterLayer, TileType, type Header } from 'pmtiles'
import { BytesSource } from '../../core/map/sources/pmtiles-read'
import { TileDirSource, describeDir, dirHeader, tileGroups } from '../../core/map/sources/readers/tile-dir'
import { layerStatesAt, tileOrigin, type TileFrame } from '../../core/map/tile-frame'

export interface TileBaseInput { id: string; name: string; bytes: Uint8Array; /** 用户设的顺序，0 = 最上面。 */ order: number }
export interface TileBaseInfo { id: string; name: string; header: Header; raster: boolean }
export interface TileCounters { failed: number; shown: number; /** 最近一次读块出错的原因（给排查和「读不到」提示用）。 */ lastError: string }

/** 读一份 PMTiles 的头（只读开头那一段，不扫目录）。 */
export async function readTileInfo(b: TileBaseInput): Promise<TileBaseInfo & { pm: PMTiles }> {
  const pm = new PMTiles(new BytesSource(b.bytes, b.id))
  const header = await pm.getHeader()
  return { id: b.id, name: b.name, header, raster: header.tileType !== TileType.Mvt && header.tileType !== TileType.Mlt, pm }
}

/** 读一份瓦片目录（描述文件 + 依赖里的瓦片）：头按目录里实际有的瓦片算，取块走 TileDirSource（和 PMTiles 类同样的 getHeader / getZxy，其余画法共用）。读不了 = null。 */
export async function readDirInfo(s: { id: string; name: string; entry: string; files: ReadonlyArray<{ path: string; asset: string }> }, bytes: (asset: string) => Promise<Uint8Array | null>): Promise<(TileBaseInfo & { pm: PMTiles }) | null> {
  const ef = s.files.find((f) => f.path === s.entry)
  const eb = ef ? await bytes(ef.asset) : null
  if (!eb) return null
  const text = new TextDecoder().decode(eb)
  let json: unknown
  try { json = JSON.parse(text) } catch { json = undefined }
  const d = describeDir(s.entry, text, json)
  const root = s.entry.split('/').slice(0, -1).join('/')
  const g = tileGroups(s.files.map((f) => f.path)).find((x) => x.root === root)
  if (!d || 'problem' in d || !g) return null
  const asset = new Map(s.files.map((f) => [f.path, f.asset]))
  const src = new TileDirSource(g.tiles, d.ok.scheme, async (path) => { const a = asset.get(path); return a ? bytes(a) : null })
  const header = dirHeader(g.tiles, d.ok.scheme) as unknown as Header
  return { id: s.id, name: s.name, header, raster: true, pm: { getHeader: async () => header, getZxy: (z: number, x: number, y: number) => src.getZxy(z, x, y) } as unknown as PMTiles }
}

export interface TileLayers {
  /** 重新按当前缩放排叠放（缩放结束时调）。 */
  refresh(): void
  /** 当前视野里取不到的块数（读出错 / 文件损坏；没有这一块不算）。 */
  counters(): TileCounters
  /** 实际能画的最大「真实瓦片级别」（各份最高的）。 */
  maxNative: number
  destroy(): void
}

/**
 * 把几份瓦片挂到地图上。frame = 这一层的框架（tile-frame.ts）；pane = 放底图的 Leaflet pane；bounds = 场景范围（只请求这个范围里的块）。
 * 不能画的（矢量瓦片）不挂，交回给调用方去提示。
 */
export function attachTileLayers(lf: L.Map, frame: TileFrame, infos: ReadonlyArray<TileBaseInfo & { pm: PMTiles; order: number }>, opts: { pane: string; bounds: L.LatLngBounds }): TileLayers {
  const stats: TileCounters = { failed: 0, shown: 0, lastError: '' }
  const rows = infos.filter((i) => i.raster).map((i) => {
    const min = Math.max(i.header.minZoom, frame.zAlign), max = Math.max(min, i.header.maxZoom)
    // 官方库的图层直接用 Leaflet 的格子号去取块：包一层，把「场景里的第 (x, y) 格」换成「真实瓦片号」，取不到的记一笔、不抛错
    const proxy = {
      getHeader: () => i.pm.getHeader(),
      getZxy: async (z: number, x: number, y: number, signal?: AbortSignal) => {
        // Leaflet 的 GridLayer 给的 z 是「场景里的瓦片级别」（≤ 0，最细一级 = 0）；真实瓦片级别 = z + zRef（zoomOffset 只有 TileLayer 才处理，GridLayer 不管）
        const zm = z + frame.zRef
        const o = tileOrigin(frame, zm)
        if (!o) return undefined
        try { const t = await i.pm.getZxy(zm, o.x + x, o.y + y, signal); if (t) stats.shown++; return t } catch (e) { if ((e as { name?: string }).name !== 'AbortError') { stats.failed++; stats.lastError = e instanceof Error ? e.message : String(e) } return undefined }
      },
    } as unknown as PMTiles
    const layer = leafletRasterLayer(proxy, {
      pane: opts.pane, tileSize: 256, bounds: opts.bounds,
      minNativeZoom: min - frame.zRef, maxNativeZoom: max - frame.zRef, maxZoom: 40, minZoom: -40,
      keepBuffer: 1, updateWhenZooming: false, className: 'mn-tilelayer',
    }) as L.GridLayer
    layer.addTo(lf)
    return { id: i.id, minZoom: min, maxZoom: max, order: i.order, layer }
  })
  const refresh = (): void => {
    const zm = Math.round(lf.getZoom()) + frame.zRef
    const states = new Map(layerStatesAt(rows.map(({ id, minZoom, maxZoom, order }) => ({ id, minZoom, maxZoom, order })), zm).map((s) => [s.id, s]))
    for (const r of rows) {
      const st = states.get(r.id)!
      r.layer.setZIndex(st.z)
      const on = lf.hasLayer(r.layer)
      if (st.show && !on) r.layer.addTo(lf)
      else if (!st.show && on) r.layer.remove()
    }
  }
  lf.on('zoomend', refresh)
  refresh()
  return {
    refresh,
    counters: () => ({ ...stats }),
    maxNative: rows.length ? Math.max(...rows.map((r) => r.maxZoom)) : frame.zRef,
    destroy: () => { lf.off('zoomend', refresh); for (const r of rows) r.layer.remove() },
  }
}
