// 小窗里：书 / 冒险里的地图（P8-2 第二步，库的地图读取）。用作者自己的地图提取 MapsUtil.getImageData
//   （5etools js/maps-util.js；作者生成 data/generated/gendata-maps.json、网站「Maps」页用的就是它），不另写遍历、不改作者数据。
//   作者给出的：按章节分组（章节在书目 contents 里的序号、名字），每张图原样（imageType map / mapPlayer、href、尺寸、grid、
//   mapRegions 的区块编号与多边形、作者编号 id、玩家版的 mapParent、缩略图 hrefThumbnail、credit；有区块的另带 page / source / hash 回正文）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者程序是没有类型的 JS，这里只做转调 */
import { A, init } from './author'
import { chaptersOf } from '../../corpus-shape'
const shapeOf = (v: any, d = 0): string => (Array.isArray(v) ? `[${v.length}]${v.length && d < 2 ? shapeOf(v[0], d + 1) : ''}` : v && typeof v === 'object' ? `{${Object.keys(v).slice(0, 8).map((k) => (d < 2 ? `${k}:${shapeOf(v[k], d + 1)}` : k)).join(',')}}` : typeof v)

let mapsUtil: Promise<any> | null = null

/** 作者的 MapsUtil 是 ES 模块（页面本身不加载它）：按小窗页面的地址取作者同一份文件。 */
const loadMapsUtil = (): Promise<any> => (mapsUtil ??= import(/* @vite-ignore */ new URL('js/maps-util.js', document.baseURI).href).then((m) => m.MapsUtil))

/**
 * 一本书 / 冒险里的地图：head 取自作者书目（index，例 adventures.json），body = 这一本的正文（安装时解析存下的那份，调用方传进来，
 * 不在这里重新解析）。没有地图 = 空章节表。
 */
export async function corpusMaps(index: string, prop: string, id: string, body: any): Promise<{ head: any; chapters: any[] }> {
  await init()
  const json = await A.DataUtil.loadJSON(`data/${index}`)
  const head = (json[prop] ?? []).find((h: any) => String(h.id).toLowerCase() === id.toLowerCase())
  if (!head) throw new Error(`作者书目 ${index} 里没有「${id}」`)
  const data = chaptersOf(body)
  if (!data) throw new Error(`「${id}」的正文不是作者的章节数组（外形：${shapeOf(body)}）`)
  const out = (await loadMapsUtil()).getImageData({ prop, head, body: data })
  const one = out ? Object.values(out)[0] as any : null
  return { head: { id: head.id, name: head.name, source: head.source, parentSource: head.parentSource ?? null, contents: head.contents ?? [] }, chapters: one?.chapters ?? [] }
}

/** 作者书目里这一本的整条书目（导入地图时作者冒险导入要的 _contentMetadata 就是它，不删字段）。 */
export async function corpusHead(index: string, prop: string, id: string): Promise<any> {
  await init()
  const json = await A.DataUtil.loadJSON(`data/${index}`)
  const head = (json[prop] ?? []).find((h: any) => String(h.id).toLowerCase() === id.toLowerCase())
  if (!head) throw new Error(`作者书目 ${index} 里没有「${id}」`)
  return structuredClone(head)
}

/**
 * 区块编号 → 正文位置（作者 Renderer.adventureBook.getEntryIdLookup：地图阅读器和 {@area} 标签用的同一份查表）。
 * 交回章节序号、小标题、深度（只要这几项，不交整段正文）。查不到的编号不在结果里。
 */
export async function corpusAreas(body: any, areas: string[]): Promise<Record<string, { chapter: number; name: string | null; depth: number | null }>> {
  await init()
  const data = chaptersOf(body)
  if (!data) throw new Error('正文不是作者的章节数组')
  const lookup = A.Renderer.adventureBook.getEntryIdLookup(data, { isSilent: true })
  const out: Record<string, { chapter: number; name: string | null; depth: number | null }> = {}
  for (const a of areas) { const hit = lookup[a]; if (hit) out[a] = { chapter: hit.chapter, name: hit.name ?? null, depth: hit.depth ?? null } }
  return out
}
