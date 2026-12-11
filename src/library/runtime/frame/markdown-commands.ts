// P5.5 §16.7 第 2 条：正文 ⇄ Markdown，全用作者的程序（frame.html 已加载 render-markdown.js）。
// - 正文 → Markdown：作者 RendererMarkdown（render-markdown.js 第 960 行的用法 render({entries})）。
//   标签（{@spell …}、{@dice …}）按作者的「ignore」模式原样留在文字里（_renderString 的 ignore 分支），来回转不丢链接；
//   不改作者设置（VetoolsConfig.set 会存进浏览器），只在这个渲染器实例上用 ignore 的写法。
// - Markdown → 正文：作者 MarkdownConverter.getEntries（转换器 ConverterEntries.doParseMarkdown 用的同一个），
//   再照作者编辑器的做法给新写的骰子加标签（makebrew-builderui.js fnPostProcessDice → DiceConvert.getTaggedEntry）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者程序是没有类型的 JS，这里只做转调 */
import { A, init } from './author'
import { prepareProp } from './page-prepare'

const mod = (path: string): Promise<any> => import(/* @vite-ignore */ new URL(`js/${path}`, location.href).href)

export async function entriesToMarkdown(entries: unknown[]): Promise<string> {
  await init()
  const r = A.RendererMarkdown.get()
  // 作者 ignore 模式：字符串原样写出（含标签）。作者的渲染器是共用的一个实例：只在这一次渲染里换写法，用完还原成作者默认，
  // 免得之后别处（AI 出文字的整条导出）也带着标签原样写出。
  r._renderString = (entry: string, textStack: string[]) => { textStack[0] += entry }
  try {
    return String(r.render({ entries: A.MiscUtil.copyFast(entries) }) ?? '').trim()
  } finally {
    delete r._renderString
  }
}

/**
 * 整条条目 → 给 AI 的完整纯文字（P11-1 T2b，D1「完整、原样」）：作者自己的「导出 Markdown」整机
 * （RendererMarkdown.exporting.pGetMarkdownDoc，作者网站「下载为 Markdown」用的同一个），按作者默认渲染把 {@标签} 渲成文字，
 * 带背景描述（作者 pGetProxyFluff），不分页。作者对这一类没有 Markdown 整条渲染时，退回作者通用正文渲染并带上名字。
 */
/** 一段正文（书的章首 / 小节）→ 给 AI 的纯文字：作者 Markdown 渲染器的默认写法（标签渲成文字）。 */
export async function aiEntries(entries: unknown[]): Promise<string> {
  await init()
  return String(A.RendererMarkdown.get().render({ entries: A.MiscUtil.copyFast(entries) }) ?? '').trim()
}

/** 整条导出的结果（P11-2 ④）：whole = 和以前一样的整条文字；body = 不带描述；pieces = 作者拼好的各段；fluff = 描述那一段。 */
export interface AiMarkdownOut {
  whole: string
  body: string
  /** 作者交给通用渲染的「名字 + 段落串」逐段出的字（name = 段名，没名字的段 = null；level = 作者数据里的等级）。作者这一类不走通用渲染（怪物、法术、物品……）= null。 */
  pieces: Array<{ name: string | null; level: number | null; text: string }> | null
  /** 描述那一段（作者 pGetProxyFluff 渲染出的「## 名字 + 描述」，和整条文字末尾那段一字不差）；没有 = null。 */
  fluff: string | null
}

const isNamed = (x: any): boolean => !!x && typeof x === 'object' && !Array.isArray(x) && typeof x.name === 'string' && !!x.name
/** 段名：段自己的名字；没有时（例：子职各级特性，作者把名字放在段里第一层小标题上）用它里面第一个有名字的小标题。 */
const pieceName = (x: any): string | null => {
  if (isNamed(x)) return String(x.name)
  const first = x && typeof x === 'object' && Array.isArray(x.entries) ? x.entries.find(isNamed) : null
  return first ? String(first.name) : null
}

/**
 * 整条条目 → 给 AI 的完整纯文字（P11-1 T2b，D1；P11-2 ④ 按作者自己的分块）：作者「导出 Markdown」整机只跑一次
 * （RendererMarkdown.exporting.pGetMarkdownDoc，作者网站「下载为 Markdown」用的同一个，带描述、不分页），顺手记下两样作者自己的东西：
 *   - 作者各类别把条目拼成「名字 + 段落串」交给 RendererMarkdown.generic.getCompactRenderedString（职业 = 各级特性、种族 = 属性 + 正文……），
 *     这一次调用里用作者同一个 getRenderedSubEntry 逐段出字 → pieces（拼起来就是作者那一份）；
 *   - 描述经 pFnGetFluff 走作者同一个 pGetProxyFluff → fluff；整条文字末尾那段描述去掉 = body。
 * 作者对这一类没有 Markdown 整条渲染时，退回作者通用正文渲染并带上名字（不拆）。
 */
