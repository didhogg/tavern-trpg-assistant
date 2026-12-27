// 存档里的来源记录（F3，第 14 版；勘测 v2 §7，驾驶员 12-14 批）：地图块 map.sources[] 一条一个读取入口。
//   原件表随来源走（files）：路径只在它那一批导入里有意义——两批导入里同名同路径的文件互不覆盖，
//   依赖按同一批（batch）解析；字节在资产库按哈希只存一份（asset 地址让存档 / 地图库导出自动带上原件）。
//   对原对象的修改在 edits 里（原子层 + 原编号 → 差别，jsonDiff 写法），原件和读取缓存都不改。
//   读：坏的记录不进视图、列进 problems，原样留在存档里；写：只换按编号找到的那一条。
import { z } from 'zod'
import type { LayerSetting, OriginalFile, SourceLocation, SourceRecord, SourceUse, TableRef } from './types'
import { readerSpec } from './registry'

export type Doc = Record<string, unknown>

export interface SourceDoc extends SourceRecord {
  /** 来源名字（默认 = 入口文件名）。 */
  name: string
  /** 一次导入一个批次编号；同批的来源共用一张原件表。 */
  batch: string
  /** 本来源用到的原件（入口 + 依赖；工程来源连同它引用的数据文件）。 */
  files: OriginalFile[]
  /** 被工程引用的文件指回工程。 */
  parent?: string
  /** 来自哪个模组包（清单 id）；uid = 包里那一条的记录号。 */
  package?: { id: string; version?: string; title?: string; uid?: string }
  /** 对原对象的修改：键 = editKey(子层, 原编号)。 */
  edits?: Record<string, Doc>
  /** 原件笔记里动过的：键 = editKey(子层, 记录编号)，值 = 变成了哪篇笔记，或 DELETED（这里不再出现）。没动过的不记。 */
  notes?: Record<string, string>
  /** 换文件以后没接上的对象：键 = editKey(子层, 没接上的编号)。是不是没接上只看在不在这张表里，不看编号怎么写。 */
  lost?: Record<string, LostObject>
}
/** 没接上的对象原来是什么：名字、种类、位置（那份数据自己的坐标）。 */
export interface LostObject { name: string; type?: string; at?: [number, number] }

/** 删掉原对象的标记（底本 / 原件里还在，可还原）。 */
export const DELETED = '$deleted'
export const editKey = (item: string, id: string): string => JSON.stringify([item, id])
export function parseEditKey(k: string): { item: string; id: string } | null {
  try { const v = JSON.parse(k) as unknown; return Array.isArray(v) && typeof v[0] === 'string' && typeof v[1] === 'string' ? { item: v[0], id: v[1] } : null } catch { return null }
}

const fileSchema = z.looseObject({ hash: z.string().min(1), name: z.string(), path: z.string().min(1), size: z.number(), mime: z.string(), asset: z.string() })
const locationSchema = z.discriminatedUnion('kind', [
  z.looseObject({ kind: z.literal('asset') }),
  z.looseObject({ kind: z.literal('url'), url: z.string().min(1), auth: z.looseObject({ ref: z.string().min(1) }).optional() }),
  z.looseObject({ kind: z.literal('service'), protocol: z.string().min(1), url: z.string().min(1), auth: z.looseObject({ ref: z.string().min(1) }).optional(), options: z.record(z.string(), z.unknown()).optional() }),
  z.looseObject({ kind: z.literal('library'), pack: z.string().min(1), ref: z.string().min(1) }),
])
const sourceSchema = z.looseObject({
  id: z.string().min(1),
  location: locationSchema.optional(),
  reader: z.string().min(1),
  entry: z.string().min(1),
  deps: z.array(z.string()),
  open: z.record(z.string(), z.unknown()),
  uses: z.array(z.looseObject({ as: z.enum(['base', 'data', 'notes', 'table', 'pack']), scene: z.string().optional(), level: z.string().optional(), view: z.record(z.string(), z.looseObject({})).optional() })),
  view: z.record(z.string(), z.looseObject({})),
  name: z.string(),
  batch: z.string().min(1),
  files: z.array(fileSchema),
  parent: z.string().optional(),
  edits: z.record(z.string(), z.looseObject({})).optional(),
  notes: z.record(z.string(), z.string().min(1)).optional(),
  lost: z.record(z.string(), z.looseObject({ name: z.string() })).optional(),
})

