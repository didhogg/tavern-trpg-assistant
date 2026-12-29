// 统一地图导出（P8-L1，设计稿 §8.5.3）：从哪点导出范围就是哪；每张图可单独设包含内容（地图库原图 / 笔记与参考图 / 局面状态）。
//   输出仍是 .trpgsave 外壳（format: 'trpg-map'，transfer.ts 的 packMaps），保留地图集与父子层级：
//   跳过了中间那层，导出的下级自动挂到最近一个被导出的上级（没有 = 顶层），不变成孤儿图。
import { portableMap } from '../token-carry'
import { foldersUsed } from '../atlas'
import { isObject } from '../../saves/state'
import { MAP_FLAG } from '../data'
import { refsOf, splitMap, patchesOf, type BaseDocs, type BaseLookup, type Doc, type MapPatch } from '../overlay'
import { snapshotHash } from '../../snapshot-hash'
import { docsOfMap, docsOfMaps } from './docs'
import { readNoteLinks } from '../note-links'
import { tableRefsOf, type SourceDoc, mapSourceNotes } from '../sources/records'
import { countPeople, externalize, readFrom, stampFrom, type ExtKind, type From, type Lineage } from '../lineage'
import { namesOf } from '../lineage-names'
import { installDocs, list } from './transfer'
import type { MapBundle } from './service'
import type { MapVersionRecord, MapObjectRecord, MapBaseRecord } from './records'

const uid = (d: Doc) => String(d._id ?? d.id)
const parentOf = (s: Doc): string | null => { const f = isObject(s.flags) && isObject(s.flags[MAP_FLAG]) ? s.flags[MAP_FLAG] : {}; return typeof f.parent === 'string' ? f.parent : null }
const withParent = (s: Doc, parent: string | null): Doc => {
  const flags = isObject(s.flags) ? { ...s.flags } : {}
  const mine = { ...(isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] : {}) }
  if (parent) mine.parent = parent; else delete mine.parent
  return { ...s, flags: { ...flags, [MAP_FLAG]: mine } }
}
/** 笔记不带：去掉这张图名下的笔记，并把场景 / 要素上指向它们的引用清掉（不留悬空引用）：官方主笔记和指定页、地图笔记标记（entryId / pageId）、扩展挂接。手动关联不是笔记，原样留着。 */
function withoutNotes(d: BaseDocs): BaseDocs {
  const strip = (f: Doc): Doc => (isObject(f.properties) && 'note' in f.properties ? { ...f, properties: { ...f.properties, note: [] } } : f)
  const { journal: _j, journalEntryPage: _p, notes: pins, ...scene } = d.scene
  void _j; void _p
  // 只有笔记里放着的表跟着笔记一起不带；别的表的列指着它的留着
  const pointed = new Set(d.sources.flatMap((x) => Object.keys(isObject(x.view) ? x.view : {}).flatMap((k) => tableRefsOf(x as unknown as SourceDoc, k).map((r) => r.to.source))))
  // 带笔记的图钉（entryId 有值）是笔记的专用锚点，一起不带；没指笔记的标记留着
  const keptPins = Array.isArray(pins) ? pins.filter((p) => !(isObject(p) && p.entryId)) : null
  return {
    scene: { ...scene, journal: null, ...(keptPins ? { notes: keptPins } : {}) },
    layers: d.layers.map((l) => ({ ...l, data: { ...(isObject(l.data) ? l.data : {}), features: (isObject(l.data) && Array.isArray(l.data.features) ? (l.data.features as Doc[]) : []).map(strip) } })),
    notes: [],
    nfolders: [],
    // 来源对象上挂的笔记记在来源记录对原对象的修改里：同样清掉挂接（其余修改原样留着）
    sources: d.sources.filter((x) => (Array.isArray(x.uses) ? x.uses : []).some((u) => isObject(u) && u.scene === d.scene._id) || pointed.has(uid(x))).map((x) => mapSourceNotes(x, () => undefined)).map((x) => (isObject(x.edits) ? { ...x, edits: Object.fromEntries(Object.entries(x.edits).map(([k, e]) => [k, isObject(e) && isObject(e.properties) && 'note' in e.properties ? { ...e, properties: { ...e.properties, note: [] } } : e])) } : x)),
    ...(d.links?.rels.length ? { links: { notes: [], rels: d.links.rels } } : {}),
  }
}

