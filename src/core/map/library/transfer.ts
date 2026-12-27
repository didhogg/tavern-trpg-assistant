import { foldersUsed } from '../atlas'
import { applyLayer } from './layering'
import { readMap } from '../data'
import { assertExportable, openZip, writeZip, type ZipSource } from '../../files/zip'
import { fileStoreOf } from '../../files/file-store'
import { blobSource, type BlobSource } from '../../transfer/blobSource'
import { collectAssetHashes, collectOriginalHashes } from '../../files/assets'
import { snapshotHash } from '../../snapshot-hash'
import { FORMAT_VERSION } from '../../../schemas/common'
import { composeMap, splitMap, refsOf, type BaseDocs, type Doc, type DocLinks, type BaseLookup } from '../overlay'
import { isObject } from '../../saves/state'
import { docsOfMap } from './docs'
import type { MapBundle } from './service'
import type { TrpgDatabase } from '../../db'
import { mergeNotes } from './docs'
import { mergeNoteLinks, mergeRelLinks, readNoteLinks, readRelLinks } from '../note-links'
import { checkLocation, secretLinksIn, secretLinksInBytes, shownUrl } from '../sources/records'
import type { SourceLocation } from '../sources/types'
export const list = (d: Doc, k: string): Doc[] => (Array.isArray(d[k]) ? d[k].filter(isObject) : [])
const uid = (d: Doc) => String(d._id ?? d.id)
const unique = (rows: Doc[]) => [...new Map(rows.map((r) => [uid(r), r])).values()]
/** 同一张表几张图都带着：只留一份，跟着图的那一处用途优先；别的来源后来的算数。 */
export function oneEach(sources: readonly Doc[]): Doc[] {
  const out = new Map<string, Doc>(), follows = (s: Doc): boolean => Array.isArray(s.uses) && s.uses.some((u) => isObject(u) && typeof u.scene === 'string')
  for (const s of sources) {
    const had = out.get(uid(s)), next = !had || !follows(had) || follows(s) ? s : had
    // 几张图各带着同一份原件的一部分笔记记录：合起来
    out.set(uid(s), had && (isObject(had.notes) || isObject(s.notes)) ? { ...next, notes: { ...(isObject(had.notes) ? had.notes : {}), ...(isObject(s.notes) ? s.notes : {}) } } : next)
  }
  return [...out.values()]
}
export function installDocs(b: Doc, d: BaseDocs): Doc {
  const id = uid(d.scene)
  return {
    ...b,
    scenes: unique([...list(b, 'scenes'), d.scene]),
    layers: unique([...list(b, 'layers').filter((l) => l.scene !== id), ...d.layers]),
    journal: mergeNotes([...list(b, 'journal'), ...d.notes]),
    folders: unique([...list(b, 'folders'), ...d.nfolders]),
    sources: oneEach([...list(b, 'sources').filter((s) => !(Array.isArray(s.uses) && (s.uses as unknown[]).some((u) => isObject(u) && u.scene === id))), ...d.sources]),
    ...(d.links?.notes.length || b.noteLinks ? { noteLinks: mergeNoteLinks(readNoteLinks(b.noteLinks), readNoteLinks(d.links?.notes)) } : {}),
    ...(d.links?.rels.length || b.relLinks ? { relLinks: mergeRelLinks(readRelLinks(b.relLinks), readRelLinks(d.links?.rels)) } : {}),
  }
}
export function sliceMaps(b: Doc, ids: string[], state: boolean, lookup: BaseLookup) {
  if (!ids.length) throw Error('没有选择地图')
  const selected = new Set(ids)
  let block: Doc = { refs: refsOf(b).filter((r) => selected.has(r.map)) }
  for (const id of ids) {
    const docs = docsOfMap(b, id)
    if (!docs) throw Error('找不到地图 ' + id)
    block = installDocs(block, docs)
  }
  block.folders = unique([...list(block, 'folders'), ...foldersUsed(list(b, 'folders'), list(block, 'scenes').map((s) => s.folder))])
  if (state) {
    block.positions = list(b, 'positions').filter((p) => selected.has(String(p.scene)))
    const who = new Set(list(block, 'positions').map((p) => p.who))
    block.groups = list(b, 'groups').filter((g) => who.has('group:' + uid(g)))
  }
  return splitMap(block, lookup)
}
/** 要带出去的原件里，哪些自己写着带密钥的地址（只给显示用的地址）。地图包、普通存档、完整备份、导出前报告共用这一处（P8-2）。
 *  roots = 这次要带出去的全部内容（地图块、书架版本、存档、各卡当前数据……），在里面找来源登记的原件。 */
