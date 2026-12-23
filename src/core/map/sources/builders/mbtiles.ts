// MBTiles 瓦片包（P8-rendering 单元 1）：只记头和说明，瓦片要的时候再取（mbtiles-read.ts），和 PMTiles 走同一条路。
import { bytesOf, type Builder } from '../build-core'
import { openMbtiles } from '../mbtiles-read'

export const buildMbtiles: Builder = async (ctx, _key, src) => {
  const m = await openMbtiles(await bytesOf(ctx, src.entry), ctx.sqlWasm)
  try {
    return { items: [{ key: 'tiles', name: 'tiles', kind: `MBTiles 瓦片类型 ${m.header.tileType}`, what: 'picture', count: m.header.numAddressedTiles, detail: { header: m.header, lazyTiles: true, ...(m.metadata.attribution ? { attribution: m.metadata.attribution } : {}) } }],
      problems: m.header.tileType === 1 ? ['里面是矢量瓦片，这个版本还不画'] : [], root: { metadata: m.metadata } }
  } finally { m.close() }
}