const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

/** 存档 map.sources → 来源记录（坏的列进 problems，不改存档）。入口或依赖不在自己的原件表里 = 坏。 */
export function readSources(block: unknown): { sources: SourceDoc[]; problems: string[] } {
  const list = isObject(block) && Array.isArray(block.sources) ? block.sources : []
  const sources: SourceDoc[] = [], problems: string[] = []
  list.forEach((item, i) => {
    const p = sourceSchema.safeParse(item)
    if (!p.success) { problems.push(`map.sources.${i}`); return }
    const d = p.data as unknown as SourceDoc
    // 在线服务按需读，没有原件表；其余位置的入口和依赖都要在自己的原件表里
    const paths = new Set(d.files.map((f) => f.path))
    const lost = d.location?.kind === 'service' ? [] : [d.entry, ...d.deps].filter((x) => !paths.has(x))
    if (lost.length) { problems.push(`map.sources.${i}：原件表里没有 ${lost.join('、')}`); return }
    sources.push(d)
  })
  return { sources, problems }
}

/** 一批导入的读取输入：这一批的全部来源 + 合起来的原件表（同批同路径 = 同一个文件）。 */
export function batchOf(sources: readonly SourceDoc[], batch: string): { files: OriginalFile[]; sources: SourceDoc[] } {
  const mine = sources.filter((s) => s.batch === batch)
  const files = new Map<string, OriginalFile>()
  for (const s of mine) for (const f of s.files) if (!files.has(f.path)) files.set(f.path, f)
  return { files: [...files.values()], sources: mine }
}

/** 一条认领出来的来源 → 存档记录（files 只带它自己用到的原件）。 */
export function sourceDoc(src: SourceRecord, all: readonly OriginalFile[], batch: string, extra: { name?: string; parent?: string } = {}): SourceDoc {
  const want = new Set([src.entry, ...src.deps])
  const files = all.filter((f) => want.has(f.path))
  if (files.length !== want.size) throw new Error(`「${src.entry}」用到的原件不全`)
  const parts = src.entry.split('/')
  const own = readerSpec(src.reader).nameFrom === 'folder' && parts.length > 1 ? parts[parts.length - 2] : parts.pop()
  return { ...src, name: extra.name ?? own ?? src.entry, batch, files, ...(extra.parent ? { parent: extra.parent } : {}) }
}

/** 挂在这张图（这一层）上的来源。level 没写的用途 = 每层都有。 */
export const sourcesOn = (sources: readonly SourceDoc[], scene: string, level: string | null, as?: 'base' | 'data'): SourceDoc[] =>
  sources.filter((s) => s.uses.some((u) => u.scene === scene && (!u.level || u.level === level) && (!as || u.as === as)))

/** 一个用途的键（同一来源在同一张图上既当底图又当数据 = 两个用途）。 */
export const TABLE_USE = 'table::'
/** 表的用途键不带地图：换了跟着的图，行的编号不变，笔记和关联不会分家。 */
export const useKeyOf = (u: SourceUse): string => (u.as === 'table' ? TABLE_USE : `${u.as}:${u.scene ?? ''}:${u.level ?? ''}`)
export const useOf = (s: SourceDoc, useKey: string): SourceUse | undefined => s.uses.find((u) => useKeyOf(u) === useKey)
/** 来源换了编号：底图子层里「是谁的备用」跟着换（对照里没有的不动）。 */
export function remapBackup(u: SourceUse, to: (id: string) => string | undefined): SourceUse {
  if (!u.view || !Object.values(u.view).some((v) => v.backupOf && to(v.backupOf.source))) return u
  return { ...u, view: Object.fromEntries(Object.entries(u.view).map(([k, v]) => [k, v.backupOf && to(v.backupOf.source) ? { ...v, backupOf: { ...v.backupOf, source: to(v.backupOf.source)! } } : v])) }
}
/** 一个子层在某个用途（某张图）上的设置：这张图自己的 → 来源级的（更早写的，当默认）→ 空。 */
export function settingOf(s: SourceDoc, item: string, useKey?: string): LayerSetting {
  const own = useKey ? useOf(s, useKey)?.view?.[item] : undefined
  const { refs: _refs, ...base } = s.view[item] ?? {}
  return { ...base, ...(own ?? {}) } as LayerSetting
}