export async function unsafeOriginals(db: TrpgDatabase, roots: unknown[]): Promise<Array<{ hash: string; name: string; links: string[] }>> {
  const names = new Map<string, string>()
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x); return }
    if (!isObject(v)) return
    if (Array.isArray(v.files)) for (const f of v.files) if (isObject(f) && typeof f.hash === 'string' && !names.has(f.hash)) names.set(f.hash, `${typeof v.name === 'string' ? v.name : ''}${typeof f.path === 'string' && f.path !== v.name ? `（${f.path}）` : ''}`)
    for (const x of Object.values(v)) if (x && typeof x === 'object') walk(x)
  }
  walk(roots)
  const out: Array<{ hash: string; name: string; links: string[] }> = []
  for (const hash of collectOriginalHashes(roots)) {
    const blob = await fileStoreOf(db).get(hash)
    const hit = blob ? secretLinksInBytes(blob.bytes) : []
    if (hit.length) out.push({ hash, name: names.get(hash) || hash, links: hit.map(shownUrl) })
  }
  return out
}
/** 共同导出边界：内容里有带密钥的地址、或原件自己写着带密钥的地址，就拒绝导出（不改原件、不悄悄删原件；报错只给去掉参数的地址）。
 *  content = 要检查地址的地图内容；roots = 要找原件的全部内容；what = 导出成什么（写进报错）。 */
