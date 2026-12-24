// 结算小窗自动发的编号：人物、物品、效果……共用一个计数，写法只在这里定（发号、登记旧号都用它）。

const ISSUED = /kernel(\d{10})(?!\d)/g

/** 第 n 个编号的写法（Foundry 编号固定 16 位）。旧存档里全是这个写法，不能改。 */
export const issuedId = (n: number): string => `kernel${String(n).padStart(10, '0')}`

/**
 * 一份数据里出现过的最大的号；没有 = 0。整份走一遍，凡是长得像这种号的都算：写在值里、键上、链接文字里的都认，
 * 不列“哪几格有号”——列漏一格，那一格指着的东西就会被新东西顶掉（稿 §9.2 第 39 条）。
 */
export function lastIssued(data: unknown): number {
  let last = 0
  const text = (s: string): void => { if (s.includes('kernel')) for (const m of s.matchAll(ISSUED)) last = Math.max(last, Number(m[1])) }
  const walk = (v: unknown): void => {
    if (typeof v === 'string') return text(v)
    if (!v || typeof v !== 'object' || ArrayBuffer.isView(v)) return
    if (Array.isArray(v)) { for (const x of v) walk(x); return }
    for (const [k, x] of Object.entries(v)) { text(k); walk(x) }
  }
  walk(data)
  return last
}
