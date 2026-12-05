// 人物上的阵营文字 → 显示文字的来路（2026-12-05 驾驶员批准：走作者自己的阵营表，不手写译名）。
// 作者导入怪物时用英文作者代码把阵营代码拼成英文写进人物（Parser.alignmentListToFull(...).toTitleCase()，例：Neutral）；
// dnd5e 语言包只认九种标准写法（「True Neutral」「Chaotic Good」……），单写的 Neutral 它没有。
// 这里不建对照表：用作者同一个函数把所有可能的「阵营代码 → 英文」拼一遍倒查出代码，再让每个代码指到作者表
// Parser._ALIGNMENT_ABV_TO_FULL 里的位置（和建卡的 Parser 表同一个写法），本战役的作者小窗在同一位置取中文。
// 对不上的（自己手写的阵营、「任意非善良阵营」之类的长句）原样交回，仍走库文字。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者代码没有类型声明。 */
import { fromAuthor, fromLibrary, joined, type FrameText } from '../shown'

const g = globalThis as any
const TABLE = ['Parser', '_ALIGNMENT_ABV_TO_FULL'] as const
const titleCase = (text: string): string => (typeof (text as any).toTitleCase === 'function' ? (text as any).toTitleCase() : text)

let index: Map<string, string[]> | null = null
/** 作者 Parser 能拼出的单个阵营和一对阵营（长句是作者的固定短语，不在表里）：英文 → 代码列表。 */
function codesByText(): Map<string, string[]> {
  if (index) return index
  index = new Map()
  const codes = Object.keys(g.Parser?._ALIGNMENT_ABV_TO_FULL ?? {})
  for (let mask = 1; mask < 1 << codes.length; mask++) {
    const list = codes.filter((_, i) => mask & (1 << i))
    if (list.length > 2) continue
    try {
      const text = titleCase(String(g.Parser.alignmentListToFull(list)))
      if (!index.has(text)) index.set(text, list)
    } catch { /* 作者对这组代码没有写法：不是可用阵营，跳过 */ }
  }
  return index
}

/** dnd5e 自己认得的阵营写法（语言包里有中文，原来的库文字出口就能换）。 */
function nativeLabels(): Set<string> {
  const table = g.CONFIG?.DND5E?.alignments ?? {}
  return new Set(Object.values(table).map((label) => String(g.game?.i18n?.localize?.(String(label)) ?? label)))
}

export function alignmentText(raw: string): FrameText {
  if (!raw || nativeLabels().has(raw)) return fromLibrary(raw)
  const codes = codesByText().get(raw)
  if (!codes) return fromLibrary(raw)
  const parts = codes.map((code) => fromAuthor(titleCase(String(g.Parser.alignmentAbvToFull(code))), [...TABLE, code]))
  return parts.length === 1 ? parts[0] : joined(parts, ' ')
}