/** 导出的战役里，包外目标自己的来源身份（它本来是别处导入的才有；本战役自己建的没有，用导出时的存档线 + 自己的编号）。 */
function fromOf(b: Doc): (kind: ExtKind, key: string) => From | null {
  const flags = (o: Doc): Doc => (isObject(o.flags) && isObject(o.flags[MAP_FLAG]) ? o.flags[MAP_FLAG] as Doc : {})
  return (kind, key) => {
    if (kind === 'scene') return readFrom(flags(list(b, 'scenes').find((s) => uid(s) === key) ?? {}).from)
    if (kind === 'note') return readFrom(flags(list(b, 'journal').find((n) => uid(n) === key) ?? {}).from)
    const at = key.indexOf('/')
    const l = at > 0 ? list(b, 'layers').find((x) => uid(x) === key.slice(0, at)) : undefined
    const f = l ? readFrom(l.from) : null
    return f ? { ...f, id: `${f.id}/${key.slice(at + 1)}` } : null
  }
}

/**
 * 带出去的笔记里，还挂在包外的对象（人物、物品、资料条目）上的有几处（导出页明说：这些挂接不随包带走，对方那边不会有；不按名字自动配对）。
 * 只数这次真的带走的笔记（关掉「地图笔记」的图不算）。
 */
export function outsideAttachments(b: Doc, picks: readonly CampaignPick[]): { actor: number; item: number; entry: number } {
  const carried = new Set<string>()
  for (const p of picks) if (p.notes) for (const n of docsOfMap(b, p.id)?.notes ?? []) carried.add(uid(n))
  const out = { actor: 0, item: 0, entry: 0 }
  for (const l of readNoteLinks(b.noteLinks)) if (carried.has(l.note) && (l.holder.kind === 'actor' || l.holder.kind === 'item' || l.holder.kind === 'entry')) out[l.holder.kind]++
  return out
}

/** 带走的图连着人物、物品的有几处（关联一条算一处，正文里一个引用算一处；关掉「地图笔记」的只数关联）。 */
export function peopleLinks(b: Doc, picks: ReadonlyArray<Pick<CampaignPick, 'id' | 'notes'>>): number {
  const all = docsOfMaps(b, picks.map((p) => p.id))
  return countPeople(picks.flatMap((p) => { const d = all.get(p.id); return d ? [p.notes ? d : withoutNotes(d)] : [] }))
}

