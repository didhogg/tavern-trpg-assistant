// 搬自驾驶员自己的项目 tavern-map 0.16.21 `src/layer-map.ts`（P8 UNIT 7b ⑦ 网页抓取）：REFERENCE_HEADINGS、isReferenceHeading、removeReferenceSections、
// loadLinkText / mediaWikiApiUrl / htmlText（原是 LayerMapView 的私有方法，这里改成同名的独立函数，代码原样）。
// 只改一处（U7 执行文档 §2-7）：维基百科的接口在 `/w/api.php`（Fandom 才是 `/api.php`），原写法对维基百科总是 404。

const REFERENCE_HEADINGS = new Set([
  'references',
  'reference',
  '参考文献',
  '參考文獻',
  '参考资料',
  '參考資料',
  '参考',
  '參考',
  '来源',
  '來源',
  '引用',
  '脚注',
  '腳註',
  '注释',
  '註釋',
])

function isReferenceHeading(element: Element): boolean {
  const text = (element.textContent ?? '')
    .replace(/\[.*?\]/g, ' ')
    .replace(/edit/gi, ' ')
    .replace(/[\s_]+/g, ' ')
    .trim()
    .toLowerCase()
  return REFERENCE_HEADINGS.has(text)
}

function removeReferenceSections(doc: Document): void {
  doc
    .querySelectorAll(
      '.references, .reflist, .reference-list, .mw-references-wrap, ol.references, li.reference, #References',
    )
    .forEach((node) => node.remove())
  const headings = Array.from(doc.querySelectorAll<HTMLElement>('h2, h3, h4, h5, h6'))
  for (const heading of headings) {
    if (!heading.isConnected || !isReferenceHeading(heading)) continue
    const level = Number(heading.tagName.slice(1))
    let node: Element | null = heading
    while (node) {
      const next: Element | null = node.nextElementSibling
      if (
        node !== heading &&
        next &&
        /^H[1-6]$/.test(next.tagName) &&
        Number(next.tagName.slice(1)) <= level
      ) {
        break
      }
      node.remove()
      node = next
    }
  }
}

export async function loadLinkText(url: string): Promise<string> {
  const apiUrl = mediaWikiApiUrl(url)
  if (apiUrl) {
    const response = await fetch(apiUrl, { mode: 'cors' })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const payload = (await response.json()) as {
      error?: { info?: string }
      parse?: { text?: string }
    }
    if (payload.error) throw new Error(payload.error.info || '页面不存在或无法读取')
    const html = payload.parse?.text
    if (!html) throw new Error('API 没有返回正文')
    return htmlText(html)
  }
  const response = await fetch(url, { mode: 'cors' })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return htmlText(await response.text())
}

export function mediaWikiApiUrl(raw: string): string | undefined {
  try {
    const url = new URL(raw)
    const host = url.hostname.toLowerCase()
    if (!host.endsWith('.fandom.com') && !host.endsWith('.wikipedia.org')) return undefined
    const match = url.pathname.match(/\/wiki\/(.+)$/)
    if (!match) return undefined
    const title = decodeURIComponent(match[1]!).replace(/_/g, ' ')
    // 唯一改动：维基百科 /w/api.php，Fandom /api.php
    const api = new URL(`https://${url.hostname}${host.endsWith('.wikipedia.org') ? '/w' : ''}/api.php`)
    api.searchParams.set('action', 'parse')
    api.searchParams.set('page', title)
    api.searchParams.set('prop', 'text')
    api.searchParams.set('format', 'json')
    api.searchParams.set('formatversion', '2')
    api.searchParams.set('origin', '*')
    return api.toString()
  } catch {
    return undefined
  }
}

export function htmlText(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc
    .querySelectorAll(
      'script, style, nav, footer, header, aside, noscript, .navbox, .toc, .mw-editsection, sup.reference, .reference, .mw-jump-link',
    )
    .forEach((node) => node.remove())
  removeReferenceSections(doc)
  return (
    doc.querySelector('.mw-parser-output, #mw-content-text, article, main, body')
      ?.textContent ?? ''
  )
    .replace(/\s+/g, ' ')
    .trim()
}