// ───────── 写（纯函数：交回新的 map 段） ─────────
const listOf = (raw: unknown): unknown[] => (isObject(raw) && Array.isArray(raw.sources) ? raw.sources : [])
const withSources = (raw: unknown, sources: unknown[]): Doc => ({ ...(isObject(raw) ? raw : {}), sources })
const idOf = (x: unknown): string | null => (isObject(x) && typeof x.id === 'string' ? x.id : null)

/**
 * 加几条来源（同编号的整条换掉，位置不变）。
 * 来源必须至少有一个去处（驾驶员 12-15「分配了才存」）：挂在某张图 / 某一层，或进笔记库；一个去处都没有的不许写进存档，免得成了没主的数据。
 */
export function putSources(raw: unknown, docs: readonly SourceDoc[]): Doc {
  const loose = docs.filter((d) => !d.uses.length)
  if (loose.length) throw new Error(`来源没挂到任何地图上、也没进笔记库，不能存：${loose.map((d) => d.name).join('、')}`)
  const list = [...listOf(raw)]
  for (const d of docs) { const i = list.findIndex((x) => idOf(x) === d.id); if (i >= 0) list[i] = d; else list.push(d) }
  return withSources(raw, list)
}
/** 改一条来源（找不到 = 报错，不静默新建）。 */
export function patchSource(raw: unknown, id: string, fn: (s: SourceDoc) => SourceDoc): Doc {
  let found = false
  const next = listOf(raw).map((x) => { if (idOf(x) !== id) return x; found = true; return fn(x as SourceDoc) })
  if (!found) throw new Error(`找不到来源：${id}`)
  return withSources(raw, next)
}
export const deleteSources = (raw: unknown, ids: readonly string[]): Doc => { const want = new Set(ids); return withSources(raw, listOf(raw).filter((x) => !want.has(idOf(x) ?? ''))) }
/** 这次删图让哪个模组包一张图都不剩了：它的其余资料跟着删。本来就没带地图的包不受别的删除影响。 */
function withoutOrphanPacks(before: readonly unknown[], after: readonly unknown[]): unknown[] {
  const onMaps = (list: readonly unknown[]): Set<string> => new Set(list.flatMap((x) => {
    const s = x as Partial<SourceDoc> | null
    return s?.package?.id && Array.isArray(s.uses) && s.uses.some((u) => u.scene) ? [s.package.id] : []
  }))
  const now = onMaps(after), gone = new Set([...onMaps(before)].filter((id) => !now.has(id)))
  return after.filter((x) => { const s = x as Partial<SourceDoc>; return !(s?.package?.id && gone.has(s.package.id) && s.uses?.every((u) => u.as === 'pack')) })
}

/**
 * 删一张图时：只用在这张图上的来源一起删，跟着它的表也是；还挂在别的图上的只去掉这张图的用途。
 * 表：同一份来源、或者一起导入的地点文件别的地图还在用的，改成跟着那张图。单独导入的表不受影响。
 */
