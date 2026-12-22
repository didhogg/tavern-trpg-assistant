// QGIS 工程来源的读取（P8-F 改良乙）：整棵工程 XML 树原样进缓存；每层按 QGIS 的数据源规矩找到依赖来源，
//   依赖先由它自己的读取器（GDAL）建好缓存，工程图层指向它；筛选条件交 GDAL 执行，只取筛出的原编号（编号可靠才建关联）。
import { breathe, checkedIds, entryFiles, fileOf, putObjects, type Builder } from '../build-core'
import { closeDataset, openDataset, startGdal, toGeoJson, type Dataset } from '../readers/gdal'
import { floorOf, TABLES_PART, layerItem, planLayer, projectText, readProject } from '../readers/qgis'
import type { CatalogItem } from '../types'
import { homeOf } from '../../content/home'
import { loadFile } from '../worker-files'

export const buildQgis: Builder = async (ctx, key, src) => {
  const entry = fileOf(ctx, src.entry)
  const text = projectText(entry.name, new Uint8Array(await (await loadFile(ctx.db, entry)).arrayBuffer())).text
  const p = readProject(text)
  await putObjects(ctx, key, '#project', [{ id: 'xml', value: p.tree }])
  const has = (path: string): boolean => ctx.files.some((f) => f.path === path)
  const g = await startGdal(ctx.gdalDir)
  const items: CatalogItem[] = []
  // 同一个依赖文件只打开一次，所有图层共用（每次都重新打开会把几十份同一大文件留在内存里，Chrome 实测读失败）
  const opened = new Map<string, Dataset | null>()
  const dsOf = async (depId: string): Promise<Dataset | null> => {
    if (!opened.has(depId)) {
      const dep = ctx.sources.find((s) => s.id === depId)!
      const { entry: e, siblings } = await entryFiles(ctx, dep)
      opened.set(depId, await openDataset(g, e, siblings))
    }
    return opened.get(depId)!
  }
  const floors = p.layers.some((l) => floorOf(p.root.layerTree, l.id))
  let n = 0
  try {
    for (const l of p.layers) {
      ctx.progress('QGIS 图层', ++n, p.layers.length)
      const plan = planLayer(src.entry, l, has)
      const extra: string[] = []
      let count: number | null = null
      let target: { key: string; item: string } | undefined
      if (plan.file) {
        // 依赖文件由它自己的读取器读（GDAL 读的 gpkg / shp，也可以是 GeoJSON、FlatGeobuf 等别的读取器认走的）：同一个文件只会被一个读取器认走，工程指向那一份
        const matches = ctx.sources.filter((s) => s.reader !== 'qgis' && s.reader !== 'none' && (s.entry === plan.file || s.deps.includes(plan.file!)))
        const dep = matches.find((s) => s.reader === 'gdal') ?? matches[0]
        if (!dep) extra.push(`依赖「${plan.file}」没有读取它的来源`)
        else {
          const depKey = await ctx.buildDep(dep)
          const depCat = (await ctx.cache.ready(depKey))!.catalog!
          const tItem = l.type === 'raster' ? 'raster' : plan.table ?? depCat.items[0]?.key
          const it = depCat.items.find((x) => x.key === tItem)
          if (!it) extra.push(`依赖「${plan.file}」里没有「${tItem}」`)
          else {
            target = { key: depKey, item: it.key }
            count = it.count
            if (plan.filter) {
              const ds = await dsOf(dep.id)
              try {
                // 只要筛出的编号：不带字段、不带几何（对象本身在依赖文件的缓存里）
                const fc = await toGeoJson(g, ds!, plan.filter.kind === 'where' ? ['-where', plan.filter.text, '-select', '', '-nlt', 'NONE', it.key] : ['-sql', plan.filter.text, '-nlt', 'NONE'])
                count = fc.features.length
                // 只在编号可靠时建关联：where 筛选 = 原表的 FID；SQL 筛选的结果层编号不一定是原表的，不伪造对应
                if (plan.filter.kind === 'sql') extra.push('SQL 筛选的结果编号不一定对应原表要素，没有建关联（筛出数量照记）')
                else {
                  let ids: string[] | null = null
                  try { ids = checkedIds(fc.features.map((f) => f.id), l.name) } catch (error) { extra.push(`筛选结果的编号不可靠，没有建关联：${error instanceof Error ? error.message : String(error)}`) }
                  if (ids) await ctx.cache.lists.put({ key, item: l.id, target, ids })
                }
              } catch (error) {
                count = null
                extra.push(`筛选条件 GDAL 执行不了：${error instanceof Error ? error.message : JSON.stringify(error)}（原样保留，没有用整表代替）`)
              }
            }
          }
        }
      }
      const item = layerItem(l, plan, count, extra, p.root.layerTree)
      const part = homeOf(item) === 'table' ? (floors ? TABLES_PART : null) : floorOf(p.root.layerTree, l.id)
      if (part) item.detail.parent = part
      if (target) item.detail.target = target
      items.push(item)
      await breathe(ctx)
    }
  } finally { for (const ds of opened.values()) if (ds) await closeDataset(g, ds) }
  const problems = items.flatMap((i) => (i.problems ?? []).map((x) => `${i.name}：${x}`))
  return { items, problems, root: p.root }
}
