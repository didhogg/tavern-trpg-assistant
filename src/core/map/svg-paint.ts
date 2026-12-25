// 导入的 SVG 图标照原件画（稿「返工开发指令」§6.6）：写了颜色的一个字不动；整份没写颜色的、写着 currentColor 的，才用给它的颜色。

/** 画法上的颜色（属性、style、<style> 里都算）。none、transparent、currentColor、inherit 不算写了颜色。 */
const PAINT = /\b(?:fill|stroke|stop-color|flood-color|color)\s*(?:=\s*["']|:)\s*(?!(?:none|transparent|currentcolor|inherit)\b)[#a-z]/i
const CURRENT = /currentcolor/i

/** 要换色就交回换好的全文；照原件画 = null。 */
export function paintSvg(text: string, color: string): string | null {
  const root = /<svg\b[^>]*?(?=\/?>)/i.exec(text)
  if (!root || !/^[#a-z0-9(),.%\s-]+$/i.test(color)) return null
  const own = PAINT.test(text) || /<image\b/i.test(text)
  if (own && !CURRENT.test(text)) return null
  // 没写颜色的形状默认是黑的：根上写一个，里面的照着继承
  const add = `${/\scolor\s*=/.test(root[0]) ? '' : ` color="${color}"`}${own || /\sfill\s*=/.test(root[0]) ? '' : ` fill="${color}"`}`
  const at = root.index + root[0].length
  return text.slice(0, at) + add + text.slice(at)
}