export function dropSceneSources(raw: unknown, scene: string): Doc {
  const out: unknown[] = [], usesOf = (x: unknown): SourceUse[] => (isObject(x) && Array.isArray(x.uses) ? x.uses as SourceUse[] : [])
  const elsewhere = (l: readonly SourceUse[]): string | undefined => (l.some((u) => u.scene === scene) ? l.find((u) => u.as !== 'table' && u.scene && u.scene !== scene)?.scene : undefined)
  const mates = new Map<unknown, string>()
  for (const x of listOf(raw)) { const to = elsewhere(usesOf(x)); if (to && isObject(x) && !mates.has(x.batch)) mates.set(x.batch, to) }
  for (const x of listOf(raw)) {
    if (!isObject(x) || !Array.isArray(x.uses)) { out.push(x); continue }
    const to = elsewhere(usesOf(x)) ?? mates.get(x.batch)
    const uses = usesOf(x).flatMap((u): SourceUse[] => (u.scene !== scene ? [u] : u.as === 'table' && to ? [{ ...u, scene: to }] : []))
    if (!(x.uses as SourceUse[]).some((u) => u.scene === scene)) out.push(x)
    else if (uses.length) out.push({ ...x, uses })
  }
  return withSources(raw, withoutOrphanPacks(listOf(raw), out))
}
/**
 * 换底图时：别的来源在这一层上的「底图」用途解除（只这一处；同一来源挂在别的图 / 别的层的不动）。
 * 解除后一处用途都不剩的来源记录照删一张图的同一规矩去掉；原件字节不在这里删（别处可能还在用）。keep = 新底图自己的来源。
 */
export function releaseBaseUse(raw: unknown, scene: string, level: string, keep: ReadonlySet<string>): Doc {
  const out: unknown[] = []
  for (const x of listOf(raw)) {
    if (!isObject(x) || !Array.isArray(x.uses) || keep.has(idOf(x) ?? '')) { out.push(x); continue }
    const uses = (x.uses as Array<{ as?: string; scene?: string; level?: string }>).filter((u) => !(u.as === 'base' && u.scene === scene && u.level === level))
    if (uses.length === x.uses.length) out.push(x)
    else if (uses.length) out.push({ ...x, uses })
  }
  return withSources(raw, out)
}
/**
 * 改子层设置（批量：同一组设置交给多条来源的多个子层）。值 = undefined 删掉这一项（回到默认）。
 * use 给了 = 只改这张图上的（地图用途设置，默认这样写）；没给 = 改来源级的（只给旧数据兼容用）。
 */
export function setLayerSettings(raw: unknown, targets: ReadonlyArray<{ source: string; item: string; use?: string }>, change: Partial<Record<keyof LayerSetting, unknown>>): Doc {
  let next: Doc = isObject(raw) ? raw : {}
  const apply = (view: Record<string, LayerSetting>, item: string): void => {
    const cur: Doc = { ...(view[item] ?? {}) }
    for (const [k, v] of Object.entries(change)) { if (v === undefined) delete cur[k]; else cur[k] = v }
    if (Object.keys(cur).length) view[item] = cur as LayerSetting; else delete view[item]
  }
  const bySource = new Map<string, Array<{ item: string; use?: string }>>()
  for (const t of targets) bySource.set(t.source, [...(bySource.get(t.source) ?? []), t])
  for (const [id, list] of bySource) {
    next = patchSource(next, id, (s) => {
      const view = { ...s.view }
      const uses = s.uses.map((u) => ({ ...u, view: { ...(u.view ?? {}) } }))
      for (const t of list) {
        if (!t.use) { apply(view, t.item); continue }
        const u = uses.find((x) => useKeyOf(x) === t.use)
        if (!u) throw new Error(`来源「${s.name}」没有挂在这张图上`)
        // 这张图第一次单独设置：把来源级的旧设置先抄成这张图自己的，再改（别的图照旧用来源级的，不被这次改动影响）
        if (view[t.item]) {
          // 「这一列指向谁」不分哪张图，留在来源顶层
          const { refs, ...old } = view[t.item]!
          if (Object.keys(old).length) for (const dest of uses) dest.view[t.item] = { ...old, ...dest.view[t.item] }
          if (refs) view[t.item] = { refs }; else delete view[t.item]
        }
        apply(u.view, t.item)
      }
      return { ...s, view, uses: uses.map(({ view: v, ...rest }) => (Object.keys(v).length ? { ...rest, view: v } : rest)) }
    })
  }
  return next
}

