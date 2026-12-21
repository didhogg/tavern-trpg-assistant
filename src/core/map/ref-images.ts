// 参考图（UNIT 7 整改，驾驶员 12-13：从 7b 提前；骨架 §7.8.4-2）：场景氛围图等，以后「关联酒馆背景图」直接用。
// 存在谁身上：图上的东西 = 要素 properties.images；地图 = 官方 Scene 的 flags["trpg-assistant"].images；
//   还没挂到任何地方的笔记 = 笔记自己 flags["trpg-assistant"].images。
//   5E 起不再「挂接后自动收进参考图」：对象的「图片与附件」由 note-assets.ts 现算汇总并标来源（自己加的 / 挂着的笔记里的 / 资料主图），要留下才「加入参考图」。
// 一张图 = { src, title? }：src 是存档图片库编号（trpg-asset/…）或网址。笔记正文里的图是 5etools image 块，引用同一个 src；正文删图不删参考图。

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export interface RefImage { src: string; title?: string }

/** 读一组参考图（读不懂的项跳过）。 */
export function readRefImages(v: unknown): RefImage[] {
  if (!Array.isArray(v)) return []
  const out: RefImage[] = []
  for (const x of v) if (object(x) && typeof x.src === 'string' && x.src) out.push({ src: x.src, ...(typeof x.title === 'string' && x.title ? { title: x.title } : {}) })
  return out
}
/** 加几张（同一个 src 只留一张，已有的不改图注）。 */
export function mergeRefImages(base: readonly RefImage[], add: readonly RefImage[]): RefImage[] {
  const out = [...base]
  for (const a of add) if (a.src && !out.some((x) => x.src === a.src)) out.push({ src: a.src, ...(a.title ? { title: a.title } : {}) })
  return out
}
export const removeRefImage = (base: readonly RefImage[], src: string): RefImage[] => base.filter((x) => x.src !== src)

/** 5etools 正文里的图片块（作者 image 写法：href external = 网址 / 存档图片编号）。 */
export function imageEntry(img: RefImage): Row {
  return { type: 'image', href: { type: 'external', url: img.src }, ...(img.title ? { title: img.title } : {}) }
}
/** 图片块 → 图（不是我们能显示的 = null）。 */
export function imageOfEntry(v: unknown): RefImage | null {
  if (!object(v) || v.type !== 'image' || !object(v.href)) return null
  const src = typeof v.href.url === 'string' ? v.href.url : typeof v.href.path === 'string' ? v.href.path : ''
  return src ? { src, ...(typeof v.title === 'string' && v.title ? { title: v.title } : {}) } : null
}
/** 正文里用到的所有图（深层也找）。 */
export function imagesInEntries(v: unknown, out: RefImage[] = []): RefImage[] {
  const img = imageOfEntry(v)
  if (img) { out.push(img); return out }
  if (Array.isArray(v)) for (const x of v) imagesInEntries(x, out)
  else if (object(v)) for (const x of Object.values(v)) if (x && typeof x === 'object') imagesInEntries(x, out)
  return out
}