export async function aiMarkdown(prop: string, item: any): Promise<AiMarkdownOut> {
  await init()
  await prepareProp(prop)
  const ent = A.MiscUtil.copyFast(item)
  const exporting = A.RendererMarkdown.exporting
  if (!A.RendererMarkdown.hover.getFnRenderCompact(prop)) {
    console.debug(`[trpg-assistant] 作者没有「${prop}」的 Markdown 整条渲染，用通用正文`)
    const body = String(A.RendererMarkdown.get().render({ entries: ent.entries ?? [] }) ?? '').trim()
    const whole = [ent.name ? `## ${ent.name}` : '', body].filter(Boolean).join('\n\n')
    return { whole, body: whole, pieces: null, fluff: null }
  }
  const generic = A.RendererMarkdown.generic
  const original = generic.getCompactRenderedString
  let pieces: AiMarkdownOut['pieces'] = null
  generic.getCompactRenderedString = function (e: any, opts: any = {}) {
    if (!pieces && e && e.name === ent.name && Array.isArray(e.entries)) {
      pieces = e.entries.map((x: any) => ({
        name: pieceName(x),
        level: x && typeof x === 'object' && typeof x.level === 'number' ? x.level : null,
        text: A.RendererMarkdown.utils.getNormalizedNewlines(generic.getRenderedSubEntry(x, opts)).trim(),
      }))
    }
    return original.call(this, e, opts)
  }
  let fluffText = ''
  let whole: string
  try {
    whole = String(await exporting.pGetMarkdownDoc({
      ents: [ent], prop, isIncludeFluff: true, pageBreakMode: exporting.PAGE_BREAK_MODE__NONE,
      pFnGetFluff: async (e: any) => {
        const fluff = await A.Renderer.utils.pGetProxyFluff({ entity: e, prop })
        fluffText = (fluff?.entries || []).map((x: any) => A.RendererMarkdown.get().render(x)).join('\n\n')
        return fluff
      },
    }) ?? '').trim()
  } finally {
    generic.getCompactRenderedString = original
  }
  // 作者不分页时描述是最后一段：「## 名字 + 描述」渲染后接在后面（_getFluff_pageBreak_none / _getRendered_getParts）
  const fluffPart = fluffText ? String(A.RendererMarkdown.get().render(`## ${ent.name}\n\n${fluffText}`) ?? '').trim() : ''
  const split = !!fluffPart && whole.endsWith(fluffPart)
  if (fluffPart && !split) console.warn(`[trpg-assistant] 「${ent.name}」的描述没在整条文字末尾找到，描述不单独成块`)
  return {
    whole,
    body: split ? whole.slice(0, whole.length - fluffPart.length).trim() : whole,
    pieces,
    fluff: split ? fluffPart : null,
  }
}

export async function markdownToEntries(md: string): Promise<unknown[]> {
  await init()
  const entries: unknown[] = A.MarkdownConverter.getEntries(md)
  const { DiceConvert } = await mod('converter/converterutils-tags.js')
  return entries.map((e) => DiceConvert.getTaggedEntry(e))
}

/** 比内容不比键的顺序（补回的键排在后面）。 */
const stable = (x: unknown): unknown => (Array.isArray(x) ? x.map(stable) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, stable((x as Record<string, unknown>)[k])])) : x)
const same = (a: unknown, b: unknown): boolean => JSON.stringify(stable(a)) === JSON.stringify(stable(b))
/** 转回来时作者转换器没写出的键（同类型时）从原来那一段补回（例如中文版的 ENG_name、列表的 style），不改写出来的。 */
function keepLost(back: unknown, was: unknown): unknown {
  if (!back || !was || typeof back !== 'object' || typeof was !== 'object' || Array.isArray(back) || Array.isArray(was)) return back
  const b = back as Record<string, unknown>, w = was as Record<string, unknown>
  if (b.type !== w.type) return back
  const out: Record<string, unknown> = { ...b }
  for (const [k, v] of Object.entries(w)) if (!(k in out)) out[k] = v
  return out
}

/**
 * 正文的一段（不是纯文字的那种：小标题段、列表、表格……）能不能用 Markdown 改：
 * 转成 Markdown 再用作者转换器转回来，和原来一模一样（补回作者转换器不写的键之后）才给 Markdown；否则给 null（这一段在 JSON 里改）。
 */
export async function blockMarkdown(block: unknown): Promise<string | null> {
  const md = await entriesToMarkdown([block])
  try {
    const back: unknown[] = A.MarkdownConverter.getEntries(md)
    return back.length === 1 && same(keepLost(back[0], block), block) ? md : null
  } catch (e) {
    // 作者转换器转不回来（例如小标题层级对不上）= 这一段不能用 Markdown 改
    console.debug('[trpg-assistant] 这一段转不回来，留给 JSON', e)
    return null
  }
}

/** Markdown → 正文的几段；was = 改之前的那一段（只有一段、类型没变时补回作者转换器不写的键）。 */
export async function markdownBlocks(md: string, was?: unknown): Promise<unknown[]> {
  const out = await markdownToEntries(md)
  return out.length === 1 && was !== undefined ? [keepLost(out[0], was)] : out
}