/** 位置的统一说法（没写 = 本机资产库）。 */
export const locationOf = (s: Pick<SourceRecord, 'location'>): SourceLocation => s.location ?? { kind: 'asset' }

/**
 * 地址里的临时授权 / 接口密钥参数（P8-2 第一步）：按各家公开的签名链接 / 令牌写法登记，不在别处另写名单。
 *   命中 = 这条地址不能写进存档、书架和地图包（它们都可能分享出去）；凭据只能放本机凭据（auth.ref），请求时由本机加上。
 *   没登记的写法分不出来：所以报告、报错一律只显示 shownUrl（不带参数），不显示完整地址。
 */
export const SECRET_PARAMS: ReadonlyArray<{ test: RegExp; by: string }> = [
  { test: /^access_token$/i, by: 'OAuth 2.0 访问令牌（RFC 6750 §2.3）' },
  { test: /^x-amz-(signature|credential|security-token)$/i, by: 'AWS 签名链接（SigV4）' },
  { test: /^x-goog-(signature|credential)$/i, by: 'Google Cloud 签名链接' },
  { test: /^(sig|se|skoid)$/i, by: 'Azure 共享访问签名（SAS）' },
  { test: /^(signature|key-pair-id|policy)$/i, by: 'CloudFront 签名链接' },
  { test: /^(api[-_]?key|key|token|auth|password|secret)$/i, by: '接口密钥 / 令牌参数' },
]

/** 瓦片地址模板的占位（{z} {x} {y} {s} {-y}）先换成合法字符再解析，显示时换回来。 */
const TPL = /\{(-?[a-z]+)\}/gi
const parseUrl = (url: string): URL => new URL(url.replace(TPL, (_, k: string) => `tpl${k.replace('-', 'neg')}tpl`))
const unTpl = (s: string): string => s.replace(/tpl(neg)?([a-z]+)tpl/gi, (_, n: string | undefined, k: string) => `{${n ? '-' : ''}${k}}`)

