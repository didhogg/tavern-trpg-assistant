// 笔记在限知下看不看得见：只算「能不能看」，不改存档里的任何内容。
//   秘密只有一种，就是用户能开能关的那个记号 flags["trpg-assistant"].secret。导入的日志也是用户自己的，跟自己写的一样：不看从哪来，不读 Foundry 的 ownership（驾驶员 2026-12-24）。
//   正文里的 trpgSecret 块、{@trpgSecret} 几个字也是同一种秘密；导入日志的 <section class="secret"> 读进来就是 trpgSecret，用户点【秘密】能去掉。
//   限知输出（目录、序号、联想、药丸文字、选择器、聚合、图钉、图片、摘要、删除影响、导出预览）都从这里过滤后的结构生成，
//   不拿 readNotes 整份文字再做遮挡。原文始终完整保留；对限知不可见的对象连存在性也不返回。
import { splitInline } from '../../library/inline-text'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const FLAG = 'trpg-assistant'
const flagsOf = (o: Row): Row => { const f = isObject(o.flags) ? o.flags[FLAG] : null; return isObject(f) ? f : {} }

export type Sight = 'full' | 'limited'

/**
 * 是不是秘密：这一篇标了记号，或给了 page 时这一页标了记号。
 * 只有一页的笔记，页就是这一篇：记号写在页上的也算整篇的（以前能单独给一页设秘密）。
 */
export function isSecret(entry: Row, page?: Row): boolean {
  if (flagsOf(entry).secret === true) return true
  const only = page ?? (Array.isArray(entry.pages) && entry.pages.length === 1 && isObject(entry.pages[0]) ? entry.pages[0] : null)
  return !!only && flagsOf(only).secret === true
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