/** 战役侧每张图的包含内容。base：引自书架的图带上地图库原图与底图（不带 = 只导纯改动，收的那边书架里要有这张图）。 */
export interface CampaignPick { id: string; base: boolean; notes: boolean; state: boolean }
/** 战役侧：切出要导出的图（地图块 = 引用 + 修正 + 本分支新建 + 选了局面状态的位置），交回要带的地图库版本。 */
export function sliceForExport(b: Doc, picks: CampaignPick[], lookup: BaseLookup, lineage?: Lineage | null, kernel?: unknown): { block: Doc; versions: string[] } {
  if (!picks.length) throw Error('没有选择地图')
  const withState = new Set(picks.filter((p) => p.state).map((p) => p.id))
  b = portableMap(b, kernel, (scene) => withState.has(scene))
  const chosen = new Set(picks.map((p) => p.id))
  const scenes = new Map(list(b, 'scenes').map((s) => [uid(s), s]))
  const ancestor = (s: Doc): string | null => { let p = parentOf(s); const seen = new Set<string>(); while (p && !chosen.has(p) && !seen.has(p)) { seen.add(p); p = scenes.get(p) ? parentOf(scenes.get(p)!) : null } return p && chosen.has(p) ? p : null }
  const refs = refsOf(b).filter((r) => chosen.has(r.map))
  let block: Doc = { refs }
  const all = docsOfMaps(b, chosen)
  for (const p of picks) {
    let docs = all.get(p.id)
    if (!docs) throw Error('找不到地图 ' + p.id)
    if (!p.notes) docs = withoutNotes(docs)
    docs = { ...docs, scene: withParent(docs.scene, ancestor(docs.scene)) }
    block = installDocs(block, docs)
  }
  block.folders = [...new Map([...list(block, 'folders'), ...foldersUsed(list(b, 'folders'), list(block, 'scenes').map((s) => s.folder))].map((f) => [uid(f), f])).values()]
  if (withState.size) {
    block.positions = list(b, 'positions').filter((x) => withState.has(String(x.scene)))
    const who = new Set(list(block, 'positions').map((x) => x.who))
    block.groups = list(b, 'groups').filter((g) => who.has('group:' + uid(g)))
  }
  // 跨包身份（lineage 给了才做）：出包的场景 / 图层 / 笔记盖来源章，指向包外的目标改写成 ext（保留来源身份和失联原因，不留裸旧编号）
  if (lineage !== undefined) {
    if (lineage) block = stampFrom(block, lineage)
    block = externalize(block, lineage, fromOf(b), namesOf(b, kernel))
  }
  const split = splitMap(block, lookup)
  // 引自书架、又不带笔记的图：拆分会把书架原图里的笔记记成「删了」，导出不应该带这种删除
  const patches: Record<string, MapPatch> = { ...patchesOf(split) }
  for (const p of picks.filter((x) => !x.notes)) {
    const q = patches[p.id]
    if (!q) continue
    const next: MapPatch = { ...q }
    if (next.docs) { next.docs = Object.fromEntries(Object.entries(next.docs).filter(([k]) => !k.startsWith('note:') && !k.startsWith('nfolder:'))); if (!Object.keys(next.docs).length) delete next.docs }
    if (next.removed) { next.removed = next.removed.filter((k) => !k.startsWith('note:') && !k.startsWith('nfolder:')); if (!next.removed.length) delete next.removed }
    if (next.scene && 'journal' in next.scene) { const { journal: _j, ...rest } = next.scene; next.scene = rest; if (!Object.keys(rest).length) delete next.scene }
    if (Object.keys(next).length) patches[p.id] = next; else delete patches[p.id]
  }
  const out: Doc = { ...split }
  if (Object.keys(patches).length) out.patches = patches; else delete out.patches
  const withBase = new Set(picks.filter((p) => p.base).map((p) => p.id))
  return { block: out, versions: refs.filter((r) => withBase.has(r.map)).map((r) => r.version) }
}

/** 一张图的一组版本按「不带笔记」重新打成完整清单（新编号：内容不同了，不能冒用原来的版本身份）。 */
export function trimmedBundle(items: Array<{ base: MapBaseRecord; versions: Array<{ rec: MapVersionRecord; docs: BaseDocs }> }>): MapBundle {
  const objects = new Map<string, MapObjectRecord>()
  const put = (d: Doc): string => { const h = snapshotHash(d); objects.set(h, { hash: h, data: d }); return h }
  const bases: MapBaseRecord[] = [], versions: MapVersionRecord[] = []
  for (const it of items) {
    const ids: string[] = []
    for (const v of it.versions) {
      const d = withoutNotes(v.docs)
      const content = { map: it.base.map, scene: put(d.scene), layers: d.layers.map((l) => ({ head: put({ ...l, data: { ...(isObject(l.data) ? l.data : {}), features: [] } }), features: (isObject(l.data) && Array.isArray(l.data.features) ? (l.data.features as Doc[]) : []).map(put) })), notes: [] as string[], nfolders: [] as string[], sources: d.sources.map(put), ...(d.links ? { links: put(d.links as unknown as Doc) } : {}) }
      const id = snapshotHash(content)
      ids.push(id)
      versions.push({ id, seq: v.rec.seq, createdAt: v.rec.createdAt, note: v.rec.note, ...content })
    }
    bases.push({ ...it.base, versions: ids, hidden: false })
  }
  return { bases, versions, objects: [...objects.values()] }
}

