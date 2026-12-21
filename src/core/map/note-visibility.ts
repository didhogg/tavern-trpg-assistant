// 笔记在全知 / 限知下谁能看到什么（P8-5E E1，规划 §0.3 第 3 条、§1.5）：只算「能不能看」，不改存档里的任何内容。
//   限知输出（目录、序号、联想、药丸文字、选择器、聚合、图钉、图片、摘要、删除影响、导出预览）都从这里过滤后的结构生成，
//   不拿 readNotes 整份文字再做遮挡。原文始终完整保留；对限知不可见的对象连存在性也不返回。
//
//   规则（更严者优先；来源或访问未明时限知不预显）：
//     1. 插件显式秘密：篇 / 页 flags["trpg-assistant"].secret = true → 受限；正文里的 trpgSecret 块、FVTT HTML 里的 <section class="secret"> 只对全知可见。
//     2. 自写（flags.manual === true）和插件自己转出来的来源笔记（有 origin、没有导入过的访问记录）：默认公开，除非上一条。
//     3. 导入的 FVTT 日志：导入时记下内核补默认值之前的原始访问值 flags.ownershipRaw = { entry, pages: { 页编号: 值|null } }（null = 原文件没写），
//        按官方语义解析：-1 继承（页继承篇；篇没有可继承的）、0 无权 = 受限、1 有限 = 受限（只知道有这篇，正文不给，限知下一律不出现）、2 观察者 / 3 所有者 = 公开。
//        原文件没写的篇 = 未明。篇和页取更严者：受限篇下的页一律受限，显式受限的页在公开篇里也受限。
//     4. 没有任何可靠来源（旧档里导入的笔记没有 ownershipRaw）= 未明：限知隐藏，全知照常。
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

/** 这一篇笔记本身（目录里能不能看到它）。 */
export function entryAccess(entry: Row): Access {
  const f = flagsOf(entry)
  if (f.secret === true) return 'restricted'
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
  const raw = readRaw(flagsOf(entry))
  const id = typeof page._id === 'string' ? page._id : ''
  const own = raw && id in raw.pages ? raw.pages[id]! : raw ? null : level(page.ownership) // 没有导入记录的自写笔记：页上的值是插件 / 内核写的，不当原文件访问
  if (raw && own !== null && own !== OWNERSHIP.INHERIT) return ofLevel(own)
  return 'public'
}

/** 限知下 5etools 正文数组：去掉 trpgSecret 块（任意深度），其余原样。 */
export function visibleEntries(v: unknown): unknown {
  if (Array.isArray(v)) return v.filter((x) => !(isObject(x) && x.type === 'trpgSecret')).map(visibleEntries)
  if (isObject(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, visibleEntries(x)]))
  return v
}

/** 限知下 FVTT HTML：去掉 <section class="secret">…</section>（按标签配对，里面再套 section 也算在内），其余原样。 */
export function visibleHtml(html: string): string {
  const re = /<\/?section\b[^>]*>/gi
  let out = '', last = 0, depth = 0, cutFrom = -1
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const tag = m[0]
    const close = tag.startsWith('</')
    if (cutFrom < 0) {
      if (!close && /\bclass\s*=\s*["'][^"']*\bsecret\b[^"']*["']/i.test(tag)) { out += html.slice(last, m.index); cutFrom = m.index; depth = 1 }
    } else {
      depth += close ? -1 : 1
      if (depth === 0) { last = m.index + tag.length; cutFrom = -1 }
    }
  }
  return cutFrom >= 0 ? out : out + html.slice(last)
}
