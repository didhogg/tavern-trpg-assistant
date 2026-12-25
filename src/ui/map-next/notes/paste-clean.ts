// 粘进笔记的网页，先一层层清干净，再走和导入日志同一个转换（稿 §5.4.10）。只用在粘贴：导入的日志认不出的照旧原样留着。
//   没字没图的丢；不认识的只留里面的字；视频、嵌进来的网页变成一条链接；脚注号变成普通字，编辑链接和没有字的链接去掉。

/** 放不了、只能放链接的：视频、声音、嵌进来的网页和插件。 */
const EMBEDS = 'video, audio, iframe, object, embed'
/** 画出来的东西（网页上的小图标多半是这种）：有字留字，没字丢掉。 */
const DRAWN = 'svg, canvas'
/** 百科脚注：方括号里一个编号。 */
const FOOTNOTE = /^\[\s*\d+\s*\]$/
const WEB = /^https?:\/\//i

const sourceOf = (x: Element): string => [x.getAttribute('src'), x.getAttribute('data'), x.querySelector('source')?.getAttribute('src')].find((u) => !!u && WEB.test(u)) ?? ''

export function cleanPasted(doc: Document): void {
  const body = doc.body
  body.querySelectorAll('style, script, meta, link, title, noscript, template').forEach((x) => x.remove())
  // 维基引擎标题旁的 [编辑]
  body.querySelectorAll('.mw-editsection').forEach((x) => x.remove())
  for (const x of body.querySelectorAll(DRAWN)) x.replaceWith(doc.createTextNode((x.textContent ?? '').trim()))
  for (const x of body.querySelectorAll(EMBEDS)) {
    const url = sourceOf(x)
    if (!url) { x.remove(); continue }
    const a = doc.createElement('a'), p = doc.createElement('p')
    a.href = url; a.textContent = x.getAttribute('title')?.trim() || url
    p.append(a); x.replaceWith(p)
  }
  // 还没滚到就复制时，图片地址是占位的小图，真地址在 data-src
  for (const img of body.querySelectorAll('img')) { const real = img.getAttribute('data-src'); if (real && WEB.test(real) && /^data:/i.test(img.getAttribute('src') ?? '')) img.setAttribute('src', real) }
  for (const a of body.querySelectorAll('a')) {
    const words = (a.textContent ?? '').trim()
    if (FOOTNOTE.test(words)) a.replaceWith(doc.createTextNode(a.textContent ?? ''))
    else if (!words && !a.querySelector('img')) a.remove()
  }
}
