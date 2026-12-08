// 阵营的可选项（特征弹窗和背景页共用，驾驶员 12-08：两处都是可下拉匹配的同一个控件）。
// 中文名来自库里的阵营代号表（trait-options.ts 的 options.align：L 守序 / C 混乱 / G 善良 / E 邪恶 / N 中立 / U 无阵营…），
// 按两条轴拼：守序 · 中立 · 混乱 × 善良 · 中立 · 邪恶 = 九个，外加「无阵营」；库表缺哪个就少哪个，不手写补。
export interface AlignChoice { value: string; label: string }
const AXES = { law: ['L', 'NX', 'C'], good: ['G', 'NY', 'E'] } // NX / NY = 某一条轴上的中立
export function alignChoices(align: Record<string, string>): AlignChoice[] {
  const word = (code: string): string => align[code === 'NX' || code === 'NY' ? 'N' : code] ?? ''
  const cell = (l: string, m: string): string => (l === 'NX' && m === 'NY' ? word('N') : word(l) && word(m) ? word(l) + word(m) : '') // 缺一个词的格子不出（半个阵营名不是阵营）
  const labels = [...AXES.law.flatMap((l) => AXES.good.map((m) => cell(l, m))), ...(align.U ? [align.U] : [])].filter(Boolean)
  return [...new Set(labels)].map((label) => ({ value: label, label }))
}
