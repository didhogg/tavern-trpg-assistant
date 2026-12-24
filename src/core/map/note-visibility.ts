// 笔记在全知 / 限知下谁能看到什么（P8-5E E1，规划 §0.3 第 3 条、§1.5）：只算「能不能看」，不改存档里的任何内容。
//   限知输出（目录、序号、联想、药丸文字、选择器、聚合、图钉、图片、摘要、删除影响、导出预览）都从这里过滤后的结构生成，
//   不拿 readNotes 整份文字再做遮挡。原文始终完整保留；对限知不可见的对象连存在性也不返回。
//
//   规则（更严者优先；来源或访问未明时限知不预显）。看的次序写死：先看插件的秘密标记，再看这一篇 / 页自己那格 ownership.default 是不是 2 以上（内核补的默认值是 0、页是 -1，所以 2 以上只会是作者写的或用户点的公开），再看下面 2～4：
//     1. 插件显式秘密：篇 / 页 flags["trpg-assistant"].secret = true → 受限；正文里的 trpgSecret 块、{@trpgSecret} 几个字只对全知可见（导入日志的 <section class="secret"> 读进来就是 trpgSecret）。
//     2. 自写（flags.manual === true）和插件自己转出来的来源笔记（有 origin、没有导入过的访问记录）：默认公开，除非上一条。
//     3. 导入的 FVTT 日志：导入时记下内核补默认值之前的原始访问值 flags.ownershipRaw = { entry, pages: { 页编号: 值|null } }（null = 原文件没写），
//        按官方语义解析：-1 继承（页继承篇；篇没有可继承的）、0 无权 = 受限、1 有限 = 受限（只知道有这篇，正文不给，限知下一律不出现）、2 观察者 / 3 所有者 = 公开。
//        原文件没写的篇 = 未明。篇和页取更严者：受限篇下的页一律受限，显式受限的页在公开篇里也受限。
//     4. 没有任何可靠来源（旧档里导入的笔记没有 ownershipRaw）= 未明：限知隐藏，全知照常。
import { splitInline } from '../../library/inline-text'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const FLAG = 'trpg-assistant'
const flagsOf = (o: Row): Row => { const f = isObject(o.flags) ? o.flags[FLAG] : null; return isObject(f) ? f : {} }

export const OWNERSHIP = { INHERIT: -1, NONE: 0, LIMITED: 1, OBSERVER: 2, OWNER: 3 } as const
export type Access = 'public' | 'restricted' | 'unknown'
export type Sight = 'full' | 'limited'

/** 导入时记下的原始访问值（内核补默认值之前）：交给写入方存进 flags.ownershipRaw。 */
export interface OwnershipRaw { entry: number | null; pages: Record<string, number | null> }
const level = (o: unknown): number | null => (isObject(o) && typeof o.default === 'number' && Number.isFinite(o.default) ? o.default : null)
export function rawOwnership(entry: Row): OwnershipRaw {
  const pages: Record<string, number | null> = {}
  for (const p of Array.isArray(entry.pages) ? entry.pages : []) if (isObject(p) && typeof p._id === 'string') pages[p._id] = level(p.ownership)
  return { entry: level(entry.ownership), pages }
}
function readRaw(f: Row): OwnershipRaw | null {
  const r = f.ownershipRaw
  if (!isObject(r)) return null
  const pages: Record<string, number | null> = {}
  if (isObject(r.pages)) for (const [k, v] of Object.entries(r.pages)) pages[k] = typeof v === 'number' ? v : null
  return { entry: typeof r.entry === 'number' ? r.entry : null, pages }
}
const ofLevel = (n: number): Access => (n >= OWNERSHIP.OBSERVER ? 'public' : 'restricted') // 0 无权、1 有限：都不给正文

/** 自己这一格写着观察者以上：玩家看得见。 */
const shown = (o: Row): boolean => (level(o.ownership) ?? 0) >= OWNERSHIP.OBSERVER
/** 这一篇笔记本身（目录里能不能看到它）。 */
export function entryAccess(entry: Row): Access {
  const f = flagsOf(entry)
  if (f.secret === true) return 'restricted'
  if (shown(entry)) return 'public'
  const raw = readRaw(f)
  if (raw) { if (raw.entry === null || raw.entry === OWNERSHIP.INHERIT) return 'unknown'; return ofLevel(raw.entry) }
  if (f.manual === true || (typeof f.origin === 'string' && f.origin)) return 'public'
  return 'unknown'
}
/** 一页：先看篇，再看页自己；篇受限页一律受限，页显式受限在公开篇里也受限，页继承 = 篇的。 */
export function pageAccess(entry: Row, page: Row): Access {
  const e = entryAccess(entry)
  if (e !== 'public') return e
  if (flagsOf(page).secret === true) return 'restricted'
  if (shown(page)) return 'public'
  const raw = readRaw(flagsOf(entry))
  const id = typeof page._id === 'string' ? page._id : ''
  const own = raw && id in raw.pages ? raw.pages[id]! : raw ? null : level(page.ownership) // 没有导入记录的自写笔记：页上的值是插件 / 内核写的，不当原文件访问
  if (raw && own !== null && own !== OWNERSHIP.INHERIT) return ofLevel(own)
  return 'public'
}

/** 一段字里去掉几个字的秘密（{@trpgSecret …}，套在别的记号里面的也去掉）。 */
function visibleText(s: string): string {
  if (!s.includes('{@trpgSecret ')) return s
  return splitInline(s).map((x) => (x.kind === 'text' ? x.text : x.tag === 'trpgSecret' ? '' : `{@${x.tag}${x.content ? ` ${visibleText(x.content)}` : ''}}`)).join('')
}
/** 整块都是秘密的：整段秘密、里面有秘密段的原样网页、保底块里标了秘密的那一段字。 */
const hiddenWhole = (x: unknown): boolean => isObject(x) && (x.type === 'trpgSecret' || (x.type === 'trpgHtml' && x.secret === true) || (typeof x.t === 'string' && Array.isArray(x.m) && x.m.includes('secret')))
const strip = (v: unknown): unknown => {
  if (typeof v === 'string') return visibleText(v)
  if (Array.isArray(v)) return v.filter((x) => !hiddenWhole(x)).map(strip)
  if (isObject(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, strip(x)]))
  return v
}
const stripped = new WeakMap<object, unknown>()
/** 限知下的正文：秘密整个去掉（任意深度），其余原样。给左栏、搜索、数量、导出用；看正文的地方是盖住，不是去掉。 */
export function visibleEntries(v: unknown): unknown {
  if (!isObject(v) && !Array.isArray(v)) return strip(v)
  let hit = stripped.get(v)
  if (!hit) { hit = strip(v); stripped.set(v, hit) }
  return hit
}
