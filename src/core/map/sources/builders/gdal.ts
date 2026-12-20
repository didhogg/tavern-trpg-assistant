// GDAL 来源的读取（P8-F）：入口连同依赖文件一起打开（.prj / .dbf / .aux.xml / world file…）；
//   打开选项（CSV 的经纬列等）来自来源记录的读法参数 open.openOptions，原样交 GDAL。
//   矢量：每层一项，对象 = GDAL 按原坐标系给出的要素（FID 为编号）；栅格：gdalinfo 原样结构一项，像素按需从原件读。
//   本身是 XML 的格式（KML）另把整棵原 XML 树存一份，GDAL 不读的样式等原始结构仍可取。
import { bytesOf, entryFiles, putObjects, timed, type Builder } from '../build-core'
import { closeDataset, openDataset, rasterCatalog, startGdal, toGeoJson, vectorCatalog } from '../readers/gdal'
import { parseXml } from '../readers/xml'
import { unzipSync } from 'fflate'

const XML_DRIVERS = new Set(['KML', 'GPX', 'GML'])
/**
 * 格式自己定义了「名字」元素的驱动 → GDAL 给出的字段名（GDAL 驱动文档：GPX 的 <name> → name；KML 的 <name> → Name）。
 * 是格式定义，不是猜名字；没登记的格式没有「原格式明确名称」，名称字段交作者 / 用户定。
 */
const FORMAT_NAME_FIELD: Record<string, string> = { GPX: 'name', KML: 'Name', LIBKML: 'Name' }

export const buildGdal: Builder = async (ctx, key, src) => {
  const g = await startGdal(ctx.gdalDir)
  const { entry, siblings } = await entryFiles(ctx, src)
  const oo = Array.isArray(src.open.openOptions) ? (src.open.openOptions as string[]) : []
  const ds = await openDataset(g, entry, siblings, oo)
  if (!ds) throw new Error(`GDAL 打不开「${src.entry}」`)
  try {
    if (ds.type === 'raster') {
      const r = await rasterCatalog(g, ds)
      const problems: string[] = []
      // 一份文件可以又有栅格又有矢量 / 表（GeoPackage）：栅格项之外，同一个数据集里的矢量图层和无几何表一并读出，不因为先认出栅格就丢掉其余
      const sub = (r.items[0]?.detail as { metadata?: Record<string, Record<string, string>> } | undefined)?.metadata?.SUBDATASETS
      if (sub) { const n = Object.keys(sub).filter((k) => /_NAME$/.test(k)).length; if (n > 1) problems.push(`这个文件里有 ${n} 张栅格表，这次只读第一张`) }
      let items = r.items
      try {
        const v = await vectorCatalog(g, ds)
        if (v.items.length) {
          for (const it of v.items) {
            const fc = await timed(ctx, 'gdal', () => toGeoJson(g, ds, [it.key]))
            const objs = fc.features.map((f) => ({ id: f.id, value: f }))
            if (it.count !== null && it.count >= 0 && objs.length !== it.count) throw new Error(`「${it.key}」GDAL 报 ${it.count} 个，输出 ${objs.length} 个`)
            await putObjects(ctx, key, it.key, objs)
          }
          items = [...r.items, ...v.items]
        }
      } catch (error) {
        // 纯栅格文件没有矢量部分是常态；只有「有图层却读不出」才算问题
        const m = error instanceof Error ? error.message : String(error)
        if (/GDAL 报/.test(m)) throw error
      }
      return { items, problems, root: { driver: r.driver } }
    }
    const v = await vectorCatalog(g, ds)
    for (const it of v.items) {
      const fc = await timed(ctx, 'gdal', () => toGeoJson(g, ds, [it.key]))
      // 对象编号 = GDAL 的要素编号（FID），由统一写入入口核对（没编号 / 精度丢失 / 重号都不发布）
      const objs = fc.features.map((f) => ({ id: f.id, value: f }))
      if (it.count !== null && it.count >= 0 && objs.length !== it.count) throw new Error(`「${it.key}」GDAL 报 ${it.count} 个，输出 ${objs.length} 个`)
      await putObjects(ctx, key, it.key, objs)
    }
    if (XML_DRIVERS.has(v.driver)) {
      const raw = await bytesOf(ctx, src.entry)
      const kmz = /\.kmz$/i.test(src.entry)
      const text = kmz ? (() => { const z = unzipSync(raw); const k = Object.keys(z).find((n) => /\.kml$/i.test(n)); return k ? new TextDecoder().decode(z[k]) : '' })() : new TextDecoder().decode(raw)
      if (text) await ctx.cache.objects.put({ key, item: '#xml', id: 'root', seq: 0, value: parseXml(text) })
    }
    const nameField = FORMAT_NAME_FIELD[v.driver]
    if (nameField) for (const it of v.items) it.detail = { ...it.detail, naming: { field: nameField, by: 'format' } }
    return { items: v.items, problems: [], root: { driver: v.driver, ...v.info } }
  } finally { await closeDataset(g, ds) }
}