/** 地址里命中的密钥参数（名字 + 依据）；地址不合法 = 空。 */
export function secretsIn(url: string): Array<{ param: string; by: string }> {
  let u: URL
  try { u = parseUrl(url) } catch { return [] }
  const out: Array<{ param: string; by: string }> = []
  for (const k of new Set(u.searchParams.keys())) { const hit = SECRET_PARAMS.find((x) => x.test.test(k)); if (hit) out.push({ param: k, by: hit.by }) }
  // 片段（#…）里的令牌（OAuth 隐式授权）同样不行
  const frag = new URLSearchParams(u.hash.replace(/^#/, ''))
  for (const k of new Set(frag.keys())) { const hit = SECRET_PARAMS.find((x) => x.test.test(k)); if (hit && !out.some((o) => o.param === k)) out.push({ param: k, by: hit.by }) }
  return out
}

/** 报告 / 报错里显示的地址：只到路径，参数和片段换成「?…」，用户名密码去掉（没登记的密钥写法也不会露出来）。 */
export function shownUrl(url: string): string {
  try {
    const u = parseUrl(url)
    return unTpl(`${u.protocol}//${u.host}${decodeURI(u.pathname)}`) + (u.search || u.hash ? '?…' : '')
  } catch { return '（不合法的地址）' }
}

/** 位置的显示用说法（同 shownUrl：报告、报错、进度里只用它）。 */
export function shownLocation(loc: SourceLocation): string {
  if (loc.kind === 'asset') return '本机资产库'
  if (loc.kind === 'library') return '资料库' // 资料编号、引用写法是内部的，不给人看
  return `${loc.kind === 'service' ? `在线服务（${loc.protocol}）` : '在线文件'}「${shownUrl(loc.url)}」`
}

/**
 * 位置能不能写进存档 / 书架 / 地图包（它们都可能分享出去，所以同一条规矩）：地址只许 http(s)，不许带用户名密码，
 * 不许带登记了的临时授权 / 密钥参数（SECRET_PARAMS）。凭据只记本机凭据编号（auth.ref），编号不是密钥，
 * 收的那边没有这份凭据 = 访问失败（要凭据），不是格式不支持。不合格 = 报错说明原因（报错里不出现完整地址），不静默改写地址。
 */
export function checkLocation(loc: SourceLocation): void {
  if (loc.kind !== 'url' && loc.kind !== 'service') return
  checkAddress(loc.url)
  const s = secretsIn(loc.url)
  if (s.length) throw new Error(`地址「${shownUrl(loc.url)}」里带了临时授权或密钥（${s.map((x) => `${x.param}：${x.by}`).join('；')}），不能写进存档、书架或地图包；请改用本机凭据`)
}

/** 能不能去访问（不管存不存）：只许 http(s)、不许带用户名密码（带了浏览器会当凭据发出去）。 */
export function checkAddress(url: string): void {
  let u: URL
  try { u = parseUrl(url) } catch { throw new Error('地址不是合法网址') }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error(`地址「${shownUrl(url)}」不是 http / https`)
  if (u.username || u.password) throw new Error(`地址「${shownUrl(url)}」里带了用户名或密码，不能写进存档或地图包；请改用本机凭据`)
}

// ───────── 任意内容里的带密钥地址（P8-2 首验退回问题一：场景、日志里内嵌的地址同样不许进存档、书架、地图包） ─────────
const LINK_IN_TEXT = /https?:\/\/[^\s"'<>()\\]+/gi

/** 一段文字里出现的、带了登记密钥参数的网址（原样，调用方只拿来替换或判断，报告里用 shownUrl）。 */
export function secretLinksInText(text: string): string[] {
  if (!/https?:/i.test(text)) return []
  const out = new Set<string>()
  for (const m of text.matchAll(LINK_IN_TEXT)) { const u = m[0].replace(/&amp;/g, '&'); if (secretsIn(u).length) out.add(m[0]) }
  return [...out]
}

/** 任意 JSON 值（场景、日志、地图段…）里所有带密钥的网址：不分字段（底图、玩家版、图块、图钉图片、正文里的图都算）。 */
export function secretLinksIn(value: unknown): string[] {
  const out = new Set<string>()
  const walk = (v: unknown): void => {
    if (typeof v === 'string') { for (const u of secretLinksInText(v)) out.add(u); return }
    if (Array.isArray(v)) { for (const x of v) walk(x); return }
    if (v && typeof v === 'object') for (const x of Object.values(v)) walk(x)
  }
  walk(value)
  return [...out]
}

/** 把值里出现的这些地址换成别的（整串等于地址 = 整串换；正文里夹着的 = 就地换）；不改别的字段。 */
export function swapLinks<T>(value: T, swap: ReadonlyMap<string, string>): T {
  if (!swap.size) return value
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') { let s = v; for (const [from, to] of swap) if (s.includes(from)) s = s.split(from).join(to); return s }
    if (Array.isArray(v)) return v.map(walk)
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]))
    return v
  }
  return walk(value) as T
}

/** 原件字节里写着的带密钥地址（只看文本类原件：JSON / XML / HTML / 纯文字；图片等二进制不看）。 */
export function secretLinksInBytes(bytes: Uint8Array): string[] {
  let i = 0
  while (i < bytes.length && i < 64 && (bytes[i] === 0x20 || bytes[i] === 0x0a || bytes[i] === 0x0d || bytes[i] === 0x09 || bytes[i] === 0xef || bytes[i] === 0xbb || bytes[i] === 0xbf)) i++
  const c = bytes[i]
  if (c !== 0x7b && c !== 0x5b && c !== 0x3c && !(bytes.length && bytes.subarray(0, 512).every((b) => b === 0x09 || b === 0x0a || b === 0x0d || (b >= 0x20 && b !== 0x7f) ))) return []
  return secretLinksInText(new TextDecoder('utf-8', { fatal: false }).decode(bytes))
}

