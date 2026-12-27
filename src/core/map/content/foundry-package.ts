// Foundry 模组的识别结果（单元 3 · A，开发指令 §2、§4）：作者的两棵树、明写的引用、媒体、去重、按选择给出要导的记录。
//   纯 TS，只在内存里，不写战役、不换算旧版；B 照它落盘，C 照它显示。原文一个字段不动，树和引用只指过去。
//   引用只认写明的：编号字段、整串的文档地址、正文里的 @UUID[…] 这类链接。不解析脚本，不按名字猜，接不上的留原文和原因。
import { ADVENTURE_DOCS, COLLECTION_TYPE_MAP, HIERARCHY, TYPE_COLLECTION_MAP } from '../vendor/foundry-cli/hierarchy'
import { assembleDocuments, type FoundryRecord } from '../sources/readers/foundry-docs'
import { readPack, type PackContent, type PackRecord, type ReadPackOptions } from '../sources/readers/foundry-db'
import { insidePath, splitRoots, type BatchFile, type FoundryIssue, type PackageRoot } from '../sources/readers/foundry-root'
import { fvttKindOf, isUvttName } from '../sources/formats'
import type { ImportInput } from './import'

type Doc = Record<string, unknown>
const isDoc = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): Doc[] => (Array.isArray(v) ? v.filter(isDoc) : [])
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0)

export interface TreeNode { kind: 'group' | 'pack' | 'adventure' | 'folder' | 'doc' | 'page'; key: string; name: string; /** 指到的记录。 */ record?: string; children: TreeNode[] }
/** from 的 field 处写着 raw，指到 to（+ 里面的 part：页、区域…）；接不上 = 没有 to，why 是原因。 */
export interface FoundryLink { from: string; field: string; raw: string; to?: string; part?: string; why?: string; /** 分不清时的几个候选：不接，只选部分地图时都带上。 */ maybe?: string[]; /** 不是按当前编号接的：original-id = 那条记录自己写的导出前编号；name = 链接里写的就是名字。 */ by?: 'original-id' | 'name' }
export type AssetState = 'found' | 'missing' | 'ambiguous' | 'core' | 'external' | 'url'
export interface FoundryAsset { from: string; field: string; raw: string; state: AssetState; /** 包内文件。 */ path?: string; /** 星号写法（随机棋子图）配上的全部文件。 */ paths?: string[]; /** 不是按写明的整条路径找到的：path-tail = 路径的后半截对上，file-name = 包里只有一个叫这名字的。 */ by?: 'path-tail' | 'file-name'; /** 同名、分不清时的几个候选。 */ maybe?: string[] }
/** 一张工作地图 / 一篇工作笔记：record 是选用的那条，also 是内容一样的别处出处（各自的冒险、文件夹都在记录里）。 */
export interface FoundryItem { record: string; name: string; also: string[] }
export interface FoundryPackage {
  root: PackageRoot
  packs: Array<Pick<PackContent, 'decl' | 'kind' | 'path' | 'partial'>>
  records: Map<string, FoundryRecord>
  orphans: PackRecord[]
  maps: FoundryItem[]; notes: FoundryItem[]
  /** 副本 → 列出的那条（引用可能指在副本上）。 */
  copies: Map<string, string>
  mapTree: TreeNode[]; noteTree: TreeNode[]
  links: FoundryLink[]; assets: FoundryAsset[]
  /** 包里的文件去了哪：program = 脚本、样式、界面翻译，不保存；database = 内容已经逐条读出来的数据库文件；unused = 没有任何资料引用的其余文件，原样保存，不另建图。
   *  maps：里面是地图内容，只选部分时不能顺手带走；'any' = 装着场景或分不出是哪几张（场景 JSON、UVTT、没读成的数据库），数组 = 写明是这几张地图的。 */
  files: { program: string[]; database: string[]; unused: Array<{ path: string; bytes: number; maps?: 'any' | string[]; reason?: string }> }
  issues: FoundryIssue[]
}

