// 一段时间里别处改过的地方，搬到另一份底子上（导入没成要退回时用：退掉这次导入写的，留住期间用户改的）。纯函数。
//   地图块里都是按编号的清单（图、图层、笔记、来源…）：新加的加上，删掉的删掉，改过的换上；没有编号的行按内容认。别的格子整格换。
type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const keyOf = (v: unknown): string => (isRow(v) && typeof (v._id ?? v.id) === 'string' ? `#${String(v._id ?? v.id)}` : JSON.stringify(v))
const same = (a: unknown, b: unknown): boolean => a === b || JSON.stringify(a) === JSON.stringify(b)

/** from → to 之间的改动搬到 base 上。 */
export function carryEdits(base: Row, from: Row, to: Row): Row {
  const out: Row = { ...base }
  for (const k of new Set([...Object.keys(from), ...Object.keys(to)])) {
    const a = from[k], b = to[k]
    if (same(a, b)) continue
    if (!Array.isArray(b) || (a !== undefined && !Array.isArray(a))) { if (b === undefined) delete out[k]; else out[k] = b; continue }
    const was = new Map(((a as unknown[] | undefined) ?? []).map((x) => [keyOf(x), x])), now = new Map(b.map((x) => [keyOf(x), x])), mine = Array.isArray(base[k]) ? base[k] as unknown[] : []
    const have = new Set(mine.map(keyOf))
    out[k] = [
      ...mine.flatMap((x) => { const id = keyOf(x); return !was.has(id) || same(was.get(id), now.get(id)) ? [x] : now.has(id) ? [now.get(id)] : [] }),
      ...[...now].filter(([id]) => !was.has(id) && !have.has(id)).map(([, x]) => x),
    ]
  }
  return out
}