// ───────── 资料表：用户指定「这一列指向谁」 ─────────
const refsIn = (s: SourceDoc, item: string): TableRef[] => { const v = s.view[item]?.refs as unknown; return Array.isArray(v) ? v.filter((r): r is TableRef => isObject(r) && typeof r.col === 'string' && isObject(r.to) && typeof r.to.source === 'string' && typeof r.to.item === 'string') : [] }
export { refsIn as tableRefsOf }
/** 一张表「用哪一列当名字」（LayerSetting.name，写在来源顶层；name = null = 去掉指定，回到读出来的）。 */
export function setTableName(raw: unknown, source: string, item: string, name: string | null): Doc {
  return patchSource(raw, source, (s) => {
    const { name: _old, ...rest } = s.view[item] ?? {}, { [item]: _mine, ...others } = s.view, next = { ...rest, ...(name !== null ? { name } : {}) }
    return { ...s, view: Object.keys(next).length ? { ...others, [item]: next } : others }
  })
}
/** 导入时连上的几列写进这批来源记录（和用户在列头指定的存在同一处）。 */
export function withLinks(docs: readonly SourceDoc[], links: ReadonlyArray<{ source: string; item: string; col: string; to: { source: string; item: string } }>): SourceDoc[] {
  const here = new Set(docs.map((d) => d.id))
  return docs.map((s) => {
    const mine = links.filter((l) => l.source === s.id && here.has(l.to.source))
    if (!mine.length) return s
    const view = { ...s.view }
    for (const l of mine) view[l.item] = { ...view[l.item], refs: [...(view[l.item]?.refs ?? []).filter((r) => r.col !== l.col), { col: l.col, to: l.to }] }
    return { ...s, view }
  })
}
/** 原件笔记的记录换写笔记编号；to 交回 undefined = 这一条去掉（DELETED 记号不问）。 */
export function mapSourceNotes<T extends object>(s: T, to: (note: string) => string | undefined): T {
  const own = (s as { notes?: unknown }).notes
  if (!own || typeof own !== 'object') return s
  const notes = Object.fromEntries(Object.entries(own as Record<string, string>).flatMap(([k, v]) => { const n = v === DELETED ? v : to(v); return n ? [[k, n]] : [] }))
  const { notes: _old, ...rest } = s as T & { notes?: unknown }
  return (Object.keys(notes).length ? { ...rest, notes } : rest) as T
}
/** 记一批原件笔记的去向（value = 笔记编号或 DELETED；null = 去掉记录，原件那篇又出现）。 */
export function setSourceNotes(raw: unknown, changes: ReadonlyArray<{ source: string; key: string; value: string | null }>): Doc {
  let next = raw as Doc
  for (const id of new Set(changes.map((c) => c.source))) next = patchSource(next, id, (s) => {
    const notes = { ...(s.notes ?? {}) }
    for (const c of changes.filter((x) => x.source === id)) { if (c.value === null) delete notes[c.key]; else notes[c.key] = c.value }
    const { notes: _old, ...rest } = s
    return Object.keys(notes).length ? { ...rest, notes } : rest
  })
  return next
}
/** 指定 / 去掉（to = null）一列的指向。 */
export function setTableRef(raw: unknown, source: string, item: string, col: string, to: TableRef['to'] | null): Doc {
  return patchSource(raw, source, (s) => {
    const refs = [...refsIn(s, item).filter((r) => r.col !== col), ...(to ? [{ col, to }] : [])], { refs: _old, ...rest } = s.view[item] ?? {}
    const { [item]: _mine, ...others } = s.view, next = { ...rest, ...(refs.length ? { refs } : {}) }
    return { ...s, view: Object.keys(next).length ? { ...others, [item]: next } : others }
  })
}
