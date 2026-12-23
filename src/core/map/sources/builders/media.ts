// 底图媒体（P8-F）：图片、SVG、PDF、视频。原件在资产库，这里只读出它们自己的结构。
//   图片：浏览器解码读尺寸；旁边有配准文件（world file / .aux.xml / .prj）时，图片连同它们交 GDAL 读原样的地理变换和坐标系；
//         像素原值（例如 16 位高度图）也走 GDAL（底层图像解码共用），不经浏览器的 8 位解码。
//   SVG：整份文档用通用 XML 读取原样进缓存。PDF：pdf.js 读页、尺寸、PDF 自己的图层（可选内容组）和文档信息。
//   视频：后台线程没有视频元素，尺寸 / 时长由界面线程的浏览器视频元素读出、随请求带来（ctx.hints），这里原样记。
import { bytesOf, entryFiles, putObjects, textOf, type Builder } from '../build-core'
import { closeDataset, openDataset, rasterCatalog, startGdal } from '../readers/gdal'
import { attrsOf, parseXml, rootOf } from '../readers/xml'
import { loadFile } from '../worker-files'
import { fileOf } from '../build-core'
import { svgPlaces } from './svg-places'

export const buildImage: Builder = async (ctx, _key, src) => {
  const file = await loadFile(ctx.db, fileOf(ctx, src.entry))
  const problems: string[] = []
  const detail: Record<string, unknown> = { mime: file.type }
  try { const bmp = await createImageBitmap(file.blob()); detail.width = bmp.width; detail.height = bmp.height; bmp.close() } catch (error) { problems.push(`浏览器解码不了这张图：${error instanceof Error ? error.message : String(error)}`) }
  // GDAL 看到的这张图（含旁边的配准文件）：原样的 gdalinfo（波段数值类型、地理变换、坐标系、元数据）
  const g = await startGdal(ctx.gdalDir)
  const { entry, siblings } = await entryFiles(ctx, src)
  const ds = await openDataset(g, entry, siblings)
  if (ds) { try { detail.gdal = (await rasterCatalog(g, ds)).items[0]!.detail } finally { await closeDataset(g, ds) } }
  else problems.push('GDAL 打不开这张图，没有读到波段原值和配准')
  return { items: [{ key: 'image', name: file.name, kind: file.type, what: 'picture', count: null, detail }], problems, root: {} }
}

export const buildSvg: Builder = async (ctx, key, src) => {
  const tree = parseXml(await textOf(ctx, src.entry))
  const root = rootOf(tree)
  await putObjects(ctx, key, '#xml', [{ id: 'root', value: tree }])
  const attrs = root ? attrsOf(root) : {}
  const places = await svgPlaces(ctx, src)
  for (const [item, objs] of places.objects) await putObjects(ctx, key, item, objs)
  return { items: [{ key: 'svg', name: src.entry.split('/').pop() ?? 'svg', kind: 'image/svg+xml', what: 'picture', count: null, detail: { attrs } }, ...places.items], problems: [...(root ? [] : ['没有找到 SVG 根元素']), ...places.problems], root: {} }
}

export const buildPdf: Builder = async (ctx, key, src) => {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  if (!pdfjs.GlobalWorkerOptions.workerSrc) pdfjs.GlobalWorkerOptions.workerSrc = ctx.pdfWorker.href
  const task = pdfjs.getDocument({ data: await bytesOf(ctx, src.entry) })
  const doc = await task.promise
  try {
    const pages: Array<{ id: number; value: unknown }> = []
    for (let i = 1; i <= doc.numPages; i++) {
      const p = await doc.getPage(i)
      pages.push({ id: i, value: { view: p.view, rotate: p.rotate, userUnit: p.userUnit, ref: p.ref } })
      p.cleanup()
    }
    await putObjects(ctx, key, 'pages', pages)
    const oc = await doc.getOptionalContentConfig()
    const groups = [...oc].map(([id, g]) => ({ id, value: { name: g.name, visible: g.visible, intent: g.intent, usage: g.usage } }))
    if (groups.length) await putObjects(ctx, key, 'layers', groups)
    const meta = await doc.getMetadata().catch(() => null)
    return {
      items: [
        { key: 'pages', name: 'pages', kind: 'PDF 页', what: 'foreign', count: doc.numPages, detail: {} },
        ...(groups.length ? [{ key: 'layers', name: 'layers', kind: 'PDF 可选内容组', what: 'foreign' as const, count: groups.length, detail: {} }] : []),
      ],
      problems: ['PDF 里的地理配准（地理 PDF）这次读不出：gdal3.js 里的 GDAL PDF 驱动只能写不能读（isReadable = false），pdf.js 不解析配准'],
      root: { info: meta?.info ?? null },
    }
  } finally { await task.destroy() }
}

export const buildVideo: Builder = async (ctx, _key, src) => {
  const f = fileOf(ctx, src.entry)
  const hint = ctx.hints?.[src.id]
  return {
    items: [{ key: 'video', name: f.name, kind: f.mime, what: 'picture', count: null, detail: { mime: f.mime, size: f.size, ...(hint ? { browser: hint } : {}) } }],
    problems: hint ? [] : ['尺寸 / 时长没读：要界面线程的浏览器视频元素读（这次请求没带）'],
    root: {},
  }
}