export async function assertShareable(db: TrpgDatabase, content: unknown[], roots: unknown[], what: string): Promise<void> {
  const inContent = secretLinksIn(content)
  if (inContent.length) throw Error(`要导出的地图里有地址带了临时授权或密钥（${inContent.map(shownUrl).join('、')}），不能写进${what}`)
  const unsafe = await unsafeOriginals(db, roots)
  if (unsafe.length) throw Error(`${unsafe.map((u) => `原件「${u.name}」里写着带临时授权或密钥的地址（${u.links.join('、')}）`).join('；')}。原件按原样保存、插件不改它，所以不能带进${what}分享出去；本机的地图和原件都不受影响。要分享，请先在原文件里去掉令牌后重新导入`)
}
/** images false = 不带底图与参考图文件（书架侧导出可取消勾选；收的那边缺的图显示成「图片缺失」）。 */
export async function packMaps(db: TrpgDatabase, block: Doc, bundle: MapBundle, appVersion: string, images = true) {
  const files: Record<string, ZipSource> = {
    'trpg-manifest.json': JSON.stringify({ format: 'trpg-map', formatVersion: FORMAT_VERSION, appVersion, exportedAt: new Date().toISOString(), ruleIds: [], ...(images ? {} : { withImages: false }) }),
    'maps/work.json': JSON.stringify({ map: block }),
    'maps/bundle.json': JSON.stringify(bundle),
  }
  // 来源记录的位置不许带密钥（P8-1 架构 §3 第 8 条）：地图块和书架版本里的来源都查
  for (const s of [...list(block, 'sources'), ...bundle.objects.map((o) => o.data)]) if (isObject(s) && isObject(s.location)) checkLocation(s.location as SourceLocation)
  // 不带图片时也带地图原件（来源记录登记的原件是存档依据，不是可省的显示图）
  const originals = collectOriginalHashes([block, bundle.objects])
  // 内容里不许带密钥地址（P8-2：不分字段，场景、日志、来源都查）；原件自己写着密钥地址 = 不能安全拆开，不许带出去
  await assertShareable(db, [block, bundle], [block, bundle.objects], '地图包')
  const store = fileStoreOf(db)
  let total = 0
  for (const hash of collectAssetHashes([block, bundle.objects])) {
    if (!images && !originals.has(hash)) continue
    const size = await store.size(hash)
    if (size === undefined) throw Error((originals.has(hash) ? '地图原件缺失 ' : '地图图片缺失 ') + hash)
    total += size
    files['blobs/' + hash] = async () => (await store.get(hash))!.bytes
  }
  assertExportable(total)
  return writeZip(files)
}
/** 包里地图块引用了哪些地图库版本（收之前先把本机书架里有的读进内存，「只导纯改动」的包要靠它们合成）。 */
export async function refsInPackage(input: Blob | Uint8Array): Promise<string[]> {
  const work = await (await openZip(input)).json('maps/work.json')
  return isObject(work) ? refsOf(work.map).map((r) => r.version) : []
}
/** fallback：包里没带的版本到本机书架里找（「只导纯改动」：不带地图库原图）。 */
export async function unpackMaps(input: Blob | Uint8Array, allowSave = false, fallback?: BaseLookup) {
  const files = await openZip(input),
    head = await files.json('trpg-manifest.json')
  if (allowSave && isObject(head) && ['trpg-save', 'trpg-backup'].includes(String(head.format))) return null
  if (!isObject(head) || head.format !== 'trpg-map' || head.formatVersion !== FORMAT_VERSION) throw Error('请选当前版本导出的战役地图文件')
  const work = await files.json('maps/work.json'),
    bundle = await files.json('maps/bundle.json') as MapBundle
  if (!isObject(work) || !isObject(work.map) || !Array.isArray(bundle?.objects) || !Array.isArray(bundle.versions)) throw Error('缺少地图内容')
  const objects = new Map(
    bundle.objects.map((o) => {
      if (snapshotHash(o.data) !== o.hash) throw Error('地图内容校验失败')
      return [o.hash, o.data] as const
    })
  )
  const get = (id: string) => {
    const doc = objects.get(id)
    if (!doc) throw Error('地图原始版本不完整')
    return doc
  }
  // 版本 = 原始版本（完整清单）或覆盖层（盖在同一张图的原始版本上，驾驶员 12-14）。覆盖过的版本 id 不再等于内容摘要，靠条目摘要校验内容。
  const manifest = (v: MapBundle['versions'][number]): BaseDocs => ({
    scene: get(v.scene),
    layers: v.layers.map((l) => { const h = get(l.head); return { ...h, data: { ...(isObject(h.data) ? h.data : {}), features: l.features.map(get) } } }),
    notes: v.notes.map(get),
    nfolders: v.nfolders.map(get),
    sources: (v.sources ?? []).map(get),
    ...(v.links ? { links: get(v.links) as unknown as DocLinks } : {}),
  })
  const versions = new Map<string, BaseDocs>()
  for (const v of bundle.versions.filter((x) => !x.layer)) versions.set(v.id, manifest(v))
  const firstOf = (map: string): string | undefined => bundle.bases.find((b) => b.map === map)?.versions[0] ?? bundle.versions.find((x) => x.map === map && !x.layer)?.id
  for (const v of bundle.versions.filter((x) => x.layer)) {
    const original = versions.get(firstOf(v.map) ?? '')
    if (!original) throw Error('地图原始版本不完整')
    const docs = applyLayer(original, v.layer!, (h) => objects.get(h))
    if (!docs) throw Error('地图原始版本不完整')
    versions.set(v.id, docs)
  }
  const find: BaseLookup = (v) => versions.get(v) ?? fallback?.(v)
  const result = composeMap(work.map, find)
  // 地图库里的图，关联和笔记挂接跟着版本走，合成的地图块里没有：放回去，导进战役才带得上
  for (const r of refsOf(work.map)) {
    const l = find(r.version)?.links
    if (l?.notes.length) result.block.noteLinks = mergeNoteLinks(readNoteLinks(result.block.noteLinks), readNoteLinks(l.notes))
    if (l?.rels.length) result.block.relLinks = mergeRelLinks(readRelLinks(result.block.relLinks), readRelLinks(l.rels))
  }
  if (result.missing.length) throw Error('缺少引用的地图原始版本')
  if (readMap(result.block).problems.length) throw Error('地图结构不完整，请检查文件')
  // 只核名单；内容在收进来时逐份解、核（blobSource）
  const images = new Map<string, BlobSource>()
  const noImages = head.withImages === false
  const originals = collectOriginalHashes([result.block, bundle.objects])
  for (const hash of collectAssetHashes([result.block, bundle.objects])) {
    if (!files.has('blobs/' + hash)) {
      if (noImages && !originals.has(hash)) continue
      throw Error(originals.has(hash) ? '地图原件缺失或校验失败' : '图片校验失败')
    }
    images.set(hash, blobSource(files, hash, originals.has(hash)))
  }
  return { block: result.block, images, versions, bundle }
}
