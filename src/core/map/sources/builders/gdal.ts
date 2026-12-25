// GDAL 来源的读取（P8-F）：入口连同依赖文件一起打开（.prj / .dbf / .aux.xml / world file…）；
//   打开选项（CSV 的经纬列等）来自来源记录的读法参数 open.openOptions，原样交 GDAL。
//   矢量：每层一项，对象 = GDAL 按原坐标系给出的要素（FID 为编号）；栅格：gdalinfo 原样结构一项，像素按需从原件读。
//   本身是 XML 的格式（KML）另把整棵原 XML 树存一份，GDAL 不读的样式等原始结构仍可取。
import { bytesOf, entryFiles, putObjects, timed, type Builder } from '../build-core'
import { guessedNaming } from '../readers/name-column'
import { closeDataset, openDataset, rasterCatalog, startGdal, tableColumns, toGeoJson, vectorCatalog } from '../readers/gdal'
import { inDegrees } from '../readers/degrees'
import { parseXml } from '../readers/xml'
import { unzipSync } from 'fflate'

const XML_DRIVERS = new Set(['KML', 'GPX', 'GML'])
/**
 * 格式自己定义了「名字」元素的驱动 → GDAL 给出的字段名（GDAL 驱动文档：GPX 的 <name> → name；KML 的 <name> → Name）。
 * 是格式定义，不是猜名字；没登记的格式没有「原格式明确名称」，名称字段交作者 / 用户定。
 */
const FORMAT_NAME_FIELD: Record<string, string> = { GPX: 'name', KML: 'Name', LIBKML: 'Name' }

/** 名字列看着内容再定一次（目录那一步还没有内容，只看得到列名）。 */
const named = (detail: Record<string, unknown>, features: ReadonlyArray<Record<string, unknown>>): Record<string, unknown> => { const { naming: _byName, ...rest } = detail; return { ...rest, ...guessedNaming(((detail.fields ?? []) as Array<{ name?: unknown }>).flatMap((f) => (typeof f.name === 'string' ? [f.name] : [])), undefined, features.map((f) => f.properties)) } }

export const buildGdal: Builder = async (ctx, key, src) => {
  const g = await startGdal(ctx.gdalDir)
  const { entry, siblings } = await entryFiles(ctx, src)
  const oo = Array.isArray(src.open.openOptions) ? (src.open.openOptions as string[]) : []
  const ds = await openDataset(g, entry, siblings, oo)
  if (!ds) throw new Error(`GDAL 打不开「${src.entry}」`)
  try {
    // 好几张栅格表的 GeoPackage：GDAL 把直接打开的文件当成「只列子数据集」的容器（类型报 vector、尺寸是占位的 512），要按栅格读，每张表再各自打开
    const container = ds.type !== 'raster' && (await g.gdalinfo(ds, []) as { driverShortName?: string; metadata?: Record<string, Record<string, string>> }) 
    const subRasters = container && container.driverShortName === 'GPKG' && Object.keys(container.metadata?.SUBDATASETS ?? {}).some((k) => /_NAME$/.test(k))
    if (ds.type === 'raster' || subRasters) {
      const r = await rasterCatalog(g, ds)
      const problems: string[] = []
      // 一份文件可以又有栅格又有矢量 / 表（GeoPackage）：栅格项之外，同一个数据集里的矢量图层和无几何表一并读出，不因为先认出栅格就丢掉其余
      const sub = (r.items[0]?.detail as { metadata?: Record<string, Record<string, string>> } | undefined)?.metadata?.SUBDATASETS
      let items = r.items
      if (sub) {
        // 一个文件里有好几张栅格（GDAL 的 SUBDATASETS）：第一张照旧是 raster；其余每张也各列一项（都是 kind raster，各自带自己的打开选项 detail.openOptions，画布、取块、点读按它打开）。
        // GeoPackage 的栅格表用 GDAL 自己的打开选项 TABLE=表名逐张打开；别的格式的子数据集 GDAL 没有统一的打开选项，只把名字列在说明里。
        const names = Object.entries(sub).filter(([k]) => /_NAME$/.test(k)).map(([, v]) => v)
        if (names.length > 1) {
          const tables = r.driver === 'GPKG' ? names.map((n) => n.slice(n.lastIndexOf(':') + 1)).filter(Boolean) : []
          if (tables.length === names.length) {
            // 好几张栅格表时，GDAL 直接打开文件得到的是一个只列子数据集的空壳（没有尺寸、没有波段）：每张表都用 TABLE=表名 逐张打开，第一张仍用 raster 做键（画布取块沿用）
            const all: typeof r.items = []
            for (const [i, table] of tables.entries()) {
              const d2 = await openDataset(g, entry, siblings, [...oo, `TABLE=${table}`])
              if (!d2) { problems.push(`栅格表「${table}」GDAL 打不开`); continue }
              try { const c = await rasterCatalog(g, d2); all.push({ ...c.items[0]!, key: i === 0 ? 'raster' : `raster:${table}`, name: table, kind: 'raster', detail: { ...c.items[0]!.detail, openOptions: [...oo, `TABLE=${table}`] } }) } finally { await closeDataset(g, d2) }
            }
            if (all.length) items = all
            problems.push(`这个文件里有 ${names.length} 张栅格表（${tables.join('、')}），已全部列入目录；一层画一张，默认画第一张「${tables[0]}」，在文件管理里可以换这一层画哪一张`)
          } else problems.push(`这个文件里有 ${names.length} 个子数据集（${names.join('、')}），这次只读第一个`)
        }
      }
      try {
        const v = await vectorCatalog(g, ds)
        if (v.items.length) {
          for (const it of v.items) {
            const fc = await timed(ctx, 'gdal', () => toGeoJson(g, ds, [it.key]))
            const objs = fc.features.map((f) => ({ id: f.id, value: f }))
            if (it.count !== null && it.count >= 0 && objs.length !== it.count) throw new Error(`「${it.key}」GDAL 报 ${it.count} 个，输出 ${objs.length} 个`)
            await putObjects(ctx, key, it.key, objs)
            it.detail = named(it.detail, fc.features)
          }
          items = [...items, ...v.items]
        }
      } catch (error) {
        // 纯栅格文件没有矢量部分是常态；只有「有图层却读不出」才算问题
        const m = error instanceof Error ? error.message : String(error)
        if (/GDAL 报/.test(m)) throw error
      }
      return { items, problems, root: { driver: r.driver } }
    }
    const v = await vectorCatalog(g, ds)
    const cols = tableColumns.get(ds)
    for (const it of v.items) {
      const fc = await timed(ctx, 'gdal', () => toGeoJson(g, ds, [it.key]))
      // 对象编号 = GDAL 的要素编号（FID），由统一写入入口核对（没编号 / 精度丢失 / 重号都不发布）
      const objs = fc.features.map((f) => ({ id: f.id, value: f }))
      if (it.count !== null && it.count >= 0 && objs.length !== it.count) throw new Error(`「${it.key}」GDAL 报 ${it.count} 个，输出 ${objs.length} 个`)
      await putObjects(ctx, key, it.key, objs)
      it.detail = named(it.detail, fc.features)
      // 坐标来自两列：记下是哪两列；列名就是经纬度、数值也都在范围里 = 经纬度
      if (cols) it.detail = { ...it.detail, coordColumns: [cols.x, cols.y], ...(cols.degrees && inDegrees(fc.features.map((f) => f.geometry)) ? { frame: 'EPSG:4326', frameBy: 'default' } : {}) }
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
