// 从作者格式表里读「可选值清单」（体型 / 生物类型 / 阵营…）：中文名由格式表经公共取字出口给。
//   人物特征页（ui/person/trait-options.ts）和素材分类（rules/creature-types.ts）读同一份，谁都不再从对方那里借。
export interface Choice { value: string; label: string }
export type Shape = { c?: string; enum?: unknown[]; suggest?: unknown[]; labels?: Record<string, string>; of?: Shape; branches?: Array<{ shape: Shape }>; props?: Array<{ name: string; shape: Shape }>; ref?: string }

export const choices = (s: Shape | undefined): Choice[] => {
  const values = (s?.enum ?? s?.suggest ?? []).filter((v): v is string => typeof v === 'string')
  return values.map((v) => ({ value: v, label: s?.labels?.[v] ?? v }))
}

/** 选项清单在作者格式里的位置（格式表的写法，不是名单）：一层层往下找第一处有选项的。 */
export function firstList(s: Shape | undefined, depth = 0): Shape | undefined {
  if (!s || depth > 6) return undefined
  if ((s.enum?.length || s.suggest?.length) && s.labels) return s
  for (const b of s.branches ?? []) { const hit = firstList(b.shape, depth + 1); if (hit) return hit }
  if (s.of) return firstList(s.of, depth + 1)
  return undefined
}