// ───────── 找文档 ─────────
const TYPES = 'ActiveEffect|Actor|Adventure|Cards|Item|JournalEntry|Macro|Playlist|RollTable|Scene'
/** 整串就是一个文档地址（官方编号固定 16 位）。 */
const WHOLE = new RegExp(`^(?:Compendium\\.[\\w-]+\\.[\\w-]+\\.(?:\\w+\\.)*[A-Za-z0-9]{16}|(?:${TYPES})\\.[A-Za-z0-9]{16}(?:\\.\\w+)*|\\.{1,6}(?:\\w+\\.)*[A-Za-z0-9]{16}(?:\\.\\w+)*)$`)
const IN_TEXT = new RegExp(`@(UUID|Embed|Compendium|${TYPES})\\[([^\\]]+)\\]|data-uuid=["']([^"']+)["']`, 'g')
/** 官方允许上传的全部格式：随插件带的 vendor/foundry/scripts/foundry.mjs 的 CONST.FILE_CATEGORIES（另加旧版用过的 .oga）。 */
const MEDIA = /\.(?:apng|avif|bmp|gif|jpe?g|png|svg|tiff|webp|basis|ktx2|m4v|mp4|ogv|webm|aac|flac|m4a|mid|mp3|og[ag]|opus|wav|csv|json|md|pdf|tsv|txt|xml|ya?ml|html|hbs|handlebars|otf|ttf|woff2?|fbx|glb|gltf|mtl|obj|stl|usdz)$/i
const CSS_URL = /url\(\s*(?:&quot;|&#39;|["'])?([^"'()<>]+?)(?:&quot;|&#39;|["'])?\s*\)/gi
const PROGRAM = /\.(?:m?js|cjs|ts|css|less|s[ac]ss|map)$/i
const ID = /^[A-Za-z0-9]{16}$/
const MEDIA_ATTR = /\b(src|srcset|poster|href|data)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s"'<>]+))/gi
const MARKDOWN = /\]\(\s*(?:<([^>\n]+)>|([^)\s]+))/g
const unescape = (s: string): string => s.replace(/&quot;/g, '"').replace(/&#0*39;/g, "'").replace(/&amp;/g, '&')
/** 去掉地址后面的 ?版本 和 #位置；文件名里本来就有 # 或 ? 的（去掉就不像文件了）不动。 */
const bare = (p: string): string => { const cut = p.replace(/[?#].*$/, ''); return cut !== p && !MEDIA.test(cut) && MEDIA.test(p) ? p : cut }
/** 嵌在文档里的一件：类型名 → 集合名。 */
const PARTS: Record<string, string> = { JournalEntryPage: 'pages', JournalEntryCategory: 'categories', PlaylistSound: 'sounds', Region: 'regions', RegionBehavior: 'behaviors', Level: 'levels', Token: 'tokens', Tile: 'tiles', Note: 'notes', Drawing: 'drawings', Wall: 'walls', AmbientLight: 'lights', AmbientSound: 'sounds', MeasuredTemplate: 'templates', TableResult: 'results', Item: 'items', ActiveEffect: 'effects', Card: 'cards', Combatant: 'combatants', CombatantGroup: 'groups' }
const PART_TYPE = Object.fromEntries(Object.entries(PARTS).map(([t, c]) => [c, t]))
/** 写着这句话的那一件，从整条记录往里数：[类型, 编号]…（整条记录自己不算）。 */
function insideOf(r: FoundryRecord, path: ReadonlyArray<string | number>): Array<[string, string]> {
  const out: Array<[string, string]> = []
  let at: unknown = r.value, c = TYPE_COLLECTION_MAP[r.type] ?? ''
  for (let i = 0; i < path.length && isDoc(at) && HIERARCHY[c]?.[String(path[i])];) {
    const name = String(path[i]), many = Array.isArray(HIERARCHY[c]![name]), next: unknown = many ? (at[name] as unknown[])[Number(path[i + 1])] : at[name]
    if (!isDoc(next)) break
    out.push([name === 'delta' ? 'ActorDelta' : name === 'sounds' && c === 'scenes' ? 'AmbientSound' : name === 'sounds' ? 'PlaylistSound' : PART_TYPE[name] ?? name, str(next._id)])
    at = next; c = name; i += many ? 2 : 1
  }
  return out
}
const partOf = (doc: Doc, rest: readonly string[]): Doc | undefined => {
  let at: Doc | undefined = doc
  for (let i = 0; at && i + 1 < rest.length; i += 2) at = rest[i] === 'ActorDelta' ? (isDoc(at.delta) ? at.delta : undefined) : list(at[PARTS[rest[i]!] ?? '']).find((x) => x._id === rest[i + 1])
  return at
}

/** 内容是不是一样：键的先后不算，数组的先后、每个字段都算。 */
export function sameContent(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => sameContent(x, b[i]))
  if (!isDoc(a) || !isDoc(b)) return false
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every((k) => k in b && sameContent(a[k], b[k]))
}

type Found = Pick<FoundryLink, 'to' | 'part' | 'why' | 'by' | 'maybe'>
const unclear = (hits: readonly FoundryRecord[], why: string): Found => ({ why: `${why}，分不清是哪条；只选部分地图时几条都会带上`, maybe: hits.map((h) => h.uid) })
class Finder {
  private readonly byId = new Map<string, FoundryRecord[]>()
  /** 记录自己写明的导出前编号（flags.core.sourceId、_stats.exportSource）：图钉、棋子常常还指着那个编号。 */
  private readonly byOrigin = new Map<string, FoundryRecord[]>()
  constructor(private readonly root: PackageRoot, records: Iterable<FoundryRecord>) {
    const add = (m: Map<string, FoundryRecord[]>, k: string, r: FoundryRecord): void => { const l = m.get(k); if (l) l.push(r); else m.set(k, [r]) }
    for (const r of records) {
      if (r.id) add(this.byId, `${r.type}.${r.id}`, r)
      const flags = isDoc(r.value.flags) && isDoc(r.value.flags.core) ? r.value.flags.core : {}, stats = isDoc(r.value._stats) && isDoc(r.value._stats.exportSource) ? r.value._stats.exportSource : {}
      for (const o of new Set([str(flags.sourceId), str(stats.uuid)])) if (o.startsWith(`${r.type}.`)) add(this.byOrigin, o, r)
    }
  }
  /** 几个候选：一个，或内容都一样 → 就是它；不一样 → 分不清，不猜。 */
  private one(hits: readonly FoundryRecord[]): Found { return hits.every((h) => sameContent(h.value, hits[0]!.value)) ? { to: hits[0]!.uid } : unclear(hits, `有 ${hits.length} 条同号的，内容不一样`) }
  /** 先同一本冒险，再同一个合集，再整个包；都没有才看导出前的编号，恰好一条才接。 */
  id(type: string, id: string, from: FoundryRecord): Found {
    const all = this.byId.get(`${type}.${id}`) ?? []
    for (const near of [all.filter((r) => from.parent && r.parent === from.parent), all.filter((r) => r.pack === from.pack), all]) if (near.length) return this.one(near)
    const was = this.byOrigin.get(`${type}.${id}`) ?? []
    if (was.length === 1) return { to: was[0]!.uid, by: 'original-id' }
    return was.length ? unclear(was, `有 ${was.length} 条都写着原编号是它`) : { why: '这个包里没有它指的那条' }
  }
  uuid(raw: string, from: FoundryRecord, path: ReadonlyArray<string | number> = []): Found {
    if (raw.startsWith('.')) {
      // 相对写法，照官方 _resolveRelativeUuid：一个点 = 写着它的那一件，多一个点往上一级；后面成对 = 它里面的，单个 = 和它同级的
      const up = /^\.+/.exec(raw)![0].length - 1, all = insideOf(from, path), p = raw.slice(up + 1).split('.').filter(Boolean)
      if (up > all.length) return { why: '往上找超出了这条记录' }
      const here = all.slice(0, all.length - up)
      if (p.length % 2 === 0) return this.part({ to: from.uid }, [...here.flat(), ...p])
      if (here.length) return this.part({ to: from.uid }, [...here.slice(0, -1).flat(), here.at(-1)![0], ...p])
      return this.part(this.id(from.type, p[0]!, from), p.slice(1))
    }
    const p = raw.split('.')
    if (p[0] !== 'Compendium') return this.part(this.id(p[0]!, p[1] ?? '', from), p.slice(2))
    const [, pkg, pack, ...rest] = p
    if (pkg !== this.root.id) return { why: `在另一个包「${pkg}」里` }
    const typed = rest.length > 1, id = rest[typed ? 1 : 0] ?? '', type = typed ? rest[0]! : ''
    const hits = [...this.byId].flatMap(([k, l]) => (k.endsWith(`.${id}`) ? l.filter((r) => r.pack === pack && !r.parent && (!type || r.type === type)) : []))
    return hits.length ? this.part(this.one(hits), typed ? rest.slice(2) : []) : { why: '这个包的那个合集里没有这一条' }
  }
  /** 正文里的旧写法 @类型[编号或名字]、@Compendium[包.合集.编号或名字]。写的不是编号，就在它写明的地方按名字一字不差地找，恰好一条才接。 */
  old(kind: string, body: string, from: FoundryRecord): Found {
    const p = kind === 'Compendium' ? /^([^.]+)\.([^.]+)\.(.+)$/s.exec(body) : null
    if (kind === 'Compendium' && !p) return { why: '链接写得不完整' }
    const name = p ? p[3]! : body, plain = p ? `Compendium.${body}` : `${kind}.${body}`
    if (p && p[1] !== this.root.id) return { why: `在另一个包「${p[1]!}」里` }
    if (WHOLE.test(plain)) { const hit = this.uuid(plain, from); if (hit.to || !ID.test(name)) return hit }
    const hits = [...this.get.values()].filter((r) => r.value.name === name && (p ? r.pack === p[2] && !r.parent && r.type !== 'Folder' : r.type === kind))
    if (hits.length === 1) return { to: hits[0]!.uid, by: 'name' }
    return hits.length ? unclear(hits, `它写的地方有 ${hits.length} 条都叫这个名字`) : { why: '它写的地方没有这一条' }
  }
  readonly get = new Map<string, FoundryRecord>()
  part(hit: Found, rest: readonly string[]): Found {
    if (!hit.to || !rest.length) return hit
    const part = rest.join('.')
    if (rest.length % 2) return { ...hit, part, why: '那条在，后面的地址写得不完整' }
    return partOf(this.get.get(hit.to)!.value, rest) ? { ...hit, part } : { ...hit, part, why: '那条在，里面没有它指的这一件' }
  }
}

/** 走一遍文档里的每个字。path 只在用到时才拼。出处记录、权限、脚本不看。 */
function eachText(v: unknown, path: Array<string | number>, visit: (s: string, path: Array<string | number>) => void): void {
  if (typeof v === 'string') { if (v) visit(v, path); return }
  if (Array.isArray(v)) { v.forEach((x, i) => { path.push(i); eachText(x, path, visit); path.pop() }); return }
  if (!isDoc(v)) return
  for (const [k, x] of Object.entries(v)) {
    if (k === '_stats' || k === 'ownership' || k === 'permission' || k === 'sourceId' || k === 'origin' || k === 'command' || (k === 'source' && path.includes('behaviors'))) continue
    path.push(k); eachText(x, path, visit); path.pop()
  }
}

/** 场景里只写编号（不是整串地址）的几处。 */
function idFields(r: FoundryRecord): Array<{ field: string; type: string; id: string; part?: [string, string] }> {
  if (r.type !== 'Scene') return []
  const s = r.value, out: ReturnType<typeof idFields> = []
  const put = (field: string, type: string, id: unknown, kind?: string, sub?: unknown): void => { if (str(id)) out.push({ field, type, id: str(id), ...(kind && str(sub) ? { part: [kind, str(sub)] as [string, string] } : {}) }) }
  put('journal', 'JournalEntry', s.journal, 'JournalEntryPage', s.journalEntryPage)
  put('playlist', 'Playlist', s.playlist, 'PlaylistSound', s.playlistSound)
  list(s.notes).forEach((n, i) => put(`notes.${i}.entryId`, 'JournalEntry', n.entryId, 'JournalEntryPage', n.pageId))
  list(s.tokens).forEach((t, i) => put(`tokens.${i}.actorId`, 'Actor', t.actorId))
  return out
}

// ───────── 找文件 ─────────
/** 引用 → 包内文件：本包路径一字不差；忽略大小写只有一个；别的写法再看唯一的后半截、唯一的文件名。写明是别的包的不拿同名文件顶。 */
type Placed = Pick<FoundryAsset, 'state' | 'path' | 'paths' | 'maybe' | 'by'>
function assetFinder(root: PackageRoot): (raw: string) => Placed {
  const paths = [...root.files.keys()], low = new Map<string, string[]>(), names = new Map<string, string[]>()
  for (const p of paths) for (const [m, k] of [[low, p.toLowerCase()], [names, p.toLowerCase().split('/').pop()!]] as const) m.set(k, [...(m.get(k) ?? []), p])
  /** 带星号的只在它写明的那个目录里配。 */
  const wild = (p: string): string[] => { const re = new RegExp(`^${p.split('*').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')}$`, 'i'); return paths.filter((x) => re.test(x)) }
  const exact = (p: string): string[] => (p.includes('*') ? wild(p) : root.files.has(p) ? [p] : low.get(p.toLowerCase()) ?? [])
  const say = (hit: readonly string[], star = false): Placed => (star && hit.length ? { state: 'found', paths: [...hit] } : hit.length === 1 ? { state: 'found', path: hit[0]! } : hit.length ? { state: 'ambiguous', maybe: [...hit] } : { state: 'missing' })
  return (raw) => {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) return { state: 'url' }
    let ref = bare(raw)
    try { ref = decodeURIComponent(ref) } catch { /* 文件名里本来就有 %：照原样找 */ }
    ref = ref.replace(/\\/g, '/').replace(/^(\.?\/)+/, '')
    const inside = insidePath(root, ref), star = ref.includes('*')
    if (inside !== null && inside !== ref) return say(exact(inside), star)
    if (/^(?:icons|ui|sounds|cards|canvas|fonts|tours)\//.test(ref) && !exact(ref).length) return { state: 'core' }
    if (/^(?:modules|systems)\//.test(ref)) return { state: 'external' }
    const seg = ref.split('/')
    for (let i = 0; i < seg.length - 1; i++) { const hit = exact(seg.slice(i).join('/')); if (hit.length) return { ...say(hit, star), ...(i ? { by: 'path-tail' as const } : {}) } }
    const hit = say(names.get(seg.at(-1)!.toLowerCase()) ?? [])
    return hit.state === 'found' && seg.length > 1 ? { ...hit, by: 'file-name' } : hit
  }
}

// ───────── 作者的树 ─────────
/** 一处容器（合集或冒险）里某一类文档的文件夹树。只列 items 里的；因为别处已经列了而变空的文件夹不列，作者本来就空的照留。文件夹写了按字母排就按名字，否则按 sort，再按原来的先后。 */
function folderTree(where: string, type: 'Scene' | 'JournalEntry', here: readonly FoundryRecord[], items: ReadonlyMap<string, FoundryItem>, issues: FoundryIssue[], root: string): TreeNode[] {
  const folders = new Map(here.filter((r) => r.type === 'Folder' && r.value.type === type && r.id).map((r) => [r.id, r]))
  const up = (r: FoundryRecord): string => str(r.value.folder) || (r.type === 'Folder' ? str(r.value.parent) : '')
  const inside = new Map<string, FoundryRecord[]>()
  for (const r of here) {
    const listed = r.type !== type || items.has(r.uid)
    if (folders.get(r.id) !== r && r.type !== type) continue
    let parent = up(r)
    if (parent && !folders.has(parent)) { if (listed) issues.push({ code: 'no-parent', root, pack: r.pack, key: r.key, field: 'folder', reason: `「${str(r.value.name)}」写的上级文件夹不在，放在「${where}」下` }); parent = '' }
    if (r.type === 'Folder') for (let at = parent, seen = new Set([r.id]); at; at = up(folders.get(at)!)) {
      if (!folders.has(at)) break
      if (seen.has(at)) { if (at === r.id) { issues.push({ code: 'folder-loop', root, pack: r.pack, key: r.key, field: 'folder', reason: `文件夹「${str(r.value.name)}」绕了一圈又回到自己，从这里断开，放在「${where}」下` }); parent = '' } break }
      seen.add(at)
    }
    inside.set(parent, [...(inside.get(parent) ?? []), r])
  }
  // 一整圈都断开的话只断一处：圈里第一个留在最上面，其余照原来的上级
  const loops = [...folders.values()].filter((f) => up(f) && folders.has(up(f)) && (inside.get('') ?? []).includes(f)), kept = new Set<string>()
  for (const f of loops) {
    const ring = [f.id]; for (let at = up(f); at !== f.id; at = up(folders.get(at)!)) ring.push(at)
    if (!ring.some((x) => kept.has(x))) { kept.add(f.id); continue }
    inside.set('', inside.get('')!.filter((x) => x !== f)); inside.set(up(f), [...(inside.get(up(f)) ?? []), f])
  }
  const level = (id: string): TreeNode[] => {
    const abc = folders.get(id)?.value.sorting === 'a', all = (inside.get(id) ?? []).map((r, i) => ({ r, i }))
    all.sort((a, b) => Number(a.r.type !== 'Folder') - Number(b.r.type !== 'Folder') || (abc ? str(a.r.value.name).localeCompare(str(b.r.value.name)) : num(a.r.value.sort) - num(b.r.value.sort)) || a.i - b.i)
    return all.flatMap(({ r }): TreeNode[] => {
      if (r.type === 'Folder') { const children = level(r.id); return children.length || !inside.get(r.id)?.length ? [{ kind: 'folder', key: r.uid, name: str(r.value.name), record: r.uid, children }] : [] }
      if (!items.has(r.uid)) return []
      return [{ kind: 'doc', key: r.uid, name: str(r.value.name), record: r.uid, children: list(r.value.pages).map((p, i) => ({ p, i })).sort((a, b) => num(a.p.sort) - num(b.p.sort) || a.i - b.i).map(({ p, i }) => ({ kind: 'page' as const, key: `${r.uid}/pages/${i}`, name: str(p.name), record: r.uid, children: [] })) }]
    })
  }
  return level('')
}

/** 清单里的合集分组（packFolders）→ 合集 → 冒险 → 文件夹 → 文档。没有这类内容的合集不列。 */
function treeOf(root: PackageRoot, type: 'Scene' | 'JournalEntry', records: ReadonlyMap<string, FoundryRecord>, found: readonly FoundryItem[], issues: FoundryIssue[]): TreeNode[] {
  const items = new Map(found.map((x) => [x.record, x])), all = [...records.values()], packs = new Map<string, TreeNode>()
  for (const d of root.packs) {
    const mine = all.filter((r) => r.pack === d.name), books = mine.filter((r) => r.type === 'Adventure')
    const children = [...books.map((b): TreeNode => ({ kind: 'adventure', key: b.uid, name: str(b.value.name), record: b.uid, children: folderTree(str(b.value.name), type, mine.filter((r) => r.parent === b.uid), items, issues, root.path) })),
      ...folderTree(d.label, type, mine.filter((r) => !r.parent), items, issues, root.path)].filter((n) => n.kind !== 'adventure' || n.children.length)
    if (children.length) packs.set(d.name, { kind: 'pack', key: d.name, name: d.label, children })
  }
  const taken = new Set<string>()
  const group = (g: Doc, key: string): TreeNode[] => {
    const inner = [...list(g.folders).flatMap((x, i) => group(x, `${key}.${i}`)), ...(Array.isArray(g.packs) ? g.packs : []).flatMap((n) => { const p = packs.get(String(n)); if (!p || taken.has(p.key)) return []; taken.add(p.key); return [p] })]
    return inner.length ? [{ kind: 'group', key, name: str(g.name), children: inner }] : []
  }
  const groups = list(root.manifest.packFolders).flatMap((g, i) => group(g, `packFolders.${i}`))
  return [...groups, ...[...packs.values()].filter((p) => !taken.has(p.key))]
}

// ───────── 包里的文件 ─────────
/** 程序文件（清单点名的，和脚本、样式这类扩展名）、读完的数据库、其余没人引用的。一个文件只归一处，加上引用到的正好是整个包。 */
const pathsOf = (a: FoundryAsset): readonly string[] => (a.path ? [a.path] : a.paths ?? a.maybe ?? [])
/** 散放的 JSON 里装没装地图：有场景（套在别的结构里也算；早先版本导出的没有编号，认它那组墙）= 'any'；没有场景、但整串写着本包哪几张图的编号 = 那几张。一份一份读，只留结论。 */
async function looseMaps(root: PackageRoot, ids: ReadonlySet<string>, signal?: AbortSignal): Promise<Map<string, 'any' | string[]>> {
  const out = new Map<string, 'any' | string[]>()
  for (const [path, b] of root.files) {
    if (!/\.json$/i.test(path) || path === 'module.json') continue
    signal?.throwIfAborted()
    let v: unknown
    try { v = JSON.parse((await (await b.blob()).text()).replace(/^\uFEFF/, '')) } catch { continue /* 不是 JSON：当普通文件收 */ }
    const about = new Set<string>()
    const scene = (x: unknown): boolean => { if (typeof x === 'string') { if (ids.has(x)) about.add(x); return false } return !!x && typeof x === 'object' && (fvttKindOf(x) === 'Scene' || (isDoc(x) && Array.isArray(x.walls)) || Object.values(x).some(scene)) }
    if (scene(v)) out.set(path, 'any'); else if (about.size) out.set(path, [...about])
  }
  return out
}
function filesOf(root: PackageRoot, contents: readonly PackContent[], orphans: readonly PackRecord[], assets: readonly FoundryAsset[], loose: ReadonlyMap<string, 'any' | string[]>): FoundryPackage['files'] {
  const m = root.manifest, said = [m.esmodules, m.scripts, m.styles, list(m.languages).map((l) => l.path)].flatMap((v) => (Array.isArray(v) ? v : [])).map((v) => str(isDoc(v) ? v.src : v)).filter(Boolean).map((v) => insidePath(root, v))
  // 有找不到上级的记录 = 内容没全接上，那份数据库文件自己留着
  const lost = new Set(orphans), read = new Set(contents.flatMap((c) => (c.records.some((r) => lost.has(r)) ? [] : c.read))), used = new Set(assets.flatMap(pathsOf))
  const dbs = [...root.files.keys()].filter((p) => /(^|\/)CURRENT$/.test(p)).map((p) => p.slice(0, -7))
  // 清单声明了、但没读成（或没读全）的合集：整个目录都算数据库（缺 CURRENT 的新库认不出来，也在这里拦住）
  const failed = contents.filter((c) => c.kind === 'none' || c.partial).flatMap((c) => [c.decl.path ? insidePath(root, c.decl.path) : null, `packs/${c.decl.name}`]).flatMap((p) => (p ? [p.replace(/\/+$/, '').replace(/\.db$/i, '')] : []))
  const about = (p: string): { maps?: 'any' | string[]; reason?: string } => {
    if (/\.db$/i.test(p) || dbs.some((d) => d && p.startsWith(d)) || failed.some((d) => d && p.startsWith(`${d}/`))) return { maps: 'any', reason: '没有逐条读出来的数据库，里面可能有没选中的地图' }
    if (isUvttName(p)) return { maps: 'any', reason: '散放的 UVTT 地图' }
    const maps = loose.get(p)
    return maps ? { maps, reason: maps === 'any' ? '散放的场景文件' : '写明是没选中的地图的' } : {}
  }
  const out: FoundryPackage['files'] = { program: [], database: [], unused: [] }
  for (const [path, b] of root.files) {
    if (used.has(path)) continue
    if (read.has(path)) out.database.push(path); else if (PROGRAM.test(path) || said.includes(path)) out.program.push(path); else out.unused.push({ path, bytes: b.size, ...about(path) })
  }
  return out
}

// ───────── 一个模组 ─────────
export async function analyzeModule(root: PackageRoot, contents: readonly PackContent[], signal?: AbortSignal): Promise<FoundryPackage> {
  const issues: FoundryIssue[] = [], records = new Map<string, FoundryRecord>(), orphans: PackRecord[] = []
  for (const c of contents) {
    const got = assembleDocuments(c, root.path)
    issues.push(...c.issues, ...got.issues); orphans.push(...got.orphans)
    for (const r of got.records) records.set(r.uid, r)
  }
  const find = new Finder(root, records.values()), asset = assetFinder(root), links: FoundryLink[] = [], assets: FoundryAsset[] = [], linksOf = new Map<string, FoundryLink[]>()
  for (const [k, r] of records) find.get.set(k, r)
  for (const r of records.values()) {
    const mine: FoundryLink[] = idFields(r).map((x) => ({ from: r.uid, field: x.field, raw: x.part ? `${x.id}.${x.part.join('.')}` : x.id, ...find.part(find.id(x.type, x.id, r), x.part ?? []) }))
    const link = (field: string, raw: string, path: ReadonlyArray<string | number>): void => { mine.push({ from: r.uid, field, raw, ...find.uuid(raw, r, path) }) }
    const file = (field: string, raw: string): void => { assets.push({ from: r.uid, field, raw, ...asset(raw) }) }
    // 冒险自己的字段；它装着的文档各算各的
    const own = r.type === 'Adventure' ? Object.fromEntries(Object.entries(r.value).filter(([k]) => !(ADVENTURE_DOCS as readonly string[]).includes(k))) : r.value
    eachText(own, [], (s, path) => {
      const key = path.at(-1)
      if (WHOLE.test(s)) return link(path.join('.'), s, path)
      // 名字里带扩展名的（声音常见）不是路径；图片栏里带星号的是随机棋子图
      if ((MEDIA.test(bare(s)) && !/[<>|\n]|url\(/.test(s) && !(key === 'name' && !s.includes('/'))) || (s.includes('*') && s.includes('/') && (key === 'src' || key === 'img' || key === 'icon'))) return file(path.join('.'), s)
      if (s.length < 8) return
      for (const m of s.matchAll(IN_TEXT)) {
        const old = m[1] && m[1] !== 'UUID' && m[1] !== 'Embed', raw = old ? m[0] : m[3] ?? m[2]!
        mine.push({ from: r.uid, field: path.join('.'), raw, ...(old ? find.old(m[1]!, m[2]!, r) : find.uuid(raw.trim().split(/[\s#]/)[0]!, r, path)) })
      }
      const found = [
        ...(s.includes('<') ? [...s.matchAll(MEDIA_ATTR)].flatMap((m) => { const v = unescape(m[2] ?? m[3] ?? m[4]!); return m[1]!.toLowerCase() === 'srcset' ? v.split(',').map((x) => x.trim().split(/\s/)[0]!) : [v] }) : []),
        ...(s.includes('](') ? [...s.matchAll(MARKDOWN)].map((m) => m[1] ?? m[2]!) : []),
        ...(/url\(/i.test(s) ? [...s.matchAll(CSS_URL)].map((m) => unescape(m[1]!)) : []),
      ]
      for (const raw of found) if (MEDIA.test(bare(raw))) file(path.join('.'), raw)
    })
    links.push(...mine); linksOf.set(r.uid, mine)
  }
  for (const x of links) if (x.why) { const r = records.get(x.from)!; issues.push({ code: 'link', root: root.path, pack: r.pack, key: r.key, field: x.field, reason: `「${x.raw}」没有接上：${x.why}` }) }
  for (const x of assets) if (x.state !== 'found' && x.state !== 'core') { const r = records.get(x.from)!; issues.push({ code: `file-${x.state}`, root: root.path, pack: r.pack, key: r.key, field: x.field, path: x.raw, reason: { missing: '包里没有这个文件', ambiguous: '包里有几个同名文件，分不清是哪个', external: '在别的模组或系统里', url: '是网上的地址，不联网取' }[x.state] }) }

  // 同号、内容一样、指的东西也一样 = 同一张；同号不同内容分别列
  const sameTargets = (a: string, b: string): boolean => { const x = linksOf.get(a)!, y = linksOf.get(b)!; return x.length === y.length && x.every((l, i) => { const m = y[i]!; return l.field === m.field && l.raw === m.raw && !l.to === !m.to && l.part === m.part && (!l.to || l.to === m.to || (l.to === a && m.to === b) || sameContent(records.get(l.to)!.value, records.get(m.to!)!.value)) }) }
  // 列在装着最多张不同地图（日志同理）的那本冒险或那个合集里，一样多才按读到的先后：分册和全本都有时，列在全本
  const copies = new Map<string, string>(), placeOf = (u: string): string => { const r = records.get(u)!; return r.parent ?? r.pack }
  const settle = (found: FoundryItem[]): FoundryItem[] => {
    const held = new Map<string, number>()
    for (const x of found) for (const at of new Set([x.record, ...x.also].map(placeOf))) held.set(at, (held.get(at) ?? 0) + 1)
    return found.map((x) => {
      const all = [x.record, ...x.also], record = all.reduce((a, b) => (held.get(placeOf(b))! > held.get(placeOf(a))! ? b : a)), also = all.filter((u) => u !== record)
      for (const u of also) copies.set(u, record)
      return { ...x, record, also }
    })
  }
  const itemsOf = (type: string): FoundryItem[] => {
    const byId = new Map<string, FoundryItem[]>(), out: FoundryItem[] = []
    for (const r of records.values()) {
      if (r.type !== type) continue
      const near = r.id ? byId.get(r.id) ?? [] : [], hit = near.find((x) => sameContent(records.get(x.record)!.value, r.value) && sameTargets(x.record, r.uid))
      if (hit) { hit.also.push(r.uid); continue }
      if (near.length) issues.push({ code: 'same-id', root: root.path, pack: r.pack, key: r.key, reason: `「${str(r.value.name)}」和「${near[0]!.name}」编号一样，内容不一样，分别列出` })
      const item: FoundryItem = { record: r.uid, name: str(r.value.name), also: [] }
      out.push(item); if (r.id) byId.set(r.id, [...near, item])
    }
    return settle(out)
  }
  const maps = itemsOf('Scene'), notes = itemsOf('JournalEntry')
  for (const c of contents) if (c.kind !== 'none' && !c.records.length) issues.push({ code: 'empty-pack', root: root.path, pack: c.decl.name, path: c.path, reason: '这个合集是空的' })
  if (!maps.length) issues.push({ code: 'no-maps', root: root.path, reason: contents.some((c) => c.partial) ? '有合集没读成，没有读到地图' : '这个模组里没有地图' })
  return {
    root, packs: contents.map(({ decl, kind, path, partial }) => ({ decl, kind, path, partial })), records, orphans, maps, notes, copies, links, assets, issues,
    files: filesOf(root, contents, orphans, assets, await looseMaps(root, new Set(maps.map((m) => records.get(m.record)!.id).filter(Boolean)), signal)),
    mapTree: treeOf(root, 'Scene', records, maps, issues), noteTree: treeOf(root, 'JournalEntry', records, notes, issues),
  }
}

/** 一批展开后的文件 → 各个模组的识别结果 + 照旧走原来那条路的散件。A 只在测试里走它，B 接进在线入口。 */
export async function analyzeFoundry(inputs: readonly BatchFile[], opts: ReadPackOptions = {}): Promise<{ packages: FoundryPackage[]; loose: ImportInput[]; issues: FoundryIssue[] }> {
  const { roots, loose, issues } = await splitRoots(inputs, opts.signal), packages: FoundryPackage[] = []
  for (const root of roots) {
    const contents: PackContent[] = []
    for (const p of root.packs) { opts.signal?.throwIfAborted(); contents.push(await readPack(root, p, opts)) }
    packages.push(await analyzeModule(root, contents, opts.signal))
  }
  return { packages, loose, issues }
}

// ───────── 按选择给出要导的记录 ─────────
export interface FoundryChoice { /** 选中的地图（FoundryItem.record）。 */ maps: 'all' | readonly string[]; /** 同时保留包内其余未用到的资料。 */ extras?: boolean }
export interface FoundrySelection {
  mode: 'all' | 'some'
  maps: FoundryItem[]
  /** 要保留的记录（冒险里没选中的不在）。 */
  records: Set<string>
  /** 要保留的包内文件。 */
  files: Set<string>
  /** 只选部分、没勾余料时，包里还有多少条没用到的（按类型；不含地图和文件夹）。 */
  leftovers: Record<string, number>
  /** 同上，没有资料引用、这次没带的文件份数。 */
  leftoverFiles: number
  /** 只选部分时，勾了余料也不带的文件和原因：里面是没选中的地图。全选 = 空。 */
  withheld: Array<{ path: string; bytes: number; reason: string }>
}
/** 一张都没选 = 没有可写的东西（null）。 */
export function selectDocuments(pkg: FoundryPackage, choice: FoundryChoice): FoundrySelection | null {
  const want = choice.maps === 'all' ? null : new Set(choice.maps), maps = want ? pkg.maps.filter((m) => want.has(m.record)) : pkg.maps
  if (want && !maps.length) return null
  const all = maps.length === pkg.maps.length, kept = new Set<string>(), queue: string[] = []
  const add = (uid: string): void => { if (!kept.has(uid)) { kept.add(uid); queue.push(uid) } }
  if (all) for (const k of pkg.records.keys()) kept.add(k)
  else {
    const linksOf = new Map<string, FoundryLink[]>()
    for (const l of pkg.links) if (l.to || l.maybe) { const x = linksOf.get(l.from); if (x) x.push(l); else linksOf.set(l.from, [l]) }
    const folders = new Map([...pkg.records.values()].filter((r) => r.type === 'Folder').map((r) => [`${r.parent ?? r.pack}|${r.id}`, r]))
    const run = (): void => {
      for (let uid = queue.pop(); uid !== undefined; uid = queue.pop()) {
        const r = pkg.records.get(uid)!, up = folders.get(`${r.parent ?? r.pack}|${str(r.value.folder) || (r.type === 'Folder' ? str(r.value.parent) : '')}`)
        if (up) add(up.uid)
        // 冒险只带自己的字段，不因为它再牵出别的
        if (r.parent) kept.add(r.parent)
        for (const l of linksOf.get(uid) ?? []) for (const to of l.to ? [l.to] : l.maybe!) if (pkg.records.get(to)!.type !== 'Scene') add(to)
      }
    }
    for (const m of maps) add(m.record)
    run()
    if (choice.extras) { for (const r of pkg.records.values()) if (r.type !== 'Scene' && !(r.type === 'Folder' && r.value.type === 'Scene')) add(r.uid); run() }
  }
  const leftovers: Record<string, number> = {}, files = new Set<string>()
  for (const r of pkg.records.values()) if (!kept.has(r.uid) && r.type !== 'Scene' && r.type !== 'Folder') leftovers[r.type || r.collection] = (leftovers[r.type || r.collection] ?? 0) + 1
  for (const a of pkg.assets) if (kept.has(a.from)) for (const p of pathsOf(a)) files.add(p)
  const picked = new Set(maps.map((m) => pkg.records.get(m.record)!.id)), other = (f: FoundryPackage['files']['unused'][number]): boolean => !all && !!f.maps && (f.maps === 'any' || f.maps.some((x) => !picked.has(x)))
  const rest = pkg.files.unused.filter((f) => !other(f)), withheld = pkg.files.unused.filter(other).map(({ path, bytes, reason }) => ({ path, bytes, reason: reason! })), take = all || !!choice.extras
  if (take) for (const f of rest) files.add(f.path)
  return { mode: all ? 'all' : 'some', maps, records: kept, files, leftovers, leftoverFiles: take ? 0 : rest.length, withheld }
}

/** 要写下来的原文，一条主记录一份。冒险只装选中的那些，按原来的先后；全选时就是原件本身。 */
export function* selectedOriginals(pkg: FoundryPackage, sel: FoundrySelection): Generator<{ record: FoundryRecord; value: Doc }> {
  for (const r of pkg.records.values()) {
    if (r.parent || !sel.records.has(r.uid)) continue
    if (sel.mode === 'all' || r.type !== 'Adventure') { yield { record: r, value: r.value }; continue }
    yield { record: r, value: Object.fromEntries(Object.entries(r.value).map(([k, v]) => [k, COLLECTION_TYPE_MAP[k] && (ADVENTURE_DOCS as readonly string[]).includes(k) && Array.isArray(v) ? v.filter((_, i) => sel.records.has(`${r.uid}/${k}/${i}`)) : v])) }
  }
}
