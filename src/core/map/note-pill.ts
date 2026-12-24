// 药丸的原文（作者的 {@…} 标签）是什么、显示什么字。显示字的取法照作者 render.js 的 getTagEntry：骰子一类第二格是显示字，名字一类第三格是显示字。
//   不靠资料库、不靠规则体系也读得出字：没登记的战役里照样看得见（稿 §5.4.3）。
import { splitInline } from '../../library/inline-text'

/** 骰子一类：{@dice 骰式|显示字|名字…}。 */
const ROLLS: ReadonlySet<string> = new Set(['dice', 'autodice', 'damage', 'hit', 'd20', 'initiative', 'chance', 'recharge'])
const signed = (s: string): string => (/^\d/.test(s.trim()) ? `+${s.trim()}` : s.trim())
/** 没写显示字的骰子标签显示什么。 */
const ROLL_LABEL: Record<string, (v: string) => string> = {
  hit: (v) => signed(v), d20: (v) => signed(v), initiative: (v) => signed(v), chance: (v) => `${v}% 几率`, recharge: (v) => `充能 ${v && v !== '6' ? `${v}-6` : '6'}`,
}

export interface TagPart { tag: string; args: string[] }
/** 一颗药丸里的标签（检定是挨着的两个：{@dc 15} {@skill …}）。 */
export const tagsOf = (raw: string): TagPart[] => splitInline(raw).flatMap((s) => (s.kind === 'tag' ? [{ tag: s.tag, args: s.content.split('|').map((x) => x.trim()) }] : []))

/** 规则体系给的名字（技能、属性）；没有就照标签里写的字。 */
export interface PillNames { skill?(tag: string): string | null; ability?(tag: string): string | null }
function partText({ tag, args }: TagPart, names: PillNames): string {
  const [a = '', b = '', c = ''] = args
  if (ROLLS.has(tag)) return b || ROLL_LABEL[tag]?.(a) || a.replace(/;/g, '/')
  switch (tag) {
    case 'dc': return `DC ${b || a}`
    case 'skill': return c || names.skill?.(a) || a
    case 'actSave': return `${names.ability?.(a.toLowerCase()) ?? a.toUpperCase()}豁免`
    case 'link': case 'area': case 'filter': case 'footnote': case 'homebrew': case 'book': case 'adventure': return a
    case 'quickref': return args[4] || a
    default: return c || a || tag
  }
}
/** 现在这个战役的规则体系给的名字：换战役时由外壳设一次，搜索、复制、导出读到的字才和屏幕上一样。 */
let current: PillNames = {}
export const setPillNames = (names: PillNames): void => { current = names }
/** 药丸上的字。text = 显示字里有记号用的符号时另外记着的那一份。 */
export const pillText = (raw: string, text: string | null = null, names: PillNames = current): string => text ?? (tagsOf(raw).map((t) => partText(t, names)).join(' ') || raw)