/**
 * 这次导出里只有链接、没有原件的东西（P8-2：链接底图、在线服务）：楼层底图 / 玩家版是网址、来源位置是在线服务（没有原件表）。
 * 导出包照样能做（链接原样写进去），但收的那边要联网才能显示这些；offlineComplete = 没有这类东西。不读网、不改包。
 */
export function linkOnlyOf(block: Doc, bundle: { objects: Array<{ data: unknown }> }): { links: Array<{ scene: string; level: string | null; kind: 'background' | 'player'; url: string }>; services: Array<{ source: string; url: string }>; offlineComplete: boolean } {
  const links: Array<{ scene: string; level: string | null; kind: 'background' | 'player'; url: string }> = []
  const web = (v: unknown): v is string => typeof v === 'string' && /^https?:/i.test(v)
  const scenes = [...list(block, 'scenes'), ...bundle.objects.map((o) => o.data).filter((d): d is Doc => isObject(d) && Array.isArray((d as Doc).levels))]
  for (const sc of scenes) {
    const id = String(sc._id ?? '')
    if (isObject(sc.background) && web(sc.background.src)) links.push({ scene: id, level: null, kind: 'background', url: sc.background.src })
    for (const l of Array.isArray(sc.levels) ? sc.levels.filter(isObject) : []) {
      if (isObject(l.background) && web(l.background.src)) links.push({ scene: id, level: String(l._id ?? ''), kind: 'background', url: l.background.src })
      const pf = isObject(l.flags) && isObject(l.flags[MAP_FLAG]) ? (l.flags[MAP_FLAG] as Doc).playerImage : undefined
      if (web(pf)) links.push({ scene: id, level: String(l._id ?? ''), kind: 'player', url: pf })
      // 层级版本（2V）：其余版本的底图和玩家版也可能是网址
      const vs = isObject(l.flags) && isObject(l.flags[MAP_FLAG]) && Array.isArray((l.flags[MAP_FLAG] as Doc).versions) ? ((l.flags[MAP_FLAG] as Doc).versions as unknown[]).filter(isObject) : []
      for (const v of vs) {
        if (web(v.src)) links.push({ scene: id, level: String(l._id ?? ''), kind: 'background', url: v.src })
        if (web(v.playerImage)) links.push({ scene: id, level: String(l._id ?? ''), kind: 'player', url: v.playerImage })
      }
    }
  }
  const services = [...list(block, 'sources'), ...bundle.objects.map((o) => o.data).filter(isObject)]
    .filter((s) => isObject(s.location) && (s.location as Doc).kind === 'service')
    .map((s) => ({ source: String(s.id ?? ''), url: String((s.location as Doc).url ?? '') }))
  const seen = new Set<string>()
  const uniq = links.filter((x) => { const k = `${x.scene}|${x.level}|${x.kind}|${x.url}`; if (seen.has(k)) return false; seen.add(k); return true })
  return { links: uniq, services, offlineComplete: !uniq.length && !services.length }
}

/**
 * 这次导出里，只有网址、没有离线副本的点图标（P8-ASSET-1，设计 §10.14 缺口 8）：收的那边要联网才能看到这些图标。
 * 有离线副本（icon.copy 是 trpg-asset 地址）的会随包带走，本机文件图标一定带走，都不在这里。只读，不阻止导出。
 */
export function iconLinksOf(...roots: unknown[]): Array<{ url: string; label: string }> {
  const out = new Map<string, string>()
  const walk = (v: unknown, inStyle: boolean): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x, inStyle); return }
    if (!isObject(v)) return
    const icon = inStyle ? v.icon : undefined
    if (isObject(icon) && typeof icon.src === 'string' && /^https?:/i.test(icon.src) && !(typeof icon.copy === 'string' && icon.copy)) {
      const label = isObject(icon.origin) && typeof icon.origin.label === 'string' ? icon.origin.label : icon.src
      out.set(icon.src, label)
    }
    for (const [k, x] of Object.entries(v)) walk(x, k === '_style')
  }
  walk(roots, false)
  return [...out].map(([url, label]) => ({ url, label }))
}
